import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import assert from "node:assert/strict";
import { createPersistedBootstrapRepository } from "./persisted-bootstrap-repository.mjs";
import { createPublicProfileRepository, resolvePlaySupportWsDbUrl, __testOnly as profileRepositoryTestOnly } from "../profile/public-profile-repository.mjs";

test("fixture repository load is deterministic without DB env", async () => {
  const tableId = "table_fixture_repo";
  const fixture = {
    [tableId]: {
      tableRow: { id: tableId, max_players: 6 },
      seatRows: [{ user_id: "user_a", seat_no: 1, status: "ACTIVE" }],
      stateRow: { version: 4, state: { handId: "h4", phase: "PREFLOP" } }
    }
  };

  const repo = createPersistedBootstrapRepository({
    env: {
      WS_PERSISTED_BOOTSTRAP_FIXTURES_JSON: JSON.stringify(fixture),
      SUPABASE_DB_URL: ""
    }
  });

  const first = await repo.load(tableId);
  const second = await repo.load(tableId);

  assert.deepEqual(first, second);
  assert.deepEqual(first, {
    tableRow: fixture[tableId].tableRow,
    seatRows: fixture[tableId].seatRows,
    stateRow: fixture[tableId].stateRow
  });
});

test("db bootstrap module resolves from ws-server runtime boundary", async () => {
  const dbModule = await import("./persisted-bootstrap-db.mjs");
  assert.equal(typeof dbModule.beginSqlWs, "function");
});

test("public profile repository performs one independent bounded allowlisted query", async () => {
  const userId = "00000000-0000-4000-8000-000000000123";
  let queryCount = 0;
  let queryParams = null;
  const repository = createPublicProfileRepository({
    env: {
      SUPABASE_DB_URL: "postgres://test",
      SUPABASE_URL: "https://stageabc.supabase.co"
    },
    beginSql: async (callback) => callback({
      unsafe: async (_query, params) => {
        queryCount += 1;
        queryParams = params;
        return [{
          user_id: userId,
          public_profile_blocked: false,
          handle: "cosmic-panda-123456",
          display_name: "Cosmic Panda 123456",
          bio: "must not be selected",
          avatar_key: null,
          avatar_variant: "panda-pink"
        }];
      }
    })
  });

  const profiles = await repository.loadPublicProfiles(["guest_user", userId, userId]);

  assert.equal(queryCount, 1);
  assert.deepEqual(queryParams, [[userId]]);
  assert.deepEqual(profiles, {
    [userId]: {
      handle: "cosmic-panda-123456",
      displayName: "Cosmic Panda 123456",
      avatar: { type: "default", variant: "panda-pink" }
    }
  });
  assert.equal(JSON.stringify(profiles).includes("bio"), false);
});

test("public profile repository skips invalid ids and caps deterministic candidates", () => {
  const ids = Array.from({ length: 12 }, (_value, index) => `00000000-0000-4000-8000-${String(index + 1).padStart(12, "0")}`);
  const normalized = profileRepositoryTestOnly.normalizeUserIds(["guest", ...ids.reverse(), ids[0]]);
  assert.equal(normalized.length, 10);
  assert.deepEqual(normalized, [...normalized].sort((left, right) => left.localeCompare(right)));
});


test("pre-migration persisted bootstrap omits new columns and observes schema on next load", async () => {
  let available = false;
  const repo = createPersistedBootstrapRepository({
    env: { SUPABASE_DB_URL: "fixture" },
    beginSql: async (fn) => fn({ unsafe: async (query) => {
      if (query.includes("to_regclass")) return [{ available }];
      if (!available) assert.doesNotMatch(query, /is_slow_only/);
      if (query.includes("from public.poker_tables")) {
        if (available) assert.match(query, /is_slow_only/);
        return [{ id: "legacy", ...(available ? { is_slow_only: true } : {}) }];
      }
      if (query.includes("poker_state")) return [{ version: 7, state: { phase: "SETTLED" } }];
      return [];
    } })
  });
  assert.equal((await repo.load("legacy")).stateRow.version, 7);
  available = true;
  assert.equal((await repo.load("legacy")).tableRow.is_slow_only, true);
});

