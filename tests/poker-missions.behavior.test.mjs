// #798: daily missions — counting once per settled hand (WS) and paying once per mission (Netlify), on the real migration.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';
import './_setup/xp-test-env.mjs';
import { missionHandFacts } from '../ws-server/poker/persistence/mission-progress.mjs';
import { recordSettledHandProgress, resetSettledHandProgressForTests } from '../ws-server/poker/persistence/settled-hand-progress.mjs';
import { readMissions, claimMission, createPokerMissionsHandler } from '../netlify/functions/poker-missions.mjs';

const USER = '11111111-1111-4111-8111-111111111111';
const BOT = '22222222-2222-4222-8222-222222222222';
const TABLE = '33333333-3333-4333-8333-333333333333';

async function setup({ enabled = true, achievements = true } = {}) {
  const db = new PGlite();
  await db.exec(`create role anon; create role authenticated; create role service_role; create schema auth;
    create table auth.users(id uuid primary key);
    create table public.poker_tables(id uuid primary key, stakes jsonb not null default '{}'::jsonb);
    create table public.poker_actions(id bigserial primary key, table_id uuid, user_id uuid, action_type text, hand_id text, meta jsonb);
    create table public.chips_accounts(user_id uuid, account_type text, status text);
    insert into auth.users values ('${USER}'), ('${BOT}');
    insert into public.poker_tables values ('${TABLE}', '{"sb":5,"bb":10}');
    insert into public.chips_accounts values ('${USER}', 'USER', 'active');`);
  for (const file of ['20261216150000_poker_daily_missions.sql', ...(achievements ? ['20261216200000_poker_achievements.sql'] : []), '20261216210000_poker_settled_hand_progress.sql']) {
    await db.exec(await readFile(new URL('../supabase/migrations/' + file, import.meta.url), 'utf8'));
  }
  if (enabled) await db.exec('update private.poker_mission_settings set enabled = true');
  // postgres.js-like transaction adapter (savepoint support) over PGlite.
  let sp = 0;
  const tx = {
    unsafe: async (q, p = []) => (await db.query(q, p)).rows,
    // postgres.js style: savepoint(fn) or savepoint(name, fn).
    savepoint: async (a, b) => {
      const fn = typeof a === 'function' ? a : b;
      const name = 'sp' + (++sp);
      await db.exec('savepoint ' + name);
      try { const out = await fn(tx); await db.exec('release savepoint ' + name); return out; }
      catch (error) { await db.exec('rollback to savepoint ' + name); throw error; }
    }
  };
  await db.exec('begin');
  return { db, tx };
}

const hand = (handId, payout, contribution, { folded = false, reason = 'computed', winners = [USER] } = {}) => ({
  handId, reason, winners,
  participants: [{ userId: USER, folded, payout, contribution }, { userId: BOT, folded: true, payout: 0, contribution: 10 }]
});
async function act(tx, handId, source = 'human', userId = USER, tableId = TABLE) {
  await tx.unsafe("insert into public.poker_actions(table_id, user_id, action_type, hand_id, meta) values ($1, $2, 'CALL', $3, $4::jsonb)",
    [tableId, userId, handId, JSON.stringify({ source })]);
}

test('hand facts: win, showdown and net follow the settlement audit', () => {
  assert.deepEqual(missionHandFacts({ participant: { userId: USER, payout: 300, contribution: 100 }, auditMeta: { reason: 'computed', winners: [USER] } }), { won: true, showdown: true, net: 200 });
  assert.deepEqual(missionHandFacts({ participant: { userId: USER, folded: true, payout: 0, contribution: 20 }, auditMeta: { reason: 'computed', winners: [BOT] } }), { won: false, showdown: false, net: -20 });
  assert.equal(missionHandFacts({ participant: { userId: USER, payout: 40, contribution: 10 }, auditMeta: { reason: 'all_folded', winners: [] } }).won, true, 'last player standing wins');
  assert.equal(missionHandFacts({ participant: { userId: USER, payout: 10, contribution: 10 }, auditMeta: { reason: 'all_folded', winners: [] } }).won, false, 'a returned bet is not a win');
});

