import './_setup/xp-test-env.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { bonusDatabase, realPostgres } from './_setup/poker-bonus-db.mjs';
import { createPokerRescueHandler, rescueWindow } from '../netlify/functions/poker-rescue.mjs';

const schema = `
  create type public.chips_tx_type as enum ('PROMO_BONUS');
  alter table public.chips_transactions alter column tx_type type public.chips_tx_type using tx_type::public.chips_tx_type;
  create table public.poker_seats(user_id uuid, status text, stack bigint, leave_after_hand boolean default false);
  create table public.poker_tournament_entries(user_id uuid, tournament_id uuid, state text);
  create table public.poker_tournaments(id uuid primary key, state text);
`;
const headers = { origin: 'https://arcade.test', authorization: 'Bearer test' };
const request = (call, body) => call({ httpMethod: body ? 'POST' : 'GET', headers, body: JSON.stringify(body) });

test('rescue admission checks the ceiling, identity and switch before reading any wallet', async () => {
  let checks = 0;
  const make = (on, auth) => createPokerRescueHandler({
    env: { CHIPS_ENABLED: on }, verifySupabaseJwt: async () => auth,
    isSwitchEnabled: async () => { checks++; return false; },
    beginSql: () => assert.fail('unexpected wallet read')
  });
  const auth = { valid: true, userId: randomUUID() };
  assert.equal((await request(make('0', auth))).statusCode, 404);
  assert.equal((await request(make('1', null))).statusCode, 401);
  assert.equal((await request(make('1', { ...auth, user: { claims: { is_anonymous: true } } }))).statusCode, 401);
  assert.equal(checks, 0);
  assert.deepEqual(JSON.parse((await request(make('1', auth))).body), { enabled: false });
  assert.equal((await request(make('1', auth), {})).statusCode, 403);
  assert.equal(checks, 2);
  const throttled = createPokerRescueHandler({
    env: { CHIPS_ENABLED: '1' }, verifySupabaseJwt: async () => auth,
    isSwitchEnabled: async () => true, allowRequest: async () => false,
    beginSql: () => assert.fail('rate limited wallet access')
  });
  assert.equal((await request(throttled, { offerId: 'a'.repeat(64) })).statusCode, 429);
});

test('rescue respects both midnight UTC and four hours including on the third claim', () => {
  const windowAt = (now, last, count) => rescueWindow({ server_now: now, claimed_at: last, daily_count: count });
  const evening = '2026-12-31T23:15:00Z';
  const after = windowAt('2027-01-01T00:01:00Z', evening, 3);
  assert.equal(after.count, 0);
  assert.equal(after.next, Date.parse('2027-01-01T03:15:00Z'));
  assert.equal(windowAt(evening, evening, 3).next, after.next);
  assert.equal(windowAt(evening, '2026-12-31T10:00:00Z', 3).next, Date.parse('2027-01-01T00:00:00Z'));
  const boundary = windowAt('2026-12-31T14:00:00Z', '2026-12-31T10:00:00Z', 2);
  assert.equal(boundary.next, boundary.now.getTime());
  assert.equal(boundary.count, 2);
});

