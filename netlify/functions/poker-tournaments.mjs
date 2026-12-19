// #797 Sit & Go: summary (public or own), register and unregister. Contract: specs/797-sit-and-go/plan.md.
import { baseHeaders, beginSql, corsHeaders, extractBearerToken, klog, verifySupabaseJwt } from "./_shared/supabase-admin.mjs";
import { readTournamentSummary, registerForTournament, unregisterFromTournament } from "./_shared/poker-tournaments.mjs";
import { withLegacyHandler } from "./_shared/with-legacy-handler.mjs";

const RATE_LIMIT_PER_MIN = 20;
const MAX_BODY = 1024;
const PUBLIC_CODES = new Set([
  "invalid_request", "request_key_reused", "access_restricted", "not_enabled", "entry_not_found", "tournament_closed",
  "qualification_required", "tournament_on_hold", "already_registered", "already_playing", "insufficient_funds", "tournament_busy",
]);

// Per-user limit for POST before any transaction (fails open on a limiter error, like other poker endpoints).
async function allowUserRequest(userId) {
  try {
    const { atomicRateLimitIncr } = await import("./_shared/store-upstash.mjs");
    const { count } = await atomicRateLimitIncr(`kcswh:poker:tournaments:${userId}:${Math.floor(Date.now() / 60000)}`, 60);
    return count <= RATE_LIMIT_PER_MIN;
  } catch (error) {
    klog("poker_tournaments_rate_limit_failed", { code: error?.code || "error" });
    return true;
  }
}

export function createPokerTournamentsHandler(deps = {}) {
  const env = deps.env || process.env;
  const allow = deps.allowUserRequest || allowUserRequest;
  const begin = deps.beginSql || beginSql;
  const verifyJwt = deps.verifySupabaseJwt || verifySupabaseJwt;
  const readSummary = deps.readTournamentSummary || readTournamentSummary;
  return async (event) => {
    const cors = corsHeaders(event.headers?.origin || event.headers?.Origin);
    const hasAuth = !!(event.headers?.authorization || event.headers?.Authorization);
    const reply = (statusCode, body, cache = "private, no-store") => ({
      statusCode,
      headers: { ...baseHeaders(), ...(cors || {}), "access-control-allow-methods": "GET, POST, OPTIONS", "cache-control": cache, vary: "Authorization, Origin" },
      body: statusCode === 204 ? "" : JSON.stringify(body),
    });
    if (env.CHIPS_ENABLED !== "1") return reply(404, { error: "not_found" });
    if (!cors) return reply(403, { error: "forbidden_origin" });
    if (event.httpMethod === "OPTIONS") return reply(204, {});
    if (event.httpMethod !== "GET" && event.httpMethod !== "POST") return reply(405, { error: "method_not_allowed" });
    try {
      if (event.httpMethod === "GET" && !hasAuth) {
        return reply(200, await begin((tx) => readSummary(tx)), "public, max-age=15");
      }
      const auth = await verifyJwt(extractBearerToken(event.headers));
      if (!auth?.valid || !auth.userId) return reply(401, { error: "unauthorized" });
      if (event.httpMethod === "GET") {
        return reply(200, await begin((tx) => readSummary(tx, { userId: auth.userId, waiting: event.queryStringParameters?.waiting === "1" })));
      }
      if (typeof event.body === "string" && event.body.length > MAX_BODY) return reply(400, { error: "invalid_request" });
      let body;
      try { body = JSON.parse(event.body || "{}"); } catch { return reply(400, { error: "invalid_request" }); }
      if (!body || typeof body !== "object" || Array.isArray(body)) return reply(400, { error: "invalid_request" });
      if (!(await allow(auth.userId))) return reply(429, { error: "rate_limited" });
      if (body.action === "register" && Object.keys(body).every((k) => ["action", "slotAt", "requestKey", "kind", "entryCh"].includes(k))) {
        return reply(200, await begin((tx) => registerForTournament(tx, { userId: auth.userId, requestKey: body.requestKey, slotAt: body.slotAt, kind: body.kind, entryCh: body.entryCh })));
      }
      if (body.action === "unregister" && Object.keys(body).every((k) => ["action", "entryId", "requestKey"].includes(k))) {
        return reply(200, await begin((tx) => unregisterFromTournament(tx, { userId: auth.userId, requestKey: body.requestKey, entryId: body.entryId })));
      }
      return reply(400, { error: "invalid_request" });
    } catch (error) {
      const code = error?.code;
      // A database without the tournament migration: the first read (tournament settings) finds no table, so
      // tournaments are simply off (no error, no log per request). Any other missing relation stays a 503 + log.
      if (code === "42P01" && /relation "(?:private\.)?tournament_(?:settings|runtime)" does not exist/.test(String(error?.message || ""))) {
        if (event.httpMethod === "GET") {
          return reply(200, { enabled: false, serverTime: new Date().toISOString(), next: null }, hasAuth ? "private, no-store" : "public, max-age=60");
        }
        return reply(404, { error: "not_enabled" });
      }
      if (code === "unauthorized") return reply(401, { error: "unauthorized" });
      if (PUBLIC_CODES.has(code) && Number.isInteger(error?.status)) return reply(error.status, { error: code });
      klog("poker_tournaments_failed", { code: code || "error" });
      return reply(503, { error: "unavailable" });
    }
  };
}

const handler = createPokerTournamentsHandler();
export { handler as legacyHandler };
export default withLegacyHandler(handler);
