import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { decideSettledBotFunding, readSettledBotFundingSnapshot, resolveSettledBotFundingSystemKey } from "../runtime/settled-bot-funding.mjs";
import { __testOnly, createTableManager as createRuntimeTableManager } from "./table-manager.mjs";
import { buildStateSnapshotPayload } from "../read-model/state-snapshot.mjs";
import { handleTurnTimeoutCommand } from "../handlers/turn-timeout.mjs";
import { adaptPersistedBootstrap } from "../bootstrap/persisted-bootstrap-adapter.mjs";
import { stampTurnDeadline } from "../shared/poker-turn-timeout.mjs";
import { createPersistedStateWriter } from "../persistence/persisted-state-writer.mjs";
import { registerTournamentTable, unregisterTournamentTable, setTournamentHandRecorder, tournamentHandRecorder } from "../runtime/tournament-registry.mjs";
import { isNewHandsHoldActive, isWsDrainActive, summarizeRestartFinancials } from "../runtime/new-hands-hold.mjs";

function holdNewHands(t) {
  const holdFile = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "ws-hold-")), "hold-new-hands");
  const previous = process.env.WS_POKER_NEW_HANDS_HOLD_FILE;
  process.env.WS_POKER_NEW_HANDS_HOLD_FILE = holdFile;
  fs.writeFileSync(holdFile, "");
  t.after(() => { if (previous === undefined) delete process.env.WS_POKER_NEW_HANDS_HOLD_FILE; else process.env.WS_POKER_NEW_HANDS_HOLD_FILE = previous; });
  return () => fs.rmSync(holdFile);
}

function createTableManager(options = {}) {
  const manager = createRuntimeTableManager({ defaultBuyIn: 100, ...options });
  const originalJoin = manager.join;
  const originalRestore = manager.restoreTableFromPersisted;

  // Legacy fixtures represent the pre-buy-in schema, whose tables all used the
  // standard 100 CH buy-in. Keep that fixture normalization local to this suite
  // while production remains fail-closed when authoritative metadata is absent.
  manager.join = (args = {}) => originalJoin({ buyIn: args.buyIn ?? 100, ...args });
  manager.restoreTableFromPersisted = (tableId, restored = {}) => originalRestore(tableId, {
    ...restored,
    tableMeta: { buyIn: 100, ...(restored.tableMeta || {}) }
  });
  return manager;
}

function fakeWs(id) {
  return { id };
}

function memberPairs(members) {
  return members.map((member) => [member.userId, member.seat]);
}

function headsUpBlinds({ small, big, legacy = false, bot = false }) {
  const tableId = "blind_all_in";
  const manager = createTableManager();
  const coreState = {
    roomId: tableId, version: 398, seats: { a: 1, b: 2 },
    members: [{ userId: "a", seat: 1 }, { userId: "b", seat: 2 }],
    seatDetailsByUserId: { a: { isBot: bot }, b: { isBot: !bot } }
  };
  const hand = stampTurnDeadline(__testOnly.buildNextHandStateFromSettled({
    tableId, coreState, nextVersion: coreState.version, stakes: { sb: 300, bb: 600 },
    settledState: { phase: "SETTLED", dealerSeatNo: 2, stacks: { a: small, b: big } }
  }), 10, 20000);
  const { deck, holeCardsByUserId, ...persisted } = structuredClone(hand);
  if (legacy) {
    // Older WS persisted a turn for the all-in small blind. Private cards are not in poker_state.
    Object.assign(persisted, { turnUserId: "a", turnStartedAt: 10, turnDeadlineAt: 20010 });
  }
  const rows = {
    tableId, tableRow: { id: tableId, max_players: 6 },
    stateRow: { version: coreState.version, state: persisted },
    seatRows: [
      { user_id: "a", seat_no: 1, status: "ACTIVE", stack: small, is_bot: bot },
      { user_id: "b", seat_no: 2, status: "ACTIVE", stack: big, is_bot: !bot }
    ]
  };
  const table = legacy ? adaptPersistedBootstrap(rows).table : { coreState: { ...coreState, pokerState: hand } };
  assert.ok(table);
  assert.equal(manager.restoreTableFromPersisted(tableId, table).ok, true);
  return { manager, tableId, hand, rows };
}

// The adapter adds bot metadata to seats from SQL. Compare all hand data and seat identities.
function comparableHand(state) {
  return { ...state, seats: state.seats.map(({ userId, seatNo }) => ({ userId, seatNo })) };
}

function restartAtBlinds(rows, hand) {
  const restored = adaptPersistedBootstrap(structuredClone(rows));
  assert.equal(restored.ok, true, restored.message);
  const manager = createTableManager();
  const { tableId } = rows;
  assert.equal(manager.restoreTableFromPersisted(tableId, restored.table).ok, true);
  assert.equal(manager.bootstrapHand(tableId, { nowMs: 20000 }).bootstrap, "already_live");
  assert.equal(manager.persistedStateVersion(tableId), 398);
  const resumed = manager.persistedPokerState(tableId);
  assert.deepEqual(comparableHand(resumed), hand);
  return manager;
}

for (const options of [
  { small: 150, big: 8850 }, { small: 300, big: 8700 }, { small: 150, big: 8850, bot: true },
  { small: 300, big: 600 }, { small: 8700, big: 300 }, { small: 8850, big: 150 }
]) {
  test(`all-in blinds run out once without a player action ${JSON.stringify(options)}`, async () => {
    const { manager, tableId, hand, rows } = headsUpBlinds(options);
    assert.equal(hand.turnUserId, null);
    const continuous = await runout(manager);
    const restarted = await runout(restartAtBlinds(rows, hand));
    assert.deepEqual(comparableHand(restarted), continuous);
    Object.assign(rows.stateRow.state, { turnUserId: "a", turnStartedAt: 10, turnDeadlineAt: 20010 });
    const legacy = await runout(restartAtBlinds(rows, hand));
    assert.deepEqual(legacy, restarted);

    async function runout(manager) {
      const nowMs = 30000;
      const [due] = manager.listDueTurnTimeouts({ nowMs });
      assert.equal(due?.isBotTurn, false);
      const writes = [];
      const run = () => handleTurnTimeoutCommand({
        tableId, nowMs, tableManager: manager, broadcastStateSnapshots() {},
        persistMutatedState: async args => {
          assert.equal(manager.persistedPokerState(tableId).phase, "PREFLOP");
          assert.equal(args.nextStateOverride.phase, "SETTLED");
          writes.push(args);
          return { ok: true, newVersion: 399 };
        }
      });
      assert.equal((await run()).changed, true);
      const state = manager.persistedPokerState(tableId);
      assert.equal(state.phase, "SETTLED");
      assert.equal(state.handSettlement.handId, hand.handId);
      assert.equal(state.community.length, 5);
      assert.equal(state.stacks.a + state.stacks.b, options.small + options.big);
      assert.ok(state.stacks.b >= options.big - Math.min(options.small, 600));
      assert.equal(state.potTotal, 0);
      assert.equal(manager.persistedStateVersion(tableId), 399);
      assert.deepEqual(state.missedTurnsByUserId, hand.missedTurnsByUserId);
      assert.equal((await run()).changed, false);
      assert.equal(writes.length, 1);
      assert.equal(writes[0].expectedVersion, 398);
      assert.equal(writes[0].acceptedActionAudit, null);
      assert.equal(writes[0].mutationKind, "blind_runout");
      const { a, b } = hand.contributionsByUserId;
      const pots = state.showdown.potsAwarded.map(pot => [pot.amount, pot.returnUserId]);
      assert.deepEqual(pots, [[2 * Math.min(a, b), undefined],
        ...(a === b ? [] : [[Math.abs(a - b), a > b ? "a" : "b"]])]);
      return state;
    }
  });
}

test("450/8550 and a short big blind above the small blind retain the decision, deadline and deal", () => {
  for (const [small, big] of [[450, 8550], [8500, 500]]) {
    const { manager, tableId, hand, rows } = headsUpBlinds({ small, big });
    const restarted = restartAtBlinds(rows, hand);
    const play = table => {
      assert.deepEqual(table.listDueTurnTimeouts({ nowMs: 20009 }), []);
      assert.equal(table.listDueTurnTimeouts({ nowMs: 20010 })[0].turnUserId, "a");
      const call = table.applyAction({ tableId, handId: hand.handId, requestId: "call",
        userId: "a", action: "CALL", nowMs: 20009, nowIso: new Date(20009).toISOString() });
      assert.equal(call.accepted, true);
      assert.equal(call.stateVersion, 399);
      const state = table.persistedPokerState(tableId);
      assert.equal(state.phase, "SETTLED");
      assert.deepEqual(state.contributionsByUserId, { a: Math.min(small, big), b: Math.min(600, big) });
      return comparableHand(state);
    };
    assert.deepEqual(play(restarted), play(manager));
  }
});

test("a skipped write cannot confirm a tournament blind runout", async t => {
  const { manager, tableId } = headsUpBlinds({ small: 300, big: 8700, legacy: true });
  registerTournamentTable(tableId, { state: "RUNNING", tournamentId: "tour" });
  t.after(() => unregisterTournamentTable(tableId));
  const result = await handleTurnTimeoutCommand({
    tableId, nowMs: 30000, tableManager: manager, broadcastStateSnapshots: assert.fail,
    persistMutatedState: async () => ({ ok: true, skipped: true }),
    restoreTableFromPersisted: async () => ({ ok: false })
  });
  assert.equal(result.ok, false);
  assert.equal(manager.persistedStateVersion(tableId), 398);
  assert.equal(manager.persistedPokerState(tableId).phase, "PREFLOP");
});

test("a failed blind runout write cannot publish an uncommitted showdown", async () => {
  const { manager, tableId, rows } = headsUpBlinds({ small: 150, big: 8850, legacy: true });
  const result = await handleTurnTimeoutCommand({
    tableId, tableManager: manager, broadcastStateSnapshots: assert.fail,
    persistMutatedState: async () => ({ ok: false, reason: "version_conflict" }),
    restoreTableFromPersisted: async () => ({ ok: false })
  });
  assert.equal(result.ok, false);
  assert.equal(manager.persistedPokerState(tableId).phase, "PREFLOP");
  assert.equal(manager.persistedStateVersion(tableId), 398);
  delete rows.stateRow.state.handSeed;
  assert.equal(adaptPersistedBootstrap(rows).reason, "live_hand_runtime_unrecoverable");
});

test("blind retry delay survives reloading the same hand but never blocks a new version", async () => {
  const { manager, tableId, rows } = headsUpBlinds({ small: 150, big: 8850, legacy: true });
  const reload = () => manager.restoreTableFromPersisted(tableId, adaptPersistedBootstrap(rows).table);
  let nowMs = 100;
  for (const delay of [1000, 2000, 4000, 8000, 16000, 30000, 30000]) {
    assert.equal(manager.listDueTurnTimeouts({ nowMs }).length, 1);
    const result = await handleTurnTimeoutCommand({
      tableId, nowMs, tableManager: manager, broadcastStateSnapshots() {},
      persistMutatedState: async () => ({ ok: false, reason: "db_error" }),
      restoreTableFromPersisted: reload
    });
    assert.equal(result.reason, "db_error");
    assert.deepEqual(manager.listDueTurnTimeouts({ nowMs: nowMs + delay - 1 }), []);
    assert.equal(manager.prepareBlindRunout({ tableId, nowMs: nowMs + 250 }), null);
    nowMs += delay;
  }
  rows.stateRow.version++;
  assert.equal(reload().ok, true);
  assert.equal(manager.listDueTurnTimeouts({ nowMs: nowMs - 1 }).length, 1);
});

test("unconfirmed tournament results stay hidden until restore, independent of the privacy hold", () => {
  const { manager, tableId, rows } = headsUpBlinds({ small: 450, big: 8550 });
  const saved = manager.tableState(tableId);
  manager.holdTournamentWrite(tableId);
  assert.equal(manager.tableState(tableId).unavailable, true);
  assert.equal(manager.isTableViewCurrent(saved), false);
  assert.equal(manager.restoreTableFromPersisted(tableId, {}).ok, false);
  assert.equal(manager.needsTournamentRestore(tableId), true);
  manager.blockTableMutations(tableId);
  assert.equal(manager.needsTournamentRestore(tableId), false);
  manager.unblockTableMutations(tableId);
  assert.equal(manager.needsTournamentRestore(tableId), true);
  manager.blockTableMutations(tableId);
  assert.equal(manager.restoreTableFromPersisted(tableId, adaptPersistedBootstrap(rows).table).ok, true);
  assert.equal(manager.isTableMutationBlocked(tableId), true);
  manager.unblockTableMutations(tableId);
  assert.equal(manager.isTableMutationBlocked(tableId), false);
  assert.equal(manager.isTableViewCurrent(saved), false);
});

test("the blind runout and tournament result must commit together", async t => {
  const { manager, tableId } = headsUpBlinds({ small: 150, big: 8850, legacy: true });
  const original = tournamentHandRecorder();
  registerTournamentTable(tableId, { state: "RUNNING", tournamentId: "tour" });
  t.after(() => { unregisterTournamentTable(tableId); setTournamentHandRecorder(original); });
  const audits = [];
  setTournamentHandRecorder(async (_tx, { auditMeta, decision }) => {
    audits.push(auditMeta);
    if (audits.length <= 2) throw new Error("recording_failed");
    const placesWritten = decision.eliminated.length + (decision.finished ? decision.stillIn : 0);
    return { tournamentId: "tour", ...decision, placesWritten };
  });
  const writer = createPersistedStateWriter({
    env: { SUPABASE_DB_URL: "postgres://example.invalid/db" },
    beginSql: async fn => fn({ unsafe: async query => {
      if (query.includes("from public.poker_tables")) return [{ lifecycle_kind: "TOURNAMENT", status: "OPEN" }];
      if (query.includes("from public.poker_state")) return [{ version: 398, state: manager.persistedPokerState(tableId) }];
      if (query.includes("pg_try_advisory")) return [{ locked: true }];
      if (query.includes("from public.poker_tournaments")) return [{
        slot_at: new Date(), id: "tour", state: "RUNNING", table_id: tableId, rules: { seats: 2, startingStack: 4500 }
      }];
      if (query.includes("from public.poker_tournament_entries")) return [
        { participant_id: "p1", user_id: "a", seat_no: 1, eliminated_hand_id: null, place: null, shared_places: null },
        { participant_id: "p2", is_bot: true, bot_id: "b", seat_no: 2, eliminated_hand_id: null, place: null, shared_places: null }
      ];
      if (query.startsWith("update public.poker_state")) return [{ version: 399 }];
      if (query.includes("insert into public.poker_actions")) return [{ id: 1 }];
      return [];
    } })
  });
  const run = nowMs => handleTurnTimeoutCommand({
    tableId, nowMs, tableManager: manager, broadcastStateSnapshots() {},
    restoreTableFromPersisted: async () => ({ ok: false }),
    persistMutatedState: args => writer.writeMutation({
      tableId, expectedVersion: args.expectedVersion, nextState: args.nextStateOverride,
      meta: { mutationKind: args.mutationKind }
    })
  });
  assert.equal((await run(0)).ok, false);
  assert.equal((await run(1000)).ok, false);
  assert.equal(manager.persistedPokerState(tableId).phase, "PREFLOP");
  assert.equal((await run(1250)).changed, false);
  assert.equal((await run(3000)).changed, true);
  assert.equal(audits.length, 3);
  assert.equal(audits[0].handId, audits[2].handId);
  assert.deepEqual(audits[0].payoutByUserId, audits[2].payoutByUserId);
  assert.equal(audits[2].integrity.status, "OK");
  assert.equal(audits[2].integrity.endingStackTotal, 9000);
  assert.equal(audits[2].integrity.payoutTotal, 750);
});

test("a remaining call or two funded players still need a decision after blinds", () => {
  for (const [small, big] of [[301, 8699], [8500, 500], [6000, 3000]]) {
    const { manager, hand } = headsUpBlinds({ small, big });
    assert.equal(hand.turnUserId, "a");
    assert.deepEqual(manager.listDueTurnTimeouts({ nowMs: 1 }), []);
  }
});



test("buildNextHandStateFromSettled requires at least two continuation-eligible stacks", () => {
  const settledState = {
    dealerSeatNo: 1,
    stacks: { user_a: 120, user_b: 0, user_c: 0 }
  };
  const coreState = {
    version: 9,
    roomId: "table_eligibility_gate",
    members: [
      { userId: "user_a", seat: 1 },
      { userId: "user_b", seat: 2 },
      { userId: "user_c", seat: 3 }
    ]
  };

  const nextHand = __testOnly.buildNextHandStateFromSettled({
    tableId: "table_eligibility_gate",
    coreState,
    settledState,
    nextVersion: 10
  });

  assert.equal(nextHand, null);
});

test("resolveNextDealerSeatNo skips ineligible seats based on settled continuation stacks", () => {
  const members = [
    { userId: "user_a", seat: 1 },
    { userId: "user_b", seat: 2 },
    { userId: "user_c", seat: 3 },
    { userId: "user_d", seat: 4 }
  ];

  const nextDealer = __testOnly.resolveNextDealerSeatNo({
    members,
    settledState: {
      dealerSeatNo: 1,
      stacks: { user_a: 50, user_b: 0, user_c: 80, user_d: 0 }
    }
  });

  assert.equal(nextDealer, 3);
});

test("settled access classification does not mutate automatic class under FORCE_* overrides (Finding 1)", () => {
  const tableId = "table_settled_access_contract";
  const userId = "user_settled_access";
  const manager = createTableManager({ maxSeats: 4 });
  const restored = manager.restoreTableFromPersisted(tableId, {
    tableMeta: { maxPlayers: 4, isSlowOnly: false },
    coreState: {
      version: 4,
      roomId: tableId,
      maxSeats: 4,
      members: [{ userId, seat: 1 }, { userId: "bot_a", seat: 2 }],
      seats: { [userId]: 1, bot_a: 2 },
      seatDetailsByUserId: {
        [userId]: { isBot: false },
        bot_a: { isBot: true }
      },
      pokerState: { phase: "SETTLED", stacks: { [userId]: 100, bot_a: 100 } }
    }
  });
  assert.equal(restored.ok, true);
  const cacheAt = 100;
  manager.cachePokerAccess(tableId, userId, {
    automaticClass: "NORMAL",
    override: "FORCE_NORMAL",
    effectiveClass: "NORMAL",
    revision: 7,
    loadedAtMs: cacheAt,
    expiresAtMs: cacheAt + 30_000
  }, {
    slowThresholdCh: 100,
    slowHysteresisBps: 1000,
    slowRecoveryThresholdCh: 90,
    revision: 3,
    loadedAtMs: cacheAt,
    expiresAtMs: cacheAt + 30_000
  }, cacheAt);
  const forced = manager.classifySettledAccess(tableId, [{ userId, stack: 100 }], { nowMs: 200 });
  assert.equal(forced.known, true);
  // Under FORCE_NORMAL, threshold evidence above entry does NOT mutate durable automatic class
  assert.deepEqual(forced.transitions, []);
  assert.equal(forced.effectiveSlow, false);
  assert.equal(forced.effectiveRestricted, false);

  manager.cachePokerAccess(tableId, userId, {
    automaticClass: "NORMAL",
    override: "FORCE_RESTRICTED",
    effectiveClass: "RESTRICTED",
    revision: 9,
    loadedAtMs: 200,
    expiresAtMs: 30_200
  }, {
    slowThresholdCh: 100,
    slowHysteresisBps: 1000,
    slowRecoveryThresholdCh: 90,
    revision: 3,
    loadedAtMs: 200,
    expiresAtMs: 30_200
  }, 200);
  const restricted = manager.classifySettledAccess(tableId, [{ userId, stack: 100 }], { nowMs: 250 });
  assert.equal(restricted.known, true);
  assert.equal(restricted.effectiveRestricted, true);
  // Under FORCE_RESTRICTED, threshold evidence does NOT mutate durable automatic class
  assert.deepEqual(restricted.transitions, []);

  manager.cachePokerAccess(tableId, userId, {
    automaticClass: "SLOW",
    override: "FORCE_RESTRICTED",
    effectiveClass: "RESTRICTED",
    revision: 10,
    loadedAtMs: 250,
    expiresAtMs: 30_250
  }, {
    slowThresholdCh: 100,
    slowHysteresisBps: 1000,
    slowRecoveryThresholdCh: 90,
    revision: 3,
    loadedAtMs: 250,
    expiresAtMs: 30_250
  }, 250);
  assert.equal(manager.settledAccessStatus(tableId, { nowMs: 300 }).effectiveRestricted, true);

  // Return to AUTO: evaluate normally
  manager.cachePokerAccess(tableId, userId, {
    automaticClass: "NORMAL",
    override: "AUTO",
    effectiveClass: "NORMAL",
    revision: 11,
    loadedAtMs: 300,
    expiresAtMs: 30_300
  }, {
    slowThresholdCh: 100,
    slowHysteresisBps: 1000,
    slowRecoveryThresholdCh: 90,
    revision: 3,
    loadedAtMs: 300,
    expiresAtMs: 30_300
  }, 300);
  const returnedToAuto = manager.classifySettledAccess(tableId, [{ userId, stack: 100 }], { nowMs: 350 });
  assert.equal(returnedToAuto.known, true);
  assert.deepEqual(returnedToAuto.transitions, [{
    userId,
    expectedRevision: 11,
    automaticClass: "SLOW",
    override: "AUTO",
    effectiveClass: "SLOW"
  }]);

  manager.cachePokerAccess(tableId, userId, {
    automaticClass: "NORMAL", override: "AUTO", effectiveClass: "NORMAL", revision: 1,
    loadedAtMs: 300, expiresAtMs: 30_300
  }, { schemaBacked: false, slowThresholdCh: 100, revision: 1, loadedAtMs: 300, expiresAtMs: 30_300 }, 300);
  assert.deepEqual(manager.classifySettledAccess(tableId, [{ userId, stack: Number.MAX_SAFE_INTEGER }], { nowMs: 400 }), {
    known: true, transitions: [], effectiveSlow: false
  });
});

test("Admin access invalidation makes the next settled rollover fail closed for new funding", () => {
  const tableId = "table_access_invalidation_funding_gate";
  const userId = "user_access_invalidation";
  const manager = createTableManager({ maxSeats: 4 });
  assert.equal(manager.restoreTableFromPersisted(tableId, {
    tableMeta: { maxPlayers: 4, buyIn: 100, isSlowOnly: false },
    coreState: {
      version: 2,
      roomId: tableId,
      maxSeats: 4,
      members: [{ userId, seat: 1 }, { userId: "bot_a", seat: 2 }],
      seats: { [userId]: 1, bot_a: 2 },
      seatDetailsByUserId: { [userId]: { isBot: false }, bot_a: { isBot: true } },
      pokerState: { phase: "SETTLED", handId: "hand_access_invalidation", stacks: { [userId]: 100, bot_a: 0 } }
    }
  }).ok, true);
  manager.cachePokerAccess(tableId, userId, {
    automaticClass: "NORMAL", override: "AUTO", effectiveClass: "NORMAL", revision: 1,
    loadedAtMs: 100, expiresAtMs: 30_100
  }, { schemaBacked: true, slowThresholdCh: 1_000_000_000, slowHysteresisBps: 500, slowRecoveryThresholdCh: 950_000_000, revision: 1, loadedAtMs: 100, expiresAtMs: 30_100 }, 100);
  assert.equal(manager.settledAccessStatus(tableId, { nowMs: 200 }).known, true);
  assert.equal(manager.invalidatePokerAccessForUser(userId), 1);
  assert.equal(manager.settledAccessStatus(tableId, { nowMs: 200 }).known, false);
  const prepared = manager.prepareSettledHandRollover({ tableId, nowMs: 200, allowBotFunding: false });
  assert.equal(prepared.ok, true);
  assert.deepEqual(prepared.replacementFundings ?? [], []);
  assert.deepEqual(prepared.managedBotTopUps ?? [], []);
});

