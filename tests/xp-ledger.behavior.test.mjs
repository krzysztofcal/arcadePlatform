import assert from "node:assert/strict";
import test from "node:test";
if (!process.env.SUPABASE_JWT_SECRET) {
  process.env.SUPABASE_JWT_SECRET = "test_supabase_jwt_secret_12345678901234567890";
}
const { createXpLedgerKeys, executeAtomicXpAward, readXpTotals } = await import("../netlify/functions/_shared/xp-ledger.mjs");
const { buildXpStatusSnapshot, persistXpProfileSnapshot, readCanonicalXpStatus } = await import("../netlify/functions/_shared/xp-status.mjs");

const keys = createXpLedgerKeys({ namespace: "test:xp", lockPrefix: "test:lock:" });

test("XP ledger keys are stable and session-scoped", () => {
  assert.equal(keys.daily("user-1", "2026-07-12"), "test:xp:daily:user-1:2026-07-12");
  assert.equal(keys.total("user-1"), "test:xp:total:user-1");
  assert.match(keys.session("user-1", "session-1"), /^test:xp:session:[0-9a-f]{64}$/);
  assert.match(keys.sessionSync("user-1", "session-1"), /^test:xp:session:last:[0-9a-f]{64}$/);
  assert.match(keys.registry("user-1", "session-1"), /^test:xp:registry:[0-9a-f]{64}$/);
  assert.notEqual(keys.session("user-1", "session-1"), keys.session("user-1", "session-2"));
});

test("canonical totals reader returns normalized daily lifetime and session counters", async () => {
  const values = new Map([
    [keys.daily("user-1", "2026-07-12"), "25.9"],
    [keys.total("user-1"), "320"],
    [keys.session("user-1", "session-1"), "18"],
    [keys.sessionSync("user-1", "session-1"), "1783840000000"],
  ]);
  const snapshot = await readXpTotals({ store: { get: async (key) => values.get(key) }, keys, userId: "user-1", sessionId: "session-1", dayKey: "2026-07-12" });
  assert.deepEqual(snapshot, { current: 25, lifetime: 320, sessionTotal: 18, lastSync: 1783840000000 });
});

test("status without a session does not read or create session state", async () => {
  const reads = [];
  const snapshot = await readXpTotals({ store: { get: async (key) => { reads.push(key); return "0"; } }, keys, userId: "user-1", sessionId: null, dayKey: "2026-07-12" });
  assert.equal(reads.length, 2);
  assert.equal(reads.some((key) => key.includes(":session:")), false);
  assert.deepEqual(snapshot, { current: 0, lifetime: 0, sessionTotal: 0, lastSync: 0 });
});

test("totals error policy is explicit for authoritative and legacy adapters", async () => {
  const failingStore = { get: async () => { throw new Error("redis unavailable"); } };
  await assert.rejects(() => readXpTotals({ store: failingStore, keys, userId: "user-1", dayKey: "2026-07-12" }), /redis unavailable/);
  assert.deepEqual(
    await readXpTotals({ store: failingStore, keys, userId: "user-1", dayKey: "2026-07-12", onError: "zero" }),
    { current: 0, lifetime: 0, sessionTotal: 0, lastSync: 0 },
  );
});

test("canonical status snapshot is allowlisted and preserves a supplied compatibility session id", () => {
  assert.deepEqual(buildXpStatusSnapshot({
    totals: { current: 25, lifetime: 320, sessionTotal: 18, lastSync: 123, internalKey: "secret" },
    dailyCap: 3000,
    deltaCap: 300,
    sessionId: "legacy-session",
    dayKey: "2026-07-12",
    nextReset: 1783900800000,
  }), {
    ok: true, awarded: 0, granted: 0, cap: 3000, capDelta: 300,
    totalLifetime: 320, sessionTotal: 18, lastSync: 123, status: "statusOnly", sessionId: "legacy-session",
    totalToday: 25, remaining: 2975, dayKey: "2026-07-12", nextReset: 1783900800000,
  });
});

test("canonical status read projects totals and persists only the derived authenticated snapshot", async () => {
  let persisted = null;
  const result = await readCanonicalXpStatus({
    readTotals: async () => ({ current: 40, lifetime: 500, sessionTotal: 0, lastSync: 0 }),
    dailyCap: 3000,
    deltaCap: 300,
    dayKey: "2026-07-12",
    nextReset: 1783900800000,
    supabaseUserId: "user-1",
    persistProfile: async (value) => { persisted = value; },
  });
  assert.equal(result.payload.totalLifetime, 500);
  assert.equal(result.payload.totalToday, 40);
  assert.equal(result.payload.remaining, 2960);
  assert.equal(Object.hasOwn(result.payload, "userId"), false);
  assert.deepEqual(persisted, { userId: "user-1", totalXp: 500 });
});

