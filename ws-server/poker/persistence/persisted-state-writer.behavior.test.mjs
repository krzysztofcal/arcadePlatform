import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { createPersistedStateWriter, maybeWriteSettlementAudit } from "./persisted-state-writer.mjs";
import { createTableManager } from "../table/table-manager.mjs";
import { adaptPersistedBootstrap } from "../bootstrap/persisted-bootstrap-adapter.mjs";

test("persisted state writer strips runtime private cards before file persistence", async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "persisted-state-writer-"));
  const filePath = path.join(dir, "state.json");
  try {
    await fs.writeFile(filePath, JSON.stringify({
      tables: {
        t1: {
          tableRow: { id: "t1", status: "OPEN", max_players: 6 },
          seatRows: [],
          stateRow: {
            version: 3,
            state: {
              tableId: "t1",
              handId: "hand_1",
              handSeed: "seed_1",
              phase: "TURN",
              community: ["AS", "KS", "QS", "JD"],
              communityDealt: 4,
              seats: [{ userId: "u1", seatNo: 1, status: "ACTIVE" }],
              stacks: { u1: 100 }
            }
          }
        }
      }
    }), "utf8");

    const writer = createPersistedStateWriter({
      env: { WS_PERSISTED_STATE_FILE: filePath },
      klog: () => {}
    });

    const result = await writer.writeMutation({
      tableId: "t1",
      expectedVersion: 3,
      nextState: {
        tableId: "t1",
        handId: "hand_1",
        handSeed: "seed_1",
        phase: "TURN",
        community: ["AS", "KS", "QS", "JD"],
        communityDealt: 4,
        seats: [{ userId: "u1", seatNo: 1, status: "ACTIVE" }],
        stacks: { u1: 100 },
        missedTurnsByUserId: { u1: 2 },
        pendingAutoSitOutByUserId: { u1: true },
        sitOutByUserId: {},
        holeCardsByUserId: { u1: ["AH", "AD"] },
        deck: ["TC"]
      }
    });

    assert.deepEqual(result, { ok: true, newVersion: 4 });
    const persisted = JSON.parse(await fs.readFile(filePath, "utf8"));
    const storedState = persisted.tables.t1.stateRow.state;
    assert.equal(storedState.handSeed, "seed_1");
    assert.equal(Object.prototype.hasOwnProperty.call(storedState, "holeCardsByUserId"), false);
    assert.equal(Object.prototype.hasOwnProperty.call(storedState, "deck"), false);
    assert.deepEqual(storedState.community, ["AS", "KS", "QS", "JD"]);
    const restored = adaptPersistedBootstrap({ tableId: "t1", ...persisted.tables.t1 });
    assert.equal(restored.ok, true, JSON.stringify(restored));
    const manager = createTableManager();
    manager.restoreTableFromPersisted("t1", restored.table);
    const state = manager.persistedPokerState("t1");
    assert.deepEqual(state.missedTurnsByUserId, { u1: 2 });
    assert.deepEqual(state.pendingAutoSitOutByUserId, { u1: true });
    assert.deepEqual(state.sitOutByUserId, {});
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});

test("persisted state writer bumps table last_activity_at on successful db mutation", async () => {
  const queries = [];
  const writer = createPersistedStateWriter({
    env: { SUPABASE_DB_URL: "postgres://example.invalid/db" },
    beginSql: async (fn) => fn({
      unsafe: async (query, params = []) => {
        queries.push({ query: String(query), params });
        if (String(query).startsWith("update public.poker_state set version = version + 1")) {
          return [{ version: 5 }];
        }
        return [];
      }
    }),
    klog: () => {}
  });

  const result = await writer.writeMutation({
    tableId: "t_db",
    expectedVersion: 4,
    nextState: {
      tableId: "t_db",
      handId: "hand_db",
      handSeed: "seed_db",
      phase: "TURN",
      community: ["AS", "KS", "QS", "JD"],
      communityDealt: 4,
      seats: [{ userId: "u1", seatNo: 1, status: "ACTIVE" }],
      stacks: { u1: 100 }
    }
  });

  assert.deepEqual(result, { ok: true, newVersion: 5 });
  assert.equal(
    queries.some((entry) => (
      entry.query === "update public.poker_tables set last_activity_at = now() where id = $1;"
      && entry.params[0] === "t_db"
    )),
    true
  );
});

test("persisted state writer persists WS hand hole cards after successful db mutation", async () => {
  const queries = [];
  const writer = createPersistedStateWriter({
    env: { SUPABASE_DB_URL: "postgres://example.invalid/db" },
    beginSql: async (fn) => fn({
      unsafe: async (query, params = []) => {
        const text = String(query);
        queries.push({ query: text, params });
        if (text.startsWith("update public.poker_state set version = version + 1")) {
          return [{ version: 5 }];
        }
        return [];
      }
    }),
    klog: () => {}
  });

  const result = await writer.writeMutation({
    tableId: "00000000-0000-4000-8000-000000000001",
    expectedVersion: 4,
    nextState: {
      tableId: "00000000-0000-4000-8000-000000000001",
      handId: "hand_ws_1",
      handSeed: "seed_ws_1",
      phase: "PREFLOP",
      seats: [
        { userId: "00000000-0000-4000-8000-0000000000a1", seatNo: 1, status: "ACTIVE" },
        { userId: "00000000-0000-4000-8000-0000000000b2", seatNo: 2, status: "ACTIVE" }
      ],
      stacks: {
        "00000000-0000-4000-8000-0000000000a1": 98,
        "00000000-0000-4000-8000-0000000000b2": 96
      },
      holeCardsByUserId: {
        "00000000-0000-4000-8000-0000000000a1": ["AS", "KD"],
        "00000000-0000-4000-8000-0000000000b2": ["2C", "2D"]
      },
      deck: ["3H"]
    }
  });

  assert.deepEqual(result, { ok: true, newVersion: 5 });
  const stateUpdate = queries.find((entry) => entry.query.startsWith("update public.poker_state set version = version + 1"));
  assert.ok(stateUpdate);
  const storedState = stateUpdate.params[2];
  assert.equal(Object.prototype.hasOwnProperty.call(storedState, "holeCardsByUserId"), false);
  assert.equal(Object.prototype.hasOwnProperty.call(storedState, "deck"), false);
  const holeCardInsert = queries.find((entry) => entry.query.startsWith("insert into public.poker_hole_cards"));
  assert.ok(holeCardInsert);
  assert.match(holeCardInsert.query, /on conflict \(table_id, hand_id, user_id\) do update set cards = excluded\.cards/);
  assert.deepEqual(holeCardInsert.params, [
    "00000000-0000-4000-8000-000000000001",
    "hand_ws_1",
    "00000000-0000-4000-8000-0000000000a1",
    ["AS", "KD"],
    "00000000-0000-4000-8000-000000000001",
    "hand_ws_1",
    "00000000-0000-4000-8000-0000000000b2",
    ["2C", "2D"]
  ]);
});

test("persisted state writer skips acknowledged hole cards on replayed state write", async () => {
  let stateVersion = 4;
  let currentState = null;
  const queries = [];
  const writer = createPersistedStateWriter({
    env: { SUPABASE_DB_URL: "postgres://example.invalid/db" },
    beginSql: async (fn) => fn({
      unsafe: async (query, params = []) => {
        const text = String(query);
        queries.push({ query: text, params });
        if (text.startsWith("update public.poker_state set version = version + 1")) {
          if (stateVersion === 4) {
            stateVersion = 5;
            currentState = params[2];
            return [{ version: stateVersion }];
          }
          return [];
        }
        if (text.startsWith("select version, state from public.poker_state where table_id = $1 limit 1;")) {
          return [{ version: stateVersion, state: currentState }];
        }
        return [];
      }
    }),
    klog: () => {}
  });

  const nextState = {
    tableId: "00000000-0000-4000-8000-000000000002",
    handId: "hand_ws_replay",
    phase: "PREFLOP",
    holeCardsByUserId: {
      "00000000-0000-4000-8000-0000000000a1": ["AS", "KD"],
      "00000000-0000-4000-8000-0000000000b2": ["2C", "2D"]
    }
  };

  const first = await writer.writeMutation({ tableId: "00000000-0000-4000-8000-000000000002", expectedVersion: 4, nextState });
  const second = await writer.writeMutation({ tableId: "00000000-0000-4000-8000-000000000002", expectedVersion: 4, nextState });

  assert.deepEqual(first, { ok: true, newVersion: 5 });
  assert.deepEqual(second, { ok: true, newVersion: 5, alreadyApplied: true });
  const holeCardInserts = queries.filter((entry) => entry.query.startsWith("insert into public.poker_hole_cards"));
  assert.equal(holeCardInserts.length, 1);
  assert.equal(holeCardInserts.every((entry) => entry.query.includes("on conflict (table_id, hand_id, user_id) do update")), true);
});

