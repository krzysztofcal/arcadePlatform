import { featureSwitches } from "./_shared/feature-switches.mjs";
import { xpStoreUnavailableResponse } from "./_shared/store-upstash.mjs";
import { extractBearerToken, verifySupabaseJwt, klog } from "./_shared/supabase-admin.mjs";
import {
  allowLeaderboardRead,
  baseHeaders,
  configuredRateLimit,
  errorResponse,
  json,
  leaderboardCors,
  leaderboardEnabled,
} from "./_shared/xp-leaderboard-http.mjs";
import { parseLeaderboardQuery, readLeaderboardPage } from "./_shared/xp-leaderboard-read.mjs";
import { withLegacyHandler } from "./_shared/with-legacy-handler.mjs";

function createXpLeaderboardHandler(deps = {}) {
  const env = deps.env || process.env;
  const verifyJwt = deps.verifySupabaseJwt || verifySupabaseJwt;
  const enabled = deps.leaderboardEnabled || leaderboardEnabled;
  const leaderboardSwitch = deps.leaderboardSwitch || (() => featureSwitches.isEnabled("xp_leaderboard"));
  const allowRead = deps.allowLeaderboardRead || ((event) => allowLeaderboardRead(event, {
    scope: "public",
    limit: configuredRateLimit(env.XP_LEADERBOARD_RATE_LIMIT_IP_PER_MIN),
  }));
  const readPage = deps.readLeaderboardPage || readLeaderboardPage;
  return async function handler(event) {
    const startedAt = Date.now();
    const origin = event.headers?.origin || event.headers?.Origin;
    const cors = leaderboardCors(origin);
    if (!cors) return json(403, baseHeaders(), { error: "forbidden_origin" });
    if (event.httpMethod === "OPTIONS") return { statusCode: 204, headers: cors, body: "" };
    if (event.httpMethod !== "GET") return json(405, cors, { error: "method_not_allowed" });
    let options;
    try {
      const token = extractBearerToken(event.headers);
      if (!token) return json(401, cors, { error: "unauthorized" });
      const auth = await verifyJwt(token);
      if (!auth.valid || !auth.userId) return json(401, cors, { error: "unauthorized" });
      if (!enabled(env, event)) return json(404, cors, { error: "not_found" });
      const unavailable = xpStoreUnavailableResponse(cors);
      if (unavailable) return unavailable;
      let switchOn = false;
      try { switchOn = await leaderboardSwitch() === true; } catch { switchOn = false; }
      if (!switchOn) return json(404, cors, { error: "not_found" });
      if (!await allowRead(event)) {
        return json(429, { ...cors, "cache-control": "no-store", "retry-after": "60" }, { error: "rate_limit_exceeded" });
      }
      options = parseLeaderboardQuery(event.queryStringParameters || {});
      const result = await readPage(options, { viewerId: auth.userId });
      klog("xp_leaderboard_read", {
        period: options.period,
        status: 200,
        rows: result.diagnostics.publicRows,
        missingProfiles: result.diagnostics.missingProfiles,
        invalidMembers: result.diagnostics.invalidMembers,
        redisMs: result.diagnostics.redisMs,
        profileMs: result.diagnostics.profileMs,
        totalMs: Date.now() - startedAt,
      });
      return json(200, {
        ...cors,
        "cache-control": "no-store",
      }, result.response);
    } catch (error) {
      const response = errorResponse(error, cors);
      klog("xp_leaderboard_read", {
        period: options?.period || null,
        status: response.statusCode,
        code: error?.code || "leaderboard_unavailable",
        totalMs: Date.now() - startedAt,
      });
      return response;
    }
  };
}

const handler = createXpLeaderboardHandler();

export { createXpLeaderboardHandler, handler as legacyHandler };

export default withLegacyHandler(handler);
