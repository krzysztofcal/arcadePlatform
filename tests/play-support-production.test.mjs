process.env.XP_TEST_MODE = '1';

import assert from 'node:assert/strict';
import { generateKeyPairSync, sign } from 'node:crypto';
import { test } from 'node:test';
import intent from '../netlify/functions/play-support-intent.mjs';
import reconcile, { createStageReconcileEntry } from '../netlify/functions/play-support-reconcile.mjs';
import recovery, {
  config as recoveryConfig, createProductionRecoveryEntry
} from '../netlify/functions/play-support-recovery.mjs';
import rtdn, { createPlaySupportRtdnEntry } from '../netlify/functions/play-support-rtdn.mjs';
import verify from '../netlify/functions/play-support-verify.mjs';
import { createPlaySupportTokenCodec } from '../netlify/functions/_shared/play-support-token.mjs';
import { createPlaySupportVerification } from '../netlify/functions/_shared/play-support-verify.mjs';
import { PLAY_SUPPORT_STAGE_CA } from '../netlify/functions/_shared/play-support-stage-ca.mjs';
import { createPlaySupportClientEntry } from '../netlify/functions/_shared/play-support-stage-client.mjs';
import {
  createPlaySupportStageRuntime
} from '../netlify/functions/_shared/play-support-stage-runtime.mjs';
import {
  createPlaySupportProductionRuntime, createProductionRecoveryHeartbeat,
  hasPlaySupportProductionConfig, matchesPlaySupportProduction,
  matchesPlaySupportProductionSchedule,
  PLAY_SUPPORT_PRODUCTION_ORIGIN, PLAY_SUPPORT_PRODUCTION_SUPABASE_URL
} from '../netlify/functions/_shared/play-support-production-runtime.mjs';

const SITE_ID = 'f7e19a84-28f7-41f7-978a-f3b4552a404d';
const PROD_ORIGIN = 'https://play.kcswh.pl';
const user = '10000000-0000-0000-0000-000000000001';
const otherUser = '10000000-0000-0000-0000-000000000002';
const binding = 'd'.repeat(32);
const otherBinding = 'e'.repeat(32);
const beginBody = { action: 'begin', sku: 'supporter_gold', attemptId: user, attemptProof: 'a'.repeat(64) };

const prodBuild = {
  context: 'production',
  deployId: 'c'.repeat(24),
  sha: 'f'.repeat(40),
  origin: `https://${'c'.repeat(24)}--playkcswh.netlify.app`
};
const prodContext = (overrides = {}) => ({
  site: { id: SITE_ID },
  deploy: { context: 'production', id: prodBuild.deployId, published: true },
  ...overrides
});

const { privateKey: publisherPrivateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const { privateKey: pushPrivateKey, publicKey: pushPublicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });

function prodEnv(overrides = {}) {
  return {
    SUPABASE_URL: PLAY_SUPPORT_PRODUCTION_SUPABASE_URL,
    PLAY_SUPPORT_DB_URL: 'postgresql://play_support_writer.otbqfijerkieoxwpxjnm:fixture-secret@aws-1-eu-west-3.pooler.supabase.com:6543/postgres',
    PLAY_SUPPORT_DB_CA: PLAY_SUPPORT_STAGE_CA,
    PLAY_SUPPORT_PUBLISHER_CREDENTIALS: JSON.stringify({
      client_email: 'prod-play@arcade-hub-prod.iam.gserviceaccount.com',
      private_key: publisherPrivateKey.export({ type: 'pkcs8', format: 'pem' })
    }),
    PLAY_SUPPORT_TOKEN_KEYRING: JSON.stringify({
      activeVersion: 2,
      keys: {
        1: Buffer.alloc(32, 1).toString('base64'),
        2: Buffer.alloc(32, 2).toString('base64')
      }
    }),
    PLAY_SUPPORT_CAPABILITY_SIGNING_KEY: Buffer.alloc(32, 9).toString('base64'),
    PLAY_SUPPORT_PUSH_SERVICE_ACCOUNT: 'push-prod@arcade-hub-prod.iam.gserviceaccount.com',
    PLAY_SUPPORT_PUSH_SUBSCRIPTION: 'projects/arcade-hub-prod/subscriptions/play-prod',
    XP_REDIS_VERSION: '3',
    XP_REDIS_ENV: 'prod',
    XP_KEY_NS: 'kcswh:prod:xp:v3',
    UPSTASH_REDIS_REST_URL: 'https://redis.invalid',
    UPSTASH_REDIS_REST_TOKEN: 'prod-redis-token',
    ...overrides
  };
}

function scheduledReq(body = { next_run: '2026-12-10T12:05:00Z' }, method = 'POST') {
  return new Request('https://localhost', {
    method,
    ...(body !== undefined && method !== 'GET' ? { body: typeof body === 'string' ? body : JSON.stringify(body) } : {})
  });
}

function makeClientFixture({ env = prodEnv(), verifyLimit, intentLimit, restoreLimit, now = Date.now, heartbeatHealthy = true, checkoutSafe = true, purchaseState = 'PURCHASED', increment } = {}) {
  let active = true;
  let purchased = false;
  let safe = checkoutSafe;
  let healthy = heartbeatHealthy;
  let redisThrows = false;
  let salesStopped = false;
  let queuedClaim = null;
  const calls = [];
  const codec = createPlaySupportTokenCodec({
    activeVersion: 2,
    keys: new Map([[1, Buffer.alloc(32, 1)], [2, Buffer.alloc(32, 2)]])
  });
  const deps = {
    target: prodBuild,
    env,
    playSalesEnabled: async () => true,
    verifyLimit,
    intentLimit,
    restoreLimit,
    increment,
    now,
    getRedis: async () => ({
      get: async key => {
        if (key === 'kcswh:prod:play-support:sales-stop') {
          calls.push(['salesStopGet']);
          if (redisThrows) throw new Error('redis_unavailable');
          return salesStopped === 'undefined' ? undefined : (salesStopped ? '1' : null);
        }
        assert.equal(key, 'kcswh:prod:play-support:recovery');
        calls.push(['heartbeatGet']);
        if (redisThrows) throw new Error('redis_unavailable');
        return healthy ? String(now() + 5 * 60_000) : null;
      }
    }),
    verifyJwt: async cred => {
      if (cred === 'jwt-1') return { valid: true, userId: user, user: { claims: { aud: 'authenticated', role: 'authenticated' } } };
      if (cred === 'jwt-2') return { valid: true, userId: otherUser, user: { claims: { aud: 'authenticated', role: 'authenticated' } } };
      return { valid: false };
    },
    createRuntime: () => ({
      beginSupportSql: async fn => fn({
        unsafe: async (sql, [actor] = []) => {
          const restore = sql.includes('play_support_restore_binding');
          const b = actor === otherUser ? otherBinding : binding;
          calls.push([restore ? 'restore' : 'checkout', actor]);
          return restore
            ? [{ binding: active ? b : null }]
            : [{ outcome: 'AUTHORIZED', account_binding: b, expires_at: new Date(now() + 30_000) }];
        }
      }),
      codec,
      publisher: {
        readPurchase: async () => {
          calls.push(['readPurchase']);
          return {
            obfuscatedExternalAccountId: binding,
            purchaseStateContext: { purchaseState },
            acknowledgementState: purchased ? 'ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED' : 'ACKNOWLEDGEMENT_STATE_PENDING',
            orderId: 'GPA.1234-5678-9012',
            purchaseCompletionTime: '2026-12-10T12:00:00Z',
            productLineItem: [{
              productId: 'supporter_gold',
              productOfferDetails: { quantity: 1, consumptionState: 'CONSUMPTION_STATE_YET_TO_BE_CONSUMED' }
            }]
          };
        },
        acknowledge: async () => { calls.push(['acknowledge']); }
      },
      store: {
        stageCheckoutSafe: async () => {
          calls.push(['stageCheckoutSafe']);
          return safe;
        },
        enqueue: async (pkg, tokenHash, envelope) => {
          calls.push(['enqueue', pkg]);
          assert.equal(pkg, 'pl.kcswh.arcadepoker');
          assert.equal(envelope.keyVersion, 2);
          queuedClaim = { packageName: pkg, tokenHash, generation: 1, failureCount: 0, envelope };
          return true;
        },
        claim: async pkg => {
          assert.equal(pkg, 'pl.kcswh.arcadepoker');
          return purchased ? null : queuedClaim;
        },
        applyPurchase: async input => {
          assert.equal(input.isTest, false);
          assert.equal(input.packageName, 'pl.kcswh.arcadepoker');
          calls.push(['applyPurchase', input.state]);
          purchased = input.state === 'PURCHASED';
          return { outcome: purchased ? 'GRANTED' : 'PENDING', receiptId: 'prod-receipt' };
        },
        recoverAck: async () => null,
        beginAck: async () => { calls.push(['beginAck']); return 'ack-attempt-1'; },
        finishAck: async () => 'CONFIRMED',
        complete: async () => { calls.push(['complete']); return true; },
        reschedule: async () => true
      }
    })
  };
  return {
    calls,
    env,
    setHealthy: value => { healthy = value; },
    setRedisThrows: value => { redisThrows = value; },
    setSalesStop: value => { salesStopped = value; },
    setSafe: value => { safe = value; },
    deactivate: () => { active = false; },
    intentEntry: createPlaySupportClientEntry('/.netlify/functions/play-support-intent', 'intent', deps),
    verifyEntry: createPlaySupportClientEntry('/.netlify/functions/play-support-verify', 'verify', deps)
  };
}

