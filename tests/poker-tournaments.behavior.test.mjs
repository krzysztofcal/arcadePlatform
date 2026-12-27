import assert from "node:assert/strict";
import { test as nodeTest } from "node:test";
import { readFile } from "node:fs/promises";
import "./_setup/xp-test-env.mjs";
import { fixture, installTournamentRefill, U } from "./_setup/poker-tournament-fixture.mjs";
import { createPersistedStateWriter } from "../ws-server/poker/persistence/persisted-state-writer.mjs";
import { createTournamentRuntime } from "../ws-server/poker/runtime/tournament-runtime.mjs";
import * as tournamentDb from "../netlify/functions/_shared/poker-tournaments.mjs";
import { registerTournamentTable, unregisterTournamentTable, setTournamentHandRecorder, tournamentHandRecorder } from "../ws-server/poker/runtime/tournament-registry.mjs";
import { postTransaction as realPostTransaction, postTournamentRefund } from "../netlify/functions/_shared/chips-ledger.mjs";
import { applySeatsAndStacksToState, makeBotUserId } from "../shared/poker-domain/bots.mjs";
import { executeInactiveCleanup } from "../shared/poker-domain/inactive-cleanup.mjs";
const {
  cancelSlot, cancelTournament, ensureNextSlot, finishTournamentByChips, handleTournamentAccountDeletion, listTournamentWork,
  markTournamentTableClosed, recordTournamentSettledHand, startTournament, escrowKey, payoutTournament, readTournamentSummary, registerForTournament, unregisterFromTournament,
} = tournamentDb;

const test = (name, fn) => nodeTest(name, { timeout: 60_000 }, fn);

// The client sends the start time it registers for (contract): the earliest REGISTERING slot here.
const openSlotAt = async (tx) => {
  const [row] = await tx.unsafe("select slot_at from public.poker_tournaments where state = 'REGISTERING' order by slot_at limit 1");
  return row ? new Date(row.slot_at).toISOString() : new Date(0).toISOString();
};

test("register charges the entry once per request key, refuses a second registration and refunds on unregister", async () => {
  const f = await fixture();
  const t = await f.setOpenSlot();
  const reg = await f.run(async (tx) => registerForTournament(tx, { slotAt: await openSlotAt(tx), userId: U(1), requestKey: "req-aaaa-1" }, f.deps));
  assert.equal(reg.tournamentId, t.id);
  const replay = await f.run(async (tx) => registerForTournament(tx, { slotAt: await openSlotAt(tx), userId: U(1), requestKey: "req-aaaa-1" }, f.deps));
  assert.deepEqual(replay, reg, "same request key returns the stored result");
  assert.equal(await f.bal(U(1)), 900); assert.equal(await f.bal(escrowKey(t.id)), 100);
  await assert.rejects(f.run(async (tx) => registerForTournament(tx, { slotAt: await openSlotAt(tx), userId: U(1), requestKey: "req-aaaa-2" }, f.deps)), { code: "already_registered" });
  const un = await f.run((tx) => unregisterFromTournament(tx, { userId: U(1), requestKey: "req-un-01", entryId: reg.entryId }, f.deps));
  assert.equal(un.refunded, true);
  assert.equal(await f.bal(U(1)), 1000); assert.equal(await f.bal(escrowKey(t.id)), 0);
  // An old unregister replays its result and cannot touch a newer registration (Q11 re-register pays again).
  const again = await f.run(async (tx) => registerForTournament(tx, { slotAt: await openSlotAt(tx), userId: U(1), requestKey: "req-aaaa-3" }, f.deps));
  await f.run((tx) => unregisterFromTournament(tx, { userId: U(1), requestKey: "req-un-01", entryId: reg.entryId }, f.deps));
  assert.equal(await f.bal(U(1)), 900);
  const [row] = (await f.db.query("select attempt, state from public.poker_tournament_entries where id = $1", [again.entryId])).rows;
  assert.deepEqual(row, { attempt: 2, state: "ACTIVE" });
});

test("a 7th person opens a parallel table with its own escrow; insufficient funds and closed windows are refused", async () => {
  const f = await fixture({ users: 8 });
  const t = await f.setOpenSlot();
  await f.db.query("update public.chips_accounts set balance = 50 where user_id = $1", [U(8)]);
  const regs = [];
  for (let i = 1; i <= 7; i += 1) regs.push(await f.run(async (tx) => registerForTournament(tx, { slotAt: await openSlotAt(tx), userId: U(i), requestKey: `r-${i}-xxxxxx` }, f.deps)));
  assert.equal(new Set(regs.slice(0, 6).map((r) => r.tournamentId)).size, 1);
  assert.notEqual(regs[6].tournamentId, t.id);
  assert.equal(await f.bal(escrowKey(t.id)), 600); assert.equal(await f.bal(escrowKey(regs[6].tournamentId)), 100);
  await assert.rejects(f.run(async (tx) => registerForTournament(tx, { slotAt: await openSlotAt(tx), userId: U(8), requestKey: "r-8-xxxxxx" }, f.deps)), { code: "insufficient_funds" });
  // Registration closes at the slot time (DB clock), even while the state still says REGISTERING.
  await f.setOpenSlot(-1);
  await assert.rejects(f.run(async (tx) => registerForTournament(tx, { slotAt: await openSlotAt(tx), userId: U(1), requestKey: "r-late-xxxx" }, f.deps)), { code: "tournament_closed" });
});

test("register charges only for the start time the player chose; an old unregister key cannot cancel another entry", async () => {
  const f = await fixture();
  const t = await f.setOpenSlot();
  await assert.rejects(f.run((tx) => registerForTournament(tx, { userId: U(1), requestKey: "w-1-xxxxxx", slotAt: "2020-01-01T00:00:00.000Z" }, f.deps)), { code: "tournament_closed" });
  assert.equal(await f.bal(U(1)), 1000);
  const a = await f.run(async (tx) => registerForTournament(tx, { slotAt: await openSlotAt(tx), userId: U(1), requestKey: "w-2-xxxxxx" }, f.deps));
  await f.run((tx) => unregisterFromTournament(tx, { userId: U(1), requestKey: "w-un-xxxxx", entryId: a.entryId }, f.deps));
  const b = await f.run(async (tx) => registerForTournament(tx, { slotAt: await openSlotAt(tx), userId: U(1), requestKey: "w-3-xxxxxx" }, f.deps));
  await assert.rejects(f.run((tx) => unregisterFromTournament(tx, { userId: U(1), requestKey: "w-un-xxxxx", entryId: b.entryId }, f.deps)), { code: "request_key_reused" });
  assert.equal(await f.bal(U(1)), 900);
});

test("registration is refused while paused for a release or when the switch is off", async () => {
  const f = await fixture();
  await f.setOpenSlot();
  await f.db.exec("update private.tournament_runtime set registration_paused = true");
  await assert.rejects(f.run(async (tx) => registerForTournament(tx, { slotAt: await openSlotAt(tx), userId: U(1), requestKey: "req-pause-1" }, f.deps)), { code: "tournament_on_hold" });
  await f.db.exec("update private.tournament_runtime set registration_paused = false; update private.tournament_settings set enabled = false");
  await assert.rejects(f.run(async (tx) => registerForTournament(tx, { slotAt: await openSlotAt(tx), userId: U(1), requestKey: "req-off-01" }, f.deps)), { code: "not_enabled" });
});

test("slot times must be whole seconds", async () => {
  const f = await fixture();
  await assert.rejects(f.db.query(`insert into public.poker_tournaments(slot_at, registration_opens_at, rules)
    select date_trunc('second', now()) + interval '10 minutes 0.5 seconds', now(), rules_template from private.tournament_settings`));
});

// A single PGlite session cannot race JOIN. Inject PostgreSQL's NOWAIT error
// on the batch lock and verify that no earlier ledger call was attempted.
async function assertWalletConflict(f, expectedUsers, operation) {
  let posts = 0;
  const deps = { postTransaction: async input => { posts++; return f.deps.postTransaction(input); } };
  await assert.rejects(f.run(async tx => {
    const unsafe = tx.unsafe;
    tx.unsafe = async (q, args) => {
      if (/chips_accounts/i.test(q) && /for update nowait/i.test(q) && Array.isArray(args[0])) {
        assert.deepEqual([...args[0]].sort(), expectedUsers);
        throw Object.assign(new Error("wallet busy"), { code: "55P03" });
      }
      return unsafe(q, args);
    };
    return operation(tx, deps);
  }), { code: "55P03" });
  assert.equal(posts, 0);
}

test("cancelling a slot refunds every person once and is idempotent", async () => {
  const f = await fixture();
  const t = await f.setOpenSlot();
  for (let i = 1; i <= 3; i += 1) await f.run(async (tx) => registerForTournament(tx, { slotAt: await openSlotAt(tx), userId: U(i), requestKey: `c-${i}-xxxxxx` }, f.deps));
  await assertWalletConflict(f, [U(1), U(2), U(3)], (tx, deps) => cancelSlot(tx, { slotAt: t.slot_at, reason: "maintenance" }, deps));
  const first = await f.run((tx) => cancelSlot(tx, { slotAt: t.slot_at, reason: "maintenance" }, f.deps));
  const second = await f.run((tx) => cancelSlot(tx, { slotAt: t.slot_at, reason: "maintenance" }, f.deps));
  assert.deepEqual(first, { cancelled: 1, refunded: 3 }); assert.deepEqual(second, { cancelled: 0, refunded: 0 });
  for (let i = 1; i <= 3; i += 1) assert.equal(await f.bal(U(i)), 1000);
  assert.equal(await f.bal(escrowKey(t.id)), 0);
});

test("payout pays the immutable result once, shares tied places, sends bot and deleted-account prizes to the house, and empties the escrow", async ctx => {
  const f = await fixture();
  const { t, res } = await startedTournament(f, 4);
  const settle = await handWriter(ctx, f, t, res.tableId);
  // U(1) wins, U(2) and U(3) share 2nd. Deletion redirects the first prize.
  await settle("final", [3000, 1600, 1600, 900, 1200, 700], [9000, 0, 0, 0, 0, 0]);
  await f.db.query("update public.poker_tournament_entries set account_deleted = true where user_id = $1", [U(1)]);
  const houseBefore = await f.bal("POKER_BOT_BANKROLL");
  // The house is paid first. Both human runners-up must be reserved before that credit.
  await assertWalletConflict(f, [U(2), U(3)], (tx, deps) => payoutTournament(tx, { tournamentId: t.id }, deps));
  assert.equal(await f.bal("POKER_BOT_BANKROLL"), houseBefore);
  const paid = await f.run((tx) => payoutTournament(tx, { tournamentId: t.id }, f.deps));
  assert.equal(paid.paid, 3);
  assert.equal(await f.bal(U(2)), 900 + 105); assert.equal(await f.bal(U(3)), 900 + 105);
  const tied = (await f.db.query("select place, shared_places from public.poker_tournament_entries where user_id = any($1::uuid[])", [[U(2), U(3)]])).rows;
  assert.deepEqual(tied, [{ place: 2, shared_places: 2 }, { place: 2, shared_places: 2 }]);
  assert.equal(await f.bal("POKER_BOT_BANKROLL"), houseBefore + 390);
  assert.equal(await f.bal(escrowKey(t.id)), 0);
  assert.deepEqual(await f.run((tx) => payoutTournament(tx, { tournamentId: t.id }, f.deps)), { ok: true, alreadyPaid: true });
  assert.equal(await f.bal(U(2)), 1005, "paid once");
  assert.equal(await f.bal(U(1)), 900, "a deleted account gets no prize");
  assert.equal((await f.db.query("select state from public.poker_tournaments where id = $1", [t.id])).rows[0].state, "FINISHED");
});

