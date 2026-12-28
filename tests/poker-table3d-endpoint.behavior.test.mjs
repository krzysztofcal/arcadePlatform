import test from 'node:test';
import assert from 'node:assert/strict';
import './_setup/xp-test-env.mjs';
import { createPokerTable3dHandler } from '../netlify/functions/poker-table3d.mjs';

const ORIGIN = 'https://arcade.test';

test('poker-table3d endpoint: auth first, ceiling before switch, fails closed with no-store', async () => {
  const switchCalls = [];
  const makeHandler = ({
    ceiling = '1',
    auth = { valid: true, userId: '11111111-1111-4111-8111-111111111111' },
    switchResult = false,
    switchError = null
  } = {}) => createPokerTable3dHandler({
    env: ceiling === undefined ? {} : { POKER_TABLE_3D_ENABLED: ceiling },
    verifySupabaseJwt: async () => auth,
    isSwitchEnabled: async () => {
      switchCalls.push(1);
      if (switchError) throw switchError;
      return switchResult;
    }
  });

  // OPTIONS & non-GET
  const opt = await makeHandler()({ httpMethod: 'OPTIONS', headers: { origin: ORIGIN } });
  assert.equal(opt.statusCode, 204);
  const post = await makeHandler()({ httpMethod: 'POST', headers: { origin: ORIGIN, authorization: 'Bearer t1' } });
  assert.equal(post.statusCode, 405);

  // Signed out / invalid / anonymous -> 401 before ceiling or switch
  const noTok = await makeHandler({ ceiling: undefined })({ httpMethod: 'GET', headers: { origin: ORIGIN } });
  assert.equal(noTok.statusCode, 401);
  const badJwt = await makeHandler({ auth: { valid: false, userId: null } })({ httpMethod: 'GET', headers: { origin: ORIGIN, authorization: 'Bearer bad' } });
  assert.equal(badJwt.statusCode, 401);
  const anonJwt = await makeHandler({ auth: { valid: true, userId: '11111111-1111-4111-8111-111111111111', user: { claims: { is_anonymous: true } } } })({
    httpMethod: 'GET',
    headers: { origin: ORIGIN, authorization: 'Bearer anon' }
  });
  assert.equal(anonJwt.statusCode, 401);
  assert.equal(switchCalls.length, 0, 'unauthenticated or anonymous requests must not read switch');

  // Ceiling off -> 200 { enabled: false }, switch NOT read
  const ceilingOff = await makeHandler({ ceiling: '0', switchResult: true })({
    httpMethod: 'GET',
    headers: { origin: ORIGIN, authorization: 'Bearer ok' }
  });
  assert.equal(ceilingOff.statusCode, 200);
  assert.equal(ceilingOff.headers['cache-control'], 'no-store');
  assert.deepEqual(JSON.parse(ceilingOff.body), { enabled: false });
  assert.equal(switchCalls.length, 0, 'ceiling off must skip switch read');

  // No variable: a preview may read the switch, any other host stays off
  const unset = (host, env = {}) => createPokerTable3dHandler({ env, verifySupabaseJwt: async () => ({ valid: true, userId: 'u1' }), isSwitchEnabled: async () => true })({
    httpMethod: 'GET', headers: { host, origin: ORIGIN, authorization: 'Bearer ok' }
  }).then((r) => JSON.parse(r.body).enabled);
  assert.equal(await unset('deploy-preview-1693--playkcswh.netlify.app'), true);
  assert.equal(await unset('play.kcswh.pl'), false);
  assert.equal(await unset('0123456789abcdef--playkcswh.netlify.app'), false);
  assert.equal(await unset('deploy-preview-1693--playkcswh.netlify.app', { POKER_TABLE_3D_ENABLED: '0' }), false);

  // Ceiling on, switch off -> 200 { enabled: false }
  const switchOff = await makeHandler({ ceiling: '1', switchResult: false })({
    httpMethod: 'GET',
    headers: { origin: ORIGIN, authorization: 'Bearer ok' }
  });
  assert.equal(switchOff.statusCode, 200);
  assert.equal(switchOff.headers['cache-control'], 'no-store');
  assert.deepEqual(JSON.parse(switchOff.body), { enabled: false });
  assert.equal(switchCalls.length, 1);

  // Ceiling on, switch on -> 200 { enabled: true }
  const switchOn = await makeHandler({ ceiling: '1', switchResult: true })({
    httpMethod: 'GET',
    headers: { origin: ORIGIN, authorization: 'Bearer ok' }
  });
  assert.equal(switchOn.statusCode, 200);
  assert.equal(switchOn.headers['cache-control'], 'no-store');
  assert.deepEqual(JSON.parse(switchOn.body), { enabled: true });
  assert.equal(switchCalls.length, 2);

  // Switch error -> fails closed to 200 { enabled: false } with no extra fields
  const errored = await makeHandler({ ceiling: '1', switchError: new Error('db down for user-secret') })({
    httpMethod: 'GET',
    headers: { origin: ORIGIN, authorization: 'Bearer ok' }
  });
  assert.equal(errored.statusCode, 200);
  assert.equal(errored.headers['cache-control'], 'no-store');
  assert.deepEqual(JSON.parse(errored.body), { enabled: false });
});