test('Production matcher accepts only exact published production context, site, origin and path', async () => {
  assert.equal(PROD_ORIGIN, PLAY_SUPPORT_PRODUCTION_ORIGIN);
  const path = '/.netlify/functions/play-support-intent';
  const req = (url = PROD_ORIGIN + path) => new Request(url, { method: 'POST' });
  const baseCtx = prodContext();
  const otherDeployId = 'd'.repeat(24);
  const otherSiteId = '00000000-0000-0000-0000-000000000000';

  assert.equal(matchesPlaySupportProduction(req(), baseCtx, prodBuild, prodEnv(), path), true);
  // Single-field mutations from valid published production context:
  assert.equal(matchesPlaySupportProduction(req(), { ...baseCtx, deploy: { ...baseCtx.deploy, context: 'deploy-preview' } }, prodBuild, prodEnv(), path), false);
  assert.equal(matchesPlaySupportProduction(req(), { ...baseCtx, deploy: { ...baseCtx.deploy, context: 'branch-deploy' } }, prodBuild, prodEnv(), path), false);
  assert.equal(matchesPlaySupportProduction(req(), { ...baseCtx, deploy: { ...baseCtx.deploy, id: otherDeployId } }, prodBuild, prodEnv(), path), false);
  assert.equal(matchesPlaySupportProduction(req(), { ...baseCtx, deploy: { ...baseCtx.deploy, published: false } }, prodBuild, prodEnv(), path), false);
  assert.equal(matchesPlaySupportProduction(req(), { ...baseCtx, site: { id: otherSiteId } }, prodBuild, prodEnv(), path), false);
  assert.equal(matchesPlaySupportProduction(req(), baseCtx, { ...prodBuild, context: 'deploy-preview' }, prodEnv(), path), false);
  assert.equal(matchesPlaySupportProduction(req(), baseCtx, { ...prodBuild, deployId: otherDeployId }, prodEnv(), path), false);
  assert.equal(matchesPlaySupportProduction(req(), baseCtx, { ...prodBuild, sha: 'f'.repeat(39) }, prodEnv(), path), false);
  assert.equal(matchesPlaySupportProduction(req(), baseCtx, prodBuild, prodEnv({ CONTEXT: 'deploy-preview' }), path), false);
  assert.equal(matchesPlaySupportProduction(req(prodBuild.origin + path), baseCtx, prodBuild, prodEnv(), path), false);
  assert.equal(matchesPlaySupportProduction(req('https://deploy-preview-1--playkcswh.netlify.app' + path), baseCtx, prodBuild, prodEnv(), path), false);
  assert.equal(matchesPlaySupportProduction(req('http://play.kcswh.pl' + path), baseCtx, prodBuild, prodEnv(), path), false);
  assert.equal(matchesPlaySupportProduction(req(PROD_ORIGIN + '/.netlify/functions/other'), baseCtx, prodBuild, prodEnv(), path), false);

  // Checked-in default entry points fail closed with 404 even with production context.
  assert.equal((await intent(req(), baseCtx)).status, 404);
  assert.equal((await verify(req(PROD_ORIGIN + '/.netlify/functions/play-support-verify'), baseCtx)).status, 404);
  assert.equal((await rtdn(req(PROD_ORIGIN + '/.netlify/functions/play-support-rtdn'), baseCtx)).status, 404);
});

test('Production runtime fails closed without Stage fallback on missing or invalid config', async () => {
  const path = '/.netlify/functions/play-support-intent';
  const req = (body, origin = PROD_ORIGIN) => new Request(PROD_ORIGIN + path, {
    method: 'POST',
    headers: { Authorization: 'Bearer jwt-1', ...(origin ? { Origin: origin } : {}) },
    body: JSON.stringify(body)
  });

  for (const key of [
    'PLAY_SUPPORT_DB_URL', 'PLAY_SUPPORT_DB_CA', 'PLAY_SUPPORT_PUBLISHER_CREDENTIALS', 'PLAY_SUPPORT_TOKEN_KEYRING'
  ]) {
    const broken = prodEnv();
    delete broken[key];
    assert.throws(() => createPlaySupportProductionRuntime(broken, () => ({ begin: async () => {} })));
  }
  assert.throws(() => createPlaySupportProductionRuntime(prodEnv({
    PLAY_SUPPORT_DB_URL: 'postgresql://play_support_writer:pw@db.krydukthwdvccggbyjfw.supabase.co:5432/postgres'
  }), () => ({ begin: async () => {} })), /play_support_production_db_config/);

  // Unconfigured or invalidly formatted Production envs fail closed 503 BEFORE auth/JWKS/DB/Redis/Google work.
  let sideEffects = 0;
  for (const override of [
    ...([
      'PLAY_SUPPORT_DB_URL', 'PLAY_SUPPORT_DB_CA', 'PLAY_SUPPORT_PUBLISHER_CREDENTIALS',
      'PLAY_SUPPORT_TOKEN_KEYRING', 'PLAY_SUPPORT_CAPABILITY_SIGNING_KEY',
      'PLAY_SUPPORT_PUSH_SUBSCRIPTION', 'PLAY_SUPPORT_PUSH_SERVICE_ACCOUNT',
      'UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN', 'XP_KEY_NS'
    ].map(k => ({ [k]: '' }))),
    { PLAY_SUPPORT_CAPABILITY_SIGNING_KEY: 'invalid' },
    { PLAY_SUPPORT_CAPABILITY_SIGNING_KEY: Buffer.alloc(16, 9).toString('base64') },
    { PLAY_SUPPORT_CAPABILITY_SIGNING_KEY: Buffer.alloc(32, 0).toString('base64').slice(0, 42) + 'B=' },
    { PLAY_SUPPORT_DB_CA: 'invalid' },
    { PLAY_SUPPORT_DB_URL: 'https://invalid.invalid/postgres' },
    { PLAY_SUPPORT_TOKEN_KEYRING: '{"activeVersion":1,"keys":{}}' },
    { PLAY_SUPPORT_PUBLISHER_CREDENTIALS: '{"client_email":"bad","private_key":"bad"}' },
    { PLAY_SUPPORT_PUSH_SUBSCRIPTION: 'bad-sub' },
    { PLAY_SUPPORT_PUSH_SERVICE_ACCOUNT: 'bad@example.com' },
    { UPSTASH_REDIS_REST_URL: 'not-a-url' }
  ]) {
    const partialEnv = prodEnv(override);
    assert.equal(hasPlaySupportProductionConfig(partialEnv), false);
    const unconfIntent = createPlaySupportClientEntry(path, 'intent', {
      target: prodBuild, env: partialEnv,
      verifyJwt: async () => { sideEffects++; throw new Error('unexpected_auth'); },
      increment: async () => { sideEffects++; throw new Error('unexpected_redis'); },
      connect: () => { sideEffects++; throw new Error('unexpected_db'); }
    });
    assert.equal((await unconfIntent(req(beginBody), prodContext())).status, 503);
    const unconfVerify = createPlaySupportClientEntry('/.netlify/functions/play-support-verify', 'verify', {
      target: prodBuild, env: partialEnv,
      increment: async () => { sideEffects++; throw new Error('unexpected_redis'); },
      connect: () => { sideEffects++; throw new Error('unexpected_db'); }
    });
    assert.equal((await unconfVerify(new Request(PROD_ORIGIN + '/.netlify/functions/play-support-verify', { method: 'POST' }), prodContext())).status, 503);
    const unconfRtdn = createPlaySupportRtdnEntry(prodBuild, partialEnv,
      () => { sideEffects++; throw new Error('unexpected_db'); },
      { fetchImpl: async () => { sideEffects++; throw new Error('unexpected_jwks'); } }
    );
    assert.equal((await unconfRtdn(new Request(PROD_ORIGIN + '/.netlify/functions/play-support-rtdn', { method: 'POST' }), prodContext())).status, 503);
  }
  assert.equal(sideEffects, 0);

  // T026-6 / T026-R2-3: Production rejects non-canonical Base64 (both unpadded and non-zero trailing bits) & non-integer keyring versions; Stage keeps main keyring parsing.
  const unpaddedKey = Buffer.alloc(32, 1).toString('base64').replace(/=$/, '');
  const nonCanonicalKey = Buffer.alloc(32, 0).toString('base64').slice(0, 42) + 'B=';
  assert.notEqual(Buffer.from(nonCanonicalKey, 'base64').toString('base64'), nonCanonicalKey);
  assert.throws(() => createPlaySupportProductionRuntime(prodEnv({
    PLAY_SUPPORT_TOKEN_KEYRING: JSON.stringify({ activeVersion: 1, keys: { 1: unpaddedKey } })
  }), () => ({ begin: async () => {} })), /play_support_keyring_config/);
  assert.throws(() => createPlaySupportProductionRuntime(prodEnv({
    PLAY_SUPPORT_TOKEN_KEYRING: JSON.stringify({ activeVersion: 1, keys: { 1: nonCanonicalKey } })
  }), () => ({ begin: async () => {} })), /play_support_keyring_config/);
  assert.equal(hasPlaySupportProductionConfig(prodEnv({
    PLAY_SUPPORT_TOKEN_KEYRING: JSON.stringify({ activeVersion: 1, keys: { 1: nonCanonicalKey } })
  })), false);
  assert.throws(() => createPlaySupportProductionRuntime(prodEnv({
    PLAY_SUPPORT_TOKEN_KEYRING: JSON.stringify({ activeVersion: 1, keys: { '01': Buffer.alloc(32, 1).toString('base64') } })
  }), () => ({ begin: async () => {} })), /play_support_keyring_config/);
  const stageDb = {
    PLAY_SUPPORT_DB_URL: 'postgresql://play_support_writer:pw@db.krydukthwdvccggbyjfw.supabase.co:5432/postgres',
    PLAY_SUPPORT_PUBLISHER_CREDENTIALS: prodEnv().PLAY_SUPPORT_PUBLISHER_CREDENTIALS
  };
  const stageRuntime = createPlaySupportStageRuntime({
    ...stageDb,
    PLAY_SUPPORT_TOKEN_KEYRING: JSON.stringify({ activeVersion: 1, keys: { 1: unpaddedKey } })
  }, () => ({ begin: async () => {} }));
  assert.equal(stageRuntime.environment, 'stage');
  assert.equal(createPlaySupportStageRuntime({
    ...stageDb,
    PLAY_SUPPORT_TOKEN_KEYRING: JSON.stringify({ activeVersion: 1, keys: { 1: nonCanonicalKey } })
  }, () => ({ begin: async () => {} })).environment, 'stage');

  const missingSigning = makeClientFixture({ env: prodEnv({ PLAY_SUPPORT_CAPABILITY_SIGNING_KEY: '', PLAY_SUPPORT_PRODUCTION_SALES_ENABLED: '1' }) });
  assert.equal((await missingSigning.intentEntry(req(beginBody), prodContext())).status, 503);

  const badSigning = makeClientFixture({ env: prodEnv({ PLAY_SUPPORT_CAPABILITY_SIGNING_KEY: 'invalid', PLAY_SUPPORT_PRODUCTION_SALES_ENABLED: '1' }) });
  assert.equal((await badSigning.intentEntry(req(beginBody), prodContext())).status, 503);

  const stageSupabase = makeClientFixture({ env: prodEnv({ SUPABASE_URL: 'https://krydukthwdvccggbyjfw.supabase.co', PLAY_SUPPORT_PRODUCTION_SALES_ENABLED: '1' }) });
  assert.equal((await stageSupabase.intentEntry(req(beginBody), prodContext())).status, 503);

  // Foreign Origin header is rejected with 404.
  const f = makeClientFixture();
  assert.equal((await f.intentEntry(req({ action: 'restore' }, prodBuild.origin), prodContext())).status, 404);
});