test('assignment: one easy, one medium, one hard of distinct kinds, stable per user and day', async () => {
  const { db, tx } = await setup();
  try {
    await tx.unsafe("select private.poker_mission_assign($1::uuid, '2026-12-20'::date)", [USER]);
    await tx.unsafe("select private.poker_mission_assign($1::uuid, '2026-12-20'::date)", [USER]);
    const rows = await tx.unsafe("select slot, kind, difficulty, reward from public.poker_mission_days where user_id = $1 order by slot", [USER]);
    assert.deepEqual(rows.map((r) => r.difficulty), ['easy', 'medium', 'hard']);
    assert.deepEqual(rows.map((r) => r.reward), [50, 100, 150]);
    assert.equal(new Set(rows.map((r) => r.kind)).size, 3);
  } finally { await db.close(); }
});

test('counting: once per settled hand, humans only, never timeouts or bots; errors never fail the settlement', async () => {
  const { db, tx } = await setup();
  try {
    resetSettledHandProgressForTests();
    await act(tx, 'h1');
    await recordSettledHandProgress({ tx, tableId: TABLE, auditMeta: hand('h1', 30, 10) });
    await recordSettledHandProgress({ tx, tableId: TABLE, auditMeta: hand('h1', 30, 10) });
    let progress = await tx.unsafe("select kind, progress from public.poker_mission_days where user_id = $1", [USER]);
    // A won showdown hand (net 2 BB) advances hands_played, hands_won and showdowns by exactly 1, big_pot not at all.
    const expected = progress.filter((r) => r.kind !== 'big_pot').length;
    const somePlayed = progress.reduce((sum, r) => sum + r.progress, 0);
    assert.equal(somePlayed, expected, 'each matching mission advanced exactly once (replay ignored)');
    assert.ok(progress.every((r) => r.kind === 'big_pot' ? r.progress === 0 : r.progress === 1));

    await act(tx, 'h2', 'timeout');
    await act(tx, 'h2', 'bot_autoplay', BOT);
    const before = somePlayed;
    await recordSettledHandProgress({ tx, tableId: TABLE, auditMeta: hand('h2', 30, 10) });
    progress = await tx.unsafe("select progress from public.poker_mission_days where user_id = $1", [USER]);
    assert.equal(progress.reduce((sum, r) => sum + r.progress, 0), before, 'timeouts and bots do not count');

    const failing = { ...tx, savepoint: tx.savepoint, unsafe: async (q, p) => { if (q.includes('poker_record_settled_hand')) throw Object.assign(new Error('boom'), { code: 'XX000' }); return tx.unsafe(q, p); } };
    failing.savepoint = async (a, b) => { const fn = typeof a === 'function' ? a : b; return tx.savepoint('f', () => fn(failing)); };
    await act(tx, 'h3');
    const logs = [];
    const result = await recordSettledHandProgress({ tx: failing, tableId: TABLE, auditMeta: hand('h3', 30, 10), klog: (k) => logs.push(k) });
    assert.equal(result.ok, false);
    assert.deepEqual(logs, ['ws_settled_hand_progress_failed']);
    assert.equal((await tx.unsafe('select 1 as ok'))[0].ok, 1, 'the surrounding settlement transaction is still usable');

    const otherTable = '44444444-4444-4444-8444-444444444444';
    await tx.unsafe('insert into public.poker_tables(id, stakes) select $1, stakes from public.poker_tables where id = $2', [otherTable, TABLE]);
    await act(tx, 'h4', 'human', USER, otherTable);
    const next = { tx, tableId: otherTable, auditMeta: hand('h4', 30, 10) };
    assert.equal((await recordSettledHandProgress(next)).missions, expected, 'another table counts immediately after a failure');
    assert.equal((await recordSettledHandProgress(next)).missions, 0, 'replay still ignored');
  } finally { await db.close(); }
});

test('settings backoff covers missing migrations but a transient read failure is retried on the next hand', async () => {
  for (const code of ['42P01', '3F000', '57014']) {
    resetSettledHandProgressForTests();
    let reads = 0;
    const tx = {
      savepoint: (fn) => fn(tx),
      unsafe: async (q) => {
        if (!q.includes('progress_settings')) return [];
        if (++reads === 1) throw Object.assign(new Error('settings unavailable'), { code });
        return [{ settings: { missions: false, achievements: false } }];
      }
    };
    const count = (nowMs) => recordSettledHandProgress({ tx, tableId: TABLE, auditMeta: hand(String(nowMs), 30, 10), nowMs });
    assert.equal((await count(0)).ok, false);
    await count(1000);
    await count(59000);
    assert.equal(reads, code === '57014' ? 2 : 1);
    await count(60000);
    assert.equal(reads, 2);
  }
  resetSettledHandProgressForTests();
});

