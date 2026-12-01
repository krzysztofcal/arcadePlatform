import { accountDeletionEnabled, assertAccountActive } from "../../shared/account-deletion.mjs";
import { requireCurrentTerms } from "../../shared/profile-terms.mjs";
import { readPokerTierPolicySnapshot, resolvePokerEnabledBuyIns } from "../../shared/poker-domain/bot-access.mjs";
import { baseHeaders, beginSql, corsHeaders, extractBearerToken, klog, verifySupabaseJwt } from "./_shared/supabase-admin.mjs";
import { formatStakes } from "./_shared/poker-stakes.mjs";
import { createPokerTableWithState } from "./_shared/poker-table-init.mjs";
import { checkWsBuyInCapability, notifyWsLobbyMaterialize } from "./_shared/poker-ws-runtime-notify.mjs";
import { calculateCanonicalPokerStakes, DEFAULT_CASH_TABLE_BUY_IN_CHIPS } from "../../shared/poker-domain/table-economy.mjs";
import { isConfiguredPokerBuyIn, resolvePokerBuyInTiers } from "../../shared/poker-domain/poker-progression.mjs";
import { withLegacyHandler } from "./_shared/with-legacy-handler.mjs";

const mergeHeaders = (next) => ({ ...baseHeaders(), ...(next || {}) });

const parseBody = (body) => {
  if (!body) return { ok: true, value: {} };
  try {
    return { ok: true, value: JSON.parse(body) };
  } catch {
    return { ok: false, value: null };
  }
};

const triggerWsLobbyMaterialize = ({ tableId, maxPlayers, stakes, buyIn, klog }) => {
  if (typeof tableId !== "string" || !tableId) return;
  void notifyWsLobbyMaterialize({ tableId, maxPlayers, stakes, buyIn, klog });
};

const isPlainObject = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value) && Object.getPrototypeOf(value) === Object.prototype;

const parseMaxPlayers = (value) => {
  if (value == null || value === "") return 6;
  const num = Number(value);
  if (!Number.isFinite(num) || !Number.isInteger(num)) return null;
  if (num < 2 || num > 10) return null;
  return num;
};

const parseBuyIn = (value) => {
  if (value == null) return DEFAULT_CASH_TABLE_BUY_IN_CHIPS;
  const num = Number(value);
  if (!Number.isSafeInteger(num) || num <= 0) return null;
  return num;
};

async function handler(event) {
  if (process.env.CHIPS_ENABLED !== "1") {
    return { statusCode: 404, headers: baseHeaders(), body: JSON.stringify({ error: "not_found" }) };
  }
  const origin = event.headers?.origin || event.headers?.Origin;
  const cors = corsHeaders(origin);
  if (!cors) {
    return {
      statusCode: 403,
      headers: baseHeaders(),
      body: JSON.stringify({ error: "forbidden_origin" }),
    };
  }
  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers: mergeHeaders(cors), body: "" };
  }
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, headers: mergeHeaders(cors), body: JSON.stringify({ error: "method_not_allowed" }) };
  }

  const parsed = parseBody(event.body);
  if (!parsed.ok) {
    return { statusCode: 400, headers: mergeHeaders(cors), body: JSON.stringify({ error: "invalid_json" }) };
  }

  const payload = parsed.value ?? {};
  if (payload && !isPlainObject(payload)) {
    return { statusCode: 400, headers: mergeHeaders(cors), body: JSON.stringify({ error: "invalid_payload" }) };
  }

  const maxPlayers = parseMaxPlayers(payload?.maxPlayers);
  if (maxPlayers == null) {
    return { statusCode: 400, headers: mergeHeaders(cors), body: JSON.stringify({ error: "invalid_max_players" }) };
  }

  const buyIn = parseBuyIn(payload?.buyIn);
  if (buyIn == null) {
    return { statusCode: 400, headers: mergeHeaders(cors), body: JSON.stringify({ error: "invalid_buy_in" }) };
  }

  const tiers = resolvePokerBuyInTiers();
  if (!isConfiguredPokerBuyIn(buyIn, tiers)) {
    return { statusCode: 400, headers: mergeHeaders(cors), body: JSON.stringify({ error: "invalid_buy_in_tier" }) };
  }

  const token = extractBearerToken(event.headers);
  const auth = await verifySupabaseJwt(token);
  if (!auth.valid || !auth.userId) {
    return { statusCode: 401, headers: mergeHeaders(cors), body: JSON.stringify({ error: "unauthorized", reason: auth.reason }) };
  }

  const canonicalStakes = calculateCanonicalPokerStakes(buyIn);
  if (!canonicalStakes) {
    return { statusCode: 400, headers: mergeHeaders(cors), body: JSON.stringify({ error: "invalid_buy_in" }) };
  }
  const stakesJson = formatStakes(canonicalStakes);

  let wsBuyInCapability = { ok: true, skipped: true };
  if (buyIn !== DEFAULT_CASH_TABLE_BUY_IN_CHIPS) {
    wsBuyInCapability = await checkWsBuyInCapability({ klog });
    if (!wsBuyInCapability?.ok) {
      klog("poker_create_table_buy_in_capability_unavailable", {
        buyIn,
        reason: wsBuyInCapability?.reason || "unknown"
      });
      return {
        statusCode: 503,
        headers: mergeHeaders(cors),
        body: JSON.stringify({ error: "ws_buy_in_capability_unavailable" })
      };
    }
  }

  let transactionResult = null;
  try {
    transactionResult = await beginSql(async (tx) => {
      if(accountDeletionEnabled())await assertAccountActive(tx,auth.userId);
      await requireCurrentTerms(tx,{kind:"account",id:auth.userId});
      const tierPolicySnapshot = await readPokerTierPolicySnapshot(tx);
      if (!resolvePokerEnabledBuyIns(tierPolicySnapshot, tiers).includes(buyIn)) return { kind: "tier_disabled" };
      const created = await createPokerTableWithState(tx, { userId: auth.userId, maxPlayers, stakesJson, buyIn });
      return { kind: "created", tableId: created.tableId };
    });
  } catch (error) {
    if(error?.code==="terms_required")return {statusCode:409,headers:mergeHeaders(cors),body:JSON.stringify({error:"terms_required"})};
    if (error?.code === "pending_table_limit") {
      return {
        statusCode: 409,
        headers: mergeHeaders(cors),
        body: JSON.stringify({ error: "pending_table_limit", limit: 4 })
      };
    }
    klog("poker_create_table_error", { message: error?.message || "unknown_error" });
    return { statusCode: 500, headers: mergeHeaders(cors), body: JSON.stringify({ error: "server_error" }) };
  }

  if (transactionResult?.kind === "tier_disabled") {
    return { statusCode: 409, headers: mergeHeaders(cors), body: JSON.stringify({ error: "buy_in_tier_locked", buyIn }) };
  }

  const tableId = transactionResult?.kind === "created" ? transactionResult.tableId : null;
  if (!tableId) {
    klog("poker_create_table_error", { message: "invalid_transaction_result" });
    return { statusCode: 500, headers: mergeHeaders(cors), body: JSON.stringify({ error: "server_error" }) };
  }

  const escrowSystemKey = `POKER_TABLE:${tableId}`;
  triggerWsLobbyMaterialize({ tableId, maxPlayers, stakes: canonicalStakes, buyIn, klog });
  return {
    statusCode: 200,
    headers: mergeHeaders(cors),
    body: JSON.stringify({ tableId, escrowSystemKey }),
  };
}
export { handler as legacyHandler };

export default withLegacyHandler(handler);
