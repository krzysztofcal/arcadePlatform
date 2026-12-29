// #803: achievements — counted once per settled hand (WS), read/seen API and public projection, on the real migration.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';
import './_setup/xp-test-env.mjs';
import { achievementHandFacts } from '../ws-server/poker/persistence/achievement-progress.mjs';
import { recordSettledHandProgress, resetSettledHandProgressForTests } from '../ws-server/poker/persistence/settled-hand-progress.mjs';
import { readAchievements, markSeen, readPublicAchievements, CHRISTMAS_BOT_END_MS } from '../netlify/functions/_shared/poker-achievements.mjs';
import { createPokerAchievementsHandler } from '../netlify/functions/poker-achievements.mjs';
import { computeShowdown } from '../ws-server/poker/shared/settlement/poker-showdown.mjs';

const USER = '11111111-1111-4111-8111-111111111111';
const BOT = '22222222-2222-4222-8222-222222222222';
const TABLE = '33333333-3333-4333-8333-333333333333';

async function setup({ enabled = true, balance = 1000, christmas = false } = {}) {
  const db = new PGlite();
  await db.exec(`create role anon; create role authenticated; create role service_role; create schema auth;
    create table auth.users(id uuid primary key);
    create table public.poker_tables(id uuid primary key, stakes jsonb not null default '{}'::jsonb);
    create table public.poker_actions(id bigserial primary key, table_id uuid, user_id uuid, action_type text, hand_id text, meta jsonb);
    create table public.chips_accounts(user_id uuid, account_type text, status text, balance bigint);
    insert into auth.users values ('${USER}'), ('${BOT}');
    insert into public.poker_tables values ('${TABLE}', '{"sb":5,"bb":10}');
    insert into public.chips_accounts values ('${USER}', 'USER', 'active', ${balance});`);
  const migrations = [
    '20261216150000_poker_daily_missions.sql',
    '20261216200000_poker_achievements.sql',
    '20261216210000_poker_settled_hand_progress.sql',
    ...(christmas ? ['20261221120000_poker_christmas_bot_achievements.sql'] : [])
  ];
  for (const file of migrations) {
    await db.exec(await readFile(new URL('../supabase/migrations/' + file, import.meta.url), 'utf8'));
  }
  if (enabled) await db.exec('update private.poker_achievement_settings set enabled = true');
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
  resetSettledHandProgressForTests();
  return { db, tx };
}

async function act(tx, handId, source = 'human', userId = USER, action = 'CALL') {
  await tx.unsafe("insert into public.poker_actions(table_id, user_id, action_type, hand_id, meta) values ($1, $2, $3, $4, $5::jsonb)",
    [TABLE, userId, action, handId, JSON.stringify({ source })]);
}
const settled = '2026-12-16T23:59:30.000Z';
function hand(handId, { won = true, folded = false, reason = 'computed', category = 7, ranks = [10], pot = 200 } = {}) {
  const state = {
    handSettlement: { handId, settledAt: settled },
    showdown: { handId, reason, winners: won ? [USER] : [BOT],
      potsAwarded: [{ amount: pot, winners: won ? [USER] : [BOT], eligibleUserIds: [USER, BOT] }],
      handsByUserId: { [USER]: { category, ranks } } }
  };
  const auditMeta = { handId, reason, participants: [{ userId: USER, folded, payout: won ? pot : 0, contribution: 100 }] };
  return { state, auditMeta };
}
const unlockedCodes = async (tx) => (await tx.unsafe('select code from public.poker_player_achievements where user_id = $1 order by code', [USER])).map((r) => r.code);

