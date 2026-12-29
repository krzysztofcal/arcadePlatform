import assert from "node:assert/strict";
import test from "node:test";
import "./_setup/xp-test-env.mjs";
import { DEFAULT_TOURNAMENT_RULES, levelAt } from "../shared/poker-domain/tournament.mjs";
import { buildTableStatePayload, buildStateSnapshotPayload } from "../ws-server/poker/read-model/state-snapshot.mjs";
import { createTournamentRuntime } from "../ws-server/poker/runtime/tournament-runtime.mjs";
import { registerTournamentTable, resetTournamentRegistryForTests } from "../ws-server/poker/runtime/tournament-registry.mjs";


function fakeRuntime({ info }) {
  const frames = [];
  const reads = [info];
  const rt = createTournamentRuntime({
    beginSql: async (fn) => fn({ unsafe: async (q) => (/to_regclass/.test(q) ? [{ ok: true }] : []) }),
    tableManager: { persistedPokerState: () => ({ stacks: { a: 3000, b: 1500, c: 1500 } }), listTableIds: () => [] },
    enqueueTableCommand: async ({ run }) => run(),
    broadcastToTable: (tableId, frame) => frames.push(frame),
    sendToUser: () => {},
    now: () => Date.parse("2026-12-17T10:05:00.000Z"),
  });
  return { rt, frames, reads };
}

test("first table_state after reload carries the same personal tournament view as a full snapshot", () => {
  resetTournamentRegistryForTests();
  const { rt } = fakeRuntime({});
  const tableState = { tableId: "t1", members: [] };
  const initial = (userId) => buildTableStatePayload({ tableState, tableSnapshot: tableState, userId, tournamentRuntime: rt });
  assert.equal(Object.hasOwn(initial("player"), "tournament"), false, "cash payload stays unchanged");
  registerTournamentTable("t1", {
    tournamentId: "T", rules: DEFAULT_TOURNAMENT_RULES, startedAtMs: Date.parse("2026-12-17T10:00:00Z"),
    state: "RUNNING", entries: [{ user_id: "player", is_bot: false, seat_no: 1, place: 5 }],
  });
  const first = initial("player");
  assert.equal(first.tournament?.tournamentId, "T");
  assert.equal(first.tournament.myPlace, 5);
  assert.deepEqual(first.tournament, buildStateSnapshotPayload({
    tableSnapshot: tableState, userId: "player", tournamentRuntime: rt,
  }).tournament);
  assert.equal(initial("observer").tournament.myPlace, null);
  resetTournamentRegistryForTests();
});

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
  assert.equal(view.standings, undefined);
  const entries = Array.from({ length: 6 }, (_, index) => ({
    seat_no: index + 1, user_id: "private", place: index < 2 ? 1 : index + 1,
    shared_places: index < 2 ? 2 : 1, prize_ch: index < 2 ? "300" : "0",
  }));
  for (const state of ["FINISHING", "FINISHED"]) {
    registerTournamentTable("settlement", { rules: DEFAULT_TOURNAMENT_RULES, state, entries, startedAtMs: Date.now() });
    const result = rt.tableView("settlement");
    if (state === "FINISHING") assert.equal(result.standings, undefined);
    else assert.deepEqual(result.standings[1], { seatNo: 2, place: 1, sharedPlaces: 2, prizeCh: 300 });
  }
  assert.equal(view.myPlace, 4); assert.equal(view.myPrizeCh, null);
  assert.equal(rt.tableView("t1", null).myPlace, null);
});

