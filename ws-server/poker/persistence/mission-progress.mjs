// #798: daily mission progress, counted once per (user, settled hand) right after the HAND_SETTLED audit insert.
// Best effort: it runs in a savepoint, so a mission error never fails the hand settlement.
const ACTION_TYPES = ["FOLD", "CHECK", "CALL", "BET", "RAISE", "ALL_IN"];
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ENABLED_CACHE_MS = 60_000;

let enabledCache = { value: false, at: -Infinity };

export function resetMissionCacheForTests() {
  enabledCache = { value: false, at: -Infinity };
}

// Pure: what a settled hand means for one participant (research R5/R6).
export function missionHandFacts({ participant, auditMeta }) {
  const payout = Number.isSafeInteger(participant?.payout) ? participant.payout : 0;
  const contribution = Number.isSafeInteger(participant?.contribution) ? participant.contribution : 0;
  const folded = participant?.folded === true;
  const showdown = auditMeta?.reason === "computed" && !folded;
  const winners = Array.isArray(auditMeta?.winners) ? auditMeta.winners : [];
  const soleSurvivor = auditMeta?.reason === "all_folded" && !folded;
  const won = !folded && payout > 0 && payout > contribution && (winners.includes(participant.userId) || soleSurvivor);
  return { won, showdown, net: payout - contribution };
}

export function bigBlindFromStakes(stakes) {
  const value = stakes && typeof stakes === "object" ? Number(stakes.bb) : NaN;
  return Number.isSafeInteger(value) && value > 0 ? value : 0;
}

async function missionsEnabled(sql, nowMs) {
  if (nowMs - enabledCache.at < ENABLED_CACHE_MS) return enabledCache.value;
  let rows;
  try {
    rows = await sql.unsafe("select enabled from private.poker_mission_settings where singleton = true");
  } catch (error) {
    // Back off before the migration exists. A transient failure must not disable unrelated tables.
    if (error?.code === "42P01" || error?.code === "3F000") enabledCache = { value: false, at: nowMs };
    throw error;
  }
  enabledCache = { value: rows?.[0]?.enabled === true, at: nowMs };
  return enabledCache.value;
}

async function countHand(sql, { tableId, auditMeta }) {
  const humans = await sql.unsafe(
    `select distinct user_id::text as user_id
       from public.poker_actions
      where table_id = $1 and hand_id = $2 and user_id is not null
        and action_type = any($3::text[]) and meta->>'source' = 'human'`,
    [tableId, auditMeta.handId, ACTION_TYPES]
  );
  if (!humans?.length) return 0;
  const tables = await sql.unsafe("select stakes from public.poker_tables where id = $1", [tableId]);
  const bigBlind = bigBlindFromStakes(tables?.[0]?.stakes);
  let advanced = 0;
  for (const { user_id: userId } of humans) {
    if (!UUID_RE.test(userId)) continue;
    const participant = (auditMeta.participants || []).find((item) => item.userId === userId);
    if (!participant) continue;
    const account = await sql.unsafe(
      "select 1 from public.chips_accounts where user_id = $1 and account_type = 'USER' and status = 'active' limit 1",
      [userId]
    );
    if (!account?.length) continue;
    const facts = missionHandFacts({ participant, auditMeta });
    const rows = await sql.unsafe(
      "select private.poker_mission_record_hand($1::uuid, $2::uuid, $3, $4, $5, $6::bigint, $7) as advanced",
      [userId, tableId, auditMeta.handId, facts.won, facts.showdown, facts.net, bigBlind]
    );
    advanced += Number(rows?.[0]?.advanced) || 0;
  }
  return advanced;
}

export async function recordMissionProgress({ tx, tableId, auditMeta, klog = () => {}, nowMs = Date.now() }) {
  if (!tx || typeof tx.savepoint !== "function" || !UUID_RE.test(String(tableId || "")) || !auditMeta?.handId) {
    return { ok: true, skipped: true };
  }
  try {
    const advanced = await tx.savepoint("poker_mission_progress", async (sp) => {
      if (!(await missionsEnabled(sp, nowMs))) return 0;
      return countHand(sp, { tableId, auditMeta });
    });
    return { ok: true, advanced };
  } catch (error) {
    klog("ws_mission_progress_failed", { tableId, handId: auditMeta.handId, code: error?.code || "error" });
    return { ok: false };
  }
}
