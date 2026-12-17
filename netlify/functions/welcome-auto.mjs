import { tryFirstWelcome } from "./_shared/bonus-campaigns.mjs";
import { baseHeaders, corsHeaders, extractBearerToken, verifySupabaseJwt } from "./_shared/supabase-admin.mjs";
import { withLegacyHandler } from "./_shared/with-legacy-handler.mjs";

const REQUEST_ID_RE = /^[a-zA-Z0-9_-]{8,96}$/;

function json(statusCode, headers, body) {
  return { statusCode, headers, body: statusCode === 204 ? "" : JSON.stringify(body) };
}

export function createWelcomeAutoHandler(deps = {}) {
  const env = deps.env || process.env;
  const verifyJwt = deps.verifySupabaseJwt || verifySupabaseJwt;
  const grantWelcome = deps.tryFirstWelcome || tryFirstWelcome;

  return async function handler(event) {
    const origin = event.headers?.origin || event.headers?.Origin;
    const cors = corsHeaders(origin, { methods: "POST, OPTIONS" });
    if (!cors) return json(403, baseHeaders(), { error: "forbidden_origin" });
    if (event.httpMethod === "OPTIONS") return json(204, cors, "");
    if (event.httpMethod !== "POST") return json(405, cors, { error: "method_not_allowed" });

    const token = extractBearerToken(event.headers);
    const auth = await verifyJwt(token);
    if (!auth?.valid || !auth.userId) {
      return json(401, cors, { error: "unauthorized" });
    }

    if (typeof event.body === "string" && event.body.length > 1024) {
      return json(413, cors, { error: "invalid_request" });
    }

    let body;
    try {
      body = JSON.parse(event.body || "{}");
    } catch {
      return json(400, cors, { error: "invalid_json" });
    }
    if (!body || Array.isArray(body) || typeof body !== "object") {
      return json(400, cors, { error: "invalid_request" });
    }
    if (Object.keys(body).some((key) => key !== "requestId" && key !== "version")) {
      return json(400, cors, { error: "invalid_request" });
    }
    if (typeof body.requestId !== "string" || !REQUEST_ID_RE.test(body.requestId)) {
      return json(400, cors, { error: "invalid_request_id" });
    }
    if (body.version !== undefined && (typeof body.version !== "string" || !body.version || body.version.length > 64)) {
      return json(400, cors, { error: "invalid_request" });
    }

    const result = await grantWelcome({
      userId: auth.userId,
      requestId: body.requestId,
      ...(body.version !== undefined ? { termsVersion: body.version } : {}),
      env,
      ...(deps.executeSql ? { executeSql: deps.executeSql } : {}),
      ...(deps.beginSql ? { beginSql: deps.beginSql } : {}),
      ...(deps.postTransaction ? { postTransaction: deps.postTransaction } : {}),
      ...(deps.assertAccountActive ? { assertAccountActive: deps.assertAccountActive } : {}),
      ...(deps.sleep ? { sleep: deps.sleep } : {}),
      ...(deps.now !== undefined ? { now: deps.now } : {}),
    });

    return json(200, cors, result);
  };
}

const handler = createWelcomeAutoHandler();

export { handler as legacyHandler };

export default withLegacyHandler(handler);