test('Production sales flag gates begin only; restore and verify stay active without Stage allowlist', async () => {
  const f = makeClientFixture({ env: prodEnv({ PLAY_SUPPORT_STAGE_TEST_USER_IDS: otherUser }) });
  const intentReq = (body, bearer = 'jwt-1') => new Request(PROD_ORIGIN + '/.netlify/functions/play-support-intent', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + bearer },
    body: JSON.stringify(body)
  });
  const verifyReq = (permit, token = 'prod-native-token') => new Request(PROD_ORIGIN + '/.netlify/functions/play-support-verify', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + permit },
    body: JSON.stringify({ token })
  });

  // Sales OFF -> begin refused (403 SALES_DISABLED with no-store), restore & verify still served.
  const salesOffRes = await f.intentEntry(intentReq(beginBody), prodContext());
  assert.equal(salesOffRes.status, 403);
  assert.equal(salesOffRes.headers.get('cache-control'), 'no-store');
  assert.deepEqual(await salesOffRes.json(), { outcome: 'SALES_DISABLED' });
  const restoreRes = await f.intentEntry(intentReq({ action: 'restore' }), prodContext());
  assert.equal(restoreRes.status, 200);
  const { permit } = await restoreRes.json();
  const claims = JSON.parse(Buffer.from(permit.split('.')[1], 'base64url').toString('utf8'));
  assert.equal(claims.iss, 'arcade-play-support-production');
  assert.equal(claims.aud, 'pl.kcswh.arcadepoker');

  assert.equal((await f.verifyEntry(verifyReq(permit), prodContext())).status, 202);
  assert.equal(f.calls.some(([c]) => c === 'applyPurchase'), true);

  // Incident pause (stageCheckoutSafe=false) -> begin returns 403 SALES_DISABLED even with sales flag ON; restore & verify still work.
  f.env.PLAY_SUPPORT_PRODUCTION_SALES_ENABLED = '1';
  f.setSafe(false);
  const pausedRes = await f.intentEntry(intentReq(beginBody), prodContext());
  assert.equal(pausedRes.status, 403);
  assert.equal(pausedRes.headers.get('cache-control'), 'no-store');
  assert.deepEqual(await pausedRes.json(), { outcome: 'SALES_DISABLED' });
  assert.equal((await f.intentEntry(intentReq({ action: 'restore' }), prodContext())).status, 200);

  // Sales ON + incident clear -> begin succeeds for user even though user is NOT in PLAY_SUPPORT_STAGE_TEST_USER_IDS.
  f.setSafe(true);
  const beginRes = await f.intentEntry(intentReq(beginBody), prodContext());
  assert.equal(beginRes.status, 200);
  const begun = await beginRes.json();
  assert.equal(begun.outcome, 'AUTHORIZED');
  assert.equal(begun.accountBinding, binding);
  const launchClaims = JSON.parse(Buffer.from(begun.permit.split('.')[1], 'base64url').toString('utf8'));
  assert.equal(launchClaims.iss, 'arcade-play-support-production');
  assert.equal(launchClaims.aud, 'pl.kcswh.arcadepoker');

  // T026-5: Missing/failed recovery heartbeat refuses checkout with 403 SALES_DISABLED (no-store) and rejects PENDING verify (503).
  f.setHealthy(false);
  const unhealthyBegin = await f.intentEntry(intentReq(beginBody), prodContext());
  assert.equal(unhealthyBegin.status, 403);
  assert.equal(unhealthyBegin.headers.get('cache-control'), 'no-store');
  assert.deepEqual(await unhealthyBegin.json(), { outcome: 'SALES_DISABLED' });
  f.setHealthy(true);
  f.setRedisThrows(true);
  const redisErrBegin = await f.intentEntry(intentReq(beginBody), prodContext());
  assert.equal(redisErrBegin.status, 403);
  assert.deepEqual(await redisErrBegin.json(), { outcome: 'SALES_DISABLED' });

  const pendingFixture = makeClientFixture({
    env: prodEnv({ PLAY_SUPPORT_PRODUCTION_SALES_ENABLED: '1' }),
    heartbeatHealthy: false,
    purchaseState: 'PENDING',
    now: () => 1_700_000_060_000
  });
  const pendingPermit = (await (await pendingFixture.intentEntry(intentReq({ action: 'restore' }), prodContext())).json()).permit;
  assert.equal((await pendingFixture.verifyEntry(verifyReq(pendingPermit), prodContext())).status, 503);
  pendingFixture.setHealthy(true);
  assert.equal((await pendingFixture.verifyEntry(verifyReq(pendingPermit), prodContext())).status, 202);
});

