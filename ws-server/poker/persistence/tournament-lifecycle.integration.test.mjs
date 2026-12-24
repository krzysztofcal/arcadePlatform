// #1634: run only against a fresh database created by the disposable PostgreSQL job.
import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import postgres from "postgres";
import { createPersistedBootstrapLoader, createPersistedBootstrapRepository } from "../bootstrap/persisted-bootstrap-repository.mjs";
import { createTableManager } from "../table/table-manager.mjs";
import { handleTurnTimeoutCommand } from "../handlers/turn-timeout.mjs";
import { stampTurnDeadline } from "../shared/poker-turn-timeout.mjs";
import { createTournamentRuntime } from "../runtime/tournament-runtime.mjs";
import { buildStateSnapshotPayload } from "../read-model/state-snapshot.mjs";
import { buildBootstrappedPokerState } from "../engine/poker-engine.mjs";
import { applyAction, runOutBlinds } from "../shared/poker-action-reducer.mjs";
import { createPersistedStateWriter, maybeWriteSettlementAudit } from "./persisted-state-writer.mjs";
import { activeEntries } from "../../../shared/poker-domain/tournament-settlement.mjs";
import { tournamentTableInfo, registerTournamentTable, resetTournamentRegistryForTests, setTournamentHandRecorder } from "../runtime/tournament-registry.mjs";
import { DEFAULT_TOURNAMENT_RULES } from "../../../shared/poker-domain/tournament.mjs";
import { recordTournamentSettledHand, lockSlot, finishTournamentByChips, payoutTournament,
  registerForTournament, startTournament, handleTournamentAccountDeletion, markTournamentTableClosed,
  cancelTournament, escrowKey } from "../../../netlify/functions/_shared/poker-tournaments.mjs";
import { applySeatsAndStacksToState, makeBotUserId } from "../../shared/poker-domain/bots.mjs";
import { postTransaction } from "../../../netlify/functions/_shared/chips-ledger.mjs";
import { advanceDeletion, requestDeletion, deleteAuthUser } from "../../../shared/account-deletion.mjs";
import { setTimeout as delay } from "node:timers/promises";

const tableId = "00000000-0000-4000-8000-000000000001";
const alice = "00000000-0000-4000-8000-000000000002";
const bob = "00000000-0000-4000-8000-000000000003";
const rules = { ...DEFAULT_TOURNAMENT_RULES, seats: 2, startingStack: 4500, prizeSplitBps: [10000] };
const database = "poker_lifecycle_test";
const at = "2026-12-19T17:50:16Z";
const migrations = new URL("../../../supabase/migrations/", import.meta.url);

function open() {
  const url = process.env.TEST_DB_URL;
  const options = { database, prepare: false, max: 1, connect_timeout: 3, onnotice() {}, connection: { statement_timeout: 4000 } };
  if (!process.env.CI && url === "postgresql:///poker_lifecycle_test" &&
      process.env.PGHOST?.startsWith(process.env.TMPDIR + "/lab.") && !process.env.PGHOST.includes("..")) {
    return postgres({ ...options, host: process.env.PGHOST, port: 45627 });
  }
  assert.equal(url === "postgresql://postgres:contractpass@127.0.0.1:5432/poker_lifecycle_test", true, "isolated TEST_DB_URL required");
  return postgres(url, options);
}

async function setup(sql) {
  const [check] = await sql`select current_database() as name,
    not exists(select 1 from pg_tables where schemaname in ('auth','public','private')) as empty`;
  assert.deepEqual(check, { name: database, empty: true });
  await sql.unsafe(`
    do $$ begin
      if not exists (select from pg_roles where rolname='anon') then create role anon noinherit; end if;
      if not exists (select from pg_roles where rolname='authenticated') then create role authenticated noinherit; end if;
      if not exists (select from pg_roles where rolname='service_role') then create role service_role noinherit; end if;
    end $$;
    create schema auth;
    create table auth.users(id uuid primary key, created_at timestamptz default now(), is_anonymous boolean default false);
    create function auth.uid() returns uuid language sql stable as $$ select null::uuid $$;
  `);
  const files = (await readdir(migrations)).sort();
  for (const file of files) {
    if (/^(20251218\d+_chips_ledger|20251219000000_chips_schema|2026011[678]\d+_poker_|2026021\d+_poker_|202607\d+_poker_)/.test(file)) {
      await sql.unsafe(await readFile(new URL(file, migrations), "utf8"));
    }
  }
  await sql`insert into auth.users(id) values (${alice}),(${bob})`;
  await sql`insert into poker_tables(id) values (${tableId})`;
  const [guards] = await sql`select to_regclass('poker_actions_hand_settled_hand_id_key') is not null as once,
    exists(select from pg_constraint where conrelid='poker_tables'::regclass and conname='poker_tables_lifecycle_kind_chk') as kind`;
  assert.deepEqual(guards, { once: true, kind: true });
}

function deal(small, handVersion = 398) {
  return buildBootstrappedPokerState({
    tableId, handVersion, dealerSeatNo: 1, stakes: { sb: 300, bb: 600 },
    startingStacks: { [alice]: small, [bob]: 9000 - small },
    coreState: { seats: { [alice]: 1, [bob]: 2 }, members: [{ userId: alice, seat: 1 }, { userId: bob, seat: 2 }] }
  });
}

function hand(small, handVersion) {
  const h = deal(small, handVersion);
  h.deck = ["2H", "3C", "7D", "8S", "9C"];
  h.holeCardsByUserId = { [alice]: ["4H", "5S"], [bob]: ["AC", "AD"] };
  return h;
}

function request(kind) {
  const before = hand(kind === "blind_runout" ? 150 : kind === "act" ? 450 : 1500);
  const nextState = kind === "blind_runout" ? runOutBlinds(before, at) :
    applyAction({ pokerState: before, userId: alice, action: kind === "act" ? "CALL" : "FOLD", nowIso: at }).state;
  assert.equal(nextState.phase, "SETTLED");
  if (kind === "act") assert.equal(nextState.stacks[alice], 0);
  const input = { tableId, expectedVersion: 398, nextState, meta: { mutationKind: kind } };
  if (kind === "act") input.durableActionRequest = {
    userId: alice, requestId: "test-request", payloadHash: "a".repeat(64),
    result: { status: "accepted", handId: before.handId, stateVersion: 399 }
  };
  return { before, input };
}

function nextDeal(input) {
  return { tableId, expectedVersion: 399, nextState: hand(input.nextState.stacks[alice], 400),
    meta: { mutationKind: "settled_rollover" } };
}

function writer(sql, deletion = false, log = () => {}) {
  return createPersistedStateWriter({
    env: { SUPABASE_DB_URL: "postgres://example.invalid", ACCOUNT_DELETION_ENABLED: deletion ? "1" : "0" },
    beginSql: fn => sql.begin(fn), klog: log
  });
}

async function reset(sql, kind) {
  const { before, input } = request(kind);
  await sql.unsafe("truncate poker_tournaments, poker_tournament_entries, poker_tournament_requests, poker_state, poker_actions, poker_requests, poker_hole_cards");
  const { deck, holeCardsByUserId, ...persisted } = before;
  await sql`insert into poker_state(table_id,version,state) values (${tableId},398,${sql.json(persisted)})`;
  const [t] = await sql`insert into poker_tournaments(slot_at, registration_opens_at, state, rules, table_id, started_at)
    values (date_trunc('second',now()), now()-interval '1 minute', 'RUNNING', ${sql.json(rules)}, ${tableId}, now())
    returning id, slot_at`;
  for (const [i, id] of [alice,bob].entries()) {
    await sql`insert into poker_tournament_entries(tournament_id,kind,slot_at,user_id,entry_tx_key,seat_no,start_stack)
      values(${t.id},'SIT_AND_GO',${t.slot_at},${id},${'e'+i},${i+1},4500)`;
  }
  registerTournamentTable(tableId, { tournamentId: t.id, state: "RUNNING" });
  setTournamentHandRecorder(recordTournamentSettledHand);
  return { input, t, before };
}

