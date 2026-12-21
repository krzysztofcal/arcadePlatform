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
import { createPersistedStateWriter } from "./persisted-state-writer.mjs";
import { tournamentTableInfo, registerTournamentTable, resetTournamentRegistryForTests, setTournamentHandRecorder } from "../runtime/tournament-registry.mjs";
import { DEFAULT_TOURNAMENT_RULES } from "../../../shared/poker-domain/tournament.mjs";
import { recordTournamentSettledHand, lockSlot, finishTournamentByChips, payoutTournament } from "../../../netlify/functions/_shared/poker-tournaments.mjs";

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
  function restart() {
    resetTournamentRegistryForTests();
    const load = createPersistedBootstrapLoader({ repository, ensureTableInfo: id => runtime.ensureTableInfo(id) });
    const manager = createTableManager({ tableBootstrapLoader: load });
    const runtime = createTournamentRuntime({ beginSql, tableManager: manager, now: () => Date.parse(at) });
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
});