test("payout refuses a result that does not match the entries (swapped seats, missing participant)", async () => {
  const f = await fixture();
  // This test feeds several bad results to one tournament; the immutability trigger (tested separately) is off here.
  await f.db.exec("alter table public.poker_tournaments disable trigger poker_tournaments_guard_trg");
  const t = await f.setOpenSlot();
  for (let i = 1; i <= 2; i += 1) await f.run(async (tx) => registerForTournament(tx, { slotAt: await openSlotAt(tx), userId: U(i), requestKey: `m-${i}-xxxxxx` }, f.deps));
  await f.db.query("update public.poker_tournament_entries set seat_no = case when user_id = $2 then 1 else 2 end where tournament_id = $1", [t.id, U(1)]);
  const e = (await f.db.query("select participant_id::text p, seat_no from public.poker_tournament_entries where tournament_id = $1 order by seat_no", [t.id])).rows;
  for (const standings of [
    [{ participantId: e[0].p, seatNo: 2, place: 1, sharedPlaces: 1 }, { participantId: e[1].p, seatNo: 1, place: 2, sharedPlaces: 1 }],
    [{ participantId: e[0].p, seatNo: 1, place: 1, sharedPlaces: 1 }],
    [{ participantId: e[0].p, seatNo: 1, place: 1, sharedPlaces: 1 }, { participantId: e[1].p, seatNo: 2, place: 3, sharedPlaces: 1 }],
  ]) {
    await f.db.query("update public.poker_tournaments set state = 'FINISHING', result = $2::jsonb where id = $1", [t.id, JSON.stringify({ standings })]);
    await assert.rejects(f.run((tx) => payoutTournament(tx, { tournamentId: t.id }, f.deps)), { code: "tournament_result_mismatch" });
  }
  assert.equal(await f.bal(escrowKey(t.id)), 200, "nothing moved");
});

test("payout refuses entries without a seat and results that contradict places persisted at elimination", async () => {
  const f = await fixture();
  // This test feeds several bad results to one tournament; the immutability trigger (tested separately) is off here.
  await f.db.exec("alter table public.poker_tournaments disable trigger poker_tournaments_guard_trg");
  const t = await f.setOpenSlot();
  for (let i = 1; i <= 3; i += 1) await f.run(async (tx) => registerForTournament(tx, { slotAt: await openSlotAt(tx), userId: U(i), requestKey: `z-${i}-xxxxxx` }, f.deps));
  const e = (await f.db.query("select participant_id::text p, user_id from public.poker_tournament_entries where tournament_id = $1 order by created_at", [t.id])).rows;
  const ok = [
    { participantId: e[0].p, seatNo: 1, place: 1, sharedPlaces: 1 },
    { participantId: e[1].p, seatNo: 2, place: 2, sharedPlaces: 1 },
    { participantId: e[2].p, seatNo: 3, place: 3, sharedPlaces: 1 },
  ];
  await f.db.query("update public.poker_tournaments set state = 'FINISHING', result = $2::jsonb where id = $1", [t.id, JSON.stringify({ standings: ok })]);
  // Seat missing in the database (result says 0).
  await f.db.query("update public.poker_tournament_entries set seat_no = case user_id when $2 then 1 when $3 then 2 else null end where tournament_id = $1", [t.id, U(1), U(2)]);
  const zero = ok.map((x, i) => (i === 2 ? { ...x, seatNo: 0 } : x));
  await f.db.query("update public.poker_tournaments set result = $2::jsonb where id = $1", [t.id, JSON.stringify({ standings: zero })]);
  await assert.rejects(f.run((tx) => payoutTournament(tx, { tournamentId: t.id }, f.deps)), { code: "tournament_result_mismatch" });
  // Seats fine, but player 2 was persisted 3rd at elimination and the result swaps 2nd and 3rd.
  await f.db.query("update public.poker_tournament_entries set seat_no = case user_id when $2 then 1 when $3 then 2 else 3 end where tournament_id = $1", [t.id, U(1), U(2)]);
  await f.db.query("update public.poker_tournament_entries set place = 3, shared_places = 1 where user_id = $1", [U(2)]);
  await f.db.query("update public.poker_tournament_entries set place = 2, shared_places = 1 where user_id = $1", [U(3)]);
  await f.db.query("update public.poker_tournaments set result = $2::jsonb where id = $1", [t.id, JSON.stringify({ standings: ok })]);
  await assert.rejects(f.run((tx) => payoutTournament(tx, { tournamentId: t.id }, f.deps)), { code: "tournament_result_mismatch" });
  assert.equal(await f.bal(escrowKey(t.id)), 300, "nothing moved");
});

test("one pending slot at a time and one pending registration per person, even after a cycle change", async () => {
  const f = await fixture();
  const t = await f.setOpenSlot(240);
  await f.run(async (tx) => registerForTournament(tx, { slotAt: await openSlotAt(tx), userId: U(1), requestKey: "y-1-xxxxxx" }, f.deps));
  await f.db.exec("update private.tournament_settings set cycle_minutes = 1");
  const kept = await f.run((tx) => ensureNextSlot(tx));
  assert.equal(new Date(kept).getTime(), new Date(t.slot_at).getTime(), "the existing pending slot is kept, no competing one");
  assert.equal(Number((await f.db.query("select count(*) n from public.poker_tournaments")).rows[0].n), 1);
  // A pending SCHEDULED slot is opened on time by the sweep.
  await f.db.query("update public.poker_tournaments set state = 'SCHEDULED' where id = $1", [t.id]);
  await f.run((tx) => ensureNextSlot(tx));
  assert.equal((await f.db.query("select state from public.poker_tournaments where id = $1", [t.id])).rows[0].state, "REGISTERING");
  // Simulate an older competing slot that already exists: registering again is refused.
  await f.db.query(`insert into public.poker_tournaments(slot_at, table_index, registration_opens_at, state, rules)
    select date_trunc('second', now()) + interval '60 seconds', 0, now() - interval '1 minute', 'REGISTERING', rules_template from private.tournament_settings`);
  await f.db.query("insert into public.chips_accounts(account_type, system_key) select 'ESCROW', 'POKER_TOURNAMENT:' || id from public.poker_tournaments where id <> $1", [t.id]);
  await assert.rejects(f.run(async (tx) => registerForTournament(tx, { slotAt: await openSlotAt(tx), userId: U(1), requestKey: "y-2-xxxxxx" }, f.deps)), { code: "already_registered" });
});

test("the stored result and the rules snapshot cannot be changed", async () => {
  const f = await fixture();
  const t = await f.setOpenSlot();
  await f.db.query("update public.poker_tournaments set state = 'FINISHING', result = '{\"standings\":[]}'::jsonb where id = $1", [t.id]);
  await f.db.query("update public.poker_tournaments set result = '{\"standings\":[]}'::jsonb where id = $1", [t.id]); // identical: allowed
  await assert.rejects(f.db.query("update public.poker_tournaments set result = '{\"standings\":[1]}'::jsonb where id = $1", [t.id]), /tournament_result_immutable/);
  await assert.rejects(f.db.query("update public.poker_tournaments set result = null where id = $1", [t.id]), /tournament_result_immutable/);
  await assert.rejects(f.db.query("update public.poker_tournaments set rules = rules || '{\"entryCh\":1}' where id = $1", [t.id]), /tournament_rules_immutable/);
});

test("a cancelled slot time is not reported as a new slot after switching off and on", async () => {
  const f = await fixture();
  const slot = await f.run((tx) => ensureNextSlot(tx));
  await f.run((tx) => cancelSlot(tx, { slotAt: slot, reason: "switch_off" }, f.deps));
  assert.equal(await f.run((tx) => ensureNextSlot(tx)), null);
});

test("cancelling requires the tournament escrow to exist", async () => {
  const f = await fixture();
  const t = await f.setOpenSlot();
  await f.db.query("delete from public.chips_accounts where system_key = $1", [escrowKey(t.id)]);
  await assert.rejects(f.run((tx) => cancelSlot(tx, { slotAt: t.slot_at, reason: "empty" }, f.deps)), { code: "tournament_escrow_not_empty" });
});

test("an empty parallel table is cancelled alone; its full sibling keeps its players", async () => {
  const f = await fixture({ users: 8 });
  const t = await f.setOpenSlot();
  const regs = [];
  for (let i = 1; i <= 7; i += 1) regs.push(await f.run(async (tx) => registerForTournament(tx, { slotAt: await openSlotAt(tx), userId: U(i), requestKey: `pt-${i}-xxxxx` }, f.deps)));
  await f.run((tx) => unregisterFromTournament(tx, { userId: U(7), requestKey: "pt-un-xxxxx", entryId: regs[6].entryId }, f.deps));
  assert.deepEqual(await f.run((tx) => cancelTournament(tx, { tournamentId: regs[6].tournamentId, reason: "empty" }, f.deps)), { cancelled: 1, refunded: 0 });
  assert.equal(Number((await f.db.query("select count(*) n from public.poker_tournament_entries where tournament_id = $1 and state = 'ACTIVE'", [t.id])).rows[0].n), 6);
  assert.equal((await f.db.query("select state from public.poker_tournaments where id = $1", [t.id])).rows[0].state, "REGISTERING");
});

test("after table 0 is cancelled alone, registration continues on the next open table", async () => {
  const f = await fixture({ users: 8 });
  const t = await f.setOpenSlot();
  const regs = [];
  for (let i = 1; i <= 7; i += 1) regs.push(await f.run(async (tx) => registerForTournament(tx, { slotAt: await openSlotAt(tx), userId: U(i), requestKey: `c0-${i}-xxxxx` }, f.deps)));
  for (let i = 0; i < 6; i += 1) await f.run((tx) => unregisterFromTournament(tx, { userId: U(i + 1), requestKey: `c0-un-${i}-xx`, entryId: regs[i].entryId }, f.deps));
  await f.run((tx) => cancelTournament(tx, { tournamentId: t.id, reason: "empty" }, f.deps));
  const again = await f.run(async (tx) => registerForTournament(tx, { slotAt: await openSlotAt(tx), userId: U(8), requestKey: "c0-8-xxxxx" }, f.deps));
  assert.equal(again.tournamentId, regs[6].tournamentId);
});