async function effects(reader) {
  const [row] = await reader`select version::int,
    (select count(*)::int from poker_actions where action_type='HAND_SETTLED') as audits,
    (select count(*)::int from poker_tournament_entries where place is not null) as places,
    (select count(*)::int from poker_requests) as receipts,
    (select state from poker_tournaments) as status from poker_state`;
  return row;
}

const untouched = { version: 398, audits: 0, places: 0, receipts: 0, status: "RUNNING" };
test("atomic tournament lifecycle on PostgreSQL", { timeout: 60000, skip: !process.env.CI && !process.env.TEST_DB_URL }, async ctx => {
  const db = open();
  const reader = open();
  ctx.after(async () => {
    resetTournamentRegistryForTests();
    await Promise.all([db.end({ timeout: 2 }), reader.end({ timeout: 2 })]);
  });
  await setup(db);
  for (const kind of ["STANDARD", "CONTINUOUS_BOT"]) {
    for (const deletion of [true, false]) {
      await ctx.test("pre-tournament schema " + kind + " deletion=" + deletion, async () => {
        await db.unsafe("truncate poker_state, poker_actions, poker_requests, poker_hole_cards");
        await db`update poker_tables set lifecycle_kind=${kind},
          managed_profile_key=${kind === "STANDARD" ? null : "CONTINUOUS_BOT_DEFAULT"}`;
        const { input, before } = request("timeout");
        await db`insert into poker_state(table_id,version,state) values (${tableId},397,'{}')`;
        const cash = writer(db, deletion);
        const start = { tableId, expectedVersion: 397, nextState: before, meta: { mutationKind: "start_hand" } };
        assert.ok((await cash.writeMutation(start)).ok);
        assert.ok((await cash.writeMutation(input)).ok);
        assert.ok((await cash.writeMutation(input)).alreadyApplied);
        assert.equal((await reader`select * from poker_actions where action_type='HAND_SETTLED'`).length, 1);
      });
    }
  }
  await db`update poker_tables set lifecycle_kind='STANDARD', managed_profile_key=null`;

  await db.unsafe(await readFile(new URL("20261217020000_poker_sit_and_go.sql", migrations), "utf8"));
  const [guard] = await db`select to_regprocedure('private.poker_tournaments_guard()') is not null as ok`;
  assert.ok(guard.ok);
  await db`update poker_tables set lifecycle_kind='TOURNAMENT'`;
  const w = writer(db);
  for (const kind of ["act", "timeout", "blind_runout"]) {
    for (const mode of ["js", "sql", "null", "ok"]) {
      await ctx.test(kind + " / " + mode, async () => {
        const { input } = await reset(db, kind);
        let calls = 0;
        const recorded = [];
        const failures = [];
        const attempt = writer(db, false, (event, data) => {
          if (event === "ws_tournament_hand_recorded") recorded.push(data);
          if (event === "ws_persisted_state_write_error") failures.push(data);
        });
        setTournamentHandRecorder(async (tx, args) => {
          calls++;
          if (mode === "js") throw new Error("forced_js_error");
          if (mode === "sql") await tx.unsafe("select 1/0");
          if (mode === "null") return null;
          return recordTournamentSettledHand(tx, args);
        });
        const first = await attempt.writeMutation(input);
        assert.equal(calls, 1);
        if (mode !== "ok") {
          assert.equal(first.ok, false);
          assert.deepEqual(recorded, []);
          assert.deepEqual(failures, [{ stage: "tournament_write", outcome: "retry",
            code: mode === "null" ? "elimination_unconfirmed" : "dependency_unavailable" }]);
          assert.deepEqual(await effects(reader), untouched);
          setTournamentHandRecorder(recordTournamentSettledHand);
          assert.ok((await attempt.writeMutation(input)).ok);
        } else assert.ok(first.ok);
        const after = await effects(reader);
        assert.deepEqual(after, { version: 399, audits: 1, places: kind === "timeout" ? 0 : 2,
          receipts: kind === "act" ? 1 : 0, status: kind === "timeout" ? "RUNNING" : "FINISHING" });
        const retry = await attempt.writeMutation(input);
        assert.equal(kind === "act" ? retry.outcome : retry.alreadyApplied, kind === "act" ? "durable_replay" : true);
        assert.deepEqual(await effects(reader), after);
        assert.deepEqual(recorded, [{ stillIn: kind === "timeout" ? 2 : 1, finished: kind !== "timeout" }]);
      });
    }
  }

  await ctx.test("registry and callback failures cannot acknowledge a settled hand", async () => {
    const { input, t } = await reset(db, "act");
    resetTournamentRegistryForTests();
    const reject = async (attempt = input) => {
      assert.equal((await w.writeMutation(attempt)).ok, false);
      assert.deepEqual(await effects(reader), untouched);
    };
    await reject();
    registerTournamentTable(tableId, { tournamentId: t.id });
    await reject();
    for (const wrong of [{ tournamentId: tableId }, { stillIn: 2 }, { finished: false }, { humansLeft: 2 }]) {
      setTournamentHandRecorder(async (tx, args) => ({ ...await recordTournamentSettledHand(tx, args), ...wrong }));
      await reject(); // Even writes made before the bad acknowledgement must roll back.
    }
    const logs = [];
    setTournamentHandRecorder(async () => { throw Error("private diagnostic"); });
    assert.equal((await writer(db, false, (event, data) => logs.push({ event, data })).writeMutation(input)).ok, false);
    const failure = logs.find(l => l.event === "ws_persisted_state_write_error");
    assert.deepEqual(failure.data, { stage: "tournament_write", code: "dependency_unavailable", outcome: "retry" });
    setTournamentHandRecorder(recordTournamentSettledHand);
    for (const corrupt of [
      s => { s.handSettlement.handId = "wrong"; }, s => { s.handId = ""; },
      s => { delete s.stacks[alice]; }, s => { s.handSeats.pop(); },
      s => { s.handSettlement.payouts[bob]++; }
    ]) {
      const bad = structuredClone(input);
      corrupt(bad.nextState);
      await reject(bad);
    }
    await db`insert into poker_actions(table_id,version,hand_id,action_type,meta)
      values(${tableId},397,${input.nextState.handId},'HAND_SETTLED','{}')`;
    assert.equal((await w.writeMutation(input)).ok, false);
    assert.deepEqual(await effects(reader), { ...untouched, audits: 1 });
  });

  await ctx.test("concurrent writers commit one version, replay checks eliminations and result", async () => {
    const { input, t } = await reset(db, "blind_runout");
    const results = await Promise.all([w.writeMutation(input), writer(reader).writeMutation(input)]);
    assert.ok(results.every(r => r.ok));
    assert.equal(results.filter(r => r.alreadyApplied).length, 1);
    const after = { version: 399, audits: 1, places: 2, receipts: 0, status: "FINISHING" };
    assert.deepEqual(await effects(reader), after);
    await db`update poker_tournament_entries set eliminated_hand_id=null, place=null, shared_places=null where user_id=${alice}`;
    const logs = [];
    assert.equal((await writer(db, false, (...args) => logs.push(args)).writeMutation(input)).ok, false);
    assert.deepEqual(logs, [["ws_persisted_state_write_error", { stage: "tournament_write", code: "elimination_unconfirmed", outcome: "retry" }]]);
    await assert.rejects(reader.begin(tx => payoutTournament(tx, { tournamentId: t.id })), { code: "tournament_result_mismatch" });
    assert.deepEqual(await effects(reader), { ...after, places: 1 });
  });

  await ctx.test("a stale audit cannot drive replay, rollover, expiry or direct FINISHING payout", async () => {
    const { input, t } = await reset(db, "timeout");
    assert.ok((await w.writeMutation(input)).ok);
    const args = { tournamentId: t.id, expectedVersion: 399, stacksByPlayerId: input.nextState.stacks };
    const expire = () => reader.begin(tx => finishTournamentByChips(tx, args));
    const mismatch = { code: "tournament_result_mismatch" };
    await db`update poker_actions set version=398`;
    const logs = [];
    assert.equal((await writer(db, false, (...args) => logs.push(args)).writeMutation(input)).ok, false);
    assert.deepEqual(logs, [["ws_persisted_state_write_error", { stage: "tournament_write", code: "version_conflict", outcome: "retry" }]]);
    const start = nextDeal(input);
    assert.equal((await w.writeMutation(start)).ok, false);
    await db`update poker_tournaments set started_at=now()-interval '41 minutes'`;
    await assert.rejects(expire(), mismatch);
    await db`update poker_actions set version=399`;
    await assert.rejects(reader.begin(tx => finishTournamentByChips(tx, { ...args, expectedVersion: 398 })), mismatch);
    await assert.rejects(reader.begin(tx => finishTournamentByChips(tx, {
      ...args, stacksByPlayerId: { [alice]: 4500, [bob]: 4500 }
    })), { code: "tournament_stacks_incomplete" });
    assert.equal((await w.writeMutation(start)).ok, false);
    assert.ok((await expire()).finished);
    assert.equal((await w.writeMutation(start)).ok, false);
    assert.equal((await w.writeMutation(input)).alreadyApplied, true);
    await db`update poker_actions set meta='{}'`;
    await assert.rejects(reader.begin(tx => payoutTournament(tx, { tournamentId: t.id })), mismatch);
    assert.equal((await effects(reader)).status, "FINISHING");
  });

  await ctx.test("slot contention never waits in reverse order, a committed new hand prevents expiry", async () => {
    const { input, t } = await reset(db, "timeout");
    assert.ok((await w.writeMutation(input)).ok);
    const start = nextDeal(input);
    await reader.begin(async tx => {
      await lockSlot(tx, t.slot_at);
      const logs = [];
      const busy = writer(db, false, (_, data) => logs.push(data.code));
      assert.equal((await busy.writeMutation(start)).ok, false);
      assert.ok(logs.includes("tournament_slot_busy"));
    });
    assert.ok((await w.writeMutation(start)).ok);
    assert.equal((await w.writeMutation(input)).ok, false);
    await db`update poker_tournaments set started_at=now()-interval '41 minutes'`;
    await assert.rejects(reader.begin(tx => finishTournamentByChips(tx, {
      tournamentId: t.id, expectedVersion: 400, stacksByPlayerId: start.nextState.stacks
    })), { code: "tournament_result_mismatch" });
    const final = applyAction({ pokerState: start.nextState, userId: alice, action: "FOLD", nowIso: at }).state;
    assert.ok((await w.writeMutation({ ...input, expectedVersion: 400, nextState: final })).ok);
  });

  await ctx.test("before the first hand only the original stacks can expire without an audit", async () => {
    const { t } = await reset(db, "timeout");
    const seats = [{ userId: alice, seatNo: 1 }, { userId: bob, seatNo: 2 }];
    const state = { tableId, phase: "INIT", handId: "", seats, stacks: { [alice]: 4500, [bob]: 4500 } };
    const expire = () => reader.begin(tx => finishTournamentByChips(tx, {
      tournamentId: t.id, expectedVersion: 0, stacksByPlayerId: state.stacks
    }));
    const store = () => db`update poker_state set version=0,state=${db.json(state)}`;
    await store();
    await assert.rejects(expire(), { code: "tournament_result_mismatch" });
    await db`update poker_tournaments set started_at=now()-interval '41 minutes'`;
    state.stacks = { [alice]: 4501, [bob]: 4499 };
    await store();
    await assert.rejects(expire(), { code: "tournament_result_mismatch" });
    state.stacks = { [alice]: 4500, [bob]: 4500 };
    await store();
    assert.ok((await expire()).finished);
    assert.deepEqual(await effects(reader), { ...untouched, status: "FINISHING", version: 0, places: 2 });
  });

  await ctx.test("a bust just before expiry takes precedence, a restarted payout pays once", async () => {
    const { input, t } = await reset(db, "act");
    await db`update poker_tournaments set started_at=now()-interval '39 minutes'`;
    assert.ok((await w.writeMutation(input)).ok);
    await db`update poker_tournaments set started_at=now()-interval '41 minutes'`;
    assert.equal((await reader.begin(tx => finishTournamentByChips(tx, {
      tournamentId: t.id, expectedVersion: 399, stacksByPlayerId: input.nextState.stacks
    }))).reason, "FINISHING");
    await db`insert into chips_accounts(account_type,user_id) values ('USER',${bob}) on conflict do nothing`;
    const key = "POKER_TOURNAMENT:" + t.id;
    await db`insert into chips_accounts(account_type,system_key,balance) values ('ESCROW',${key},200)`;
    let payouts = 0;
    const payout = () => reader.begin(tx => payoutTournament(tx, { tournamentId: t.id }, {
      async postTransaction({ userId, entries }) {
        assert.equal(userId, bob);
        assert.deepEqual(entries.map(e => e.amount), [-200, 200]);
        payouts++;
        await tx.unsafe("update chips_accounts set balance=balance-200 where system_key=$1", [key]);
        await tx.unsafe("update chips_accounts set balance=balance+200 where user_id=$1", [userId]);
      }
    }));
    assert.equal((await payout()).paid, 1);
    await db`delete from poker_actions`;
    assert.equal((await payout()).alreadyPaid, true);
    assert.equal(payouts, 1);
  });

  await ctx.test("a first deal matches the original field, a held slot or stale registry cannot deal", async () => {
    const { t } = await reset(db, "timeout");
    const seats = [{ userId: alice, seatNo: 1 }, { userId: bob, seatNo: 2 }];
    const state = { tableId, phase: "INIT", handId: "", seats, stacks: { [alice]: 4500, [bob]: 4500 } };
    await db`update poker_state set version=0,state=${db.json(state)}`;
    const first = { tableId, expectedVersion: 0, nextState: hand(4500, 1), meta: { mutationKind: "tournament_table_bootstrap" } };
    resetTournamentRegistryForTests();
    assert.equal((await w.writeMutation(first)).ok, false);
    registerTournamentTable(tableId, { tournamentId: bob });
    assert.equal((await w.writeMutation(first)).ok, false);
    registerTournamentTable(tableId, { tournamentId: t.id });
    await db`update poker_tournaments set started_at=now()-interval '41 minutes'`;
    assert.equal((await w.writeMutation(first)).ok, false);
    await db`update poker_tournaments set started_at=now()`;
    assert.ok((await w.writeMutation(first)).ok);
    assert.equal((await w.writeMutation(first)).alreadyApplied, true);
  });

  // Load the same sanitized JSON and seat rows as a new WS process. There is
  // deliberately no in-memory state, registry entry or private card cache.
  await db.unsafe(await readFile(new URL("20260808130000_poker_table_buy_in.sql", migrations), "utf8"));
  await db.unsafe(await readFile(new URL("20261011200000_poker_single_player_table_flag.sql", migrations), "utf8"));
  await db`update poker_tables set status='OPEN',max_players=2,buy_in=4500`;
  await db`insert into poker_seats(table_id,user_id,seat_no,status,is_bot,stack)
    values(${tableId},${alice},1,'ACTIVE',false,4500),(${tableId},${bob},2,'ACTIVE',false,4500)`;
  const beginSql = fn => reader.begin(fn);
  const repository = createPersistedBootstrapRepository({ env: { SUPABASE_DB_URL: "fixture" }, beginSql });
  function restart(options = {}) {
    resetTournamentRegistryForTests();
    const load = createPersistedBootstrapLoader({ repository, ensureTableInfo: id => runtime.ensureTableInfo(id) });
    const manager = createTableManager({ tableBootstrapLoader: load });
    const runtime = createTournamentRuntime({ beginSql, tableManager: manager, now: () => Date.parse(at), ...options });
    const restore = async () => {
      const loaded = await load({ tableId });
      return loaded.ok ? manager.restoreTableFromPersisted(tableId, loaded.table) : loaded;
    };
    return { manager, restore, runtime };
  }

  await ctx.test("a confirmed final hand restores once, missing places block first access and conflict recovery", async () => {
    const { input, t } = await reset(db, "act");
    assert.ok((await w.writeMutation(input)).ok);
    const saved = await effects(reader);
    const { manager, restore } = restart();
    assert.ok((await manager.ensureTableLoaded(tableId)).ok);
    assert.equal(tournamentTableInfo(tableId).tournamentId, t.id);
    assert.deepEqual(manager.persistedPokerState(tableId).stacks, input.nextState.stacks);
    assert.equal(manager.persistedStateVersion(tableId), 399);
    assert.equal(manager.prepareBlindRunout({ tableId }), null);
    assert.deepEqual(await effects(reader), saved);

    await db`update poker_tournament_entries set place=null,shared_places=null where user_id=${alice}`;
    manager.holdTournamentWrite(tableId);
    assert.equal((await restore()).ok, false);
    assert.equal(manager.isTableMutationBlocked(tableId), true);
    const cold = restart().manager;
    assert.equal((await cold.ensureTableLoaded(tableId)).ok, false);
    assert.deepEqual(cold.listTableIds(), []);
    assert.equal((await repository.load(tableId)).stateRow.state.phase, "SETTLED");
    await assert.rejects(reader.begin(tx => payoutTournament(tx, { tournamentId: t.id })), { code: "tournament_result_mismatch" });
  });

  await ctx.test("resubscribing to a live hand keeps the decision and only the player's own cards", async () => {
    const { t } = await reset(db, "act");
    const original = stampTurnDeadline(deal(450), Date.parse(at));
    const { deck, holeCardsByUserId, ...persisted } = original;
    await db`update poker_state set state=${db.json(persisted)}`;
    for (let attempt = 0; attempt < 2; attempt++) {
      const { manager, runtime } = restart();
      assert.ok((await manager.ensureTableLoaded(tableId)).ok);
      assert.equal(tournamentTableInfo(tableId).tournamentId, t.id);
      const live = manager.persistedPokerState(tableId);
      assert.equal(live.turnUserId, alice);
      assert.equal(live.turnDeadlineAt, original.turnDeadlineAt);
      assert.deepEqual(live.deck, deck);
      assert.deepEqual(live.holeCardsByUserId, holeCardsByUserId);
      const view = userId => buildStateSnapshotPayload({
        tableSnapshot: manager.tableSnapshot(tableId, userId), userId, tournamentRuntime: runtime
      });
      const spectator = "observer";
      assert.equal(manager.subscribe({ tableId, userId: spectator, ws: {} }).ok, true);
      const observed = view(spectator);
      assert.equal(observed.tournament.tournamentId, t.id);
      assert.equal(observed.private, undefined);
      assert.doesNotMatch(JSON.stringify(observed), /holeCards|handSeed|"deck"/);
      assert.deepEqual(view(alice).private.holeCards, holeCardsByUserId[alice]);
      assert.deepEqual(await effects(reader), untouched);
    }
  });

  await ctx.test("a busy slot, wrong registry or inconsistent blind keeps the table unavailable", async () => {
    const { t } = await reset(db, "blind_runout");
    const { manager } = restart();
    const load = () => manager.ensureTableLoaded(tableId);
    await db.begin(async tx => {
      await lockSlot(tx, t.slot_at);
      assert.equal((await load()).ok, false);
    });
    registerTournamentTable(tableId, { tournamentId: alice, rules });
    assert.equal((await load()).ok, false);
    registerTournamentTable(tableId, { tournamentId: t.id });
    await db`update poker_state set state=jsonb_set(state,'{bigBlind}','601')`;
    assert.equal((await load()).ok, false);
    assert.deepEqual(manager.listTableIds(), []);
    await db`update poker_state set state=jsonb_set(state,'{bigBlind}','600')`;
    assert.ok((await load()).ok);
    assert.deepEqual(await effects(reader), untouched);
  });

  await ctx.test("a saved flop requires a pot backed by the original contributions", async () => {
    await reset(db, "act");
    const called = applyAction({ pokerState: deal(4500), userId: alice, action: "CALL", nowIso: at }).state;
    const flop = applyAction({ pokerState: called, userId: bob, action: "CHECK", nowIso: at }).state;
    assert.equal(flop.phase, "FLOP");
    const { deck, holeCardsByUserId, ...persisted } = stampTurnDeadline(flop, Date.parse(at));
    await db`update poker_state set state=${db.json(persisted)}`;
    assert.ok((await restart().manager.ensureTableLoaded(tableId)).ok);
    await db`update poker_state set state=${db.json({ ...persisted, potTotal: flop.potTotal + 1 })}`;
    assert.equal((await restart().manager.ensureTableLoaded(tableId)).ok, false);
    assert.deepEqual(await effects(reader), untouched);
  });

  for (const mode of ["lost acknowledgement", "version conflict"]) {
    await ctx.test("restore after blind all-in " + mode + " never posts blinds or settles twice", async () => {
      await reset(db, "blind_runout");
      const original = deal(150);
      const { deck, holeCardsByUserId, ...legacy } = original;
      Object.assign(legacy, { turnUserId: alice, turnStartedAt: 10, turnDeadlineAt: 20010 });
      await db`update poker_state set state=${db.json(legacy)}`;
      const { manager, restore } = restart();
      assert.ok((await manager.ensureTableLoaded(tableId)).ok);
      const expected = runOutBlinds(original, new Date(at).toISOString());
      const snapshots = [];
      const run = () => handleTurnTimeoutCommand({
        tableId, tableManager: manager, nowMs: Date.parse(at), restoreTableFromPersisted: restore,
        broadcastStateSnapshots: () => snapshots.push(manager.persistedPokerState(tableId).phase),
        async persistMutatedState({ expectedVersion, nextStateOverride, mutationKind }) {
          assert.equal(mutationKind, "blind_runout");
          assert.equal(expectedVersion, 398);
          assert.deepEqual(nextStateOverride.stacks, expected.stacks);
          if (mode === "version conflict") {
            await db`update poker_state set version=400`;
          }
          const result = await w.writeMutation({ tableId, expectedVersion, nextState: nextStateOverride, meta: { mutationKind } });
          assert.equal(result.ok, mode === "lost acknowledgement");
          return result.ok ? { ok: false, reason: "db_error" } : result;
        }
      });
      assert.equal((await run()).ok, false);
      const restored = manager.persistedPokerState(tableId);
      assert.equal(restored.handId, original.handId);
      if (mode === "version conflict") {
        assert.deepEqual(snapshots, ["PREFLOP"]);
        assert.equal(manager.persistedStateVersion(tableId), 400);
        assert.deepEqual(restored.stacks, original.stacks);
        assert.deepEqual(await effects(reader), { ...untouched, version: 400 });
      } else {
        assert.deepEqual(snapshots, ["SETTLED"]);
        assert.equal(manager.persistedStateVersion(tableId), 399);
        assert.deepEqual(restored.handSettlement, expected.handSettlement);
        assert.deepEqual(restored.stacks, expected.stacks);
        assert.equal((await run()).changed, false);
        assert.equal((await effects(reader)).audits, 1);
      }
    });
  }
  await classicLifecycle(ctx, db, reader, restart);
});