test("persisted state writer rewrites changed or forgotten hole-card acknowledgements", async () => {
  let stateVersion = 4;
  const holeCardInserts = [];
  const writer = createPersistedStateWriter({
    env: { SUPABASE_DB_URL: "postgres://example.invalid/db" },
    beginSql: async (fn) => fn({
      unsafe: async (query) => {
        const text = String(query);
        if (text.startsWith("update public.poker_state set version = version + 1")) {
          stateVersion += 1;
          return [{ version: stateVersion }];
        }
        if (text.startsWith("insert into public.poker_hole_cards")) {
          holeCardInserts.push(text);
        }
        return [];
      }
    }),
    klog: () => {}
  });
  const tableId = "00000000-0000-4000-8000-000000000012";
  const privateState = {
    tableId,
    handId: "hand_ack_1",
    phase: "PREFLOP",
    holeCardsByUserId: {
      "00000000-0000-4000-8000-0000000000a1": ["AS", "KD"],
      "00000000-0000-4000-8000-0000000000b2": ["2C", "2D"]
    }
  };

  assert.equal((await writer.writeMutation({ tableId, expectedVersion: 4, nextState: privateState })).ok, true);
  assert.equal((await writer.writeMutation({ tableId, expectedVersion: 5, nextState: privateState })).ok, true);
  assert.equal(holeCardInserts.length, 1);

  const changedCards = {
    ...privateState,
    holeCardsByUserId: {
      ...privateState.holeCardsByUserId,
      "00000000-0000-4000-8000-0000000000b2": ["3C", "3D"]
    }
  };
  assert.equal((await writer.writeMutation({ tableId, expectedVersion: 6, nextState: changedCards })).ok, true);
  assert.equal(holeCardInserts.length, 2);

  assert.equal(writer.forgetHoleCardAcknowledgement(tableId), true);
  assert.equal((await writer.writeMutation({ tableId, expectedVersion: 7, nextState: changedCards })).ok, true);
  assert.equal(holeCardInserts.length, 3);

  const nextHand = { ...changedCards, handId: "hand_ack_2" };
  assert.equal((await writer.writeMutation({ tableId, expectedVersion: 8, nextState: nextHand })).ok, true);
  assert.equal(holeCardInserts.length, 4);
});

test("persisted state writer persists hole cards from real WS bootstrap private audit state when public state is sanitized", async () => {
  const tableId = "00000000-0000-4000-8000-000000000010";
  const userA = "00000000-0000-4000-8000-0000000000a1";
  const userB = "00000000-0000-4000-8000-0000000000b2";
  const tableManager = createTableManager({ maxSeats: 4 });
  assert.equal(tableManager.join({ ws: { id: "ws-a" }, userId: userA, tableId, requestId: "join-a", nowTs: 1, buyIn: 500, authoritativeSeatNo: 1 }).ok, true);
  assert.equal(tableManager.join({ ws: { id: "ws-b" }, userId: userB, tableId, requestId: "join-b", nowTs: 1, buyIn: 500, authoritativeSeatNo: 2 }).ok, true);
  const bootstrapped = tableManager.bootstrapHand(tableId, { nowMs: 1_000 });
  assert.equal(bootstrapped.changed, true);

  const privateStateForHoleCards = tableManager.privatePokerStateForAudit(tableId);
  const { holeCardsByUserId: _ignoredHoleCards, deck: _ignoredDeck, ...nextState } = tableManager.persistedPokerState(tableId);
  assert.equal(Object.prototype.hasOwnProperty.call(nextState, "holeCardsByUserId"), false);
  assert.equal(Object.prototype.hasOwnProperty.call(nextState, "deck"), false);
  assert.equal(Object.keys(privateStateForHoleCards?.holeCardsByUserId || {}).length, 2);

  const queries = [];
  const writer = createPersistedStateWriter({
    env: { SUPABASE_DB_URL: "postgres://example.invalid/db" },
    beginSql: async (fn) => fn({
      unsafe: async (query, params = []) => {
        const text = String(query);
        queries.push({ query: text, params });
        if (text.startsWith("update public.poker_state set version = version + 1")) return [{ version: bootstrapped.stateVersion }];
        return [];
      }
    }),
    klog: () => {}
  });

  const result = await writer.writeMutation({
    tableId,
    expectedVersion: bootstrapped.stateVersion - 1,
    nextState,
    privateStateForHoleCards
  });

  assert.deepEqual(result, { ok: true, newVersion: bootstrapped.stateVersion });
  const holeCardInsert = queries.find((entry) => entry.query.startsWith("insert into public.poker_hole_cards"));
  assert.ok(holeCardInsert);
  assert.equal(holeCardInsert.params[0], tableId);
  assert.equal(holeCardInsert.params[1], privateStateForHoleCards.handId);
  assert.equal(holeCardInsert.params[2], userA);
  assert.equal(holeCardInsert.params[4], tableId);
  assert.equal(holeCardInsert.params[5], privateStateForHoleCards.handId);
  assert.equal(holeCardInsert.params[6], userB);
  assert.equal(holeCardInsert.params[3].length, 2);
  assert.equal(holeCardInsert.params[7].length, 2);
});

test("persisted state writer persists hole cards from real WS rollover private audit state when public state is sanitized", async () => {
  const tableId = "00000000-0000-4000-8000-000000000011";
  const userA = "00000000-0000-4000-8000-0000000000a1";
  const userB = "00000000-0000-4000-8000-0000000000b2";
  const tableManager = createTableManager({ maxSeats: 4 });
  assert.equal(tableManager.join({ ws: { id: "ws-roll-a" }, userId: userA, tableId, requestId: "join-a", nowTs: 1, buyIn: 500, authoritativeSeatNo: 1 }).ok, true);
  assert.equal(tableManager.join({ ws: { id: "ws-roll-b" }, userId: userB, tableId, requestId: "join-b", nowTs: 1, buyIn: 500, authoritativeSeatNo: 2 }).ok, true);
  const bootstrapped = tableManager.bootstrapHand(tableId, { nowMs: 1_000 });
  assert.equal(bootstrapped.changed, true);
  const firstState = tableManager.persistedPokerState(tableId);
  const folded = tableManager.applyAction({
    tableId,
    handId: firstState.handId,
    userId: firstState.turnUserId,
    requestId: "fold-to-settle",
    action: "FOLD",
    amount: null,
    nowMs: 1_100
  });
  assert.equal(folded.accepted, true);
  assert.equal(tableManager.persistedPokerState(tableId).phase, "SETTLED");

  const rollover = tableManager.rolloverSettledHand({ tableId, nowMs: 5_000 });
  assert.equal(rollover.changed, true);
  const privateStateForHoleCards = tableManager.privatePokerStateForAudit(tableId);
  const { holeCardsByUserId: _ignoredHoleCards, deck: _ignoredDeck, ...nextState } = tableManager.persistedPokerState(tableId);
  assert.equal(nextState.phase, "PREFLOP");
  assert.equal(Object.keys(privateStateForHoleCards?.holeCardsByUserId || {}).length, 2);

  const queries = [];
  const writer = createPersistedStateWriter({
    env: { SUPABASE_DB_URL: "postgres://example.invalid/db" },
    beginSql: async (fn) => fn({
      unsafe: async (query, params = []) => {
        const text = String(query);
        queries.push({ query: text, params });
        if (text.startsWith("update public.poker_state set version = version + 1")) return [{ version: rollover.stateVersion }];
        return [];
      }
    }),
    klog: () => {}
  });

  const result = await writer.writeMutation({
    tableId,
    expectedVersion: rollover.stateVersion - 1,
    nextState,
    privateStateForHoleCards
  });

  assert.deepEqual(result, { ok: true, newVersion: rollover.stateVersion });
  const holeCardInsert = queries.find((entry) => entry.query.startsWith("insert into public.poker_hole_cards"));
  assert.ok(holeCardInsert);
  const persistedUsers = new Set();
  for (let index = 0; index < holeCardInsert.params.length; index += 4) {
    assert.equal(holeCardInsert.params[index], tableId);
    assert.equal(holeCardInsert.params[index + 1], privateStateForHoleCards.handId);
    persistedUsers.add(holeCardInsert.params[index + 2]);
    assert.equal(holeCardInsert.params[index + 3].length, 2);
  }
  assert.deepEqual(persistedUsers, new Set([userA, userB]));
});

test("persisted state writer logs hole card persistence failures without failing gameplay or leaking cards", async () => {
  const logs = [];
  let stateVersion = 4;
  let holeCardAttempts = 0;
  const writer = createPersistedStateWriter({
    env: { SUPABASE_DB_URL: "postgres://example.invalid/db" },
    beginSql: async (fn) => fn({
      unsafe: async (query) => {
        const text = String(query);
        if (text.startsWith("update public.poker_state set version = version + 1")) {
          stateVersion += 1;
          return [{ version: stateVersion }];
        }
        if (text.startsWith("insert into public.poker_hole_cards")) {
          holeCardAttempts += 1;
          if (holeCardAttempts === 1) {
            const error = new Error("driver leaked AS KD");
            error.code = "private AS KD";
            throw error;
          }
        }
        return [];
      }
    }),
    klog: (kind, payload) => logs.push({ kind, payload })
  });

  const mutation = {
    tableId: "00000000-0000-4000-8000-000000000003",
    expectedVersion: 4,
    nextState: {
      tableId: "00000000-0000-4000-8000-000000000003",
      handId: "hand_ws_failure",
      phase: "PREFLOP",
      holeCardsByUserId: {
        "00000000-0000-4000-8000-0000000000a1": ["AS", "KD"],
        "00000000-0000-4000-8000-0000000000b2": ["2C", "2D"]
      },
      deck: ["3H"]
    }
  };
  const result = await writer.writeMutation(mutation);
  const retry = await writer.writeMutation({ ...mutation, expectedVersion: 5 });

  assert.deepEqual(result, { ok: true, newVersion: 5 });
  assert.deepEqual(retry, { ok: true, newVersion: 6 });
  assert.equal(holeCardAttempts, 2);
  assert.deepEqual(logs.filter((entry) => entry.kind === "ws_hole_cards_persist_failed"), [{
    kind: "ws_hole_cards_persist_failed",
    payload: { stage: "hole_cards", code: "dependency_unavailable", outcome: "failed" }
  }]);
  assert.equal(logs.filter((entry) => entry.kind === "ws_hole_cards_persist_written").length, 1);
  const serializedLogs = JSON.stringify(logs);
  assert.equal(serializedLogs.includes("AS"), false);
  assert.equal(serializedLogs.includes("KD"), false);
  assert.equal(serializedLogs.includes("2C"), false);
  assert.equal(serializedLogs.includes("2D"), false);
  assert.equal(serializedLogs.includes("3H"), false);
});