test("account deletion refunds a not-started entry even after the start time, and marks a running one", async () => {
  const f = await fixture();
  const t = await f.setOpenSlot();
  await f.run(async (tx) => registerForTournament(tx, { slotAt: await openSlotAt(tx), userId: U(1), requestKey: "del-1-xxxxx" }, f.deps));
  await f.run(async (tx) => registerForTournament(tx, { slotAt: await openSlotAt(tx), userId: U(2), requestKey: "del-2-xxxxx" }, f.deps));
  // Not started (REGISTERING): refunded whatever the clock says, because the start may still be pending.
  assert.deepEqual(await f.run((tx) => handleTournamentAccountDeletion(tx, { userId: U(1) }, f.deps)), { refunded: 1, marked: 0 });
  assert.equal(await f.bal(U(1)), 1000);
  await f.db.query("update public.poker_tournaments set state = 'RUNNING' where id = $1", [t.id]);
  assert.deepEqual(await f.run((tx) => handleTournamentAccountDeletion(tx, { userId: U(2) }, f.deps)), { refunded: 0, marked: 1 });
  // Deterministic "after the start time, start still pending": a REGISTERING tournament whose slot_at is in the past.
  const [late] = (await f.db.query(`insert into public.poker_tournaments(slot_at, table_index, registration_opens_at, state, rules)
    select date_trunc('second', now()) - interval '30 seconds', 0, now() - interval '5 minutes', 'REGISTERING', rules_template
      from private.tournament_settings returning id`)).rows;
  await f.db.query("insert into public.chips_accounts(account_type, system_key) values ('ESCROW', $1)", [escrowKey(late.id)]);
  const [entry] = (await f.db.query(`insert into public.poker_tournament_entries(tournament_id, kind, slot_at, user_id, entry_tx_key)
    select id, kind, slot_at, $2, 'tournament-entry:late' from public.poker_tournaments where id = $1 returning id`, [late.id, U(3)])).rows;
  await f.db.query("update public.chips_accounts set balance = balance - 100 where user_id = $1", [U(3)]);
  await f.db.query("update public.chips_accounts set balance = balance + 100 where system_key = $1", [escrowKey(late.id)]);
  assert.equal((await f.db.query("select slot_at <= clock_timestamp() as past from public.poker_tournaments where id = $1", [late.id])).rows[0].past, true);
  assert.deepEqual(await f.run((tx) => handleTournamentAccountDeletion(tx, { userId: U(3) }, f.deps)), { refunded: 1, marked: 0 });
  assert.equal((await f.db.query("select state from public.poker_tournament_entries where id = $1", [entry.id])).rows[0].state, "REFUNDED");
  assert.equal(await f.bal(U(3)), 1000); assert.equal(await f.bal(escrowKey(late.id)), 0);
  assert.equal((await f.db.query("select account_deleted from public.poker_tournament_entries where user_id = $1", [U(2)])).rows[0].account_deleted, true);
});

test("a stored register result is not returned for a different start time", async () => {
  const f = await fixture();
  await f.setOpenSlot();
  const a = await f.run(async (tx) => registerForTournament(tx, { slotAt: await openSlotAt(tx), userId: U(1), requestKey: "rk-1-xxxxxx" }, f.deps));
  await assert.rejects(f.run((tx) => registerForTournament(tx, { slotAt: "2030-01-01T00:00:00.000Z", userId: U(1), requestKey: "rk-1-xxxxxx" }, f.deps)), { code: "request_key_reused" });
  assert.ok(a.entryId);
});

test("a new slot uses the settings read after the lock", async () => {
  const f = await fixture();
  await f.db.exec(`update private.tournament_settings set rules_template = jsonb_set(rules_template, '{entryCh}', '200')`);
  await f.run((tx) => ensureNextSlot(tx));
  const [row] = (await f.db.query("select rules->>'entryCh' e from public.poker_tournaments")).rows;
  assert.equal(row.e, "200");
});

test("cancelling refuses an active entry whose account row is gone, so the escrow is never stranded", async () => {
  const f = await fixture();
  const t = await f.setOpenSlot();
  await f.run(async (tx) => registerForTournament(tx, { slotAt: await openSlotAt(tx), userId: U(1), requestKey: "o-1-xxxxxx" }, f.deps));
  await f.db.query("update public.poker_tournament_entries set user_id = null where tournament_id = $1", [t.id]);
  await assert.rejects(f.run((tx) => cancelSlot(tx, { slotAt: t.slot_at, reason: "empty" }, f.deps)), { code: "tournament_entry_owner_missing" });
  assert.equal((await f.db.query("select state from public.poker_tournaments where id = $1", [t.id])).rows[0].state, "REGISTERING");
});

test("summary shows the next slot publicly and the caller's own registration", async () => {
  const f = await fixture();
  const t = await f.setOpenSlot();
  const reg = await f.run(async (tx) => registerForTournament(tx, { slotAt: await openSlotAt(tx), userId: U(1), requestKey: "s-1-xxxxxx" }, f.deps));
  const pub = await f.run((tx) => readTournamentSummary(tx));
  assert.equal(pub.next.registeredTotal, 1); assert.equal(pub.next.prizePoolPerTableCh, 600); assert.equal(pub.next.registrationOpen, true); assert.deepEqual(pub.next.prizes.map((p) => p.ch), [390, 210]);
  assert.equal("me" in pub, false);
  const mine = await f.run((tx) => readTournamentSummary(tx, { userId: U(1) }));
  assert.equal(mine.me.entryId, reg.entryId); assert.equal(new Date(mine.me.registeredSlotAt).getTime(), new Date(t.slot_at).getTime());
  // Switched off while my tournament runs: no next slot, but my running table is still reported.
  await f.db.query("update public.poker_tournaments set state = 'RUNNING' where id = $1", [t.id]);
  await f.db.exec("update private.tournament_settings set enabled = false");
  const off = await f.run((tx) => readTournamentSummary(tx, { userId: U(1) }));
  assert.equal(off.enabled, false); assert.equal(off.next, null); assert.equal(off.me.activeTournament.id, t.id);
});

test("ensureNextSlot creates one slot per cycle and does nothing while paused or off", async () => {
  const f = await fixture();
  const a = await f.run((tx) => ensureNextSlot(tx));
  assert.equal((await f.run(tx => readTournamentSummary(tx))).next.registrationOpen, true);
  const b = await f.run((tx) => ensureNextSlot(tx));
  assert.equal(a, b);
  assert.equal(Number((await f.db.query("select count(*) n from public.poker_tournaments")).rows[0].n), 1);
  await f.db.exec("update private.tournament_runtime set registration_paused = true");
  assert.equal(await f.run((tx) => ensureNextSlot(tx)), null);
});

test("the real ledger refuses a cash buy-in or cash-out on a tournament table's POKER_TABLE escrow", async () => {
  const f = await fixture();
  const [table] = (await f.db.query("insert into public.poker_tables(lifecycle_kind) values ('TOURNAMENT') returning id")).rows;
  for (const txType of ["TABLE_BUY_IN", "TABLE_CASH_OUT"]) {
    const sign = txType === "TABLE_BUY_IN" ? 1 : -1;
    await assert.rejects(f.run((tx) => realPostTransaction({ txType, userId: U(1), idempotencyKey: "cash-" + txType, tx,
      entries: [{ accountType: "USER", userId: U(1), amount: -100 * sign }, { accountType: "ESCROW", systemKey: `POKER_TABLE:${table.id}`, amount: 100 * sign }] })),
    (e) => e.code === "invalid_tournament_entries", txType);
  }
});

test("the real ledger accepts only strict tournament shapes and keeps cash types away from tournament escrows", async () => {
  const noDb = { unsafe: async () => { throw new Error("db_should_not_be_reached"); } };
  const user = U(1);
  const tour = "POKER_TOURNAMENT:11111111-1111-4111-8111-111111111111";
  const bad = [
    { txType: "TOURNAMENT_ENTRY", userId: user, entries: [{ accountType: "USER", userId: user, amount: -100 }, { accountType: "ESCROW", systemKey: "POKER_TABLE:x", amount: 100 }] },
    { txType: "TOURNAMENT_ENTRY", userId: user, entries: [{ accountType: "USER", userId: user, amount: 100 }, { accountType: "ESCROW", systemKey: tour, amount: -100 }] },
    { txType: "TOURNAMENT_REFUND", userId: null, entries: [{ accountType: "ESCROW", systemKey: tour, amount: -100 }, { accountType: "SYSTEM", systemKey: "POKER_BOT_BANKROLL", amount: 100 }] },
    { txType: "TOURNAMENT_PRIZE", userId: null, entries: [{ accountType: "ESCROW", systemKey: tour, amount: -100 }, { accountType: "SYSTEM", systemKey: "GENESIS", amount: 100 }] },
    { txType: "TABLE_CASH_OUT", userId: user, entries: [{ accountType: "ESCROW", systemKey: tour, amount: -100 }, { accountType: "USER", userId: user, amount: 100 }] },
  ];
  for (const b of bad) {
    await assert.rejects(realPostTransaction({ ...b, idempotencyKey: "k-" + b.txType, tx: noDb }), (e) => e.code === "invalid_tournament_entries", b.txType);
  }
  // A valid bot prize passes validation and only then reaches the database.
  await assert.rejects(realPostTransaction({ txType: "TOURNAMENT_PRIZE", userId: null, idempotencyKey: "k-ok", tx: noDb,
    entries: [{ accountType: "ESCROW", systemKey: tour, amount: -390 }, { accountType: "SYSTEM", systemKey: "POKER_BOT_BANKROLL", amount: 390 }] }),
  (e) => e.message === "db_should_not_be_reached");
});

const startDeps = { makeBotUserId, applySeatsAndStacksToState, botProfile: () => "NORMAL" };
async function dueTournament(f, people, kind = "SIT_AND_GO", entryCh = 100) {
  const t = await f.setOpenSlot(60);
  if (kind !== "SIT_AND_GO") await f.db.query("update public.poker_tournaments set kind=$1 where id=$2", [kind, t.id]);
  for (let i = 1; i <= people; i += 1) await f.run(async (tx) => registerForTournament(tx, { slotAt: await openSlotAt(tx), kind, entryCh, userId: U(i), requestKey: `st-${i}-xxxxx` }, f.deps));
  // Make the start due: the slot time passes (entries keep their slot_at; only the comparison clock moves).
  await f.db.exec("alter table public.poker_tournament_entries drop constraint if exists poker_tournament_entries_tournament_id_kind_slot_at_fkey");
  await f.db.query("update public.poker_tournaments set slot_at = date_trunc('second', now()) - interval '1 second' where id = $1", [t.id]);
  return t;
}

async function startedTournament(f, people = 2) {
  const t = await dueTournament(f, people);
  const res = await f.run((tx) => startTournament(tx, { tournamentId: t.id, ...startDeps }, f.deps));
  return { t, res };
}

test("tournament refill funds the exact High Roller seats once and rolls back with a failed start", async () => {
  const f = await fixture({ balance: 10000 });
  await installTournamentRefill(f.db);
  await f.db.exec(await readFile(new URL("../supabase/migrations/20261218000622_poker_special_cycle.sql", import.meta.url), "utf8"));
  await f.db.exec(`update private.tournament_settings set special_enabled=true, rules_template=rules_template || '{"entryCh":5000}';
    update chips_accounts set balance=20000 where system_key='POKER_BOT_BANKROLL'`);
  const { id } = await dueTournament(f, 1, "SPECIAL", 5000);
  const start = (overrides = {}) => f.run(tx => startTournament(tx, { tournamentId: id, ...startDeps, ...overrides }, f.deps));
  const mints = async () => (await f.db.query("select metadata from chips_transactions where tx_type='MINT'")).rows;
  await assert.rejects(start({ applySeatsAndStacksToState() { throw Error("failed deal"); } }), /failed deal/);
  assert.deepEqual(await mints(), []);
  assert.equal(await f.bal("POKER_BOT_BANKROLL"), 20000);
  assert.equal(await f.bal(escrowKey(id)), 5000);
  const result = await start();
  assert.equal(result.started, true);
  assert.deepEqual(result.funding, { status: "refilled", requiredDebitCh: 25000, covered: true });
  assert.equal((await start()).started, false);
  assert.equal(await f.bal("POKER_BOT_BANKROLL"), 5000);
  assert.equal(await f.bal(escrowKey(id)), 30000);
  const rows = await mints();
  assert.equal(rows.length, 1);
  const mint = rows[0].metadata;
  assert.equal(mint.amount, 10000);
  assert.equal(mint.bankrollSystemKey, "POKER_BOT_BANKROLL");
  const keys = (await f.db.query("select entry_tx_key from poker_tournament_entries where is_bot order by seat_no")).rows;
  assert.equal(keys.length, 5);
  assert.equal(mint.fundingDemandId, keys.map(row => row.entry_tx_key).join("|"));
  assert.deepEqual((await f.db.query("select amount from chips_entries order by amount")).rows, [{ amount: -10000 }, { amount: 10000 }]);
});