// B4. Keep the actual ledger triggers, retirement constraints and Auth FKs.
// Only the unrelated profile/bonus columns and access settings need fixtures.
async function installClassic(db) {
  await db.unsafe(`
    truncate auth.users, poker_tables, poker_tournaments, chips_accounts, chips_transactions cascade;
    create schema extensions;
    alter table poker_tables alter column id set default '${tableId}';
    alter extension pgcrypto set schema extensions;
    create table bonus_campaigns(id uuid primary key, created_by uuid);
    create table bonus_campaign_eligible_users(campaign_id uuid, user_id uuid, created_by uuid);
    create table bonus_claims(campaign_id uuid, user_id uuid);
    create table favorites(user_id uuid);
    create table user_profiles(user_id uuid primary key references auth.users, avatar_key text,
      public_profile_blocked boolean, avatar_variant text);
    create table profile_avatar_uploads(id uuid primary key, user_id uuid, source_path text);
    create table poker_access_policy(id integer);
    alter table poker_tables add column is_slow_only boolean default false;
    alter table chips_accounts add column poker_auto_class text default 'NORMAL',
      add column poker_access_override text default 'AUTO', add column poker_access_revision bigint default 1,
      add column poker_auto_slow_at timestamptz;
  `);
  const install = async file => db.unsafe(await readFile(new URL(file, migrations), "utf8"));
  const files = (await readdir(migrations)).sort();
  await install("20251218234500_raise_insufficient_funds.sql");
  for (const file of files) {
    if (/^(20251219(0005|0010|0020|0030)|2025122[0134])\d+_chips_|^(20260810120000|20260811170000|20261218000622|20261218002152)_/.test(file)) {
      await install(file);
    }
  }
  for (const part of ["requests", "wallet-retirement", "avatar-tracking"]) {
    await install("../manual/1117-account-deletion-" + part + "-v2.sql");
  }
  for (const file of files) {
    if (/^202610(19|20|22)\d+_account_avatar_/.test(file)) await install(file);
  }
  await db.unsafe(`
    alter table profile_avatar_uploads enable trigger account_avatar_manifest_guard_v3;
    insert into private.avatar_tracking_cutover(marker,cutover_at,legacy_inventory_verified,upload_bucket,public_bucket)
      values('fixture',now()-interval '1 day',true,'profile-avatar-uploads','profile-avatars');
    update private.tournament_settings set enabled=true;
  `);
}