test('facts: royal vs wheel, won pot share (split, side pot with net loss), returns excluded, folded and invalid big blind', () => {
  const show = (extra) => ({ reason: 'computed', ...extra });
  const royal = achievementHandFacts({ userId: USER, participant: {}, bigBlind: 10, showdown: show({ potsAwarded: [{ amount: 100, winners: [USER] }], handsByUserId: { [USER]: { category: 9, ranks: [14] } } }) });
  assert.deepEqual([royal.won, royal.showdownWin, royal.category, royal.royal], [true, true, 9, true]);
  const wheel = achievementHandFacts({ userId: USER, participant: {}, bigBlind: 10, showdown: show({ potsAwarded: [{ amount: 100, winners: [USER] }], handsByUserId: { [USER]: { category: 9, ranks: [5] } } }) });
  assert.equal(wheel.royal, false, 'A-2-3-4-5 suited is a straight flush, not royal');
  const split = achievementHandFacts({ userId: USER, participant: {}, bigBlind: 10, showdown: show({ potsAwarded: [{ amount: 999, winners: [USER, BOT] }] }) });
  assert.deepEqual([split.won, split.potShare], [true, 500], 'the first winner in seat order gets the odd chip, as in the payout');
  assert.equal(achievementHandFacts({ userId: BOT, participant: {}, bigBlind: 10, showdown: show({ potsAwarded: [{ amount: 999, winners: [USER, BOT] }] }) }).potShare, 499);
  const side = achievementHandFacts({ userId: USER, participant: { payout: 50, contribution: 300 }, bigBlind: 10, showdown: show({ potsAwarded: [{ amount: 600, winners: [BOT] }, { amount: 50, winners: [USER] }] }) });
  assert.equal(side.won, true, 'a side-pot win with a negative net is still a won pot');
  const ret = achievementHandFacts({ userId: USER, participant: {}, bigBlind: 10, showdown: show({ potsAwarded: [{ amount: 40, winners: [USER], returnUserId: USER }] }) });
  assert.equal(ret.won, false, 'a returned uncalled bet is not a win');
  assert.equal(achievementHandFacts({ userId: USER, participant: { folded: true }, bigBlind: 10, showdown: show({ potsAwarded: [{ amount: 40, winners: [USER] }] }) }).won, false);
  assert.equal(achievementHandFacts({ userId: USER, participant: {}, bigBlind: 0, showdown: show({ potsAwarded: [{ amount: 900, winners: [USER] }] }) }).potShare, 0, 'no big pot without a valid big blind');
  const folded = achievementHandFacts({ userId: USER, participant: {}, bigBlind: 10, showdown: { reason: 'all_folded', potsAwarded: [{ amount: 30, winners: [USER] }], handsByUserId: { [USER]: { category: 1 } } } });
  assert.deepEqual([folded.won, folded.showdownWin, folded.category], [true, false, 0], 'all-folded wins never count as showdown or rank wins');
});

test('royal predicate matches the real evaluator: 10-A royal, A-5 wheel and K-high straight flush', () => {
  const c = (r, s) => ({ r, s });
  const community = [c('T', 'S'), c('J', 'S'), c('Q', 'S'), c('2', 'D'), c('3', 'C')];
  const hands = (hole) => computeShowdown({ community, players: [{ userId: USER, holeCards: hole }, { userId: BOT, holeCards: [c('4', 'D'), c('5', 'D')] }] }).handsByUserId[USER];
  const facts = (h) => achievementHandFacts({ userId: USER, participant: {}, bigBlind: 10, showdown: { reason: 'computed', potsAwarded: [{ amount: 10, winners: [USER] }], handsByUserId: { [USER]: h } } });
  assert.equal(facts(hands([c('K', 'S'), c('A', 'S')])).royal, true, 'T-J-Q-K-A suited');
  assert.equal(facts(hands([c('K', 'S'), c('9', 'S')])).royal, false, 'K-high straight flush');
  const wheel = computeShowdown({ community: [c('A', 'H'), c('2', 'H'), c('3', 'H'), c('9', 'D'), c('J', 'C')], players: [{ userId: USER, holeCards: [c('4', 'H'), c('5', 'H')] }, { userId: BOT, holeCards: [c('7', 'D'), c('8', 'C')] }] }).handsByUserId[USER];
  const wf = facts(wheel);
  assert.deepEqual([wf.category, wf.royal], [9, false], 'A-2-3-4-5 suited is a straight flush, not royal');
});

