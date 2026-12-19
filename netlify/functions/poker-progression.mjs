import { hasPokerPoolSchema, readPokerAccessSnapshot } from "../../shared/poker-domain/bot-access.mjs";
import { baseHeaders, beginSql, corsHeaders, extractBearerToken, klog, verifySupabaseJwt } from "./_shared/supabase-admin.mjs";
import { checkWsBuyInCapability } from "./_shared/poker-ws-runtime-notify.mjs";
import { evaluatePokerProgression, isConfiguredPokerBuyIn, readPokerProgression } from "../../shared/poker-domain/poker-progression.mjs";
import { DEFAULT_CASH_TABLE_BUY_IN_CHIPS, isCanonicalPokerStakes } from "../../shared/poker-domain/table-economy.mjs";
import { withLegacyHandler } from "./_shared/with-legacy-handler.mjs";

const mergeHeaders = (next) => ({ ...baseHeaders(), ...(next || {}) });

function requestedTableId(event) {
  const query = event?.queryStringParameters || {};
  const value = query.tableId || query.table_id;
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function normalizeTableStakes(value) {
  if (typeof value === "string") {
    try { return JSON.parse(value); } catch { return null; }
  }
  return value;
}

async function readRejoinableTableIds(tx, userId) {
  const rows = await tx.unsafe(
    `
select distinct t.id
from public.poker_tables t
join public.poker_seats s on s.table_id = t.id
where t.status = 'OPEN'
  and s.user_id = $1
  and s.status = 'ACTIVE'
  and t.lifecycle_kind <> 'TOURNAMENT'
  and coalesce(t.is_single_player, false) = false
  and not exists(select 1 from public.poker_state ps where ps.table_id = t.id and ps.state -> 'inactivityEjectionByUserId' ? $1::uuid::text);
    `,
    [userId]
  );
  return (rows || [])
    .map((row) => typeof row?.id === "string" ? row.id : null)
    .filter(Boolean);
}

async function readSinglePlayerRejoinableTables(tx, userId) {
  const rows = await tx.unsafe(
    `
select t.id, t.buy_in, t.stakes
from public.poker_tables t
join public.poker_seats s on s.table_id = t.id
where t.status = 'OPEN'
  and s.user_id = $1
  and s.status = 'ACTIVE'
  and t.is_single_player = true
  and t.created_by = $1
  and not exists(select 1 from public.poker_state ps where ps.table_id = t.id and ps.state -> 'inactivityEjectionByUserId' ? $1::uuid::text)
  and not exists(select 1 from public.poker_state ps where ps.table_id = t.id and ps.state -> 'leftTableByUserId' ->> $1::uuid::text = 'true')
order by coalesce(s.last_seen_at, s.created_at) desc, t.created_at desc, t.id desc;
    `,
    [userId]
  );
  return (rows || []).map((row) => ({
    id: row.id,
    buyIn: Number(row.buy_in),
    stakes: row.stakes
  }));
}

async function readTableAccess(tx, { userId, tableId, progression }) {
  const rows = await tx.unsafe(
    `select id, status, buy_in, stakes, lifecycle_kind, created_by, has_human_participant,
      (select ps.state -> 'inactivityEjectionByUserId' -> $2::uuid::text from public.poker_state ps where ps.table_id = poker_tables.id) as inactivity_ejection,
      (exists(select 1 from public.poker_state ps where ps.table_id = poker_tables.id and
        (ps.state -> 'stacks' ? $2::uuid::text or ps.state -> 'seats' @> jsonb_build_array(jsonb_build_object('userId', $2::uuid::text))))
        or exists(select 1 from public.poker_seats s where s.table_id = poker_tables.id and s.user_id = $2 and s.status = 'ACTIVE')) as inactivity_claim_pending, exists(select 1 from public.poker_state ps where ps.table_id = poker_tables.id and ps.state -> 'leftTableByUserId' ->> $2::uuid::text = 'true') as has_left, coalesce(is_single_player, false) as is_single_player${await hasPokerPoolSchema(tx) ? ", is_slow_only" : ""} from public.poker_tables where id = $1 limit 1;`,
    [tableId, userId]
  );
  const table = rows?.[0] || null;
  if (!table) return { tableId, buyIn: null, allowed: false, rejoin: false, reason: "table_not_found" };

  const buyIn = Number(table.buy_in);
  const normalizedBuyIn = Number.isSafeInteger(buyIn) && buyIn > 0 ? buyIn : null;
  if (table.inactivity_ejection) {
    const pending = String(table.status || "").toUpperCase() !== "CLOSED" && table.inactivity_claim_pending === true;
    return { tableId, buyIn: normalizedBuyIn, allowed: false, viewAllowed: pending, rejoin: false,
      reason: "removed_for_inactivity", inactivity: { status: pending ? "pending" : "removed",
        isSinglePlayer: table.inactivity_ejection.isSinglePlayer === true } };
  }
  if (String(table.status || "").toUpperCase() !== "OPEN") {
    return { tableId, buyIn: normalizedBuyIn, allowed: false, rejoin: false, reason: String(table.status || "").toUpperCase() === "CLOSED" ? "table_closed" : "table_not_open" };
  }

  if (table.is_single_player === true) {
    if (table.created_by !== userId) {
      return { tableId, buyIn: normalizedBuyIn, allowed: false, rejoin: false, reason: "single_player_owner_only" };
    }
    if (normalizedBuyIn && normalizedBuyIn > 1000) {
      return { tableId, buyIn: normalizedBuyIn, allowed: false, rejoin: false, reason: "invalid_buy_in" };
    }
    if (progression.pokerAccess?.effectiveClass === "RESTRICTED") {
      return { tableId, buyIn: normalizedBuyIn, allowed: false, rejoin: false, reason: "single_player_restricted_unavailable" };
    }
  }

  if (table.is_single_player === true && table.has_left === true) {
    return { tableId, buyIn: normalizedBuyIn, allowed: false, rejoin: false, reason: 'single_player_participation_ended' };
  }

  const seatRows = await tx.unsafe(
    "select 1 from public.poker_seats where table_id = $1 and user_id = $2 and status = 'ACTIVE' limit 1;",
    [tableId, userId]
  );
  if (seatRows?.length) {
    return { tableId, buyIn: normalizedBuyIn, allowed: true, rejoin: true, reason: "rejoin" };
  }
  if (table.is_single_player === true && table.has_human_participant === true) {
    return { tableId, buyIn: normalizedBuyIn, allowed: false, rejoin: false, reason: 'single_player_participation_ended' };
  }
  // Tournament buy_in is a starting stack. Only an existing seat can play.
  if (table.lifecycle_kind === "TOURNAMENT") {
    return { tableId, buyIn: normalizedBuyIn, allowed: false, viewAllowed: true, rejoin: false, reason: "tournament_spectator" };
  }
  if (progression.pokerAccess?.effectiveClass !== "NORMAL" && progression.pokerAccess?.effectiveClass !== "SLOW") {
    if (progression.pokerAccess?.effectiveClass !== "RESTRICTED") {
      return { tableId, buyIn: normalizedBuyIn, allowed: false, viewAllowed: true, rejoin: false, reason: "poker_access_unavailable" };
    }
  }
  if (!normalizedBuyIn || !isConfiguredPokerBuyIn(normalizedBuyIn, progression?.tiers?.map((tier) => tier.buyIn) || [])) {
    return { tableId, buyIn: normalizedBuyIn, allowed: false, rejoin: false, reason: "invalid_buy_in" };
  }
  if (!isCanonicalPokerStakes(normalizedBuyIn, normalizeTableStakes(table.stakes))) {
    return { tableId, buyIn: normalizedBuyIn, allowed: false, rejoin: false, reason: "invalid_table_economy" };
  }
  const availableBuyIns = table.is_single_player === true ? progression.singlePlayerAvailableBuyIns : progression.availableBuyIns;
  if (!availableBuyIns.includes(normalizedBuyIn)) {
    return { tableId, buyIn: normalizedBuyIn, allowed: false, viewAllowed: true, rejoin: false, reason: "buy_in_tier_locked" };
  }
  if (progression.pokerAccess?.effectiveClass === "NORMAL" && table.is_slow_only === true) {
    return { tableId, buyIn: normalizedBuyIn, allowed: false, viewAllowed: true, rejoin: false, reason: "normal_table_required" };
  }
  if (progression.pokerAccess?.effectiveClass === "SLOW" && table.is_slow_only !== true) {
    return { tableId, buyIn: normalizedBuyIn, allowed: false, viewAllowed: true, rejoin: false, reason: "slow_only_table_required" };
  }
  if (progression.pokerAccess?.effectiveClass === "RESTRICTED") {
    const occupancyRows = await tx.unsafe(
      `select count(*) filter (where status = 'ACTIVE' and coalesce(is_bot, false) = true)::int as bot_count
         from public.poker_seats
        where table_id = $1;`,
      [tableId]
    );
    if (String(table.lifecycle_kind || "STANDARD").toUpperCase() !== "STANDARD"
      || table.is_slow_only === true
      || Number(occupancyRows?.[0]?.bot_count || 0) > 0) {
      return { tableId, buyIn: normalizedBuyIn, allowed: false, viewAllowed: true, rejoin: false, reason: "restricted_table_required" };
    }
  }
  return { tableId, buyIn: normalizedBuyIn, allowed: true, rejoin: false, reason: "available" };
}

async function readPokerAccess(tx, userId) {
  const snapshot = await readPokerAccessSnapshot(tx, { userId });
  if (!snapshot) return { automaticClass: null, override: null, effectiveClass: "UNKNOWN", revision: null, automaticSlowAt: null };
  const { automaticClass, override, effectiveClass, revision, automaticSlowAt } = snapshot;
  return { automaticClass, override, effectiveClass, revision, automaticSlowAt };
}

async function handler(event) {
  if (process.env.CHIPS_ENABLED !== "1") {
    return { statusCode: 404, headers: baseHeaders(), body: JSON.stringify({ error: "not_found" }) };
  }
  const origin = event.headers?.origin || event.headers?.Origin;
  const cors = corsHeaders(origin);
  if (!cors) {
    return { statusCode: 403, headers: baseHeaders(), body: JSON.stringify({ error: "forbidden_origin" }) };
  }
  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers: mergeHeaders(cors), body: "" };
  }
  if (event.httpMethod !== "GET") {
    return { statusCode: 405, headers: mergeHeaders(cors), body: JSON.stringify({ error: "method_not_allowed" }) };
  }

  const token = extractBearerToken(event.headers);
  const auth = await verifySupabaseJwt(token);
  if (!auth.valid || !auth.userId) {
    return { statusCode: 401, headers: mergeHeaders(cors), body: JSON.stringify({ error: "unauthorized", reason: auth.reason }) };
  }

  try {
    const tableId = requestedTableId(event);
    const result = await beginSql(async (tx) => {
      const progression = await readPokerProgression(tx, { userId: auth.userId });
      progression.singlePlayerAvailableBuyIns = evaluatePokerProgression({
        balance: progression.balance,
        tiers: progression.tiers.map((tier) => tier.buyIn),
        enabledBuyIns: progression.enabledBuyIns,
        isSinglePlayer: true
      }).availableBuyIns;
      const pokerAccess = await readPokerAccess(tx, auth.userId);
      progression.pokerAccess = pokerAccess;
      const rejoinableTableIds = await readRejoinableTableIds(tx, auth.userId);
      const singlePlayerRejoinableTables = await readSinglePlayerRejoinableTables(tx, auth.userId);
      const singlePlayerRejoinableTableIds = singlePlayerRejoinableTables.map((t) => t.id);
      const tableAccess = tableId
        ? await readTableAccess(tx, { userId: auth.userId, tableId, progression })
        : null;
      return { progression, rejoinableTableIds, singlePlayerRejoinableTables, singlePlayerRejoinableTableIds, tableAccess };
    });
    let tableAccess = result.tableAccess;
    if (tableAccess?.allowed === true
      && tableAccess.rejoin !== true
      && Number(tableAccess.buyIn) !== DEFAULT_CASH_TABLE_BUY_IN_CHIPS) {
      const capability = await checkWsBuyInCapability({ klog });
      if (!capability?.ok) {
        klog("poker_progression_table_access_capability_unavailable", {
          tableId: tableAccess.tableId,
          buyIn: tableAccess.buyIn,
          reason: capability?.reason || "unknown"
        });
        tableAccess = {
          ...tableAccess,
          allowed: false,
          rejoin: false,
          reason: "ws_buy_in_capability_unavailable"
        };
      }
    }
    return {
      statusCode: 200,
      headers: mergeHeaders(cors),
      body: JSON.stringify({
        userId: auth.userId,
        ...result.progression,
        rejoinableTableIds: result.rejoinableTableIds,
        singlePlayerRejoinableTableIds: result.singlePlayerRejoinableTableIds,
        singlePlayerRejoinableTables: result.singlePlayerRejoinableTables,
        tableAccess
      })
    };
  } catch (error) {
    const code = error?.code === "poker_buy_in_tiers_config_invalid"
      ? "poker_buy_in_config_invalid"
      : "server_error";
    klog("poker_progression_error", { code });
    return { statusCode: 500, headers: mergeHeaders(cors), body: JSON.stringify({ error: code }) };
  }
}
export { handler as legacyHandler };

export default withLegacyHandler(handler);