test("Admin FORCE_SLOW propagation makes the ordinary table sticky SLOW-only without resetting on later overrides", () => {
  const tableId = "table_admin_force_slow_sticky";
  const userId = "user_admin_force_slow_sticky";
  const manager = createTableManager({ maxSeats: 4 });
  assert.equal(manager.restoreTableFromPersisted(tableId, {
    tableMeta: { maxPlayers: 4, buyIn: 100, lifecycleKind: "STANDARD", isSlowOnly: false },
    coreState: {
      version: 2,
      roomId: tableId,
      maxSeats: 4,
      members: [{ userId, seat: 1 }, { userId: "human_b", seat: 2 }],
      seats: { [userId]: 1, human_b: 2 },
      seatDetailsByUserId: {
        [userId]: { isBot: false },
        human_b: { isBot: false }
      },
      pokerState: { phase: "SETTLED", handId: "hand_force_slow_sticky", stacks: { [userId]: 100, human_b: 100 } }
    }
  }).ok, true);

  assert.equal(manager.markSlowOnlyTables([tableId]).marked, 1);
  assert.equal(manager.tableMeta(tableId).isSlowOnly, true);
  assert.equal(manager.markSlowOnlyTables([tableId]).marked, 0);

  manager.cachePokerAccess(tableId, userId, {
    automaticClass: "NORMAL", override: "FORCE_NORMAL", effectiveClass: "NORMAL", revision: 2,
    loadedAtMs: 100, expiresAtMs: 30_100
  }, { schemaBacked: true, slowThresholdCh: 1_000_000_000, slowHysteresisBps: 500, slowRecoveryThresholdCh: 950_000_000, revision: 1, loadedAtMs: 100, expiresAtMs: 30_100 }, 100);
  assert.equal(manager.tableMeta(tableId).isSlowOnly, true);
  manager.cachePokerAccess(tableId, userId, {
    automaticClass: "NORMAL", override: "AUTO", effectiveClass: "NORMAL", revision: 3,
    loadedAtMs: 200, expiresAtMs: 30_200
  }, null, 200);
  assert.equal(manager.tableMeta(tableId).isSlowOnly, true);
});

test("Admin access pre-invalidation keeps settled rollover fail-closed until authoritative refresh", () => {
  const tableId = "table_admin_access_pending_barrier";
  const userId = "user_admin_access_pending_barrier";
  const manager = createTableManager({ maxSeats: 4 });
  assert.equal(manager.restoreTableFromPersisted(tableId, {
    tableMeta: { maxPlayers: 4, buyIn: 100, isSlowOnly: false },
    coreState: {
      version: 2,
      roomId: tableId,
      maxSeats: 4,
      members: [{ userId, seat: 1 }, { userId: "bot_pending", seat: 2 }],
      seats: { [userId]: 1, bot_pending: 2 },
      seatDetailsByUserId: { [userId]: { isBot: false }, bot_pending: { isBot: true } },
      pokerState: { phase: "SETTLED", handId: "hand_pending_barrier", stacks: { [userId]: 100, bot_pending: 0 } }
    }
  }).ok, true);
  manager.cachePokerAccess(tableId, userId, {
    automaticClass: "NORMAL", override: "AUTO", effectiveClass: "NORMAL", revision: 7,
    loadedAtMs: 100, expiresAtMs: 30_100
  }, { schemaBacked: true, slowThresholdCh: 1_000_000_000, slowHysteresisBps: 500, slowRecoveryThresholdCh: 950_000_000, revision: 1, loadedAtMs: 100, expiresAtMs: 30_100 }, 100);
  assert.equal(manager.setPokerAccessMutationFailClosed(userId, true).ok, true);
  assert.equal(manager.settledAccessStatus(tableId, { nowMs: 200 }).known, false);
  const prepared = manager.prepareSettledHandRollover({ tableId, nowMs: 200, allowBotFunding: false });
  assert.deepEqual(prepared.replacementFundings ?? [], []);
  assert.deepEqual(prepared.managedBotTopUps ?? [], []);
  manager.setPokerAccessMutationFailClosed(userId, false);
  assert.equal(manager.settledAccessStatus(tableId, { nowMs: 200 }).known, false);
  manager.cachePokerAccess(tableId, userId, {
    automaticClass: "NORMAL", override: "FORCE_RESTRICTED", effectiveClass: "RESTRICTED", revision: 8,
    loadedAtMs: 300, expiresAtMs: 30_300
  }, { schemaBacked: true, slowThresholdCh: 1_000_000_000, slowHysteresisBps: 500, slowRecoveryThresholdCh: 950_000_000, revision: 1, loadedAtMs: 300, expiresAtMs: 30_300 }, 300);
  assert.equal(manager.settledAccessStatus(tableId, { nowMs: 300 }).known, true);
  assert.equal(manager.settledAccessStatus(tableId, { nowMs: 300 }).effectiveRestricted, true);
});

test("bots-only bootstrap requires both trusted managed metadata and explicit internal intent", () => {
  const tableId = "table_managed_bootstrap_gate";
  const manager = createTableManager({ maxSeats: 6 });
  const restored = manager.restoreTableFromPersisted(tableId, {
    tableMeta: {
      maxPlayers: 6,
      stakes: { sb: 1, bb: 2 },
      lifecycleKind: "CONTINUOUS_BOT",
      managedProfileKey: "CONTINUOUS_BOT_DEFAULT"
    },
    coreState: {
      version: 0,
      roomId: tableId,
      maxSeats: 6,
      members: [
        { userId: "bot_a", seat: 1 },
        { userId: "bot_b", seat: 2 }
      ],
      seats: { bot_a: 1, bot_b: 2 },
      publicStacks: { bot_a: 100, bot_b: 100 },
      seatDetailsByUserId: {
        bot_a: { isBot: true, botProfile: "NORMAL" },
        bot_b: { isBot: true, botProfile: "NORMAL" }
      },
      pokerState: {
        tableId,
        phase: "INIT",
        seats: [
          { userId: "bot_a", seatNo: 1, isBot: true },
          { userId: "bot_b", seatNo: 2, isBot: true }
        ],
        stacks: { bot_a: 100, bot_b: 100 }
      }
    }
  });
  assert.equal(restored.ok, true);
  assert.equal(manager.bootstrapHand(tableId, { nowMs: 1_000 }).changed, false);
  const started = manager.bootstrapHand(tableId, { nowMs: 1_000, allowManagedBotsOnly: true });
  assert.equal(started.ok, true);
  assert.equal(started.changed, true);
  assert.equal(manager.persistedPokerState(tableId).phase, "PREFLOP");
});

test("applyAction returns accepted action audit context without private cards", () => {
  const tableManager = createTableManager({ maxSeats: 4 });
  const tableId = "table_action_audit_context";
  const restored = tableManager.restoreTableFromPersisted(tableId, {
    coreState: {
      version: 7,
      roomId: tableId,
      maxSeats: 4,
      members: [
        { userId: "user_a", seat: 1 },
        { userId: "user_b", seat: 2 }
      ],
      seats: { user_a: 1, user_b: 2 },
      publicStacks: { user_a: 99, user_b: 98 },
      seatDetailsByUserId: {
        user_a: { isBot: false, botProfile: null, leaveAfterHand: false },
        user_b: { isBot: false, botProfile: null, leaveAfterHand: false }
      },
      pokerState: {
        roomId: tableId,
        handId: "hand_action_audit_context",
        phase: "PREFLOP",
        turnUserId: "user_a",
        dealerSeatNo: 1,
        seats: [
          { userId: "user_a", seatNo: 1, status: "ACTIVE" },
          { userId: "user_b", seatNo: 2, status: "ACTIVE" }
        ],
        handSeats: [
          { userId: "user_a", seatNo: 1, status: "ACTIVE" },
          { userId: "user_b", seatNo: 2, status: "ACTIVE" }
        ],
        stacks: { user_a: 99, user_b: 98 },
        currentBet: 2,
        lastRaiseSize: 1,
        potTotal: 3,
        toCallByUserId: { user_a: 1, user_b: 0 },
        betThisRoundByUserId: { user_a: 1, user_b: 2 },
        actedThisRoundByUserId: { user_a: false, user_b: false },
        lastBettingRoundActionByUserId: { user_a: null, user_b: null },
        foldedByUserId: { user_a: false, user_b: false },
        contributionsByUserId: { user_a: 1, user_b: 2 },
        community: [],
        deck: ["AS", "KS", "QS", "JS", "TS"],
        holeCardsByUserId: { user_a: ["AH", "AD"], user_b: ["2C", "2D"] }
      }
    }
  });
  assert.equal(restored.ok, true);

  const applied = tableManager.applyAction({
    tableId,
    handId: "hand_action_audit_context",
    userId: "user_a",
    requestId: "req-call-audit",
    action: "CALL",
    nowIso: "2026-07-01T00:00:00.000Z",
    nowMs: 1000
  });

  assert.equal(applied.accepted, true);
  assert.equal(applied.acceptedActionAudit.action, "CALL");
  assert.equal(applied.acceptedActionAudit.handId, "hand_action_audit_context");
  assert.equal(applied.acceptedActionAudit.actorUserId, "user_a");
  assert.equal(applied.acceptedActionAudit.requestId, "req-call-audit");
  assert.equal(applied.acceptedActionAudit.stateVersionBefore, 7);
  assert.equal(applied.acceptedActionAudit.stateVersionAfter, 8);
  assert.equal(applied.acceptedActionAudit.potTotalBefore, 3);
  assert.equal(applied.acceptedActionAudit.potTotalAfter, 4);
  assert.equal(applied.acceptedActionAudit.toCall, 1);
  assert.equal(applied.acceptedActionAudit.actorStackBefore, 99);
  assert.equal(applied.acceptedActionAudit.actorStackAfter, 98);
  const serialized = JSON.stringify(applied.acceptedActionAudit);
  assert.equal(serialized.includes("AH"), false);
  assert.equal(serialized.includes("AD"), false);
});

test("rolloverSettledHand delays next-hand bootstrap until explicitly invoked", (t) => {
  const tableManager = createTableManager({ maxSeats: 6 });
  const tableId = "table_settled_rollover";
  const wsA = fakeWs("ws-rollover-a");
  const wsB = fakeWs("ws-rollover-b");

  assert.equal(tableManager.join({ ws: wsA, userId: "user_a", tableId, requestId: "join-rollover-a", nowTs: 1 }).ok, true);
  assert.equal(tableManager.join({ ws: wsB, userId: "user_b", tableId, requestId: "join-rollover-b", nowTs: 2 }).ok, true);

  const restored = tableManager.restoreTableFromPersisted(tableId, {
    coreState: {
      version: 7,
      roomId: tableId,
      maxSeats: 6,
      members: [
        { userId: "user_a", seat: 1 },
        { userId: "user_b", seat: 2 }
      ],
      seats: { user_a: 1, user_b: 2 },
      publicStacks: { user_a: 102, user_b: 98 },
      seatDetailsByUserId: {
        user_a: { isBot: false, botProfile: null, leaveAfterHand: false },
        user_b: { isBot: false, botProfile: null, leaveAfterHand: false }
      },
      pokerState: {
        roomId: tableId,
        handId: "hand_settled_rollover",
        phase: "SETTLED",
        dealerSeatNo: 1,
        seats: [
          { userId: "user_a", seatNo: 1, status: "ACTIVE" },
          { userId: "user_b", seatNo: 2, status: "ACTIVE" }
        ],
        stacks: { user_a: 102, user_b: 98 },
        showdown: {
          handId: "hand_settled_rollover",
          winners: ["user_a"],
          potsAwarded: [{ amount: 4, winners: ["user_a"] }],
          potAwardedTotal: 4,
          reason: "computed"
        },
        handSettlement: {
          handId: "hand_settled_rollover",
          settledAt: "2026-04-11T10:00:00.000Z",
          payouts: { user_a: 4 }
        },
        holeCardsByUserId: { user_a: ["AS", "KD"], user_b: ["2C", "2D"] }
      }
    },
    presenceByUserId: new Map([
      ["user_a", { userId: "user_a", seat: 1, connected: true, lastSeenAt: 1, expiresAt: null }],
      ["user_b", { userId: "user_b", seat: 2, connected: true, lastSeenAt: 2, expiresAt: null }]
    ])
  });

  assert.equal(restored.ok, true);
  assert.equal(tableManager.persistedPokerState(tableId).phase, "SETTLED");

  const bootstrap = tableManager.bootstrapHand(tableId, { nowMs: 4_000 });
  assert.equal(bootstrap.ok, true);
  assert.equal(bootstrap.changed, false);
  assert.equal(bootstrap.bootstrap, "settlement_pending");
  assert.equal(bootstrap.stateVersion, 7);
  assert.equal(tableManager.persistedPokerState(tableId).phase, "SETTLED");

  const releaseHold = holdNewHands(t);
  assert.deepEqual(tableManager.rolloverSettledHand({ tableId, nowMs: 5_000 }), { ok: true, changed: false, reason: "new_hands_on_hold", stateVersion: 7 });
  assert.equal(tableManager.persistedPokerState(tableId).phase, "SETTLED");
  releaseHold();

  const rollover = tableManager.rolloverSettledHand({ tableId, nowMs: 5_000 });

  assert.equal(rollover.ok, true);
  assert.equal(rollover.changed, true);
  const nextState = tableManager.persistedPokerState(tableId);
  assert.equal(nextState.phase, "PREFLOP");
  assert.equal(nextState.dealerSeatNo, 2);
  assert.equal(nextState.turnStartedAt, 5_000);
  assert.equal(nextState.turnDeadlineAt > nextState.turnStartedAt, true);
});

test("managed continuous table rolls the same table into the next bots-only hand after the last human was finalized", () => {
  const tableManager = createTableManager({ maxSeats: 6 });
  const tableId = "table_managed_continuous_same_table";
  const restored = tableManager.restoreTableFromPersisted(tableId, {
    tableMeta: {
      maxPlayers: 6,
      stakes: { sb: 1, bb: 2 },
      lifecycleKind: "CONTINUOUS_BOT",
      managedProfileKey: "CONTINUOUS_BOT_DEFAULT"
    },
    coreState: {
      version: 14,
      roomId: tableId,
      maxSeats: 6,
      members: [
        { userId: "bot_a", seat: 2 },
        { userId: "bot_b", seat: 3 },
        { userId: "bot_c", seat: 4 }
      ],
      seats: { bot_a: 2, bot_b: 3, bot_c: 4 },
      publicStacks: { bot_a: 110, bot_b: 95, bot_c: 105 },
      seatDetailsByUserId: {
        bot_a: { isBot: true, botProfile: "NORMAL", leaveAfterHand: false },
        bot_b: { isBot: true, botProfile: "NORMAL", leaveAfterHand: false },
        bot_c: { isBot: true, botProfile: "NORMAL", leaveAfterHand: false }
      },
      pokerState: {
        tableId,
        roomId: tableId,
        handId: "hand_managed_after_human_cleanup",
        phase: "SETTLED",
        dealerSeatNo: 2,
        seats: [
          { userId: "bot_a", seatNo: 2, status: "ACTIVE", isBot: true },
          { userId: "bot_b", seatNo: 3, status: "ACTIVE", isBot: true },
          { userId: "bot_c", seatNo: 4, status: "ACTIVE", isBot: true }
        ],
        stacks: { bot_a: 110, bot_b: 95, bot_c: 105 },
        leftTableByUserId: { human_1: true },
        showdown: {
          handId: "hand_managed_after_human_cleanup",
          winners: ["bot_a"],
          potsAwarded: [{ amount: 12, winners: ["bot_a"], eligibleUserIds: ["bot_a", "bot_b", "bot_c"] }],
          potAwardedTotal: 12,
          reason: "computed"
        },
        handSettlement: {
          handId: "hand_managed_after_human_cleanup",
          settledAt: "2026-07-29T14:00:00.000Z",
          payouts: { bot_a: 12 }
        },
        holeCardsByUserId: {
          bot_a: ["AS", "KD"],
          bot_b: ["2C", "2D"],
          bot_c: ["3H", "3S"]
        }
      }
    }
  });

  assert.equal(restored.ok, true);

  const noNewFunding = tableManager.prepareSettledHandRollover({
    tableId, nowMs: 8_000, allowManagedBotsOnly: true, allowBotFunding: false,
    managedBotProfile: { minBotCount: 4, targetBotCount: 4, maxBotCount: 4 }
  });
  assert.equal(noNewFunding.changed, true);
  assert.deepEqual(noNewFunding.replacementFundings, []);
  assert.deepEqual(noNewFunding.managedBotTopUps, []);
  assert.equal(noNewFunding.nextCoreState.members.length, 3);
  assert.deepEqual(tableManager.persistedPokerState(tableId).handSettlement.payouts, { bot_a: 12 });

  const prepared = tableManager.prepareSettledHandRollover({
    tableId,
    nowMs: 8_000,
    allowManagedBotsOnly: true,
    managedBotProfile: {
      minBotCount: 2,
      targetBotCount: 3,
      maxBotCount: 3
    }
  });

  assert.equal(prepared.ok, true);
  assert.equal(prepared.changed, true);
  const committed = tableManager.commitSettledHandRollover({
    tableId,
    expectedVersion: prepared.expectedVersion,
    nextCoreState: prepared.nextCoreState,
    replacementFundings: prepared.replacementFundings,
    managedBotTopUps: prepared.managedBotTopUps,
    managedBotProfile: { minBotCount: 2, targetBotCount: 3, maxBotCount: 3 },
    humanStackUpdates: prepared.humanStackUpdates,
    persistenceReceipt: { ok: true, tableId, expectedVersion: prepared.expectedVersion, newVersion: prepared.stateVersion },
    economyMode: "none",
    nowMs: 8_000
  });

  assert.equal(committed.ok, true);
  assert.equal(committed.changed, true);
  assert.equal(committed.handId !== "hand_managed_after_human_cleanup", true);
  const nextState = tableManager.persistedPokerState(tableId);
  assert.equal(nextState.phase, "PREFLOP");
  assert.equal(nextState.roomId, tableId);
  assert.deepEqual(nextState.handSeats.map((seat) => seat.userId).sort(), ["bot_a", "bot_b", "bot_c"]);
  assert.equal(nextState.handSeats.length, 3);
  assert.equal(Object.hasOwn(nextState.stacks, "human_1"), false);
});

test("persistent bot replacement commits runtime only with matching funding receipt", () => {
  const tableManager = createTableManager({ maxSeats: 6, tableBootstrapLoader: async () => ({ ok: false }) });
  const tableId = "00000000-0000-4000-8000-000000000705";
  const humanUserId = "00000000-0000-4000-8000-0000000000a1";
  const oldBotUserId = "00000000-0000-4000-8000-0000000000b2";
  const restored = tableManager.restoreTableFromPersisted(tableId, {
    tableMeta: { isSinglePlayer: false },
    coreState: {
      version: 7,
      roomId: tableId,
      maxSeats: 6,
      members: [{ userId: humanUserId, seat: 1 }, { userId: oldBotUserId, seat: 2 }],
      seats: { [humanUserId]: 1, [oldBotUserId]: 2 },
      publicStacks: { [humanUserId]: 199, [oldBotUserId]: 1 },
      seatDetailsByUserId: {
        [humanUserId]: { isBot: false, botProfile: null, leaveAfterHand: false },
        [oldBotUserId]: { isBot: true, botProfile: "NORMAL", leaveAfterHand: false }
      },
      pokerState: {
        roomId: tableId,
        handId: "hand_replacement_receipt",
        phase: "SETTLED",
        dealerSeatNo: 1,
        seats: [{ userId: humanUserId, seatNo: 1, status: "ACTIVE" }, { userId: oldBotUserId, seatNo: 2, status: "ACTIVE" }],
        stacks: { [humanUserId]: 199, [oldBotUserId]: 1 },
        handSettlement: { handId: "hand_replacement_receipt", settledAt: "2026-07-14T00:00:00.000Z", payouts: {} }
      }
    },
    presenceByUserId: new Map([
      [humanUserId, { userId: humanUserId, seat: 1, connected: true, lastSeenAt: 1, expiresAt: null }],
      [oldBotUserId, { userId: oldBotUserId, seat: 2, connected: false, lastSeenAt: 1, expiresAt: null }]
    ])
  });
  assert.equal(restored.ok, true);
  assert.equal(tableManager.join({
    ws: fakeWs("ws-replacement-receipt"),
    userId: humanUserId,
    tableId,
    requestId: "join-replacement-receipt",
    nowTs: 1
  }).ok, true);

  tableManager.cachePokerAccess(tableId, humanUserId, {
    automaticClass: "NORMAL",
    override: "FORCE_RESTRICTED",
    effectiveClass: "RESTRICTED",
    revision: 2,
    loadedAtMs: 1,
    expiresAtMs: 30_001
  }, {
    slowThresholdCh: 100,
    slowHysteresisBps: 1000,
    slowRecoveryThresholdCh: 90,
    revision: 1,
    loadedAtMs: 1,
    expiresAtMs: 30_001
  }, 1);
  const restrictedAccess = tableManager.settledAccessStatus(tableId, { nowMs: 5_000 });
  assert.equal(restrictedAccess.known, true);
  assert.equal(restrictedAccess.effectiveRestricted, true);
  const restrictedPrepared = tableManager.prepareSettledHandRollover({
    tableId,
    nowMs: 5_000,
    allowBotFunding: restrictedAccess.known === true && restrictedAccess.effectiveRestricted !== true
  });
  assert.equal(restrictedPrepared.ok, true);
  assert.deepEqual(restrictedPrepared.replacementFundings ?? [], []);
  assert.deepEqual(restrictedPrepared.managedBotTopUps ?? [], []);

  tableManager.cachePokerAccess(tableId, humanUserId, {
    automaticClass: "NORMAL",
    override: "AUTO",
    effectiveClass: "NORMAL",
    revision: 3,
    loadedAtMs: 5_000,
    expiresAtMs: 35_000
  }, {
    slowThresholdCh: 1_000,
    slowHysteresisBps: 1000,
    slowRecoveryThresholdCh: 900,
    revision: 1,
    loadedAtMs: 5_000,
    expiresAtMs: 35_000
  }, 5_000);

  const unfunded = tableManager.prepareSettledHandRollover({ tableId, nowMs: 5_000, allowBotFunding: false });
  assert.equal(unfunded.ok, true);
  assert.equal(unfunded.changed, false);
  assert.equal(unfunded.reason, "not_enough_players");
  assert.equal(tableManager.persistedPokerState(tableId).phase, "SETTLED");
  assert.equal(tableManager.persistedPokerState(tableId).stacks[humanUserId], 199);

  const prepared = tableManager.prepareSettledHandRollover({ tableId, nowMs: 5_000 });
  assert.equal(prepared.ok, true);
  assert.equal(prepared.changed, true);
  assert.equal(prepared.replacementFundings[0].fundingDelta, 99);
  assert.equal(tableManager.persistedPokerState(tableId).phase, "SETTLED");

  const unconfirmed = tableManager.commitSettledHandRollover({ ...prepared, tableId, nowMs: 5_000 });
  assert.equal(unconfirmed.ok, false);
  assert.equal(unconfirmed.reason, "replacement_funding_unconfirmed");
  assert.equal(tableManager.persistedPokerState(tableId).phase, "SETTLED");

  const funding = prepared.replacementFundings[0];
  const committed = tableManager.commitSettledHandRollover({
    ...prepared,
    tableId,
    persistenceReceipt: {
      ok: true,
      tableId,
      expectedVersion: prepared.expectedVersion,
      newVersion: prepared.stateVersion,
      humanStackProjectionCommitted: true,
      projectedHumanStacks: prepared.humanStackUpdates.map(({ userId, seatNo, stack }) => ({ userId, seatNo, stack })),
      replacementFundingCommitted: true,
      fundedReplacements: [{
        seatNo: funding.seatNo,
        fundingDelta: funding.fundingDelta,
        idempotencyKey: `poker:bot-replacement-buyin:v1:${tableId}:${prepared.stateVersion}:${funding.seatNo}`,
        transactionId: "tx-replacement-1",
        payloadHash: "hash-replacement-1"
      }]
    },
    nowMs: 5_000
  });
  assert.equal(committed.ok, true);
  assert.equal(tableManager.persistedPokerState(tableId).phase, "PREFLOP");
  assert.equal(tableManager.commitSettledHandRollover({ ...prepared, tableId }).reason, "runtime_version_conflict");
});