test("tournament refill respects the cash policy, refunds a short Classic once and skips zero demand", async () => {
  const f = await fixture();
  await installTournamentRefill(f.db);
  const bank = "POKER_BOT_BANKROLL";
  await f.db.exec("update chips_accounts set balance=0 where system_key='POKER_BOT_BANKROLL'");
  assert.equal((await startedTournament(f, 0)).res.reason, "no_players");
  const full = await startedTournament(f, 6);
  assert.equal(full.res.started, true);
  assert.equal(full.res.funding, null);
  assert.equal(await f.bal(bank), 0);
  const before = await f.bal(U(1));
  await f.db.exec("update poker_bot_tier_policy set normal_hourly_refill_cap_ch=499");
  const { t, res } = await startedTournament(f, 1);
  assert.equal(res.reason, "insufficient_bankroll");
  assert.equal((await f.run(tx => startTournament(tx, { tournamentId: t.id, ...startDeps }, f.deps))).started, false);
  assert.equal(res.funding.status, "insufficient_allowance");
  assert.equal(await f.bal(U(1)), before);
  assert.equal(await f.bal(escrowKey(t.id)), 0);
  assert.equal(await f.bal(bank), 0);
  assert.equal((await f.db.query("select * from chips_transactions")).rows.length, 0);
  await f.db.exec("update poker_bot_tier_policy set normal_hourly_refill_cap_ch=500");
  assert.equal((await startedTournament(f, 1)).res.started, true);
  assert.equal(await f.bal(bank), 0);
  assert.equal((await f.db.query("select * from chips_transactions")).rows.length, 1);
});

test("tournament refill rechecks every entrant after registration before it can mint or seed bots", async () => {
  const f = await fixture();
  await installTournamentRefill(f.db);
  for (const [override, balance] of [["FORCE_RESTRICTED", 0], ["FORCE_RESTRICTED", 50000], ["unknown", 0]]) {
    await f.db.query("update chips_accounts set balance=$1 where system_key='POKER_BOT_BANKROLL'", [balance]);
    await f.db.query("update chips_accounts set poker_access_override='AUTO' where user_id=$1", [U(2)]);
    const { id } = await dueTournament(f, 2);
    await f.db.query("update chips_accounts set poker_access_override=$1 where user_id=$2", [override, U(2)]);
    const result = await f.run(tx => startTournament(tx, { tournamentId: id, ...startDeps }, f.deps));
    assert.equal(result.reason, "access_restricted");
    assert.equal(await f.bal(U(1)), 1000);
    assert.equal(await f.bal(U(2)), 1000);
    assert.equal(await f.bal(escrowKey(id)), 0);
    assert.equal(await f.bal("POKER_BOT_BANKROLL"), balance);
  }
  assert.equal((await f.db.query("select id from chips_transactions")).rows.length, 0);
  assert.equal((await f.db.query("select id from poker_tables")).rows.length, 0);
});

test("a busy refill source defers tournament start before the blocking SQL demand", async () => {
  const f = await fixture();
  await installTournamentRefill(f.db);
  const { id } = await dueTournament(f, 1);
  const start = tx => startTournament(tx, { tournamentId: id, ...startDeps }, f.deps);
  for (const busy of ["poker_bot_refill_control", "poker_bot_tier_policy", "chips_accounts"]) {
    let demands = 0;
    await assert.rejects(f.run(async tx => {
      const unsafe = tx.unsafe;
      tx.unsafe = async (q, args) => {
        if (q.includes("poker_bot_pool_refill_demand(")) demands++;
        if (q.includes(busy) && q.includes("nowait")) {
          if (busy === "chips_accounts") {
            assert.match(q, /GENESIS/);
            assert.ok(args.includes("POKER_BOT_BANKROLL"));
          }
          throw Object.assign(new Error("funding busy"), { code: "55P03" });
        }
        return unsafe(q, args);
      };
      return start(tx);
    }), { code: "55P03" });
    assert.equal(demands, 0);
    assert.equal(await f.bal(escrowKey(id)), 100);
    assert.equal(await f.bal(U(1)), 900);
  }
  assert.equal((await f.run(start)).started, true);
  assert.equal(await f.bal(escrowKey(id)), 600);
});

test("a short release hold survives a busy refund and WS restart until the refund commits", async () => {
  const f = await fixture();
  const { id } = await dueTournament(f, 1);
  let hold = true;
  let busy = true;
  const runtime = () => createTournamentRuntime({
    beginSql: fn => f.run(tx => {
      const unsafe = tx.unsafe;
      tx.unsafe = async (q, args) => {
        if (busy && q.includes("chips_accounts") && q.includes("for update nowait") && Array.isArray(args[0])) {
          throw Object.assign(new Error("wallet busy"), { code: "55P03" });
        }
        return unsafe(q, args);
      };
      return fn(tx);
    }),
    db: { ...tournamentDb, recordTournamentSettledHand: undefined, cancelSlot: (tx, options) => cancelSlot(tx, options, f.deps) },
    isNewHandsHoldActive: () => hold,
    tableManager: { listTableIds: () => [] },
  });
  const state = async () => (await f.db.query(`select t.state, r.registration_paused as paused
    from poker_tournaments t cross join private.tournament_runtime r where t.id=$1`, [id])).rows[0];
  await runtime().sweep();
  assert.deepEqual(await state(), { state: "REGISTERING", paused: true });
  hold = false;
  const restarted = runtime();
  await restarted.sweep();
  assert.deepEqual(await state(), { state: "REGISTERING", paused: true });
  assert.equal(await f.bal(escrowKey(id)), 100);
  busy = false;
  await restarted.sweep();
  await restarted.sweep();
  assert.deepEqual(await state(), { state: "CANCELLED", paused: false });
  assert.equal(await f.bal(U(1)), 1000);
  assert.equal(await f.bal(escrowKey(id)), 0);
  assert.equal((await f.db.query("select key from ledger_log where tx_type='TOURNAMENT_REFUND'")).rows.length, 1);
});

test("tournament refill reserves the bankroll before wallets and rolls back a busy start", async () => {
  const f = await fixture();
  await installTournamentRefill(f.db);
  await f.db.exec("update chips_accounts set balance=0 where system_key='POKER_BOT_BANKROLL'");
  const { id } = await dueTournament(f, 1);
  const start = tx => startTournament(tx, { tournamentId: id, ...startDeps }, f.deps);
  await assert.rejects(f.run(async tx => {
    const unsafe = tx.unsafe;
    tx.unsafe = async (q, args) => {
      if (/chips_accounts/i.test(q) && /for update nowait/i.test(q) && Array.isArray(args[0])) {
        // Terminal cash-out can already own this bankroll and need this same wallet.
        // Neither the SQL refill nor its balance check may still be pending here.
        const [bank] = await unsafe("select balance from chips_accounts where system_key='POKER_BOT_BANKROLL'");
        assert.equal(Number(bank.balance), 10000);
        throw Object.assign(new Error("wallet busy"), { code: "55P03" });
      }
      return unsafe(q, args);
    };
    return start(tx);
  }), { code: "55P03" });
  assert.equal(await f.bal("POKER_BOT_BANKROLL"), 0);
  assert.equal(await f.bal(escrowKey(id)), 100);
  assert.deepEqual((await f.db.query("select id from chips_transactions")).rows, []);
  assert.equal((await f.run(start)).started, true);
  assert.equal(await f.bal("POKER_BOT_BANKROLL"), 9500);
  assert.equal(await f.bal(escrowKey(id)), 600);
  assert.equal((await f.db.query("select id from chips_transactions where tx_type='MINT'")).rows.length, 1);
});

test("a restriction observed after the refill decision rolls it back before refunding", async () => {
  const f = await fixture();
  await installTournamentRefill(f.db);
  await f.db.exec("update chips_accounts set balance=0 where system_key='POKER_BOT_BANKROLL'");
  const { id } = await dueTournament(f, 2);
  const result = await f.run(async tx => {
    const unsafe = tx.unsafe;
    tx.unsafe = async (q, args) => {
      const rows = await unsafe(q, args);
      if (q.includes("poker_bot_pool_refill_demand(")) {
        assert.equal(rows[0].result.status, "refilled");
        // Emulate the new snapshot a concurrent access override would make visible.
        await unsafe("update chips_accounts set poker_access_override='FORCE_RESTRICTED' where user_id=$1", [U(2)]);
      }
      return rows;
    };
    return startTournament(tx, { tournamentId: id, ...startDeps }, f.deps);
  });
  assert.equal(result.reason, "access_restricted");
  assert.equal(await f.bal("POKER_BOT_BANKROLL"), 0);
  assert.equal(await f.bal(escrowKey(id)), 0);
  assert.equal(await f.bal(U(1)), 1000);
  assert.equal(await f.bal(U(2)), 1000);
  assert.deepEqual((await f.db.query("select id from chips_transactions")).rows, []);
});

test("tournament refill releases funding locks and reserves the full refund roster before posting", async () => {
  const f = await fixture();
  await installTournamentRefill(f.db);
  await f.db.exec(`update chips_accounts set balance=0 where system_key='POKER_BOT_BANKROLL';
    update poker_bot_tier_policy set normal_hourly_refill_cap_ch=1`);
  const { id } = await dueTournament(f, 2);
  const start = (tx, deps) => startTournament(tx, { tournamentId: id, ...startDeps }, deps);
  await assertWalletConflict(f, [U(1), U(2)], start);
  const result = await f.run(async tx => {
    const unsafe = tx.unsafe;
    const reservations = [];
    tx.unsafe = async (q, args) => {
      if (/chips_accounts/i.test(q) && /for update nowait/i.test(q) && Array.isArray(args[0])) {
        // No account row lock from funding may survive into refund reservation.
        const locks = await unsafe(`select 1 from pg_locks where pid=pg_backend_pid()
          and relation='public.chips_accounts'::regclass and mode='RowShareLock'`);
        assert.deepEqual(locks, []);
        reservations.push([...args[0]].sort());
      }
      return unsafe(q, args);
    };
    return start(tx, { postTransaction: async input => {
      assert.equal(input.txType, "TOURNAMENT_REFUND");
      assert.deepEqual(reservations, [[U(1), U(2)]]);
      return f.deps.postTransaction(input);
    } });
  });
  assert.equal(result.reason, "insufficient_bankroll");
  assert.equal(await f.bal(U(1)), 1000);
  assert.equal(await f.bal(U(2)), 1000);
});