const bank = "POKER_BOT_BANKROLL";
async function classic(db, people = [alice, bob], balance = 1000) {
  resetTournamentRegistryForTests();
  await db.unsafe(`truncate auth.users, poker_tables, poker_tournaments, account_deletion_requests,
    chips_accounts, chips_transactions, chips_transaction_idempotency cascade;
    insert into chips_accounts(account_type,system_key) values ('SYSTEM','GENESIS');`);
  await db.unsafe(await readFile(new URL("20260810100000_poker_bot_bankroll.sql", migrations), "utf8"));
  for (const userId of people) {
    await db`insert into auth.users(id) values (${userId})`;
    await db`insert into chips_accounts(account_type,user_id) values ('USER',${userId})`;
    await db.begin(tx => postTransaction({ tx, userId, txType: "MINT", idempotencyKey: "fixture:" + userId,
      entries: [{ accountType: "SYSTEM", systemKey: "GENESIS", amount: -balance },
        { accountType: "USER", userId, amount: balance }] }));
  }
  const [t] = await db`insert into poker_tournaments(slot_at, registration_opens_at, state, rules)
    select date_trunc('second',clock_timestamp()) + interval '2 seconds', now()-interval '1 minute', 'REGISTERING', rules_template
    from private.tournament_settings returning id, slot_at`;
  await db`insert into chips_accounts(account_type,system_key) values ('ESCROW',${escrowKey(t.id)})`;
  for (const userId of people) {
    const register = () => db.begin(tx => registerForTournament(tx, {
      userId, requestKey: "enter-" + userId, slotAt: t.slot_at.toISOString(), entryCh: 100
    }));
    const first = await register();
    assert.deepEqual(await register(), first);
  }
  // Wait on the database clock. Never change an entry's slot or drop its composite FK.
  const due = async () => {
    const [{ ms }] = await db`select ceil(extract(epoch from (slot_at-clock_timestamp()))*1000)::int ms from poker_tournaments where id=${t.id}`;
    await delay(Math.max(0, ms) + 2);
  };
  const start = tx => startTournament(tx, { tournamentId: t.id, makeBotUserId, applySeatsAndStacksToState, botProfile: () => "NORMAL" });
  return { id: t.id, due, start };
}

