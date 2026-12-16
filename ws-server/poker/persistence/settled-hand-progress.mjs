// Daily missions (#798) and achievements (#803) for one settled hand in ONE database round trip.
// Called right after a fresh HAND_SETTLED audit insert. Facts are computed here (pure); the database function
// private.poker_record_settled_hand decides who counts and records each feature in its own subtransaction,
// returning errors instead of raising them, so the settlement is never affected.
import { missionHandFacts } from "./mission-progress.mjs";
import { achievementHandFacts } from "./achievement-progress.mjs";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SETTINGS_CACHE_MS = 60_000;
const SCHEMA_MISSING = new Set(["42P01", "42883", "3F000"]);

// any: at least one feature enabled; direct: the function exists, so it can be called without a savepoint.
let cache = { any: false, at: -Infinity, direct: false };

export function resetSettledHandProgressForTests() {
  cache = { any: false, at: -Infinity, direct: false };
}

export function settledHandFacts({ auditMeta, state }) {
  const showdown = state?.showdown;
  return (Array.isArray(auditMeta?.participants) ? auditMeta.participants : [])
    .filter((participant) => typeof participant?.userId === "string" && UUID_RE.test(participant.userId))
    .map((participant) => {
      const mission = missionHandFacts({ participant, auditMeta });
      // The big blind is read by the database; potShare is only compared there when it is valid (> 0).
      const achievement = achievementHandFacts({ userId: participant.userId, participant, showdown, bigBlind: 1 });
      return {
        userId: participant.userId,
        mission: { won: mission.won, showdown: mission.showdown, net: mission.net },
        achievement: { won: achievement.won, showdownWin: achievement.showdownWin, category: achievement.category, royal: achievement.royal, potShare: achievement.potShare }
      };
    });
}

async function anyEnabled(tx, nowMs) {
  if (nowMs - cache.at < SETTINGS_CACHE_MS) return cache.any;
  // A savepoint here (once a minute) keeps a missing table from aborting the settlement.
  const rows = await tx.savepoint("poker_progress_settings", (sp) => sp.unsafe(
    `select coalesce((select enabled from private.poker_mission_settings where singleton), false)
         or coalesce((select enabled from private.poker_achievement_settings where singleton), false) as any_enabled`));
  cache = { ...cache, any: rows?.[0]?.any_enabled === true, at: nowMs };
  return cache.any;
}

export async function recordSettledHandProgress({ tx, tableId, auditMeta, state, klog = () => {}, nowMs = Date.now() }) {
  if (!tx || typeof tx.savepoint !== "function" || !UUID_RE.test(String(tableId || "")) || !auditMeta?.handId) {
    return { ok: true, skipped: true };
  }
  try {
    if (!(await anyEnabled(tx, nowMs))) return { ok: true, skipped: true };
    const facts = settledHandFacts({ auditMeta, state });
    if (!facts.length) return { ok: true, counted: 0 };
    const settledAt = typeof state?.handSettlement?.settledAt === "string" ? state.handSettlement.settledAt : null;
    const call = (sql) => sql.unsafe(
      "select private.poker_record_settled_hand($1::uuid, $2, $3::timestamptz, $4::jsonb) as result",
      [tableId, auditMeta.handId, settledAt, JSON.stringify(facts)]);
    // Steady state: one round trip. Until the function is known to exist, use a savepoint once.
    const rows = cache.direct ? await call(tx) : await tx.savepoint("poker_progress_record", call);
    cache.direct = true;
    const result = rows?.[0]?.result || {};
    if (Array.isArray(result.errors) && result.errors.length) {
      klog("ws_settled_hand_progress_failed", { tableId, handId: auditMeta.handId, errors: result.errors.slice(0, 4) });
    }
    return { ok: true, ...result };
  } catch (error) {
    if (SCHEMA_MISSING.has(error?.code)) cache = { any: false, at: nowMs, direct: false };
    klog("ws_settled_hand_progress_failed", { tableId, handId: auditMeta.handId, code: error?.code || "error" });
    return { ok: false };
  }
}