test('Scheduled recovery runs work and void scan in Production only, respects budget and ignores Stage runner', async () => {
  assert.deepEqual(recoveryConfig, { schedule: '*/5 * * * *' });

  // Checked-in default, invalid scheduled payloads, and non-production contexts return 404 without touching config.
  assert.equal((await recovery(scheduledReq(), prodContext())).status, 404);

  let touchedEnv = false;
  const guardedEnv = new Proxy({}, {
    get() { touchedEnv = true; throw new Error('must_not_read_config'); }
  });
  const baseCtx = prodContext();
  const otherDeployId = 'd'.repeat(24);
  const otherSiteId = '00000000-0000-0000-0000-000000000000';
  assert.equal(matchesPlaySupportProductionSchedule(baseCtx, prodBuild, prodEnv()), true);
  // Single-field mutations from valid published production context:
  for (const [r, b, c, e] of [
    [scheduledReq(), { ...prodBuild, context: 'deploy-preview' }, baseCtx, guardedEnv],
    [scheduledReq(), { ...prodBuild, deployId: otherDeployId }, baseCtx, guardedEnv],
    [scheduledReq(), { ...prodBuild, sha: 'f'.repeat(39) }, baseCtx, guardedEnv],
    [scheduledReq(), prodBuild, { ...baseCtx, deploy: { ...baseCtx.deploy, context: 'deploy-preview' } }, guardedEnv],
    [scheduledReq(), prodBuild, { ...baseCtx, deploy: { ...baseCtx.deploy, context: 'branch-deploy' } }, guardedEnv],
    [scheduledReq(), prodBuild, { ...baseCtx, deploy: { ...baseCtx.deploy, id: otherDeployId } }, guardedEnv],
    [scheduledReq(), prodBuild, { ...baseCtx, deploy: { ...baseCtx.deploy, published: false } }, guardedEnv],
    [scheduledReq(), prodBuild, { ...baseCtx, site: { id: otherSiteId } }, guardedEnv],
    [scheduledReq(), prodBuild, { ...baseCtx, site: {} }, guardedEnv],
    [scheduledReq(), prodBuild, { ...baseCtx, deploy: {} }, guardedEnv],
    [scheduledReq(undefined, 'GET'), prodBuild, baseCtx, guardedEnv],
    [scheduledReq({}), prodBuild, baseCtx, guardedEnv],
    [scheduledReq({ next_run: 'not-a-date' }), prodBuild, baseCtx, guardedEnv],
    [scheduledReq('not-json'), prodBuild, baseCtx, guardedEnv]
  ]) {
    const noOp = createProductionRecoveryEntry(b, e);
    assert.equal((await noOp(r, c)).status, 404);
    assert.equal(touchedEnv, false);
  }

  // HTTP reconcile stays Stage-only (404 in Production).
  assert.equal((await reconcile(new Request(PROD_ORIGIN + '/.netlify/functions/play-support-reconcile', { method: 'POST' }), prodContext())).status, 404);
  assert.equal((await createStageReconcileEntry(prodBuild, prodEnv())(
    new Request(PROD_ORIGIN + '/.netlify/functions/play-support-reconcile', { method: 'POST' }), prodContext()
  )).status, 404);

  // Missing or locally invalid Production config (including invalid signing key / CA) returns quiet 204 no-op with one klog line and zero Redis/runtime/connect/publisher calls.
  for (const override of [
    ...([
      'PLAY_SUPPORT_DB_URL', 'PLAY_SUPPORT_DB_CA', 'PLAY_SUPPORT_PUBLISHER_CREDENTIALS',
      'PLAY_SUPPORT_TOKEN_KEYRING', 'PLAY_SUPPORT_CAPABILITY_SIGNING_KEY',
      'PLAY_SUPPORT_PUSH_SUBSCRIPTION', 'PLAY_SUPPORT_PUSH_SERVICE_ACCOUNT'
    ].map(k => ({ [k]: '  ' }))),
    { PLAY_SUPPORT_CAPABILITY_SIGNING_KEY: 'invalid' },
    { PLAY_SUPPORT_CAPABILITY_SIGNING_KEY: Buffer.alloc(16, 9).toString('base64') },
    { PLAY_SUPPORT_DB_CA: 'invalid' },
    { PLAY_SUPPORT_TOKEN_KEYRING: JSON.stringify({ activeVersion: 1, keys: { 1: Buffer.alloc(32, 0).toString('base64').slice(0, 42) + 'B=' } }) }
  ]) {
    const partial = prodEnv(override);
    assert.equal(hasPlaySupportProductionConfig(partial), false);
    const unconfLogs = [];
    let sideEffects = 0;
    const unconfigured = createProductionRecoveryEntry(prodBuild, partial, {
      log: (kind, data) => unconfLogs.push([kind, data]),
      createRuntime: () => { sideEffects++; throw new Error('unexpected_runtime'); },
      connect: () => { sideEffects++; throw new Error('unexpected_connect'); },
      runWork: async () => { sideEffects++; throw new Error('unexpected_work'); },
      scanVoids: async () => { sideEffects++; throw new Error('unexpected_voids'); },
      getRedis: async () => { sideEffects++; throw new Error('unexpected_redis'); }
    });
    const res = await unconfigured(scheduledReq(), prodContext());
    assert.equal(res.status, 204);
    assert.equal(sideEffects, 0);
    assert.deepEqual(unconfLogs, [['play_support_recovery_unconfigured', { environment: 'production' }]]);
  }

  // T026-1: Minimum 4-minute Redis lock skips repeated runs and unavailable Redis (never runs unguarded).
  const lockLogs = [];
  let lockSideEffects = 0;
  let lockAcquired = false;
  const lockable = createProductionRecoveryEntry(prodBuild, prodEnv(), {
    log: (kind, data) => lockLogs.push([kind, data]),
    getRedis: async () => ({
      async setNxEx(key, ttl) {
        assert.equal(key, 'kcswh:prod:play-support:recovery:lock');
        assert.equal(ttl, 240);
        if (lockAcquired) return null;
        lockAcquired = true;
        return 'OK';
      },
      async setex() { return 'OK'; }
    }),
    connect: () => ({ begin: fn => fn({ unsafe: async () => [] }) }),
    runWork: async () => ({ state: 'NO_WORK' }),
    scanVoids: async () => 'VOID_NOT_DUE'
  });
  assert.equal((await lockable(scheduledReq(), prodContext())).status, 200);
  const throttledRes = await lockable(scheduledReq(), prodContext());
  assert.equal(throttledRes.status, 204);
  assert.deepEqual(lockLogs.at(-1), ['play_support_recovery_throttled', { environment: 'production' }]);

  const noRedisLogs = [];
  const noRedisRecovery = createProductionRecoveryEntry(prodBuild, prodEnv(), {
    log: (kind, data) => noRedisLogs.push([kind, data]),
    getRedis: async () => null,
    createRuntime: () => { lockSideEffects++; throw new Error('unexpected_runtime'); },
    runWork: async () => { lockSideEffects++; throw new Error('unexpected_work'); }
  });
  assert.equal((await noRedisRecovery(scheduledReq(), prodContext())).status, 204);
  assert.equal(lockSideEffects, 0);
  assert.deepEqual(noRedisLogs, [['play_support_recovery_redis_unavailable', { environment: 'production' }]]);

  // Production recovery works with sales OFF, without Stage runner token, and refreshes Production Redis heartbeat (11m TTL).
  const logs = [];
  const writes = [];
  let time = 1_700_000_000_000;
  let workCalls = 0;
  let voidCalls = 0;
  const handler = createProductionRecoveryEntry(prodBuild, prodEnv(), {
    now: () => time,
    log: (kind, data) => logs.push([kind, data]),
    getRedis: async () => ({
      async setNxEx() { return 'OK'; },
      async setex(...args) {
        writes.push(args.slice(0, 3));
        return 'OK';
      }
    }),
    connect: () => ({ begin: fn => fn({ unsafe: async () => [] }) }),
    runWork: async input => {
      workCalls++;
      assert.equal(input.environment, 'production');
      assert.equal(input.packageName, 'pl.kcswh.arcadepoker');
      assert.ok(input.signal instanceof AbortSignal);
      time += 500;
      return { state: workCalls <= 2 ? 'COMPLETE' : 'NO_WORK' };
    },
    scanVoids: async input => {
      voidCalls++;
      assert.equal(input.environment, 'production');
      assert.equal(input.packageName, 'pl.kcswh.arcadepoker');
      return 'VOID_NOT_DUE';
    }
  });
  const okRes = await handler(scheduledReq(), prodContext());
  assert.equal(okRes.status, 200);
  const summary = await okRes.json();
  assert.deepEqual(summary, {
    environment: 'production',
    processed: 2,
    counts: { COMPLETE: 2 },
    lastState: 'NO_WORK',
    voidState: 'VOID_NOT_DUE',
    heartbeatRefreshed: true,
    stoppedByBudget: false,
    elapsedMs: 1500
  });
  assert.equal(workCalls, 3);
  assert.equal(voidCalls, 1);
  assert.deepEqual(writes, [['kcswh:prod:play-support:recovery', 660, String(time + 660_000)]]);
  assert.deepEqual(logs, [['play_support_recovery_ok', summary]]);

  // Unhealthy work state (RETRY) or void state (VOID_RETRY / VOID_HISTORY_GAP) must NOT refresh heartbeat.
  let unhealthyWrites = 0;
  const unhealthyWork = createProductionRecoveryEntry(prodBuild, prodEnv(), {
    now: () => 1_700_000_000_000,
    log: () => {},
    getRedis: async () => ({ setNxEx: async () => 'OK', setex: async () => { unhealthyWrites++; return 'OK'; } }),
    connect: () => ({ begin: fn => fn({ unsafe: async () => [] }) }),
    runWork: async () => ({ state: 'RETRY' }),
    scanVoids: async () => 'VOID_NOT_DUE'
  });
  const unhealthyRes = await (await unhealthyWork(scheduledReq(), prodContext())).json();
  assert.equal(unhealthyRes.heartbeatRefreshed, false);
  assert.equal(unhealthyWrites, 0);

  const unhealthyVoid = createProductionRecoveryEntry(prodBuild, prodEnv(), {
    now: () => 1_700_000_000_000,
    log: () => {},
    getRedis: async () => ({ setNxEx: async () => 'OK', setex: async () => { unhealthyWrites++; return 'OK'; } }),
    connect: () => ({ begin: fn => fn({ unsafe: async () => [] }) }),
    runWork: async () => ({ state: 'NO_WORK' }),
    scanVoids: async () => 'VOID_HISTORY_GAP'
  });
  const voidGapRes = await (await unhealthyVoid(scheduledReq(), prodContext())).json();
  assert.equal(voidGapRes.heartbeatRefreshed, false);
  assert.equal(unhealthyWrites, 0);

  const voidRetry = createProductionRecoveryEntry(prodBuild, prodEnv(), {
    now: () => 1_700_000_000_000,
    log: () => {},
    getRedis: async () => ({ setNxEx: async () => 'OK', setex: async () => { unhealthyWrites++; return 'OK'; } }),
    connect: () => ({ begin: fn => fn({ unsafe: async () => [] }) }),
    runWork: async () => ({ state: 'NO_WORK' }),
    scanVoids: async () => 'VOID_RETRY'
  });
  const voidRetryRes = await (await voidRetry(scheduledReq(), prodContext())).json();
  assert.equal(voidRetryRes.voidState, 'VOID_RETRY');
  assert.equal(voidRetryRes.heartbeatRefreshed, false);
  assert.equal(unhealthyWrites, 0);

  // Production heartbeat helper validates bounds and fails closed for non-numeric, expired, beyond-max-window, or missing XP v3 prod Redis.
  const hbClock = 1_700_000_000_000;
  let currentHbClock = hbClock;
  let stored = null;
  const hb = createProductionRecoveryHeartbeat(prodBuild, prodEnv(), {
    now: () => currentHbClock,
    getRedis: async () => ({
      setex: async (_k, _ttl, val) => { stored = val; return 'OK'; },
      get: async () => stored
    })
  });
  assert.equal(await hb.healthy(), false);
  stored = 'not-a-number';
  assert.equal(await hb.healthy(), false);
  stored = String(currentHbClock + 11 * 60_000 + 1);
  assert.equal(await hb.healthy(), false);
  stored = null;
  assert.equal(await hb.refresh(), true);
  assert.equal(await hb.healthy(), true);
  currentHbClock += 660_000;
  assert.equal(await hb.healthy(), false);
  assert.equal(await createProductionRecoveryHeartbeat(prodBuild, prodEnv({ XP_TEST_MODE: '1' })).healthy(), false);

  // Soft budget (20s) stops starting new candidates and defers void scan; maxCandidates (10) bounds loops.
  let budgetClock = 1_700_000_000_000;
  let budgetWork = 0;
  let budgetVoids = 0;
  const budgeted = createProductionRecoveryEntry(prodBuild, prodEnv(), {
    now: () => budgetClock,
    log: () => {},
    getRedis: async () => ({ setNxEx: async () => 'OK', setex: async () => 'OK' }),
    connect: () => ({ begin: fn => fn({ unsafe: async () => [] }) }),
    runWork: async () => {
      budgetWork++;
      budgetClock += 7000;
      return { state: 'PENDING' };
    },
    scanVoids: async () => {
      budgetVoids++;
      return 'VOID_PAGE_SAVED';
    }
  });
  const budgetRes = await budgeted(scheduledReq(), prodContext());
  assert.equal(budgetRes.status, 200);
  const budgetSummary = await budgetRes.json();
  assert.equal(budgetWork, 3);
  assert.equal(budgetVoids, 0);
  assert.equal(budgetSummary.processed, 3);
  assert.equal(budgetSummary.voidState, 'VOID_DEFERRED');
  assert.equal(budgetSummary.stoppedByBudget, true);

  let capWork = 0;
  const capped = createProductionRecoveryEntry(prodBuild, prodEnv(), {
    now: () => 1_700_000_000_000,
    log: () => {},
    getRedis: async () => ({ setNxEx: async () => 'OK', setex: async () => 'OK' }),
    connect: () => ({ begin: fn => fn({ unsafe: async () => [] }) }),
    runWork: async () => { capWork++; return { state: 'COMPLETE' }; },
    scanVoids: async () => 'VOID_NOT_DUE'
  });
  const capSummary = await (await capped(scheduledReq(), prodContext())).json();
  assert.equal(capWork, 10);
  assert.equal(capSummary.processed, 10);

  // T026-3: Hard budget stops before steps without enough remaining time and skips heartbeat refresh.
  let hardClock = 1_700_000_000_000;
  let hardVoids = 0;
  let hardRefresh = 0;
  const hardBudgeted = createProductionRecoveryEntry(prodBuild, prodEnv(), {
    now: () => hardClock,
    log: () => {},
    getRedis: async () => ({
      setNxEx: async (_k, _t, _v, { signal }) => { assert.equal(signal.aborted, false); return 'OK'; },
      setex: async () => { hardRefresh++; return 'OK'; }
    }),
    connect: () => ({ begin: fn => fn({ unsafe: async () => [] }) }),
    softBudgetMs: 30_000,
    hardBudgetMs: 25_000,
    minStepMs: 1_000,
    runWork: async ({ signal }) => {
      assert.equal(signal.aborted, false);
      hardClock += 24_500;
      return { state: 'NO_WORK' };
    },
    scanVoids: async () => {
      hardVoids++;
      return 'VOID_RETRY';
    }
  });
  const hardSummary = await (await hardBudgeted(scheduledReq(), prodContext())).json();
  assert.equal(hardVoids, 0);
  assert.equal(hardRefresh, 0);
  assert.equal(hardSummary.voidState, 'VOID_DEFERRED');
  assert.equal(hardSummary.heartbeatRefreshed, false);
  assert.equal(hardSummary.stoppedByBudget, true);

  // Runtime failures after passing config validation and lock acquisition fail closed with 503 and sanitized log.
  const failedLogs = [];
  const broken = createProductionRecoveryEntry(prodBuild, prodEnv(), {
    log: (kind, data) => failedLogs.push([kind, data]),
    getRedis: async () => ({ setNxEx: async () => 'OK' }),
    createRuntime: () => { throw new Error('play_support_production_db_config'); }
  });
  assert.equal((await broken(scheduledReq(), prodContext())).status, 503);
  assert.deepEqual(failedLogs, [['play_support_recovery_failed', {
    environment: 'production', code: 'play_support_production_db_config'
  }]]);
});