async function classicLifecycle(ctx, db, reader, restart) {
  await installClassic(db);
  const old = process.env.ACCOUNT_DELETION_ENABLED;
  const xpMode = process.env.XP_TEST_MODE;
  process.env.XP_TEST_MODE = "1";
  const { createAccountDeletionRuntime } = await import("../runtime/account-deletion.mjs");
  ctx.after(() => {
    if (xpMode === undefined) delete process.env.XP_TEST_MODE;
    else process.env.XP_TEST_MODE = xpMode;
    if (old === undefined) delete process.env.ACCOUNT_DELETION_ENABLED;
    else process.env.ACCOUNT_DELETION_ENABLED = old;
  });
  process.env.ACCOUNT_DELETION_ENABLED = "1";
  const fresh = () => {
    const commands = [], failures = [];
    let busy = false;
    const ws = restart({
      now: Date.now, broadcastStateSnapshots() {}, broadcastToTable() {}, sendToUser() {}, scheduleBotStep() {},
      klog(event, data) { if (event === "ws_tournament_failed") failures.push(data); },
      async enqueueTableCommand({ commandName, run }) {
        assert.equal(busy, false, "never wait on a nested table command");
        commands.push(commandName);
        busy = true;
        try { return await run(); } finally { busy = false; }
      }
    });
    const sweep = async () => {
      await ws.runtime.sweep();
      assert.deepEqual(failures, []);
    };
    return { ...ws, commands, sweep };
  };
  await ctx.test("Classic: six funded seats, partial blind across restart, lost acknowledgements and deletion", async () => {
    const game = await classic(db);
    await game.due();
    const res = await db.begin(game.start);
    assert.ok(res.started, res.reason);
    assert.equal(res.tableId, tableId);
    assert.equal((await reader.begin(game.start)).started, false);
    await assert.rejects(reader.begin(tx => postTransaction({
      tx, userId: null, txType: "TOURNAMENT_ENTRY", idempotencyKey: "tournament-entry:" + game.id + ":bot:3",
      entries: [{ accountType: "SYSTEM", systemKey: bank, amount: -101 },
        { accountType: "ESCROW", systemKey: escrowKey(game.id), amount: 101 }]
    })), { code: "chips_idempotency_conflict" });
    const ws = fresh();
    assert.ok(await ws.runtime.ensureTableInfo(tableId));
    await playToHeadsUp(db);
    const deletion = await deletingPlayer(createAccountDeletionRuntime, db, bob);
    assert.equal((await deletion.advance()).waiting, true);
    assert.equal(deletion.leaves.length, 0);
    const final = deal(150, 9);
    await db`update poker_tournaments set started_at=now()-interval '31 minutes' where id=${game.id}`;
    const dealt = await writer(db, true).writeMutation({
      tableId, expectedVersion: 8, nextState: final, meta: { mutationKind: "settled_rollover" }
    });
    assert.ok(dealt.ok, dealt.reason);
    await recoverFinal(db, fresh, final);
    await payAndClose(db, game.id, fresh);
    await checkMoney(db, game.id, [bank, alice]);
    await finishDeletion(db, deletion, game.id, 900);
    await replayClosed(db, fresh, game.id);
  });

  await ctx.test("deletion wins the slot before start: one refund, no table even after retry", async () => {
    const game = await classic(db, [alice]);
    const deletion = await deletingPlayer(createAccountDeletionRuntime, db, alice);
    await game.due();
    let results;
    const step = await deletion.advance({ race: async refund => {
      results = await inSlotOrder(db, reader, refund, game.start);
    } });
    assert.deepEqual(results, [{ refunded: 1, marked: 0 }, { started: false, reason: "no_players" }]);
    assert.equal(step.state.phase, "burn");
    assert.equal((await db.begin(game.start)).started, false);
    assert.deepEqual(await db.begin(tx => cancelTournament(tx, { tournamentId: game.id })), { cancelled: 0, refunded: 0 });
    assert.equal((await db`select 1 from poker_tables`).length, 0);
    await checkMoney(db, game.id, null);
  });

  await ctx.test("cancellation refunds once and sweep closes only a linked table", async () => {
    const game = await classic(db, [alice]);
    const cancel = tx => cancelTournament(tx, { tournamentId: game.id, reason: "maintenance" });
    assert.deepEqual(await db.begin(cancel), { cancelled: 1, refunded: 1 });
    assert.deepEqual(await reader.begin(cancel), { cancelled: 0, refunded: 0 });
    const empty = fresh();
    await empty.sweep();
    assert.deepEqual(empty.commands, []);
    await checkMoney(db, game.id, null);

    // Independent recovery case. Normal pre-start cancellation creates no table.
    await db`insert into poker_tables(id, lifecycle_kind) values (${tableId},'TOURNAMENT')`;
    await db`insert into chips_accounts(account_type,system_key) values ('ESCROW',${"POKER_TABLE:" + tableId})`;
    await db`insert into poker_state(table_id,state) values (${tableId},${db.json({ tableId, phase: "INIT", stacks: {}, seats: [] })})`;
    await db`update poker_tournaments set table_id=${tableId} where id=${game.id}`;
    const before = await evidence(db);
    const linked = fresh();
    await linked.sweep();
    assert.deepEqual(linked.commands, ["tournament_table_close"]);
    assert.ok((await db.begin(tx => markTournamentTableClosed(tx, { tournamentId: game.id, tableId }))).closed);
    assert.equal((await db`select version::int from poker_state where table_id=${tableId}`)[0].version, 1);
    assert.deepEqual(await evidence(db), before);
  });

  await ctx.test("saved partial blind: busy wallet rolls back, start beats refund and deletion beats payout", async () => {
    const game = await classic(db, [alice, bob], 100);
    await game.due();
    await busyWallet(db, reader, game.start);
    const deletion = await deletingPlayer(createAccountDeletionRuntime, db, bob);
    let first;
    const waiting = await deletion.advance({ race: async mark => {
      first = await inSlotOrder(db, reader, game.start, mark);
    } });
    assert.ok(first[0].started);
    assert.deepEqual(first[1], { refunded: 0, marked: 1 });
    assert.ok(waiting.waiting);
    assert.deepEqual(deletion.leaves, []);
    const final = await savedFinal(db, game.id);
    await recoverFinal(db, fresh, final);
    const pay = tx => payoutTournament(tx, { tournamentId: game.id });
    await busyWallet(db, reader, pay);
    let second;
    const retry = await deletion.advance({ race: async mark => {
      second = await inSlotOrder(db, reader, mark, pay);
    } });
    assert.deepEqual(second, [{ refunded: 0, marked: 1 }, { ok: true, paid: 2 }]);
    assert.ok(retry.waiting);
    await fresh().sweep();
    await checkMoney(db, game.id, [bank, alice]);
    await finishDeletion(db, deletion, game.id, 0);
  });

  await ctx.test("saved settlement: payout wins the slot, an already credited prize stays paid", async () => {
    const game = await classic(db);
    await game.due();
    assert.ok((await db.begin(game.start)).started);
    await savedSettlement(db, game.id);
    const pay = tx => payoutTournament(tx, { tournamentId: game.id });
    const results = await inSlotOrder(db, reader, pay, tx => handleTournamentAccountDeletion(tx, { userId: bob }));
    assert.deepEqual(results, [{ ok: true, paid: 2 }, { refunded: 0, marked: 0 }]);
    const deletion = await deletingPlayer(createAccountDeletionRuntime, db, bob);
    assert.ok((await deletion.advance()).waiting);
    assert.ok((await reader.begin(pay)).alreadyPaid);
    await checkMoney(db, game.id, [bob, alice]);
    // An abort after all four writes must roll them all back.
    const snapshot = () => db`select t.table_closed_at,p.status,s.state,s.version,
      (select jsonb_agg(to_jsonb(ps) order by seat_no) from poker_seats ps) seats
      from poker_tournaments t join poker_tables p on p.id=t.table_id join poker_state s on s.table_id=p.id`;
    const before = await snapshot();
    await assert.rejects(reader.begin(async tx => {
      await markTournamentTableClosed(tx, { tableId, tournamentId: game.id });
      throw new Error("abort close");
    }), /abort close/);
    assert.deepEqual(await snapshot(), before);
    const ws = fresh();
    await ws.sweep();
    assert.deepEqual(ws.commands, ["tournament_table_close"]);
    await finishDeletion(db, deletion, game.id, 1290);
  });

  await ctx.test("saved CLOSED: two requests preserve each other's receipts and never restore the table", async () => {
    const game = await classic(db);
    await game.due();
    assert.ok((await db.begin(game.start)).started);
    await savedSettlement(db, game.id);
    await db.begin(tx => payoutTournament(tx, { tournamentId: game.id }));
    // This checkpoint must also cover privacy and retries if the closer breaks.
    await db.unsafe(`
      update poker_tables set status='CLOSED';
      update poker_state set version=11, state=state || '{"phase":"HAND_DONE","handId":"","stacks":{},
        "pot":0,"potTotal":0,"contributionsByUserId":{},"turnUserId":null}'::jsonb;
      update poker_seats set status='INACTIVE',stack=0;
      update poker_tournaments set table_closed_at=now() where state='FINISHED';
    `);
    const first = await deletingPlayer(createAccountDeletionRuntime, db, bob);
    const second = await deletingPlayer(createAccountDeletionRuntime, reader, alice);
    await finishDeletion(db, first, game.id, 1290);
    const saved = await first.read();
    for (const phase of ["burn", "cleanup", "auth", "completed"]) {
      assert.equal((await second.advance()).state?.phase, phase);
    }
    assert.deepEqual(await first.read(), saved);
    assert.deepEqual(second.calls, ["GET", "DELETE", "GET"]);
    const done = await evidence(db);
    checkTransfer(done.ledger, "account-delete:" + second.requestId + ":burn:v1", "BURN", alice, "GENESIS", 1110);
    await replayClosed(db, fresh, game.id);
    assert.deepEqual(await evidence(db), done);
  });

  for (const lastOut of [false, true]) {
    await ctx.test(lastOut ? "last human bust leaves two bots" : "expiry between hands pays now and only sweep closes", async () => {
      const game = await classic(db, lastOut ? [alice] : [alice, bob]);
      await game.due();
      assert.ok((await db.begin(game.start)).started);
      assert.ok(await fresh().runtime.ensureTableInfo(tableId));
      await playToHeadsUp(db, lastOut);
      if (lastOut) {
        await payAndClose(db, game.id, fresh);
        await checkMoney(db, game.id, [bank, bank]);
      } else {
        await db`update poker_tournaments set started_at=now()-interval '41 minutes' where id=${game.id}`;
        const ws = fresh();
        assert.ok((await ws.manager.ensureTableLoaded(tableId)).ok);
        const ended = await ws.runtime.handleSettled({ tableId });
        assert.equal(ended.reason, "tournament_time_limit");
        assert.deepEqual(ws.commands, []);
        assert.deepEqual(ws.manager.listTableIds(), [tableId]);
        await closePaid(db, game.id, fresh);
        await checkMoney(db, game.id, [bob, alice]);
      }
    });
  }
}