test("tournament refill never stacks chunks for a Cup or relies on an unavailable refill", async () => {
  const f = await fixture({ balance: 10000 });
  await installTournamentRefill(f.db);
  for (const migration of ["20261218000622_poker_special_cycle", "20261218002152_poker_event_calendar"]) {
    await f.db.exec(await readFile(new URL("../supabase/migrations/" + migration + ".sql", import.meta.url), "utf8"));
  }
  const cup = { kind: "CUP_ONE", enabled: true, name: "One", theme: "royal", start: "2030-01-01T10:00",
    zone: "UTC", repeat: "once", registrationMinutes: 60, entryCh: 5000, firstPercent: 65, qualifyingDays: 0 };
  await f.db.query(`update private.tournament_settings set event_calendar=$1::jsonb,
    rules_template=rules_template || '{"entryCh":5000}'`, [JSON.stringify([cup])]);
  const start = async () => {
    const { id } = await dueTournament(f, 1, cup.kind, cup.entryCh);
    return f.run(tx => startTournament(tx, { tournamentId: id, ...startDeps }, f.deps));
  };
  await f.db.exec("update chips_accounts set balance=14999 where system_key='POKER_BOT_BANKROLL'");
  const short = await start();
  assert.equal(short.reason, "insufficient_bankroll");
  assert.equal(short.funding.status, "insufficient_allowance");
  assert.equal(await f.bal(U(1)), 10000);
  assert.equal(await f.bal("POKER_BOT_BANKROLL"), 14999);
  await f.db.exec("update poker_bot_refill_control set expected_system_identifier='mismatch'");
  const refused = await start();
  assert.equal(refused.reason, "insufficient_bankroll");
  assert.equal(refused.funding.status, "P1029");
  assert.equal(await f.bal(U(1)), 10000);
  await f.db.exec("update chips_accounts set balance=25000 where system_key='POKER_BOT_BANKROLL'");
  assert.equal((await start()).started, true, "the failed refill savepoint leaves existing funds usable");
  assert.equal(await f.bal("POKER_BOT_BANKROLL"), 0);
  assert.equal((await f.db.query("select * from chips_transactions")).rows.length, 0);
});

// Keep cleanup closures outside test bodies so they cannot retain a database.
function enableAccountDeletion(ctx) {
  const old = process.env.ACCOUNT_DELETION_ENABLED;
  ctx.after(() => {
    if (old === undefined) delete process.env.ACCOUNT_DELETION_ENABLED;
    else process.env.ACCOUNT_DELETION_ENABLED = old;
  });
  process.env.ACCOUNT_DELETION_ENABLED = "1";
}

test("a deleting Cup entrant gets one lease-bound refund without blocking Classic", async (ctx) => {
  const f = await fixture();
  enableAccountDeletion(ctx);
  for (const migration of ["20261218000622_poker_special_cycle", "20261218002152_poker_event_calendar"]) {
    await f.db.exec(await readFile(new URL("../supabase/migrations/" + migration + ".sql", import.meta.url), "utf8"));
  }
  // Exercise the real ledger, including lifecycle checks and transaction replay storage.
  await f.db.exec(`
    alter table chips_accounts add column retired_user_id uuid, add column next_entry_seq bigint default 1;
    create table account_deletion_requests(request_id uuid primary key, old_user_id uuid, phase text,
      status text, lease_generation bigint, lease_until timestamptz);
    create table chips_transactions(id uuid primary key default gen_random_uuid(), reference text, description text,
      metadata jsonb, idempotency_key text unique, payload_hash text, tx_type text, user_id uuid, created_by uuid, created_at timestamptz default now());
    create table chips_entries(id bigint generated always as identity, transaction_id uuid references chips_transactions(id),
      account_id uuid references chips_accounts(id), amount bigint, metadata jsonb, entry_seq bigint default 1);
    create table chips_transaction_idempotency(idempotency_key text primary key, transaction_id uuid, payload_hash text, tx_type text,
      user_id uuid, transaction_created_at timestamptz, replay_transaction jsonb, replay_entries jsonb, replay_completed_at timestamptz, created_at timestamptz default now());
    create function test_registry() returns trigger language plpgsql as $$begin
      insert into chips_transaction_idempotency(idempotency_key,transaction_id,payload_hash,tx_type,user_id,transaction_created_at)
      values(new.idempotency_key,new.id,new.payload_hash,new.tx_type,new.user_id,new.created_at); return new; end$$;
    create trigger test_registry after insert on chips_transactions for each row execute function test_registry();
    create function raise_insufficient_funds() returns boolean language plpgsql as $$begin raise exception 'insufficient'; end$$;`);
  const run = fn => f.db.transaction(client => {
    const tx = async (strings, ...values) => (await client.query(strings.reduce((q, part, i) => q + (i ? "$" + i : "") + part, ""), values)).rows;
    tx.unsafe = async (q, params = []) => (await client.query(q, params)).rows;
    return fn(tx);
  });
  const cup = { kind: "CUP_FIRST", name: "Royal Cup", enabled: true, theme: "royal", qualifyingDays: 0,
    start: new Date(Date.now() + 600000).toISOString().slice(0, 16), zone: "UTC", repeat: "once",
    registrationMinutes: 30, entryCh: 500, firstPercent: 70 };
  await f.db.query("update private.tournament_settings set event_calendar=$1::jsonb", [JSON.stringify([cup])]);
  await run(tx => ensureNextSlot(tx));
  const [event] = (await f.db.query("select slot_at from poker_tournaments where kind='CUP_FIRST'")).rows;
  const buy = i => run(tx => registerForTournament(tx, { userId: U(i), kind: cup.kind, entryCh: 500,
    requestKey: "withdraw-" + i, slotAt: new Date(event.slot_at).toISOString() }));
  const entry = await buy(1);
  await buy(2);
  await f.db.exec(`insert into account_deletion_requests values ('${U(9)}','${U(1)}','poker','PROCESSING',1,now()+interval '60 seconds');
    update private.tournament_settings set event_calendar='[]';
    delete from poker_tournaments where kind='SIT_AND_GO';`);
  const refund = generation => run(tx => handleTournamentAccountDeletion(tx, { userId: U(1),
    deletionLease: { requestId: U(9), generation } }));
  await assert.rejects(run(tx => unregisterFromTournament(tx, {
    userId: U(1), requestKey: "ordinary-unregister", entryId: entry.entryId })), { code: "account_not_active" });
  await run(tx => ensureNextSlot(tx));
  assert.equal((await f.db.query("select count(*)::int n from poker_tournaments where kind='SIT_AND_GO'")).rows[0].n, 1);
  const withdrawn = (await run(listTournamentWork)).find(row => row.id === entry.tournamentId);
  assert.equal(withdrawn.withdrawn, true);
  const cancel = () => run(tx => cancelTournament(tx, { tournamentId: withdrawn.id, reason: "event_disabled" }));
  // The second lifecycle lock is busy. No wallet or first refund should be reached.
  await assert.rejects(run(tx => {
    const unsafe = tx.unsafe;
    tx.unsafe = (q, args) => {
      if (q.includes("pg_try_advisory_xact_lock") && args[0] === "account-lifecycle:" + U(2)) return [{ locked: false }];
      if (/chips_accounts/i.test(q)) assert.fail("wallet reserved before lifecycle locks");
      return unsafe(q, args);
    };
    return cancelTournament(tx, { tournamentId: withdrawn.id, reason: "event_disabled" });
  }), { code: "55P03" });
  await assert.rejects(cancel(), { code: "account_not_active" });
  await assert.rejects(refund(2), { code: "deletion_lease_lost" });
  assert.equal(await f.bal(U(1)), 500);
  await assert.rejects(run(tx => postTournamentRefund({
    tx, entryId: entry.entryId, tournamentId: entry.tournamentId, userId: U(1), entryCh: 501,
    deletionLease: { requestId: U(9), generation: 1 }
  })), { code: "financial_mismatch" });
  const { createAccountDeletionRuntime } = await import("../ws-server/poker/runtime/account-deletion.mjs");
  const { assertDeletionLease } = await import("../shared/account-deletion.mjs");
  const runtime = createAccountDeletionRuntime({ beginSql: run, leaveFromTable: () => assert.fail("unexpected cash Leave") });
  const lease = { requestId: U(9), generation: 1, phase: "poker" };
  assert.deepEqual(await runtime.steps.poker({ ...lease, userId: U(1), assertLease: tx => assertDeletionLease(tx, lease) }), { done: true });
  assert.equal((await refund(1)).refunded, 0);
  assert.equal((await cancel()).refunded, 1);
  assert.equal(await f.bal(U(1)), 1000);
  assert.equal(await f.bal(U(2)), 1000);
  assert.equal(await f.bal(escrowKey(entry.tournamentId)), 0);
  assert.equal((await f.db.query("select count(*)::int n from chips_transactions where tx_type='TOURNAMENT_REFUND'")).rows[0].n, 2);
});

function trackTournamentTable(ctx, tableId, tournamentId) {
  registerTournamentTable(tableId, { tournamentId });
  ctx.after(() => unregisterTournamentTable(tableId));
}

// Feed the real writer a complete showdown. Each hand starts from a
// persisted street with the supplied stacks, all committed to the pot.
async function handWriter(ctx, f, t, tableId) {
  trackTournamentTable(ctx, tableId, t.id);
  const previous = tournamentHandRecorder();
  ctx.after(() => setTournamentHandRecorder(previous));
  await f.db.exec(`create table poker_actions(id serial primary key, table_id uuid, version integer, user_id uuid,
    action_type text, amount int, hand_id text, request_id text, phase_from text, phase_to text, meta jsonb);
    create unique index one_audit on poker_actions(table_id,hand_id)
      where hand_id is not null and btrim(hand_id) <> '' and action_type = 'HAND_SETTLED';`);
  const writer = createPersistedStateWriter({ env: { SUPABASE_DB_URL: "postgres://example.invalid" }, beginSql: f.run });
  const { rows } = await f.db.query("select seat_no, user_id from poker_seats where table_id=$1 order by seat_no", [tableId]);
  let version = 0;
  return async (handId, before, after, expectedVersion = ++version) => {
    const handSeats = before.map((_, i) => ({ userId: rows[i].user_id, seatNo: rows[i].seat_no }));
    const byId = amounts => Object.fromEntries(amounts.map((n, i) => [handSeats[i].userId, n]));
    const handStartStacksByUserId = byId(before);
    const stacks = byId(after);
    const state = { tableId, phase: "RIVER", handId, handSeats, handStartStacksByUserId, contributionsByUserId: handStartStacksByUserId };
    await f.db.query("update poker_state set version=$1, state=$2 where table_id=$3", [expectedVersion, JSON.stringify(state), tableId]);
    const nextState = { ...state, phase: "SETTLED", stacks, handSettlement: { handId, payouts: stacks },
      showdown: { potsAwarded: [{ amount: 9000, winners: Object.keys(stacks).filter(k => stacks[k]) }] } };
    let result;
    setTournamentHandRecorder(async (tx, args) => (result = await recordTournamentSettledHand(tx, args)));
    const write = () => writer.writeMutation({ tableId, expectedVersion, nextState, meta: { mutationKind: "act" } });
    const receipt = await write();
    assert.equal(receipt.ok, true, receipt.reason);
    return { ...result, nextState, version: receipt.newVersion, retry: write };
  };
}