test("authenticated resubscribe restores seated human presence so a fold settlement rolls into the next hand", () => {
  const tableManager = createTableManager({ maxSeats: 6 });
  const tableId = "table_resubscribe_after_fold";
  const humanUserId = "human_folded";
  const botUserId = "bot_after_fold";
  const restored = tableManager.restoreTableFromPersisted(tableId, {
    coreState: {
      version: 12,
      roomId: tableId,
      maxSeats: 6,
      appliedRequestIds: [],
      members: [
        { userId: humanUserId, seat: 1 },
        { userId: botUserId, seat: 2 }
      ],
      seats: { [humanUserId]: 1, [botUserId]: 2 },
      publicStacks: { [humanUserId]: 99, [botUserId]: 101 },
      seatDetailsByUserId: {
        [humanUserId]: { isBot: false, botProfile: null, leaveAfterHand: false },
        [botUserId]: { isBot: true, botProfile: "NORMAL", leaveAfterHand: false }
      },
      pokerState: {
        tableId,
        handId: "hand_folded_before_background_reconnect",
        phase: "SETTLED",
        dealerSeatNo: 1,
        seats: [
          { userId: humanUserId, seatNo: 1, status: "FOLDED" },
          { userId: botUserId, seatNo: 2, status: "ACTIVE", isBot: true }
        ],
        stacks: { [humanUserId]: 99, [botUserId]: 101 },
        foldedByUserId: { [humanUserId]: true, [botUserId]: false },
        showdown: {
          handId: "hand_folded_before_background_reconnect",
          winners: [botUserId],
          potsAwarded: [{ amount: 3, winners: [botUserId] }],
          potAwardedTotal: 3,
          reason: "all_folded"
        },
        handSettlement: {
          handId: "hand_folded_before_background_reconnect",
          settledAt: "2026-07-13T12:00:00.000Z",
          payouts: { [botUserId]: 3 }
        },
        holeCardsByUserId: { [humanUserId]: ["AS", "KD"], [botUserId]: ["2C", "2D"] }
      }
    },
    presenceByUserId: new Map([
      [humanUserId, { userId: humanUserId, seat: 1, connected: false, lastSeenAt: 1, expiresAt: 2 }]
    ])
  });
  assert.equal(restored.ok, true);

  const reconnectedWs = fakeWs("ws-resubscribe-after-fold");
  const subscribed = tableManager.subscribe({
    ws: reconnectedWs,
    tableId,
    userId: humanUserId,
    nowTs: 10_000
  });

  assert.equal(subscribed.ok, true);
  assert.equal(subscribed.reattached, true);
  assert.equal(tableManager.hasConnectedHumanPresence(tableId), true);
  assert.deepEqual(memberPairs(tableManager.tableState(tableId).members), [[humanUserId, 1]]);

  const rollover = tableManager.rolloverSettledHand({ tableId, nowMs: 10_001 });
  assert.equal(rollover.ok, true);
  assert.equal(rollover.changed, true);

  const nextState = tableManager.persistedPokerState(tableId);
  assert.equal(nextState.phase, "PREFLOP");
  assert.deepEqual(nextState.seats.map((seat) => seat.userId), [humanUserId, botUserId]);
  assert.equal(nextState.foldedByUserId[humanUserId], false);
  assert.equal(nextState.holeCardsByUserId[humanUserId].length, 2);
});

test("new-hands hold and drain are off when unset or absent and fail closed on an unreadable path", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ws-hold-"));
  fs.writeFileSync(path.join(dir, "file"), "");
  assert.equal(isNewHandsHoldActive({}), false);
  assert.equal(isNewHandsHoldActive({ WS_POKER_NEW_HANDS_HOLD_FILE: path.join(dir, "absent") }), false);
  assert.equal(isNewHandsHoldActive({ WS_POKER_NEW_HANDS_HOLD_FILE: path.join(dir, "file") }), true);
  assert.equal(isNewHandsHoldActive({ WS_POKER_NEW_HANDS_HOLD_FILE: path.join(dir, "file", "hold") }), true);
  assert.equal(isWsDrainActive({ WS_POKER_NEW_HANDS_HOLD_FILE: path.join(dir, "file") }), false);
  fs.writeFileSync(path.join(dir, "file"), "drain\n");
  assert.equal(isWsDrainActive({ WS_POKER_NEW_HANDS_HOLD_FILE: path.join(dir, "file") }), true);
  assert.equal(isWsDrainActive({ WS_POKER_NEW_HANDS_HOLD_FILE: path.join(dir, "absent") }), false);
  assert.equal(isWsDrainActive({ WS_POKER_NEW_HANDS_HOLD_FILE: path.join(dir, "file", "hold") }), true);
});

test("restart financial summary fails closed on missing, invalid or unbalanced money", () => {
  const row = (overrides) => ({ has_state: true, stacks: { a: 60, b: 40 }, pot: 0, pot_total: null, escrow_status: "active", escrow_balance: "100", ...overrides });
  const clean = { missingState: 0, missingEscrow: 0, invalidAmounts: 0, balanceMismatches: 0, unresolvedRequests: 0 };
  assert.deepEqual(summarizeRestartFinancials([row({}), row({ stacks: {}, escrow_status: null, escrow_balance: null })], 0), clean);
  assert.deepEqual(summarizeRestartFinancials([row({ has_state: false })], 0), { ...clean, missingState: 1 });
  assert.deepEqual(summarizeRestartFinancials([row({ escrow_status: null, escrow_balance: null })], 0), { ...clean, missingEscrow: 1 });
  assert.deepEqual(summarizeRestartFinancials([row({ escrow_status: "closed" })], 0), { ...clean, missingEscrow: 1 });
  for (const invalid of [{ stacks: { a: -1 } }, { stacks: { a: 1.5 } }, { stacks: null }, { pot: 4 }, { pot_total: "x" }, { escrow_balance: "-3" }]) {
    assert.deepEqual(summarizeRestartFinancials([row(invalid)], 0), { ...clean, invalidAmounts: 1 }, JSON.stringify(invalid));
  }
  assert.deepEqual(summarizeRestartFinancials([row({ escrow_balance: 101 })], 0), { ...clean, balanceMismatches: 1 });
  assert.deepEqual(summarizeRestartFinancials([], 2), { ...clean, unresolvedRequests: 2 });
  assert.deepEqual(summarizeRestartFinancials([], undefined), { ...clean, unresolvedRequests: null, invalidAmounts: 1 });
});

test("bootstrapHand excludes disconnected human ghost seats from the next hand", (t) => {
  const tableManager = createTableManager({ maxSeats: 6 });
  const tableId = "table_bootstrap_connected_human_only";
  const wsHuman = fakeWs("ws-bootstrap-human");

  assert.equal(tableManager.join({ ws: wsHuman, userId: "human_live", tableId, requestId: "join-bootstrap-human", nowTs: 1 }).ok, true);

  const restored = tableManager.restoreTableFromPersisted(tableId, {
    coreState: {
      version: 9,
      roomId: tableId,
      maxSeats: 6,
      appliedRequestIds: [],
      members: [
        { userId: "human_live", seat: 1 },
        { userId: "bot_2", seat: 2 },
        { userId: "ghost_human", seat: 4 }
      ],
      seats: { human_live: 1, bot_2: 2, ghost_human: 4 },
      publicStacks: { human_live: 120, bot_2: 100, ghost_human: 100 },
      seatDetailsByUserId: {
        human_live: { isBot: false, botProfile: null, leaveAfterHand: false },
        bot_2: { isBot: true, botProfile: "TRIVIAL", leaveAfterHand: false },
        ghost_human: { isBot: false, botProfile: null, leaveAfterHand: false }
      },
      pokerState: null
    },
    presenceByUserId: new Map([
      ["human_live", { userId: "human_live", seat: 1 }],
      ["bot_2", { userId: "bot_2", seat: 2 }],
      ["ghost_human", { userId: "ghost_human", seat: 4 }]
    ])
  });

  assert.equal(restored.ok, true);

  const releaseHold = holdNewHands(t);
  assert.deepEqual(tableManager.bootstrapHand(tableId, { nowMs: 1_000 }), { ok: true, changed: false, bootstrap: "new_hands_on_hold", stateVersion: 9, handId: null });
  assert.equal(tableManager.persistedPokerState(tableId), null);
  releaseHold();

  const bootstrapped = tableManager.bootstrapHand(tableId, { nowMs: 1_000 });

  assert.equal(bootstrapped.ok, true);
  assert.equal(bootstrapped.changed, true);

  const nextState = tableManager.persistedPokerState(tableId);
  assert.deepEqual(nextState.seats, [
    { userId: "human_live", seatNo: 1 },
    { userId: "bot_2", seatNo: 2 }
  ]);
  assert.equal(nextState.foldedByUserId.human_live, false);
  assert.equal(Object.prototype.hasOwnProperty.call(nextState.foldedByUserId, "ghost_human"), false);
});

test("rolloverSettledHand keeps reconnect-grace human with bots but still excludes disconnected human ghosts", () => {
  const tableManager = createTableManager({ maxSeats: 6, presenceTtlMs: 100 });
  const tableId = "table_rollover_connected_human_gate";
  const wsHuman = fakeWs("ws-rollover-human");

  assert.equal(tableManager.join({ ws: wsHuman, userId: "human_live", tableId, requestId: "join-rollover-human", nowTs: 1 }).ok, true);

  let restored = tableManager.restoreTableFromPersisted(tableId, {
    coreState: {
      version: 11,
      roomId: tableId,
      maxSeats: 6,
      appliedRequestIds: [],
      members: [
        { userId: "human_live", seat: 1 },
        { userId: "bot_2", seat: 2 },
        { userId: "ghost_human", seat: 4 }
      ],
      seats: { human_live: 1, bot_2: 2, ghost_human: 4 },
      publicStacks: { human_live: 118, bot_2: 102, ghost_human: 100 },
      seatDetailsByUserId: {
        human_live: { isBot: false, botProfile: null, leaveAfterHand: false },
        bot_2: { isBot: true, botProfile: "TRIVIAL", leaveAfterHand: false },
        ghost_human: { isBot: false, botProfile: null, leaveAfterHand: false }
      },
      pokerState: {
        tableId,
        handId: "hand_rollover_gate",
        phase: "SETTLED",
        dealerSeatNo: 1,
        seats: [
          { userId: "human_live", seatNo: 1, status: "ACTIVE" },
          { userId: "bot_2", seatNo: 2, status: "ACTIVE", isBot: true },
          { userId: "ghost_human", seatNo: 4, status: "ACTIVE" }
        ],
        stacks: { human_live: 118, bot_2: 102, ghost_human: 100 }
      }
    },
    presenceByUserId: new Map([
      ["human_live", { userId: "human_live", seat: 1 }],
      ["bot_2", { userId: "bot_2", seat: 2 }],
      ["ghost_human", { userId: "ghost_human", seat: 4 }]
    ])
  });

  assert.equal(restored.ok, true);

  let rollover = tableManager.rolloverSettledHand({ tableId, nowMs: 5_000 });

  assert.equal(rollover.ok, true);
  assert.equal(rollover.changed, true);
  let nextState = tableManager.persistedPokerState(tableId);
  assert.deepEqual(nextState.seats, [
    { userId: "human_live", seatNo: 1 },
    { userId: "bot_2", seatNo: 2 }
  ]);
  assert.equal(nextState.foldedByUserId.human_live, false);
  assert.equal(Object.prototype.hasOwnProperty.call(nextState.foldedByUserId, "ghost_human"), false);

  tableManager.cleanupConnection({ ws: wsHuman, userId: "human_live", nowTs: 6_000, activeSockets: [] });
  restored = tableManager.restoreTableFromPersisted(tableId, {
    coreState: {
      version: 12,
      roomId: tableId,
      maxSeats: 6,
      appliedRequestIds: [],
      members: [
        { userId: "human_live", seat: 1 },
        { userId: "bot_2", seat: 2 },
        { userId: "ghost_human", seat: 4 }
      ],
      seats: { human_live: 1, bot_2: 2, ghost_human: 4 },
      publicStacks: { human_live: 116, bot_2: 104, ghost_human: 100 },
      seatDetailsByUserId: {
        human_live: { isBot: false, botProfile: null, leaveAfterHand: false },
        bot_2: { isBot: true, botProfile: "TRIVIAL", leaveAfterHand: false },
        ghost_human: { isBot: false, botProfile: null, leaveAfterHand: false }
      },
      pokerState: {
        tableId,
        handId: "hand_rollover_gate_2",
        phase: "SETTLED",
        dealerSeatNo: 2,
        seats: [
          { userId: "human_live", seatNo: 1, status: "ACTIVE" },
          { userId: "bot_2", seatNo: 2, status: "ACTIVE", isBot: true },
          { userId: "ghost_human", seatNo: 4, status: "ACTIVE" }
        ],
        stacks: { human_live: 116, bot_2: 104, ghost_human: 100 }
      }
    },
    presenceByUserId: new Map([
      ["human_live", { userId: "human_live", seat: 1 }],
      ["bot_2", { userId: "bot_2", seat: 2 }],
      ["ghost_human", { userId: "ghost_human", seat: 4 }]
    ])
  });

  assert.equal(restored.ok, true);

  rollover = tableManager.rolloverSettledHand({ tableId, nowMs: 6_050 });

  assert.equal(rollover.ok, true);
  assert.equal(rollover.changed, true);
  nextState = tableManager.persistedPokerState(tableId);
  assert.equal(nextState.phase, "PREFLOP");
  assert.deepEqual(nextState.seats, [
    { userId: "human_live", seatNo: 1 },
    { userId: "bot_2", seatNo: 2 }
  ]);
  assert.equal(Object.prototype.hasOwnProperty.call(nextState.foldedByUserId, "ghost_human"), false);
});

test("rolloverSettledHand excludes runtime-disconnected humans from pure-human next hands", () => {
  const tableManager = createTableManager({ maxSeats: 4, presenceTtlMs: 10_000 });
  const tableId = "table_rollover_pure_human_disconnect_gate";
  const wsA = fakeWs("ws-rollover-pure-human-a");
  const wsB = fakeWs("ws-rollover-pure-human-b");

  assert.equal(tableManager.join({ ws: wsA, userId: "human_a", tableId, requestId: "join-pure-human-a", nowTs: 1 }).ok, true);
  assert.equal(tableManager.join({ ws: wsB, userId: "human_b", tableId, requestId: "join-pure-human-b", nowTs: 2 }).ok, true);

  const restored = tableManager.restoreTableFromPersisted(tableId, {
    coreState: {
      version: 15,
      roomId: tableId,
      maxSeats: 4,
      appliedRequestIds: [],
      members: [
        { userId: "human_a", seat: 1 },
        { userId: "human_b", seat: 2 }
      ],
      seats: { human_a: 1, human_b: 2 },
      publicStacks: { human_a: 118, human_b: 102 },
      seatDetailsByUserId: {
        human_a: { isBot: false, botProfile: null, leaveAfterHand: false },
        human_b: { isBot: false, botProfile: null, leaveAfterHand: false }
      },
      pokerState: {
        tableId,
        handId: "hand_rollover_pure_human_gate",
        phase: "SETTLED",
        dealerSeatNo: 1,
        seats: [
          { userId: "human_a", seatNo: 1, status: "ACTIVE" },
          { userId: "human_b", seatNo: 2, status: "ACTIVE" }
        ],
        stacks: { human_a: 118, human_b: 102 }
      }
    },
    presenceByUserId: new Map([
      ["human_a", { userId: "human_a", seat: 1 }],
      ["human_b", { userId: "human_b", seat: 2 }]
    ])
  });

  assert.equal(restored.ok, true);

  tableManager.cleanupConnection({ ws: wsA, userId: "human_a", nowTs: 3_000, activeSockets: [] });
  const rollover = tableManager.rolloverSettledHand({ tableId, nowMs: 3_050 });

  assert.equal(rollover.ok, true);
  assert.equal(rollover.changed, false);
  assert.equal(rollover.reason, "not_enough_players");
  const nextState = tableManager.persistedPokerState(tableId);
  assert.equal(nextState.phase, "SETTLED");
});

test("bootstrapHand keeps cold-restored human placeholders eligible when expiresAt is null", () => {
  const tableManager = createTableManager({ maxSeats: 4, presenceTtlMs: 10_000 });
  const tableId = "table_bootstrap_cold_restore_placeholder";
  const wsA = fakeWs("ws-bootstrap-cold-restore-a");

  const restored = tableManager.restoreTableFromPersisted(tableId, {
    coreState: {
      version: 12,
      roomId: tableId,
      maxSeats: 4,
      appliedRequestIds: [],
      members: [
        { userId: "human_a", seat: 1 },
        { userId: "human_b", seat: 2 }
      ],
      seats: { human_a: 1, human_b: 2 },
      publicStacks: { human_a: 100, human_b: 100 },
      seatDetailsByUserId: {
        human_a: { isBot: false, botProfile: null, leaveAfterHand: false },
        human_b: { isBot: false, botProfile: null, leaveAfterHand: false }
      },
      pokerState: null
    },
    presenceByUserId: new Map([
      ["human_a", { userId: "human_a", seat: 1, connected: false, lastSeenAt: null, expiresAt: null }],
      ["human_b", { userId: "human_b", seat: 2, connected: false, lastSeenAt: null, expiresAt: null }]
    ])
  });

  assert.equal(restored.ok, true);
  assert.equal(tableManager.join({ ws: wsA, userId: "human_a", tableId, requestId: "join-cold-restore-a", nowTs: 100 }).ok, true);

  const bootstrapped = tableManager.bootstrapHand(tableId, { nowMs: 150 });

  assert.equal(bootstrapped.ok, true);
  assert.equal(bootstrapped.changed, true);
  assert.equal(tableManager.persistedPokerState(tableId).phase, "PREFLOP");
  assert.deepEqual(memberPairs(tableManager.tableSnapshot(tableId, "human_a").members), [["human_a", 1], ["human_b", 2]]);
});

test("persistedPokerState keeps runtime private cards available for autoplay", () => {
  const tableManager = createTableManager({ maxSeats: 6 });
  const tableId = "table_persisted_public_state";

  const restored = tableManager.restoreTableFromPersisted(tableId, {
    coreState: {
      version: 7,
      roomId: tableId,
      maxSeats: 6,
      members: [
        { userId: "user_a", seat: 1 },
        { userId: "user_b", seat: 2 }
      ],
      seats: { user_a: 1, user_b: 2 },
      publicStacks: { user_a: 102, user_b: 98 },
      seatDetailsByUserId: {
        user_a: { isBot: false, botProfile: null, leaveAfterHand: false },
        user_b: { isBot: false, botProfile: null, leaveAfterHand: false }
      },
      pokerState: {
        tableId,
        handId: "hand_public_state",
        handSeed: "seed_public_state",
        phase: "TURN",
        dealerSeatNo: 1,
        communityDealt: 4,
        community: ["AS", "KS", "QS", "JD"],
        seats: [
          { userId: "user_a", seatNo: 1, status: "ACTIVE" },
          { userId: "user_b", seatNo: 2, status: "ACTIVE" }
        ],
        stacks: { user_a: 102, user_b: 98 },
        holeCardsByUserId: { user_a: ["AH", "AD"], user_b: ["2C", "2D"] },
        deck: ["TC"]
      }
    },
    presenceByUserId: new Map()
  });

  assert.equal(restored.ok, true);
  const persistedState = tableManager.persistedPokerState(tableId);
  assert.equal(persistedState.handSeed, "seed_public_state");
  assert.deepEqual(persistedState.holeCardsByUserId, { user_a: ["AH", "AD"], user_b: ["2C", "2D"] });
  assert.deepEqual(persistedState.deck, ["TC"]);
});

test("evictTable removes restored runtime table state", () => {
  const evictedTableIds = [];
  const tableManager = createTableManager({
    maxSeats: 6,
    onTableEvicted: (tableId) => evictedTableIds.push(tableId)
  });
  const tableId = "table_evict_runtime";

  const restored = tableManager.restoreTableFromPersisted(tableId, {
    tableId,
    tableStatus: "CLOSED",
    coreState: {
      version: 3,
      roomId: tableId,
      maxSeats: 6,
      members: [{ userId: "bot_a", seat: 1 }],
      seats: { bot_a: 1 },
      publicStacks: { bot_a: 50 },
      seatDetailsByUserId: {
        bot_a: { isBot: true, botProfile: "TRIVIAL", leaveAfterHand: false }
      },
      pokerState: {
        tableId,
        phase: "HAND_DONE",
        seats: [{ userId: "bot_a", seatNo: 1, isBot: true }],
        stacks: { bot_a: 50 }
      }
    },
    presenceByUserId: new Map()
  });

  assert.equal(restored.ok, true);
  assert.equal(tableManager.listTableIds().includes(tableId), true);
  assert.equal(tableManager.evictTable(tableId).existed, true);
  assert.equal(tableManager.listTableIds().includes(tableId), false);
  assert.deepEqual(tableManager.tableState(tableId), { tableId, members: [] });
  assert.deepEqual(evictedTableIds, [tableId]);
});

test("normal empty-table removal uses the eviction lifecycle callback", () => {
  const evictedTableIds = [];
  const tableManager = createTableManager({
    maxSeats: 2,
    presenceTtlMs: 0,
    onTableEvicted: (tableId) => evictedTableIds.push(tableId)
  });
  const tableId = "table_normal_eviction";
  const ws = fakeWs("ws-normal-eviction");

  assert.equal(tableManager.join({ ws, userId: "user_1", tableId, requestId: "join-1", nowTs: 100 }).ok, true);
  assert.equal(tableManager.leave({ ws, userId: "user_1", tableId, requestId: "leave-1" }).ok, true);
  assert.equal(tableManager.listTableIds().includes(tableId), false);
  assert.deepEqual(evictedTableIds, [tableId]);
});