// The fixed table UUID selects a reproducible engine deal. The opener folds
// a 1350 raise to a short all-in. Four players bust. Seat 2 wins the pot.
async function playToHeadsUp(db, lastHumanOut = false) {
  const members = await db`select user_id as "userId",seat_no as seat from poker_seats order by seat_no`;
  assert.equal(members.length, 6);
  const [{ state }] = await db`select state from poker_state`;
  assert.deepEqual(Object.values(state.stacks), Array(6).fill(1500));
  const seats = Object.fromEntries(members.map(m => [m.userId, m.seat]));
  let h = buildBootstrappedPokerState({ tableId, coreState: { members, seats }, handVersion: 1,
    startingStacks: state.stacks, dealerSeatNo: lastHumanOut ? 6 : 4, stakes: { sb: 10, bb: 20 } });
  const w = writer(db, true);
  let version = 0;
  const save = async mutationKind => {
    const saved = await w.writeMutation({ tableId, expectedVersion: version, nextState: h, meta: { mutationKind } });
    assert.ok(saved.ok, saved.reason);
    assert.equal(saved.newVersion, ++version);
  };
  await save("tournament_table_bootstrap");
  for (const [action, amount] of [["RAISE", 1350], ["RAISE", 1500], ["CALL"], ["CALL"], ["CALL"], ["CALL"], ["FOLD"]]) {
    const result = applyAction({ pokerState: h, userId: h.turnUserId, action, amount, nowIso: at });
    assert.ok(result.ok, result.reason);
    h = result.state;
    await save("act");
  }
  assert.equal(h.phase, "SETTLED");
  assert.deepEqual([h.stacks[alice], h.stacks[members[1].userId]], [lastHumanOut ? 0 : 150, 8850]);
  assert.equal((await db`select 1 from poker_tournament_entries where eliminated_hand_id=${h.handId}`).length, 4);
}

