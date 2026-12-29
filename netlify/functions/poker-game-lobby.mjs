import { featureSwitches } from "./_shared/feature-switches.mjs";
import { baseHeaders, corsHeaders, klog } from "./_shared/supabase-admin.mjs";
import { withLegacyHandler } from "./_shared/with-legacy-handler.mjs";
import { BUILD_DEPLOY_CONTEXT } from "./_generated/deploy-context.mjs";

function json(statusCode, headers, body) {
  return { statusCode, headers, body: JSON.stringify(body) };
}

// Public and without personal data: guests see the same lobby (#1708). Reads share the 30 s switch cache.
export function createPokerGameLobbyHandler(deps = {}) {
  const readSwitch = deps.isSwitchEnabled || (() => featureSwitches.isEnabled("poker_game_lobby"));
  // Build metadata, not a runtime variable: a Deploy Preview shows the new lobby before the switch row exists.
  const preview = (deps.buildContext ?? BUILD_DEPLOY_CONTEXT) === "deploy-preview";

  return async function handler(event) {
    const origin = event.headers?.origin || event.headers?.Origin;
    const allowed = corsHeaders(origin, { methods: "GET, OPTIONS" });
    if (!allowed) return json(403, { ...baseHeaders(), "cache-control": "no-store" }, { error: "forbidden_origin" });
    const cors = { ...allowed, "cache-control": "no-store" };
    if (event.httpMethod === "OPTIONS") return { statusCode: 204, headers: cors, body: "" };
    if (event.httpMethod !== "GET") return json(405, cors, { error: "method_not_allowed" });
    try {
      return json(200, cors, { enabled: preview || await readSwitch() === true });
    } catch {
      klog("poker_game_lobby_read_failed", {});
      return json(200, cors, { enabled: false });
    }
  };
}

const handler = createPokerGameLobbyHandler();
export { handler as legacyHandler };

export default withLegacyHandler(handler);