test("persisted state writer appends accepted human action audit row", async () => {
  const queries = [];
  const writer = createPersistedStateWriter({
    env: { SUPABASE_DB_URL: "postgres://example.invalid/db" },
    beginSql: async (fn) => fn({
      unsafe: async (query, params = []) => {
        const text = String(query);
        queries.push({ query: text, params });
        if (text.startsWith("update public.poker_state set version = version + 1")) {
          return [{ version: 8 }];
        }
        if (text === "update public.poker_tables set last_activity_at = now() where id = $1;") {
          return [];
        }
        if (text.startsWith("insert into public.poker_actions")) {
          return [{ id: 100 }];
        }
        return [];
      }
    }),
    klog: () => {}
  });

  const result = await writer.writeMutation({
    tableId: "t_action",
    expectedVersion: 7,
    nextState: {
      tableId: "t_action",
      handId: "hand_action",
      phase: "FLOP",
      potTotal: 12,
      currentBet: 0,
      stacks: { u1: 94, u2: 94 },
      seats: [{ userId: "u1", seatNo: 1, status: "ACTIVE" }, { userId: "u2", seatNo: 2, status: "ACTIVE" }],
      holeCardsByUserId: { u1: ["AH", "AD"] }
    },
    acceptedActionAudit: {
      tableId: "t_action",
      handId: "hand_action",
      actorUserId: "u2",
      isBot: false,
      source: "human",
      action: "CALL",
      amount: 4,
      requestId: "req-call",
      phaseFrom: "PREFLOP",
      phaseTo: "FLOP",
      stateVersionBefore: 7,
      stateVersionAfter: 8,
      potTotalBefore: 8,
      potTotalAfter: 12,
      currentBetBefore: 6,
      currentBetAfter: 0,
      toCall: 4,
      actorStackBefore: 98,
      actorStackAfter: 94
    }
  });

  assert.deepEqual(result, { ok: true, newVersion: 8 });
  const actionInsert = queries.find((entry) => entry.query.startsWith("insert into public.poker_actions"));
  assert.ok(actionInsert);
  assert.match(actionInsert.query, /on conflict \(table_id, request_id\)/);
  assert.match(actionInsert.query, /btrim\(request_id\) <> ''/);
  assert.match(actionInsert.query, /action_type in \('FOLD', 'CHECK', 'CALL', 'BET', 'RAISE', 'ALL_IN'\)/);
  assert.match(actionInsert.query, /do nothing\s+returning id/);
  assert.equal(queries.some((entry) => entry.query.startsWith("select id from public.poker_actions")), false);
  assert.equal(actionInsert.params[0], "t_action");
  assert.equal(actionInsert.params[1], 8);
  assert.equal(actionInsert.params[2], "u2");
  assert.equal(actionInsert.params[3], "CALL");
  assert.equal(actionInsert.params[4], 4);
  assert.equal(actionInsert.params[5], "hand_action");
  assert.equal(actionInsert.params[6], "req-call");
  assert.equal(actionInsert.params[7], "PREFLOP");
  assert.equal(actionInsert.params[8], "FLOP");
  const meta = actionInsert.params[9];
  assert.deepEqual(meta, {
    auditVersion: 1,
    isBot: false,
    source: "human",
    stateVersionBefore: 7,
    potTotalBefore: 8,
    potTotalAfter: 12,
    currentBetBefore: 6,
    currentBetAfter: 0,
    toCall: 4,
    actorStackBefore: 98,
    actorStackAfter: 94
  });
  assert.equal(JSON.stringify(meta).includes("AH"), false);
  assert.equal(JSON.stringify(meta).includes("AD"), false);
});

test("persisted state writer atomically dedupes concurrent accepted action audit replay", async () => {
  let stateVersion = 7;
  let currentState = null;
  let actionExists = false;
  const queries = [];
  const logs = [];
  const writer = createPersistedStateWriter({
    env: { SUPABASE_DB_URL: "postgres://example.invalid/db" },
    beginSql: async (fn) => fn({
      unsafe: async (query, params = []) => {
        const text = String(query);
        queries.push({ query: text, params });
        if (text.startsWith("update public.poker_state set version = version + 1")) {
          if (stateVersion === 7) {
            stateVersion = 8;
            currentState = params[2];
            return [{ version: stateVersion }];
          }
          return [];
        }
        if (text === "update public.poker_tables set last_activity_at = now() where id = $1;") {
          return [];
        }
        if (text.startsWith("select version, state from public.poker_state where table_id = $1 limit 1;")) {
          return [{ version: stateVersion, state: currentState }];
        }
        if (text.startsWith("insert into public.poker_actions")) {
          if (actionExists) return [];
          actionExists = true;
          return [{ id: 1 }];
        }
        return [];
      }
    }),
    klog: (kind, payload) => logs.push({ kind, payload })
  });

  const nextState = { tableId: "t_action", handId: "hand_action", phase: "FLOP", potTotal: 12, stacks: { u2: 94 } };
  const acceptedActionAudit = {
    handId: "hand_action",
    actorUserId: "u2",
    action: "CALL",
    amount: 4,
    requestId: "req-call",
    phaseFrom: "PREFLOP",
    phaseTo: "FLOP"
  };

  const [first, second] = await Promise.all([
    writer.writeMutation({ tableId: "t_action", expectedVersion: 7, nextState, acceptedActionAudit }),
    writer.writeMutation({ tableId: "t_action", expectedVersion: 7, nextState, acceptedActionAudit })
  ]);

  assert.deepEqual(first, { ok: true, newVersion: 8 });
  assert.deepEqual(second, { ok: true, newVersion: 8, alreadyApplied: true });
  assert.equal(queries.filter((entry) => entry.query.startsWith("select id from public.poker_actions")).length, 0);
  assert.equal(queries.filter((entry) => entry.query.startsWith("insert into public.poker_actions")).length, 2);
  assert.equal(logs.filter((entry) => entry.kind === "ws_accepted_action_audit_written").length, 0);
  assert.equal(logs.filter((entry) => entry.kind === "ws_accepted_action_audit_failed").length, 0);
});

test("persisted state writer logs accepted action audit failures without private hole cards", async () => {
  const logs = [];
  const writer = createPersistedStateWriter({
    env: { SUPABASE_DB_URL: "postgres://example.invalid/db" },
    beginSql: async (fn) => fn({
      unsafe: async (query) => {
        const text = String(query);
        if (text.startsWith("update public.poker_state set version = version + 1")) {
          return [{ version: 8 }];
        }
        if (text === "update public.poker_tables set last_activity_at = now() where id = $1;") {
          return [];
        }
        if (text.startsWith("insert into public.poker_actions")) {
          throw Object.assign(new Error("select req-check AS KS"), { code: "private QD" });
        }
        return [];
      }
    }),
    klog: (kind, payload) => logs.push({ kind, payload })
  });

  const result = await writer.writeMutation({
    tableId: "t_action",
    expectedVersion: 7,
    nextState: {
      tableId: "t_action",
      handId: "hand_action",
      phase: "TURN",
      holeCardsByUserId: { u2: ["AS", "KS"] },
      deck: ["QD"]
    },
    acceptedActionAudit: {
      handId: "hand_action",
      actorUserId: "u2",
      action: "CHECK",
      requestId: "req-check",
      phaseFrom: "FLOP",
      phaseTo: "TURN"
    }
  });

  assert.deepEqual(result, { ok: true, newVersion: 8 });
  assert.deepEqual(logs.filter(entry => entry.kind === "ws_accepted_action_audit_failed"), [{
    kind: "ws_accepted_action_audit_failed",
    payload: { stage: "action_audit", code: "dependency_unavailable", outcome: "failed" }
  }]);
  const serializedLogs = JSON.stringify(logs);
  assert.equal(serializedLogs.includes("AS"), false);
  assert.equal(serializedLogs.includes("KS"), false);
  assert.equal(serializedLogs.includes("QD"), false);
});