test('RTDN accepts Production subscription/package and cross-rejects Stage vs Production', async () => {
  const path = '/.netlify/functions/play-support-rtdn';
  const kid = 'prod-push-key';
  const env = prodEnv();
  const makeBearer = (audience, email = env.PLAY_SUPPORT_PUSH_SERVICE_ACCOUNT) => {
    const nowSec = Math.floor(Date.now() / 1000);
    const enc = v => Buffer.from(JSON.stringify(v)).toString('base64url');
    const unsigned = enc({ alg: 'RS256', kid }) + '.' + enc({
      iss: 'https://accounts.google.com', aud: audience, email, email_verified: true, iat: nowSec - 5, exp: nowSec + 60
    });
    return 'Bearer ' + unsigned + '.' + sign('RSA-SHA256', Buffer.from(unsigned), pushPrivateKey).toString('base64url');
  };
  const pushReq = ({ url = PROD_ORIGIN + path, subscription = env.PLAY_SUPPORT_PUSH_SUBSCRIPTION, pkg = 'pl.kcswh.arcadepoker', aud = PROD_ORIGIN + path } = {}) =>
    new Request(url, {
      method: 'POST',
      headers: { Authorization: makeBearer(aud) },
      body: JSON.stringify({
        subscription,
        message: {
          messageId: 'prod-msg-1',
          data: Buffer.from(JSON.stringify({
            version: '1.0',
            packageName: pkg,
            eventTimeMillis: String(Date.now()),
            testNotification: { version: '1.0' }
          })).toString('base64')
        }
      })
    });

  const prodHandler = createPlaySupportRtdnEntry(prodBuild, env, () => ({ begin: async () => {} }), {
    fetchImpl: async url => {
      assert.equal(url, 'https://www.googleapis.com/oauth2/v3/certs');
      return Response.json({ keys: [{ ...pushPublicKey.export({ format: 'jwk' }), kid, use: 'sig', alg: 'RS256' }] });
    }
  });

  // Production OIDC audience & subscription accepted; wrong audience rejected 401; Stage subscription/package rejected 403.
  assert.equal((await prodHandler(pushReq(), prodContext())).status, 204);
  assert.equal((await prodHandler(pushReq({ aud: prodBuild.origin + path }), prodContext())).status, 401);
  assert.equal((await prodHandler(pushReq({ subscription: 'projects/stage/subscriptions/play-stage' }), prodContext())).status, 403);
  assert.equal((await prodHandler(pushReq({ pkg: 'pl.kcswh.arcadepoker.stage' }), prodContext())).status, 403);
  assert.equal((await prodHandler(pushReq({ url: prodBuild.origin + path }), prodContext())).status, 404);

  // Stage RTDN rejects Production subscription and Production package with 403.
  const stageBuild = {
    context: 'deploy-preview', deployId: 'b'.repeat(24), sha: 'a'.repeat(40), origin: 'https://fixture--playkcswh.netlify.app'
  };
  const stageCtx = { site: { id: SITE_ID }, deploy: { context: 'deploy-preview', id: stageBuild.deployId } };
  const stageEnv = prodEnv({
    PLAY_SUPPORT_STAGE_SOURCE_SHA: stageBuild.sha,
    PLAY_SUPPORT_DB_URL: 'postgresql://play_support_writer:fixture-secret@db.krydukthwdvccggbyjfw.supabase.co:5432/postgres',
    PLAY_SUPPORT_PUSH_SUBSCRIPTION: 'projects/stage/subscriptions/play-stage'
  });
  const stageHandler = createPlaySupportRtdnEntry(stageBuild, stageEnv, () => ({ begin: async () => {} }), {
    fetchImpl: async () => Response.json({ keys: [{ ...pushPublicKey.export({ format: 'jwk' }), kid, use: 'sig', alg: 'RS256' }] })
  });
  assert.equal((await stageHandler(pushReq({
    url: stageBuild.origin + path, aud: stageBuild.origin + path,
    subscription: 'projects/stage/subscriptions/play-stage', pkg: 'pl.kcswh.arcadepoker.stage'
  }), stageCtx)).status, 204);
  assert.equal((await stageHandler(pushReq({
    url: stageBuild.origin + path, aud: stageBuild.origin + path,
    subscription: env.PLAY_SUPPORT_PUSH_SUBSCRIPTION, pkg: 'pl.kcswh.arcadepoker.stage'
  }), stageCtx)).status, 403);
  assert.equal((await stageHandler(pushReq({
    url: stageBuild.origin + path, aud: stageBuild.origin + path,
    subscription: 'projects/stage/subscriptions/play-stage', pkg: 'pl.kcswh.arcadepoker'
  }), stageCtx)).status, 403);

  // Valid Production oneTimeProductNotification enqueues exactly once with package pl.kcswh.arcadepoker and completes grant+ack.
  const enqueued = [];
  const rtdnEvents = [];
  let claimedOnce = false;
  let storedEnvelope;
  let ackedOnPlay = 0;
  const purchaseToken = 'prod-rtdn-purchase-token';
  const rtdnPurchaseReq = new Request(PROD_ORIGIN + path, {
    method: 'POST',
    headers: { Authorization: makeBearer(PROD_ORIGIN + path) },
    body: JSON.stringify({
      subscription: env.PLAY_SUPPORT_PUSH_SUBSCRIPTION,
      message: {
        messageId: 'prod-otp-msg-1',
        data: Buffer.from(JSON.stringify({
          version: '1.0',
          packageName: 'pl.kcswh.arcadepoker',
          eventTimeMillis: String(Date.now()),
          oneTimeProductNotification: { version: '1.0', notificationType: 1, purchaseToken }
        })).toString('base64')
      }
    })
  });
  const { createHash } = await import('node:crypto');
  const expectedTokenHash = createHash('sha256').update(purchaseToken).digest();
  const rtdnProdPurchase = createPlaySupportRtdnEntry(prodBuild, env, () => ({
    begin: async fn => fn({
      unsafe: async (sql, args) => {
        if (sql.includes('play_support_enqueue_inbox')) {
          rtdnEvents.push('play_support_enqueue_inbox');
          enqueued.push({ pkg: args[0], tokenHash: args[1], keyVersion: args[2], messageId: args[6] });
          storedEnvelope = { tokenHash: args[1], keyVersion: args[2], nonce: args[3], ciphertext: args[4], tag: args[5] };
          return [{ result: true }];
        }
        if (sql.includes('play_support_claim_with_void')) {
          rtdnEvents.push('play_support_claim_with_void');
          assert.equal(args[0], 'pl.kcswh.arcadepoker');
          if (claimedOnce) return [];
          claimedOnce = true;
          return [{
            token_hash: storedEnvelope.tokenHash,
            generation: 1, failure_count: 0, verified_void: false,
            token_key_version: storedEnvelope.keyVersion, token_nonce: storedEnvelope.nonce,
            token_ciphertext: storedEnvelope.ciphertext, token_tag: storedEnvelope.tag
          }];
        }
        if (sql.includes('play_support_apply_purchase')) {
          rtdnEvents.push('play_support_apply_purchase');
          assert.equal(args[0], 'pl.kcswh.arcadepoker');
          assert.equal(args[6], false);
          return [{ outcome: 'GRANTED', receipt_id: 'prod-rtdn-receipt' }];
        }
        if (sql.includes('play_support_recover_ack')) { rtdnEvents.push('play_support_recover_ack'); return [{ result: null }]; }
        if (sql.includes('play_support_begin_ack')) { rtdnEvents.push('play_support_begin_ack'); return [{ result: 'rtdn-ack-attempt' }]; }
        if (sql.includes('play_support_finish_ack')) { rtdnEvents.push('play_support_finish_ack'); return [{ result: 'CONFIRMED' }]; }
        if (sql.includes('play_support_complete_inbox')) { rtdnEvents.push('play_support_complete_inbox'); return [{ result: true }]; }
        throw new Error('unexpected_sql: ' + sql);
      }
    })
  }), {
    fetchImpl: async url => {
      if (url === 'https://www.googleapis.com/oauth2/v3/certs') {
        return Response.json({ keys: [{ ...pushPublicKey.export({ format: 'jwk' }), kid, use: 'sig', alg: 'RS256' }] });
      }
      if (url === 'https://oauth2.googleapis.com/token') {
        return Response.json({ access_token: 'mock-oauth-token', token_type: 'Bearer', expires_in: 3600 });
      }
      if (url.startsWith('https://androidpublisher.googleapis.com/androidpublisher/v3/applications/pl.kcswh.arcadepoker/purchases/productsv2/tokens/')) {
        return Response.json({
          obfuscatedExternalAccountId: binding,
          purchaseStateContext: { purchaseState: 'PURCHASED' },
          acknowledgementState: 'ACKNOWLEDGEMENT_STATE_PENDING',
          orderId: 'GPA.9999-0000-1111',
          purchaseCompletionTime: '2026-12-10T12:00:00Z',
          productLineItem: [{ productId: 'supporter_gold', productOfferDetails: {
            quantity: 1, consumptionState: 'CONSUMPTION_STATE_YET_TO_BE_CONSUMED'
          } }]
        });
      }
      if (url.endsWith(':acknowledge')) {
        assert.ok(url.includes('/applications/pl.kcswh.arcadepoker/purchases/products/supporter_gold/tokens/'));
        ackedOnPlay++;
        rtdnEvents.push('google_acknowledge');
        return new Response(null, { status: 204 });
      }
      throw new Error('unexpected_fetch: ' + url);
    }
  });
  assert.equal((await rtdnProdPurchase(rtdnPurchaseReq, prodContext())).status, 204);
  assert.equal(enqueued.length, 1);
  assert.equal(enqueued[0].pkg, 'pl.kcswh.arcadepoker');
  assert.deepEqual(enqueued[0].tokenHash, expectedTokenHash);
  assert.equal(enqueued[0].messageId, 'prod-otp-msg-1');
  assert.equal(ackedOnPlay, 1);
  const ackIdx = rtdnEvents.indexOf('google_acknowledge');
  assert.notEqual(ackIdx, -1);
  assert.deepEqual(rtdnEvents.slice(ackIdx + 1), ['play_support_finish_ack', 'play_support_complete_inbox']);
  assert.equal(rtdnEvents.filter(e => e === 'play_support_finish_ack').length, 1);
  assert.equal(rtdnEvents.filter(e => e === 'play_support_complete_inbox').length, 1);

  // Missing Production push config fails closed (503).
  const missingPush = createPlaySupportRtdnEntry(prodBuild, prodEnv({ PLAY_SUPPORT_PUSH_SUBSCRIPTION: '' }));
  assert.equal((await missingPush(pushReq(), prodContext())).status, 503);
});