test("a deleting tournament participant cannot act but does not block the next hand", async (testContext) => {
  const f = await fixture();
  const { t, res: { tableId } } = await startedTournament(f);
  const settle = await handWriter(testContext, f, t, tableId);
  const equal = Array(6).fill(1500);
  const { nextState } = await settle("initial", equal, equal, 28);
  await f.db.exec(`
    create table public.account_deletion_requests(old_user_id uuid primary key, phase text);
    create table public.poker_hole_cards(table_id uuid, hand_id text, user_id uuid, cards jsonb,
      primary key(table_id, hand_id, user_id));
    insert into public.account_deletion_requests values ('${U(1)}', 'preparing');`);
  const writer = createPersistedStateWriter({
    env: { SUPABASE_DB_URL: "postgres://example.invalid/db", ACCOUNT_DELETION_ENABLED: "1" },
    beginSql: f.run, klog: () => {}
  });
  const deal = (version, meta = { mutationKind: "settled_rollover" }) => writer.writeMutation({
    tableId, expectedVersion: version, meta,
    nextState: { tableId, phase: "PREFLOP", handId: "hand-" + version,
      handSeats: nextState.handSeats, handStartStacksByUserId: nextState.stacks,
      holeCardsByUserId: { [U(1)]: ["AS", "KS"], [U(2)]: ["2C", "3D"] } }
  });
  // A deletion can be committed before the worker gets its first poker tick.
  assert.equal((await deal(29, { mutationKind: "start_hand", actorUserId: U(1) })).reason, "account_not_active");
  assert.equal((await deal(29)).ok, true);
  await f.db.exec("update public.account_deletion_requests set phase='poker'");
  assert.equal((await f.run(tx => handleTournamentAccountDeletion(tx, { userId: U(1) }, f.deps))).marked, 1);
  await settle("hand-29", equal, equal, 29);
  assert.equal((await deal(30, { mutationKind: "settled_rollover", actorUserId: U(1) })).reason, "account_not_active");
  const action = await writer.writeMutation({
    tableId, expectedVersion: 30, meta: { mutationKind: "act", actorUserId: U(1) },
    nextState: { tableId, handId: "hand-29", phase: "TURN" },
    durableActionRequest: { userId: U(1), requestId: "action-1", payloadHash: "a".repeat(64),
      result: { status: "accepted", reason: null, handId: "hand-29", stateVersion: 31 } }
  });
  assert.equal(action.reason, "account_not_active");
  assert.equal((await deal(30)).ok, true);
  const [row] = (await f.db.query("select version, state->>'phase' phase from public.poker_state where table_id=$1", [tableId])).rows;
  assert.deepEqual(row, { version: 31, phase: "PREFLOP" });
  assert.equal(await f.bal(escrowKey(t.id)), 600);
  // A stale registry alone cannot exempt a cash table from the deletion guard.
  await f.db.query("update public.poker_tables set lifecycle_kind='STANDARD' where id=$1", [tableId]);
  assert.equal((await deal(31)).reason, "account_not_active");
  unregisterTournamentTable(tableId);
  assert.equal((await deal(31)).reason, "account_not_active");
});

test("start funds bots from the bankroll and seats everyone with the starting stack", async () => {
  const f = await fixture();
  const bankroll = await f.bal("POKER_BOT_BANKROLL");
  const { t, res } = await startedTournament(f, 2);
  assert.equal(res.started, true);
  assert.equal(await f.bal(escrowKey(t.id)), 600);
  assert.equal(await f.bal("POKER_BOT_BANKROLL"), bankroll - 400);
  const seats = (await f.db.query("select seat_no, is_bot, stack from public.poker_seats where table_id = $1 order by seat_no", [res.tableId])).rows;
  assert.equal(seats.length, 6); assert.deepEqual(seats.map((x) => x.is_bot), [false, false, true, true, true, true]);
  assert.ok(seats.every((x) => x.stack === 1500));
  const [tbl] = (await f.db.query("select lifecycle_kind, stakes from public.poker_tables where id = $1", [res.tableId])).rows;
  assert.equal(tbl.lifecycle_kind, "TOURNAMENT"); assert.deepEqual(tbl.stakes, { sb: 10, bb: 20 });
  const [st] = (await f.db.query("select state from public.poker_state where table_id = $1", [res.tableId])).rows;
  assert.equal(Object.keys(st.state.stacks).length, 6);
  assert.equal((await f.db.query("select state from public.poker_tournaments where id = $1", [t.id])).rows[0].state, "RUNNING");
  assert.equal(await f.bal(`POKER_TABLE:${res.tableId}`), 0, "an empty cash escrow (cash moves are refused by the ledgers)");
  // A second start attempt does nothing.
  assert.equal((await f.run((tx) => startTournament(tx, { tournamentId: t.id, ...startDeps }, f.deps))).started, false);
});

test("without people the tournament is cancelled", async () => {
  const g = await fixture();
  const empty = await g.setOpenSlot(60);
  await g.db.query("update public.poker_tournaments set slot_at = date_trunc('second', now()) - interval '1 second' where id = $1", [empty.id]);
  assert.deepEqual(await g.run((tx) => startTournament(tx, { tournamentId: empty.id, ...startDeps }, g.deps)), { started: false, reason: "no_players" });
  assert.equal((await g.db.query("select state from public.poker_tournaments where id = $1", [empty.id])).rows[0].state, "CANCELLED");
});

test("tournament closure needs a terminal result and matching table, and a retry is read-only", async ctx => {
  const f = await fixture();
  const { t, res: { tableId } } = await startedTournament(f, 2);
  const close = (expected = tableId) => f.run(tx => markTournamentTableClosed(tx, { tournamentId: t.id, tableId: expected }));
  const snapshot = async () => (await f.db.query(`
    select t.state as tournament, t.table_closed_at, p.status, s.version, s.state,
      (select jsonb_agg(jsonb_build_array(seat_no, status, stack) order by seat_no)
       from poker_seats where table_id=p.id) as seats
    from poker_tournaments t join poker_tables p on p.id=t.table_id
    left join poker_state s on s.table_id=p.id where t.id=$1`, [t.id])).rows[0];
  const refuse = async expected => {
    const before = await snapshot();
    await assert.rejects(close(expected), { code: "tournament_result_mismatch" });
    assert.deepEqual(await snapshot(), before);
  };
  // A disconnect can reach the cash cleanup primitive without a janitor evaluation.
  await f.db.query("update poker_seats set last_seen_at=now()-interval '1 hour' where table_id=$1", [tableId]);
  const running = await snapshot();
  for (const userId of [U(1), null]) {
    const result = await executeInactiveCleanup({
      beginSql: f.run, tableId, userId, requestId: "stale-tournament-seat",
      postTransaction: () => assert.fail("unexpected tournament cashout")
    });
    assert.equal(result.status, "tournament_runtime_owned");
    assert.equal(result.changed, false);
    assert.equal(result.retryable, false);
    assert.deepEqual(await snapshot(), running);
    assert.equal(await f.bal(escrowKey(t.id)), 600);
    assert.equal(await f.bal("POKER_TABLE:" + tableId), 0);
  }
  await refuse(); // RUNNING
  const settle = await handWriter(ctx, f, t, tableId);
  await settle("last", Array(6).fill(1500), [9000, 0, 0, 0, 0, 0]);
  await refuse(); // FINISHING
  await f.run(tx => payoutTournament(tx, { tournamentId: t.id }, f.deps));
  await refuse(t.id);
  const [missing] = (await f.db.query("delete from poker_state where table_id=$1 returning version,state", [tableId])).rows;
  await refuse();
  await f.db.query("insert into poker_state(table_id,version,state) values ($1,$2,$3)", [tableId, missing.version, missing.state]);
  const [extra] = (await f.db.query(`insert into poker_tournaments(slot_at, registration_opens_at, table_index, state, rules, table_id)
    select slot_at,registration_opens_at,1,'RUNNING',rules,table_id from poker_tournaments where id=$1 returning id`, [t.id])).rows;
  await refuse();
  await f.db.query("delete from poker_tournaments where id=$1", [extra.id]);
  await f.db.query("update chips_accounts set balance=1 where system_key=$1", ["POKER_TABLE:" + tableId]);
  await refuse();
  await f.db.query("update chips_accounts set balance=0 where system_key=$1", ["POKER_TABLE:" + tableId]);
  await f.db.query(`update poker_state set state=state || '{"pot":50,"potTotal":50}'::jsonb where table_id=$1`, [tableId]);
  const before = await snapshot();
  await close();
  const closed = await snapshot();
  assert.ok(closed.table_closed_at);
  assert.equal(closed.status, "CLOSED");
  assert.equal(closed.version, before.version + 1);
  assert.equal(closed.state.pot, 0);
  assert.equal(closed.state.potTotal, 0);
  assert.deepEqual(closed.seats, before.seats.map(([seat]) => [seat, "INACTIVE", 0]));
  await close();
  assert.deepEqual(await snapshot(), closed);
  await f.db.query("update poker_state set state=state-'potTotal' where table_id=$1", [tableId]);
  await refuse(); // inconsistent legacy marker must not cause a repair write
  await f.db.query("update poker_state set state=$2 where table_id=$1", [tableId, closed.state]);
  await f.db.query("update poker_seats set stack=1 where table_id=$1", [tableId]);
  await refuse();
  await f.db.query("delete from poker_state where table_id=$1", [tableId]);
  await refuse();
});

test("settled hands write eliminations once; the last two decide the result, which pays out", async ctx => {
  const f = await fixture();
  const { t, res } = await startedTournament(f, 2);
  const settle = await handWriter(ctx, f, t, res.tableId);
  const first = await settle("h1", [3200, 1500, 1500, 1500, 400, 900], [4500, 1500, 1500, 1500, 0, 0]);
  assert.equal(first.stillIn, 4); assert.equal(first.finished, false);
  assert.deepEqual(first.events[0].participants.map(p => [p.seatNo, p.place]), [[6, 5], [5, 6]]);
  assert.equal((await first.retry()).alreadyApplied, true);
  const second = await settle("h2", [4500, 1500, 1500, 1500], [6000, 3000, 0, 0]);
  assert.equal(second.stillIn, 2);
  assert.equal((await first.retry()).ok, false);
  const last = await settle("h3", [6000, 3000], [9000, 0]);
  assert.equal(last.finished, true);
  const [tour] = (await f.db.query("select state, result from public.poker_tournaments where id = $1", [t.id])).rows;
  assert.equal(tour.state, "FINISHING"); assert.equal(tour.result.standings.length, 6);
  await f.run((tx) => payoutTournament(tx, { tournamentId: t.id }, f.deps));
  assert.equal(await f.bal(U(1)), 900 + 390); assert.equal(await f.bal(U(2)), 900 + 210);
  assert.equal(await f.bal(escrowKey(t.id)), 0);
  await f.run((tx) => markTournamentTableClosed(tx, { tournamentId: t.id }));
  assert.equal(Number((await f.run((tx) => listTournamentWork(tx))).length), 0);
  const [closedState] = (await f.db.query("select state from public.poker_state where table_id = $1", [res.tableId])).rows;
  assert.equal(closedState.state.phase, "HAND_DONE"); assert.deepEqual(closedState.state.stacks, {});
  assert.deepEqual((await f.db.query("select distinct status, stack from public.poker_seats where table_id = $1", [res.tableId])).rows, [{ status: "INACTIVE", stack: 0 }]);
});