test("persisted state writer appends exactly one HAND_SETTLED audit event with settlement summary", async () => {
  let stateVersion = 4;
  let currentState = null;
  const queries = [];
  const writer = createPersistedStateWriter({
    env: { SUPABASE_DB_URL: "postgres://example.invalid/db" },
    beginSql: async (fn) => fn({
      unsafe: async (query, params = []) => {
        const text = String(query);
        if (text.includes("lifecycle_kind")) return [{ lifecycle_kind: "STANDARD" }];
        queries.push({ query: text, params });
        if (text.startsWith("update public.poker_state set version = version + 1")) {
          stateVersion = 5;
          currentState = params[2];
          return [{ version: stateVersion }];
        }
        if (text === "update public.poker_tables set last_activity_at = now() where id = $1;") {
          return [];
        }
        if (text.startsWith("insert into public.poker_actions")) {
          return [{ id: 99 }];
        }
        if (text.startsWith("select version, state from public.poker_state where table_id = $1 limit 1;")) {
          return [{ version: stateVersion, state: currentState }];
        }
        return [];
      }
    }),
    klog: () => {}
  });

  const result = await writer.writeMutation({
    tableId: "t_settled",
    expectedVersion: 4,
    nextState: {
      tableId: "t_settled",
      handId: "hand_settled",
      phase: "SETTLED",
      community: ["3H", "4H", "5H", "6H", "7H"],
      handSeats: [{ userId: "u1", seatNo: 1 }, { userId: "u2", seatNo: 2 }],
      seats: [{ userId: "u1", seatNo: 1, status: "ACTIVE" }, { userId: "u2", seatNo: 2, status: "ACTIVE" }],
      stacks: { u1: 550, u2: 450 },
      handStartStacksByUserId: { u1: 500, u2: 500 },
      contributionsByUserId: { u1: 240, u2: 50 },
      foldedByUserId: { u1: false, u2: false },
      handSettlement: {
        handId: "hand_settled",
        settledAt: "2026-07-01T18:00:00.000Z",
        payouts: { u1: 290 }
      },
      showdown: {
        reason: "computed",
        winners: ["u1"],
        potsAwarded: [
          { amount: 100, winners: ["u1"], eligibleUserIds: ["u1", "u2"] },
          { amount: 190, winners: ["u1"], eligibleUserIds: ["u1"], returnUserId: "u1" }
        ],
        handsByUserId: {
          u1: { category: 4, name: "Straight", ranks: [7], best5: [{ r: 3, s: "H" }, { r: 4, s: "H" }, { r: 5, s: "H" }, { r: 6, s: "H" }, { r: 7, s: "H" }] },
          u2: { category: 1, name: "Pair", ranks: [2, 7, 6, 5], best5: [{ r: 2, s: "C" }, { r: 2, s: "D" }, { r: 7, s: "H" }, { r: 6, s: "H" }, { r: 5, s: "H" }] }
        }
      },
      holeCardsByUserId: { u1: ["AH", "AD"], u2: ["2C", "2D"] }
    }
  });

  assert.deepEqual(result, { ok: true, newVersion: 5 });
  const auditInsert = queries.find((entry) => entry.query.startsWith("insert into public.poker_actions"));
  assert.ok(auditInsert);
  assert.match(auditInsert.query, /on conflict \(table_id, hand_id\)/);
  assert.match(auditInsert.query, /btrim\(hand_id\) <> ''/);
  assert.match(auditInsert.query, /action_type = 'HAND_SETTLED'/);
  assert.match(auditInsert.query, /do nothing\s+returning id/);
  assert.equal(queries.some((entry) => entry.query.startsWith("select id from public.poker_actions")), false);
  assert.equal(auditInsert.params[3], "HAND_SETTLED");
  const auditMeta = auditInsert.params[9];
  assert.deepEqual(auditMeta, {
    auditVersion: 2,
    tableId: "t_settled",
    handId: "hand_settled",
    settledAt: "2026-07-01T18:00:00.000Z",
    reason: "computed",
    communityCards: ["3H", "4H", "5H", "6H", "7H"],
    winners: ["u1"],
    payoutByUserId: { u1: 290 },
    potsAwarded: [
      { amount: 100, winners: ["u1"], eligibleUserIds: ["u1", "u2"] },
      { amount: 190, winners: ["u1"], eligibleUserIds: ["u1"], returnUserId: "u1" }
    ],
    participants: [
      { userId: "u1", seatNo: 1, folded: false, startingStack: 500, endingStack: 550, contribution: 240, payout: 290 },
      { userId: "u2", seatNo: 2, folded: false, startingStack: 500, endingStack: 450, contribution: 50, payout: 0 }
    ],
    integrity: {
      status: "OK",
      flags: [],
      startingStackTotal: 1000,
      endingStackTotal: 1000,
      contributionTotal: 290,
      contestablePotTotal: 100,
      returnedTotal: 190,
      awardedPotTotal: 290,
      payoutTotal: 290,
      stackConservationDelta: 0,
      potConservationDelta: 0,
      payoutConservationDelta: 0
    }
  });
});

test("persisted state writer atomically dedupes concurrent HAND_SETTLED audit replay", async () => {
  let stateVersion = 4;
  let currentState = null;
  let auditExists = false;
  const queries = [];
  const logs = [];
  const writer = createPersistedStateWriter({
    env: { SUPABASE_DB_URL: "postgres://example.invalid/db" },
    beginSql: async (fn) => fn({
      unsafe: async (query, params = []) => {
        const text = String(query);
        if (text.includes("lifecycle_kind")) return [{ lifecycle_kind: "STANDARD" }];
        queries.push({ query: text, params });
        if (text.startsWith("update public.poker_state set version = version + 1")) {
          if (stateVersion === 4) {
            stateVersion = 5;
            currentState = params[2];
            return [{ version: stateVersion }];
          }
          return [];
        }
        if (text === "update public.poker_tables set last_activity_at = now() where id = $1;") {
          return [];
        }
        if (text.startsWith("select version, state from public.poker_state where table_id = $1 limit 1;")) {
          return [{ version: stateVersion, state: currentState }];
        }
        if (text.startsWith("insert into public.poker_actions")) {
          if (auditExists) return [];
          auditExists = true;
          return [{ id: 1 }];
        }
        return [];
      }
    }),
    klog: (kind, payload) => logs.push({ kind, payload })
  });

  const nextState = {
    tableId: "t_settled",
    handId: "hand_settled",
    phase: "SETTLED",
    community: ["3H", "4H", "5H", "6H", "7H"],
    seats: [{ userId: "u1", seatNo: 1, status: "ACTIVE" }, { userId: "u2", seatNo: 2, status: "ACTIVE" }],
    stacks: { u1: 110, u2: 90 },
    handSettlement: { handId: "hand_settled", settledAt: "2026-07-01T18:00:00.000Z", payouts: { u1: 10 } },
    showdown: { reason: "all_folded", winners: ["u1"], potsAwarded: [{ amount: 10, winners: ["u1"], eligibleUserIds: ["u1"] }] }
  };

  const [first, second] = await Promise.all([
    writer.writeMutation({ tableId: "t_settled", expectedVersion: 4, nextState }),
    writer.writeMutation({ tableId: "t_settled", expectedVersion: 4, nextState })
  ]);

  assert.deepEqual(first, { ok: true, newVersion: 5 });
  assert.deepEqual(second, { ok: true, newVersion: 5, alreadyApplied: true });
  assert.equal(queries.filter((entry) => entry.query.startsWith("select id from public.poker_actions")).length, 0);
  assert.equal(queries.filter((entry) => entry.query.startsWith("insert into public.poker_actions")).length, 2);
  assert.equal(logs.filter((entry) => entry.kind === "ws_hand_settlement_audit_written").length, 1);
  assert.equal(logs.filter((entry) => entry.kind === "ws_hand_settlement_audit_failed").length, 0);
});

test("persisted state writer logs settlement audit failures without private hole cards", async () => {
  const logs = [];
  const writer = createPersistedStateWriter({
    env: { SUPABASE_DB_URL: "postgres://example.invalid/db" },
    beginSql: async (fn) => fn({
      unsafe: async (query, params = []) => {
        const text = String(query);
        if (text.includes("lifecycle_kind")) return [{ lifecycle_kind: "STANDARD" }];
        if (text.startsWith("update public.poker_state set version = version + 1")) {
          return [{ version: 5 }];
        }
        if (text === "update public.poker_tables set last_activity_at = now() where id = $1;") {
          return [];
        }
        if (text.startsWith("insert into public.poker_actions")) {
          throw Object.assign(new Error("select AH AD"), { code: "55P03" });
        }
        return [];
      }
    }),
    klog: (kind, payload) => logs.push({ kind, payload })
  });

  const result = await writer.writeMutation({
    tableId: "t_settled",
    expectedVersion: 4,
    nextState: {
      tableId: "t_settled",
      handId: "hand_settled",
      phase: "SETTLED",
      community: ["3H", "4H", "5H", "6H", "7H"],
      handSettlement: { handId: "hand_settled", settledAt: "2026-07-01T18:00:00.000Z", payouts: { u1: 10 } },
      showdown: { reason: "all_folded", winners: ["u1"], potsAwarded: [{ amount: 10, winners: ["u1"], eligibleUserIds: ["u1"] }] },
      holeCardsByUserId: { u1: ["AH", "AD"] }
    }
  });

  assert.deepEqual(result, { ok: true, newVersion: 5 });
  assert.deepEqual(logs.filter(entry => entry.kind === "ws_hand_settlement_audit_failed"), [{
    kind: "ws_hand_settlement_audit_failed",
    payload: { stage: "settlement_audit", code: "resource_busy", outcome: "failed" }
  }]);
  const serializedLogs = JSON.stringify(logs);
  assert.equal(serializedLogs.includes("AH"), false);
  assert.equal(serializedLogs.includes("AD"), false);
});