// Sweep with database doubles: a WS restart mid-tournament, a failed first hand, payout recovery and the release hold.
function sweepRuntime({ work, hold = false, restoreOk = true, pending = false, overrides = {} }) {
  const calls = [];
  const sent = [];
  const logs = [];
  const rules = DEFAULT_TOURNAMENT_RULES;
  const startedAt = "2026-12-17T10:00:00.000Z";
  const entries = [{ user_id: "u1", is_bot: false, seat_no: 1, place: null, shared_places: null, prize_ch: null }];
  let restoreResult = restoreOk;
  const db = {
    setTournamentRegistrationPaused: async (_tx, a) => { calls.push(["paused", a.paused]); },
    cancelSlot: async () => { calls.push(["cancelSlot"]); },
    ensureNextSlot: async () => {},
    listTournamentWork: async () => work,
    readTournamentTableInfo: async (_tx, { tableId }) => ({ tournamentId: "T", tableId, rules, startedAt, state: "RUNNING", entries }),
    startTournament: async (_tx, a) => { calls.push(["start", a.holdActive()]); return { started: true, tableId: "t-new", people: ["u1"] }; },
    payoutTournament: async (_tx, a) => { calls.push(["payout", a.tournamentId]); return { paid: true }; },
    markTournamentTableClosed: async (_tx, a) => { calls.push(["closed", a.tournamentId]); return { closed: true, tableId: a.tableId }; },
    cancelTournament: async () => {}, countUnsettledTournaments: async () => 0, finishTournamentByChips: async () => {}, readTournamentSummary: async () => null,
  };
  const loaded = new Set();
  const rt = createTournamentRuntime({
    db: { ...db, ...overrides },
    klog: (...args) => logs.push(args),
    beginSql: async (fn) => fn({ unsafe: async (q) => (/to_regclass/.test(q) ? [{ ok: true }] : []) }),
    tableManager: {
      needsTournamentRestore: () => pending,
      listTableIds: () => [...loaded], persistedPokerState: () => ({ phase: "PREFLOP", stakes: { sb: 10, bb: 20 } }), persistedStateVersion: () => 1,
      bootstrapHand: () => ({ ok: true, changed: false }), evictTable: (id) => { loaded.delete(id); calls.push(["evict", id]); },
    },
    enqueueTableCommand: async ({ run }) => run(),
    restoreTableFromPersisted: async (tableId) => { calls.push(["restore", tableId]); if (restoreResult) { pending = false; loaded.add(tableId); } return { ok: restoreResult }; },
    persistMutatedState: async () => ({ ok: true }),
    broadcastStateSnapshots: () => {}, broadcastToTable: () => {}, scheduleBotStep: () => {},
    sendToUser: (userId, frame) => sent.push([userId, frame.type]),
    isNewHandsHoldActive: () => hold,
    now: () => Date.parse("2026-12-17T10:05:00.000Z"),
  });
  return { rt, calls, sent, logs, setRestore: (ok) => { restoreResult = ok; } };
}

test("tournament sweep distinguishes a busy wallet, failed read and unconfirmed settlement without logging private data", async () => {
  resetTournamentRegistryForTests();
  const privateData = 'select private: {"requestId":"req","handSeed":"seed","cards":["As"],"userId":"player"}';
  const fail = code => async () => { throw Object.assign(new Error(privateData), { code, detail: privateData }); };
  const work = [{ id: "private-tournament", state: "FINISHING", table_id: "private-table" }];
  for (const [overrides, stage, code] of [
    [{ listTournamentWork: fail(privateData) }, "list", "dependency_unavailable"],
    [{ payoutTournament: fail("55P03") }, "payout", "resource_busy"],
    [{ payoutTournament: fail("tournament_result_mismatch") }, "payout", "tournament_result_mismatch"],
    [{ readTournamentTableInfo: fail(privateData) }, "payout", "readback_failed"],
  ]) {
    const { rt, logs } = sweepRuntime({ work, overrides });
    await rt.sweep();
    assert.deepEqual(logs, [["ws_tournament_failed", { stage, code, outcome: "retry" }]]);
  }
});

test("cold subscription reads tournament mode before the first sweep without starting another hand", async () => {
  resetTournamentRegistryForTests();
  const work = [{ id: "T", state: "RUNNING", table_id: "t1" }];
  const { rt, calls, sent } = sweepRuntime({ work });
  assert.equal(rt.tableView("t1", "u1"), null);
  assert.equal(await rt.ensureTableInfo("t1"), true);
  assert.equal(await rt.ensureTableInfo("t1"), true);
  const first = buildTableStatePayload({ tableState: { tableId: "t1" }, userId: "u1", tournamentRuntime: rt });
  assert.equal(first.tournament.tournamentId, "T");
  assert.deepEqual(first.tournament.blinds, { sb: 10, bb: 20 }, "persisted hand still uses level 1 after the clock advanced");
  assert.deepEqual(calls, []);
  await rt.sweep();
  assert.deepEqual(calls.filter(([op]) => op === "restore"), [["restore", "t1"]]);
  assert.deepEqual(sent, []);
  resetTournamentRegistryForTests();
});

test("after a WS restart a running table is restored from the database without a new start notice", async () => {
  resetTournamentRegistryForTests();
  const { rt, calls, sent } = sweepRuntime({ work: [{ id: "T", state: "RUNNING", table_id: "t1" }] });
  await rt.sweep();
  assert.deepEqual(calls.filter((c) => c[0] === "restore"), [["restore", "t1"]]);
  assert.equal(rt.isTournamentTableId("t1"), true);
  assert.deepEqual(sent, []);
  await rt.sweep();
  assert.equal(calls.filter((c) => c[0] === "restore").length, 1, "a materialized, loaded table is not restored again");
});