async function recoverFinal(db, fresh, final) {
  const ws = fresh();
  const loaded = await ws.manager.ensureTableLoaded(tableId);
  assert.ok(loaded.ok, loaded.message || loaded.code);
  const live = ws.manager.persistedPokerState(tableId);
  assert.deepEqual(live.holeCardsByUserId, final.holeCardsByUserId);
  assert.deepEqual(live.deck, final.deck);
  assert.equal(live.contributionsByUserId[alice], 150);
  let mutation;
  const run = await handleTurnTimeoutCommand({
    tableId, tableManager: ws.manager, nowMs: Date.parse(at), restoreTableFromPersisted: ws.restore,
    broadcastStateSnapshots() {},
    async persistMutatedState({ expectedVersion, nextStateOverride, mutationKind }) {
      assert.equal(mutationKind, "blind_runout");
      mutation = { tableId, expectedVersion, nextState: nextStateOverride, meta: { mutationKind } };
      const result = await writer(db, true).writeMutation(mutation);
      assert.ok(result.ok, result.reason);
      return { ok: false, reason: "db_error" }; // commit succeeded, reply lost
    }
  });
  assert.equal(run.ok, false);
  assert.equal(ws.manager.persistedPokerState(tableId).phase, "SETTLED");
  const next = fresh();
  assert.ok((await next.manager.ensureTableLoaded(tableId)).ok);
  const settled = next.manager.persistedPokerState(tableId);
  assert.deepEqual(settled.stacks, { [alice]: 0, [bob]: 9000 });
  assert.deepEqual(settled.handSettlement, runOutBlinds(final, new Date(at).toISOString()).handSettlement);
  assert.equal((await writer(db, true).writeMutation(mutation)).alreadyApplied, true);
  assert.equal((await db`select 1 from poker_actions where hand_id=${final.handId} and action_type='HAND_SETTLED'`).length, 1);
}

async function payAndClose(db, tournamentId, fresh) {
  const status = async () => (await db`select state,table_closed_at from poker_tournaments where id=${tournamentId}`)[0];
  assert.equal((await status()).state, "FINISHING");
  const payment = fresh();
  await payment.sweep();
  assert.deepEqual(payment.commands, []);
  assert.deepEqual(await status(), { state: "FINISHED", table_closed_at: null });
  await closePaid(db, tournamentId, fresh);
}

async function closePaid(db, tournamentId, fresh) {
  const paid = await evidence(db);
  const closing = fresh();
  assert.ok((await closing.manager.ensureTableLoaded(tableId)).ok);
  await closing.sweep();
  assert.deepEqual(closing.commands, ["tournament_table_close"]);
  assert.deepEqual(closing.manager.listTableIds(), []);
  assert.ok((await db`select table_closed_at from poker_tournaments where id=${tournamentId}`)[0].table_closed_at);
  assert.deepEqual(await evidence(db), paid);
  await replayClosed(db, fresh, tournamentId);
}

async function replayClosed(db, fresh, tournamentId) {
  const snapshot = () => db`select version,state from poker_state where table_id=${tableId}`;
  const before = await snapshot();
  const ws = fresh();
  await ws.sweep();
  assert.deepEqual(ws.commands, []);
  assert.equal((await db.begin(tx => payoutTournament(tx, { tournamentId }))).alreadyPaid, true);
  assert.deepEqual(await db.begin(tx => markTournamentTableClosed(tx, { tournamentId, tableId })), { closed: true, tableId });
  assert.deepEqual(await snapshot(), before);
  assert.deepEqual(ws.manager.listTableIds(), []);
}

async function deletingPlayer(createRuntime, db, userId) {
  const beginSql = fn => db.begin(fn);
  const { request_id: requestId, phase } = await beginSql(tx => requestDeletion(tx, userId));
  assert.equal(phase, "preparing");
  const calls = [], leaves = [], logs = [];
  const env = { ACCOUNT_DELETION_ENABLED: "1", ACCOUNT_DELETION_AVATAR_TRACKING_MARKER: "fixture",
    // Exercise the Stage guard. Supabase HTTP is local to fetchImpl below.
    SUPABASE_URL: "https://krydukthwdvccggbyjfw.supabase.co", SUPABASE_SERVICE_ROLE_KEY: "fixture-only" };
  const fetchImpl = async (url, options) => {
    assert.equal(url, env.SUPABASE_URL + "/auth/v1/admin/users/" + userId);
    calls.push(options.method || "GET");
    if (options.method === "DELETE") {
      await db`delete from auth.users where id=${userId}`;
      throw new Error("lost Auth response");
    }
    const [person] = await db`select id from auth.users where id=${userId}`;
    return person ? { ok: true, json: async () => person } : { status: 404 };
  };
  const read = async () => (await db`select * from account_deletion_requests where request_id=${requestId}`)[0];
  const advance = async ({ lose, race, ...overrides } = {}) => {
    await db`update account_deletion_requests set next_attempt_at=clock_timestamp()
      where request_id=${requestId} and status in ('PENDING','RETRY')`;
    const { steps } = createRuntime({ beginSql, env, redisIsMemory: false,
      async disconnectUser() {}, async blockIdentity() {}, leaveFromTable: async args => leaves.push(args),
      coordinatePokerPrivacy: (_context, _id, run) => run(),
      cleanupAvatars: async () => ({ done: true }), cleanupRedis: async () => ({ done: true }),
      deleteAuth: opts => deleteAuthUser({ ...opts, fetchImpl }), ...overrides });
    if (race) {
      const poker = steps.poker;
      steps.poker = async context => {
        await race(tx => handleTournamentAccountDeletion(tx, { userId,
          deletionLease: { requestId, generation: context.generation } }));
        return poker(context); // the worker retries the committed slot decision
      };
    }
    if (lose) {
      const effect = steps[lose];
      steps[lose] = async context => {
        const result = await effect(context);
        if (result.done) throw new Error("lost phase reply");
        return result;
      };
    }
    return advanceDeletion({ beginSql, requestId, steps, klog: (_, fields) => logs.push(fields) });
  };
  assert.equal((await advance()).state.phase, "poker");
  return { requestId, userId, read, advance, calls, leaves, logs };
}

async function evidence(db) {
  return {
    result: await db`select result from poker_tournaments where table_id=${tableId}`,
    audit: await db`select * from poker_actions where action_type='HAND_SETTLED' order by version`,
    ledger: await db`select t.id, t.idempotency_key, r.transaction_id, t.tx_type, a.id account, e.amount::int,
        coalesce(a.system_key, a.user_id::text, a.retired_user_id::text) as owner
      from chips_transactions t join chips_entries e on e.transaction_id=t.id join chips_accounts a on a.id=e.account_id
      left join chips_transaction_idempotency r on r.idempotency_key=t.idempotency_key
      order by t.id, e.amount`
  };
}

function checkTransfer(ledger, key, type, from, to, amount) {
  const rows = ledger.filter(r => r.idempotency_key === key);
  assert.deepEqual(rows.map(r => [r.tx_type, r.owner, r.amount]), [[type, from, -amount], [type, to, amount]]);
  assert.ok(rows[0].id);
  assert.ok(rows.every(r => r.id === rows[0].id && r.transaction_id === r.id));
  return rows[0].id;
}