test('F-9: verify replay is bounded per account binding via store-upstash without Publisher or DB writes after quota', async () => {
  // 1. Direct verification without guard still reads Publisher + enqueues on settled replay (SQL requires messageId).
  const events = [];
  let granted = false;
  const key = Buffer.alloc(32, 4);
  const codec = createPlaySupportTokenCodec({ activeVersion: 1, keys: new Map([[1, key]]) });
  const verification = createPlaySupportVerification({
    environment: 'production',
    packageName: 'pl.kcswh.arcadepoker',
    signingKey: key,
    codec,
    getActiveBinding: async () => binding,
    allowSubmission: async () => true,
    recoveryHealthy: async () => true,
    publisher: {
      readPurchase: async () => {
        events.push('read');
        return {
          obfuscatedExternalAccountId: binding,
          purchaseStateContext: { purchaseState: 'PURCHASED' },
          acknowledgementState: 'ACKNOWLEDGEMENT_STATE_PENDING',
          orderId: 'GPA.1234',
          productLineItem: [{ productId: 'supporter_bronze', productOfferDetails: {
            quantity: 1, consumptionState: 'CONSUMPTION_STATE_YET_TO_BE_CONSUMED'
          } }]
        };
      },
      acknowledge: async () => { events.push('ack'); }
    },
    store: {
      enqueue: async (pkg, tokenHash, envelope) => { events.push('enqueue'); verification._claim = { packageName: pkg, tokenHash, envelope, generation: 1, failureCount: 0 }; return true; },
      claim: async () => granted ? null : verification._claim,
      applyPurchase: async () => { granted = true; return { receiptId: 'r1', outcome: 'GRANTED' }; },
      recoverAck: async () => null,
      beginAck: async () => 'a1',
      finishAck: async () => 'CONFIRMED',
      complete: async () => true
    }
  });
  const restoreBearer = await verification.issueRestore(user);
  const submitSettled = () => verification.submit(new Request(PROD_ORIGIN + '/.netlify/functions/play-support-verify', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + restoreBearer },
    body: JSON.stringify({ token: 'settled-token' })
  }));
  assert.equal((await submitSettled()).status, 202);
  assert.equal((await submitSettled()).status, 202);
  assert.deepEqual(events, ['read', 'enqueue', 'read', 'ack', 'read', 'enqueue']);

  // 2. Production client entry wires per-account binding guard via observable counter fake:
  // two separately issued permits for the same binding and different tokens consume the same limit;
  // a second binding has its own pool; after refusal there are zero Google calls and zero queue writes.
  let verifyClock = 1_700_000_120_000;
  const verifyLimiterCounts = new Map();
  const verifyLimiterCalls = [];
  const f = makeClientFixture({
    verifyLimit: 2,
    now: () => verifyClock,
    increment: async (key, ttl) => {
      const count = (verifyLimiterCounts.get(key) ?? 0) + 1;
      verifyLimiterCounts.set(key, count);
      verifyLimiterCalls.push({ key, ttl, count });
      return { count, ttlSet: count === 1 };
    }
  });
  const p1a = (await (await f.intentEntry(new Request(PROD_ORIGIN + '/.netlify/functions/play-support-intent', {
    method: 'POST', headers: { Authorization: 'Bearer jwt-1' }, body: JSON.stringify({ action: 'restore' })
  }), prodContext())).json()).permit;
  verifyClock += 1000;
  const p1b = (await (await f.intentEntry(new Request(PROD_ORIGIN + '/.netlify/functions/play-support-intent', {
    method: 'POST', headers: { Authorization: 'Bearer jwt-1' }, body: JSON.stringify({ action: 'restore' })
  }), prodContext())).json()).permit;
  const p2 = (await (await f.intentEntry(new Request(PROD_ORIGIN + '/.netlify/functions/play-support-intent', {
    method: 'POST', headers: { Authorization: 'Bearer jwt-2' }, body: JSON.stringify({ action: 'restore' })
  }), prodContext())).json()).permit;
  assert.notEqual(p1a, p1b);
  const sendVerify = (permit, token) => f.verifyEntry(new Request(PROD_ORIGIN + '/.netlify/functions/play-support-verify', {
    method: 'POST', headers: { Authorization: 'Bearer ' + permit }, body: JSON.stringify({ token })
  }), prodContext());

  verifyLimiterCalls.length = 0;
  assert.equal((await sendVerify(p1a, 'token-one')).status, 202);
  assert.equal((await sendVerify(p1b, 'token-two')).status, 202);
  const callsAtQuota = f.calls.length;
  // 3rd call for same binding with a separate token is refused (403) with zero Google calls and zero queue writes.
  assert.equal((await sendVerify(p1a, 'token-three')).status, 403);
  assert.equal(f.calls.length, callsAtQuota);
  assert.equal(verifyLimiterCalls[0].key, verifyLimiterCalls[1].key);
  assert.equal(verifyLimiterCalls[1].key, verifyLimiterCalls[2].key);
  assert.equal(verifyLimiterCalls[2].count, 3);
  assert.equal(verifyLimiterCalls[0].ttl, 60);
  assert.ok(verifyLimiterCalls[0].key.includes(`:play-support:verify:ratelimit:${binding}:`));

  // Separate binding has its own pool.
  assert.equal((await sendVerify(p2, 'token-four')).status, 202);
  assert.notEqual(verifyLimiterCalls[3].key, verifyLimiterCalls[0].key);
  assert.ok(verifyLimiterCalls[3].key.includes(`:play-support:verify:ratelimit:${otherBinding}:`));
  assert.equal(verifyLimiterCalls[3].count, 1);

  // Store failure in per-account guard fails closed (503): record every call, assert limiter was called and SQL/Publisher/queue were NOT called.
  const guardCalls = [];
  const failing = createPlaySupportClientEntry('/.netlify/functions/play-support-verify', 'verify', {
    target: prodBuild,
    env: prodEnv(),
    increment: async key => { guardCalls.push(['increment', key]); throw new Error('redis_down'); },
    createRuntime: () => ({
      beginSupportSql: async () => { guardCalls.push(['sql']); throw new Error('unexpected_sql'); },
      codec: { encrypt: () => {}, decrypt: () => {} },
      publisher: { readPurchase: async () => { guardCalls.push(['readPurchase']); throw new Error('unexpected_publisher'); } },
      store: {
        enqueue: async () => { guardCalls.push(['enqueue']); throw new Error('unexpected_enqueue'); },
        claim: async () => { guardCalls.push(['claim']); throw new Error('unexpected_claim'); }
      }
    })
  });
  const failingMint = makeClientFixture();
  const pFail = (await (await failingMint.intentEntry(new Request(PROD_ORIGIN + '/.netlify/functions/play-support-intent', {
    method: 'POST', headers: { Authorization: 'Bearer jwt-1' }, body: JSON.stringify({ action: 'restore' })
  }), prodContext())).json()).permit;
  assert.equal((await failing(new Request(PROD_ORIGIN + '/.netlify/functions/play-support-verify', {
    method: 'POST', headers: { Authorization: 'Bearer ' + pFail }, body: JSON.stringify({ token: 'tok' })
  }), prodContext())).status, 503);
  assert.equal(guardCalls.length, 1);
  assert.equal(guardCalls[0][0], 'increment');
});