test("table manager exposes connected members as sorted {userId, seat} and reuses freed seats", () => {
  const tableManager = createTableManager({ maxSeats: 3, presenceTtlMs: 0 });
  const ws1 = fakeWs("ws-1");
  const ws2 = fakeWs("ws-2");
  const ws3 = fakeWs("ws-3");

  const join1 = tableManager.join({ ws: ws1, userId: "user_1", tableId: "table_A", requestId: "join-1", nowTs: 100 });
  const join2 = tableManager.join({ ws: ws2, userId: "user_2", tableId: "table_A", requestId: "join-2", nowTs: 100 });
  assert.equal(join1.ok, true);
  assert.equal(join2.ok, true);

  const leave2 = tableManager.leave({ ws: ws2, userId: "user_2", tableId: "table_A", requestId: "leave-2" });
  assert.equal(leave2.ok, true);

  const join3 = tableManager.join({ ws: ws3, userId: "user_3", tableId: "table_A", requestId: "join-3", nowTs: 100 });
  assert.equal(join3.ok, true);

  const snapshot = tableManager.tableState("table_A");
  assert.deepEqual(memberPairs(snapshot.members), [
    ["user_1", 1],
    ["user_3", 2]
  ]);

  const join2Again = tableManager.join({ ws: ws2, userId: "user_2", tableId: "table_A", requestId: "join-2-again", nowTs: 100 });
  assert.equal(join2Again.ok, true);
  assert.deepEqual(memberPairs(tableManager.tableState("table_A").members), [
    ["user_1", 1],
    ["user_3", 2],
    ["user_2", 3]
  ]);
});

test("table manager authoritative join bumps version only for material membership/public stack changes", () => {
  const tableManager = createTableManager({ maxSeats: 6 });
  const ws = fakeWs("ws-authoritative-version");
  const tableId = "table_authoritative_version";

  assert.equal(tableManager.tableSnapshot(tableId, "user_authoritative").stateVersion, 0);

  const firstJoin = tableManager.join({
    ws,
    userId: "user_authoritative",
    tableId,
    requestId: "join-authoritative-1",
    nowTs: 100,
    authoritativeSeatNo: 4,
    buyIn: 175
  });

  assert.equal(firstJoin.ok, true);
  assert.equal(firstJoin.changed, true);
  assert.equal(tableManager.tableSnapshot(tableId, "user_authoritative").stateVersion, 1);
  assert.deepEqual(tableManager.tableSnapshot(tableId, "user_authoritative").stacks, { user_authoritative: 175 });

  const replayJoin = tableManager.join({
    ws,
    userId: "user_authoritative",
    tableId,
    requestId: "join-authoritative-2",
    nowTs: 101,
    authoritativeSeatNo: 4,
    buyIn: 175
  });

  assert.equal(replayJoin.ok, true);
  assert.equal(replayJoin.changed, false);
  assert.equal(tableManager.tableSnapshot(tableId, "user_authoritative").stateVersion, 1);

  const stackRefresh = tableManager.join({
    ws,
    userId: "user_authoritative",
    tableId,
    requestId: "join-authoritative-3",
    nowTs: 102,
    authoritativeSeatNo: 4,
    buyIn: 220
  });

  assert.equal(stackRefresh.ok, true);
  assert.equal(stackRefresh.changed, true);
  assert.equal(tableManager.tableSnapshot(tableId, "user_authoritative").stateVersion, 2);
  assert.deepEqual(tableManager.tableSnapshot(tableId, "user_authoritative").stacks, { user_authoritative: 220 });
});

test("table manager authoritative attach uses provided authoritativeSeatNo without local recompute", () => {
  const tableManager = createTableManager({ maxSeats: 6 });
  const ws = fakeWs("ws-authoritative-attach");

  const joined = tableManager.join({
    ws,
    userId: "user_authoritative",
    tableId: "table_authoritative_attach",
    requestId: "join-authoritative",
    nowTs: 100,
    authoritativeSeatNo: 4
  });

  assert.equal(joined.ok, true);
  assert.deepEqual(memberPairs(joined.tableState.members), [["user_authoritative", 4]]);
  assert.deepEqual(memberPairs(tableManager.tableState("table_authoritative_attach").members), [["user_authoritative", 4]]);
});

test("table manager authoritative attach normalizes existing in-memory seat to authoritative seat", () => {
  const tableManager = createTableManager({ maxSeats: 6 });
  const ws = fakeWs("ws-authoritative-normalize");

  const initial = tableManager.join({ ws, userId: "user_norm", tableId: "table_authoritative_normalize", requestId: "join-local", nowTs: 1 });
  assert.equal(initial.ok, true);
  assert.deepEqual(memberPairs(tableManager.tableState("table_authoritative_normalize").members), [["user_norm", 1]]);

  const normalized = tableManager.join({
    ws,
    userId: "user_norm",
    tableId: "table_authoritative_normalize",
    requestId: "join-authoritative-norm",
    nowTs: 2,
    authoritativeSeatNo: 2
  });

  assert.equal(normalized.ok, true);
  assert.equal(normalized.changed, true);
  assert.deepEqual(memberPairs(normalized.tableState.members), [["user_norm", 2]]);
  assert.deepEqual(memberPairs(tableManager.tableState("table_authoritative_normalize").members), [["user_norm", 2]]);
});



















test("table presence helpers distinguish seated humans from connected observers", () => {
  const tableManager = createTableManager({ maxSeats: 4 });
  const tableId = "table_presence_helpers";
  const wsSeat = fakeWs("ws-presence-seat");
  const wsObserver = fakeWs("ws-presence-observer");

  tableManager.join({ ws: wsSeat, userId: "human_user", tableId, requestId: "join-presence-seat", nowTs: 1 });
  tableManager.subscribe({ ws: wsObserver, tableId });

  assert.equal(tableManager.hasActiveHumanMember(tableId), true);
  assert.equal(tableManager.hasConnectedHumanPresence(tableId), true);

  const left = tableManager.leave({ ws: wsSeat, userId: "human_user", tableId, requestId: "leave-presence-seat" });
  assert.equal(left.ok, true);
  assert.equal(tableManager.hasActiveHumanMember(tableId), false);
  assert.equal(tableManager.hasConnectedHumanPresence(tableId), true);

  const observerLeft = tableManager.leave({ ws: wsObserver, userId: "observer_user", tableId, requestId: "leave-presence-observer" });
  assert.equal(observerLeft.ok, true);
  assert.equal(tableManager.hasConnectedHumanPresence(tableId), false);
});

test("table presence helpers ignore session-invalidated stale sockets", () => {
  const tableManager = createTableManager({ maxSeats: 4 });
  const tableId = "table_presence_invalidated";
  const wsObserver = fakeWs("ws-presence-invalidated");

  tableManager.subscribe({ ws: wsObserver, tableId });
  assert.equal(tableManager.hasConnectedHumanPresence(tableId), true);

  wsObserver.__connState = { sessionInvalidated: true };
  assert.equal(tableManager.hasConnectedHumanPresence(tableId), false);
});

test("observer disconnect from settled table emits update so rollover can re-evaluate presence", () => {
  const tableManager = createTableManager({ maxSeats: 4 });
  const tableId = "table_settled_observer_disconnect";
  const wsObserver = fakeWs("ws-settled-observer");

  tableManager.subscribe({ ws: wsObserver, tableId });
  tableManager.restoreTableFromPersisted(tableId, {
    tableStatus: "OPEN",
    coreState: {
      version: 5,
      roomId: tableId,
      maxSeats: 4,
      appliedRequestIds: [],
      members: [{ userId: "bot_1", seat: 1 }],
      seats: { bot_1: 1 },
      publicStacks: { bot_1: 100 },
      seatDetailsByUserId: {
        bot_1: { isBot: true, botProfile: null, leaveAfterHand: false }
      },
      pokerState: {
        tableId,
        phase: "SETTLED",
        seats: [{ userId: "bot_1", seatNo: 1, isBot: true }],
        stacks: { bot_1: 100 },
        handSettlement: { settledAt: "2026-04-14T10:00:00.000Z" }
      }
    },
    presenceByUserId: new Map()
  });

  const updates = tableManager.cleanupConnection({ ws: wsObserver, userId: "observer_user", nowTs: 10, activeSockets: [] });
  assert.equal(updates.length, 1);
  assert.equal(updates[0].tableId, tableId);
  assert.equal(tableManager.hasConnectedHumanPresence(tableId), false);
});





test("observeOnlyJoin rejects second different table on same socket and keeps original subscription", async () => {
  const tableManager = createTableManager({ maxSeats: 4, observeOnlyJoin: true });
  const ws = fakeWs("ws-observer-one-table");

  const joinA = tableManager.join({ ws, userId: "observer_user", tableId: "table_A", requestId: "join-a", nowTs: 10 });
  assert.equal(joinA.ok, true);

  const joinB = tableManager.join({ ws, userId: "observer_user", tableId: "table_B", requestId: "join-b", nowTs: 11 });
  assert.equal(joinB.ok, false);
  assert.equal(joinB.code, "one_table_per_connection");

  const resyncB = tableManager.resync({ ws, userId: "observer_user", tableId: "table_B", nowTs: 12 });
  assert.equal(resyncB.ok, false);
  assert.equal(resyncB.code, "one_table_per_connection");

  const rejoinA = tableManager.join({ ws, userId: "observer_user", tableId: "table_A", requestId: "join-a-2", nowTs: 13 });
  assert.equal(rejoinA.ok, true);
  assert.deepEqual(memberPairs(rejoinA.tableState.members), []);

  const leaveA = tableManager.leave({ ws, userId: "observer_user", tableId: "table_A", requestId: "leave-a" });
  assert.equal(leaveA.ok, true);
  assert.deepEqual(memberPairs(tableManager.tableState("table_B").members), []);
});


test("observeOnlyJoin seated leave remains authoritative and idempotent", async () => {
  const tableId = "table_seated_leave_authoritative";
  const tableManager = createTableManager({
    observeOnlyJoin: true,
    tableBootstrapLoader: async ({ tableId: loadedTableId }) => ({
      ok: true,
      table: {
        tableId: loadedTableId,
        coreState: {
          version: 3,
          roomId: loadedTableId,
          maxSeats: 4,
          appliedRequestIds: [],
          members: [{ userId: "seat_user", seat: 2 }],
          seats: { seat_user: 2 },
          pokerState: null
        },
        presenceByUserId: new Map([["seat_user", { userId: "seat_user", seat: 2, connected: true, lastSeenAt: 1, expiresAt: null }]]),
        subscribers: new Set(),
        actionResultsByRequestId: new Map()
      }
    })
  });

  const ws = fakeWs("ws-seat-authoritative-leave");
  await tableManager.ensureTableLoaded(tableId);

  const joined = tableManager.join({ ws, userId: "seat_user", tableId, requestId: "join-seat", nowTs: 10 });
  assert.equal(joined.ok, true);
  assert.deepEqual(memberPairs(joined.tableState.members), [["seat_user", 2]]);

  const left = tableManager.leave({ ws, userId: "seat_user", tableId, requestId: "leave-seat" });
  assert.equal(left.ok, true);
  assert.equal(left.effects.some((effect) => effect.type === "member_left"), true);
  assert.deepEqual(memberPairs(tableManager.tableState(tableId).members), []);

  const resynced = tableManager.resync({ ws, userId: "seat_user", tableId, nowTs: 11 });
  assert.equal(resynced.ok, true);
  assert.deepEqual(memberPairs(resynced.tableState.members), []);

  const leftAgain = tableManager.leave({ ws, userId: "seat_user", tableId, requestId: "leave-seat-again" });
  assert.equal(leftAgain.ok, true);
  assert.equal(leftAgain.changed, false);
  assert.deepEqual(memberPairs(tableManager.tableState(tableId).members), []);
});
test("observeOnlyJoin keeps non-member join transport-only and idempotent", async () => {
  const tableId = "table_observe_only";
  const tableManager = createTableManager({
    maxSeats: 4,
    observeOnlyJoin: true,
    tableBootstrapLoader: async ({ tableId: loadedTableId }) => ({
      ok: true,
      table: {
        tableId: loadedTableId,
        coreState: {
          version: 1,
          roomId: loadedTableId,
          maxSeats: 4,
          appliedRequestIds: [],
          members: [{ userId: "seat_user", seat: 1 }],
          seats: { seat_user: 1 },
          pokerState: null
        },
        presenceByUserId: new Map([["seat_user", { userId: "seat_user", seat: 1, connected: true, lastSeenAt: 1, expiresAt: null }]]),
        subscribers: new Set(),
        actionResultsByRequestId: new Map()
      }
    })
  });
  const wsObserver = fakeWs("ws-observer");

  const ensured = await tableManager.ensureTableLoaded(tableId);
  assert.equal(ensured.ok, true);

  const firstObserve = tableManager.join({ ws: wsObserver, userId: "observer_user", tableId, requestId: "observe-1", nowTs: 20 });
  assert.equal(firstObserve.ok, true);
  assert.equal(firstObserve.changed, false);
  assert.deepEqual(memberPairs(firstObserve.tableState.members), [["seat_user", 1]]);

  const secondObserve = tableManager.join({ ws: wsObserver, userId: "observer_user", tableId, requestId: "observe-2", nowTs: 21 });
  assert.equal(secondObserve.ok, true);
  assert.equal(secondObserve.changed, false);
  assert.deepEqual(memberPairs(secondObserve.tableState.members), [["seat_user", 1]]);
});

test("table manager does not expose __debugCore by default even when nodeEnv is test", () => {
  const tableManager = createTableManager({ maxSeats: 3, presenceTtlMs: 5, nodeEnv: "test" });
  assert.equal(tableManager.__debugCore, undefined);
});

test("table manager does not expose __debugCore when nodeEnv is production even if enableDebugCore is true", () => {
  const tableManager = createTableManager({ maxSeats: 3, presenceTtlMs: 5, enableDebugCore: true, nodeEnv: "production" });
  assert.equal(tableManager.__debugCore, undefined);
});

test("__debugCore is exposed only when enableDebugCore is true and nodeEnv is non-production", () => {
  const tableManager = createTableManager({ maxSeats: 3, presenceTtlMs: 5, enableDebugCore: true, nodeEnv: "test" });
  assert.equal(typeof tableManager.__debugCore, "function");

  const ws = fakeWs("ws-debug-core");
  const joined = tableManager.join({ ws, userId: "user_debug", tableId: "table_debug", requestId: "join-debug", nowTs: 50 });
  assert.equal(joined.ok, true);
  assert.deepEqual(tableManager.__debugCore("table_debug"), {
    version: 1,
    appliedRequestIdsLength: 1,
    actionResultsCacheSize: 0
  });
});

test("repeated maintenance with identical nowTs does not bump core version or appliedRequestIds", () => {
  const tableManager = createTableManager({ maxSeats: 3, presenceTtlMs: 5, enableDebugCore: true, nodeEnv: "test" });
  const wsMember = fakeWs("ws-member");
  const wsObserver = fakeWs("ws-observer");

  assert.equal(typeof tableManager.__debugCore, "function");

  const joined = tableManager.join({ ws: wsMember, userId: "user_1", tableId: "table_B", requestId: "join-1", nowTs: 10 });
  assert.equal(joined.ok, true);

  const subscribed = tableManager.subscribe({ ws: wsObserver, tableId: "table_B" });
  assert.equal(subscribed.ok, true);

  const disconnected = tableManager.cleanupConnection({ ws: wsMember, userId: "user_1", nowTs: 20, activeSockets: [] });
  assert.equal(disconnected.length, 1);

  const firstSweep = tableManager.sweepExpiredPresence({ nowTs: 25 });
  assert.equal(firstSweep.length, 0);
  const afterFirstSweep = tableManager.__debugCore("table_B");
  assert.ok(afterFirstSweep);

  const secondSweep = tableManager.sweepExpiredPresence({ nowTs: 25 });
  assert.deepEqual(secondSweep, []);
  const afterSecondSweep = tableManager.__debugCore("table_B");

  assert.deepEqual(afterFirstSweep, afterSecondSweep);
  assert.deepEqual(tableManager.tableState("table_B").members, []);
});

test("maintenance requestIds are collision-safe under identical nowTs", () => {
  const tableManager = createTableManager({ maxSeats: 3, presenceTtlMs: 5 });
  const wsCycle1 = fakeWs("ws-cycle-1");
  const wsCycle2 = fakeWs("ws-cycle-2");

  const firstJoin = tableManager.join({ ws: wsCycle1, userId: "user_1", tableId: "table_C", requestId: "join-1", nowTs: 100 });
  assert.equal(firstJoin.ok, true);

  const firstDisconnect = tableManager.cleanupConnection({ ws: wsCycle1, userId: "user_1", nowTs: 100, activeSockets: [] });
  assert.equal(firstDisconnect.length, 1);

  const firstSweep = tableManager.sweepExpiredPresence({ nowTs: 105 });
  assert.equal(firstSweep.length, 0);
  assert.deepEqual(tableManager.tableState("table_C").members, []);

  const secondJoin = tableManager.join({ ws: wsCycle2, userId: "user_1", tableId: "table_C", requestId: "join-2", nowTs: 100 });
  assert.equal(secondJoin.ok, true);

  const secondDisconnect = tableManager.cleanupConnection({ ws: wsCycle2, userId: "user_1", nowTs: 100, activeSockets: [] });
  assert.equal(secondDisconnect.length, 1);

  const secondSweep = tableManager.sweepExpiredPresence({ nowTs: 105 });
  assert.equal(secondSweep.length, 0);
  assert.deepEqual(tableManager.tableState("table_C").members, []);

  const thirdSweep = tableManager.sweepExpiredPresence({ nowTs: 105 });
  assert.deepEqual(thirdSweep, []);
  assert.deepEqual(tableManager.tableState("table_C").members, []);
});



test("sweepExpiredPresence only prunes local presence and never emits authoritative leave updates", () => {
  const tableManager = createTableManager({ maxSeats: 3, presenceTtlMs: 5 });
  const ws = fakeWs("ws-local-prune");
  const joined = tableManager.join({ ws, userId: "user_local", tableId: "table_local", requestId: "join-local", nowTs: 10 });
  assert.equal(joined.ok, true);
  const cleanupUpdates = tableManager.cleanupConnection({ ws, userId: "user_local", nowTs: 20, activeSockets: [] });
  assert.equal(cleanupUpdates.length, 1, "disconnect scheduling remains server-owned");

  const sweepUpdates = tableManager.sweepExpiredPresence({ nowTs: 30 });
  assert.deepEqual(sweepUpdates, [], "sweepExpiredPresence should not perform authoritative leave updates");
  assert.deepEqual(tableManager.tableState("table_local").members, [], "local presence should still be pruned");
});
test("join on full table is side-effect free and repeatable", () => {
  const tableManager = createTableManager({ maxSeats: 2, presenceTtlMs: 5, enableDebugCore: true, nodeEnv: "test" });
  const ws1 = fakeWs("ws-1");
  const ws2 = fakeWs("ws-2");
  const ws3 = fakeWs("ws-3");
  const tableId = "table_full";

  assert.equal(tableManager.join({ ws: ws1, userId: "user_1", tableId, requestId: "join-1", nowTs: 100 }).ok, true);
  assert.equal(tableManager.join({ ws: ws2, userId: "user_2", tableId, requestId: "join-2", nowTs: 100 }).ok, true);

  const beforeReject = tableManager.__debugCore(tableId);
  assert.ok(beforeReject);

  const join3 = tableManager.join({ ws: ws3, userId: "user_3", tableId, requestId: "join-3", nowTs: 100 });
  assert.equal(join3.ok, false);
  assert.equal(join3.code, "bounds_exceeded");

  const afterReject = tableManager.__debugCore(tableId);
  assert.equal(afterReject?.version, beforeReject?.version);
  assert.equal(afterReject?.appliedRequestIdsLength, beforeReject?.appliedRequestIdsLength);
  assert.deepEqual(memberPairs(tableManager.tableState(tableId).members), [
    ["user_1", 1],
    ["user_2", 2]
  ]);

  const join3Again = tableManager.join({ ws: ws3, userId: "user_3", tableId, requestId: "join-3", nowTs: 100 });
  assert.equal(join3Again.ok, false);
  assert.equal(join3Again.code, "bounds_exceeded");
  const afterSameRequestReject = tableManager.__debugCore(tableId);
  assert.equal(afterSameRequestReject?.version, beforeReject?.version);
  assert.equal(afterSameRequestReject?.appliedRequestIdsLength, beforeReject?.appliedRequestIdsLength);
  assert.deepEqual(memberPairs(tableManager.tableState(tableId).members), [
    ["user_1", 1],
    ["user_2", 2]
  ]);

  const join3DifferentRequestId = tableManager.join({ ws: ws3, userId: "user_3", tableId, requestId: "join-3b", nowTs: 100 });
  assert.equal(join3DifferentRequestId.ok, false);
  assert.equal(join3DifferentRequestId.code, "bounds_exceeded");
  const afterDifferentRequestReject = tableManager.__debugCore(tableId);
  assert.equal(afterDifferentRequestReject?.version, beforeReject?.version);
  assert.equal(afterDifferentRequestReject?.appliedRequestIdsLength, beforeReject?.appliedRequestIdsLength);
  assert.deepEqual(memberPairs(tableManager.tableState(tableId).members), [
    ["user_1", 1],
    ["user_2", 2]
  ]);
});

test("join reject does not record requestId as applied and does not block future successful join", () => {
  const tableManager = createTableManager({ maxSeats: 2, presenceTtlMs: 5, enableDebugCore: true, nodeEnv: "test" });
  const ws1 = fakeWs("ws-a");
  const ws2 = fakeWs("ws-b");
  const ws3 = fakeWs("ws-c");
  const tableId = "table_reject_recover";

  assert.equal(tableManager.join({ ws: ws1, userId: "user_1", tableId, requestId: "join-a", nowTs: 100 }).ok, true);
  assert.equal(tableManager.join({ ws: ws2, userId: "user_2", tableId, requestId: "join-b", nowTs: 100 }).ok, true);

  const beforeReject = tableManager.__debugCore(tableId);
  assert.ok(beforeReject);

  const rejected = tableManager.join({ ws: ws3, userId: "user_3", tableId, requestId: "join-reject", nowTs: 100 });
  assert.equal(rejected.ok, false);
  assert.equal(rejected.code, "bounds_exceeded");
  assert.deepEqual(tableManager.__debugCore(tableId), beforeReject);

  const left = tableManager.leave({ ws: ws2, userId: "user_2", tableId, requestId: "leave-b" });
  assert.equal(left.ok, true);

  const accepted = tableManager.join({ ws: ws3, userId: "user_3", tableId, requestId: "join-reject", nowTs: 101 });
  assert.equal(accepted.ok, true);
  assert.deepEqual(memberPairs(tableManager.tableState(tableId).members), [
    ["user_1", 1],
    ["user_3", 2]
  ]);
});