test("derived profile persistence normalizes totals and fails without changing canonical status", async () => {
  let saved = null;
  assert.equal(await persistXpProfileSnapshot({ userId: "user-1", totalXp: 12.9, now: 10, save: async (value) => { saved = value; } }), true);
  assert.deepEqual(saved, { userId: "user-1", totalXp: 12, now: 10 });
  assert.equal(await persistXpProfileSnapshot({ userId: "user-1", totalXp: 12, save: async () => { throw new Error("profile unavailable"); } }), false);
});

test("saveUserProfile skips the guarded write when the stored total is unchanged", async () => {
  const { saveUserProfile } = await import("../netlify/functions/_shared/store-upstash.mjs");
  const userId = "55555555-5555-4555-8555-555555555555";
  const first = await saveUserProfile({ userId, totalXp: 50, now: 1_000_000 });
  const same = await saveUserProfile({ userId, totalXp: 50, now: 9_000_000 });
  assert.equal(same.totalXp, 50);
  assert.equal(same.updatedAt, first.updatedAt, "an unchanged total must not be rewritten");
  const changed = await saveUserProfile({ userId, totalXp: 60, now: 9_000_000 });
  assert.equal(changed.totalXp, 60);
  assert.notEqual(changed.updatedAt, first.updatedAt);
});
test("atomic award executor normalizes results and preserves legacy lock retry", async () => {
  let calls = 0;
  let delayed = false;
  const result = await executeAtomicXpAward({
    store: { eval: async () => (++calls === 1 ? [0, 10, 2, 20, 100, 6, 90, 50] : [5, 15, 7, 25, 110, 0]) },
    script: "return {}", keys: ["key"], args: [1], retryLocked: true,
    retryDelay: async () => { delayed = true; },
  });
  assert.equal(calls, 2);
  assert.equal(delayed, true);
  assert.deepEqual({ granted: result.granted, dailyTotal: result.dailyTotal, sessionTotal: result.sessionTotal, lifetime: result.lifetime, lastSync: result.lastSync, status: result.status },
    { granted: 5, dailyTotal: 15, sessionTotal: 7, lifetime: 25, lastSync: 110, status: 0 });
});

test("enabled lifecycle protection propagates snapshot failure instead of returning successful XP status", async () => {
  const previous = process.env.ACCOUNT_DELETION_ENABLED;
  process.env.ACCOUNT_DELETION_ENABLED = "1";
  const error = Object.assign(new Error("account_redis_fenced"), { code: "account_redis_fenced" });
  try {
    await assert.rejects(readCanonicalXpStatus({
      readTotals: async () => ({ lifetime: 500, current: 10 }), supabaseUserId: "user-1",
      persistProfile: ({ userId, totalXp }) => persistXpProfileSnapshot({ userId, totalXp, save: async () => { throw error; } })
    }), { code: "account_redis_fenced" });
  } finally {
    if (previous === undefined) delete process.env.ACCOUNT_DELETION_ENABLED;
    else process.env.ACCOUNT_DELETION_ENABLED = previous;
  }
});

test("status op with matching or missing-zero profile performs no guarded write", async () => {
  let persistCalls = 0;
  const zeroMissing = await readCanonicalXpStatus({
    readTotals: async () => ({ current: 0, lifetime: 0, sessionTotal: 0, lastSync: 0 }),
    readProfile: async () => null,
    dailyCap: 3000,
    deltaCap: 300,
    dayKey: "2026-07-12",
    nextReset: 1783900800000,
    supabaseUserId: "user-zero",
    persistProfile: async () => { persistCalls += 1; },
  });
  assert.equal(zeroMissing.payload.totalLifetime, 0);
  assert.equal(persistCalls, 0);

  const matchingProfile = await readCanonicalXpStatus({
    readTotals: async () => ({ current: 10, lifetime: 250, sessionTotal: 0, lastSync: 0 }),
    readProfile: async () => ({ userId: "user-match", totalXp: 250 }),
    dailyCap: 3000,
    deltaCap: 300,
    dayKey: "2026-07-12",
    nextReset: 1783900800000,
    supabaseUserId: "user-match",
    persistProfile: async () => { persistCalls += 1; },
  });
  assert.equal(matchingProfile.payload.totalLifetime, 250);
  assert.equal(persistCalls, 0);

  const staleProfile = await readCanonicalXpStatus({
    readTotals: async () => ({ current: 10, lifetime: 250, sessionTotal: 0, lastSync: 0 }),
    readProfile: async () => ({ userId: "user-stale", totalXp: 200 }),
    dailyCap: 3000,
    deltaCap: 300,
    dayKey: "2026-07-12",
    nextReset: 1783900800000,
    supabaseUserId: "user-stale",
    persistProfile: async () => { persistCalls += 1; },
  });
  assert.equal(staleProfile.payload.totalLifetime, 250);
  assert.equal(persistCalls, 1);

  const { saveUserProfile, getUserProfile } = await import("../netlify/functions/_shared/store-upstash.mjs");
  const zeroUserId = "66666666-6666-4666-8666-666666666666";
  const skipped = await saveUserProfile({ userId: zeroUserId, totalXp: 0, now: 1_000_000 });
  assert.equal(skipped, null);
  assert.equal(await getUserProfile(zeroUserId), null);
});