test("cash settlement retry and rollback diagnostics exclude exception contents and supplied metadata", async () => {
  const privateData = 'select private: {"actorUserId":"player","requestId":"req","handSeed":"seed","cards":["As"]}';
  const state = { phase: "SETTLED", handId: "hand", handSettlement: { handId: "hand", payouts: { player: 10 } } };
  for (const replay of [true, false]) {
    const logs = [];
    const writer = createPersistedStateWriter({
      env: { SUPABASE_DB_URL: "postgres://example.invalid/db" },
      beginSql: fn => fn({ unsafe: async query => {
        if (query.includes("lifecycle_kind")) return [{ lifecycle_kind: "STANDARD" }];
        if (query.startsWith("update public.poker_state")) return replay ? [] : [{ version: 5 }];
        if (query.startsWith("select version, state")) return [{ version: 5, state }];
        if (query.startsWith("insert into public.poker_actions")) {
          throw Object.assign(new Error(privateData), { code: privateData });
        }
        return [];
      } }),
      klog: (...args) => logs.push(args),
    });
    const result = await writer.writeMutation({
      tableId: "cash", expectedVersion: 4, nextState: state, meta: { mutationKind: "blind_runout", actorUserId: privateData },
      acceptedActionAudit: { handId: "hand", actorUserId: "player", action: "CHECK", requestId: privateData },
    });
    assert.equal(result.ok, replay);
    const failure = stage => ({ stage, code: "dependency_unavailable", outcome: "failed" });
    assert.deepEqual(logs, [
      ["ws_hole_cards_persist_skipped", { stage: "hole_cards", code: "missing_cards", outcome: "skipped" }],
      ["ws_accepted_action_audit_failed", failure("action_audit")],
      ["ws_hand_settlement_audit_failed", failure("settlement_audit")],
      ...(replay ? [] : [["ws_persisted_state_write_error", { stage: "state_write", code: "dependency_unavailable", outcome: "retry" }]]),
    ]);
  }
});

test("persisted state writer atomically projects authoritative human stack after successful state CAS", async () => {
  const tableId = "00000000-0000-4000-8000-0000000007a1";
  const userId = "00000000-0000-4000-8000-0000000007b1";
  const queries = [];
  const writer = createPersistedStateWriter({
    env: { SUPABASE_DB_URL: "postgres://example.invalid/db" },
    beginSql: async (fn) => fn({ unsafe: async (query) => {
      const text = String(query);
      queries.push(text);
      if (text.startsWith("update public.poker_state set version = version + 1")) return [{ version: 9 }];
      if (text.includes("update public.poker_seats") && text.includes("returning user_id")) return [{ user_id: userId, seat_no: 1, stack: 0 }];
      return [];
    } }),
    klog: () => {}
  });
  const result = await writer.writeMutation({
    tableId,
    expectedVersion: 8,
    nextState: { tableId, handId: "next", phase: "PREFLOP", seats: [], stacks: { [userId]: 0 } },
    humanStackUpdates: [{ userId, seatNo: 1, stack: 0, settledHandId: "settled", fromStateVersion: 8, toStateVersion: 9 }]
  });
  assert.equal(result.ok, true);
  assert.equal(result.humanStackProjectionCommitted, true);
  assert.deepEqual(result.projectedHumanStacks, [{ userId, seatNo: 1, stack: 0 }]);
  assert.equal(queries.findIndex((query) => query.includes("update public.poker_seats")) > queries.findIndex((query) => query.startsWith("update public.poker_state")), true);
});

test("persisted state writer commits settled automatic SLOW and sticky table marker with rollover state", async () => {
  const tableId = "00000000-0000-4000-8000-0000000008a1";
  const userId = "00000000-0000-4000-8000-0000000008b1";
  const queries = [];
  const writer = createPersistedStateWriter({
    env: { SUPABASE_DB_URL: "postgres://example.invalid/db" },
    beginSql: async (fn) => fn({ unsafe: async (query, params = []) => {
      const text = String(query);
      queries.push({ text, params });
      if (text.startsWith("update public.poker_state set version = version + 1")) return [{ version: 10 }];
      if (text.startsWith("update public.poker_seats")) return [{ user_id: userId, seat_no: 1, stack: 1_000_000_000 }];
      if (text.startsWith("update public.chips_accounts")) return [{ user_id: userId, poker_access_revision: 3 }];
      if (text.startsWith("update public.poker_tables") && text.includes("is_slow_only = true")) return [{ id: tableId }];
      return [];
    } }),
    klog: () => {}
  });

  const result = await writer.writeMutation({
    tableId,
    expectedVersion: 9,
    nextState: { tableId, handId: "next", phase: "PREFLOP", stacks: { [userId]: 1_000_000_000 } },
    humanStackUpdates: [{ userId, seatNo: 1, stack: 1_000_000_000, settledHandId: "settled", fromStateVersion: 9, toStateVersion: 10 }],
    settledAccessTransitions: [{ userId, expectedRevision: 2, automaticClass: "SLOW" }],
    tableMarkerTransition: true
  });

  assert.equal(result.ok, true);
  assert.equal(result.settledAccessTransitionsCommitted, true);
  assert.equal(result.tableMarkerTransitionCommitted, true);
  assert.equal(queries.findIndex(({ text }) => text.startsWith("update public.chips_accounts")) > queries.findIndex(({ text }) => text.startsWith("update public.poker_state")), true);
  assert.equal(queries.findIndex(({ text }) => text.startsWith("update public.poker_tables") && text.includes("is_slow_only = true")) > queries.findIndex(({ text }) => text.startsWith("update public.chips_accounts")), true);
});

test("persisted state writer never projects human stack when state CAS conflicts", async () => {
  const queries = [];
  const writer = createPersistedStateWriter({
    env: { SUPABASE_DB_URL: "postgres://example.invalid/db" },
    beginSql: async (fn) => fn({ unsafe: async (query) => {
      const text = String(query);
      queries.push(text);
      if (text.startsWith("update public.poker_state set version = version + 1")) return [];
      if (text.startsWith("select version, state from public.poker_state")) return [{ version: 8, state: { handId: "different" } }];
      return [];
    } }),
    klog: () => {}
  });
  const result = await writer.writeMutation({
    tableId: "00000000-0000-4000-8000-0000000007a2",
    expectedVersion: 8,
    nextState: { handId: "next", phase: "PREFLOP", stacks: { human: 0 } },
    humanStackUpdates: [{ userId: "human", seatNo: 1, stack: 0, settledHandId: "settled", fromStateVersion: 8, toStateVersion: 9 }]
  });
  assert.equal(result.ok, false);
  assert.equal(result.reason, "conflict");
  assert.equal(queries.some((query) => query.includes("update public.poker_seats")), false);
});