test("tableSnapshot is read-only and deterministic", () => {
  const tableManager = createTableManager({ maxSeats: 4, enableDebugCore: true, nodeEnv: "test" });
  const wsA = fakeWs("snap-a");
  const wsB = fakeWs("snap-b");

  assert.equal(tableManager.join({ ws: wsA, userId: "user_a", tableId: "table_snap", requestId: "join-a", nowTs: 10 }).ok, true);
  assert.equal(tableManager.join({ ws: wsB, userId: "user_b", tableId: "table_snap", requestId: "join-b", nowTs: 11 }).ok, true);

  const before = tableManager.__debugCore("table_snap");
  const snapshot1 = tableManager.tableSnapshot("table_snap", "user_a");
  const snapshot2 = tableManager.tableSnapshot("table_snap", "user_a");
  const after = tableManager.__debugCore("table_snap");

  assert.deepEqual(snapshot1, snapshot2);
  assert.deepEqual(before, after);
  assert.equal(snapshot1.status, "OPEN");
  assert.deepEqual(snapshot1.hand, { handId: null, status: "LOBBY", round: null, dealerSeatNo: null });
  assert.deepEqual(snapshot1.board, { cards: [] });
  assert.deepEqual(snapshot1.turn, { userId: "user_a", seat: 1, startedAt: null, deadlineAt: null });
  assert.deepEqual(snapshot1.legalActions, { seat: null, actions: [] });
  assert.deepEqual(snapshot1.private, { userId: "user_a", seat: 1, holeCards: [] });
});

test("tableSnapshot for missing table returns canonical placeholders", () => {
  const tableManager = createTableManager({ maxSeats: 4, enableDebugCore: true, nodeEnv: "test" });

  const snapshot = tableManager.tableSnapshot("missing_table", "observer");

  assert.equal(snapshot.tableId, "missing_table");
  assert.equal(snapshot.roomId, "missing_table");
  assert.equal(snapshot.stateVersion, 0);
  assert.equal(snapshot.memberCount, 0);
  assert.deepEqual(snapshot.members, []);
  assert.equal(snapshot.youSeat, null);
  assert.deepEqual(snapshot.hand, { handId: null, status: "EMPTY", round: null, dealerSeatNo: null });
  assert.deepEqual(snapshot.board, { cards: [] });
  assert.deepEqual(snapshot.pot, { total: 0, sidePots: [] });
  assert.deepEqual(snapshot.turn, { userId: null, seat: null, startedAt: null, deadlineAt: null });
  assert.equal(snapshot.private, null);
  assert.deepEqual(snapshot.legalActions, { seat: null, actions: [] });
  assert.equal(tableManager.__debugCore("missing_table"), null);
});

test("tableSnapshot memberCount matches authoritative members after disconnect cleanup", () => {
  const tableManager = createTableManager({ maxSeats: 4, presenceTtlMs: 10, enableDebugCore: true, nodeEnv: "test" });
  const wsA = fakeWs("disc-a");
  const wsB = fakeWs("disc-b");
  const tableId = "table_disconnect_snapshot";

  assert.equal(tableManager.join({ ws: wsA, userId: "user_a", tableId, requestId: "join-a", nowTs: 100 }).ok, true);
  assert.equal(tableManager.join({ ws: wsB, userId: "user_b", tableId, requestId: "join-b", nowTs: 100 }).ok, true);

  const before = tableManager.__debugCore(tableId);
  const updates = tableManager.cleanupConnection({ ws: wsB, userId: "user_b", nowTs: 101, activeSockets: [] });
  assert.equal(updates.length, 1);

  const snapshot = tableManager.tableSnapshot(tableId, "observer_user");
  const after = tableManager.__debugCore(tableId);

  assert.deepEqual(snapshot.members, [
    { userId: "user_a", seat: 1 },
    { userId: "user_b", seat: 2 }
  ]);
  assert.equal(snapshot.memberCount, snapshot.members.length);
  assert.deepEqual(after, before);
});

test("tableSnapshot exposes closed runtime status for closed-table consumers", () => {
  const tableManager = createTableManager({ maxSeats: 4, enableDebugCore: true, nodeEnv: "test" });
  const tableId = "table_closed_runtime_status";

  const restored = tableManager.restoreTableFromPersisted(tableId, {
    coreState: {
      version: 12,
      roomId: tableId,
      maxSeats: 4,
      members: [],
      seats: {},
      seatDetailsByUserId: {},
      publicStacks: {},
      pokerState: {
        handId: "h_closed",
        phase: "HAND_DONE",
        dealerSeatNo: null,
        community: [],
        communityDealt: 0,
        turnUserId: null
      }
    },
    tableStatus: "CLOSED"
  });

  assert.equal(restored.ok, true);
  assert.equal(tableManager.isTableClosed(tableId), true);
  assert.equal(tableManager.tableSnapshot(tableId, "observer").status, "CLOSED");
});

test("subscribe keeps tableState.members presence-based while tableSnapshot.members remains authoritative", async () => {
  const tableId = "table_subscribe_authoritative";
  const wsObserver = fakeWs("ws-subscribe-authoritative");
  const tableManager = createTableManager({
    maxSeats: 6,
    tableBootstrapLoader: async ({ tableId: loadedTableId }) => ({
      ok: true,
      table: {
        tableId: loadedTableId,
        coreState: {
          roomId: loadedTableId,
          version: 11,
          members: [
            { userId: "seed_user_a", seat: 1 },
            { userId: "seed_user_b", seat: 3 }
          ],
          seats: { seed_user_a: 1, seed_user_b: 3 },
          pokerState: { tableId: loadedTableId, phase: "TURN", turnUserId: "seed_user_a" },
          appliedRequestIds: []
        },
        presenceByUserId: new Map(),
        subscribers: new Set(),
        actionResultsByRequestId: new Map()
      }
    })
  });

  const ensured = await tableManager.ensureTableLoaded(tableId);
  assert.equal(ensured.ok, true);

  const first = tableManager.subscribe({ ws: wsObserver, tableId });
  const second = tableManager.subscribe({ ws: wsObserver, tableId });
  assert.equal(first.ok, true);
  assert.equal(second.ok, true);
  assert.deepEqual(memberPairs(first.tableState.members), []);
  assert.deepEqual(memberPairs(second.tableState.members), []);

  const snapshot = tableManager.tableSnapshot(tableId, "observer_user");
  assert.deepEqual(memberPairs(snapshot.members), [
    ["seed_user_a", 1],
    ["seed_user_b", 3]
  ]);
});


test("bootstrapHand starts PREFLOP once and remains idempotent for live hand", () => {
  const tableManager = createTableManager({ maxSeats: 4, enableDebugCore: true, nodeEnv: "test" });
  const wsA = fakeWs("boot-a");
  const wsB = fakeWs("boot-b");

  assert.equal(tableManager.join({ ws: wsA, userId: "user_a", tableId: "table_boot", requestId: "join-a", nowTs: 10 }).ok, true);
  assert.equal(tableManager.join({ ws: wsB, userId: "user_b", tableId: "table_boot", requestId: "join-b", nowTs: 10 }).ok, true);

  const first = tableManager.bootstrapHand("table_boot");
  const firstSnapshot = tableManager.tableSnapshot("table_boot", "user_a");
  const second = tableManager.bootstrapHand("table_boot");
  const secondSnapshot = tableManager.tableSnapshot("table_boot", "user_a");

  assert.equal(first.ok, true);
  assert.equal(first.changed, true);
  assert.equal(first.bootstrap, "started");
  assert.equal(firstSnapshot.hand.status, "PREFLOP");
  assert.equal(typeof firstSnapshot.hand.handId, "string");
  assert.ok(firstSnapshot.hand.handId.length > 0);
  assert.equal(firstSnapshot.turn.userId, "user_a");
  assert.deepEqual(firstSnapshot.pot, { total: 3, sidePots: [] });
  assert.deepEqual(firstSnapshot.legalActions, { seat: 1, actions: ["FOLD", "CALL", "RAISE"] });
  assert.equal(Array.isArray(firstSnapshot.private?.holeCards), true);
  assert.equal(firstSnapshot.private.holeCards.length, 2);

  assert.equal(second.ok, true);
  assert.equal(second.changed, false);
  assert.equal(second.bootstrap, "already_live");
  assert.equal(second.handId, first.handId);
  assert.equal(second.stateVersion, first.stateVersion);
  assert.deepEqual(secondSnapshot, firstSnapshot);
});


test("bootstrapHand uses seed-derived shuffled deck and can vary by effective seed", () => {
  const managerA = createTableManager({ maxSeats: 4 });
  const managerB = createTableManager({ maxSeats: 4 });
  const wsA1 = fakeWs("seed-a1");
  const wsA2 = fakeWs("seed-a2");
  const wsB1 = fakeWs("seed-b1");
  const wsB2 = fakeWs("seed-b2");

  assert.equal(managerA.join({ ws: wsA1, userId: "user_a", tableId: "table_seed_a", requestId: "join-a1" }).ok, true);
  assert.equal(managerA.join({ ws: wsA2, userId: "user_b", tableId: "table_seed_a", requestId: "join-a2" }).ok, true);
  assert.equal(managerB.join({ ws: wsB1, userId: "user_a", tableId: "table_seed_b", requestId: "join-b1" }).ok, true);
  assert.equal(managerB.join({ ws: wsB2, userId: "user_b", tableId: "table_seed_b", requestId: "join-b2" }).ok, true);

  const bootA = managerA.bootstrapHand("table_seed_a");
  const bootB = managerB.bootstrapHand("table_seed_b");
  assert.equal(bootA.ok, true);
  assert.equal(bootB.ok, true);

  const snapA = managerA.tableSnapshot("table_seed_a", "user_a");
  const snapB = managerB.tableSnapshot("table_seed_b", "user_a");

  assert.equal(snapA.hand.status, "PREFLOP");
  assert.equal(snapB.hand.status, "PREFLOP");
  assert.equal(snapA.private.holeCards.length, 2);
  assert.equal(snapB.private.holeCards.length, 2);
  assert.deepEqual(snapA.pot, { total: 3, sidePots: [] });
  assert.deepEqual(snapB.pot, { total: 3, sidePots: [] });
  assert.equal(snapA.turn.userId, "user_a");
  assert.equal(snapB.turn.userId, "user_a");
  assert.notDeepEqual(snapA.private.holeCards, snapB.private.holeCards);
});

test("privatePokerStateForAudit derives hole cards from public-only WS hand state", () => {
  const tableId = "table_private_audit_public_only";
  const userA = "user_a";
  const userB = "user_b";
  const source = createTableManager({ maxSeats: 4 });
  assert.equal(source.join({ ws: fakeWs("audit-a"), userId: userA, tableId, requestId: "join-a", nowTs: 1 }).ok, true);
  assert.equal(source.join({ ws: fakeWs("audit-b"), userId: userB, tableId, requestId: "join-b", nowTs: 1 }).ok, true);
  assert.equal(source.bootstrapHand(tableId, { nowMs: 1_000 }).changed, true);

  const fullState = source.persistedPokerState(tableId);
  const { holeCardsByUserId: _ignoredHoleCards, deck: _ignoredDeck, ...publicOnlyState } = fullState;
  const restored = createTableManager({ maxSeats: 4 });
  assert.equal(restored.restoreTableFromPersisted(tableId, {
    coreState: {
      version: 1,
      roomId: tableId,
      maxSeats: 4,
      appliedRequestIds: [],
      members: [{ userId: userA, seat: 1 }, { userId: userB, seat: 2 }],
      seats: { [userA]: 1, [userB]: 2 },
      publicStacks: { [userA]: 100, [userB]: 100 },
      seatDetailsByUserId: {
        [userA]: { isBot: false, botProfile: null, leaveAfterHand: false },
        [userB]: { isBot: false, botProfile: null, leaveAfterHand: false }
      },
      pokerState: publicOnlyState
    }
  }).ok, true);

  const privateState = restored.privatePokerStateForAudit(tableId);
  assert.equal(privateState.handId, fullState.handId);
  assert.equal(privateState.deck.length > 0, true);
  assert.equal(privateState.holeCardsByUserId[userA].length, 2);
  assert.equal(privateState.holeCardsByUserId[userB].length, 2);
});

test("applyAction accepts legal turn CALL and increments state version once", () => {
  const tableManager = createTableManager({ maxSeats: 4, enableDebugCore: true, nodeEnv: "test" });
  const wsA = fakeWs("apply-a");
  const wsB = fakeWs("apply-b");
  const tableId = "table_apply_action";

  assert.equal(tableManager.join({ ws: wsA, userId: "user_a", tableId, requestId: "join-a", nowTs: 1 }).ok, true);
  assert.equal(tableManager.join({ ws: wsB, userId: "user_b", tableId, requestId: "join-b", nowTs: 1 }).ok, true);
  const boot = tableManager.bootstrapHand(tableId);
  assert.equal(boot.ok, true);

  const before = tableManager.tableSnapshot(tableId, "user_a");
  const action = tableManager.applyAction({
    tableId,
    handId: before.hand.handId,
    userId: "user_a",
    requestId: "req-act-a",
    action: "CALL",
    amount: 0
  });
  const after = tableManager.tableSnapshot(tableId, "user_a");

  assert.equal(action.accepted, true);
  assert.equal(after.stateVersion, before.stateVersion + 1);
  assert.deepEqual(after.pot, { total: 4, sidePots: [] });
  assert.equal(after.hand.status, "PREFLOP");
  assert.equal(after.board.cards.length, 0);
  assert.equal(after.turn.userId, "user_b");
  assert.deepEqual(after.legalActions, { seat: 1, actions: ["FOLD"] });
  assert.equal(after.private.holeCards.length, 2);
});

test("applyAction lets the heads-up big blind raise after a call and reopens action", () => {
  const tableManager = createTableManager({ maxSeats: 4 });
  const wsA = fakeWs("close-a");
  const wsB = fakeWs("close-b");
  const tableId = "table_apply_close";

  assert.equal(tableManager.join({ ws: wsA, userId: "user_a", tableId, requestId: "join-a", nowTs: 1 }).ok, true);
  assert.equal(tableManager.join({ ws: wsB, userId: "user_b", tableId, requestId: "join-b", nowTs: 1 }).ok, true);
  assert.equal(tableManager.bootstrapHand(tableId).ok, true);

  const before = tableManager.tableSnapshot(tableId, "user_a");
  const action = tableManager.applyAction({
    tableId,
    handId: before.hand.handId,
    userId: "user_a",
    requestId: "req-close-call",
    action: "CALL",
    amount: 0
  });
  const actorAfter = tableManager.tableSnapshot(tableId, "user_a");
  const otherAfter = tableManager.tableSnapshot(tableId, "user_b");

  assert.equal(action.accepted, true);
  assert.equal(actorAfter.hand.status, "PREFLOP");
  assert.equal(actorAfter.board.cards.length, 0);
  assert.equal(actorAfter.turn.userId, "user_b");
  assert.deepEqual(actorAfter.legalActions, { seat: 1, actions: ["FOLD"] });
  assert.ok(otherAfter.legalActions.actions.includes("CHECK"));
  assert.ok(otherAfter.legalActions.actions.includes("RAISE"));
  const handId = before.hand.handId;
  assert.equal(tableManager.applyAction({ tableId, handId, userId: "user_b", requestId: "bb-raise", action: "RAISE", amount: 5 }).accepted, true);
  const reopened = tableManager.tableSnapshot(tableId, "user_a");
  assert.equal(reopened.turn.userId, "user_a");
  assert.equal(reopened.pot.total, 7);
  assert.equal(tableManager.applyAction({ tableId, handId, userId: "user_a", requestId: "call-raise", action: "CALL" }).accepted, true);
  const flop = tableManager.tableSnapshot(tableId, "user_a");
  assert.equal(flop.hand.status, "FLOP");
  assert.equal(flop.board.cards.length, 3);
  assert.equal(flop.pot.total, 10);
});

test("applyAction rejects mismatched hand and keeps snapshot unchanged", () => {
  const tableManager = createTableManager({ maxSeats: 4 });
  const wsA = fakeWs("reject-a");
  const wsB = fakeWs("reject-b");
  const tableId = "table_apply_reject";

  assert.equal(tableManager.join({ ws: wsA, userId: "user_a", tableId, requestId: "join-a", nowTs: 1 }).ok, true);
  assert.equal(tableManager.join({ ws: wsB, userId: "user_b", tableId, requestId: "join-b", nowTs: 1 }).ok, true);
  assert.equal(tableManager.bootstrapHand(tableId).ok, true);

  const before = tableManager.tableSnapshot(tableId, "user_a");
  const rejected = tableManager.applyAction({
    tableId,
    handId: "bad_hand",
    userId: "user_a",
    requestId: "req-act-bad",
    action: "CALL",
    amount: 0
  });
  const after = tableManager.tableSnapshot(tableId, "user_a");

  assert.equal(rejected.accepted, false);
  assert.equal(rejected.reason, "hand_mismatch");
  assert.deepEqual(after, before);
});

test("applyAction is idempotent for requestId and does not double-apply", () => {
  const tableManager = createTableManager({ maxSeats: 4 });
  const wsA = fakeWs("idem-a");
  const wsB = fakeWs("idem-b");
  const tableId = "table_apply_idem";

  assert.equal(tableManager.join({ ws: wsA, userId: "user_a", tableId, requestId: "join-a", nowTs: 1 }).ok, true);
  assert.equal(tableManager.join({ ws: wsB, userId: "user_b", tableId, requestId: "join-b", nowTs: 1 }).ok, true);
  assert.equal(tableManager.bootstrapHand(tableId).ok, true);

  const before = tableManager.tableSnapshot(tableId, "user_a");
  const first = tableManager.applyAction({
    tableId,
    handId: before.hand.handId,
    userId: "user_a",
    requestId: "req-idem",
    action: "CALL",
    amount: 0
  });
  const mid = tableManager.tableSnapshot(tableId, "user_a");
  const second = tableManager.applyAction({
    tableId,
    handId: before.hand.handId,
    userId: "user_a",
    requestId: "req-idem",
    action: "CALL",
    amount: 0
  });
  const after = tableManager.tableSnapshot(tableId, "user_a");

  assert.equal(first.accepted, true);
  assert.equal(first.changed, true);
  assert.equal(first.replayed, false);
  assert.equal(second.accepted, true);
  assert.equal(second.changed, false);
  assert.equal(second.replayed, true);
  assert.equal(second.stateVersion, first.stateVersion);
  assert.deepEqual(after, mid);
});

test("applyAction can bypass the in-memory replay cache for durable human actions", () => {
  const tableManager = createTableManager({ maxSeats: 4, enableDebugCore: true });
  const wsA = fakeWs("durable-a");
  const wsB = fakeWs("durable-b");
  const tableId = "table_apply_durable_cache_bypass";

  assert.equal(tableManager.join({ ws: wsA, userId: "user_a", tableId, requestId: "join-a", nowTs: 1 }).ok, true);
  assert.equal(tableManager.join({ ws: wsB, userId: "user_b", tableId, requestId: "join-b", nowTs: 1 }).ok, true);
  assert.equal(tableManager.bootstrapHand(tableId).ok, true);

  const before = tableManager.tableSnapshot(tableId, "user_a");
  const first = tableManager.applyAction({
    tableId,
    handId: before.hand.handId,
    userId: "user_a",
    requestId: "req-durable",
    action: "CALL",
    amount: 0,
    useActionReplayCache: false
  });
  const second = tableManager.applyAction({
    tableId,
    handId: before.hand.handId,
    userId: "user_a",
    requestId: "req-durable",
    action: "CALL",
    amount: 0,
    useActionReplayCache: false
  });

  assert.equal(first.accepted, true);
  assert.equal(first.replayed, false);
  assert.equal(second.accepted, false);
  assert.equal(second.replayed, false);
  assert.equal(tableManager.__debugCore(tableId).actionResultsCacheSize, 0);
});

test("applyAction same requestId from different users does not collide", () => {
  const tableManager = createTableManager({ maxSeats: 4, actionResultCacheMax: 8 });
  const wsA = fakeWs("scope-a");
  const wsB = fakeWs("scope-b");
  const tableId = "table_apply_scope";

  assert.equal(tableManager.join({ ws: wsA, userId: "user_a", tableId, requestId: "join-a", nowTs: 1 }).ok, true);
  assert.equal(tableManager.join({ ws: wsB, userId: "user_b", tableId, requestId: "join-b", nowTs: 1 }).ok, true);
  assert.equal(tableManager.bootstrapHand(tableId).ok, true);

  const before = tableManager.tableSnapshot(tableId, "user_a");
  const actorResult = tableManager.applyAction({
    tableId,
    handId: before.hand.handId,
    userId: "user_a",
    requestId: "req-shared",
    action: "CALL",
    amount: 0
  });

  const otherResult = tableManager.applyAction({
    tableId,
    handId: before.hand.handId,
    userId: "user_b",
    requestId: "req-shared",
    action: "CALL",
    amount: 0
  });

  assert.equal(actorResult.accepted, true);
  assert.equal(actorResult.replayed, false);
  assert.equal(otherResult.accepted, false);
  assert.equal(otherResult.replayed, false);
  assert.equal(otherResult.reason, "illegal_action");
});

test("applyAction cache is bounded and evicts oldest requestIds deterministically", () => {
  const tableManager = createTableManager({ maxSeats: 4, actionResultCacheMax: 2, enableDebugCore: true, nodeEnv: "test" });
  const wsA = fakeWs("bounded-a");
  const wsB = fakeWs("bounded-b");
  const tableId = "table_apply_bounded";

  assert.equal(tableManager.join({ ws: wsA, userId: "user_a", tableId, requestId: "join-a", nowTs: 1 }).ok, true);
  assert.equal(tableManager.join({ ws: wsB, userId: "user_b", tableId, requestId: "join-b", nowTs: 1 }).ok, true);
  assert.equal(tableManager.bootstrapHand(tableId).ok, true);

  const before = tableManager.tableSnapshot(tableId, "user_a");
  const req1 = tableManager.applyAction({
    tableId,
    handId: before.hand.handId,
    userId: "user_a",
    requestId: "req-bounded-1",
    action: "CALL",
    amount: 0
  });
  assert.equal(req1.accepted, true);

  const req2 = tableManager.applyAction({
    tableId,
    handId: before.hand.handId,
    userId: "user_b",
    requestId: "req-bounded-2",
    action: "CALL",
    amount: 0
  });
  const req3 = tableManager.applyAction({
    tableId,
    handId: before.hand.handId,
    userId: "user_b",
    requestId: "req-bounded-3",
    action: "FOLD",
    amount: 0
  });

  assert.equal(req2.accepted, false);
  assert.equal(req3.accepted, true);
  assert.equal(tableManager.__debugCore(tableId).actionResultsCacheSize, 2);

  const replayEvicted = tableManager.applyAction({
    tableId,
    handId: before.hand.handId,
    userId: "user_a",
    requestId: "req-bounded-1",
    action: "CALL",
    amount: 0
  });
  assert.equal(replayEvicted.accepted, false);
  assert.equal(replayEvicted.reason, "hand_not_live");

  const replayKept = tableManager.applyAction({
    tableId,
    handId: before.hand.handId,
    userId: "user_b",
    requestId: "req-bounded-3",
    action: "FOLD",
    amount: 0
  });
  assert.equal(replayKept.accepted, req3.accepted);
  assert.equal(replayKept.reason, req3.reason);
  assert.equal(replayKept.replayed, true);
  assert.equal(tableManager.__debugCore(tableId).actionResultsCacheSize, 2);
});

function callAndCheckHeadsUp(tableManager, tableId, handId) {
  assert.equal(tableManager.applyAction({ tableId, handId, userId: "user_a", requestId: "req-pre-call", action: "CALL", amount: 0 }).accepted, true);
  assert.equal(tableManager.applyAction({ tableId, handId, userId: "user_b", requestId: "req-pre-check", action: "CHECK" }).accepted, true);
}

