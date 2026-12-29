import { featureSwitches } from "./_shared/feature-switches.mjs";
import { baseHeaders, corsHeaders, extractBearerToken, klog, verifySupabaseJwt } from "./_shared/supabase-admin.mjs";
import { withLegacyHandler } from "./_shared/with-legacy-handler.mjs";

function json(statusCode, headers, body) {
  return { statusCode, headers, body: JSON.stringify(body) };
}

function table3dCors(origin) {
  const headers = corsHeaders(origin, { methods: "GET, OPTIONS" });
  return headers ? { ...headers, "cache-control": "no-store" } : null;
}

// The runtime switch alone decides: OWNER decision, no environment variable (docs/runtime-feature-switches.md).
export function createPokerTable3dHandler(deps = {}) {
  const verifyJwt = deps.verifySupabaseJwt || deps.verify || verifySupabaseJwt;
  const readSwitch = deps.isSwitchEnabled || ((name) => (deps.featureSwitches || featureSwitches).isEnabled(name));

  return async function handler(event) {
    const origin = event.headers?.origin || event.headers?.Origin;
    const cors = table3dCors(origin);
    if (!cors) return json(403, { ...baseHeaders(), "cache-control": "no-store" }, { error: "forbidden_origin" });
    if (event.httpMethod === "OPTIONS") return { statusCode: 204, headers: cors, body: "" };
    if (event.httpMethod !== "GET") return json(405, cors, { error: "method_not_allowed" });

    // Platform selects a presentation setting only. Both clients require the same verified account.
    const android = event.queryStringParameters?.platform === "android";
    const answer = (enabled) => json(200, cors, android ? { androidEnabled: enabled } : { enabled });
    try {
      const token = extractBearerToken(event.headers);
      if (!token) return json(401, cors, { error: "unauthorized" });
      const auth = await verifyJwt(token);
      if (!auth?.valid || !auth?.userId || auth.user?.claims?.is_anonymous === true || auth.user?.is_anonymous === true) {
        return json(401, cors, { error: "unauthorized" });
      }
      return answer((await readSwitch(android ? "poker_table_3d_android" : "poker_table_3d")) === true);
    } catch {
      klog("poker_table3d_read_failed", {});
      return answer(false);
    }
  };
}

const handler = createPokerTable3dHandler();
export { handler as legacyHandler };

export default withLegacyHandler(handler);