test("a start whose first hand fails is retried by the sweep and players are told once it runs", async () => {
  resetTournamentRegistryForTests();
  const work = [{ id: "T", state: "REGISTERING", start_due: true, overdue: false }];
  const { rt, calls, sent, setRestore } = sweepRuntime({ work, restoreOk: false });
  await rt.sweep();
  assert.deepEqual(calls.filter((c) => c[0] === "start"), [["start", false]]);
  assert.deepEqual(sent, [], "no notice before the table runs");
  work.splice(0, 1, { id: "T", state: "RUNNING", table_id: "t-new" });
  setRestore(true);
  await rt.sweep();
  assert.deepEqual(sent, [["u1", "tournament_started"]]);
  await rt.sweep();
  assert.equal(sent.length, 1);
});

test("a failed restore is retried before the sweep resumes settlement", async () => {
  const { rt, calls, logs, setRestore } = sweepRuntime({
    work: [{ state: "FINISHING", id: "T", table_id: "stale" }], restoreOk: false, pending: true
  });
  await rt.sweep();
  assert.deepEqual(logs, [["ws_tournament_failed", { stage: "restore", code: "readback_failed", outcome: "retry" }]]);
  setRestore(true);
  await rt.sweep();
  await rt.sweep();
  assert.deepEqual(calls.filter(([op]) => ["restore", "payout"].includes(op)), [
    ["restore", "stale"], ["restore", "stale"], ["payout", "T"]
  ]);
});

test("payout is recovered for a FINISHING tournament and a finished table is closed and evicted", async () => {
  resetTournamentRegistryForTests();
  const { rt, calls } = sweepRuntime({ work: [
    { id: "T1", state: "FINISHING", table_id: "t1" },
    { id: "T2", state: "FINISHED", table_id: "t2", table_closed_at: null },
    { id: "T3", state: "FINISHED", table_id: "t3", table_closed_at: "2026-12-17T10:04:00.000Z" },
  ] });
  await rt.sweep();
  assert.deepEqual(calls.filter((c) => c[0] === "payout"), [["payout", "T1"]]);
  assert.deepEqual(calls.filter((c) => c[0] === "closed"), [["closed", "T2"]]);
  assert.deepEqual(calls.filter((c) => c[0] === "evict"), [["evict", "t2"]]);
});

test("sweep does not evict or report success without a matching closure receipt", async () => {
  for (const receipt of [undefined, { closed: false, tableId: "t" }, { closed: true, tableId: "other" }]) {
    resetTournamentRegistryForTests();
    const { rt, calls, logs } = sweepRuntime({ work: [{ id: "T", state: "FINISHED", table_id: "t" }],
      overrides: { markTournamentTableClosed: async () => receipt } });
    await rt.sweep();
    assert.equal(calls.some(([kind]) => kind === "evict"), false);
    assert.equal(logs.some(([kind]) => kind === "ws_tournament_closed"), false);
  }
});

test("no tournament starts while the release hold is on; pending slots are cancelled", async () => {
  resetTournamentRegistryForTests();
  const { rt, calls } = sweepRuntime({ work: [{ id: "T", state: "REGISTERING", start_due: true, overdue: false }], hold: true });
  await rt.sweep();
  assert.deepEqual(calls.filter((c) => c[0] === "paused"), [["paused", true]]);
  assert.equal(calls.some((c) => c[0] === "start"), false);
});

test("without the tournament migration the sweep checks once per 5 minutes and does no tournament work", async () => {
  resetTournamentRegistryForTests();
  const logs = [];
  let calls = 0;
  let probes = 0;
  let migrated = false;
  let clock = Date.parse("2026-12-17T10:00:00.000Z");
  const work = async () => { calls += 1; return []; };
  const rt = createTournamentRuntime({
    db: { setTournamentRegistrationPaused: work, ensureNextSlot: work, listTournamentWork: work, readTournamentSummary: async () => ({ enabled: false, serverTime: new Date(clock).toISOString(), next: null }) },
    beginSql: async (fn) => fn({ unsafe: async (q) => (/to_regclass/.test(q) ? (probes += 1, [{ ok: migrated }]) : []) }),
    tableManager: { listTableIds: () => [] },
    klog: (kind) => logs.push(kind),
    now: () => clock,
  });
  for (let i = 0; i < 10; i += 1) { await rt.sweep(); clock += 5000; }
  assert.equal(calls, 0, "no tournament work without the migration");
  assert.equal(probes, 1);
  assert.equal(await rt.lobbyTournaments("u1"), undefined);
  assert.deepEqual(logs, ["ws_tournament_schema_missing"]);
  migrated = true;
  clock += 5 * 60_000;
  await rt.sweep();
  assert.ok(calls > 0, "works once the migration exists");
  await rt.sweep();
  assert.equal(probes, 2, "no more checks after the objects were found");
  assert.notEqual(await rt.lobbyTournaments(null), undefined);
});