test('intent status is side-effect-free and enforces Production and Stage checkout availability gates', async () => {
  const f = makeClientFixture({ now: () => 1_700_000_240_000 });
  const statusReq = (body = { action: 'status' }, bearer = 'jwt-1') => new Request(
    PROD_ORIGIN + '/.netlify/functions/play-support-intent',
    { method: 'POST', headers: { Authorization: 'Bearer ' + bearer }, body: JSON.stringify(body) }
  );

  // Auth, origin and payload validation match begin.
  assert.equal((await f.intentEntry(statusReq({ action: 'status' }, 'bad'), prodContext())).status, 401);
  assert.equal((await f.intentEntry(statusReq({ action: 'status', sku: 'supporter_gold' }), prodContext())).status, 400);
  assert.equal((await f.intentEntry(new Request(prodBuild.origin + '/.netlify/functions/play-support-intent', {
    method: 'POST', headers: { Authorization: 'Bearer jwt-1' }, body: JSON.stringify({ action: 'status' })
  }), prodContext())).status, 404);

  // Sales off -> 403 SALES_DISABLED.
  const offRes = await f.intentEntry(statusReq(), prodContext());
  assert.equal(offRes.status, 403);
  assert.equal(offRes.headers.get('cache-control'), 'no-store');
  assert.deepEqual(await offRes.json(), { outcome: 'SALES_DISABLED' });

  // Sales on, incident paused -> 403 SALES_DISABLED.
  f.env.PLAY_SUPPORT_PRODUCTION_SALES_ENABLED = '1';
  f.setSafe(false);
  const pausedRes = await f.intentEntry(statusReq(), prodContext());
  assert.equal(pausedRes.status, 403);
  assert.deepEqual(await pausedRes.json(), { outcome: 'SALES_DISABLED' });

  // Sales on, incident clear, heartbeat missing/failed -> 403 SALES_DISABLED.
  f.setSafe(true);
  f.setHealthy(false);
  const hbDownRes = await f.intentEntry(statusReq(), prodContext());
  assert.equal(hbDownRes.status, 403);
  assert.deepEqual(await hbDownRes.json(), { outcome: 'SALES_DISABLED' });
  f.setHealthy(true);
  f.setRedisThrows(true);
  assert.equal((await f.intentEntry(statusReq(), prodContext())).status, 403);
  f.setRedisThrows(false);

  // All three conditions satisfied -> 200 {"checkout":"AVAILABLE"} with zero DB writes, Publisher calls or reservations.
  const okRes = await f.intentEntry(statusReq(), prodContext());
  assert.equal(okRes.status, 200);
  assert.equal(okRes.headers.get('cache-control'), 'no-store');
  assert.deepEqual(await okRes.json(), { checkout: 'AVAILABLE' });

  assert.deepEqual(f.calls.filter(([name]) => !['stageCheckoutSafe', 'heartbeatGet', 'salesStopGet'].includes(name)), []);

  // Stage status refusals return 403 {"outcome":"SALES_DISABLED"} + no-store; Stage begin responses stay unchanged.
  const stageBuild = {
    context: 'deploy-preview', deployId: 'a'.repeat(24), sha: 'b'.repeat(40),
    origin: `https://${'a'.repeat(24)}--playkcswh.netlify.app`
  };
  const stageCtx = { site: { id: SITE_ID }, deploy: { context: 'deploy-preview', id: stageBuild.deployId } };
  let stageHealthy = false;
  let stageSafe = true;
  const stageCalls = [];
  const stageEnv = {
    SUPABASE_URL: 'https://krydukthwdvccggbyjfw.supabase.co',
    PLAY_SUPPORT_STAGE_SOURCE_SHA: stageBuild.sha,
    PLAY_SUPPORT_STAGE_TEST_USER_IDS: user,
    PLAY_SUPPORT_STAGE_RUNNER_TOKEN: 'a'.repeat(64),
    PLAY_SUPPORT_STAGE_RUNNER_EXPIRES_AT_MS: String(Date.now() + 60_000),
    PLAY_SUPPORT_CAPABILITY_SIGNING_KEY: Buffer.alloc(32, 9).toString('base64')
  };
  const stageIntent = createPlaySupportClientEntry('/.netlify/functions/play-support-intent', 'intent', {
    target: stageBuild,
    env: stageEnv,
    playSalesEnabled: async () => true,
    verifyJwt: async cred => cred === 'jwt-1'
      ? { valid: true, userId: user, user: { claims: { aud: 'authenticated', role: 'authenticated' } } }
      : { valid: true, userId: otherUser, user: { claims: { aud: 'authenticated', role: 'authenticated' } } },
    getRedis: async () => ({ get: async () => stageHealthy ? String(Date.now() + 25_000) : null }),
    createRuntime: () => ({
      beginSupportSql: async () => { stageCalls.push('beginSupportSql'); throw new Error('unexpected_write'); },
      codec: { encrypt: () => ({}), decrypt: () => '' },
      publisher: { readPurchase: async () => { stageCalls.push('publisher'); throw new Error('unexpected_google'); } },
      store: { stageCheckoutSafe: async () => { stageCalls.push('stageCheckoutSafe'); return stageSafe; } }
    })
  });
  const stageReq = (bearer = 'jwt-1', payload = { action: 'status' }) => new Request(stageBuild.origin + '/.netlify/functions/play-support-intent', {
    method: 'POST', headers: { Authorization: 'Bearer ' + bearer }, body: JSON.stringify(payload)
  });

  const sOff = await stageIntent(stageReq(), stageCtx);
  assert.equal(sOff.status, 403);
  assert.equal(sOff.headers.get('cache-control'), 'no-store');
  assert.deepEqual(await sOff.json(), { outcome: 'SALES_DISABLED' });
  const stageBeginOff = await stageIntent(stageReq('jwt-1', beginBody), stageCtx);
  assert.equal(stageBeginOff.status, 403);
  assert.equal(await stageBeginOff.text(), '');

  stageEnv.PLAY_SUPPORT_STAGE_SALES_ENABLED = '1';
  const sNotAllowlisted = await stageIntent(stageReq('jwt-2'), stageCtx);
  assert.equal(sNotAllowlisted.status, 403);
  assert.equal(sNotAllowlisted.headers.get('cache-control'), 'no-store');
  assert.deepEqual(await sNotAllowlisted.json(), { outcome: 'SALES_DISABLED' });
  const stageBeginNotAllowlisted = await stageIntent(stageReq('jwt-2', beginBody), stageCtx);
  assert.equal(stageBeginNotAllowlisted.status, 403);
  assert.equal(await stageBeginNotAllowlisted.text(), '');

  const sNoHeartbeat = await stageIntent(stageReq(), stageCtx);
  assert.equal(sNoHeartbeat.status, 403);
  assert.equal(sNoHeartbeat.headers.get('cache-control'), 'no-store');
  assert.deepEqual(await sNoHeartbeat.json(), { outcome: 'SALES_DISABLED' });

  stageHealthy = true;
  stageSafe = false;
  const sPaused = await stageIntent(stageReq(), stageCtx);
  assert.equal(sPaused.status, 403);
  assert.equal(sPaused.headers.get('cache-control'), 'no-store');
  assert.deepEqual(await sPaused.json(), { outcome: 'SALES_DISABLED' });

  stageSafe = true;
  const sOk = await stageIntent(stageReq(), stageCtx);
  assert.equal(sOk.status, 200);
  assert.equal(sOk.headers.get('cache-control'), 'no-store');
  assert.deepEqual(await sOk.json(), { checkout: 'AVAILABLE' });
  assert.deepEqual(stageCalls.filter(c => c !== 'stageCheckoutSafe'), []);
});

test('T026-4: Production status and begin enforce per-account intent limiter before DB or heartbeat reads', async () => {
  const sharedCounts = new Map();
  const limiterLog = [];
  const intentLimited = makeClientFixture({
    env: prodEnv({ PLAY_SUPPORT_PRODUCTION_SALES_ENABLED: '1' }),
    intentLimit: 2,
    verifyLimit: 1,
    now: () => 1_700_000_300_000,
    increment: async (key, ttl) => {
      const count = (sharedCounts.get(key) ?? 0) + 1;
      sharedCounts.set(key, count);
      limiterLog.push({ key, ttl, count });
      return { count, ttlSet: count === 1 };
    }
  });
  const sReq = () => new Request(PROD_ORIGIN + '/.netlify/functions/play-support-intent', {
    method: 'POST', headers: { Authorization: 'Bearer jwt-1' }, body: JSON.stringify({ action: 'status' })
  });
  const bReq = () => new Request(PROD_ORIGIN + '/.netlify/functions/play-support-intent', {
    method: 'POST', headers: { Authorization: 'Bearer jwt-1' }, body: JSON.stringify(beginBody)
  });

  assert.equal((await intentLimited.intentEntry(sReq(), prodContext())).status, 200);
  assert.equal((await intentLimited.intentEntry(bReq(), prodContext())).status, 200);
  assert.equal(limiterLog[0].key, limiterLog[1].key);
  assert.equal(limiterLog[0].ttl, 60);
  assert.ok(limiterLog[0].key.includes(`:play-support:intent:ratelimit:${user}:`));
  assert.deepEqual(limiterLog.map(x => x.count), [1, 2]);

  const callsBeforeLimit = intentLimited.calls.length;
  // Exhausted shared pool refuses status AND begin (429) before any availability (DB/heartbeat) read;
  // the only earlier read is the emergency stop key, which must win over 429.
  assert.equal((await intentLimited.intentEntry(sReq(), prodContext())).status, 429);
  assert.equal((await intentLimited.intentEntry(bReq(), prodContext())).status, 429);
  assert.deepEqual(intentLimited.calls.slice(callsBeforeLimit).map(([name]) => name), ['salesStopGet', 'salesStopGet']);

  // Separate user account still succeeds, and verify uses a separate Redis key from intent.
  assert.equal((await intentLimited.intentEntry(new Request(PROD_ORIGIN + '/.netlify/functions/play-support-intent', {
    method: 'POST', headers: { Authorization: 'Bearer jwt-2' }, body: JSON.stringify({ action: 'status' })
  }), prodContext())).status, 200);
  assert.notEqual(limiterLog.at(-1).key, limiterLog[0].key);
  assert.equal(limiterLog.at(-1).count, 1);
  const pForVerify = (await (await intentLimited.intentEntry(new Request(PROD_ORIGIN + '/.netlify/functions/play-support-intent', {
    method: 'POST', headers: { Authorization: 'Bearer jwt-1' }, body: JSON.stringify({ action: 'restore' })
  }), prodContext())).json()).permit;
  assert.equal((await intentLimited.verifyEntry(new Request(PROD_ORIGIN + '/.netlify/functions/play-support-verify', {
    method: 'POST', headers: { Authorization: 'Bearer ' + pForVerify }, body: JSON.stringify({ token: 'tok' })
  }), prodContext())).status, 202);
  assert.ok(limiterLog.at(-1).key.includes(`:play-support:verify:ratelimit:${binding}:`));
  assert.equal((await intentLimited.verifyEntry(new Request(PROD_ORIGIN + '/.netlify/functions/play-support-verify', {
    method: 'POST', headers: { Authorization: 'Bearer ' + pForVerify }, body: JSON.stringify({ token: 'tok' })
  }), prodContext())).status, 403);

  // Limiter Redis failure on status/begin fails closed (503) before any DB or heartbeat read.
  const failCalls = [];
  const failingIntent = createPlaySupportClientEntry('/.netlify/functions/play-support-intent', 'intent', {
    target: prodBuild,
    env: prodEnv({ PLAY_SUPPORT_PRODUCTION_SALES_ENABLED: '1' }),
    playSalesEnabled: async () => true,
    verifyJwt: async () => ({ valid: true, userId: user, user: { claims: { aud: 'authenticated', role: 'authenticated' } } }),
    increment: async key => { failCalls.push(['increment', key]); throw new Error('redis_down'); },
    getRedis: async () => ({ get: async key => {
      if (key !== 'kcswh:prod:play-support:sales-stop') throw new Error('unexpected_heartbeat_read');
      failCalls.push(['stopGet']);
      return null;
    } }),
    createRuntime: () => { failCalls.push(['createRuntime']); throw new Error('unexpected_db_runtime'); }
  });
  assert.equal((await failingIntent(sReq(), prodContext())).status, 503);
  assert.deepEqual(failCalls.map(([name]) => name), ['stopGet', 'increment']);
  failCalls.length = 0;
  assert.equal((await failingIntent(bReq(), prodContext())).status, 503);
  assert.deepEqual(failCalls.map(([name]) => name), ['stopGet', 'increment']);
});