test("when no person is left with chips the bots are ordered by chips", async ctx => {
  const f = await fixture();
  const { t, res } = await startedTournament(f, 1);
  const settle = await handWriter(ctx, f, t, res.tableId);
  const r = await settle("last-human", Array(6).fill(1500), [0, 4000, 1000, 1000, 1500, 1500]);
  assert.equal(r.finished, true); assert.equal(r.humansLeft, 0);
  const places = (await f.db.query("select seat_no, place, shared_places from public.poker_tournament_entries where tournament_id = $1 order by seat_no", [t.id])).rows;
  assert.deepEqual(places.map((p) => [p.seat_no, p.place, p.shared_places]), [[1, 6, 1], [2, 1, 1], [3, 4, 2], [4, 4, 2], [5, 2, 2], [6, 2, 2]]);
});

test("the time limit ranks all players by chips", async ctx => {
  const g = await fixture();
  const s2 = await startedTournament(g, 2);
  const settle = await handWriter(ctx, g, s2.t, s2.res.tableId);
  const { nextState, version } = await settle("last", Array(6).fill(1500), [4000, 1000, 1000, 1000, 1000, 1000]);
  await g.db.exec("update poker_tournaments set started_at=now()-interval '41 minutes'");
  await g.run(tx => finishTournamentByChips(tx, { tournamentId: s2.t.id, stacksByPlayerId: nextState.stacks, expectedVersion: version }));
  const res2 = (await g.db.query("select result from public.poker_tournaments where id = $1", [s2.t.id])).rows[0].result;
  assert.equal(res2.standings.find((x) => x.seatNo === 1).place, 1);
  assert.equal(res2.standings.filter((x) => x.place === 2).length, 5);
});

test("time-limit ranking refuses incomplete stacks", async () => {
  const f = await fixture();
  const { t, res } = await startedTournament(f, 2);
  const seats = (await f.db.query("select user_id::text u from public.poker_seats where table_id = $1 order by seat_no", [res.tableId])).rows;
  const partial = Object.fromEntries(seats.slice(0, 5).map((x) => [x.u, 1800])); // one player missing
  await assert.rejects(f.run((tx) => finishTournamentByChips(tx, { tournamentId: t.id, stacksByPlayerId: partial })), { code: "tournament_stacks_incomplete" });
  const wrongTotal = Object.fromEntries(seats.map((x) => [x.u, 1000]));
  await assert.rejects(f.run((tx) => finishTournamentByChips(tx, { tournamentId: t.id, stacksByPlayerId: wrongTotal })), { code: "tournament_stacks_incomplete" });
});

test("a start past the grace period cancels with refunds", async () => {
  const g = await fixture();
  const late = await g.setOpenSlot(60);
  await g.run(async (tx) => registerForTournament(tx, { slotAt: await openSlotAt(tx), userId: U(1), requestKey: "late-1-xxxx" }, g.deps));
  await g.db.exec("alter table public.poker_tournament_entries drop constraint poker_tournament_entries_tournament_id_kind_slot_at_fkey");
  await g.db.query("update public.poker_tournaments set registration_opens_at = now() - interval '20 minutes', slot_at = date_trunc('second', now()) - interval '10 minutes' where id = $1", [late.id]);
  assert.deepEqual(await g.run((tx) => startTournament(tx, { tournamentId: late.id, ...startDeps }, g.deps)), { started: false, reason: "missed_start" });
  assert.equal(await g.bal(U(1)), 1000);
  assert.equal((await g.db.query("select state from public.poker_tournaments where id = $1", [late.id])).rows[0].state, "CANCELLED");
});

test("the first WS release's string-encoded rules remain readable and an empty slot can expire", async () => {
  const f = await fixture();
  const [slot] = (await f.db.query(`insert into public.poker_tournaments(slot_at, registration_opens_at, state, rules)
    select date_trunc('second', now()) - interval '1 second', now() - interval '5 minutes', 'REGISTERING',
           to_jsonb(rules_template::text) from private.tournament_settings returning id`)).rows;
  await f.db.query("insert into public.chips_accounts(account_type, system_key) values ('ESCROW', $1)", [escrowKey(slot.id)]);
  const summary = await f.run((tx) => readTournamentSummary(tx));
  assert.equal(summary.next.prizePoolPerTableCh, 600);
  const result = await f.run((tx) => startTournament(tx, { tournamentId: slot.id, ...startDeps }, f.deps));
  assert.deepEqual(result, { started: false, reason: "no_players" });
  assert.equal(await f.bal(escrowKey(slot.id)), 0);
});

test("waiting room is private to the assigned table and survives a withdrawal before the deal", async () => {
  const f = await fixture();
  const t = await f.setOpenSlot();
  const register = n => f.run(async tx => registerForTournament(tx, {
    slotAt: await openSlotAt(tx), userId: U(n), requestKey: 'reserve-' + n
  }, f.deps));
  const room = n => f.run(tx => readTournamentSummary(tx, { userId: U(n), waiting: true })).then(s => s.me.waiting);
  const first = await register(1);
  await register(2);
  assert.equal(await room(3), undefined);
  await f.db.query("insert into public.user_profiles values ($1,false,'fox-blue'), ($2,true,'tiger-gold')", [U(2), U(1)]);
  const before = await room(2);
  assert.equal(before.players[0].avatar.variant, "default");
  assert.deepEqual(before.players[1], { mine: true, seatNo: 2, avatar: { type: 'default', variant: 'fox-blue' } });
  for (let n = 3; n <= 7; ++n) await register(n);
  assert.equal((await room(7)).players.length, 1);
  // Simulate the old release where reservations were assigned at deal time.
  await f.db.query("update public.poker_tournament_entries set seat_no = null where tournament_id=$1", [t.id]);
  assert.equal((await room(2)).players.find(p => p.mine).seatNo, 2);
  await f.run(tx => unregisterFromTournament(tx, { userId: U(1), requestKey: 'cancel-01', entryId: first.entryId }, f.deps));
  assert.equal(await room(1), undefined);
  assert.equal((await room(2)).players.find(p => p.mine).seatNo, 2);
  await f.db.exec("alter table public.poker_tournament_entries drop constraint poker_tournament_entries_tournament_id_kind_slot_at_fkey");
  await f.db.query("update public.poker_tournaments set slot_at = date_trunc('second', now()) - interval '1 second' where id = $1", [t.id]);
  const game = await f.run(tx => startTournament(tx, { tournamentId: t.id, ...startDeps }, f.deps));
  const { rows } = await f.db.query("select seat_no, user_id, is_bot from public.poker_seats where table_id=$1 order by seat_no", [game.tableId]);
  assert.equal(rows[0].is_bot, true);
  assert.equal(rows[1].user_id, U(2));
  assert.equal(await room(2), undefined);
  await f.db.close();
});

test("sweeps keep rule payloads out of repeated reads and honor a hold that starts at the slot lock", async () => {
  const f = await fixture();
  try {
    await f.setOpenSlot();
    await f.db.exec(`update public.poker_tournaments set state='SCHEDULED',
      slot_at=date_trunc('second',now())+interval '8 minutes', registration_opens_at=now()`);
    const sweep = (fn, pause = false) => f.run(tx => fn({
      async unsafe(query, params) {
        const rows = await tx.unsafe(query, params);
        if (pause && query.includes("tournament-slot:")) {
          await tx.unsafe("update private.tournament_runtime set registration_paused=true");
        }
        for (const row of rows) assert.equal(Object.hasOwn(row, "rules_template"), false);
        return rows;
      },
    }));
    assert.equal(await sweep(ensureNextSlot, true), null);
    assert.deepEqual(await sweep(listTournamentWork), []);
    assert.equal((await f.db.query("select state from public.poker_tournaments")).rows[0].state, "SCHEDULED");
    await f.db.exec("update private.tournament_runtime set registration_paused=false");
    assert.ok(await sweep(ensureNextSlot));
    assert.equal((await f.db.query("select state from public.poker_tournaments")).rows[0].state, "REGISTERING");
  } finally { await f.db.close(); }
});

test("the first unpaused sweep opens legacy Classic and Special offers without changing their terms", async () => {
  const f = await fixture();
  try {
    await f.db.exec(await readFile(new URL("../supabase/migrations/20261218000622_poker_special_cycle.sql", import.meta.url), "utf8"));
    await f.db.exec("update private.tournament_settings set special_enabled=true, special_cycle_minutes=15");
    const sweep = () => f.run(tx => ensureNextSlot(tx));
    const offers = async () => (await f.run(tx => readTournamentSummary(tx))).events;
    await sweep();
    assert.equal((await offers()).filter(e => e.registrationOpen).length, 2);
    await f.db.exec(`update public.poker_tournaments set state='SCHEDULED',
      slot_at=date_trunc('second',now()) + case when kind='SPECIAL' then interval '14 minutes' else interval '9 minutes' end,
      registration_opens_at=now()+interval '4 minutes';
      update private.tournament_runtime set registration_paused=true`);
    const terms = () => f.db.query("select id, kind, slot_at, rules from public.poker_tournaments order by kind").then(r => r.rows);
    const before = await terms();
    await sweep();
    assert.equal((await f.db.query("select id from public.poker_tournaments where state='SCHEDULED'")).rows.length, 2);
    await f.db.exec("update private.tournament_runtime set registration_paused=false");
    await sweep();
    assert.equal((await offers()).filter(e => e.registrationOpen).length, 2);
    assert.deepEqual(await terms(), before);
  } finally {
    await f.db.close();
  }
});

test("Special quotes survive a sweep, share across tables and cannot be substituted for Classic", async () => {
  const f = await fixture({ balance: 10000 });
  try {
    await f.db.exec(await readFile(new URL("../supabase/migrations/20261218000622_poker_special_cycle.sql", import.meta.url), "utf8"));
    const classic = await f.setOpenSlot();
    await f.db.exec("update private.tournament_settings set special_enabled=true");
    await f.run(tx => ensureNextSlot(tx));
    const read = () => f.run(tx => readTournamentSummary(tx));
    const first = (await read()).events.find(e => e.kind === "SPECIAL");
    assert.ok([500, 1000, 2500, 5000].includes(first.entryCh));
    assert.equal(new Date(first.slotAt).getUTCMinutes() % 20, 5);
    await f.run(tx => ensureNextSlot(tx));
    assert.deepEqual((await read()).events.find(e => e.kind === "SPECIAL"), first);
    assert.equal(first.registrationOpen, true);
    const buy = (n, entryCh = first.entryCh) => f.run(tx => registerForTournament(tx, {
      userId: U(n), requestKey: 'special-' + n, kind: first.kind, slotAt: first.slotAt, entryCh
    }, f.deps));
    await assert.rejects(buy(1, 100), /tournament_closed/);
    const one = await buy(1);
    assert.deepEqual(await buy(1), one);
    await assert.rejects(f.run(tx => registerForTournament(tx, { userId: U(1), requestKey: 'classic-1',
      slotAt: new Date(classic.slot_at).toISOString() }, f.deps)), /already_registered/);
    for (let n = 2; n <= 7; ++n) await buy(n);
    const special = (await read()).events.find(e => e.kind === 'SPECIAL');
    assert.equal(special.tables, 2);
    assert.equal(special.registeredTotal, 7);
    assert.equal(special.entryCh, first.entryCh);
    await f.db.exec("update public.chips_accounts set balance=0 where system_key='POKER_BOT_BANKROLL'");
    await f.db.exec("alter table public.poker_tournament_entries drop constraint poker_tournament_entries_tournament_id_kind_slot_at_fkey");
    const { rows } = await f.db.query("update public.poker_tournaments set registration_opens_at=now()-interval '1 minute', slot_at=date_trunc('second',now())-interval '2 seconds' where kind='SPECIAL' and table_index=1 returning id");
    const id = rows[0].id;
    const start = await f.run(tx => startTournament(tx, { tournamentId: id, ...startDeps }, f.deps));
    assert.equal(start.reason, 'insufficient_bankroll');
    assert.equal(Number((await f.db.query("select balance from public.chips_accounts where system_key=$1", [escrowKey(id)])).rows[0].balance), 0);
  } finally { await f.db.close(); }
});