function createReplacementFundingDbHarness({ tableId, version = 7, state, treasuryBalance = 1_000, escrowBalance = 50, sourceSystemKey = "TREASURY" } = {}) {
  const replacementSeat = {
    table_id: tableId,
    user_id: "00000000-0000-4000-8000-0000000000b2",
    seat_no: 2,
    status: "ACTIVE",
    is_bot: true,
    stack: 1
  };
  const sourceAccount = { id: "10000000-0000-4000-8000-000000000001", system_key: sourceSystemKey, account_type: "SYSTEM", status: "active", balance: treasuryBalance };
  const escrowAccount = { id: "10000000-0000-4000-8000-000000000002", system_key: `POKER_TABLE:${tableId}`, account_type: "ESCROW", status: "active", balance: escrowBalance };
  const durable = {
    version,
    state: structuredClone(state),
    accounts: new Map([[sourceAccount.system_key, sourceAccount], [escrowAccount.system_key, escrowAccount]]),
    transactions: new Map(),
    registry: new Map(),
    seats: new Map([[replacementSeat.seat_no, replacementSeat]]),
    ledgerInsertCount: 0,
    transactionInsertSql: null,
    transactionMetadata: null,
    failFunding: false
  };

  const beginSql = async (fn) => {
    const working = {
      version: durable.version,
      state: structuredClone(durable.state),
      accounts: new Map([...durable.accounts].map(([key, account]) => [key, { ...account }])),
      transactions: new Map([...durable.transactions].map(([key, transaction]) => [key, { ...transaction }])),
      registry: new Map([...durable.registry].map(([key, record]) => [key, { ...record }])),
      seats: new Map([...durable.seats].map(([key, seat]) => [key, { ...seat }])),
      ledgerInsertCount: durable.ledgerInsertCount
    };
    const tx = {
      unsafe: async (query, params = []) => {
        const text = String(query);
        if (text.startsWith("update public.poker_state set version = version + 1")) {
          if (working.version !== params[1]) return [];
          working.version += 1;
          working.state = params[2];
          return [{ version: working.version }];
        }
        if (text.startsWith("select version, state from public.poker_state")) {
          return [{ version: working.version, state: structuredClone(working.state) }];
        }
        if (text.includes("from public.chips_transaction_idempotency")) {
          const record = working.registry.get(params[0]);
          return record ? [{ ...record }] : [];
        }
        if (text.startsWith("savepoint") || text.startsWith("release savepoint") || text.startsWith("rollback to savepoint")) return [];
        if (text.includes("from public.chips_accounts") && text.includes("system_key = any")) {
          return params[0].map((key) => working.accounts.get(key)).filter(Boolean).map((account) => ({ ...account }));
        }
        if (text.includes("insert into public.poker_seats")) {
          return [{ seat_no: Number(params[2]) }];
        }
        if (text.includes("update public.poker_seats") && text.includes("set user_id = $4")) {
          const [requestedTableId, seatNo, oldBotUserId, replacementBotUserId, targetStack] = params;
          const seat = working.seats.get(Number(seatNo));
          if (!seat
            || seat.table_id !== requestedTableId
            || seat.user_id !== oldBotUserId
            || seat.status !== "ACTIVE"
            || seat.is_bot !== true) {
            return [];
          }
          const replacement = {
            ...seat,
            user_id: replacementBotUserId,
            stack: Number(targetStack),
            status: "ACTIVE",
            is_bot: true
          };
          working.seats.set(Number(seatNo), replacement);
          return [{ seat_no: replacement.seat_no, user_id: replacement.user_id, stack: replacement.stack }];
        }
        if (text.includes("insert into public.chips_transactions")) {
          durable.transactionInsertSql = text;
          durable.transactionMetadata = params[2];
          if (durable.failFunding) throw new Error("simulated_funding_failure");
          const idempotencyKey = params[3];
          if (working.transactions.has(idempotencyKey)) {
            const duplicate = new Error("duplicate_idempotency_key");
            duplicate.code = "23505";
            duplicate.constraint = "chips_transaction_idempotency_pkey";
            throw duplicate;
          }
          const transaction = { id: `tx-${working.transactions.size + 1}`, idempotency_key: idempotencyKey, payload_hash: params[4], tx_type: params[5], user_id: params[6], created_by: params[7] };
          working.transactions.set(idempotencyKey, transaction);
          working.registry.set(idempotencyKey, {
            idempotency_key: idempotencyKey,
            transaction_id: transaction.id,
            payload_hash: transaction.payload_hash,
            tx_type: transaction.tx_type,
            user_id: transaction.user_id,
            transaction_created_at: null,
          });
          working.ledgerInsertCount += 1;
          return [{ ...transaction }];
        }
        if (text.includes("select count(*) from apply_balance")) {
          const entries = JSON.parse(params[0]);
          for (const entry of entries) {
            const account = [...working.accounts.values()].find((candidate) => candidate.id === entry.account_id);
            if (!account || account.balance + entry.amount < 0) throw new Error("insufficient_funds");
            account.balance += entry.amount;
          }
          return [{ updated_accounts: entries.length, expected_accounts: entries.length, guard_ok: true }];
        }
        if (text.includes("insert into public.chips_entries")) {
          const entries = JSON.parse(params[1]);
          return [{ entries: entries.map((entry, index) => ({ ...entry, entry_seq: index + 1 })) }];
        }
        return [];
      }
    };
    const result = await fn(tx);
    durable.version = working.version;
    durable.state = working.state;
    durable.accounts = working.accounts;
    durable.transactions = working.transactions;
    durable.registry = working.registry;
    durable.seats = working.seats;
    durable.ledgerInsertCount = working.ledgerInsertCount;
    return result;
  };

  return {
    beginSql,
    durable,
    balance(systemKey) {
      return durable.accounts.get(systemKey)?.balance;
    }
  };
}

function replacementFundingFixture({ tableId, expectedVersion = 7, oldStack = 1 } = {}) {
  return [{
    seatNo: 2,
    oldBotUserId: "00000000-0000-4000-8000-0000000000b2",
    replacementBotUserId: "00000000-0000-4000-8000-0000000000c3",
    oldStack,
    targetStack: 100,
    fundingDelta: 100 - oldStack,
    settledHandId: "hand_replacement_funding",
    fromStateVersion: expectedVersion,
    toStateVersion: expectedVersion + 1
  }];
}

function boundedReplacementFundingFixture({ tableId, expectedVersion = 7, oldStack = 1 } = {}) {
  return replacementFundingFixture({ tableId, expectedVersion, oldStack }).map((funding) => ({
    ...funding,
    targetStack: 500,
    fundingDelta: 500 - oldStack
  }));
}

