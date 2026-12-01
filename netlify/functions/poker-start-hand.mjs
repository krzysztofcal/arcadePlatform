import { baseHeaders, corsHeaders, klog } from "./_shared/supabase-admin.mjs";
import { withLegacyHandler } from "./_shared/with-legacy-handler.mjs";

const RETIRED_RESPONSE = {
  ok: false,
  error: "start_hand_http_retired",
  message: "Starting hands is WS-only. This legacy HTTP endpoint is retired and non-authoritative."
};

async function handler(event) {
  const method = String(event?.httpMethod || "GET").toUpperCase();
  if (method === "OPTIONS") return { statusCode: 204, headers: corsHeaders(), body: "" };

  klog("poker_start_hand_http_retired", {
    method,
    path: typeof event?.path === "string" ? event.path : null,
    userAgent: event?.headers?.["user-agent"] || event?.headers?.["User-Agent"] || null
  });

  return {
    statusCode: 410,
    headers: baseHeaders(corsHeaders()),
    body: JSON.stringify(RETIRED_RESPONSE)
  };
}
export { handler as legacyHandler };

export default withLegacyHandler(handler);