test("stopping one cycle or the master switch refunds future entries once and rechecks the switch under lock", async () => {
  const f = await fixture({ balance: 10000 });
  try {
    for (const migration of ["20261218000622_poker_special_cycle", "20261218002152_poker_event_calendar"]) {
      await f.db.exec(await readFile(new URL("../supabase/migrations/" + migration + ".sql", import.meta.url), "utf8"));
    }
    const cup = { kind: "CUP_EVENING", enabled: true, name: "Evening", theme: "midnight",
      start: new Date(Date.now() + 11 * 3600000).toISOString().slice(0, 16), zone: "UTC",
      repeat: "once", registrationMinutes: 720, entryCh: 5000, firstPercent: 65, qualifyingDays: 0 };
    await f.db.query("update private.tournament_settings set special_enabled=true, event_calendar=$1::jsonb", [JSON.stringify([cup])]);
    await f.run(ensureNextSlot);
    // Keep both regular starts in the future even when the test runs across a cycle boundary.
    await f.db.exec("update public.poker_tournaments set slot_at=date_trunc('second',now())+interval '8 minutes' where kind in ('SIT_AND_GO','SPECIAL')");
    const { events } = await f.run(tx => readTournamentSummary(tx));
    const register = (kind, n) => {
      const { slotAt, entryCh } = events.find(e => e.kind === kind);
      return f.run(tx => registerForTournament(tx, { userId: U(n), requestKey: "stop-test-" + n, kind, slotAt, entryCh }, f.deps));
    };
    const classic = await register("SIT_AND_GO", 1);
    const special = await register("SPECIAL", 2);
    const evening = await register(cup.kind, 3);
    const pending = async () => (await f.run(listTournamentWork)).filter(t => t.withdrawn).map(t => t.id);
    const cancel = tournamentId => f.run(tx => cancelTournament(tx, { tournamentId, reason: "event_disabled" }, f.deps));
    await f.db.exec("update private.tournament_settings set special_enabled=false");
    assert.deepEqual(await pending(), [special.tournamentId]);
    await f.db.exec("update private.tournament_settings set special_enabled=true");
    assert.equal((await cancel(special.tournamentId)).refunded, 0);
    await f.db.exec("update private.tournament_settings set classic_enabled=false");
    assert.deepEqual(await pending(), [classic.tournamentId]);
    await f.db.exec("update private.tournament_runtime set registration_paused=true");
    assert.deepEqual(await pending(), []);
    assert.equal((await cancel(classic.tournamentId)).refunded, 0);
    await f.db.exec("update private.tournament_runtime set registration_paused=false");
    assert.equal((await cancel(classic.tournamentId)).refunded, 1);
    assert.equal(await f.bal(escrowKey(classic.tournamentId)), 0);
    assert.equal(await f.bal(U(3)), 5000);
    await f.db.exec("update private.tournament_settings set enabled=false");
    assert.deepEqual(await pending(), [special.tournamentId, evening.tournamentId]);
    for (const id of await pending()) {
      assert.equal((await cancel(id)).refunded, 1);
      assert.equal((await cancel(id)).refunded, 0);
      assert.equal(await f.bal(escrowKey(id)), 0);
    }
    assert.deepEqual(await pending(), []);
    for (const n of [1, 2, 3]) assert.equal(await f.bal(U(n)), 10000);
    assert.equal((await f.db.query("select count(*)::int as n from public.ledger_log where tx_type='TOURNAMENT_REFUND'")).rows[0].n, 3);
  } finally { await f.db.close(); }
});

test("themed calendar uses local wall time, immutable rules, confirmed wins and per-series cancellation", async () => {
  const { nextCalendarSlot } = await import("../netlify/functions/_shared/poker-tournaments.mjs");
  const f = await fixture();
  try {
    for (const name of ["20261218000622_poker_special_cycle", "20261218002152_poker_event_calendar"]) {
      await f.db.exec(await readFile(new URL("../supabase/migrations/" + name + ".sql", import.meta.url), "utf8"));
    }
    const start = new Date(Date.now() + 10 * 60000).toISOString().slice(0, 16);
    const cup = { kind: "CUP_FIRST", enabled: true, name: "Champions Cup", theme: "champions", start, zone: "UTC",
      repeat: "once", registrationMinutes: 30, entryCh: 500, firstPercent: 70, qualifyingDays: 30 };
    const next = (at, rule) => f.run(tx => nextCalendarSlot(tx, Date.parse(at), { ...cup, zone: "Europe/Warsaw", ...rule }));
    const daily = { start: "2027-03-26T02:30", repeat: "daily" };
    assert.equal(await next("2027-03-27T02:00:00Z", daily), Date.parse("2027-03-29T00:30:00Z"));
    assert.equal(await next("2027-03-27T02:00:00Z", { ...daily, until: "2027-03-28" }), null);
    assert.equal(await next("2027-03-27T02:00:00Z", { ...daily, repeat: "weekly" }), Date.parse("2027-04-02T00:30:00Z"));
    assert.equal(await next("2027-10-30T12:00:00Z", daily), Date.parse("2027-10-31T01:30:00Z"));
    const set = list => f.db.query("update private.tournament_settings set event_calendar = $1::jsonb", [JSON.stringify(list)]);
    await assert.rejects(set([cup, cup]));
    await assert.rejects(set([{ ...cup, zone: "Invalid/Zone" }]));
    await assert.rejects(set([{ ...cup, qualifyingDays: 0 }]));
    const prev = await f.setOpenSlot();
    // Yesterday's edition: its slot must not stay at now+120 s, which equals the next 10-minute Classic slot
    // whenever the test starts exactly 2 minutes before a cycle boundary (the new slot would then collide).
    await f.db.query("update public.poker_tournaments set state='FINISHING', slot_at=slot_at-interval '1 day', registration_opens_at=registration_opens_at-interval '1 day', finished_at=now()-interval '1 day' where id=$1", [prev.id]);
    await f.db.query(`insert into public.poker_tournament_entries(tournament_id,kind,slot_at,user_id,attempt,entry_tx_key,place)
      select id,kind,slot_at,$1,1,'history',1 from public.poker_tournaments where id=$2`, [U(1), prev.id]);
    await set([cup]);
    const sweep = async () => {
      await f.run(tx => ensureNextSlot(tx));
      for (const row of await f.run(listTournamentWork)) {
        if (row.withdrawn) await f.run(tx => cancelTournament(tx, { tournamentId: row.id, reason: "event_disabled" }, f.deps));
      }
    };
    await sweep();
    const summary = () => f.run(tx => readTournamentSummary(tx, { userId: U(1) }));
    const first = (await summary()).events.find(e => e.kind === cup.kind);
    assert.deepEqual(first.prizes.map(p => p.ch), [2100, 900]);
    assert.equal(first.series.theme, "champions");
    assert.equal((await summary()).me.eligibility[cup.kind].eligible, false);
    const buy = () => f.run(tx => registerForTournament(tx, { kind: cup.kind, slotAt: first.slotAt, entryCh: 500, userId: U(1), requestKey: "champions-1" }, f.deps));
    await assert.rejects(buy(), /qualification_required/);
    await f.db.query("update public.poker_tournaments set state='FINISHED' where id=$1", [prev.id]);
    assert.equal((await summary()).me.eligibility[cup.kind].eligible, true);
    await set([{ ...cup, entryCh: 2000, name: "Changed" }]);
    await sweep();
    assert.deepEqual((await summary()).events.find(e => e.kind === cup.kind), first);
    const receipt = await buy();
    assert.equal(await f.bal(U(1)), 500);
    assert.equal((await summary()).events.find(e => e.kind === cup.kind).remaining, 23);
    await set([]);
    await sweep();
    await sweep();
    assert.equal(await f.bal(U(1)), 1000);
    assert.equal(await f.bal(escrowKey(receipt.tournamentId)), 0);
    assert.ok((await summary()).next);

    // A hold refunds open registrations without destroying a future event at the same instant.
    const scheduled = { ...cup, kind: "CUP_LATER", registrationMinutes: 1 };
    const open = { ...cup, kind: "CUP_OPEN", repeat: "daily" };
    await set([scheduled, open]);
    await sweep();
    const edition = async kind => (await summary()).events.find(e => e.kind === kind);
    const before = await edition(scheduled.kind);
    assert.equal(before.registrationOpen, false);
    assert.equal((await edition(open.kind)).slotAt, before.slotAt);
    await f.run(tx => registerForTournament(tx, { kind: open.kind, slotAt: before.slotAt, entryCh: 500,
      userId: U(1), requestKey: "before-hold" }, f.deps));
    const hold = await f.run(tx => cancelSlot(tx, { slotAt: before.slotAt, reason: "maintenance" }, f.deps));
    assert.equal(hold.refunded, 1);
    assert.equal(await f.bal(U(1)), 1000);
    await sweep();
    assert.deepEqual(await edition(scheduled.kind), before);
    assert.equal(Date.parse((await edition(open.kind)).slotAt), Date.parse(before.slotAt) + 86400000);
  } finally { await f.db.close(); }
});

test("the same tournament hand gives the same tied places and prizes without ledger access", async () => {
  const { deriveTournamentHand } = await import("../shared/poker-domain/tournament-settlement.mjs");
  const { DEFAULT_TOURNAMENT_RULES, allocatePrizes } = await import("../shared/poker-domain/tournament.mjs");
  const entries = Array.from({ length: 6 }, (_, i) => ({
    participant_id: "p" + i, seat_no: i + 1, user_id: U(i+1), is_bot: false, place: null, eliminated_hand_id: null
  }));
  const participants = entries.map((e, i) => ({
    userId: e.user_id, seatNo: e.seat_no, startingStack: 1500, endingStack: i === 0 ? 9000 : 0
  }));
  const input = { rules: DEFAULT_TOURNAMENT_RULES, entries, handId: "h1", participants };
  const expected = deriveTournamentHand(input);
  const repeated = deriveTournamentHand({ ...input, entries: entries.toReversed() });
  assert.deepEqual(repeated, expected);
  assert.deepEqual(expected.eliminated.map(x => [x.place, x.sharedPlaces]), Array(5).fill([2,5]));
  const prizes = allocatePrizes(input.rules, [...expected.eliminated, ...expected.remaining]);
  assert.deepEqual(prizes.map(p => p.prizeCh).sort((a,b) => b-a), [390,42,42,42,42,42]);
  assert.throws(() => deriveTournamentHand({ ...input, participants: participants.slice(1) }));
  assert.throws(() => deriveTournamentHand({ ...input, participants: participants.with(0, { ...participants[0], endingStack: null }) }));
  assert.throws(() => deriveTournamentHand({ ...input, participants: participants.with(1, participants[0]) }));
  assert.throws(() => deriveTournamentHand({ ...input, participants: participants.with(1, { ...participants[1], seatNo: 6 }) }));
  assert.throws(() => deriveTournamentHand({ ...input, participants: participants.with(0, { ...participants[0], endingStack: 8999 }) }));
});
