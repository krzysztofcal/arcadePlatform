import assert from "node:assert/strict";
import test from "node:test";
import "./_setup/xp-test-env.mjs";
import { createPokerTournamentsHandler } from "../netlify/functions/poker-tournaments.mjs";

const ORIGIN = "https://play.kcswh.pl";
const ev = (method, { auth = null, body = null } = {}) => ({
  httpMethod: method, headers: { origin: ORIGIN, ...(auth ? { authorization: `Bearer ${auth}` } : {}) }, body: body ? JSON.stringify(body) : null,
});

test("endpoint: public GET is cacheable without me; authenticated GET is private; invalid JWT is 401; errors keep their status", async () => {
  const calls = [];
  const handler = createPokerTournamentsHandler({
    env: { CHIPS_ENABLED: "1", XP_CORS_ALLOW: ORIGIN },
    allowUserRequest: async () => true,
    verifySupabaseJwt: async (token) => (token === "good" ? { valid: true, userId: "11111111-1111-4111-8111-111111111111" } : { valid: false }),
    beginSql: async (fn) => fn({ unsafe: async (q) => { calls.push(q); return []; } }),
    readTournamentSummary: async (_tx, opts = {}) => ({ enabled: true, serverTime: "2030-01-01T00:00:00.000Z", next: null, ...(opts.userId ? { me: { registeredSlotAt: null } } : {}) }),
  });
  const pub = await handler(ev("GET"));
  assert.equal(pub.statusCode, 200); assert.equal(pub.headers["cache-control"], "public, max-age=15");
  assert.equal("me" in JSON.parse(pub.body), false);
  const priv = await handler(ev("GET", { auth: "good" }));
  assert.equal(priv.statusCode, 200); assert.equal(priv.headers["cache-control"], "private, no-store");
  assert.equal((await handler(ev("GET", { auth: "bad" }))).statusCode, 401);
  const badKey = await handler(ev("POST", { auth: "good", body: { action: "register", slotAt: "2030-01-01T00:00:00.000Z", requestKey: "x" } }));
  assert.equal(badKey.statusCode, 400); assert.deepEqual(JSON.parse(badKey.body), { error: "invalid_request" });
  for (const [kind, entryCh] of [["SIT_AND_GO", 100], ["SPECIAL", 500]]) {
    const quoted = await handler(ev("POST", { auth: "good", body: { action: "register", kind, entryCh,
      slotAt: "2030-01-01T00:00:00.000Z", requestKey: "valid-key" } }));
    assert.equal(quoted.statusCode, 404, "quote reaches the disabled database instead of failing request validation");
    assert.equal(JSON.parse(quoted.body).error, "not_enabled");
  }
  const extra = await handler(ev("POST", { auth: "good", body: { action: "register", slotAt: "x", requestKey: "abcdefgh", userId: "x" } }));
  assert.equal(extra.statusCode, 400);
  const off = createPokerTournamentsHandler({ env: { CHIPS_ENABLED: "0" } });
  assert.equal((await off(ev("GET"))).statusCode, 404);
});


test("endpoint: without the tournament migration GET says off and POST is not_enabled", async () => {
  const missing = async () => { throw Object.assign(new Error('relation "private.tournament_settings" does not exist'), { code: "42P01" }); };
  const handler = createPokerTournamentsHandler({
    env: { CHIPS_ENABLED: "1", XP_CORS_ALLOW: ORIGIN },
    allowUserRequest: async () => true,
    verifySupabaseJwt: async () => ({ valid: true, userId: "11111111-1111-4111-8111-111111111111" }),
    beginSql: async (fn) => fn({ unsafe: async () => [] }),
    readTournamentSummary: missing,
  });
  const pub = await handler(ev("GET"));
  assert.equal(pub.statusCode, 200); assert.equal(pub.headers["cache-control"], "public, max-age=60");
  assert.equal(JSON.parse(pub.body).enabled, false);
  assert.equal((await handler(ev("GET", { auth: "good" }))).headers["cache-control"], "private, no-store");
  const other = createPokerTournamentsHandler({
    env: { CHIPS_ENABLED: "1", XP_CORS_ALLOW: ORIGIN },
    readTournamentSummary: async () => { throw Object.assign(new Error('relation "public.something_else" does not exist'), { code: "42P01" }); },
    beginSql: async (fn) => fn({ unsafe: async () => [] }),
  });
  assert.equal((await other(ev("GET"))).statusCode, 503, "another missing relation is a real failure");
  const similar = createPokerTournamentsHandler({
    env: { CHIPS_ENABLED: "1", XP_CORS_ALLOW: ORIGIN },
    readTournamentSummary: async () => { throw Object.assign(new Error('relation "private.tournament_settings_backup" does not exist'), { code: "42P01" }); },
    beginSql: async (fn) => fn({ unsafe: async () => [] }),
  });
  assert.equal((await similar(ev("GET"))).statusCode, 503, "a similar name is not the settings table");
});