test('missions keep counting when the achievements migration is not applied yet (independent settings and errors)', async () => {
  const { db, tx } = await setup({ achievements: false });
  try {
    resetSettledHandProgressForTests();
    await act(tx, 'p1');
    const r = await recordSettledHandProgress({ tx, tableId: TABLE, auditMeta: hand('p1', 30, 10) });
    assert.equal(r.ok, true);
    assert.ok(r.missions > 0, 'missions counted');
    assert.deepEqual(r.errors, [], 'a feature whose migration is missing is skipped up front, without per-player exceptions');
  } finally { await db.close(); }
});

test('a transient settings read error is not cached as off', async () => {
  resetSettledHandProgressForTests();
  let reads = 0;
  const tx = { savepoint: (fn) => fn(tx), unsafe: async (q) => {
    if (!q.includes('progress_settings')) return [{ result: { counted: 0, errors: [] } }];
    reads++;
    return [{ settings: reads === 1 ? { missions: false, achievements: false, errors: ['mission:55P03'] } : { missions: true, achievements: false, errors: [] } }];
  } };
  const logs = [];
  await recordSettledHandProgress({ tx, tableId: TABLE, auditMeta: hand('t1', 30, 10), nowMs: 1000, klog: (k) => logs.push(k) });
  await recordSettledHandProgress({ tx, tableId: TABLE, auditMeta: hand('t2', 30, 10), nowMs: 2000 });
  assert.equal(reads, 2, 'the next hand re-reads the settings instead of trusting the failed read for 60 s');
  assert.deepEqual(logs, ['ws_settled_hand_progress_failed']);
  resetSettledHandProgressForTests();
});

test('big_pot mission counts with the production stakes shape (JSON string inside jsonb)', async () => {
  const { db, tx } = await setup();
  try {
    await tx.unsafe('update public.poker_tables set stakes = to_jsonb($2::text) where id = $1', [TABLE, JSON.stringify({ sb: 5, bb: 10 })]);
    await tx.unsafe("delete from public.poker_mission_days where user_id = $1", [USER]);
    await tx.unsafe("insert into public.poker_mission_days(user_id, day, slot, code, kind, difficulty, target, param, reward) values ($1, (now() at time zone 'utc')::date, 1, 'big_pot_20', 'big_pot', 'medium', 1, 20, 100)", [USER]);
    await act(tx, 'bp1');
    const r = await recordSettledHandProgress({ tx, tableId: TABLE, auditMeta: hand('bp1', 400, 100), nowMs: 5000 });
    assert.equal(r.ok, true);
    const [row] = await tx.unsafe("select progress from public.poker_mission_days where user_id = $1 and kind = 'big_pot'", [USER]);
    assert.equal(row.progress, 1, 'net 300 >= 20 x bb 10 with stakes stored as a JSON string');
  } finally { await db.close(); }
});

test('an error while checking a second player never undoes the first player\'s writes', async () => {
  const { db, tx } = await setup();
  try {
    const USER2 = '55555555-5555-4555-8555-555555555555';
    await tx.unsafe('insert into auth.users values ($1)', [USER2]);
    // Make the eligibility check fail for USER2 only (division by zero inside the account lookup).
    await db.exec(`alter table public.chips_accounts rename to chips_accounts_base;
      create view public.chips_accounts as select user_id, account_type,
        case when user_id = '${USER2}' then (1 / (length(status) - length(status)))::text else status end as status from public.chips_accounts_base;`);
    await tx.unsafe('insert into public.chips_accounts_base values ($1, $2, $3)', [USER2, 'USER', 'active']);
    await act(tx, 'two');
    await act(tx, 'two', 'human', USER2);
    const auditMeta = { handId: 'two', reason: 'computed', winners: [USER],
      participants: [{ userId: USER, folded: false, payout: 30, contribution: 10 }, { userId: USER2, folded: false, payout: 0, contribution: 10 }] };
    const r = await recordSettledHandProgress({ tx, tableId: TABLE, auditMeta, nowMs: 7000 });
    assert.equal(r.ok, true);
    assert.ok(r.errors.some((e) => e.startsWith('participant:22012')), JSON.stringify(r.errors));
    assert.ok(r.missions > 0, 'reported missions match what was kept');
    const kept = await tx.unsafe('select coalesce(sum(progress), 0)::int as n from public.poker_mission_days where user_id = $1', [USER]);
    assert.equal(kept[0].n, r.missions, "the first player's progress survives the second player's error");
  } finally { await db.close(); }
});

