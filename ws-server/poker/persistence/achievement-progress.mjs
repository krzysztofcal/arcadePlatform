// #803: poker achievements, counted once per (user, settled hand) right after the HAND_SETTLED audit insert.
// Best effort in its own savepoint: an achievement error never fails the hand settlement (missions use a separate savepoint).
import { bigBlindFromStakes } from "./mission-progress.mjs";

const ACTION_TYPES = ["FOLD", "CHECK", "CALL", "BET", "RAISE", "ALL_IN"];
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ENABLED_CACHE_MS = 60_000;
const STRAIGHT_FLUSH = 9;
const SCHEMA_MISSING = new Set(["42P01", "42883"]);

let enabledCache = { value: false, at: -Infinity };

export function resetAchievementCacheForTests() {
  enabledCache = { value: false, at: -Infinity };
}

// Pure (spec FR-000): a won pot is a share of a contested pot (return entries excluded), regardless of net.
export function achievementHandFacts({ userId, participant, showdown, bigBlind }) {
  const pots = Array.isArray(showdown?.potsAwarded) ? showdown.potsAwarded : [];
  const reason = typeof showdown?.reason === "string" ? showdown.reason.trim().toLowerCase() : "";
  const folded = participant?.folded === true;
  let won = false;
  let potShare = 0;
  for (const pot of pots) {
    if (!pot || pot.returnUserId) continue;
    const winners = Array.isArray(pot.winners) ? pot.winners : [];
    if (!winners.includes(userId) || folded) continue;
    won = true;
    const amount = Number.isSafeInteger(pot.amount) ? pot.amount : 0;
    // Same split as the payout: winners are in seat order and the first (amount % n) of them get +1 CH.
    const share = Math.floor(amount / winners.length) + (winners.indexOf(userId) < amount % winners.length ? 1 : 0);
    potShare = Math.max(potShare, share);
  }
  const showdownWin = won && reason === "computed";
  const hand = showdown?.handsByUserId?.[userId];
  const category = showdownWin && Number.isInteger(hand?.category) ? hand.category : 0;
  // The evaluator reports a straight flush's high card in ranks[0] (the A-2-3-4-5 wheel is 5), so a royal is 14.
  const royal = category === STRAIGHT_FLUSH && Array.isArray(hand?.ranks) && hand.ranks[0] === 14;
  return { won, showdownWin, category, royal, potShare: Number.isFinite(bigBlind) && bigBlind > 0 ? potShare : 0 };
}

async function achievementsEnabled(sql, nowMs) {
  if (nowMs - enabledCache.at < ENABLED_CACHE_MS) return enabledCache.value;
  const rows = await sql.unsafe("select enabled from private.poker_achievement_settings where singleton = true");
  enabledCache = { value: rows?.[0]?.enabled === true, at: nowMs };
  return enabledCache.value;
}

async function countHand(sql, { tableId, auditMeta, state }) {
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
  const settledAt = typeof state?.handSettlement?.settledAt === "string" ? state.handSettlement.settledAt : null;
  let unlocked = 0;
  for (const { user_id: userId } of humans) {
    if (!UUID_RE.test(userId)) continue;
    const participant = (auditMeta.participants || []).find((item) => item.userId === userId);
    if (!participant) continue;
    const account = await sql.unsafe(
      "select 1 from public.chips_accounts where user_id = $1 and account_type = 'USER' and status = 'active' limit 1",
      [userId]
    );
    if (!account?.length) continue;
    const facts = achievementHandFacts({ userId, participant, showdown: state?.showdown, bigBlind });
    const rows = await sql.unsafe(
      "select private.poker_achievement_record_hand($1::uuid, $2::uuid, $3, $4::timestamptz, $5, $6, $7, $8, $9::bigint, $10) as unlocked",
      [userId, tableId, auditMeta.handId, settledAt, facts.won, facts.showdownWin, facts.category, facts.royal, facts.potShare, bigBlind]
    );
    unlocked += Number(rows?.[0]?.unlocked) || 0;
  }
  return unlocked;
}

export async function recordAchievementProgress({ tx, tableId, auditMeta, state, klog = () => {}, nowMs = Date.now() }) {
  if (!tx || typeof tx.savepoint !== "function" || !UUID_RE.test(String(tableId || "")) || !auditMeta?.handId) {
    return { ok: true, skipped: true };
  }
  try {
    const unlocked = await tx.savepoint("poker_achievement_progress", async (sp) => {
      if (!(await achievementsEnabled(sp, nowMs))) return 0;
      return countHand(sp, { tableId, auditMeta, state });
    });
    return { ok: true, unlocked };
  } catch (error) {
    // Back off only when the schema is missing (before the migration); a one-off error never pauses other hands.
    if (SCHEMA_MISSING.has(error?.code)) enabledCache = { value: false, at: nowMs };
    klog("ws_achievement_progress_failed", { tableId, handId: auditMeta.handId, code: error?.code || "error" });
    return { ok: false };
  }
}
