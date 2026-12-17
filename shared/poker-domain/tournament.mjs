// #797 Scheduled Sit & Go: pure tournament rules (no I/O). Used by the WS runtime, the Netlify API and SQL tests.
// Money amounts are whole CH; chip amounts are whole tournament chips. All functions are deterministic.

export const TOURNAMENT_KIND_SIT_AND_GO = "SIT_AND_GO";
export const TOURNAMENT_LIFECYCLE_KIND = "TOURNAMENT";
export const TOURNAMENT_ESCROW_PREFIX = "POKER_TOURNAMENT:";
export const TOURNAMENT_TX_TYPES = Object.freeze(["TOURNAMENT_ENTRY", "TOURNAMENT_REFUND", "TOURNAMENT_PRIZE"]);
export const TOURNAMENT_STATES = Object.freeze(["SCHEDULED", "REGISTERING", "RUNNING", "FINISHING", "FINISHED", "CANCELLED"]);

export const DEFAULT_TOURNAMENT_RULES = Object.freeze({
  entryCh: 100,
  seats: 6,
  startingStack: 1500,
  prizeSplitBps: Object.freeze([6500, 3500]),
  levelSeconds: 180,
  timeLimitSeconds: 2400,
  levels: Object.freeze([
    [10, 20], [15, 30], [20, 40], [30, 60], [40, 80], [60, 120], [80, 160], [100, 200],
    [150, 300], [200, 400], [300, 600], [400, 800], [600, 1200], [800, 1600], [1000, 2000],
  ].map(([sb, bb]) => Object.freeze({ sb, bb }))),
});

function fail(code) {
  const error = new Error(code);
  error.code = code;
  return error;
}

const positiveInt = (value) => Number.isSafeInteger(value) && value > 0;

// Validates a rules snapshot and returns a frozen, normalized copy. Throws `invalid_tournament_rules`.
export function normalizeTournamentRules(rules) {
  const r = rules && typeof rules === "object" ? rules : null;
  if (!r) throw fail("invalid_tournament_rules");
  const split = Array.isArray(r.prizeSplitBps) ? r.prizeSplitBps : null;
  const levels = Array.isArray(r.levels) ? r.levels : null;
  const ok = positiveInt(r.entryCh) && positiveInt(r.startingStack) && positiveInt(r.levelSeconds) && positiveInt(r.timeLimitSeconds)
    && Number.isSafeInteger(r.seats) && r.seats >= 2 && r.seats <= 9
    && split && split.length >= 1 && split.length < r.seats && split.every(positiveInt)
    && split.reduce((sum, bps) => sum + bps, 0) === 10000
    && split.every((bps, i) => i === 0 || bps <= split[i - 1])
    && levels && levels.length >= 1
    && levels.every((level, i) => level && positiveInt(level.sb) && positiveInt(level.bb) && level.bb > level.sb
      && (i === 0 || (level.bb >= levels[i - 1].bb && level.sb >= levels[i - 1].sb)))
    // pool × 10000 basis points must stay an exact integer in JavaScript.
    && Number.isSafeInteger(r.entryCh * r.seats * 10000);
  if (!ok) throw fail("invalid_tournament_rules");
  return Object.freeze({
    entryCh: r.entryCh,
    seats: r.seats,
    startingStack: r.startingStack,
    prizeSplitBps: Object.freeze(split.slice()),
    levelSeconds: r.levelSeconds,
    timeLimitSeconds: r.timeLimitSeconds,
    levels: Object.freeze(levels.map((level) => Object.freeze({ sb: level.sb, bb: level.bb }))),
  });
}

// The first slot strictly after `nowMs` on a cycle aligned to the Unix epoch (UTC minutes).
export function nextSlotAtMs(nowMs, cycleMinutes) {
  if (!Number.isFinite(nowMs) || !positiveInt(cycleMinutes)) throw fail("invalid_slot_input");
  const cycleMs = cycleMinutes * 60_000;
  return (Math.floor(nowMs / cycleMs) + 1) * cycleMs;
}

// Blind level in effect for a hand that starts at `nowMs`. The last level repeats. A next level that would start
// at or after the time limit is never announced (no new hand starts after the limit).
export function levelAt(rules, startedAtMs, nowMs) {
  const r = normalizeTournamentRules(rules);
  const elapsed = Math.max(0, nowMs - startedAtMs);
  const levelMs = r.levelSeconds * 1000;
  const index = Math.min(Math.floor(elapsed / levelMs), r.levels.length - 1);
  const timeLimitAtMs = startedAtMs + r.timeLimitSeconds * 1000;
  const nextStartMs = startedAtMs + (index + 1) * levelMs;
  const next = index + 1 < r.levels.length && nextStartMs < timeLimitAtMs ? r.levels[index + 1] : null;
  return {
    level: index + 1,
    blinds: r.levels[index],
    nextBlinds: next,
    levelEndsAtMs: next ? nextStartMs : null,
    timeLimitAtMs,
  };
}