test('disabled missions count nothing and the API reports them off', async () => {
  const { db, tx } = await setup({ enabled: false });
  try {
    resetSettledHandProgressForTests();
    await act(tx, 'h1');
    await recordSettledHandProgress({ tx, tableId: TABLE, auditMeta: hand('h1', 30, 10) });
    assert.equal((await tx.unsafe('select count(*)::int as n from public.poker_mission_days'))[0].n, 0);
    assert.equal((await readMissions(tx, USER)).enabled, false);
    await assert.rejects(claimMission(tx, USER, 1, { assertAccountActive: async () => {} }), /missions_disabled/);
  } finally { await db.close(); }
});

test('claims: pay once per completed mission, then the all-three bonus; never more than 400 CH a day', async () => {
  const { db, tx } = await setup();
  try {
    const payments = [];
    const deps = { assertAccountActive: async () => {}, postTransaction: async (t) => { payments.push(t); return { transaction: { id: '44444444-4444-4444-8444-44444444444' + payments.length }, account: { balance: 1000 } }; } };
    const view = await readMissions(tx, USER);
    assert.equal(view.missions.length, 3);
    await assert.rejects(claimMission(tx, USER, 1, deps), /mission_not_complete/);
    await tx.unsafe("update public.poker_mission_days set progress = target, completed_at = now() where user_id = $1", [USER]);
    await assert.rejects(claimMission(tx, USER, 'all', deps), /mission_not_complete/);
    for (const slot of [1, 2, 3]) assert.equal((await claimMission(tx, USER, slot, deps)).claimed, true);
    await assert.rejects(claimMission(tx, USER, 2, deps), /already_claimed/);
    assert.equal((await readMissions(tx, USER)).allBonus.claimable, true);
    assert.equal((await claimMission(tx, USER, 'all', deps)).amount, 100);
    await assert.rejects(claimMission(tx, USER, 'all', deps), /already_claimed/);
    assert.deepEqual(payments.map((p) => p.entries[0].amount), [50, 100, 150, 100]);
    assert.equal(payments.reduce((sum, p) => sum + p.entries[0].amount, 0), 400);
    assert.ok(payments.every((p) => p.txType === 'POKER_MISSION_REWARD' && p.entries[0].amount + p.entries[1].amount === 0));
    assert.equal(new Set(payments.map((p) => p.idempotencyKey)).size, 4);
    await tx.unsafe('update private.poker_mission_settings set daily_cap = 50');
    await tx.unsafe("update public.poker_mission_days set claimed_at = null where user_id = $1 and slot = 3", [USER]);
    await assert.rejects(claimMission(tx, USER, 3, deps), /daily_cap_reached/);
  } finally { await db.close(); }
});

test('endpoint: auth, origin, strict body', async () => {
  const handler = createPokerMissionsHandler({ env: { CHIPS_ENABLED: '1' }, verifySupabaseJwt: async () => ({ valid: true, userId: USER }), beginSql: async () => { throw new Error('should not reach db'); } });
  const event = (method, body) => ({ httpMethod: method, headers: { origin: 'https://arcade.test', authorization: 'Bearer t' }, body });
  assert.equal((await handler(event('POST', JSON.stringify({ slot: 4 })))).statusCode, 400);
  assert.equal((await handler(event('POST', JSON.stringify({ slot: 1, userId: BOT })))).statusCode, 400);
  assert.equal((await handler(event('POST', '{'))).statusCode, 400);
  assert.equal((await handler({ ...event('GET'), headers: { origin: 'https://evil.invalid' } })).statusCode, 403);
  const anon = createPokerMissionsHandler({ env: { CHIPS_ENABLED: '1' }, verifySupabaseJwt: async () => ({ valid: false }) });
  assert.equal((await anon(event('GET'))).statusCode, 401);
});
