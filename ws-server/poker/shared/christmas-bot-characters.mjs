export const CHRISTMAS_BOT_START_MS = Date.parse("2026-12-01T00:00:00+01:00");
// Exclusive end: the event lasts through the whole of 2027-01-06 Europe/Warsaw.
export const CHRISTMAS_BOT_END_MS = Date.parse("2027-01-07T00:00:00+01:00");
export const CHRISTMAS_BOT_CHARACTERS = Object.freeze(["santa", "rudolph", "elf"]);

const CHRISTMAS_BOT_THRESHOLD_PERCENT = 65;
const CET_OFFSET_MS = 3_600_000;
const DAY_MS = 86_400_000;

function fnv1a32(value) {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function resolveChristmasBotCharacters(tableId, botSeats, nowMs = Date.now()) {
  if (typeof nowMs !== "number" || !Number.isFinite(nowMs)) return {};
  if (nowMs < CHRISTMAS_BOT_START_MS || nowMs >= CHRISTMAS_BOT_END_MS) return {};

  const normalizedTableId = typeof tableId === "string" && tableId.trim() ? tableId.trim() : "poker-table";
  const day = Math.floor((nowMs + CET_OFFSET_MS) / DAY_MS);
  const seats = (Array.isArray(botSeats) ? botSeats : [])
    .filter((seat) => seat && Number.isInteger(seat.seatNo) && seat.seatNo >= 0 && typeof seat.userId === "string" && seat.userId)
    .slice()
    .sort((left, right) => (
      left.seatNo - right.seatNo
      || (left.userId < right.userId ? -1 : left.userId > right.userId ? 1 : 0)
    ));

  const assigned = {};
  const used = Object.create(null);
  for (const seat of seats) {
    const h = fnv1a32(`${normalizedTableId}|${seat.userId}|xmas26|${day}`);
    if ((h % 100) >= CHRISTMAS_BOT_THRESHOLD_PERCENT) continue;
    const character = CHRISTMAS_BOT_CHARACTERS[Math.floor(h / 100) % CHRISTMAS_BOT_CHARACTERS.length];
    if (used[character]) continue;
    used[character] = true;
    assigned[seat.seatNo] = character;
  }
  return assigned;
}
