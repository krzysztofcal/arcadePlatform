import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { createSupabaseJwt, parseJsonBody } from "./helpers/xp-test-helpers.mjs";
import { verifySignedXpSessionToken } from "../netlify/functions/_shared/xp-server-session.mjs";

// The handlers select their store and auth configuration at import time.
const ns = "test:xp:v2";
const secret = "test_supabase_jwt_secret_12345678901234567890";
Object.assign(process.env, {
  NODE_ENV: "test",
  XP_TEST_MODE: "1",
  XP_KEY_NS: ns,
  XP_REDIS_VERSION: "2",
  XP_REDIS_ENV: "",
  XP_REQUIRE_SERVER_SESSION: "0",
  XP_SERVER_SESSION_WARN_MODE: "0",
  XP_SESSION_SECRET: "test-session-secret-for-identity-only",
  XP_DAILY_SECRET: "test-secret-for-daily-32chars-long",
  ACCOUNT_DELETION_ENABLED: "0",
  SUPABASE_JWT_SECRET: secret,
  SUPABASE_URL: "https://identity.invalid",
  SUPABASE_ANON_KEY: "test-anon-key",
  SUPABASE_SERVICE_ROLE_KEY: "",
});

const { store, isMemoryStore, getUserProfile } = await import("../netlify/functions/_shared/store-upstash.mjs");
assert.equal(isMemoryStore, true);
const { legacyHandler: calculateXp } = await import("../netlify/functions/calculate-xp.mjs");
const { legacyHandler: startSession } = await import("../netlify/functions/start-session.mjs");
const leaderboard = `${ns}:leaderboard:v1:all_time`;

beforeEach((t) => {
  t.mock.method(globalThis, "fetch", async () => assert.fail("Unexpected network request"));
});

function post(body, token) {
  return {
    httpMethod: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: JSON.stringify(body),
    queryStringParameters: {},
  };
}

function award(token, anonId) {
  const now = Date.now();
  return calculateXp(post({
    userId: anonId,
    sessionId: `session-${anonId}`,
    gameId: "tetris",
    windowStart: now - 10000,
    windowEnd: now,
    inputEvents: 10,
    visibilitySeconds: 10,
    scoreDelta: 100,
  }, token));
}

test("A4: calculate-xp migrates guest XP and awards new XP to the verified JWT subject", async () => {
  const guestKey = `${ns}:total:anon-body-id`;
  await store.set(guestKey, "37");
  const response = await award(createSupabaseJwt({ sub: "user-abc", secret }), "anon-body-id");
  const body = parseJsonBody(response);
  assert.equal(response.statusCode, 200);
  assert.equal(body.ok, true);
  assert.equal(body.conversion.converted, 37);
  assert.ok(body.awarded > 0);
  assert.equal(body.totalLifetime, 37 + body.awarded);
  assert.equal(Number(await store.get(`${ns}:total:user-abc`)), body.totalLifetime);
  assert.equal(await store.get(guestKey), null);
  assert.equal(await store.zscore(leaderboard, "user-abc"), body.totalLifetime);
  assert.equal(await store.zscore(leaderboard, "anon-body-id"), null);
});

test("A4: migration updates the verified user's leaderboard even without a new award", async () => {
  // An award in the same request could mask a missing leaderboard update during conversion.
  await store.set(`${ns}:total:anon-status`, "19");
  const token = createSupabaseJwt({ sub: "user-status", secret });
  const response = await calculateXp(post({ operation: "status", anonId: "anon-status" }, token));
  assert.equal(response.statusCode, 200);
  assert.equal(parseJsonBody(response).conversion.converted, 19);
  assert.equal(await store.zscore(leaderboard, "user-status"), 19);
  assert.equal(await store.zscore(leaderboard, "anon-status"), null);
});

test("A4b: calculate-xp uses the remote Supabase identity for ES256 tokens", async () => {
  // Only the remote verifier can vouch for the identity. The local payload is untrusted.
  const encode = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const payload = { sub: "unverified-subject", exp: Math.floor(Date.now() / 1000) + 3600 };
  const token = `${encode({ alg: "ES256", typ: "JWT" })}.${encode(payload)}.signature`;
  const userId = "user-es256";
  fetch.mock.mockImplementation(async () => Response.json({ id: userId }));
  const response = await award(token, "anon-es256");
  assert.equal(fetch.mock.callCount(), 1);
  const [url, options] = fetch.mock.calls[0].arguments;
  assert.equal(url, "https://identity.invalid/auth/v1/user");
  assert.equal(options.headers.authorization, `Bearer ${token}`);
  assert.equal(response.statusCode, 200);
  const body = parseJsonBody(response);
  assert.ok(body.awarded > 0);
  assert.equal(Number(await store.get(`${ns}:total:${userId}`)), body.awarded);
  assert.equal(await store.zscore(leaderboard, userId), body.awarded);
  assert.equal(await store.get(`${ns}:total:${payload.sub}`), null);
  const profile = await getUserProfile(userId);
  assert.equal(profile.userId, userId);
  assert.equal(profile.totalXp, body.awarded);
});

test("A5: calculate-xp rejects an invalid JWT instead of awarding guest XP", async (t) => {
  const writes = t.mock.method(store, "eval");
  const response = await award("bad.token", "anon-xyz");
  assert.equal(response.statusCode, 401);
  assert.equal(parseJsonBody(response).error, "unauthorized");
  assert.equal(writes.mock.callCount(), 0);
  assert.equal(await store.get(`${ns}:total:anon-xyz`), null);
});

test("A6: start-session prefers JWT identity and rejects missing identity", async () => {
  const token = createSupabaseJwt({ sub: "user-start-1", secret });
  const response = await startSession(post({ anonId: "anon-client" }, token));
  const body = parseJsonBody(response);
  assert.equal(response.statusCode, 200);
  assert.equal(body.ok, true);
  assert.ok(body.sessionId);
  assert.ok(body.sessionToken);
  const signed = verifySignedXpSessionToken(body.sessionToken, process.env.XP_SESSION_SECRET);
  assert.equal(signed.valid, true);
  assert.equal(signed.userId, "user-start-1");
  assert.equal(signed.sessionId, body.sessionId);
  const session = JSON.parse(await store.get(`${ns}:server-session:${body.sessionId}`));
  assert.equal(session.userId, "user-start-1");
  assert.equal(session.identityMode, "user");

  const missing = await startSession(post({}));
  assert.equal(missing.statusCode, 400);
  assert.equal(parseJsonBody(missing).error, "missing_identity");
});
