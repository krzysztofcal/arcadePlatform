import { baseHeaders, corsHeaders, executeSql, klog } from "./_shared/supabase-admin.mjs";
import { withLegacyHandler } from "./_shared/with-legacy-handler.mjs";

// #1554: dormant emergency version gate. The app asks once per launch; the OWNER-set minimum stays NULL (off) by default.
// The client fails open: any error, timeout or missing table means nobody is blocked.
const VERSION_CODE_RE = /^[1-9][0-9]{0,9}$/;
// Public, unauthenticated endpoint: one tiny row, cached per warm instance so app launches never fan out to the DB.
const CACHE_MS = 60_000;

export function createAppCompatHandler(deps = {}) {
  const runSql = deps.executeSql || executeSql;
  const now = deps.now || Date.now;
  let cached = null;
  async function readMinimum() {
    if (cached && now() - cached.at < CACHE_MS) return cached.min;
    const rows = await runSql("select min_supported_version_code from private.app_compat_policy where singleton = true");
    const value = rows?.[0]?.min_supported_version_code;
    const min = value !== null && value !== undefined && Number.isInteger(Number(value)) ? Number(value) : null;
    cached = { at: now(), min };
    return min;
  }
  return async (event) => {
    const cors = corsHeaders(event.headers?.origin || event.headers?.Origin);
    const reply = (statusCode, body) => ({
      statusCode,
      headers: { ...baseHeaders(), ...(cors || {}), "access-control-allow-methods": "GET, OPTIONS", "cache-control": "no-store" },
      body: statusCode === 204 ? "" : JSON.stringify(body),
    });
    if (!cors) return reply(403, { error: "forbidden_origin" });
    if (event.httpMethod === "OPTIONS") return reply(204, {});
    if (event.httpMethod !== "GET") return reply(405, { error: "method_not_allowed" });
    const raw = event.queryStringParameters?.versionCode;
    const versionCode = typeof raw === "string" && VERSION_CODE_RE.test(raw) ? Number(raw) : null;
    try {
      const min = await readMinimum();
      const supported = min === null || versionCode === null || versionCode >= min;
      if (!supported) klog("app_compat_blocked", { versionCode, min });
      return reply(200, { minSupportedVersionCode: min, supported });
    } catch (error) {
      klog("app_compat_unavailable", { code: error?.code || "error" });
      return reply(503, { error: "unavailable" });
    }
  };
}

const handler = createAppCompatHandler();
export { handler as legacyHandler };
export default withLegacyHandler(handler);