test("calculate-xp status op is read-only when unchanged and converts anonymous XP only when present", async () => {
  const { createHmac } = await import("node:crypto");
  const prevDaily = process.env.XP_DAILY_SECRET;
  const prevDel = process.env.ACCOUNT_DELETION_ENABLED;
  const secret = process.env.SUPABASE_JWT_SECRET;
  process.env.XP_DAILY_SECRET = "test-secret-for-daily-32chars-long";
  process.env.ACCOUNT_DELETION_ENABLED = "0";
  try {
    const { store, getUserProfile } = await import("../netlify/functions/_shared/store-upstash.mjs");
    const { legacyHandler } = await import("../netlify/functions/calculate-xp.mjs");
    const userId = "77777777-7777-4777-8777-777777777777";
    const anonId = "anon-status-test-1";
    const b64 = (obj) => Buffer.from(JSON.stringify(obj)).toString("base64url");
    const signingInput = `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: userId, exp: Math.floor(Date.now() / 1000) + 3600 })}`;
    const sig = createHmac("sha256", secret).update(signingInput).digest("base64url");
    const token = `${signingInput}.${sig}`;

    let writes = 0;
    let evals = 0;
    const origSet = store.set.bind(store);
    const origSetex = store.setex.bind(store);
    const origEval = store.eval.bind(store);
    store.set = async (...args) => { writes += 1; return origSet(...args); };
    store.setex = async (...args) => { writes += 1; return origSetex(...args); };
    store.eval = async (...args) => { evals += 1; return origEval(...args); };
    try {
      // 1. No anon XP and no stored profile (0 === 0): zero writes, zero evals
      const res1 = await legacyHandler({
        httpMethod: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
        body: JSON.stringify({ anonId, operation: "status" }),
      });
      assert.equal(res1.statusCode, 200);
      const body1 = JSON.parse(res1.body);
      assert.equal(body1.totalLifetime, 0);
      assert.equal(body1.anonConversionChecked, true);
      assert.equal(writes, 0);
      assert.equal(evals, 0);
      assert.equal(await getUserProfile(userId), null);

      // 2. Seed anonymous XP: converts once, updates profile once
      const anonKeys = createXpLedgerKeys({ namespace: "kcswh:xp:v2", anonymous: true });
      await origSet(anonKeys.total(anonId), "25");
      const res2 = await legacyHandler({
        httpMethod: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
        body: JSON.stringify({ anonId, operation: "status" }),
      });
      assert.equal(res2.statusCode, 200);
      const body2 = JSON.parse(res2.body);
      assert.equal(body2.totalLifetime, 25);
      assert.deepEqual(body2.conversion, { converted: 25 });
      assert.equal(evals, 1);
      assert.equal(writes, 1);
      assert.equal((await getUserProfile(userId))?.totalXp, 25);

      // 3. Subsequent status op with matching profile and migration marker: zero writes, zero evals
      const res3 = await legacyHandler({
        httpMethod: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
        body: JSON.stringify({ anonId, operation: "status" }),
      });
      assert.equal(res3.statusCode, 200);
      assert.equal(JSON.parse(res3.body).totalLifetime, 25);
      assert.equal(evals, 1);
      assert.equal(writes, 1);
    } finally {
      store.set = origSet;
      store.setex = origSetex;
      store.eval = origEval;
    }
  } finally {
    if (prevDaily === undefined) delete process.env.XP_DAILY_SECRET;
    else process.env.XP_DAILY_SECRET = prevDaily;
    if (prevDel === undefined) delete process.env.ACCOUNT_DELETION_ENABLED;
    else process.env.ACCOUNT_DELETION_ENABLED = prevDel;
  }
});
