import assert from "node:assert/strict";
import test from "node:test";
import {
  DEFAULT_TOURNAMENT_RULES, allocatePrizes, levelAt, nextSlotAtMs, normalizeTournamentRules,
  placesByChips, placesForBusts, prizesByPlace, timeLimitReached,
} from "../shared/poker-domain/tournament.mjs";

const rules = DEFAULT_TOURNAMENT_RULES;
const at = (iso) => Date.parse(iso);

test("default rules are valid; invalid rules are refused", () => {
  assert.doesNotThrow(() => normalizeTournamentRules(rules));
  for (const bad of [
    { ...rules, prizeSplitBps: [6000, 3000] },            // does not sum to 100%
    { ...rules, prizeSplitBps: [3500, 6500] },            // 2nd pays more than 1st
    { ...rules, levels: [{ sb: 20, bb: 40 }, { sb: 10, bb: 20 }] }, // blinds go down
    { ...rules, levels: [{ sb: 20, bb: 20 }] },           // bb must exceed sb
    { ...rules, seats: 1 }, null,
    { ...rules, seats: 4, entryCh: 2251799813685247 },   // pool × 10000 would lose precision
  ]) assert.throws(() => normalizeTournamentRules(bad), { code: "invalid_tournament_rules" });
});

test("slots are aligned to the cycle and strictly in the future", () => {
  assert.equal(nextSlotAtMs(at("2026-12-17T10:03:10Z"), 10), at("2026-12-17T10:10:00Z"));
  assert.equal(nextSlotAtMs(at("2026-12-17T10:10:00Z"), 10), at("2026-12-17T10:20:00Z"));
});

test("blind levels rise every level period, expose the next level, and the last level repeats", () => {
  const start = at("2026-12-17T10:00:00Z");
  assert.deepEqual(levelAt(rules, start, start), { level: 1, blinds: { sb: 10, bb: 20 }, nextBlinds: { sb: 15, bb: 30 }, levelEndsAtMs: start + 180_000, timeLimitAtMs: start + 2_400_000 });
  // Level 14 starts at 39:00; level 15 would start at 42:00, after the 40-minute limit, so it is not announced.
  const l14 = levelAt(rules, start, start + 39 * 60_000);
  assert.equal(l14.level, 14); assert.equal(l14.nextBlinds, null); assert.equal(l14.levelEndsAtMs, null);
  assert.equal(levelAt(rules, start, start + 179_999).level, 1);
  assert.equal(levelAt(rules, start, start + 180_000).level, 2);
  const last = levelAt(rules, start, start + 999 * 180_000);
  assert.equal(last.level, rules.levels.length); assert.equal(last.nextBlinds, null); assert.equal(last.levelEndsAtMs, null);
  assert.equal(timeLimitReached(rules, start, start + 2_399_999), false);
  assert.equal(timeLimitReached(rules, start, start + 2_400_000), true);
});

test("prizes per place sum to the pool (65/35 of 600 CH)", () => {
  assert.deepEqual(prizesByPlace(rules), [{ place: 1, ch: 390 }, { place: 2, ch: 210 }]);
  const odd = { ...rules, entryCh: 7, prizeSplitBps: [6500, 3500] }; // pool 42 → 27.3 / 14.7
  const p = prizesByPlace(odd); assert.equal(p[0].ch + p[1].ch, 42); assert.deepEqual(p.map((x) => x.ch), [28, 14]);
});

test("players busting in one hand are ordered by pre-hand stack; equal stacks share places", () => {
  const out = placesForBusts({ stillInCount: 2, busted: [
    { participantId: "a", seatNo: 4, preHandStack: 300 },
    { participantId: "b", seatNo: 2, preHandStack: 900 },
    { participantId: "c", seatNo: 1, preHandStack: 300 },
  ] });
  assert.deepEqual(out, [
    { participantId: "b", seatNo: 2, place: 3, sharedPlaces: 1 },
    { participantId: "c", seatNo: 1, place: 4, sharedPlaces: 2 },
    { participantId: "a", seatNo: 4, place: 4, sharedPlaces: 2 },
  ]);
  assert.throws(() => placesForBusts({ stillInCount: 1, busted: [{ participantId: "a", seatNo: 1, preHandStack: 0 }] }), { code: "invalid_standings_input" });
});