test('T026-R2-2: Production restore enforces per-account limiter across IPs, separate from intent, independent of sales/heartbeat', async () => {
  const restoreCounts = new Map();
  const restoreLog = [];
  const restoreLimited = makeClientFixture({
    env: prodEnv(),
    heartbeatHealthy: false,
    checkoutSafe: false,
    restoreLimit: 2,
    intentLimit: 1,
    now: () => 1_700_000_360_000,
    increment: async (key, ttl) => {
      const count = (restoreCounts.get(key) ?? 0) + 1;
      restoreCounts.set(key, count);
      restoreLog.push({ key, ttl, count });
      return { count, ttlSet: count === 1 };
    }
  });
  const restoreReq = (ip, bearer = 'jwt-1') => new Request(PROD_ORIGIN + '/.netlify/functions/play-support-intent', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + bearer, 'X-Forwarded-For': ip },
    body: JSON.stringify({ action: 'restore' })
  });

  // Restore succeeds even with sales OFF, checkout paused, and heartbeat unhealthy, and shares one per-account counter across IPs.
  assert.equal((await restoreLimited.intentEntry(restoreReq('198.51.100.1'), prodContext())).status, 200);
  assert.equal((await restoreLimited.intentEntry(restoreReq('203.0.113.2'), prodContext())).status, 200);
  assert.equal(restoreLog[0].key, restoreLog[1].key);
  assert.equal(restoreLog[0].ttl, 60);
  assert.ok(restoreLog[0].key.includes(`:play-support:restore:ratelimit:${user}:`));

  const callsAtRestoreCap = restoreLimited.calls.length;
  // 3rd restore across yet another IP is refused (429) without reading the binding.
  assert.equal((await restoreLimited.intentEntry(restoreReq('192.0.2.3'), prodContext())).status, 429);
  assert.equal(restoreLimited.calls.length, callsAtRestoreCap);

  // Separate user account still succeeds on restore.
  assert.equal((await restoreLimited.intentEntry(restoreReq('192.0.2.3', 'jwt-2'), prodContext())).status, 200);
  assert.notEqual(restoreLog.at(-1).key, restoreLog[0].key);

  // Restore limiter pool is completely separate from intent (status/begin) pool.
  restoreLimited.env.PLAY_SUPPORT_PRODUCTION_SALES_ENABLED = '1';
  restoreLimited.setSafe(true);
  restoreLimited.setHealthy(true);
  const statusRes = await restoreLimited.intentEntry(new Request(PROD_ORIGIN + '/.netlify/functions/play-support-intent', {
    method: 'POST',
    headers: { Authorization: 'Bearer jwt-1' },
    body: JSON.stringify({ action: 'status' })
  }), prodContext());
  assert.equal(statusRes.status, 200);
  assert.ok(restoreLog.at(-1).key.includes(`:play-support:intent:ratelimit:${user}:`));

  // Exhausting intent limit leaves restore and another user unaffected (and vice versa).
  assert.equal((await restoreLimited.intentEntry(new Request(PROD_ORIGIN + '/.netlify/functions/play-support-intent', {
    method: 'POST',
    headers: { Authorization: 'Bearer jwt-1' },
    body: JSON.stringify({ action: 'status' })
  }), prodContext())).status, 429);
  assert.equal((await restoreLimited.intentEntry(restoreReq('198.51.100.4', 'jwt-2'), prodContext())).status, 200);

  // Limiter Redis failure on restore fails closed (503) before runtime creation or binding read.
  const restoreFailCalls = [];
  const failingRestore = createPlaySupportClientEntry('/.netlify/functions/play-support-intent', 'intent', {
    target: prodBuild,
    env: prodEnv(),
    verifyJwt: async () => ({ valid: true, userId: user, user: { claims: { aud: 'authenticated', role: 'authenticated' } } }),
    increment: async key => { restoreFailCalls.push(['increment', key]); throw new Error('redis_down'); },
    getRedis: async () => { restoreFailCalls.push(['getRedis']); throw new Error('unexpected_redis'); },
    createRuntime: () => {
      restoreFailCalls.push(['createRuntime']);
      return {
        beginSupportSql: async () => { restoreFailCalls.push(['bindingRead']); throw new Error('unexpected_binding_read'); },
        codec: { encrypt: () => ({}), decrypt: () => '' },
        publisher: { readPurchase: async () => ({}) },
        store: {}
      };
    }
  });
  assert.equal((await failingRestore(restoreReq('198.51.100.1'), prodContext())).status, 503);
  assert.equal(restoreFailCalls.length, 1);
  assert.equal(restoreFailCalls[0][0], 'increment');
  assert.ok(restoreFailCalls[0][1].includes(`:play-support:restore:ratelimit:${user}:`));
});

test('Emergency sales stop key refuses Production checkout at once; restore and verify keep working; Redis failure stops sales', async () => {
  const f = makeClientFixture({ env: prodEnv({ PLAY_SUPPORT_PRODUCTION_SALES_ENABLED: '1' }) });
  const intentReq = body => new Request(PROD_ORIGIN + '/.netlify/functions/play-support-intent', {
    method: 'POST', headers: { Authorization: 'Bearer jwt-1' }, body: JSON.stringify(body)
  });
  const refused = async body => {
    const res = await f.intentEntry(intentReq(body), prodContext());
    assert.equal(res.status, 403);
    assert.deepEqual(await res.json(), { outcome: 'SALES_DISABLED' });
  };

  assert.deepEqual(await (await f.intentEntry(intentReq({ action: 'status' }), prodContext())).json(), { checkout: 'AVAILABLE' });

  // Stop key present: status and begin refused before any checkout DB read; restore and verify unaffected.
  f.setSalesStop(true);
  f.calls.length = 0;
  await refused({ action: 'status' });
  await refused(beginBody);
  assert.equal(f.calls.some(([name]) => name === 'stageCheckoutSafe'), false);
  const restoreRes = await f.intentEntry(intentReq({ action: 'restore' }), prodContext());
  assert.equal(restoreRes.status, 200);
  const { permit } = await restoreRes.json();
  const verifyRes = await f.verifyEntry(new Request(PROD_ORIGIN + '/.netlify/functions/play-support-verify', {
    method: 'POST', headers: { Authorization: 'Bearer ' + permit }, body: JSON.stringify({ token: 'prod-native-token' })
  }), prodContext());
  assert.equal(verifyRes.status, 202);

  // Key removed: checkout available again without a deploy.
  f.setSalesStop(false);
  assert.deepEqual(await (await f.intentEntry(intentReq({ action: 'status' }), prodContext())).json(), { checkout: 'AVAILABLE' });

  // Redis unreadable or an unexpected reply: sales stop (fail closed).
  f.setRedisThrows(true);
  await refused({ action: 'status' });
  f.setRedisThrows(false);
  f.setSalesStop('undefined');
  await refused({ action: 'status' });
  f.setSalesStop(false);

  // Stop beats the per-account limiter: an exhausted account still gets SALES_DISABLED, not 429.
  const limited = makeClientFixture({
    env: prodEnv({ PLAY_SUPPORT_PRODUCTION_SALES_ENABLED: '1' }), intentLimit: 1,
    increment: async () => ({ count: 99 })
  });
  limited.setSalesStop(true);
  for (const body of [{ action: 'status' }, beginBody]) {
    const res = await limited.intentEntry(intentReq(body), prodContext());
    assert.equal(res.status, 403);
    assert.deepEqual(await res.json(), { outcome: 'SALES_DISABLED' });
  }
  limited.setSalesStop(false);
  assert.equal((await limited.intentEntry(intentReq({ action: 'status' }), prodContext())).status, 429);
});