test("public profile repository merges valid supporter badges, drops unknown SKUs, and ignores absent users", async () => {
  const goldId = "00000000-0000-4000-8000-000000000131";
  const unknownId = "00000000-0000-4000-8000-000000000132";
  const absentId = "00000000-0000-4000-8000-000000000133";
  const dbTargets = [];
  const repository = createPublicProfileRepository({
    env: {
      SUPABASE_DB_URL: "postgres://profile-main",
      PLAY_SUPPORT_WS_DB_URL: "postgres://badge-reader",
      SUPABASE_URL: "https://stageabc.supabase.co"
    },
    beginSql: async (callback, { env }) => {
      dbTargets.push(env.SUPABASE_DB_URL);
      return callback({
        unsafe: async (query) => {
          if (query.includes("play_support_public_projection")) {
            return [
              { user_id: goldId, badge_sku: "supporter_gold" },
              { user_id: unknownId, badge_sku: "supporter_platinum" },
              { user_id: absentId, badge_sku: "supporter_bronze" }
            ];
          }
          return [
            { user_id: goldId, public_profile_blocked: false, handle: "gold-131", display_name: "Gold 131", avatar_key: null, avatar_variant: "panda-pink" },
            { user_id: unknownId, public_profile_blocked: false, handle: "unk-132", display_name: "Unknown 132", avatar_key: null, avatar_variant: "fox-blue" }
          ];
        }
      });
    }
  });

  const profiles = await repository.loadPublicProfiles([goldId, unknownId, absentId]);
  assert.deepEqual(dbTargets.sort(), ["postgres://badge-reader", "postgres://profile-main"]);
  assert.equal(profiles[goldId]?.supporterBadge, "gold");
  assert.equal("supporterBadge" in profiles[unknownId], false);
  assert.equal(absentId in profiles, false);
});

test("public profile repository fails closed on projection error or timeout without failing profile load", async () => {
  const userId = "00000000-0000-4000-8000-000000000141";
  for (const mode of ["error", "timeout"]) {
    const repository = createPublicProfileRepository({
      env: {
        SUPABASE_DB_URL: "postgres://profile-main",
        PLAY_SUPPORT_WS_DB_URL: "postgres://badge-secret-url",
        SUPABASE_URL: "https://stageabc.supabase.co"
      },
      projectionTimeoutMs: 10,
      beginSql: async (callback, { env }) => callback({
        unsafe: async (query) => {
          if (query.includes("play_support_public_projection")) {
            if (mode === "error") throw new Error("permission denied");
            return new Promise(() => {});
          }
          assert.equal(env.SUPABASE_DB_URL, "postgres://profile-main");
          return [{ user_id: userId, public_profile_blocked: false, handle: "safe-141", display_name: "Safe 141", avatar_key: null, avatar_variant: "orbit-green" }];
        }
      })
    });

    const profiles = await repository.loadPublicProfiles([userId]);
    assert.deepEqual(profiles, {
      [userId]: { handle: "safe-141", displayName: "Safe 141", avatar: { type: "default", variant: "orbit-green" } }
    });
  }
});

test("resolvePlaySupportWsDbUrl prefers env, reads stage DSN file <= 1 KiB, and ignores non-stage or invalid files", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ws-proj-dsn-"));
  const dsnFile = path.join(dir, "ws-preview-play-support.dsn");
  const valid = "postgresql://arcade_ws_runtime.krydukthwdvccggbyjfw:secret@aws-0-eu-west-3.pooler.supabase.com:6543/postgres";
  try {
    fs.writeFileSync(dsnFile, `${valid}\n`, { mode: 0o640 });
    assert.equal(resolvePlaySupportWsDbUrl({ XP_REDIS_ENV: "stage", PLAY_SUPPORT_WS_DB_URL: "postgresql://env-override" }, { dsnFile }), "postgresql://env-override");
    assert.equal(resolvePlaySupportWsDbUrl({ XP_REDIS_ENV: "stage" }, { dsnFile }), valid);
    assert.equal(resolvePlaySupportWsDbUrl({ XP_REDIS_ENV: "production" }, { dsnFile }), "");
    assert.equal(resolvePlaySupportWsDbUrl({}, { dsnFile }), "");

    const targets = [];
    const uid = "00000000-0000-4000-8000-000000000151";
    const repoStage = createPublicProfileRepository({
      env: { SUPABASE_DB_URL: "postgres://profile-main", SUPABASE_URL: "https://stageabc.supabase.co", XP_REDIS_ENV: "stage" },
      dsnFile,
      beginSql: async (cb, { env }) => {
        targets.push(env.SUPABASE_DB_URL);
        return cb({ unsafe: async (q) => q.includes("play_support_public_projection") ? [] : [{ user_id: uid, public_profile_blocked: false, handle: "u", display_name: "U", avatar_key: null, avatar_variant: "orbit-green" }] });
      },
    });
    await repoStage.loadPublicProfiles([uid]);
    assert.deepEqual(targets.sort(), ["postgres://profile-main", valid]);

    for (const bad of ["", "postgresql://postgres.ref:pw@host:6543/postgres\n", `${valid}\nEXTRA=1\n`, `${valid} extra\n`, `${valid}${"a".repeat(1025 - valid.length)}`]) {
      fs.writeFileSync(dsnFile, bad, { mode: 0o640 });
      assert.equal(resolvePlaySupportWsDbUrl({ XP_REDIS_ENV: "stage" }, { dsnFile }), "");
    }
    assert.equal(resolvePlaySupportWsDbUrl({ XP_REDIS_ENV: "stage" }, { dsnFile: path.join(dir, "missing.dsn") }), "");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
