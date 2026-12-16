// Daily missions (#798) and achievements (#803) for one settled hand in ONE database round trip.
// Called right after a fresh HAND_SETTLED audit insert. Facts are computed here (pure); the database function
// private.poker_record_settled_hand decides who counts and records each feature in its own subtransaction,
// returning errors instead of raising them, so the settlement is never affected.
import { missionHandFacts } from "./mission-progress.mjs";
import { achievementHandFacts } from "./achievement-progress.mjs";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SETTINGS_CACHE_MS = 60_000;
const SCHEMA_MISSING = new Set(["42P01", "42883", "3F000"]);

// any: at least one feature enabled; callable: the recording function exists and is executable, verified by the
// settings refresh at most 60 s ago, so it can be called without a savepoint (its input is one jsonb value and
// every cast happens inside the function's protected block).
let cache = { any: false, callable: false, at: -Infinity };

export function resetSettledHandProgressForTests() {
  cache = { any: false, callable: false, at: -Infinity };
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

async function refreshSettings(tx, nowMs) {
  if (nowMs - cache.at < SETTINGS_CACHE_MS) return cache;
  // Once a minute, in a savepoint: tolerant of a feature or this migration not being applied yet.
  const rows = await tx.savepoint("poker_progress_settings", (sp) => sp.unsafe(
    "select private.poker_settled_hand_progress_settings() as settings"));
  const settings = rows?.[0]?.settings || {};
  cache = { any: settings.missions === true || settings.achievements === true, callable: settings.callable === true, at: nowMs };
  return cache;
}

export async function recordSettledHandProgress({ tx, tableId, auditMeta, state, klog = () => {}, nowMs = Date.now() }) {
  if (!tx || typeof tx.savepoint !== "function" || !UUID_RE.test(String(tableId || "")) || !auditMeta?.handId) {
    return { ok: true, skipped: true };
  }
  try {
    const settings = await refreshSettings(tx, nowMs);
    if (!settings.any) return { ok: true, skipped: true };
    const facts = settledHandFacts({ auditMeta, state });
    if (!facts.length) return { ok: true, counted: 0 };
    const input = JSON.stringify({
      tableId, handId: auditMeta.handId,
      settledAt: typeof state?.handSettlement?.settledAt === "string" ? state.handSettlement.settledAt : null,
      facts
    });
    const call = (sql) => sql.unsafe("select private.poker_record_settled_hand($1::jsonb) as result", [input]);
    // Steady state: one round trip. Without a recent "callable" confirmation, protect the call with a savepoint.
    const rows = settings.callable ? await call(tx) : await tx.savepoint("poker_progress_record", call);
    const result = rows?.[0]?.result || {};
    if (Array.isArray(result.errors) && result.errors.length) {
      klog("ws_settled_hand_progress_failed", { tableId, handId: auditMeta.handId, errors: result.errors.slice(0, 4) });
    }
    return { ok: true, ...result };
  } catch (error) {
    if (SCHEMA_MISSING.has(error?.code)) cache = { any: false, callable: false, at: nowMs };
    klog("ws_settled_hand_progress_failed", { tableId, handId: auditMeta.handId, code: error?.code || "error" });
    return { ok: false };
  }
}