test("applyAction remains actionable after preflop street progression", () => {
  const tableManager = createTableManager({ maxSeats: 4 });
  const wsA = fakeWs("street-a");
  const wsB = fakeWs("street-b");
  const tableId = "table_apply_street";

  assert.equal(tableManager.join({ ws: wsA, userId: "user_a", tableId, requestId: "join-a", nowTs: 1 }).ok, true);
  assert.equal(tableManager.join({ ws: wsB, userId: "user_b", tableId, requestId: "join-b", nowTs: 1 }).ok, true);
  assert.equal(tableManager.bootstrapHand(tableId).ok, true);

  const pre = tableManager.tableSnapshot(tableId, "user_a");
  callAndCheckHeadsUp(tableManager, tableId, pre.hand.handId);

  const flop = tableManager.tableSnapshot(tableId, "user_b");
  assert.equal(flop.hand.status, "FLOP");
  const flopAct = tableManager.applyAction({ tableId, handId: flop.hand.handId, userId: "user_b", requestId: "req-flop-check", action: "CHECK", amount: 0 });
  assert.equal(flopAct.accepted, true);
});

test("applyAction replay does not advance street or board twice", () => {
  const tableManager = createTableManager({ maxSeats: 4 });
  const wsA = fakeWs("replay-a");
  const wsB = fakeWs("replay-b");
  const tableId = "table_apply_replay_street";

  assert.equal(tableManager.join({ ws: wsA, userId: "user_a", tableId, requestId: "join-a", nowTs: 1 }).ok, true);
  assert.equal(tableManager.join({ ws: wsB, userId: "user_b", tableId, requestId: "join-b", nowTs: 1 }).ok, true);
  assert.equal(tableManager.bootstrapHand(tableId).ok, true);

  const before = tableManager.tableSnapshot(tableId, "user_a");
  const call = { tableId, handId: before.hand.handId, userId: "user_a", requestId: "req-call-replay", action: "CALL", amount: 0 };
  assert.equal(tableManager.applyAction(call).accepted, true);
  assert.equal(tableManager.applyAction(call).replayed, true);
  assert.equal(tableManager.tableSnapshot(tableId, "user_b").hand.status, "PREFLOP");
  const check = { tableId, handId: before.hand.handId, userId: "user_b", requestId: "req-close-replay", action: "CHECK" };
  const first = tableManager.applyAction(check);
  const mid = tableManager.tableSnapshot(tableId, "user_a");
  const second = tableManager.applyAction(check);
  const after = tableManager.tableSnapshot(tableId, "user_a");

  assert.equal(first.accepted, true);
  assert.equal(mid.hand.status, "FLOP");
  assert.equal(mid.board.cards.length, 3);
  assert.equal(second.replayed, true);
  assert.equal(second.changed, false);
  assert.equal(second.stateVersion, first.stateVersion);
  assert.deepEqual(after.board.cards, mid.board.cards);
  assert.equal(after.turn.userId, "user_b");
  assert.equal(after.stateVersion, mid.stateVersion);
});

test("first FLOP CHECK keeps FLOP and passes turn", () => {
  const tableManager = createTableManager({ maxSeats: 4 });
  const wsA = fakeWs("flop-a");
  const wsB = fakeWs("flop-b");
  const tableId = "table_apply_flop_first_check";

  assert.equal(tableManager.join({ ws: wsA, userId: "user_a", tableId, requestId: "join-a", nowTs: 1 }).ok, true);
  assert.equal(tableManager.join({ ws: wsB, userId: "user_b", tableId, requestId: "join-b", nowTs: 1 }).ok, true);
  assert.equal(tableManager.bootstrapHand(tableId).ok, true);
  const pre = tableManager.tableSnapshot(tableId, "user_a");
  callAndCheckHeadsUp(tableManager, tableId, pre.hand.handId);

  const flopBefore = tableManager.tableSnapshot(tableId, "user_b");
  assert.equal(flopBefore.hand.status, "FLOP");
  assert.equal(flopBefore.turn.userId, "user_b");
  const firstCheck = tableManager.applyAction({ tableId, handId: flopBefore.hand.handId, userId: "user_b", requestId: "req-flop-check-1", action: "CHECK", amount: 0 });
  const flopAfter = tableManager.tableSnapshot(tableId, "user_a");

  assert.equal(firstCheck.accepted, true);
  assert.equal(flopAfter.hand.status, "FLOP");
  assert.equal(flopAfter.board.cards.length, 3);
  assert.equal(flopAfter.turn.userId, "user_a");
});

test("preflop fold-win settles first and boots next hand only after explicit rollover", () => {
  const tableManager = createTableManager({ maxSeats: 4 });
  const wsA = fakeWs("fold-a");
  const wsB = fakeWs("fold-b");
  const tableId = "table_fold_settle";

  assert.equal(tableManager.join({ ws: wsA, userId: "user_a", tableId, requestId: "join-a", nowTs: 1 }).ok, true);
  assert.equal(tableManager.join({ ws: wsB, userId: "user_b", tableId, requestId: "join-b", nowTs: 1 }).ok, true);
  assert.equal(tableManager.bootstrapHand(tableId).ok, true);

  const pre = tableManager.tableSnapshot(tableId, "user_b");
  const before = tableManager.tableSnapshot(tableId, "user_a");
  const close = tableManager.applyAction({ tableId, handId: pre.hand.handId, userId: pre.turn.userId, requestId: "req-fold-close", action: "FOLD", amount: 0 });
  const settled = tableManager.tableSnapshot(tableId, "user_a");

  assert.equal(close.accepted, true);
  assert.equal(settled.hand.status, "SETTLED");
  assert.equal(settled.hand.handId, before.hand.handId);
  assert.equal(Array.isArray(settled.showdown.winners), true);
  assert.equal(typeof settled.handSettlement.settledAt, "string");
  const rollover = tableManager.rolloverSettledHand({ tableId, nowMs: 3_000 });
  const after = tableManager.tableSnapshot(tableId, "user_a");
  assert.equal(rollover.changed, true);
  assert.equal(after.hand.status, "PREFLOP");
  assert.notEqual(after.hand.handId, before.hand.handId);
  assert.equal(after.board.cards.length, 0);
  assert.equal(typeof after.turn.userId, "string");
  assert.equal(after.pot.total, 3);
  assert.equal("showdown" in after, false);
  assert.equal("handSettlement" in after, false);
  assert.equal(Array.isArray(after.legalActions.actions), true);
});

test("closing RIVER action settles first and replay is idempotent before rollover", () => {
  const tableManager = createTableManager({ maxSeats: 4 });
  const wsA = fakeWs("river-a");
  const wsB = fakeWs("river-b");
  const tableId = "table_apply_river_close";

  assert.equal(tableManager.join({ ws: wsA, userId: "user_a", tableId, requestId: "join-a", nowTs: 1 }).ok, true);
  assert.equal(tableManager.join({ ws: wsB, userId: "user_b", tableId, requestId: "join-b", nowTs: 1 }).ok, true);
  assert.equal(tableManager.bootstrapHand(tableId).ok, true);

  const pre = tableManager.tableSnapshot(tableId, "user_a");
  callAndCheckHeadsUp(tableManager, tableId, pre.hand.handId);
  const flop = tableManager.tableSnapshot(tableId, "user_b");
  assert.equal(tableManager.applyAction({ tableId, handId: flop.hand.handId, userId: "user_b", requestId: "req-flop-check-1", action: "CHECK", amount: 0 }).accepted, true);
  assert.equal(tableManager.applyAction({ tableId, handId: flop.hand.handId, userId: "user_a", requestId: "req-flop-check-2", action: "CHECK", amount: 0 }).accepted, true);

  const turn = tableManager.tableSnapshot(tableId, "user_b");
  assert.equal(tableManager.applyAction({ tableId, handId: turn.hand.handId, userId: "user_b", requestId: "req-turn-check-1", action: "CHECK", amount: 0 }).accepted, true);
  assert.equal(tableManager.applyAction({ tableId, handId: turn.hand.handId, userId: "user_a", requestId: "req-turn-check-2", action: "CHECK", amount: 0 }).accepted, true);

  const river = tableManager.tableSnapshot(tableId, "user_b");
  assert.equal(river.hand.status, "RIVER");
  assert.equal(tableManager.applyAction({ tableId, handId: river.hand.handId, userId: "user_b", requestId: "req-river-check-1", action: "CHECK", amount: 0 }).accepted, true);
  const close = tableManager.applyAction({ tableId, handId: river.hand.handId, userId: "user_a", requestId: "req-river-check-2", action: "CHECK", amount: 0 });
  const settled = tableManager.tableSnapshot(tableId, "user_a");

  assert.equal(close.accepted, true);
  assert.equal(settled.hand.status, "SETTLED");
  assert.equal(settled.hand.handId, river.hand.handId);

  const replayClose = tableManager.applyAction({ tableId, handId: river.hand.handId, userId: "user_a", requestId: "req-river-check-2", action: "CHECK", amount: 0 });
  assert.equal(replayClose.accepted, true);
  assert.equal(replayClose.replayed, true);
  assert.equal(replayClose.changed, false);
  assert.equal(replayClose.stateVersion, close.stateVersion);

  const afterReplay = tableManager.tableSnapshot(tableId, "user_a");
  assert.equal(afterReplay.hand.handId, settled.hand.handId);
  assert.equal(afterReplay.stateVersion, settled.stateVersion);

  const rejected = tableManager.applyAction({ tableId, handId: river.hand.handId, userId: "user_b", requestId: "req-river-check-3", action: "CHECK", amount: 0 });
  assert.equal(rejected.accepted, false);
  assert.equal(rejected.reason, "hand_not_live");
  assert.equal(rejected.stateVersion, close.stateVersion);

  assert.equal(tableManager.rolloverSettledHand({ tableId, nowMs: 9_000 }).changed, true);
  const after = tableManager.tableSnapshot(tableId, "user_a");
  assert.equal(after.hand.status, "PREFLOP");
  assert.notEqual(after.hand.handId, river.hand.handId);
  assert.equal(after.board.cards.length, 0);
  assert.equal(typeof after.turn.userId, "string");
  assert.equal(after.pot.total, 3);
  assert.equal("showdown" in after, false);
  assert.equal("handSettlement" in after, false);
});

test("next hand rotates dealer for heads-up and three-player tables", () => {
  const headsUpManager = createTableManager({ maxSeats: 4 });
  const wsHU1 = fakeWs("hu-a");
  const wsHU2 = fakeWs("hu-b");
  const headsUpTableId = "table_rotate_hu";
  assert.equal(headsUpManager.join({ ws: wsHU1, userId: "user_a", tableId: headsUpTableId, requestId: "join-hu-a" }).ok, true);
  assert.equal(headsUpManager.join({ ws: wsHU2, userId: "user_b", tableId: headsUpTableId, requestId: "join-hu-b" }).ok, true);
  assert.equal(headsUpManager.bootstrapHand(headsUpTableId).ok, true);

  const preHu = headsUpManager.tableSnapshot(headsUpTableId, "user_a");
  const dealerBeforeHu = preHu.turn.userId;
  assert.equal(headsUpManager.applyAction({ tableId: headsUpTableId, handId: preHu.hand.handId, userId: preHu.turn.userId, requestId: "hu-fold-close", action: "FOLD", amount: 0 }).accepted, true);
  assert.equal(headsUpManager.rolloverSettledHand({ tableId: headsUpTableId, nowMs: 4_000 }).changed, true);
  const nextHu = headsUpManager.tableSnapshot(headsUpTableId, "user_a");
  assert.equal(nextHu.hand.status, "PREFLOP");
  assert.notEqual(nextHu.turn.userId, dealerBeforeHu);

  const ringManager = createTableManager({ maxSeats: 6 });
  const wsR1 = fakeWs("r-a");
  const wsR2 = fakeWs("r-b");
  const wsR3 = fakeWs("r-c");
  const ringTableId = "table_rotate_ring";
  assert.equal(ringManager.join({ ws: wsR1, userId: "user_a", tableId: ringTableId, requestId: "join-r-a" }).ok, true);
  assert.equal(ringManager.join({ ws: wsR2, userId: "user_b", tableId: ringTableId, requestId: "join-r-b" }).ok, true);
  assert.equal(ringManager.join({ ws: wsR3, userId: "user_c", tableId: ringTableId, requestId: "join-r-c" }).ok, true);
  assert.equal(ringManager.restoreTableFromPersisted(ringTableId, {
    coreState: {
      version: 4,
      roomId: ringTableId,
      maxSeats: 6,
      members: [
        { userId: "user_a", seat: 1 },
        { userId: "user_b", seat: 2 },
        { userId: "user_c", seat: 3 }
      ],
      seats: { user_a: 1, user_b: 2, user_c: 3 },
      publicStacks: { user_a: 100, user_b: 100, user_c: 100 },
      seatDetailsByUserId: {
        user_a: { isBot: false, botProfile: null, leaveAfterHand: false },
        user_b: { isBot: false, botProfile: null, leaveAfterHand: false },
        user_c: { isBot: false, botProfile: null, leaveAfterHand: false }
      },
      pokerState: {
        roomId: ringTableId,
        handId: "ring_settled",
        phase: "SETTLED",
        dealerSeatNo: 1,
        stacks: { user_a: 100, user_b: 100, user_c: 100 },
        showdown: {
          handId: "ring_settled",
          winners: ["user_b"],
          potsAwarded: [{ amount: 9, winners: ["user_b"] }],
          potAwardedTotal: 9,
          reason: "computed"
        },
        handSettlement: {
          handId: "ring_settled",
          settledAt: "2026-04-11T10:00:02.000Z",
          payouts: { user_b: 9 }
        }
      }
    },
    presenceByUserId: new Map([
      ["user_a", { userId: "user_a", seat: 1, connected: true, lastSeenAt: 1, expiresAt: null }],
      ["user_b", { userId: "user_b", seat: 2, connected: true, lastSeenAt: 1, expiresAt: null }],
      ["user_c", { userId: "user_c", seat: 3, connected: true, lastSeenAt: 1, expiresAt: null }]
    ])
  }).ok, true);
  assert.equal(ringManager.rolloverSettledHand({ tableId: ringTableId, nowMs: 4_000 }).changed, true);

  const nextRing = ringManager.tableSnapshot(ringTableId, "user_a");
  assert.equal(nextRing.hand.status, "PREFLOP");
  assert.equal(nextRing.turn.userId, "user_b");
});


test("maybeApplyTurnTimeout applies deterministic action once for expired turn", () => {
  const tableManager = createTableManager({ maxSeats: 4, enableDebugCore: true, nodeEnv: "test" });
  const wsA = fakeWs("timeout-a");
  const wsB = fakeWs("timeout-b");
  const tableId = "table_timeout_once";
  const fixedFutureMs = 9_000_000;

  assert.equal(tableManager.join({ ws: wsA, userId: "user_a", tableId, requestId: "join-a", nowTs: 1 }).ok, true);
  assert.equal(tableManager.join({ ws: wsB, userId: "user_b", tableId, requestId: "join-b", nowTs: 1 }).ok, true);

  const started = tableManager.bootstrapHand(tableId, { nowMs: fixedFutureMs - 100_000 });
  assert.equal(started.changed, true);

  const before = tableManager.tableSnapshot(tableId, "user_a");
  const timeoutResult = tableManager.maybeApplyTurnTimeout({ tableId, nowMs: fixedFutureMs });
  const after = tableManager.tableSnapshot(tableId, "user_a");

  assert.equal(timeoutResult.ok, true);
  assert.equal(timeoutResult.changed, true);
  assert.equal(timeoutResult.action, "FOLD");
  assert.equal(after.stateVersion, before.stateVersion + 1);

  const replay = tableManager.maybeApplyTurnTimeout({ tableId, nowMs: fixedFutureMs });
  const afterReplay = tableManager.tableSnapshot(tableId, "user_a");
  assert.equal(replay.changed, false);
  assert.equal(afterReplay.stateVersion, after.stateVersion);
});

test("listDueTurnTimeouts marks expired bot turns for autoplay safety", () => {
  const tableManager = createTableManager({ maxSeats: 4, enableDebugCore: true, nodeEnv: "test" });
  const tableId = "table_due_bot_timeout";
  const nowMs = 10_000;
  const restored = tableManager.restoreTableFromPersisted(tableId, {
    coreState: {
      version: 4,
      roomId: tableId,
      maxSeats: 4,
      members: [
        { userId: "human_a", seat: 1 },
        { userId: "bot_b", seat: 2 }
      ],
      seats: { human_a: 1, bot_b: 2 },
      publicStacks: { human_a: 99, bot_b: 99 },
      seatDetailsByUserId: {
        human_a: { isBot: false, botProfile: null, leaveAfterHand: false },
        bot_b: { isBot: true, botProfile: "NORMAL", leaveAfterHand: false }
      },
      pokerState: {
        roomId: tableId,
        handId: "hand_due_bot_timeout",
        phase: "FLOP",
        dealerSeatNo: 1,
        turnUserId: "bot_b",
        turnStartedAt: 1,
        turnDeadlineAt: 2,
        seats: [
          { userId: "human_a", seatNo: 1, status: "ACTIVE", isBot: false },
          { userId: "bot_b", seatNo: 2, status: "ACTIVE", isBot: true }
        ],
        handSeats: [
          { userId: "human_a", seatNo: 1, status: "ACTIVE", isBot: false },
          { userId: "bot_b", seatNo: 2, status: "ACTIVE", isBot: true }
        ],
        stacks: { human_a: 99, bot_b: 99 },
        committedByUserId: { human_a: 0, bot_b: 0 },
        contributionsByUserId: { human_a: 1, bot_b: 1 },
        foldedByUserId: {},
        leftTableByUserId: {},
        sitOutByUserId: {},
        pendingAutoSitOutByUserId: {},
        community: ["2S", "7D", "9C"],
        deck: ["AS", "KD"],
        holeCardsByUserId: { human_a: ["AH", "AD"], bot_b: ["3C", "4C"] },
        pot: 2,
        potTotal: 2,
        currentBet: 0,
        minRaise: 2
      }
    },
    presenceByUserId: new Map([
      ["human_a", { userId: "human_a", seat: 1, connected: true, lastSeenAt: 1, expiresAt: null }],
      ["bot_b", { userId: "bot_b", seat: 2, connected: false, lastSeenAt: 1, expiresAt: null }]
    ])
  });

  assert.equal(restored.ok, true);
  const due = tableManager.listDueTurnTimeouts({ nowMs });

  assert.equal(due.length, 1);
  assert.equal(due[0].tableId, tableId);
  assert.equal(due[0].turnUserId, "bot_b");
  assert.equal(due[0].isBotTurn, true);
});

test("maybeApplyTurnTimeout does nothing when deadline is unexpired", () => {
  const tableManager = createTableManager({ maxSeats: 4 });
  const wsA = fakeWs("timeout-noop-a");
  const wsB = fakeWs("timeout-noop-b");
  const tableId = "table_timeout_noop";

  assert.equal(tableManager.join({ ws: wsA, userId: "user_a", tableId, requestId: "join-a", nowTs: 1 }).ok, true);
  assert.equal(tableManager.join({ ws: wsB, userId: "user_b", tableId, requestId: "join-b", nowTs: 1 }).ok, true);
  assert.equal(tableManager.bootstrapHand(tableId).changed, true);

  const before = tableManager.tableSnapshot(tableId, "user_a");
  const result = tableManager.maybeApplyTurnTimeout({ tableId, nowMs: 0 });
  const after = tableManager.tableSnapshot(tableId, "user_a");

  assert.equal(result.ok, true);
  assert.equal(result.changed, false);
  assert.equal(after.stateVersion, before.stateVersion);
});

test("timeout progression can settle hand and next hand starts only after explicit rollover", () => {
  const tableManager = createTableManager({ maxSeats: 4, enableDebugCore: true, nodeEnv: "test" });
  const wsA = fakeWs("timeout-cycle-a");
  const wsB = fakeWs("timeout-cycle-b");
  const tableId = "table_timeout_cycle";
  const fixedFutureMs = 7_000_000;

  assert.equal(tableManager.join({ ws: wsA, userId: "user_a", tableId, requestId: "join-a", nowTs: 1 }).ok, true);
  assert.equal(tableManager.join({ ws: wsB, userId: "user_b", tableId, requestId: "join-b", nowTs: 1 }).ok, true);

  assert.equal(tableManager.bootstrapHand(tableId, { nowMs: fixedFutureMs - 50_000 }).changed, true);
  const before = tableManager.tableSnapshot(tableId, "user_a");
  const previousHandId = before.hand.handId;

  const timeoutResult = tableManager.maybeApplyTurnTimeout({ tableId, nowMs: fixedFutureMs });
  const settled = tableManager.tableSnapshot(tableId, "user_a");
  const settledPokerState = tableManager.__debugPokerState(tableId);

  assert.equal(timeoutResult.ok, true);
  assert.equal(timeoutResult.changed, true);
  assert.equal(settled.hand.handId, previousHandId);
  assert.equal(settled.hand.status, "SETTLED");
  assert.equal(settledPokerState.turnStartedAt, null);
  assert.equal(settledPokerState.turnDeadlineAt, null);

  const secondSweep = tableManager.maybeApplyTurnTimeout({ tableId, nowMs: fixedFutureMs });
  assert.equal(secondSweep.changed, false);

  assert.equal(tableManager.rolloverSettledHand({ tableId, nowMs: fixedFutureMs }).changed, true);
  const after = tableManager.tableSnapshot(tableId, "user_a");
  const livePokerState = tableManager.__debugPokerState(tableId);
  assert.notEqual(after.hand.handId, previousHandId);
  assert.equal(after.hand.status, "PREFLOP");
  assert.equal(typeof after.turn.userId, "string");
  assert.equal(livePokerState.turnStartedAt, fixedFutureMs);
  assert.equal(livePokerState.turnDeadlineAt > fixedFutureMs, true);
});


test("rolloverSettledHand stamps next-turn deadline using supplied action clock", () => {
  const tableManager = createTableManager({ maxSeats: 4, enableDebugCore: true, nodeEnv: "test" });
  const wsA = fakeWs("action-clock-a");
  const wsB = fakeWs("action-clock-b");
  const tableId = "table_action_clock";
  const actionNowMs = 5_555_000;

  assert.equal(tableManager.join({ ws: wsA, userId: "user_a", tableId, requestId: "join-a", nowTs: 1 }).ok, true);
  assert.equal(tableManager.join({ ws: wsB, userId: "user_b", tableId, requestId: "join-b", nowTs: 1 }).ok, true);
  assert.equal(tableManager.bootstrapHand(tableId, { nowMs: actionNowMs - 1_000 }).changed, true);

  const before = tableManager.tableSnapshot(tableId, "user_a");
  const acted = tableManager.applyAction({
    tableId,
    handId: before.hand.handId,
    userId: before.turn.userId,
    requestId: "act-clock",
    action: "FOLD",
    amount: 0,
    nowMs: actionNowMs
  });

  assert.equal(acted.accepted, true);
  assert.equal(tableManager.__debugPokerState(tableId).turnStartedAt, null);
  assert.equal(tableManager.rolloverSettledHand({ tableId, nowMs: actionNowMs }).changed, true);
  const livePokerState = tableManager.__debugPokerState(tableId);
  assert.equal(livePokerState.turnStartedAt, actionNowMs);
  assert.equal(livePokerState.turnDeadlineAt > actionNowMs, true);
});