test('counting: once per hand, unlock time = settledAt, royal also unlocks straight flush, bots/timeouts ignored, manual fold counts', async () => {
  const { db, tx } = await setup();
  try {
    const h1 = hand('h1', { category: 7 });
    await act(tx, 'h1');
    await recordSettledHandProgress({ tx, tableId: TABLE, ...h1 });
    await recordSettledHandProgress({ tx, tableId: TABLE, ...h1 });
    assert.deepEqual(await unlockedCodes(tx), ['first_showdown_win', 'first_win', 'full_house']);
    const [stats] = await tx.unsafe('select hands_played, wins, showdown_wins from public.poker_player_stats where user_id = $1', [USER]);
    assert.deepEqual([stats.hands_played, stats.wins, stats.showdown_wins], [1, 1, 1], 'replay of the same settlement does not count twice');
    const [first] = await tx.unsafe("select unlocked_at from public.poker_player_achievements where user_id = $1 and code = 'first_win'", [USER]);
    assert.equal(new Date(first.unlocked_at).toISOString(), settled, 'unlock time is the hand settlement time, not the write time');

    await act(tx, 'h2', 'timeout');
    await recordSettledHandProgress({ tx, tableId: TABLE, ...hand('h2') });
    await act(tx, 'h2b', 'bot_autoplay');
    await recordSettledHandProgress({ tx, tableId: TABLE, ...hand('h2b') });
    assert.equal((await tx.unsafe('select hands_played from public.poker_player_stats where user_id = $1', [USER]))[0].hands_played, 1,
      'an otherwise eligible player is not counted for timeout-only or bot_autoplay-only hands');

    await act(tx, 'h3', 'human', USER, 'FOLD');
    await recordSettledHandProgress({ tx, tableId: TABLE, ...hand('h3', { won: false, folded: true }) });
    assert.equal((await tx.unsafe('select hands_played, wins from public.poker_player_stats where user_id = $1', [USER]))[0].hands_played, 2, 'a manual fold is a played hand');

    await act(tx, 'h4');
    await recordSettledHandProgress({ tx, tableId: TABLE, ...hand('h4', { category: 9, ranks: [14], pot: 600 }) });
    const codes = await unlockedCodes(tx);
    for (const code of ['royal_flush', 'straight_flush', 'big_pot']) assert.ok(codes.includes(code), code);
  } finally { await db.close(); }
});

test('steady state: one savepoint-protected call per settled hand for missions and achievements together', async () => {
  const { db, tx } = await setup();
  try {
    await db.exec('update private.poker_mission_settings set enabled = true');
    let savepoints = 0, statements = 0;
    const counting = { unsafe: (q, p) => { statements++; return tx.unsafe(q, p); } };
    counting.savepoint = (fn) => { savepoints++; return tx.savepoint('x', () => fn(counting)); };
    await act(tx, 'warm');
    await recordSettledHandProgress({ tx: counting, tableId: TABLE, ...hand('warm'), nowMs: 1000 });
    savepoints = 0; statements = 0;
    for (const id of ['s1', 's2', 's3']) {
      await act(tx, id);
      assert.equal((await recordSettledHandProgress({ tx: counting, tableId: TABLE, ...hand(id), nowMs: 2000 })).ok, true);
    }
    assert.deepEqual([savepoints, statements], [3, 3], 'per hand: one postgres.js savepoint scope with one statement (SAVEPOINT + call = 2 round trips)');
    assert.ok((await tx.unsafe('select count(*)::int as n from public.poker_mission_days where user_id = $1', [USER]))[0].n > 0, 'missions counted in the same call');
  } finally { await db.close(); }
});

