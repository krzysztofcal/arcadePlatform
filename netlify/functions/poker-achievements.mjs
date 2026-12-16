import { baseHeaders, beginSql, corsHeaders, extractBearerToken, klog, verifySupabaseJwt } from "./_shared/supabase-admin.mjs";
import { CODE_RE, markSeen, readAchievements } from "./_shared/poker-achievements.mjs";
import { withLegacyHandler } from "./_shared/with-legacy-handler.mjs";

const RATE_LIMIT_PER_MIN = 30;

// Per-user limit before any transaction (fails open on a limiter error, like profile-public). Lazy import keeps the
// XP store out of module load.
async function allowUserRequest(userId) {
  try {
    const { atomicRateLimitIncr } = await import("./_shared/store-upstash.mjs");
    const { count } = await atomicRateLimitIncr(`kcswh:poker:achievements:${userId}:${Math.floor(Date.now() / 60000)}`, 60);
    return count <= RATE_LIMIT_PER_MIN;
  } catch (error) {
    klog("poker_achievements_rate_limit_failed", { code: error?.code || "error" });
    return true;
  }
}

export function createPokerAchievementsHandler(deps = {}) {
  const env = deps.env || process.env;
  const allow = deps.allowUserRequest || allowUserRequest;
  const begin = deps.beginSql || beginSql;
  const verifyJwt = deps.verifySupabaseJwt || verifySupabaseJwt;
  return async (event) => {
    const cors = corsHeaders(event.headers?.origin || event.headers?.Origin);
    const reply = (statusCode, body) => ({
      statusCode,
      headers: { ...baseHeaders(), ...(cors || {}), "access-control-allow-methods": "GET, POST, OPTIONS", "cache-control": "no-store" },
      body: statusCode === 204 ? "" : JSON.stringify(body)
    });
    if (env.CHIPS_ENABLED !== "1") return reply(404, { error: "not_found" });
    if (!cors) return reply(403, { error: "forbidden_origin" });
    if (event.httpMethod === "OPTIONS") return reply(204, {});
    if (event.httpMethod !== "GET" && event.httpMethod !== "POST") return reply(405, { error: "method_not_allowed" });
    const auth = await verifyJwt(extractBearerToken(event.headers));
    if (!auth?.valid || !auth.userId) return reply(401, { error: "unauthorized" });
    if (!(await allow(auth.userId))) return reply(429, { error: "rate_limit_exceeded" });
    try {
      if (event.httpMethod === "GET") {
        const lang = event.queryStringParameters?.lang === "pl" ? "pl" : "en";
        return reply(200, await begin((tx) => readAchievements(tx, auth.userId, lang)));
      }
      if (typeof event.body === "string" && event.body.length > 2048) return reply(400, { error: "invalid_request" });
      let body;
      try { body = JSON.parse(event.body || "{}"); } catch { return reply(400, { error: "invalid_json" }); }
      const codes = body?.seen;
      if (!body || Object.keys(body).some((key) => key !== "seen") || !Array.isArray(codes) || codes.length < 1 || codes.length > 40
        || !codes.every((code) => typeof code === "string" && CODE_RE.test(code))) {
        return reply(400, { error: "invalid_request" });
      }
      return reply(200, await begin((tx) => markSeen(tx, auth.userId, [...new Set(codes)])));
    } catch (error) {
      klog("poker_achievements_failed", { userId: auth.userId, code: error?.code || "error" });
      return reply(503, { error: "unavailable" });
    }
  };
}

const handler = createPokerAchievementsHandler();
export { handler as legacyHandler };
export default withLegacyHandler(handler);
