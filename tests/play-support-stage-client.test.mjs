import assert from 'node:assert/strict';
import { test } from 'node:test';
import intent from '../netlify/functions/play-support-intent.mjs';
import verify from '../netlify/functions/play-support-verify.mjs';
import { createStagePlayClientEntry } from '../netlify/functions/_shared/play-support-stage-client.mjs';

const user = '10000000-0000-0000-0000-000000000001';
const binding = 'c'.repeat(32);
const site = { id: 'f7e19a84-28f7-41f7-978a-f3b4552a404d' };
const route = name => '/.netlify/functions/play-support-' + name;
const target = (id = 'a') => ({
  context: 'deploy-preview', deployId: id.repeat(24), sha: 'b'.repeat(40),
  origin: `https://${id.repeat(24)}--playkcswh.netlify.app`
});
const context = (build = target()) => ({ site, deploy: { context: build.context, id: build.deployId } });
const body = { action: 'begin', sku: 'supporter_gold', attemptId: user, attemptProof: 'a'.repeat(64) };

function request(name, input, credential = 'arcade-jwt', build = target()) {
  return new Request(build.origin + route(name), {
    method: 'POST', headers: { Authorization: 'Bearer ' + credential }, body: JSON.stringify(input)
  });
}

function fixture(build = target()) {
  let active = true;
  let heartbeat = false;
  const calls = [];
  const env = {
    SUPABASE_URL: 'https://krydukthwdvccggbyjfw.supabase.co',
    PLAY_SUPPORT_STAGE_SOURCE_SHA: build.sha,
    PLAY_SUPPORT_STAGE_TEST_USER_IDS: user,
    PLAY_SUPPORT_STAGE_RUNNER_TOKEN: 'a'.repeat(64),
    PLAY_SUPPORT_STAGE_RUNNER_EXPIRES_AT_MS: String(Date.now() + 60000),
    PLAY_SUPPORT_CAPABILITY_SIGNING_KEY: Buffer.alloc(32, 9).toString('base64')
  };
  const deps = {
    target: build, env,
    playSalesEnabled: async () => true,
    verifyJwt: async token => token === 'arcade-jwt'
      ? { valid: true, userId: user, user: { claims: { aud: 'authenticated', role: 'authenticated' } } }
      : { valid: false },
    getRedis: async () => ({ get: async () => heartbeat ? String(Date.now() + 25000) : null }),
    createRuntime: () => ({
      beginSupportSql: async fn => fn({ unsafe: async (sql, [userId] = []) => {
        assert.equal(userId, user);
        const restore = sql.includes('play_support_restore_binding');
        calls.push(restore ? 'restore' : 'checkout');
        return restore ? [{ binding: active ? binding : null }] : [{ outcome: 'AUTHORIZED', account_binding: binding, expires_at: new Date(Date.now() + 30000) }];
      } }),
      codec: { encrypt: () => ({ mocked: true }), decrypt: () => 'native-token' },
      publisher: { readPurchase: async () => ({
        obfuscatedExternalAccountId: binding,
        testPurchaseContext: { fopType: 'TEST' },
        purchaseStateContext: { purchaseState: 'PENDING' },
        productLineItem: [{ productId: 'supporter_gold', productOfferDetails: { quantity: 1 } }]
      }) },
      store: {
        stageCheckoutSafe: async () => true,
        enqueue: async () => { calls.push('enqueue'); return true; },
        claim: async () => ({ tokenHash: Buffer.alloc(32), generation: 1, failureCount: 0 }),
        applyPurchase: async () => { calls.push('pending'); return { outcome: 'PENDING', receiptId: 'fixture' }; },
        reschedule: async () => true
      }
    })
  };
  return {
    calls, env, setHeartbeat: () => { heartbeat = true; }, deactivate: () => { active = false; },
    intent: createStagePlayClientEntry(route('intent'), 'intent', deps),
    verify: createStagePlayClientEntry(route('verify'), 'verify', deps)
  };
}

test('Stage checkout requires the exact deployment, account and active heartbeat', async () => {
  const f = fixture();
  assert.equal((await intent(request('intent', body), context())).status, 404);
  assert.equal((await verify(request('verify', {}), context())).status, 404);
  assert.equal((await f.intent(request('intent', body), context(target('e')))).status, 404);
  assert.equal((await f.intent(request('intent', body, 'wrong-token'), context())).status, 401);
  assert.equal((await f.intent(request('intent', body), context())).status, 403);
  f.env.PLAY_SUPPORT_STAGE_SALES_ENABLED = '1';
  assert.equal((await f.intent(request('intent', body), context())).status, 409);
  assert.equal((await f.intent(request('intent', { ...body, action: 'authorize' }), context())).status, 400);
  assert.deepEqual(f.calls, []);
  f.setHeartbeat();
  const begun = await (await f.intent(request('intent', body), context())).json();
  assert.equal(begun.outcome, 'AUTHORIZED');
  assert.equal(begun.accountBinding, binding);
  assert.equal(typeof begun.permit, 'string');
  assert.deepEqual(f.calls, ['checkout']);
});

test('restore uses the active Arcade account and preserves PENDING when checkout is off', async () => {
  const f = fixture();
  const response = await f.intent(request('intent', { action: 'restore' }), context());
  assert.equal(response.status, 200);
  const { permit } = await response.json();
  const input = { token: 'native-token' };
  const other = target('e');
  assert.equal((await fixture(other).verify(request('verify', input, permit, other), context(other))).status, 401);
  assert.equal((await f.verify(request('verify', input, permit), context())).status, 503);
  assert.deepEqual(f.calls, ['restore', 'enqueue', 'pending']);
  f.setHeartbeat();
  const accepted = await f.verify(request('verify', input, permit), context());
  assert.equal(accepted.status, 202);
  assert.equal(await accepted.text(), '');
  f.deactivate();
  assert.equal((await f.intent(request('intent', { action: 'restore' }), context())).status, 403);
});