test('calls cannot abort the settlement: a database error before the function (invalid jsonb) is rolled back to the savepoint; bad settledAt only skips achievements; big blind parsing matches Number()', async () => {
  const { db, tx } = await setup();
  try {
    await act(tx, 'warm');
    await recordSettledHandProgress({ tx, tableId: TABLE, ...hand('warm'), nowMs: 1000 });
    await tx.unsafe("insert into public.poker_tables values ('44444444-4444-4444-8444-444444444444', '{}')");
    await act(tx, 'bad');
    const bad = hand('bad');
    bad.state.handSettlement.settledAt = 'not-a-date';
    const r = await recordSettledHandProgress({ tx, tableId: TABLE, ...bad, nowMs: 2000 });
    assert.equal(r.ok, true);
    assert.deepEqual([r.counted, r.errors], [1, []], 'a malformed settledAt is dropped by the WS (write time used); missions and achievements still count');
    // A real error before entering the function (U+0000 is rejected by jsonb) must not poison the transaction.
    const { protectedQuery } = await import('../ws-server/poker/persistence/settled-hand-progress.mjs');
    await assert.rejects(protectedQuery(tx, 'select ($1)::jsonb', ['{"x":"\\u0000"}']));
    const viaText = (await tx.unsafe('select private.poker_record_settled_hand($1) as r', ['{"x":"\\u0000"}']))[0].r;
    assert.ok(viaText.errors.length > 0, 'a payload jsonb rejects is reported by the function, not raised');
    assert.equal((await tx.unsafe("select count(*)::int as n from public.poker_tables where id = '44444444-4444-4444-8444-444444444444'"))[0].n, 1, 'the settlement transaction stays usable');
    await db.exec('commit'); await db.exec('begin');
    const bb = async (value) => {
      await tx.unsafe('update public.poker_tables set stakes = $2::jsonb where id = $1', [TABLE, JSON.stringify({ sb: 5, bb: value })]);
      const handId = 'bb-' + JSON.stringify(value);
      await act(tx, handId);
      const facts = [{ userId: USER, mission: { won: true, showdown: true, net: 600 }, achievement: { won: true, showdownWin: true, category: 2, royal: false, potShare: 600 } }];
      await tx.unsafe('select private.poker_record_settled_hand($1)', [JSON.stringify({ tableId: TABLE, handId, settledAt: settled, facts })]);
    };
    for (const value of ['10.0', '+10', '1e1', '1e0001', 10]) {
      await tx.unsafe("delete from public.poker_player_achievements where code = 'big_pot'");
      await bb(value);
      assert.ok((await unlockedCodes(tx)).includes('big_pot'), JSON.stringify(value) + ' is a 10 big blind (600 >= 50 x 10)');
    }
    // Production shape: stakes stored as a JSON string inside jsonb.
    await tx.unsafe("delete from public.poker_player_achievements where code = 'big_pot'");
    await tx.unsafe('update public.poker_tables set stakes = to_jsonb($2::text) where id = $1', [TABLE, JSON.stringify({ sb: 5, bb: 10 })]);
    const handId = 'bb-string-shape';
    await act(tx, handId);
    await tx.unsafe('select private.poker_record_settled_hand($1)', [JSON.stringify({ tableId: TABLE, handId, settledAt: settled, facts: [{ userId: USER, mission: { won: true, showdown: true, net: 600 }, achievement: { won: true, showdownWin: true, category: 2, royal: false, potShare: 600 } }] })]);
    assert.ok((await unlockedCodes(tx)).includes('big_pot'), 'the production stakes shape (JSON string in jsonb) yields bb = 10');
    await tx.unsafe("delete from public.poker_player_achievements where code = 'big_pot'");
    await bb('abc');
    assert.ok(!(await unlockedCodes(tx)).includes('big_pot'), 'no valid big blind, no big pot');
  } finally { await db.close(); }
});

test('an achievement error never breaks the settlement transaction and does not pause later hands; disabled is a no-op', async () => {
  const { db, tx } = await setup();
  try {
    // A real PostgreSQL error inside the achievements function (division by zero) is caught in the database:
    // missions and the outer settlement transaction are unaffected, the error is reported, nothing is raised.
    const original = (await tx.unsafe("select pg_get_functiondef('private.poker_achievement_record_hand(uuid,uuid,text,timestamptz,boolean,boolean,integer,boolean,bigint,integer)'::regprocedure) as def"))[0].def;
    await tx.unsafe(original.replace(/begin\s/i, 'begin perform 1/0; '));
    await tx.unsafe("insert into public.poker_tables values ('44444444-4444-4444-8444-444444444444', '{}')");
    await act(tx, 'h1');
    const logs = [];
    const failed = await recordSettledHandProgress({ tx, tableId: TABLE, ...hand('h1'), klog: (k) => logs.push(k) });
    assert.equal(failed.ok, true);
    assert.ok(failed.errors.some((e) => e.startsWith('achievement:22012')), JSON.stringify(failed.errors));
    assert.deepEqual(logs, ['ws_settled_hand_progress_failed']);
    assert.equal((await tx.unsafe("select count(*)::int as n from public.poker_tables where id = '44444444-4444-4444-8444-444444444444'"))[0].n, 1, 'earlier work of the outer transaction survives');
    await db.exec('commit'); await db.exec('begin');
    await tx.unsafe(original);
    await act(tx, 'h2');
    await recordSettledHandProgress({ tx, tableId: TABLE, ...hand('h2') });
    assert.ok((await unlockedCodes(tx)).includes('first_win'), 'the next hand is counted (no back-off after a one-off error)');
  } finally { await db.close(); }
  const off = await setup({ enabled: false });
  try {
    await act(off.tx, 'h1');
    await recordSettledHandProgress({ tx: off.tx, tableId: TABLE, ...hand('h1') });
    assert.equal((await off.tx.unsafe('select count(*)::int as n from public.poker_player_achievements'))[0].n, 0);
    assert.equal((await readAchievements(off.tx, USER)).enabled, false);
  } finally { await off.db.close(); }
});