async function checkMoney(db, id, winners) {
  const entries = await db`select * from poker_tournament_entries where tournament_id=${id} order by seat_no`;
  const pool = escrowKey(id);
  const { ledger } = await evidence(db);
  const sums = new Map();
  for (const r of ledger) sums.set(r.id, (sums.get(r.id) ?? 0) + r.amount);
  assert.ok([...sums.values()].every(n => n === 0));
  const keys = new Set(ledger.filter(r => r.tx_type.startsWith("TOURNAMENT_")).map(r => r.idempotency_key));
  assert.equal(entries.length, winners ? 6 : 1);
  for (const e of entries) {
    const entry = "tournament-entry:" + (e.is_bot ? id + ":bot:" + e.seat_no : e.id);
    assert.equal(e.entry_tx_key, entry);
    checkTransfer(ledger, entry, "TOURNAMENT_ENTRY", e.user_id || bank, pool, 100);
    keys.delete(entry);
    const refund = "tournament-refund:" + e.id;
    assert.equal(e.refund_tx_key, winners ? null : refund);
    if (!winners) {
      checkTransfer(ledger, refund, "TOURNAMENT_REFUND", pool, e.user_id, 100);
      keys.delete(refund);
      continue;
    }
    const prize = "tournament-prize:" + id + ":" + e.participant_id;
    const amount = [390, 210][e.place - 1] ?? 0;
    assert.equal(Number(e.prize_ch), amount);
    assert.equal(e.prize_tx_key, amount ? prize : null);
    if (amount) {
      checkTransfer(ledger, prize, "TOURNAMENT_PRIZE", pool, winners[e.place - 1], amount);
      keys.delete(prize);
    }
  }
  assert.equal(keys.size, 0);
  // The scheduler also opens an empty pool for the next start.
  const accounts = await db`select system_key,balance::int from chips_accounts where account_type='ESCROW'`;
  assert.ok(accounts.every(a => a.balance === 0));
  assert.ok(accounts.some(a => a.system_key === pool));
  assert.equal(accounts.some(a => a.system_key === "POKER_TABLE:" + tableId), !!winners);
}

async function finishDeletion(db, deletion, id, amount) {
  const { advance, read, requestId, userId, calls, logs } = deletion;
  assert.equal((await advance()).state?.phase, "burn");
  assert.ok((await advance({ lose: "burn" })).retryable);
  const before = await evidence(db);
  const receipt = (await read()).progress.walletRetirement;
  assert.equal(receipt.noBurn, amount === 0);
  assert.equal(receipt.amount, amount);
  const burn = "account-delete:" + requestId + ":burn:v1";
  if (amount) {
    assert.equal(checkTransfer(before.ledger, burn, "BURN", userId, "GENESIS", amount), receipt.burnTransactionId);
  } else {
    assert.equal(before.ledger.some(row => row.idempotency_key === burn), false);
  }
  assert.equal((await advance()).state?.phase, "cleanup");
  const peers = () => db`select * from poker_seats where user_id<>${userId} order by seat_no`;
  const state = async () => (await db`select version::int, state from poker_state where table_id=${tableId}`)[0];
  const seats = await peers(), original = await state();
  assert.ok((await advance({ cleanupRedis: async () => ({}) })).retryable);
  assert.deepEqual(await state(), original);
  await db`update poker_state set state=state || jsonb_build_object('unknown', ${alice}::text) where table_id=${tableId}`;
  assert.ok((await advance()).retryable);
  assert.equal(logs.at(-1).code, "unknown_field");
  assert.equal((await state()).version, original.version);
  await db`update poker_state set state=state-'unknown' where table_id=${tableId}`;
  assert.ok((await advance({ lose: "cleanup" })).retryable);
  const cleaned = await state();
  assert.equal(JSON.stringify(cleaned.state).includes(userId), false);
  assert.equal(cleaned.version, original.version + 1);
  assert.deepEqual((await read()).progress.pokerPrivacyFinancialReceipts[tableId], original.state.handSettlement);
  assert.deepEqual(cleaned.state.showdown.handsByUserId[alice], original.state.showdown.handsByUserId[alice]);
  assert.equal((await advance()).state?.phase, "auth");
  assert.deepEqual(calls, []);

  // Lose the lease after GET. The second authorization must fence DELETE.
  const stale = await advance({ deleteAuth: opts => deleteAuthUser({ ...opts, fetchImpl: async (_, options) => {
    calls.push(options.method || "GET");
    await db`update account_deletion_requests set lease_until=now()-interval '1 second' where request_id=${requestId}`;
    return { ok: true, json: async () => ({ id: userId }) };
  } }) });
  assert.ok(stale.retryable);
  assert.deepEqual(calls, ["GET"]);
  assert.equal((await read()).phase, "auth");
  assert.ok((await advance({ lose: "auth" })).retryable);
  assert.deepEqual(calls, ["GET", "GET", "DELETE", "GET"]);
  assert.equal((await read()).phase, "auth");
  assert.equal((await advance()).state?.status, "COMPLETED");
  assert.deepEqual(await advance(), { advanced: false });
  assert.deepEqual(calls, ["GET", "GET", "DELETE", "GET", "GET"]);
  assert.equal((await db`select id from auth.users where id=${userId}`).length, 0);
  assert.equal((await db`select 1 from chips_accounts where retired_user_id=${userId} and user_id is null and balance=0`).length, 1);
  assert.equal((await db`select 1 from poker_tournament_entries where tournament_id=${id} and not is_bot and user_id is null`).length, 1);
  assert.deepEqual(await evidence(db), before);
  assert.deepEqual(await state(), cleaned);
  assert.deepEqual(await peers(), seats);
}

// Observe a real advisory lock wait, then release the first transaction.
// No timing guess about which contender acquired the slot first.
async function inSlotOrder(db, reader, first, second) {
  const [{ pid }] = await reader`select pg_backend_pid() as pid`;
  let pending;
  const winner = await db.begin(async tx => {
    const result = await first(tx);
    pending = reader.begin(second);
    pending.catch(() => {}); // awaited after the blocker commits
    for (let i = 0; i < 80; i++) {
      const [blocked] = await tx`select 1 from pg_locks where pid=${pid} and locktype='advisory'
        and not granted and pg_backend_pid()=any(pg_blocking_pids(pid))`;
      if (blocked) return result;
      await delay(10);
    }
    assert.fail("second connection did not wait on the slot");
  });
  return [winner, await pending];
}

async function busyWallet(db, reader, operation) {
  const prior = await evidence(db);
  await db.begin(async tx => {
    await tx`select id from chips_accounts where user_id=${alice} for update`;
    await assert.rejects(reader.begin(operation), { code: "55P03" });
  });
  assert.deepEqual(await evidence(db), prior);
}

// Independent checkpoints. These don't need the first seven actions, a
// successful restore or a working timeout handler to exercise later stages.
async function savedFinal(db, id) {
  const final = deal(150, 9);
  const { deck, holeCardsByUserId, ...state } = final;
  await db`update poker_tournament_entries set place=3, shared_places=4, eliminated_hand_id='prior'
    where tournament_id=${id} and is_bot`;
  await db`update poker_state set state=${db.json(state)}, version=9 where table_id=${tableId}`;
  return final;
}

async function savedSettlement(db, id) {
  const final = await savedFinal(db, id);
  const { deck, holeCardsByUserId, ...state } = runOutBlinds(final, at);
  setTournamentHandRecorder(recordTournamentSettledHand);
  await db.begin(async tx => {
    const [t] = await tx`select * from poker_tournaments where id=${id}`;
    await lockSlot(tx, t.slot_at);
    const entries = await activeEntries(tx, id);
    await tx`update poker_state set state=${tx.json(state)},version=10 where table_id=${tableId}`;
    const audit = await maybeWriteSettlementAudit({ tx, tableId, stateVersion: 10, state, tournamentWrite: { t, entries } });
    assert.equal(audit.tournamentSummary.finished, true);
  });
}
