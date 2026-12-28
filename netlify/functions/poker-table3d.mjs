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

// Values in netlify.toml reach only the build, so a preview (Stage) is recognised by itself; Production needs the variable set in Netlify.
function table3dAllowed(env, event) {
  if (Object.prototype.hasOwnProperty.call(env, "POKER_TABLE_3D_ENABLED")) return env.POKER_TABLE_3D_ENABLED === "1";
  if (env.CONTEXT === "deploy-preview" || env.NETLIFY_CONTEXT === "deploy-preview") return true;
  const host = String(event.headers?.host || event.headers?.Host || "").split(":")[0];
  return /^deploy-preview-[a-z0-9-]+\.netlify\.app$/i.test(host);
}

export function createPokerTable3dHandler(deps = {}) {
  const env = deps.env || process.env;
  const verifyJwt = deps.verifySupabaseJwt || deps.verify || verifySupabaseJwt;
  const readSwitch = deps.isSwitchEnabled || (() => (deps.featureSwitches || featureSwitches).isEnabled("poker_table_3d"));

  return async function handler(event) {
    const origin = event.headers?.origin || event.headers?.Origin;
    const cors = table3dCors(origin);
    if (!cors) return json(403, { ...baseHeaders(), "cache-control": "no-store" }, { error: "forbidden_origin" });
    if (event.httpMethod === "OPTIONS") return { statusCode: 204, headers: cors, body: "" };
    if (event.httpMethod !== "GET") return json(405, cors, { error: "method_not_allowed" });

    try {
      const token = extractBearerToken(event.headers);
      if (!token) return json(401, cors, { error: "unauthorized" });
      const auth = await verifyJwt(token);
      if (!auth?.valid || !auth?.userId || auth.user?.claims?.is_anonymous === true || auth.user?.is_anonymous === true) {
        return json(401, cors, { error: "unauthorized" });
      }
      if (!table3dAllowed(env, event)) {
        return json(200, cors, { enabled: false });
      }
      const enabled = await readSwitch() === true;
      return json(200, cors, { enabled });
    } catch {
      klog("poker_table3d_read_failed", {});
      return json(200, cors, { enabled: false });
    }
  };
}

const handler = createPokerTable3dHandler();
export { handler as legacyHandler };

export default withLegacyHandler(handler);
