import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac, generateKeyPairSync } from 'node:crypto';
import entry, { createStageRtdnEntry } from '../netlify/functions/play-support-rtdn.mjs';

import reconcile, { createStageReconcileEntry } from '../netlify/functions/play-support-reconcile.mjs';

const build = {
  context: 'deploy-preview', deployId: 'b'.repeat(24), origin: 'https://fixture-id--fixture.netlify.app',
  sha: 'a'.repeat(40)
};
const context = { site: { id: 'f7e19a84-28f7-41f7-978a-f3b4552a404d' },
  deploy: { context: build.context, id: build.deployId } };
const path = '/.netlify/functions/play-support-rtdn';
const request = (origin = build.origin, method = 'POST') => new Request(origin + path, { method });

test('checked-in fallback, production and mismatched deployment identities remain disabled', async () => {
  assert.equal((await entry(request(), context)).status, 404);
  const handler = createStageRtdnEntry(build, { PLAY_SUPPORT_STAGE_SOURCE_SHA: build.sha });
  assert.equal((await handler(request(), { ...context, deploy: { ...context.deploy, context: 'production' } })).status, 404);
  assert.equal((await handler(request(), { ...context, deploy: { ...context.deploy, id: 'another-id' } })).status, 404);
  assert.equal((await handler(request('https://alias.netlify.app'), context)).status, 404);
  assert.equal((await handler(request(), { ...context, site: { id: 'another-site' } })).status, 404);
  assert.equal((await createStageRtdnEntry(build, {})(request(), context)).status, 404);
  assert.equal((await handler(request(build.origin, 'GET'), context)).status, 405);
  assert.equal((await handler(request(), context)).status, 503);
});

function stageEnv() {
  const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  return {
    PLAY_SUPPORT_STAGE_SOURCE_SHA: build.sha,
    PLAY_SUPPORT_DB_URL: 'postgresql://play_support_writer:fixture@db.krydukthwdvccggbyjfw.supabase.co/postgres',
    PLAY_SUPPORT_PUBLISHER_CREDENTIALS: JSON.stringify({
      client_email: 'fixture@fixture.iam.gserviceaccount.com',
      private_key: privateKey.export({ type: 'pkcs8', format: 'pem' })
    }),
    PLAY_SUPPORT_TOKEN_KEYRING: JSON.stringify({ activeVersion: 1, keys: { 1: Buffer.alloc(32).toString('base64') } }),
    PLAY_SUPPORT_PUSH_SERVICE_ACCOUNT: 'push@fixture.iam.gserviceaccount.com',
    PLAY_SUPPORT_PUSH_SUBSCRIPTION: 'projects/fixture/subscriptions/play-stage'
  };
}

test('the approved route rejects an unauthenticated request before opening the payment pool', async () => {
  const env = stageEnv();
  let connections = 0;
  const handler = createStageRtdnEntry(build, env, () => { connections++; throw new Error('unexpected connection'); });
  assert.equal((await handler(request(), context)).status, 401);
  assert.equal(connections, 0);
});

test('one approved recovery call claims the next Stage item without a caller-supplied target', async () => {
  const time = 1700000000000;
  const token = 'a'.repeat(64);
  const env = { ...stageEnv(), PLAY_SUPPORT_STAGE_RUNNER_TOKEN: token,
    PLAY_SUPPORT_STAGE_RUNNER_EXPIRES_AT_MS: String(time + 60000) };
  const bearer = createHmac('sha256', Buffer.from(token, 'hex')).update(build.deployId + ':' + build.sha).digest('hex');
  let calls = 0;
  let redisFails = false;
  const writes = [];
  const handler = createStageReconcileEntry(build, env, {
    now: () => time,
    scanVoids: async () => 'VOID_NOT_DUE',
    connect: () => ({ begin: fn => fn({ unsafe: async () => [{ safe: true }] }) }),
    getRedis: async () => ({
      async setex(...args) {
        if (redisFails) throw new Error('redis unavailable');
        writes.push(args.slice(0, 3));
        return 'OK';
      }
    }),
    runWork: async input => {
      calls++;
      assert.equal(input.environment, 'stage');
      assert.equal(input.packageName, 'pl.kcswh.arcadepoker.stage');
      assert.equal(input.tokenHash, undefined);
      return { state: 'PENDING', reason: 'internal' };
    }
  });
  const recovery = (auth = bearer, suffix = '') => new Request(
    build.origin + '/.netlify/functions/play-support-reconcile' + suffix,
    { method: 'POST', headers: { Authorization: 'Bearer ' + auth } }
  );
  assert.equal((await reconcile(recovery(), context)).status, 404);
  assert.equal((await handler(recovery(), { ...context, deploy: { ...context.deploy, id: 'other' } })).status, 404);
  assert.equal((await handler(recovery(token), context)).status, 401);
  assert.equal((await handler(recovery(bearer, '?token=other'), context)).status, 400);
  assert.equal(calls, 0);
  const response = await handler(recovery(), context);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { state: 'PENDING', checkoutPaused: false, voidState: 'VOID_NOT_DUE' });
  assert.equal(calls, 1);
  assert.deepEqual(writes, [[`kcswh:stage:play-support:recovery:${build.deployId}:${build.sha}`, 30, String(time + 30000)]]);
  redisFails = true;
  assert.equal((await handler(recovery(), context)).status, 200);
  env.PLAY_SUPPORT_STAGE_RUNNER_EXPIRES_AT_MS = String(time);
  assert.equal((await handler(recovery(), context)).status, 404);
  assert.equal(calls, 2);
  assert.equal(writes.length, 1);
});