test("prize allocation: normal finish, bubble tie, time-limit tie with remainder to the lowest seat", () => {
  // Normal: winner and runner-up.
  assert.deepEqual(allocatePrizes(rules, [
    { participantId: "w", seatNo: 3, place: 1, sharedPlaces: 1 },
    { participantId: "r", seatNo: 5, place: 2, sharedPlaces: 1 },
    { participantId: "x", seatNo: 1, place: 3, sharedPlaces: 1 },
  ]), [{ participantId: "w", place: 1, prizeCh: 390 }, { participantId: "r", place: 2, prizeCh: 210 }, { participantId: "x", place: 3, prizeCh: 0 }]);
  // Two players bust together from 3 left with equal stacks: they share places 2–3 → 210 split.
  const bubble = allocatePrizes(rules, [
    { participantId: "w", seatNo: 3, place: 1, sharedPlaces: 1 },
    { participantId: "p", seatNo: 2, place: 2, sharedPlaces: 2 },
    { participantId: "q", seatNo: 6, place: 2, sharedPlaces: 2 },
  ]);
  assert.deepEqual(bubble.map((x) => x.prizeCh), [390, 105, 105]);
  // Time limit with four equal stacks sharing places 1–4: 600 / 4 = 150 each.
  const four = placesByChips([1, 2, 3, 4].map((n) => ({ participantId: "p" + n, seatNo: n, stack: 2250 })));
  assert.deepEqual(allocatePrizes(rules, four).map((x) => x.prizeCh), [150, 150, 150, 150]);
  // Odd split: three share places 1–3 of a 7-CH-entry pool (28 + 14 = 42 → 14 each).
  const odd = { ...rules, entryCh: 7 };
  const three = placesByChips([5, 2, 9].map((n) => ({ participantId: "s" + n, seatNo: n, stack: 100 })));
  const alloc = allocatePrizes(odd, three);
  assert.equal(alloc.reduce((sum, x) => sum + x.prizeCh, 0), 42);
  // 4 sharing 210 (places 2–5): 52 each, remainder 2 to the lowest seat.
  const tie = allocatePrizes(rules, [
    { participantId: "w", seatNo: 9, place: 1, sharedPlaces: 1 },
    ...[4, 1, 7, 3].map((n) => ({ participantId: "t" + n, seatNo: n, place: 2, sharedPlaces: 4 })),
  ]);
  assert.equal(tie.find((x) => x.participantId === "t1").prizeCh, 54);
  assert.equal(tie.reduce((sum, x) => sum + x.prizeCh, 0), 600);
});

test("standings input is validated", () => {
  // Overlapping ranges: a single winner at place 1 plus two sharing places 1–2.
  assert.throws(() => allocatePrizes(rules, [
    { participantId: "a", seatNo: 1, place: 1, sharedPlaces: 1 },
    { participantId: "b", seatNo: 2, place: 1, sharedPlaces: 2 },
    { participantId: "c", seatNo: 3, place: 1, sharedPlaces: 2 },
  ]), { code: "invalid_standings_input" });
  assert.throws(() => placesByChips([{ participantId: "a", seatNo: 10, stack: 100 }]), { code: "invalid_standings_input" });
  assert.throws(() => allocatePrizes(rules, [1, 2, 3].map((n) => ({ participantId: "x" + n, seatNo: n, place: Number.MAX_SAFE_INTEGER, sharedPlaces: 3 }))), { code: "invalid_standings_input" });
  // Repeated seat numbers.
  assert.throws(() => allocatePrizes(rules, [
    { participantId: "a", seatNo: 1, place: 1, sharedPlaces: 2 },
    { participantId: "b", seatNo: 1, place: 1, sharedPlaces: 2 },
  ]), { code: "invalid_standings_input" });
  assert.throws(() => allocatePrizes(rules, [{ participantId: "a", seatNo: 1, place: 1, sharedPlaces: 2 }]), { code: "invalid_standings_input" });
  assert.throws(() => placesByChips([{ participantId: "a", seatNo: 1, stack: 1 }, { participantId: "a", seatNo: 2, stack: 1 }]), { code: "invalid_standings_input" });
});