test("boundary contract: bootstrapHand returns stable started/already_live outward semantics", () => {
  const tableManager = createTableManager({ maxSeats: 4, enableDebugCore: true, nodeEnv: "test" });
  const tableId = "table_boundary_bootstrap";
  const wsA = fakeWs("boundary-boot-a");
  const wsB = fakeWs("boundary-boot-b");

  assert.equal(tableManager.join({ ws: wsA, userId: "user_a", tableId, requestId: "join-a", nowTs: 11 }).ok, true);
  assert.equal(tableManager.join({ ws: wsB, userId: "user_b", tableId, requestId: "join-b", nowTs: 11 }).ok, true);

  const before = tableManager.tableSnapshot(tableId, "user_a");
  const first = tableManager.bootstrapHand(tableId, { nowMs: 1_000 });
  const second = tableManager.bootstrapHand(tableId, { nowMs: 1_001 });
  const after = tableManager.tableSnapshot(tableId, "user_a");

  assert.equal(before.hand.status, "LOBBY");
  assert.deepEqual(Object.keys(first).sort(), ["bootstrap", "changed", "handId", "ok", "stateVersion"]);
  assert.equal(first.ok, true);
  assert.equal(first.changed, true);
  assert.equal(first.bootstrap, "started");
  assert.equal(typeof first.handId, "string");
  assert.ok(first.handId.length > 0);
  assert.equal(first.stateVersion, before.stateVersion + 1);

  assert.equal(second.ok, true);
  assert.equal(second.changed, false);
  assert.equal(second.bootstrap, "already_live");
  assert.equal(second.handId, first.handId);
  assert.equal(second.stateVersion, first.stateVersion);
  assert.equal(after.stateVersion, first.stateVersion);
  assert.equal(after.hand.handId, first.handId);
});

test("boundary contract: applyAction preserves accepted fields and requestId replay semantics", () => {
  const tableManager = createTableManager({ maxSeats: 4, enableDebugCore: true, nodeEnv: "test" });
  const tableId = "table_boundary_action";
  const wsA = fakeWs("boundary-act-a");
  const wsB = fakeWs("boundary-act-b");

  assert.equal(tableManager.join({ ws: wsA, userId: "user_a", tableId, requestId: "join-a", nowTs: 12 }).ok, true);
  assert.equal(tableManager.join({ ws: wsB, userId: "user_b", tableId, requestId: "join-b", nowTs: 12 }).ok, true);
  assert.equal(tableManager.bootstrapHand(tableId, { nowMs: 2_000 }).changed, true);

  const before = tableManager.tableSnapshot(tableId, "user_a");
  const request = {
    tableId,
    handId: before.hand.handId,
    userId: before.turn.userId,
    requestId: "boundary-action-idempotent",
    action: "CALL",
    amount: 0,
    nowIso: new Date(2_001).toISOString(),
    nowMs: 2_001
  };

  const first = tableManager.applyAction(request);
  const second = tableManager.applyAction(request);
  const after = tableManager.tableSnapshot(tableId, "user_a");

  assert.equal(first.ok, true);
  assert.equal(first.accepted, true);
  assert.equal(first.changed, true);
  assert.equal(first.replayed, false);
  assert.equal(first.reason, null);
  assert.equal(typeof first.stateVersion, "number");
  assert.equal(typeof first.handId, "string");

  assert.equal(second.ok, true);
  assert.equal(second.accepted, true);
  assert.equal(second.changed, false);
  assert.equal(second.replayed, true);
  assert.equal(second.reason, null);
  assert.equal(second.stateVersion, first.stateVersion);
  assert.equal(second.handId, first.handId);

  assert.equal(after.stateVersion, first.stateVersion);
});

test("boundary contract: maybeApplyTurnTimeout mutates once and replay-guards repeated sweep", () => {
  const tableManager = createTableManager({ maxSeats: 4, enableDebugCore: true, nodeEnv: "test" });
  const tableId = "table_boundary_timeout";
  const wsA = fakeWs("boundary-timeout-a");
  const wsB = fakeWs("boundary-timeout-b");
  const nowMs = 9_999_000;

  assert.equal(tableManager.join({ ws: wsA, userId: "user_a", tableId, requestId: "join-a", nowTs: 13 }).ok, true);
  assert.equal(tableManager.join({ ws: wsB, userId: "user_b", tableId, requestId: "join-b", nowTs: 13 }).ok, true);
  assert.equal(tableManager.bootstrapHand(tableId, { nowMs: nowMs - 40_000 }).changed, true);

  const before = tableManager.tableSnapshot(tableId, "user_a");
  const first = tableManager.maybeApplyTurnTimeout({ tableId, nowMs });
  const second = tableManager.maybeApplyTurnTimeout({ tableId, nowMs });
  const after = tableManager.tableSnapshot(tableId, "user_a");

  assert.equal(first.ok, true);
  assert.equal(first.changed, true);
  assert.equal(first.replayed, false);
  assert.equal(typeof first.requestId, "string");
  assert.equal(typeof first.actorUserId, "string");
  assert.equal(typeof first.stateVersion, "number");

  assert.equal(second.ok, true);
  assert.equal(second.changed, false);
  assert.equal(second.stateVersion, first.stateVersion);
  assert.ok(second.replayed === true || typeof second.reason === "string");

  assert.equal(after.stateVersion, before.stateVersion + 1);
});


test("applyAction rejection parity: invalid actor/hand/illegal action preserve snapshot and version", () => {
  const tableManager = createTableManager({ maxSeats: 4 });
  const wsA = fakeWs("rej-parity-a");
  const wsB = fakeWs("rej-parity-b");
  const tableId = "table_apply_rejection_parity";

  assert.equal(tableManager.join({ ws: wsA, userId: "user_a", tableId, requestId: "join-a", nowTs: 1 }).ok, true);
  assert.equal(tableManager.join({ ws: wsB, userId: "user_b", tableId, requestId: "join-b", nowTs: 1 }).ok, true);
  assert.equal(tableManager.bootstrapHand(tableId).ok, true);

  const before = tableManager.tableSnapshot(tableId, "user_a");

  const wrongTurn = tableManager.applyAction({
    tableId,
    handId: before.hand.handId,
    userId: "user_b",
    requestId: "req-wrong-turn",
    action: "CHECK",
    amount: 0
  });
  const afterWrongTurn = tableManager.tableSnapshot(tableId, "user_a");
  assert.equal(wrongTurn.accepted, false);
  assert.equal(wrongTurn.changed, false);
  assert.equal(wrongTurn.replayed, false);
  assert.equal(wrongTurn.reason, "illegal_action");
  assert.equal(wrongTurn.stateVersion, before.stateVersion);
  assert.deepEqual(afterWrongTurn, before);

  const nonSeated = tableManager.applyAction({
    tableId,
    handId: before.hand.handId,
    userId: "user_c",
    requestId: "req-not-seated",
    action: "CALL",
    amount: 0
  });
  const afterNonSeated = tableManager.tableSnapshot(tableId, "user_a");
  assert.equal(nonSeated.accepted, false);
  assert.equal(nonSeated.reason, "not_seated");
  assert.equal(nonSeated.stateVersion, before.stateVersion);
  assert.deepEqual(afterNonSeated, before);

  const handMismatch = tableManager.applyAction({
    tableId,
    handId: "bad_hand",
    userId: "user_a",
    requestId: "req-bad-hand",
    action: "CALL",
    amount: 0
  });
  const afterHandMismatch = tableManager.tableSnapshot(tableId, "user_a");
  assert.equal(handMismatch.accepted, false);
  assert.equal(handMismatch.reason, "hand_mismatch");
  assert.equal(handMismatch.stateVersion, before.stateVersion);
  assert.deepEqual(afterHandMismatch, before);
});

test("applyAction replay for rejected requestId stays deterministic and non-mutating", () => {
  const tableManager = createTableManager({ maxSeats: 4 });
  const wsA = fakeWs("rej-replay-a");
  const wsB = fakeWs("rej-replay-b");
  const tableId = "table_apply_rejection_replay";

  assert.equal(tableManager.join({ ws: wsA, userId: "user_a", tableId, requestId: "join-a", nowTs: 1 }).ok, true);
  assert.equal(tableManager.join({ ws: wsB, userId: "user_b", tableId, requestId: "join-b", nowTs: 1 }).ok, true);
  assert.equal(tableManager.bootstrapHand(tableId).ok, true);

  const before = tableManager.tableSnapshot(tableId, "user_a");
  const request = {
    tableId,
    handId: before.hand.handId,
    userId: "user_b",
    requestId: "req-reject-replay",
    action: "CHECK",
    amount: 0
  };

  const first = tableManager.applyAction(request);
  const mid = tableManager.tableSnapshot(tableId, "user_a");
  const second = tableManager.applyAction(request);
  const after = tableManager.tableSnapshot(tableId, "user_a");

  assert.equal(first.accepted, false);
  assert.equal(first.replayed, false);
  assert.equal(first.changed, false);
  assert.equal(first.reason, "illegal_action");
  assert.equal(second.accepted, false);
  assert.equal(second.replayed, true);
  assert.equal(second.changed, false);
  assert.equal(second.reason, first.reason);
  assert.equal(second.stateVersion, first.stateVersion);
  assert.deepEqual(mid, before);
  assert.deepEqual(after, before);
});



test("unknown persisted UUID cannot bypass mode validation through direct manager join", async () => {
  const tableId = '00000000-0000-4000-8000-000000000107';
  const manager = createTableManager();
  assert.equal((await manager.ensureTableLoaded(tableId, { allowCreate: true })).ok, true);
  const denied = manager.join({ ws: {}, userId: 'human', tableId, requestId: 'unknown' });
  assert.equal(denied.ok, false);
  assert.equal(denied.code, 'table_bootstrap_unavailable');
  assert.equal(manager.tableState(tableId).members.length, 0);
  manager.materializeLobbyTable({ tableId, tableMeta: { isSinglePlayer: false } });
  assert.equal(manager.join({ ws: {}, userId: 'human', tableId, requestId: 'known-online' }).ok, true);
  assert.equal(manager.materializeLobbyTable({ tableId, tableMeta: { isSinglePlayer: true } }).code, 'table_mode_immutable');
  assert.equal(manager.tableMeta(tableId).isSinglePlayer, false);
});

test("bootstrap requires loader and does not synthesize empty table", async () => {
  const tableManager = createTableManager();

  const ensured = await tableManager.ensureTableLoaded("table_without_loader");
  assert.equal(ensured.ok, false);
  assert.equal(ensured.code, "table_bootstrap_unavailable");
  assert.deepEqual(tableManager.tableState("table_without_loader").members, []);
  assert.equal(tableManager.tableSnapshot("table_without_loader", "user_1").stateVersion, 0);
});
test("bootstraps table from persisted poker state and reuses cache without writes", async () => {
  const calls = { reads: 0, writes: 0 };
  const tableManager = createTableManager({
    tableBootstrapLoader: async ({ tableId }) => {
      calls.reads += 1;
      assert.equal(tableId, "table_persisted");
      return {
        ok: true,
        table: {
          tableId,
          coreState: {
            roomId: tableId,
            maxSeats: 6,
            version: 44,
            members: [{ userId: "user_a", seat: 2 }],
            seats: { user_a: 2 },
            appliedRequestIds: [],
            pokerState: { handId: "h44", phase: "PREFLOP" }
          },
          presenceByUserId: new Map([["user_a", { userId: "user_a", seat: 2, connected: false, lastSeenAt: null, expiresAt: null }]]),
          subscribers: new Set(),
          actionResultsByRequestId: new Map()
        }
      };
    }
  });

  const ensured = await tableManager.ensureTableLoaded("table_persisted");
  assert.equal(ensured.ok, true);
  assert.equal(tableManager.tableSnapshot("table_persisted", "user_a").stateVersion, 44);

  const ws = fakeWs("persisted-ws");
  const joined = tableManager.join({ ws, userId: "user_a", tableId: "table_persisted", requestId: "join-1", nowTs: 10 });
  assert.equal(joined.ok, true);

  const ensuredAgain = await tableManager.ensureTableLoaded("table_persisted");
  assert.equal(ensuredAgain.ok, true);
  assert.equal(calls.reads, 1);
  assert.equal(calls.writes, 0);
});

test("lobby-materialized stub bootstraps persisted state on first real load", async () => {
  const calls = { reads: 0 };
  const tableId = "table_lobby_materialized_stub";
  const tableManager = createTableManager({
    tableBootstrapLoader: async ({ tableId: loadedTableId }) => {
      calls.reads += 1;
      assert.equal(loadedTableId, tableId);
      return {
        ok: true,
        table: {
          tableId: loadedTableId,
          tableStatus: "OPEN",
          tableMeta: { maxPlayers: 6, stakes: { sb: 1, bb: 2 } },
          coreState: {
            roomId: loadedTableId,
            maxSeats: 6,
            version: 12,
            members: [{ userId: "user_a", seat: 3 }],
            seats: { user_a: 3 },
            appliedRequestIds: [],
            pokerState: {
              handId: "h12",
              phase: "PREFLOP",
              turnUserId: "user_a",
              holeCardsByUserId: { user_a: ["As", "Kd"] }
            }
          },
          presenceByUserId: new Map([["user_a", { userId: "user_a", seat: 3, connected: false, lastSeenAt: null, expiresAt: null }]]),
          subscribers: new Set(),
          actionResultsByRequestId: new Map()
        }
      };
    }
  });

  const materialized = tableManager.materializeLobbyTable({
    tableId,
    tableMeta: { maxPlayers: 6, stakes: { sb: 1, bb: 2 } },
    nowMs: 100
  });
  assert.equal(materialized.ok, true);
  assert.equal(tableManager.tableSnapshot(tableId, "user_a").stateVersion, 0);
  assert.equal(tableManager.persistedPokerState(tableId).phase, "INIT");

  const ensured = await tableManager.ensureTableLoaded(tableId);
  assert.equal(ensured.ok, true);
  assert.equal(ensured.cached, false);
  assert.equal(tableManager.tableSnapshot(tableId, "user_a").stateVersion, 12);
  assert.equal(tableManager.persistedPokerState(tableId).phase, "PREFLOP");

  const ws = fakeWs("materialized-persisted-ws");
  const joined = tableManager.join({ ws, userId: "user_a", tableId, requestId: "join-materialized", nowTs: 10 });
  assert.equal(joined.ok, true);
  assert.deepEqual(memberPairs(joined.tableState.members), [["user_a", 3]]);

  const ensuredAgain = await tableManager.ensureTableLoaded(tableId);
  assert.equal(ensuredAgain.ok, true);
  assert.equal(calls.reads, 1);
});

test("bootstrap rejects missing table without creating synthetic room", async () => {
  const tableManager = createTableManager({
    tableBootstrapLoader: async () => ({ ok: false, code: "table_not_found", message: "table_not_found" })
  });

  const ensured = await tableManager.ensureTableLoaded("missing_table");
  assert.equal(ensured.ok, false);
  assert.equal(ensured.code, "table_not_found");
  assert.deepEqual(tableManager.tableState("missing_table").members, []);
  assert.equal(tableManager.tableSnapshot("missing_table", "user_m").stateVersion, 0);
});

test("bootstrap rejects invalid persisted state and blocks actions", async () => {
  const tableManager = createTableManager({
    tableBootstrapLoader: async () => ({ ok: false, code: "invalid_persisted_state", message: "invalid_persisted_state" })
  });

  const ensured = await tableManager.ensureTableLoaded("table_invalid");
  assert.equal(ensured.ok, false);
  assert.equal(ensured.code, "invalid_persisted_state");

  const action = tableManager.applyAction({
    tableId: "table_invalid",
    handId: "h1",
    userId: "user_x",
    requestId: "act-1",
    action: "CHECK"
  });
  assert.equal(action.accepted, false);
  assert.equal(action.reason, "table_not_found");
});


test("observer leave without tableId resolves subscribed table in observeOnlyJoin mode", async () => {
  const tableId = "table_observer_leave";
  const tableManager = createTableManager({
    maxSeats: 4,
    observeOnlyJoin: true,
    tableBootstrapLoader: async ({ tableId: loadedTableId }) => ({
      ok: true,
      table: {
        tableId: loadedTableId,
        coreState: {
          version: 1,
          roomId: loadedTableId,
          maxSeats: 4,
          appliedRequestIds: [],
          members: [{ userId: "seat_user", seat: 1 }],
          seats: { seat_user: 1 },
          pokerState: null
        },
        presenceByUserId: new Map([["seat_user", { userId: "seat_user", seat: 1, connected: true, lastSeenAt: 1, expiresAt: null }]]),
        subscribers: new Set(),
        actionResultsByRequestId: new Map()
      }
    })
  });

  const wsObserver = fakeWs("ws-observer-leave");
  const ensured = await tableManager.ensureTableLoaded(tableId);
  assert.equal(ensured.ok, true);

  const joined = tableManager.join({ ws: wsObserver, userId: "observer_user", tableId, requestId: "join-observer", nowTs: 10 });
  assert.equal(joined.ok, true);

  const left = tableManager.leave({ ws: wsObserver, userId: "observer_user", requestId: "leave-observer" });
  assert.equal(left.ok, true);
  assert.notDeepEqual(left.effects, [{ type: "noop", reason: "not_joined" }]);
  assert.deepEqual(memberPairs(left.tableState.members), [["seat_user", 1]]);
});

test("observeOnlyJoin observer lifecycle join->resync->leave stays non-mutating", async () => {
  const tableId = "table_observer_lifecycle";
  const tableManager = createTableManager({
    maxSeats: 4,
    observeOnlyJoin: true,
    tableBootstrapLoader: async ({ tableId: loadedTableId }) => ({
      ok: true,
      table: {
        tableId: loadedTableId,
        coreState: {
          version: 2,
          roomId: loadedTableId,
          maxSeats: 4,
          appliedRequestIds: [],
          members: [{ userId: "seat_user", seat: 1 }],
          seats: { seat_user: 1 },
          pokerState: null
        },
        presenceByUserId: new Map([["seat_user", { userId: "seat_user", seat: 1, connected: true, lastSeenAt: 1, expiresAt: null }]]),
        subscribers: new Set(),
        actionResultsByRequestId: new Map()
      }
    })
  });

  const ws = fakeWs("ws-observer-lifecycle");
  await tableManager.ensureTableLoaded(tableId);

  const joined = tableManager.join({ ws, userId: "obs_user", tableId, requestId: "join-obs", nowTs: 10 });
  assert.equal(joined.ok, true);
  assert.deepEqual(memberPairs(joined.tableState.members), [["seat_user", 1]]);

  const resynced = tableManager.resync({ ws, userId: "obs_user", tableId, nowTs: 11 });
  assert.equal(resynced.ok, true);
  assert.deepEqual(memberPairs(resynced.tableState.members), [["seat_user", 1]]);

  const left = tableManager.leave({ ws, userId: "obs_user", requestId: "leave-obs" });
  assert.equal(left.ok, true);
  assert.notDeepEqual(left.effects, [{ type: "noop", reason: "not_joined" }]);
  assert.deepEqual(memberPairs(left.tableState.members), [["seat_user", 1]]);
});

test("observeOnlyJoin seated member reconnect remains non-mutating and connected", async () => {
  const tableId = "table_seated_reconnect";
  const tableManager = createTableManager({
    maxSeats: 4,
    observeOnlyJoin: true,
    tableBootstrapLoader: async ({ tableId: loadedTableId }) => ({
      ok: true,
      table: {
        tableId: loadedTableId,
        coreState: {
          version: 3,
          roomId: loadedTableId,
          maxSeats: 4,
          appliedRequestIds: [],
          members: [{ userId: "seat_user", seat: 2 }],
          seats: { seat_user: 2 },
          pokerState: null
        },
        presenceByUserId: new Map([["seat_user", { userId: "seat_user", seat: 2, connected: false, lastSeenAt: null, expiresAt: null }]]),
        subscribers: new Set(),
        actionResultsByRequestId: new Map()
      }
    })
  });

  const ws = fakeWs("ws-seat-reconnect");
  await tableManager.ensureTableLoaded(tableId);

  const firstJoin = tableManager.join({ ws, userId: "seat_user", tableId, requestId: "join-seat-1", nowTs: 10 });
  assert.equal(firstJoin.ok, true);
  assert.deepEqual(memberPairs(firstJoin.tableState.members), [["seat_user", 2]]);

  const secondJoin = tableManager.join({ ws, userId: "seat_user", tableId, requestId: "join-seat-2", nowTs: 11 });
  assert.equal(secondJoin.ok, true);
  assert.equal(secondJoin.changed, false);
  assert.deepEqual(memberPairs(secondJoin.tableState.members), [["seat_user", 2]]);
});

test("public profile hydration queries only current UUID human seats and reuses fresh cache", async () => {
  const humanId = "00000000-0000-4000-8000-000000000101";
  const botId = "00000000-0000-4000-8000-000000000102";
  const tableId = "table_public_profiles";
  const calls = [];
  const tableManager = createTableManager({
    maxSeats: 4,
    publicProfileFreshMs: 60_000,
    publicProfileLoader: async (userIds) => {
      calls.push(userIds);
      return {
        [humanId]: {
          handle: "cosmic-panda-101",
          displayName: "Cosmic Panda 101",
          avatar: { type: "default", variant: "panda-pink" },
          bio: "must not survive"
        },
        [botId]: {
          handle: "bot-profile-102",
          displayName: "Bot Profile 102",
          avatar: { type: "default", variant: "fox-blue" }
        }
      };
    }
  });
  tableManager.restoreTableFromPersisted(tableId, {
    tableMeta: { maxPlayers: 3 },
    coreState: {
      version: 1,
      roomId: tableId,
      maxSeats: 3,
      members: [
        { userId: humanId, seat: 1 },
        { userId: botId, seat: 2 },
        { userId: "guest_user_3", seat: 3 }
      ],
      seats: { [humanId]: 1, [botId]: 2, guest_user_3: 3 },
      seatDetailsByUserId: {
        [humanId]: { isBot: false },
        [botId]: { isBot: true },
        guest_user_3: { isBot: false }
      },
      publicStacks: {},
      pokerState: null
    }
  });

  const nowMs = Date.now();
  const first = await tableManager.refreshPublicProfiles(tableId, { force: true, nowMs });
  const cached = await tableManager.refreshPublicProfiles(tableId, { nowMs: nowMs + 1 });
  const snapshot = tableManager.tableSnapshot(tableId, humanId);

  assert.equal(first.ok, true);
  assert.equal(cached.cached, true);
  assert.deepEqual(calls, [[humanId]]);
  assert.deepEqual(snapshot.seats.find((seat) => seat.userId === humanId)?.profile, {
    handle: "cosmic-panda-101",
    displayName: "Cosmic Panda 101",
    avatar: { type: "default", variant: "panda-pink" }
  });
  assert.equal("profile" in snapshot.seats.find((seat) => seat.userId === botId), false);
  assert.equal("profile" in snapshot.seats.find((seat) => seat.userId === "guest_user_3"), false);
  const realNow = Date.now;
  try {
    Date.now = () => nowMs + 60_001;
    assert.equal("profile" in tableManager.tableSnapshot(tableId, humanId).seats.find((seat) => seat.userId === humanId), false);
  } finally { Date.now = realNow; }

});