test('read API: hidden locked items are anonymous, bankroll milestones are private, seen marks only listed codes', async () => {
  const { db, tx } = await setup({ balance: 6000 });
  try {
    await act(tx, 'h1');
    await recordSettledHandProgress({ tx, tableId: TABLE, ...hand('h1') });
    const view = await readAchievements(tx, USER, 'pl');
    assert.equal(view.total, 15);
    const hidden = view.items.filter((item) => item.hidden && !item.unlocked);
    assert.equal(hidden.length, 2);
    assert.ok(hidden.every((item) => Object.keys(item).sort().join() === 'hidden,unlocked'), 'no code, name, condition or icon for hidden locked items');
    const bank = view.items.find((item) => item.code === 'bankroll_5k');
    assert.equal(bank.unlocked, true, 'a 6,000 CH balance unlocks the 5k milestone on read');
    assert.equal(view.items.find((item) => item.code === 'bankroll_10k').unlocked, false);
    assert.equal(view.items.find((item) => item.code === 'first_win').name, 'Pierwsza wygrana');
    assert.ok(view.items.find((item) => item.code === 'first_win').isNew);

    await markSeen(tx, USER, ['first_win']);
    const after = await readAchievements(tx, USER, 'en');
    assert.equal(after.items.find((item) => item.code === 'first_win').isNew, false);
    assert.equal(after.items.find((item) => item.code === 'bankroll_5k').isNew, true, 'unlisted codes stay new');

    const statsBefore = view.stats;
    await tx.unsafe('update private.poker_achievement_catalog set enabled = false');
    const empty = await readAchievements(tx, USER, 'en');
    assert.deepEqual([empty.total, empty.items.length], [0, 0]);
    assert.deepEqual(empty.stats, statsBefore, 'stats stay real even when no catalog entry is enabled');
    assert.ok(statsBefore.handsPlayed >= 1);
    await tx.unsafe('update private.poker_achievement_catalog set enabled = true');
    const exec = async (q, p) => (await db.query(q, p)).rows;
    const pub = await readPublicAchievements(USER, { executeSql: exec });
    assert.ok(pub.some((item) => item.code === 'first_win'));
    assert.ok(!pub.some((item) => item.code.startsWith('bankroll')), 'bankroll achievements never appear publicly');
    assert.ok(pub.every((item) => !('tableId' in item) && !('handId' in item)));
  } finally { await db.close(); }
});

test('endpoint: auth, origin and strict seen body', async () => {
  const handler = createPokerAchievementsHandler({ env: { CHIPS_ENABLED: '1' }, verifySupabaseJwt: async () => ({ valid: true, userId: USER }), allowUserRequest: async () => true, beginSql: async () => { throw new Error('should not reach db'); } });
  const event = (method, body) => ({ httpMethod: method, headers: { origin: 'https://arcade.test', authorization: 'Bearer t' }, body });
  for (const body of [JSON.stringify({ seen: [] }), JSON.stringify({ seen: ['BAD CODE'] }), JSON.stringify({ seen: ['first_win'], userId: BOT }), '{']) {
    assert.equal((await handler(event('POST', body))).statusCode, 400, body);
  }
  assert.equal((await handler({ ...event('GET'), headers: { origin: 'https://evil.invalid' } })).statusCode, 403);
  let began = 0;
  const limited = createPokerAchievementsHandler({ env: { CHIPS_ENABLED: '1' }, verifySupabaseJwt: async () => ({ valid: true, userId: USER }), allowUserRequest: async () => false, beginSql: async () => { began++; } });
  assert.equal((await limited(event('GET'))).statusCode, 429);
  assert.equal(began, 0, 'a limited request never opens a transaction');
  const anon = createPokerAchievementsHandler({ env: { CHIPS_ENABLED: '1' }, verifySupabaseJwt: async () => ({ valid: false }) });
  assert.equal((await anon(event('GET'))).statusCode, 401);
});