test("replacement funding without a configured human actor atomically increases escrow once and survives writer restart", async () => {
  const tableId = "00000000-0000-4000-8000-000000000705";
  const previousState = { tableId, handId: "hand_replacement_funding", phase: "SETTLED", stacks: {} };
  const nextState = { tableId, handId: "hand_after_replacement", phase: "PREFLOP", stacks: {} };
  const harness = createReplacementFundingDbHarness({ tableId, state: previousState });
  const funding = replacementFundingFixture({ tableId });
  const writerOptions = { env: { SUPABASE_DB_URL: "postgres://example.invalid/db" }, beginSql: harness.beginSql, klog: () => {} };
  const escrowBefore = harness.balance(`POKER_TABLE:${tableId}`);
  const firstWriter = createPersistedStateWriter(writerOptions);
  const first = await firstWriter.writeMutation({
    tableId,
    expectedVersion: 7,
    nextState,
    replacementFundings: funding,
    botFundingSystemKey: "TREASURY"
  });

  assert.equal(first.ok, true);
  assert.equal(first.replacementFundingCommitted, true);
  assert.equal(harness.balance(`POKER_TABLE:${tableId}`), escrowBefore + funding[0].fundingDelta);
  assert.equal(harness.durable.ledgerInsertCount, 1);
  assert.equal(harness.durable.seats.get(2)?.user_id, funding[0].replacementBotUserId);
  assert.equal(harness.durable.seats.get(2)?.stack, funding[0].targetStack);
  assert.equal([...harness.durable.transactions.values()][0]?.created_by, null);
  assert.match(harness.durable.transactionInsertSql, /values\s*\(\$1, \$2, \(\$3::text\)::jsonb,/);

  const restartedManager = createTableManager({ maxSeats: 6, tableBootstrapLoader: async () => ({ ok: false }) });
  assert.equal(restartedManager.restoreTableFromPersisted(tableId, {
    coreState: {
      version: harness.durable.version,
      roomId: tableId,
      maxSeats: 6,
      members: [],
      seats: {},
      publicStacks: {},
      seatDetailsByUserId: {},
      pokerState: harness.durable.state
    },
    presenceByUserId: new Map()
  }).ok, true);
  const restartPlan = restartedManager.prepareSettledHandRollover({ tableId });
  assert.equal(restartPlan.changed, false);
  assert.equal(restartPlan.reason, "hand_not_settled");

  const restartedWriter = createPersistedStateWriter(writerOptions);
  const replay = await restartedWriter.writeMutation({
    tableId,
    expectedVersion: 7,
    nextState,
    replacementFundings: funding,
    botFundingSystemKey: "TREASURY"
  });
  assert.equal(replay.alreadyApplied, true);
  assert.equal(harness.durable.ledgerInsertCount, 1);
  assert.equal(harness.balance(`POKER_TABLE:${tableId}`), escrowBefore + funding[0].fundingDelta);

  const conflict = await restartedWriter.writeMutation({
    tableId,
    expectedVersion: 7,
    nextState: { ...nextState, handId: "different_candidate" },
    replacementFundings: funding,
    botFundingSystemKey: "TREASURY"
  });
  assert.equal(conflict.ok, false);
  assert.equal(conflict.reason, "conflict");
  assert.equal(harness.durable.ledgerInsertCount, 1);
});

test("managed bot top-up atomically persists state, seat and SYSTEM funding without a human actor", async () => {
  const tableId = "00000000-0000-4000-8000-0000000007a5";
  const previousState = { tableId, handId: "hand_managed_settled", phase: "SETTLED", stacks: {} };
  const nextState = { tableId, handId: "hand_managed_next", phase: "PREFLOP", stacks: {} };
  const harness = createReplacementFundingDbHarness({
    tableId,
    state: previousState,
    escrowBalance: 200,
    sourceSystemKey: "POKER_BOT_BANKROLL",
    treasuryBalance: 1_000_000
  });
  const writer = createPersistedStateWriter({
    env: { SUPABASE_DB_URL: "postgres://example.invalid/db" },
    beginSql: harness.beginSql,
    klog: () => {}
  });
  const escrowBefore = harness.balance(`POKER_TABLE:${tableId}`);
  const result = await writer.writeMutation({
    tableId,
    expectedVersion: 7,
    nextState,
    managedBotTopUps: [{
      seatNo: 3,
      botUserId: "00000000-0000-5000-8000-0000000000d3",
      botProfile: "NORMAL",
      targetStack: 500,
      fundingDelta: 500,
      settledHandId: "hand_managed_settled",
      fromStateVersion: 7,
      toStateVersion: 8
    }],
    botFundingSystemKey: "POKER_BOT_BANKROLL"
  });

  assert.equal(result.ok, true);
  assert.equal(result.managedBotTopUpCommitted, true);
  assert.equal(result.fundedManagedBotTopUps.length, 1);
  assert.equal(result.fundedManagedBotTopUps[0].seatNo, 3);
  assert.equal(harness.balance(`POKER_TABLE:${tableId}`), escrowBefore + 500);
  assert.equal(harness.balance("POKER_BOT_BANKROLL"), 1_000_000 - 500);
  assert.equal([...harness.durable.transactions.values()][0]?.created_by, null);
});

test("500 CH replacement funding uses the bounded bot bankroll and preserves its source for replay", async () => {
  const tableId = "00000000-0000-4000-8000-0000000007a8";
  const previousState = { tableId, handId: "hand_bounded_replacement", phase: "SETTLED", stacks: {} };
  const nextState = { tableId, handId: "hand_bounded_next", phase: "PREFLOP", stacks: {} };
  const harness = createReplacementFundingDbHarness({
    tableId,
    state: previousState,
    sourceSystemKey: "POKER_BOT_BANKROLL",
    treasuryBalance: 1_000_000,
    escrowBalance: 50
  });
  const funding = boundedReplacementFundingFixture({ tableId });
  const writer = createPersistedStateWriter({
    env: { SUPABASE_DB_URL: "postgres://example.invalid/db" },
    beginSql: harness.beginSql,
    klog: () => {}
  });
  const result = await writer.writeMutation({
    tableId,
    expectedVersion: 7,
    nextState,
    replacementFundings: funding,
    botFundingSystemKey: "POKER_BOT_BANKROLL"
  });

  assert.equal(result.ok, true);
  assert.equal(result.replacementFundingCommitted, true);
  assert.equal(harness.balance("POKER_BOT_BANKROLL"), 1_000_000 - 499);
  assert.equal(harness.balance("TREASURY"), undefined);
  assert.equal(JSON.parse(harness.durable.transactionMetadata).sourceSystemKey, "POKER_BOT_BANKROLL");
});

test("500 CH replacement funding exhaustion rolls back without a Treasury fallback", async () => {
  const tableId = "00000000-0000-4000-8000-0000000007a9";
  const previousState = { tableId, handId: "hand_bounded_exhausted", phase: "SETTLED", stacks: {} };
  const nextState = { tableId, handId: "hand_bounded_exhausted_next", phase: "PREFLOP", stacks: {} };
  const harness = createReplacementFundingDbHarness({
    tableId,
    state: previousState,
    sourceSystemKey: "POKER_BOT_BANKROLL",
    treasuryBalance: 0,
    escrowBalance: 50
  });
  const funding = boundedReplacementFundingFixture({ tableId });
  const writer = createPersistedStateWriter({
    env: { SUPABASE_DB_URL: "postgres://example.invalid/db" },
    beginSql: harness.beginSql,
    klog: () => {}
  });
  const exhausted = await writer.writeMutation({
    tableId,
    expectedVersion: 7,
    nextState,
    replacementFundings: funding,
    botFundingSystemKey: "POKER_BOT_BANKROLL"
  });
  assert.equal(exhausted.ok, false);
  assert.equal(exhausted.reason, "bot_bounded_bankroll_exhausted");
  assert.equal(harness.durable.version, 7);
  assert.equal(harness.balance("POKER_BOT_BANKROLL"), 0);
  assert.equal(harness.balance("TREASURY"), undefined);
});

test("replacement funding failure rolls back persisted state and escrow", async () => {
  const tableId = "00000000-0000-4000-8000-000000000706";
  const previousState = { tableId, handId: "hand_replacement_funding", phase: "SETTLED", stacks: {} };
  const nextState = { tableId, handId: "hand_after_replacement", phase: "PREFLOP", stacks: {} };
  const harness = createReplacementFundingDbHarness({ tableId, state: previousState });
  harness.durable.failFunding = true;
  const escrowBefore = harness.balance(`POKER_TABLE:${tableId}`);
  const writer = createPersistedStateWriter({
    env: { SUPABASE_DB_URL: "postgres://example.invalid/db" },
    beginSql: harness.beginSql,
    klog: () => {}
  });
  const result = await writer.writeMutation({
    tableId,
    expectedVersion: 7,
    nextState,
    replacementFundings: replacementFundingFixture({ tableId }),
    botFundingSystemKey: "TREASURY"
  });

  assert.equal(result.ok, false);
  assert.equal(result.reason, "db_error");
  assert.equal(harness.durable.version, 7);
  assert.deepEqual(harness.durable.state, previousState);
  assert.equal(harness.durable.seats.get(2)?.user_id, "00000000-0000-4000-8000-0000000000b2");
  assert.equal(harness.durable.seats.get(2)?.stack, 1);
  assert.equal(harness.balance(`POKER_TABLE:${tableId}`), escrowBefore);
  assert.equal(harness.durable.ledgerInsertCount, 0);
});

test("replacement seat identity conflict fails closed before ledger funding", async () => {
  const tableId = "00000000-0000-4000-8000-000000000707";
  const previousState = { tableId, handId: "hand_replacement_conflict", phase: "SETTLED", stacks: {} };
  const nextState = { tableId, handId: "hand_after_replacement_conflict", phase: "PREFLOP", stacks: {} };
  const harness = createReplacementFundingDbHarness({ tableId, state: previousState });
  harness.durable.seats.get(2).user_id = "00000000-0000-4000-8000-0000000000ff";
  const escrowBefore = harness.balance(`POKER_TABLE:${tableId}`);
  const writer = createPersistedStateWriter({
    env: { SUPABASE_DB_URL: "postgres://example.invalid/db" },
    beginSql: harness.beginSql,
    klog: () => {}
  });

  const result = await writer.writeMutation({
    tableId,
    expectedVersion: 7,
    nextState,
    replacementFundings: replacementFundingFixture({ tableId }),
    botFundingSystemKey: "TREASURY"
  });

  assert.equal(result.ok, false);
  assert.equal(result.reason, "replacement_seat_projection_conflict");
  assert.equal(harness.durable.version, 7);
  assert.deepEqual(harness.durable.state, previousState);
  assert.equal(harness.durable.seats.get(2)?.user_id, "00000000-0000-4000-8000-0000000000ff");
  assert.equal(harness.balance(`POKER_TABLE:${tableId}`), escrowBefore);
  assert.equal(harness.durable.ledgerInsertCount, 0);
});

function createDurableActionDbHarness({ tableId, version = 1, state = { tableId, handId: "h1", phase: "PREFLOP" } } = {}) {
  const durable = { version, state: structuredClone(state), requests: new Map(), casCount: 0, failAudit: false };
  const requestKey = (userId, requestId) => `${tableId}:ACT:${requestId}:${userId}`;

  async function beginSql(fn) {
    const working = {
      version: durable.version,
      state: structuredClone(durable.state),
      requests: new Map([...durable.requests].map(([key, value]) => [key, structuredClone(value)])),
      casCount: durable.casCount,
      failAudit: durable.failAudit
    };
    const tx = {
      unsafe: async (query, params = []) => {
        const text = String(query).replace(/\s+/g, " ").trim();
        if (text.startsWith("insert into public.poker_requests")) {
          const key = requestKey(params[1], params[2]);
          if (working.requests.has(key)) return [];
          working.requests.set(key, { payload_hash: params[4], result_json: null });
          return [{ request_id: params[2] }];
        }
        if (text.startsWith("select payload_hash, result_json from public.poker_requests")) {
          const row = working.requests.get(requestKey(params[3], params[2]));
          return row ? [structuredClone(row)] : [];
        }
        if (text.startsWith("update public.poker_requests set result_json")) {
          const key = requestKey(params[3], params[2]);
          const row = working.requests.get(key);
          if (!row || row.payload_hash !== params[4]) return [];
          row.result_json = params[5];
          return [{ request_id: params[2] }];
        }
        if (text.startsWith("update public.poker_state set version = version + 1")) {
          if (working.version !== Number(params[1])) return [];
          working.version += 1;
          working.state = params[2];
          working.casCount += 1;
          return [{ version: working.version }];
        }
        if (text.startsWith("select id from public.poker_actions") || text.startsWith("update public.poker_tables set last_activity_at")) return [];
        if (text.startsWith("insert into public.poker_actions")) {
          if (working.failAudit) throw new Error("audit_failed");
          return [];
        }
        if (text.startsWith("select version, state from public.poker_state")) return [{ version: working.version, state: structuredClone(working.state) }];
        return [];
      }
    };
    const result = await fn(tx);
    durable.version = working.version;
    durable.state = working.state;
    durable.requests = working.requests;
    durable.casCount = working.casCount;
    return result;
  }

  return { beginSql, durable, requestKey };
}

function durableActionRequestFixture({ requestId = "action-1", payloadHash = "a".repeat(64), stateVersion = 2 } = {}) {
  return {
    userId: "00000000-0000-4000-8000-000000000001",
    requestId,
    payloadHash,
    result: { status: "accepted", reason: null, handId: "h1", stateVersion }
  };
}

test("durable ACT commits with state CAS and replays after writer restart", async () => {
  const tableId = "00000000-0000-4000-8000-000000000377";
  const harness = createDurableActionDbHarness({ tableId });
  const options = { env: { SUPABASE_DB_URL: "postgres://example.invalid/db" }, beginSql: harness.beginSql, klog: () => {} };
  const writer = createPersistedStateWriter(options);
  const request = durableActionRequestFixture();
  const nextState = { tableId, handId: "h1", phase: "FLOP" };

  assert.deepEqual(await writer.readDurableActionRequest({ tableId, userId: request.userId, requestId: request.requestId, payloadHash: request.payloadHash }), { outcome: "missing" });
  const committed = await writer.writeMutation({ tableId, expectedVersion: 1, nextState, durableActionRequest: request });
  assert.equal(committed.ok, true);
  assert.equal(committed.outcome, "committed");
  assert.deepEqual(committed.durableResult, request.result);
  assert.equal(harness.durable.version, 2);
  assert.equal(harness.durable.casCount, 1);

  const restartedWriter = createPersistedStateWriter(options);
  const lookup = await restartedWriter.readDurableActionRequest({ tableId, userId: request.userId, requestId: request.requestId, payloadHash: request.payloadHash });
  assert.deepEqual(lookup, { outcome: "durable_replay", durableResult: request.result });
  const raceReplay = await restartedWriter.writeMutation({ tableId, expectedVersion: 1, nextState, durableActionRequest: request });
  assert.equal(raceReplay.outcome, "durable_replay");
  assert.equal(harness.durable.casCount, 1);

  const conflict = await restartedWriter.readDurableActionRequest({ tableId, userId: request.userId, requestId: request.requestId, payloadHash: "b".repeat(64) });
  assert.equal(conflict.outcome, "idempotency_conflict");
});

test("durable ACT failed CAS rolls back reservation and cannot use equal-state fallback", async () => {
  const tableId = "00000000-0000-4000-8000-000000000378";
  const equalState = { tableId, handId: "h1", phase: "FLOP" };
  const harness = createDurableActionDbHarness({ tableId, version: 2, state: equalState });
  const writer = createPersistedStateWriter({ env: { SUPABASE_DB_URL: "postgres://example.invalid/db" }, beginSql: harness.beginSql, klog: () => {} });
  const request = durableActionRequestFixture({ requestId: "cas-loser" });

  const result = await writer.writeMutation({ tableId, expectedVersion: 1, nextState: equalState, durableActionRequest: request });
  assert.equal(result.ok, false);
  assert.equal(result.outcome, "failure");
  assert.equal(result.reason, "conflict");
  assert.equal(harness.durable.requests.has(harness.requestKey(request.userId, request.requestId)), false);
  assert.equal(harness.durable.casCount, 0);
});

test("durable ACT keeps accepted action audit best-effort", async () => {
  const tableId = "00000000-0000-4000-8000-000000000379";
  const harness = createDurableActionDbHarness({ tableId });
  harness.durable.failAudit = true;
  const logs = [];
  const writer = createPersistedStateWriter({ env: { SUPABASE_DB_URL: "postgres://example.invalid/db" }, beginSql: harness.beginSql, klog: (event) => logs.push(event) });
  const request = durableActionRequestFixture({ requestId: "audit-best-effort" });
  const result = await writer.writeMutation({
    tableId,
    expectedVersion: 1,
    nextState: { tableId, handId: "h1", phase: "FLOP" },
    durableActionRequest: request,
    acceptedActionAudit: { handId: "h1", actorUserId: request.userId, action: "CHECK", requestId: request.requestId }
  });

  assert.equal(result.outcome, "committed");
  assert.equal(harness.durable.requests.get(harness.requestKey(request.userId, request.requestId)).result_json.status, "accepted");
  assert.equal(logs.includes("ws_accepted_action_audit_failed"), true);
});

test("enabled durable human ACT rechecks deletion after table lock before any request or state effect", async () => {
  const tableId = "00000000-0000-4000-8000-000000000377";
  const harness = createDurableActionDbHarness({ tableId });
  let deleting = false;
  const queries = [];
  const writer = createPersistedStateWriter({
    env: { SUPABASE_DB_URL: "postgres://example.invalid/db", ACCOUNT_DELETION_ENABLED: "1" },
    beginSql: (fn) => harness.beginSql((tx) => fn({ unsafe: async (sql, params) => {
      queries.push(sql);
      if (sql.startsWith("select id from public.poker_tables")) {
        // Acceptance committed while ACT was delayed obtaining its table lock.
        deleting = true;
        return [{ id: tableId }];
      }
      if (sql.includes("as present")) return [{ present: true, deleting }];
      return tx.unsafe(sql, params);
    } })),
    klog: () => {}
  });
  const result = await writer.writeMutation({ tableId, expectedVersion: 1,
    nextState: { tableId, handId: "h1", phase: "TURN" }, durableActionRequest: durableActionRequestFixture(),
    acceptedActionAudit: { userId: "client-spoofed-actor", source: "bot" } });
  assert.equal(result.ok, false);
  assert.equal(result.reason, "account_not_active");
  assert.equal(harness.durable.version, 1);
  assert.equal(harness.durable.requests.size, 0);
  assert.equal(harness.durable.casCount, 0);
  assert.ok(queries[0].includes("poker_tables"));
  assert.ok(queries[1].includes("pg_advisory_xact_lock"));
  assert.equal(queries.some((sql) => sql.startsWith("insert into public.poker_requests")), false);
});

test("enabled writer allows active durable actor and internal settlement without actor eligibility", async () => {
  const tableId = "00000000-0000-4000-8000-000000000377";
  for (const internal of [false, true]) {
    const harness = createDurableActionDbHarness({ tableId });
    let activeChecks = 0;
    const writer = createPersistedStateWriter({
      env: { SUPABASE_DB_URL: "postgres://example.invalid/db", ACCOUNT_DELETION_ENABLED: "1" },
      beginSql: (fn) => harness.beginSql((tx) => fn({ unsafe: async (sql, params) => {
        if (sql.startsWith("select id from public.poker_tables")) return [{ id: tableId }];
        if (sql.includes("as present")) { activeChecks++; return [{ present: true, deleting: false }]; }
        return tx.unsafe(sql, params);
      } })), klog: () => {}
    });
    const result = await writer.writeMutation({ tableId, expectedVersion: 1,
      nextState: { tableId, handId: "h1", phase: "TURN" },
      ...(internal ? {} : { durableActionRequest: durableActionRequestFixture() }) });
    assert.equal(result.ok, true);
    assert.equal(harness.durable.version, 2);
    assert.equal(activeChecks, internal ? 0 : 1);
  }
});


test('new hand commit denies a suspended actor after table lock; ongoing internal settlement stays separate',async()=>{
 const tableId='00000000-0000-4000-8000-000000000377';
 const actor='00000000-0000-4000-8000-000000000378';
 const h=createDurableActionDbHarness({tableId});
 const writer=createPersistedStateWriter({env:{SUPABASE_DB_URL:'postgres://example.invalid/db',ACCOUNT_DELETION_ENABLED:'1'},
  beginSql:fn=>h.beginSql(tx=>fn({unsafe:async(q,p)=>{
   if(q.startsWith('select id, lifecycle_kind')) return [{id:tableId, lifecycle_kind:'STANDARD'}];
   if(q.startsWith('select user_id from public.poker_seats')) return [{user_id:actor}];
   if(q.includes('as present')) return [{present:true,deleting:true}];
   return tx.unsafe(q,p);
  }})),klog:()=>{}});
 const out=await writer.writeMutation({tableId,expectedVersion:1,
  nextState:{tableId,phase:'PREFLOP',handId:'new-hand'},meta:{mutationKind:'start_hand',actorUserId:actor}});
 assert.equal(out.ok,false);assert.equal(out.reason,'account_not_active');assert.equal(h.durable.casCount,0);
});

test("settlement audit detects misdirected uncalled chips even when every stack balances", async () => {
  let meta;
  await maybeWriteSettlementAudit({
    tx: { unsafe: async (_, params) => { meta = params[9]; return []; } },
    tableId: "t1", stateVersion: 4,
    state: {
      phase: "SETTLED", handId: "wrong-recipient",
      handSeats: [{ userId: "a", seatNo: 1 }, { userId: "b", seatNo: 2 }],
      foldedByUserId: { a: true }, contributionsByUserId: { a: 20, b: 2 },
      handStartStacksByUserId: { a: 100, b: 100 }, stacks: { a: 80, b: 120 },
      handSettlement: { payouts: { b: 22 } },
      showdown: { reason: "all_folded", winners: ["b"],
        potsAwarded: [{ amount: 22, winners: ["b"], eligibleUserIds: ["b"] }] }
    }
  });
  assert.equal(meta.integrity.status, "MISMATCH");
  assert.deepEqual(meta.integrity.flags, ["FOLD_PAYOUT_MISMATCH"]);
});

test("every settlement path rejects a tournament missing from the WS registry, including equal-state retries", async () => {
  for (const mutationKind of ["act", "timeout", "blind_runout"]) {
    for (const replay of [false, true]) {
      const state = { phase: "SETTLED", handId: "h", handSettlement: { handId: "h" } };
      let inserts = 0;
      const writer = createPersistedStateWriter({
        env: { SUPABASE_DB_URL: "postgres://example.invalid/test" },
        beginSql: fn => fn({ unsafe: async query => {
          if (query.includes("poker_tables")) return [{ lifecycle_kind: "TOURNAMENT", status: "OPEN" }];
          if (query.startsWith("update public.poker_state")) return replay ? [] : [{ version: 399 }];
          if (query.startsWith("select version, state")) return [{ version: 399, state }];
          if (query.startsWith("insert into public.poker_actions")) inserts++;
          return [];
        } })
      });
      const result = await writer.writeMutation({
        tableId: "missing", expectedVersion: 398, nextState: state, meta: { mutationKind }
      });
      assert.equal(result.ok, false, mutationKind);
      assert.equal(inserts, 0);
    }
  }
});