test("public profile hydration deduplicates refreshes and ignores results for an old seat fingerprint", async () => {
  const firstUserId = "00000000-0000-4000-8000-000000000201";
  const secondUserId = "00000000-0000-4000-8000-000000000202";
  const tableId = "table_public_profile_generation";
  const pending = [];
  const calls = [];
  const tableManager = createTableManager({
    maxSeats: 2,
    publicProfileTimeoutMs: 5_000,
    publicProfileLoader: (userIds) => {
      calls.push(userIds);
      return new Promise((resolve) => pending.push({ userIds, resolve }));
    }
  });
  const restoreUser = (userId) => tableManager.restoreTableFromPersisted(tableId, {
    coreState: {
      version: 1,
      roomId: tableId,
      maxSeats: 2,
      members: [{ userId, seat: 1 }],
      seats: { [userId]: 1 },
      seatDetailsByUserId: { [userId]: { isBot: false } },
      publicStacks: {},
      pokerState: null
    }
  });

  restoreUser(firstUserId);
  const firstRefresh = tableManager.refreshPublicProfiles(tableId, { force: true });
  const deduplicatedRefresh = tableManager.refreshPublicProfiles(tableId, { force: true });
  assert.equal(calls.length, 1);

  restoreUser(secondUserId);
  pending[0].resolve({
    [firstUserId]: {
      handle: "first-user-201",
      displayName: "First User 201",
      avatar: { type: "default", variant: "fox-blue" }
    }
  });
  await Promise.all([firstRefresh, deduplicatedRefresh]);
  assert.equal("profile" in tableManager.tableSnapshot(tableId, secondUserId).seats[0], false);

  const secondRefresh = tableManager.refreshPublicProfiles(tableId, { force: true });
  assert.equal(calls.length, 2);
  assert.deepEqual(calls[1], [secondUserId]);
  pending[1].resolve({
    [secondUserId]: {
      handle: "second-user-202",
      displayName: "Second User 202",
      avatar: { type: "default", variant: "orbit-green" }
    }
  });
  await secondRefresh;
  assert.equal(tableManager.tableSnapshot(tableId, secondUserId).seats[0].profile.handle, "second-user-202");
});

test("a stale profile failure cannot clear a newer seat fingerprint result", async () => {
  const firstUserId = "00000000-0000-4000-8000-000000000211";
  const secondUserId = "00000000-0000-4000-8000-000000000212";
  const tableId = "table_public_profile_stale_failure";
  const pending = [];
  const tableManager = createTableManager({
    maxSeats: 2,
    publicProfileTimeoutMs: 5_000,
    publicProfileLoader: (userIds) => new Promise((resolve, reject) => pending.push({ userIds, resolve, reject }))
  });
  const restoreUser = (userId) => tableManager.restoreTableFromPersisted(tableId, {
    coreState: {
      version: 1,
      roomId: tableId,
      maxSeats: 2,
      members: [{ userId, seat: 1 }],
      seats: { [userId]: 1 },
      seatDetailsByUserId: { [userId]: { isBot: false } },
      publicStacks: {},
      pokerState: null
    }
  });

  restoreUser(firstUserId);
  const staleRefresh = tableManager.refreshPublicProfiles(tableId, { force: true });
  restoreUser(secondUserId);
  const currentRefresh = tableManager.refreshPublicProfiles(tableId, { force: true });

  assert.deepEqual(pending.map(({ userIds }) => userIds), [[firstUserId], [secondUserId]]);
  pending[1].resolve({
    [secondUserId]: {
      handle: "second-user-212",
      displayName: "Second User 212",
      avatar: { type: "default", variant: "orbit-green" }
    }
  });
  await currentRefresh;
  pending[0].reject(new Error("stale_profile_read_failed"));
  await staleRefresh;

  const snapshot = tableManager.tableSnapshot(tableId, secondUserId);
  assert.equal(snapshot.seats[0].profile.handle, "second-user-212");
});

test("public profile failure and timeout return initials fallback without rejecting table state", async () => {
  const userId = "00000000-0000-4000-8000-000000000301";
  const tableId = "table_public_profile_failure";
  let loaded=false;
  const tableManager = createTableManager({
    maxSeats: 2,
    publicProfileTimeoutMs: 5,
    publicProfileLoader: async () => {
      if (!loaded) { loaded=true;return {[userId]:{handle:"safe-user-301",displayName:"Safe User",avatar:{type:"default",variant:"fox-blue"}}}; }
      return new Promise(() => {});
    }
  });
  tableManager.restoreTableFromPersisted(tableId, {
    coreState: {
      version: 1,
      roomId: tableId,
      maxSeats: 2,
      members: [{ userId, seat: 1 }],
      seats: { [userId]: 1 },
      seatDetailsByUserId: { [userId]: { isBot: false } },
      publicStacks: {},
      pokerState: null
    }
  });

  assert.equal((await tableManager.refreshPublicProfiles(tableId,{force:true})).ok,true);
  assert.equal(tableManager.tableSnapshot(tableId,userId).seats[0].profile.handle,"safe-user-301");
  const result = await tableManager.refreshPublicProfiles(tableId, { force: true });
  const snapshot = tableManager.tableSnapshot(tableId, userId);

  assert.equal(result.ok, false);
  assert.equal(result.fallback, true);
  assert.equal(result.reason, "public_profile_timeout");
  assert.equal("profile" in snapshot.seats[0], false);
  assert.equal(snapshot.members.length, 1);
});

test("supporterBadge flows into snapshot payload, clears on read without badge, and clears on occupant swap", async () => {
  const userA = "00000000-0000-4000-8000-000000000601";
  const userB = "00000000-0000-4000-8000-000000000602";
  const tableId = "table_supporter_badge";
  let badgeForA = "gold";
  const tableManager = createTableManager({
    maxSeats: 2,
    publicProfileLoader: async (userIds) => {
      if (userIds.includes(userA)) {
        return {
          [userA]: {
            handle: "user-a-601",
            displayName: "User A 601",
            avatar: { type: "default", variant: "panda-pink" },
            supporterBadge: badgeForA
          }
        };
      }
      return {
        [userB]: {
          handle: "user-b-602",
          displayName: "User B 602",
          avatar: { type: "default", variant: "fox-blue" },
          supporterBadge: "invalid_tier"
        }
      };
    }
  });
  const seatUser = (userId) => tableManager.restoreTableFromPersisted(tableId, {
    coreState: {
      version: 1,
      roomId: tableId,
      maxSeats: 2,
      members: [{ userId, seat: 1 }],
      seats: { [userId]: 1 },
      seatDetailsByUserId: { [userId]: { isBot: false } },
      publicStacks: {},
      pokerState: null
    }
  });

  seatUser(userA);
  await tableManager.refreshPublicProfiles(tableId, { force: true });
  const withBadge = buildStateSnapshotPayload({ tableSnapshot: tableManager.tableSnapshot(tableId, userA), userId: userA });
  assert.equal(withBadge.public.seats[0].profile.supporterBadge, "gold");

  badgeForA = null;
  await tableManager.refreshPublicProfiles(tableId, { force: true });
  const clearedRead = buildStateSnapshotPayload({ tableSnapshot: tableManager.tableSnapshot(tableId, userA), userId: userA });
  assert.equal("supporterBadge" in clearedRead.public.seats[0].profile, false);

  badgeForA = "silver";
  await tableManager.refreshPublicProfiles(tableId, { force: true });
  assert.equal(tableManager.tableSnapshot(tableId, userA).seats[0].profile.supporterBadge, "silver");

  seatUser(userB);
  assert.equal("profile" in tableManager.tableSnapshot(tableId, userB).seats[0], false);
  await tableManager.refreshPublicProfiles(tableId, { force: true });
  const swapped = buildStateSnapshotPayload({ tableSnapshot: tableManager.tableSnapshot(tableId, userB), userId: userB });
  assert.equal(swapped.public.seats[0].profile.handle, "user-b-602");
  assert.equal("supporterBadge" in swapped.public.seats[0].profile, false);
});

test("projects full current-user table ids from authoritative runtime membership", () => {
  const userId = "user-account-001";
  const tableId = "table-full-runtime-identifier-4f2a";
  const tableManager = createTableManager({ maxSeats: 6 });

  tableManager.restoreTableFromPersisted(tableId, {
    tableStatus: "OPEN",
    tableMeta: { maxPlayers: 6, buyIn: 500, stakes: { sb: 5, bb: 10 } },
    coreState: {
      version: 42,
      roomId: tableId,
      maxSeats: 6,
      members: [
        { userId, seat: 2 },
        { userId: "unrelated-user", seat: 3 }
      ],
      seats: { [userId]: 2, "unrelated-user": 3 },
      seatDetailsByUserId: {
        [userId]: { isBot: false },
        "unrelated-user": { isBot: false }
      },
      publicStacks: { [userId]: 980, "unrelated-user": 700 },
      pokerState: {
        tableId,
        phase: "FLOP",
        seats: [
          { userId, seatNo: 2, status: "ACTIVE" },
          { userId: "unrelated-user", seatNo: 3, status: "ACTIVE" }
        ],
        stacks: { [userId]: 980, "unrelated-user": 700 }
      }
    }
  });

  tableManager.restoreTableFromPersisted("table-bot-only", {
    tableMeta: { maxPlayers: 6, buyIn: 500, stakes: { sb: 5, bb: 10 } },
    coreState: {
      version: 3,
      roomId: "table-bot-only",
      maxSeats: 6,
      members: [{ userId: "bot-only-user", seat: 1 }],
      seats: { "bot-only-user": 1 },
      seatDetailsByUserId: { "bot-only-user": { isBot: true } },
      publicStacks: { "bot-only-user": 500 },
      pokerState: null
    }
  });

  assert.deepEqual(tableManager.projectUserTables(userId), {
    inPoker: true,
    tables: [{
      tableId,
      status: "OPEN",
      seatNo: 2,
      seatStatus: "ACTIVE",
      stack: 980,
      stakes: { sb: 5, bb: 10 },
      maxPlayers: 6,
      stateVersion: 42,
      handStatus: "FLOP"
    }]
  });
  assert.equal(tableManager.projectUserTables("missing-user").inPoker, false);
  assert.deepEqual(tableManager.projectUserTables("missing-user").tables, []);
});

test("projects a deferred leave while its authoritative seat and stack await cash-out", () => {
  const userId = "user-deferred-leave-001";
  const tableId = "4c5d94ad-72c8-4054-9cf2-ac0220f904d7";
  const tableManager = createTableManager({ maxSeats: 6 });

  tableManager.restoreTableFromPersisted(tableId, {
    tableStatus: "OPEN",
    tableMeta: { maxPlayers: 6, buyIn: 100, stakes: { sb: 1, bb: 2 } },
    coreState: {
      version: 42,
      roomId: tableId,
      maxSeats: 6,
      members: [{ userId, seat: 2 }, { userId: "other-user", seat: 3 }],
      seats: { [userId]: 2, "other-user": 3 },
      seatDetailsByUserId: {
        [userId]: { isBot: false },
        "other-user": { isBot: false }
      },
      publicStacks: { [userId]: 100, "other-user": 700 },
      pokerState: {
        tableId,
        phase: "FLOP",
        seats: [
          { userId, seatNo: 2, status: "ACTIVE", isBot: false },
          { userId: "other-user", seatNo: 3, status: "ACTIVE", isBot: false }
        ],
        stacks: { [userId]: 100, "other-user": 700 },
        leftTableByUserId: {}
      }
    }
  });

  const deferredState = {
    tableId,
    phase: "FLOP",
    seats: [
      { userId, seatNo: 2, status: "ACTIVE", isBot: false },
      { userId: "other-user", seatNo: 3, status: "ACTIVE", isBot: false }
    ],
    stacks: { [userId]: 100, "other-user": 700 },
    leftTableByUserId: { [userId]: true }
  };
  const reload = (pokerState, version) => tableManager.restoreTableFromPersisted(tableId, {
    tableStatus: "OPEN", tableMeta: { maxPlayers: 6, buyIn: 100, stakes: { sb: 1, bb: 2 } },
    coreState: { version, roomId: tableId, maxSeats: 6,
      members: [{ userId: "other-user", seat: 3 }], seats: { "other-user": 3 },
      seatDetailsByUserId: { "other-user": { isBot: false } },
      publicStacks: pokerState.stacks, pokerState }
  });
  reload(deferredState, 43);

  assert.deepEqual(tableManager.projectUserTables(userId), {
    inPoker: true,
    tables: [{
      tableId,
      status: "OPEN",
      seatNo: 2,
      seatStatus: "ACTIVE",
      stack: 100,
      stakes: { sb: 1, bb: 2 },
      maxPlayers: 6,
      stateVersion: 43,
      handStatus: "FLOP",
      leaving: true
    }]
  });

  reload({ tableId, phase: "HAND_DONE",
    seats: [{ userId: "other-user", seatNo: 3, status: "ACTIVE", isBot: false }],
    stacks: { "other-user": 700 }, leftTableByUserId: { [userId]: true } }, 44);

  assert.deepEqual(tableManager.projectUserTables(userId), {
    inPoker: false,
    tables: []
  });
});

test("materialized table keeps its configured buy-in immutable", () => {
  const tableManager = createTableManager({ maxSeats: 6, defaultBuyIn: null });
  const first = tableManager.materializeLobbyTable({
    tableId: "table-buy-in-immutable",
    tableMeta: { maxPlayers: 6, buyIn: 500, stakes: { sb: 1, bb: 2 } }
  });
  assert.equal(first.ok, true);
  assert.equal(tableManager.tableMeta("table-buy-in-immutable").buyIn, 500);
  assert.deepEqual(tableManager.tableMeta("table-buy-in-immutable").stakes, { sb: 5, bb: 10 });

  const changed = tableManager.materializeLobbyTable({
    tableId: "table-buy-in-immutable",
    tableMeta: { maxPlayers: 6, buyIn: 100 }
  });
  assert.equal(changed.ok, false);
  assert.equal(changed.code, "buy_in_immutable");
  assert.equal(tableManager.tableMeta("table-buy-in-immutable").buyIn, 500);
});

test("beginTableRetirement claims only unloaded ids and rejects materialization fail-closed", async () => {
  const tableManager = createTableManager({ maxSeats: 6 });

  // Load one table so it is resident in the runtime.
  tableManager.materializeLobbyTable({ tableId: "loaded-table" });

  const retirement = tableManager.beginTableRetirement(["loaded-table", "candidate-table"]);
  assert.deepEqual(retirement.skipped, ["loaded-table"]);
  assert.deepEqual(retirement.claimed, ["candidate-table"]);

  assert.equal(tableManager.isTableRetiring("candidate-table"), true);
  assert.equal(tableManager.isTableRetiring("loaded-table"), false);

  // Materializing a retiring id must fail closed through the public path that
  // reaches the central ensureTable choke-point.
  assert.throws(() => tableManager.materializeLobbyTable({ tableId: "candidate-table" }), (error) => {
    assert.equal(error.code, "table_retiring");
    return true;
  });

  // ensureTableLoaded must fail closed as well.
  const loaded = await tableManager.ensureTableLoaded("candidate-table");
  assert.equal(loaded.ok, false);
  assert.equal(loaded.code, "table_retiring");

  // Release clears the claim so the id can be materialized again.
  tableManager.endTableRetirement(["candidate-table"]);
  assert.equal(tableManager.isTableRetiring("candidate-table"), false);
  const materialized = tableManager.materializeLobbyTable({ tableId: "candidate-table" });
  assert.equal(materialized.ok, true);
});

test("beginTableRetirement skips ids with an in-flight persisted bootstrap", async () => {
  let releaseBootstrap;
  const bootstrapGate = new Promise((resolve) => { releaseBootstrap = resolve; });
  const tableManager = createTableManager({
    maxSeats: 6,
    tableBootstrapLoader: async () => {
      await bootstrapGate;
      return { ok: true, table: { coreState: { version: 0, roomId: "bootstrap-table", maxSeats: 6, members: [] } } };
    }
  });

  const bootstrapPromise = tableManager.ensureTableLoaded("bootstrap-table");
  await new Promise((resolve) => setTimeout(resolve, 0));

  const retirement = tableManager.beginTableRetirement(["bootstrap-table"]);
  assert.deepEqual(retirement.claimed, []);
  assert.deepEqual(retirement.skipped, ["bootstrap-table"]);

  releaseBootstrap();
  await bootstrapPromise;
});


test("settled funding requires a fresh enabled tier and both provisioned pools, using the exact resulting class", () => {
  const snapshot = { schemaBacked: true, expiresAtMs: 30_000, tiers: {
    100: { enabled: true, provisioned: { NORMAL: true, SLOW: true } }
  } };
  const resolve = (changes = {}) => resolveSettledBotFundingSystemKey({
    snapshot, buyIn: 100, nowMs: 100, ...changes
  });
  assert.equal(resolve(), "POKER_BOT_BANKROLL_100");
  assert.equal(resolve({ effectiveRestricted: true }), null);
  assert.equal(resolve({ tableMarkerTransition: true }), "POKER_BOT_SLOW_BANKROLL_100");
  assert.equal(resolve({ isSlowOnly: true }), "POKER_BOT_SLOW_BANKROLL_100");
  assert.equal(resolve({ isSlowOnly: true, tableMarkerTransition: true, lifecycleKind: "CONTINUOUS_BOT" }), "POKER_BOT_BANKROLL_100");
  snapshot.tiers[100].enabled = false;
  assert.equal(resolve(), null);
  snapshot.tiers[100].enabled = true;
  snapshot.tiers[100].provisioned.SLOW = false;
  assert.equal(resolve(), null);
  assert.equal(resolve({ tableMarkerTransition: true }), null);
  snapshot.tiers[100].provisioned.SLOW = true;
  assert.equal(resolve({ nowMs: 30_001 }), null);
  assert.equal(resolve({ snapshot: null }), null);
  assert.equal(resolve({ snapshot: { schemaBacked: false, expiresAtMs: 30_000 } }), null);
});

test("settled funding snapshot fails closed when tier policy schema is absent", async () => {
  const queries = [];
  const snapshot = await readSettledBotFundingSnapshot({ unsafe: async (sql) => {
    queries.push(sql);
    return [{ available: false }];
  } }, { nowMs: 100 });
  assert.equal(snapshot.schemaBacked, false);
  assert.equal(queries.length, 1);
  assert.deepEqual(decideSettledBotFunding({ snapshot, buyIn: 100, nowMs: 200 }), { known: true, allowed: false, systemKey: null, reason: "tier_policy_schema_unavailable" });
  assert.equal(resolveSettledBotFundingSystemKey({ snapshot, buyIn: 100, nowMs: 200 }), null);
});


test("settled funding snapshot reads enabled state and both actual pool accounts", async () => {
  const snapshot = await readSettledBotFundingSnapshot({ unsafe: async (sql, params) => {
    if (sql.includes("to_regclass")) return [{ available: true }];
    if (sql.includes("poker_bot_tier_policy")) return [100, 500, 1000].map((buy_in) => ({
      buy_in, enabled: buy_in !== 500, revision: 1,
      normal_refill_threshold_ch: 1, normal_refill_amount_ch: 10,
      slow_refill_threshold_ch: 1, slow_refill_amount_ch: 10
    }));
    if (sql.includes("system_key")) return params[0].map((system_key) => ({ system_key }));
    throw new Error("unexpected query");
  } }, { nowMs: 100 });
  assert.equal(snapshot.schemaBacked, true);
  assert.equal(snapshot.expiresAtMs, 30_100);
  assert.equal(resolveSettledBotFundingSystemKey({ snapshot, buyIn: 1000, nowMs: 200 }), "POKER_BOT_BANKROLL_1000");
  assert.equal(resolveSettledBotFundingSystemKey({ snapshot, buyIn: 1000, isSlowOnly: true, nowMs: 200 }), "POKER_BOT_SLOW_BANKROLL_1000");
  assert.equal(resolveSettledBotFundingSystemKey({ snapshot, buyIn: 100, nowMs: 200 }), "POKER_BOT_BANKROLL_100");
  assert.equal(resolveSettledBotFundingSystemKey({ snapshot, buyIn: 500, nowMs: 200 }), null);
});


test("settled funding cache observes live tier disable on its next existing refresh and expires closed", async () => {
  let enabled = true;
  const transaction = () => ({ unsafe: async (sql, params) => {
    if (sql.includes("to_regclass")) return [{ available: true }];
    if (sql.includes("poker_bot_tier_policy")) return [{ buy_in: 1000, enabled, revision: enabled ? 1 : 2,
      normal_refill_threshold_ch: 1, normal_refill_amount_ch: 10,
      slow_refill_threshold_ch: 1, slow_refill_amount_ch: 10 }];
    if (sql.includes("system_key")) return params[0].map((system_key) => ({ system_key }));
    throw new Error("unexpected query");
  } });
  const cached = await readSettledBotFundingSnapshot(transaction(), { nowMs: 0 });
  enabled = false;
  assert.equal(resolveSettledBotFundingSystemKey({ snapshot: cached, buyIn: 1000, nowMs: 24_999 }), "POKER_BOT_BANKROLL_1000");
  const refreshed = await readSettledBotFundingSnapshot(transaction(), { nowMs: 25_000 });
  assert.equal(resolveSettledBotFundingSystemKey({ snapshot: refreshed, buyIn: 1000, nowMs: 25_001 }), null);
  assert.equal(resolveSettledBotFundingSystemKey({ snapshot: cached, buyIn: 1000, nowMs: 30_001 }), null);
});

test("Single Player tableManager.join requires authoritative seat and rejects non-authoritative join", async () => {
  const manager = createTableManager({ maxSeats: 6 });
  const table = manager.materializeLobbyTable({ tableId: "sp-table-join-test", tableMeta: { isSinglePlayer: true } });
  assert.equal(table.ok, true);
  assert.equal(manager.tableMeta("sp-table-join-test")?.isSinglePlayer, true);

  const fakeWs = {};
  // Attempt non-authoritative join without authoritativeSeatNo
  const nonAuth = manager.join({
    ws: fakeWs,
    userId: "human_unauthorized",
    tableId: "sp-table-join-test",
    requestId: "join-req-1"
  });
  assert.equal(nonAuth.ok, false);
  assert.equal(nonAuth.code, "single_player_authoritative_required");

  // Legitimate authoritative join with authoritativeSeatNo
  const auth = manager.join({
    ws: fakeWs,
    userId: "human_owner",
    tableId: "sp-table-join-test",
    requestId: "join-req-2",
    authoritativeSeatNo: 1,
    buyIn: 500
  });
  assert.equal(auth.ok, true);

  // Second human attempting to join Single Player table must be rejected
  const fakeWs2 = {};
  const secondHuman = manager.join({
    ws: fakeWs2,
    userId: "human_second",
    tableId: "sp-table-join-test",
    requestId: "join-req-3",
    authoritativeSeatNo: 2,
    buyIn: 500
  });
  assert.equal(secondHuman.ok, false);
  assert.equal(secondHuman.code, "single_player_human_conflict");
});

test('privacy quarantine blocks materialization and mutations until canonical restore is explicitly released',async()=>{
 const manager=createTableManager();
 const tableId='privacy-quarantine';
 manager.join({tableId,userId:'peer',buyIn:100});
 manager.blockTableMutations(tableId);
 assert.equal(manager.isTableMutationBlocked(tableId),true);
 assert.equal((await manager.ensureTableLoaded(tableId)).code,'table_resync_required');
 assert.equal(manager.bootstrapHand(tableId).code,"table_resync_required");
 const core={members:[],seats:{},appliedRequestIds:[],maxSeats:4};
 assert.equal(manager.restoreTableFromPersisted(tableId,{coreState:{...core,version:10}}).ok,true);
 assert.equal(manager.restoreTableFromPersisted(tableId,{coreState:{...core,version:9}}).reason,'stale_persisted_restore');
 manager.unblockTableMutations(tableId);
 assert.equal(manager.isTableMutationBlocked(tableId),false);
});