test('christmas 2026 achievements (#1635): unlock once inside window, reject outside window or disabled, never bots/guests, subtransaction isolation, API filtering', async () => {
  const { resolveChristmasBotCharacters } = await import('../ws-server/poker/shared/christmas-bot-characters.mjs');
  const insideIso = '2026-12-21T12:00:00.000Z';
  const insideMs = Date.parse(insideIso);
  const bots = [
    { userId: BOT, seatNo: 2, isBot: true },
    { userId: 'bot-3', seatNo: 3, isBot: true },
    { userId: 'bot-4', seatNo: 4, isBot: true }
  ];
  let tableWithSanta = null;
  for (let i = 1; i <= 500; i += 1) {
    const id = `33333333-3333-4333-8333-${String(i).padStart(12, '0')}`;
    const map = resolveChristmasBotCharacters(id, bots, insideMs);
    if (Object.values(map).includes('santa') && Object.keys(map).length >= 2) {
      tableWithSanta = { id, chars: [...new Set(Object.values(map))].sort() };
      break;
    }
  }
  assert.ok(tableWithSanta, 'Expected a UUID table with Santa and another character');

  const { db, tx } = await setup({ christmas: true });
  try {
    await tx.unsafe("insert into public.poker_tables values ($1, '{\"sb\":5,\"bb\":10}')", [tableWithSanta.id]);
    await tx.unsafe("insert into public.chips_accounts values ($1, 'USER', 'active', 500)", [BOT]);
    const GUEST = '55555555-5555-4555-8555-555555555555';
    await tx.unsafe('insert into auth.users values ($1)', [GUEST]);

    const xmasHand = (handId, settledAt) => ({
      state: {
        seats: [{ userId: USER, seatNo: 1, isBot: false }, { userId: GUEST, seatNo: 5, isBot: false }, ...bots],
        handSettlement: { handId, settledAt },
        showdown: { handId, reason: 'computed', winners: [USER], potsAwarded: [{ amount: 200, winners: [USER], eligibleUserIds: [USER, BOT] }] }
      },
      auditMeta: {
        tableId: tableWithSanta.id,
        handId,
        reason: 'computed',
        participants: [
          { userId: USER, folded: false, payout: 200, contribution: 100 },
          { userId: BOT, folded: true, payout: 0, contribution: 100 },
          { userId: GUEST, folded: true, payout: 0, contribution: 0 },
          { userId: 'bot-3', folded: true, payout: 0, contribution: 0 },
          { userId: 'bot-4', folded: true, payout: 0, contribution: 0 }
        ]
      }
    });

    await tx.unsafe("insert into public.poker_actions(table_id, user_id, action_type, hand_id, meta) values ($1, $2, 'CALL', 'xh1', '{\"source\":\"human\"}'::jsonb)", [tableWithSanta.id, USER]);
    await tx.unsafe("insert into public.poker_actions(table_id, user_id, action_type, hand_id, meta) values ($1, $2, 'CALL', 'xh1', '{\"source\":\"bot_autoplay\"}'::jsonb)", [tableWithSanta.id, BOT]);
    await tx.unsafe("insert into public.poker_actions(table_id, user_id, action_type, hand_id, meta) values ($1, $2, 'CALL', 'xh1', '{\"source\":\"human\"}'::jsonb)", [tableWithSanta.id, GUEST]);

    const r1 = await recordSettledHandProgress({ tx, tableId: tableWithSanta.id, ...xmasHand('xh1', insideIso) });
    assert.equal(r1.ok, true);
    const unlocked = await unlockedCodes(tx);
    for (const c of tableWithSanta.chars) assert.ok(unlocked.includes(`xmas26_${c}`), `Expected xmas26_${c} unlocked`);
    // Bots and guests (no active USER chips_account) never unlock.
    assert.equal((await tx.unsafe('select count(*)::int as n from public.poker_player_achievements where user_id = any($1::uuid[])', [[BOT, GUEST]]))[0].n, 0);

    // Replay or another hand with the same characters does not error or duplicate.
    await tx.unsafe("insert into public.poker_actions(table_id, user_id, action_type, hand_id, meta) values ($1, $2, 'CALL', 'xh2', '{\"source\":\"human\"}'::jsonb)", [tableWithSanta.id, USER]);
    const r2 = await recordSettledHandProgress({ tx, tableId: tableWithSanta.id, ...xmasHand('xh2', insideIso) });
    assert.equal(r2.ok, true);
    assert.deepEqual(r2.errors, []);

    // Direct SQL check: outside window (before start and after end) returns 0 and inserts nothing.
    const beforeSql = (await tx.unsafe("select private.poker_achievement_unlock_christmas($1, $2, 'pre', '2026-11-30 22:59:59+00'::timestamptz, array['santa','rudolph','elf']) as n", [USER, tableWithSanta.id]))[0].n;
    const afterSql = (await tx.unsafe("select private.poker_achievement_unlock_christmas($1, $2, 'post', '2027-01-06 23:00:00+00'::timestamptz, array['santa','rudolph','elf']) as n", [USER, tableWithSanta.id]))[0].n;
    assert.deepEqual([beforeSql, afterSql], [0, 0]);

    // API filtering: inside window shows all 18 (15 + 3), after window omits locked christmas_bot rows while keeping unlocked ones.
    const viewInside = await readAchievements(tx, USER, 'en', insideMs);
    assert.equal(viewInside.total, 18);
    assert.equal(viewInside.items.filter((item) => item.kind === 'christmas_bot').length, 3);

    const viewAfter = await readAchievements(tx, USER, 'pl', CHRISTMAS_BOT_END_MS + 1000);
    const xmasAfter = viewAfter.items.filter((item) => item.kind === 'christmas_bot');
    assert.equal(xmasAfter.length, tableWithSanta.chars.length, 'Only unlocked christmas_bot items remain after the end');
    assert.ok(xmasAfter.every((item) => item.unlocked === true));
    assert.equal(viewAfter.total, 15 + tableWithSanta.chars.length);

    const exec = async (q, p) => (await db.query(q, p)).rows;
    const pub = await readPublicAchievements(USER, { executeSql: exec });
    for (const c of tableWithSanta.chars) assert.ok(pub.some((item) => item.code === `xmas26_${c}`));

    // Subtransaction error isolation: an error in christmas unlock never breaks missions or regular achievements.
    await db.exec('update private.poker_mission_settings set enabled = true');
    const origXmasFn = (await tx.unsafe("select pg_get_functiondef('private.poker_achievement_unlock_christmas(uuid,uuid,text,timestamptz,text[])'::regprocedure) as def"))[0].def;
    await tx.unsafe(origXmasFn.replace(/begin\s/i, 'begin perform 1/0; '));
    await tx.unsafe("insert into public.poker_actions(table_id, user_id, action_type, hand_id, meta) values ($1, $2, 'CALL', 'xh_err', '{\"source\":\"human\"}'::jsonb)", [tableWithSanta.id, USER]);
    const rErr = await recordSettledHandProgress({ tx, tableId: tableWithSanta.id, ...xmasHand('xh_err', insideIso) });
    assert.equal(rErr.ok, true);
    assert.ok(rErr.errors.some((e) => e.startsWith('christmas:22012')), JSON.stringify(rErr.errors));
    assert.ok(rErr.missions > 0, 'Missions still counted despite christmas unlock error');
    await tx.unsafe(origXmasFn);
  } finally { await db.close(); }

  // Disabled settings: no unlocks.
  const off = await setup({ enabled: false, christmas: true });
  try {
    const n = (await off.tx.unsafe("select private.poker_achievement_unlock_christmas($1, $2, 'off', '2026-12-21 12:00:00+00'::timestamptz, array['santa']) as n", [USER, TABLE]))[0].n;
    assert.equal(n, 0);
  } finally { await off.db.close(); }
});
