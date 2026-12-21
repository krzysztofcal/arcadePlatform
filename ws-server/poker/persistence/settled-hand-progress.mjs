// Daily missions (#798) and achievements (#803) for one settled hand in one SQL call (two round trips with the
// postgres.js savepoint, instead of ~12).
// Called right after a fresh HAND_SETTLED audit insert. Facts are computed here (pure); the database function
// private.poker_record_settled_hand decides who counts and records each feature in its own subtransaction,
// returning errors instead of raising them, so the settlement is never affected.
import { missionHandFacts } from "./mission-progress.mjs";
import { achievementHandFacts } from "./achievement-progress.mjs";
import { resolveChristmasBotCharacters } from "../shared/christmas-bot-characters.mjs";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SETTINGS_CACHE_MS = 60_000;
const SCHEMA_MISSING = new Set(["42P01", "42883", "3F000"]);

// any: at least one feature enabled (refreshed at most once a minute).
let cache = { any: false, at: -Infinity };
const ISO_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?(?:Z|[+-]\d{2}:\d{2})$/;

export function resetSettledHandProgressForTests() {
  cache = { any: false, at: -Infinity };
}

// Always through postgres.js tx.savepoint(): only that keeps a failed statement out of the settlement
// transaction's own error tracking (postgres.js records every rejected query of a scope and rolls the whole
// transaction back at its end, even if the error was caught and a manual savepoint was rolled back).
// Cost: SAVEPOINT + the call = two round trips per settled hand for missions and achievements together.
export function protectedQuery(tx, query, params = []) {
  return tx.savepoint((sp) => sp.unsafe(query, params));
}

// #797: in a tournament hand chips are tournament chips, so facts based on CH amounts (net result, pot share) are
// zero there; hands played and wins still count.
export function settledHandFacts({ tableId = null, auditMeta, state, tournament = false, nowMs = Date.now() }) {
  const showdown = state?.showdown;
  const participants = Array.isArray(auditMeta?.participants) ? auditMeta.participants : [];
  const participantIds = new Set(
    participants.map((participant) => participant?.userId).filter((userId) => typeof userId === "string" && userId)
  );
  const seats = Array.isArray(state?.seats) ? state.seats : [];
  const botUserIds = new Set();
  // The client assigns characters over every seated bot, so resolve over the same set and only then keep the bots
  // that took part in this hand (#1635): the achievement names the character the player saw.
  const botSeats = [];
  for (const seat of seats) {
    if (!seat || seat.isBot !== true || typeof seat.userId !== "string" || !seat.userId) continue;
    botUserIds.add(seat.userId);
    botSeats.push({ seatNo: seat.seatNo, userId: seat.userId });
  }
  const resolvedTableId = tableId || auditMeta?.tableId || state?.tableId || state?.roomId || "";
  const settledAtRaw = typeof state?.handSettlement?.settledAt === "string"
    ? state.handSettlement.settledAt
    : (typeof auditMeta?.settledAt === "string" ? auditMeta.settledAt : null);
  const parsedSettledAt = settledAtRaw && ISO_RE.test(settledAtRaw) ? Date.parse(settledAtRaw) : NaN;
  const effectiveAtMs = Number.isFinite(parsedSettledAt) ? parsedSettledAt : nowMs;
  const charactersBySeat = resolveChristmasBotCharacters(resolvedTableId, botSeats, effectiveAtMs);
  const christmasChars = [...new Set(botSeats
    .filter((seat) => participantIds.has(seat.userId) && charactersBySeat[seat.seatNo])
    .map((seat) => charactersBySeat[seat.seatNo]))].sort();

  return participants
    .filter((participant) => typeof participant?.userId === "string" && UUID_RE.test(participant.userId))
    .map((participant) => {
      const mission = missionHandFacts({ participant, auditMeta });
      // The big blind is read by the database; potShare is only compared there when it is valid (> 0).
      const achievement = achievementHandFacts({ userId: participant.userId, participant, showdown, bigBlind: 1 });
      const isBotParticipant = participant?.isBot === true || botUserIds.has(participant.userId);
      return {
        userId: participant.userId,
        mission: { won: mission.won, showdown: mission.showdown, net: tournament ? 0 : mission.net },
        achievement: {
          won: achievement.won,
          showdownWin: achievement.showdownWin,
          category: achievement.category,
          royal: achievement.royal,
          potShare: tournament ? 0 : achievement.potShare,
          christmas: isBotParticipant ? [] : christmasChars
        }
      };
    });
}

async function refreshSettings(tx, nowMs, klog) {
  if (nowMs - cache.at < SETTINGS_CACHE_MS) return cache;
  const rows = await protectedQuery(tx, "select private.poker_settled_hand_progress_settings() as settings");
  const settings = rows?.[0]?.settings || {};
  const any = settings.missions === true || settings.achievements === true;
  if (Array.isArray(settings.errors) && settings.errors.length) {
    // A transient read error (e.g. lock timeout) is not cached as "off": use this answer once, retry next hand.
    klog("ws_settled_hand_progress_failed", { stage: "settings", errors: settings.errors.slice(0, 4) });
    return { any, at: -Infinity };
  }
  cache = { any, at: nowMs };
  return cache;
}

export async function recordSettledHandProgress({ tx, tableId, auditMeta, state, klog = () => {}, nowMs = Date.now(), tournament = false }) {
  if (!tx || typeof tx.savepoint !== "function" || !UUID_RE.test(String(tableId || "")) || !auditMeta?.handId) {
    return { ok: true, skipped: true };
  }
  try {
    const settings = await refreshSettings(tx, nowMs, klog);
    if (!settings.any) return { ok: true, skipped: true };
    const facts = settledHandFacts({ tableId, auditMeta, state, tournament, nowMs });
    if (!facts.length) return { ok: true, counted: 0 };
    const input = JSON.stringify({
      tableId, handId: auditMeta.handId,
      // Only a well-formed ISO time is passed; anything else becomes null (achievements then use the write time).
      settledAt: typeof state?.handSettlement?.settledAt === "string" && ISO_RE.test(state.handSettlement.settledAt) ? state.handSettlement.settledAt : null,
      facts
    });
    const rows = await protectedQuery(tx, "select private.poker_record_settled_hand($1) as result", [input]);
    const result = rows?.[0]?.result || {};
    if (Array.isArray(result.errors) && result.errors.length) {
      klog("ws_settled_hand_progress_failed", { tableId, handId: auditMeta.handId, errors: result.errors.slice(0, 4) });
    }
    return { ok: true, ...result };
  } catch (error) {
    if (SCHEMA_MISSING.has(error?.code)) cache = { any: false, at: nowMs };
    klog("ws_settled_hand_progress_failed", { tableId, handId: auditMeta.handId, code: error?.code || "error" });
    return { ok: false };
  }
}