test('rescue uses live eligibility, rejects stale offers and commits a single balanced top-up with its counter', async t => {
  const { begin, q, close } = await bonusDatabase(schema, ['20261229130000_poker_rescue']);
  t.after(close);
  const id = randomUUID();
  await q('insert into auth.users(id) values ($1)', [id]);
  await q('insert into public.user_profiles(user_id) values ($1)', [id]);
  await q("insert into private.profile_terms_receipts values('account',$1,'a5',null)", [id]);
  await q("insert into public.chips_accounts(user_id,account_type,balance) values ($1,'USER',15)", [id]);
  const handler = createPokerRescueHandler({
    env: { CHIPS_ENABLED: '1' }, verifySupabaseJwt: async () => ({ valid: true, userId: id }),
    beginSql: begin, isSwitchEnabled: async () => true, allowRequest: async () => true
  });
  const read = async () => {
    const response = await request(handler);
    assert.equal(response.statusCode, 200);
    return JSON.parse(response.body);
  };
  const submit = offerId => request(handler, { offerId });
  const wallet = async () => Number((await q("select balance from public.chips_accounts where account_type='USER'"))[0].balance);
  const funds = value => q("update public.chips_accounts set balance=$1 where account_type='USER'", [value]);
  assert.equal((await read()).enabled, false, 'fresh DB switch beats stale cached true');
  await q("update private.feature_switches set enabled=true where name='poker_rescue'");
  const offer = await read();
  await q("update private.feature_switches set enabled=false where name='poker_rescue'");
  assert.equal((await submit(offer.offerId)).statusCode, 409);
  await q("update private.feature_switches set enabled=true where name='poker_rescue'");
  assert.equal(offer.amount, 85);
  assert.equal(offer.remaining, 3);
  assert.equal((await request(handler, { offerId: offer.offerId, amount: 99 })).statusCode, 400);
  for (const [balance, amount] of [[100, undefined], [101, undefined], [0, 100], [99, 1]]) {
    await funds(balance);
    assert.equal((await read()).amount, amount);
    assert.equal((await submit(offer.offerId)).statusCode, 409);
  }
  await funds(15);
  for (const [table, column, value, restored] of [
    ['auth.users', 'is_anonymous', true, false], ['auth.users', 'banned_until', '2999-01-01T00:00:00Z', null],
    ['public.user_profiles', 'public_profile_blocked', true, false],
    ['private.profile_terms_policy', 'version', 'a6', 'a5'],
    ['public.chips_accounts', 'status', 'frozen', 'active'],
    ['public.chips_accounts', 'poker_access_override', 'FORCE_RESTRICTED', 'AUTO']
  ]) {
    await q(`update ${table} set ${column}=$1`, [value]);
    assert.equal((await read()).enabled, false, column);
    assert.equal((await submit(offer.offerId)).statusCode, 409, column);
    await q(`update ${table} set ${column}=$1`, [restored]);
  }
  await q('insert into public.account_deletion_requests values ($1)', [id]);
  assert.equal((await submit(offer.offerId)).statusCode, 409);
  await q('delete from public.account_deletion_requests');
  await q("insert into public.poker_seats values ($1,'ACTIVE',0,false)", [id]);
  assert.equal((await read()).reason, 'pending');
  await q("update public.poker_seats set status='INACTIVE',stack=100");
  assert.equal((await submit(offer.offerId)).statusCode, 409);
  await q("update public.poker_seats set stack=0,leave_after_hand=true");
  assert.equal((await read()).reason, 'pending');
  await q("update public.poker_seats set leave_after_hand=false");
  await q("insert into public.poker_tournaments values (gen_random_uuid(),'REGISTERING')");
  await q("insert into public.poker_tournament_entries select $1,id,'ACTIVE' from public.poker_tournaments", [id]);
  assert.equal((await submit(offer.offerId)).statusCode, 409);
  await q("update public.poker_tournaments set state='FINISHED'");
  assert.equal((await read()).amount, 85);

  // The counter is written after the ledger. A failed write must roll both back.
  await q('alter table private.poker_rescue_claims add constraint injected check (daily_count=0)');
  assert.equal((await submit(offer.offerId)).statusCode, 503);
  assert.equal(await wallet(), 15);
  assert.equal((await q('select * from public.chips_transactions')).length, 0);
  await q('alter table private.poker_rescue_claims drop constraint injected');
  const pair = realPostgres ? await Promise.all([submit(offer.offerId), submit(offer.offerId)]) :
    [await submit(offer.offerId), await submit(offer.offerId)];
  assert.deepEqual(pair.map(r => r.statusCode).sort(), [200, 409]);
  assert.equal(JSON.parse(pair.find(r => r.statusCode === 200).body).account.balance, 100);
  assert.equal(await wallet(), 100);
  assert.deepEqual((await q('select amount::int from public.chips_entries order by amount')).map(r => r.amount), [-85, 85]);
  const [receipt] = await q('select tx_type, replay_completed_at from public.chips_transaction_idempotency');
  assert.equal(receipt.tx_type, 'POKER_RESCUE_BONUS');
  assert.ok(receipt.replay_completed_at);
  assert.equal((await q('select * from public.chips_transactions')).length, 1);
  assert.equal((await q('select daily_count from private.poker_rescue_claims'))[0].daily_count, 1);
  await funds(15);
  assert.equal((await read()).reason, 'cooldown');
  assert.equal((await submit(offer.offerId)).statusCode, 409);
  await q('delete from auth.users where id=$1', [id]);
  assert.equal((await q('select * from private.poker_rescue_claims')).length, 0);
});
