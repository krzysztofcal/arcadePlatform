import assert from "node:assert/strict";
import test from "node:test";
import "./_setup/xp-test-env.mjs";
import { DEFAULT_TOURNAMENT_RULES, levelAt } from "../shared/poker-domain/tournament.mjs";
import { createTournamentRuntime } from "../ws-server/poker/runtime/tournament-runtime.mjs";
import { registerTournamentTable, resetTournamentRegistryForTests } from "../ws-server/poker/runtime/tournament-registry.mjs";


function fakeRuntime({ info }) {
  const frames = [];
  const reads = [info];
  const rt = createTournamentRuntime({
    beginSql: async (fn) => fn({ unsafe: async () => [] }),
    tableManager: { persistedPokerState: () => ({ stacks: { a: 3000, b: 1500, c: 1500 } }), listTableIds: () => [] },
    enqueueTableCommand: async ({ run }) => run(),
    broadcastToTable: (tableId, frame) => frames.push(frame),
    sendToUser: () => {},
    now: () => Date.parse("2026-12-17T10:05:00.000Z"),
  });
  return { rt, frames, reads };
}

test("runtime table view: level, next level, bubble, average stack and personal fields", () => {
  resetTournamentRegistryForTests();
  const startedAtMs = Date.parse("2026-12-17T10:00:00.000Z");
  registerTournamentTable("t1", {
    tournamentId: "T", rules: DEFAULT_TOURNAMENT_RULES, startedAtMs, state: "RUNNING",
    // The hand in progress was dealt at level 2 (a level change at 10:06 would only show from the next hand).
    handLevel: levelAt(DEFAULT_TOURNAMENT_RULES, startedAtMs, startedAtMs + 5 * 60_000),
    entries: [
      { user_id: "a", is_bot: false, seat_no: 1, place: null, shared_places: null, prize_ch: null },
      { bot_id: "b", is_bot: true, seat_no: 2, place: null, shared_places: null, prize_ch: null },
      { bot_id: "c", is_bot: true, seat_no: 3, place: null, shared_places: null, prize_ch: null },
      { user_id: "d", is_bot: false, seat_no: 4, place: 4, shared_places: 1, prize_ch: null },
    ],
  });
  const { rt } = fakeRuntime({});
  const view = rt.tableView("t1", "d");
  assert.equal(view.level, 2); assert.deepEqual(view.blinds, { sb: 15, bb: 30 }); assert.deepEqual(view.nextBlinds, { sb: 20, bb: 40 });
  assert.equal(view.levelEndsAt, "2026-12-17T10:06:00.000Z"); assert.equal(view.timeLimitAt, "2026-12-17T10:40:00.000Z");
  assert.equal(view.playersLeft, 3); assert.equal(view.bubble, true); assert.equal(view.averageStack, 3000, "all 9,000 chips stay in play");
  assert.equal(view.myPlace, 4); assert.equal(view.myPrizeCh, null);
  assert.equal(rt.tableView("t1", null).myPlace, null);
});