export function timeLimitReached(rules, startedAtMs, nowMs) {
  return nowMs - startedAtMs >= normalizeTournamentRules(rules).timeLimitSeconds * 1000;
}

// Prize per place: floor of the share; the remainder of the pool goes to 1st place so the total equals the pool.
export function prizesByPlace(rules) {
  const r = normalizeTournamentRules(rules);
  const pool = r.entryCh * r.seats;
  const prizes = r.prizeSplitBps.map((bps) => Math.floor((pool * bps) / 10000));
  prizes[0] += pool - prizes.reduce((sum, ch) => sum + ch, 0);
  return prizes.map((ch, i) => ({ place: i + 1, ch }));
}

// Groups entrants by a value (larger is better) and assigns places starting at `firstPlace`.
// Equal values share the same place range: { place, sharedPlaces }.
function rankGroups(entrants, valueOf, firstPlace) {
  const sorted = entrants.slice().sort((a, b) => valueOf(b) - valueOf(a) || a.seatNo - b.seatNo);
  const out = [];
  let place = firstPlace;
  for (let i = 0; i < sorted.length;) {
    let j = i;
    while (j < sorted.length && valueOf(sorted[j]) === valueOf(sorted[i])) j += 1;
    const size = j - i;
    for (let k = i; k < j; k += 1) out.push({ participantId: sorted[k].participantId, seatNo: sorted[k].seatNo, place, sharedPlaces: size });
    place += size;
    i = j;
  }
  return out;
}

function validEntrants(list) {
  if (!Array.isArray(list)) throw fail("invalid_standings_input");
  const seen = new Set();
  const seats = new Set();
  for (const e of list) {
    if (!e || typeof e.participantId !== "string" || !e.participantId || seen.has(e.participantId)
      || !Number.isSafeInteger(e.seatNo) || e.seatNo < 1 || e.seatNo > 9 || seats.has(e.seatNo)) {
      throw fail("invalid_standings_input");
    }
    seen.add(e.participantId);
    seats.add(e.seatNo);
  }
  return list;
}

// Places for players who busted in one hand. `stillInCount` = players with chips after the hand.
// Larger stack at the start of the hand finishes higher; equal pre-hand stacks share places.
export function placesForBusts({ stillInCount, busted }) {
  if (!Number.isSafeInteger(stillInCount) || stillInCount < 0) throw fail("invalid_standings_input");
  const list = validEntrants(busted);
  if (!list.every((e) => Number.isSafeInteger(e.preHandStack) && e.preHandStack > 0)) throw fail("invalid_standings_input");
  return rankGroups(list, (e) => e.preHandStack, stillInCount + 1);
}

// Final order when the time limit ends the tournament: by chip count; equal stacks share places.
export function placesByChips(players) {
  const list = validEntrants(players);
  if (!list.every((e) => Number.isSafeInteger(e.stack) && e.stack >= 0)) throw fail("invalid_standings_input");
  return rankGroups(list, (e) => e.stack, 1);
}

// Prize per participant from final places. Shared places split the combined prizes of the places they occupy by
// integer division; the whole remainder goes to the lowest seat number of the group. The total always equals the
// sum of paid places (the full pool when every paid place is occupied).
export function allocatePrizes(rules, standings) {
  const prizes = prizesByPlace(rules);
  const list = validEntrants(standings);
  const groups = new Map();
  for (const s of list) {
    // A table has at most 9 seats, so a place range never goes past 9.
    if (!positiveInt(s.place) || !positiveInt(s.sharedPlaces) || s.place + s.sharedPlaces - 1 > 9) throw fail("invalid_standings_input");
    const key = `${s.place}:${s.sharedPlaces}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(s);
  }
  // Place ranges must not overlap (a partial standing may leave gaps, e.g. only the paid places).
  const ranges = [...groups.values()].map((m) => [m[0].place, m[0].place + m[0].sharedPlaces - 1]).sort((a, b) => a[0] - b[0]);
  for (let i = 1; i < ranges.length; i += 1) if (ranges[i][0] <= ranges[i - 1][1]) throw fail("invalid_standings_input");
  const result = [];
  for (const members of groups.values()) {
    const { place, sharedPlaces } = members[0];
    if (members.length !== sharedPlaces) throw fail("invalid_standings_input");
    let combined = 0;
    for (let p = place; p < place + sharedPlaces; p += 1) combined += prizes[p - 1] ? prizes[p - 1].ch : 0;
    const share = Math.floor(combined / sharedPlaces);
    const remainder = combined - share * sharedPlaces;
    const lowestSeat = Math.min(...members.map((m) => m.seatNo));
    for (const m of members) {
      result.push({ participantId: m.participantId, place, prizeCh: share + (m.seatNo === lowestSeat ? remainder : 0) });
    }
  }
  return result.sort((a, b) => a.place - b.place || a.participantId.localeCompare(b.participantId));
}
