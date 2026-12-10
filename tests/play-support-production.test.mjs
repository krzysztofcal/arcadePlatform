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
  createPlaySupportProductionRuntime, createProductionRecoveryHeartbeat,
  hasPlaySupportProductionConfig, matchesPlaySupportProduction,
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
    PLAY_SUPPORT_DB_URL: 'postgresql://play_support_writer.otbqfijerkieoxwpxjnm:secret@aws-1-eu-west-3.pooler.supabase.com:6543/postgres',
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
    ...overrides
  };
}

function makeClientFixture({ env = prodEnv(), verifyLimit, now = Date.now, heartbeatHealthy = true, checkoutSafe = true, purchaseState = 'PURCHASED' } = {}) {
  let active = true;
  let purchased = false;
  let safe = checkoutSafe;
  let healthy = heartbeatHealthy;
  let redisThrows = false;
  let queuedClaim = null;
  const calls = [];
  const codec = createPlaySupportTokenCodec({
    activeVersion: 2,
    keys: new Map([[1, Buffer.alloc(32, 1)], [2, Buffer.alloc(32, 2)]])
  });
  const deps = {
    target: prodBuild,
    env,
    verifyLimit,
    now,
    getRedis: async () => ({
      get: async key => {
        assert.equal(key, 'kcswh:prod:play-support:recovery');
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

  assert.equal(matchesPlaySupportProduction(req(), prodContext(), prodBuild, prodEnv(), path), true);
  assert.equal(matchesPlaySupportProduction(req(), prodContext({ deploy: { context: 'deploy-preview', id: prodBuild.deployId } }), prodBuild, prodEnv(), path), false);
  assert.equal(matchesPlaySupportProduction(req(), prodContext({ deploy: { context: 'branch-deploy', id: prodBuild.deployId } }), prodBuild, prodEnv(), path), false);
  assert.equal(matchesPlaySupportProduction(req(), prodContext({ deploy: { context: 'production', id: 'other' } }), prodBuild, prodEnv(), path), false);
  assert.equal(matchesPlaySupportProduction(req(), prodContext({ deploy: { context: 'production', id: prodBuild.deployId, published: false } }), prodBuild, prodEnv(), path), false);
  assert.equal(matchesPlaySupportProduction(req(), prodContext({ site: { id: 'wrong-site' } }), prodBuild, prodEnv(), path), false);
  assert.equal(matchesPlaySupportProduction(req(), prodContext(), { ...prodBuild, context: 'deploy-preview' }, prodEnv(), path), false);
  assert.equal(matchesPlaySupportProduction(req(), prodContext(), { ...prodBuild, sha: 'bad' }, prodEnv(), path), false);
  assert.equal(matchesPlaySupportProduction(req(), prodContext(), prodBuild, prodEnv({ CONTEXT: 'deploy-preview' }), path), false);
  assert.equal(matchesPlaySupportProduction(req(prodBuild.origin + path), prodContext(), prodBuild, prodEnv(), path), false);
  assert.equal(matchesPlaySupportProduction(req('https://deploy-preview-1--playkcswh.netlify.app' + path), prodContext(), prodBuild, prodEnv(), path), false);
  assert.equal(matchesPlaySupportProduction(req('http://play.kcswh.pl' + path), prodContext(), prodBuild, prodEnv(), path), false);
  assert.equal(matchesPlaySupportProduction(req(PROD_ORIGIN + '/.netlify/functions/other'), prodContext(), prodBuild, prodEnv(), path), false);

  // Checked-in default entry points fail closed with 404 even with production context.
  assert.equal((await intent(req(), prodContext())).status, 404);
  assert.equal((await verify(req(PROD_ORIGIN + '/.netlify/functions/play-support-verify'), prodContext())).status, 404);
  assert.equal((await rtdn(req(PROD_ORIGIN + '/.netlify/functions/play-support-rtdn'), prodContext())).status, 404);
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

  const missingSigning = makeClientFixture({ env: prodEnv({ PLAY_SUPPORT_CAPABILITY_SIGNING_KEY: '', PLAY_SUPPORT_PRODUCTION_SALES_ENABLED: '1' }) });
  assert.equal((await missingSigning.intentEntry(req(beginBody), prodContext())).status, 503);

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

  // Missing/failed recovery heartbeat refuses checkout (409 DENIED) and rejects PENDING verify (503).
  f.setHealthy(false);
  const unhealthyBegin = await f.intentEntry(intentReq(beginBody), prodContext());
  assert.equal(unhealthyBegin.status, 409);
  assert.deepEqual(await unhealthyBegin.json(), { outcome: 'DENIED' });
  f.setHealthy(true);
  f.setRedisThrows(true);
  assert.equal((await f.intentEntry(intentReq(beginBody), prodContext())).status, 409);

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

  // Checked-in default and non-production contexts return 404 without touching config.
  assert.equal((await recovery(new Request('https://localhost'), prodContext())).status, 404);

  let touchedEnv = false;
  const guardedEnv = new Proxy({}, {
    get() { touchedEnv = true; throw new Error('must_not_read_config'); }
  });
  for (const [b, c, e] of [
    [{ ...prodBuild, context: 'deploy-preview' }, prodContext({ deploy: { context: 'deploy-preview', id: prodBuild.deployId } }), guardedEnv],
    [prodBuild, prodContext({ deploy: { context: 'branch-deploy', id: prodBuild.deployId } }), guardedEnv],
    [prodBuild, prodContext({ site: { id: 'wrong-site' } }), guardedEnv],
    [prodBuild, prodContext({ deploy: { context: 'production', id: 'wrong-deploy' } }), guardedEnv],
    [prodBuild, prodContext({ deploy: { context: 'production', id: prodBuild.deployId, published: false } }), guardedEnv]
  ]) {
    const noOp = createProductionRecoveryEntry(b, e);
    assert.equal((await noOp(new Request('https://localhost'), c)).status, 404);
    assert.equal(touchedEnv, false);
  }

  // HTTP reconcile stays Stage-only (404 in Production).
  assert.equal((await reconcile(new Request(PROD_ORIGIN + '/.netlify/functions/play-support-reconcile', { method: 'POST' }), prodContext())).status, 404);
  assert.equal((await createStageReconcileEntry(prodBuild, prodEnv())(
    new Request(PROD_ORIGIN + '/.netlify/functions/play-support-reconcile', { method: 'POST' }), prodContext()
  )).status, 404);

  // Unconfigured Production env returns quiet 204 no-op with one klog line and zero runtime/connect/publisher/Redis calls.
  for (const missingKey of [
    'PLAY_SUPPORT_DB_URL', 'PLAY_SUPPORT_DB_CA', 'PLAY_SUPPORT_PUBLISHER_CREDENTIALS',
    'PLAY_SUPPORT_TOKEN_KEYRING', 'PLAY_SUPPORT_CAPABILITY_SIGNING_KEY',
    'PLAY_SUPPORT_PUSH_SUBSCRIPTION', 'PLAY_SUPPORT_PUSH_SERVICE_ACCOUNT'
  ]) {
    const partial = prodEnv({ [missingKey]: '  ' });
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
    const res = await unconfigured(new Request('https://localhost'), prodContext());
    assert.equal(res.status, 204);
    assert.equal(sideEffects, 0);
    assert.deepEqual(unconfLogs, [['play_support_recovery_unconfigured', { environment: 'production' }]]);
  }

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
  const okRes = await handler(new Request('https://localhost', { method: 'POST', body: '{"next_run":"2026-12-10T12:05:00Z"}' }), prodContext());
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
    getRedis: async () => ({ setex: async () => { unhealthyWrites++; return 'OK'; } }),
    connect: () => ({ begin: fn => fn({ unsafe: async () => [] }) }),
    runWork: async () => ({ state: 'RETRY' }),
    scanVoids: async () => 'VOID_NOT_DUE'
  });
  const unhealthyRes = await (await unhealthyWork(new Request('https://localhost'), prodContext())).json();
  assert.equal(unhealthyRes.heartbeatRefreshed, false);
  assert.equal(unhealthyWrites, 0);

  const unhealthyVoid = createProductionRecoveryEntry(prodBuild, prodEnv(), {
    now: () => 1_700_000_000_000,
    log: () => {},
    getRedis: async () => ({ setex: async () => { unhealthyWrites++; return 'OK'; } }),
    connect: () => ({ begin: fn => fn({ unsafe: async () => [] }) }),
    runWork: async () => ({ state: 'NO_WORK' }),
    scanVoids: async () => 'VOID_HISTORY_GAP'
  });
  const voidGapRes = await (await unhealthyVoid(new Request('https://localhost'), prodContext())).json();
  assert.equal(voidGapRes.heartbeatRefreshed, false);
  assert.equal(unhealthyWrites, 0);

  // Production heartbeat helper validates bounds and fails closed without XP v3 prod Redis.
  let hbClock = 1_700_000_000_000;
  let stored = null;
  const hb = createProductionRecoveryHeartbeat(prodBuild, prodEnv(), {
    now: () => hbClock,
    getRedis: async () => ({
      setex: async (_k, _ttl, val) => { stored = val; return 'OK'; },
      get: async () => stored
    })
  });
  assert.equal(await hb.healthy(), false);
  assert.equal(await hb.refresh(), true);
  assert.equal(await hb.healthy(), true);
  hbClock += 660_000;
  assert.equal(await hb.healthy(), false);
  assert.equal(await createProductionRecoveryHeartbeat(prodBuild, prodEnv({ XP_TEST_MODE: '1' })).healthy(), false);

  // Soft budget (20s) stops starting new candidates and defers void scan; maxCandidates (10) bounds loops.
  let budgetClock = 1_700_000_000_000;
  let budgetWork = 0;
  let budgetVoids = 0;
  const budgeted = createProductionRecoveryEntry(prodBuild, prodEnv(), {
    now: () => budgetClock,
    log: () => {},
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
  const budgetRes = await budgeted(new Request('https://localhost'), prodContext());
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
    connect: () => ({ begin: fn => fn({ unsafe: async () => [] }) }),
    runWork: async () => { capWork++; return { state: 'COMPLETE' }; },
    scanVoids: async () => 'VOID_NOT_DUE'
  });
  const capSummary = await (await capped(new Request('https://localhost'), prodContext())).json();
  assert.equal(capWork, 10);
  assert.equal(capSummary.processed, 10);

  // Hard budget (25s) produces an already-aborted signal if reached.
  let hardClock = 1_700_000_000_000;
  let hardAborted = null;
  const hardBudgeted = createProductionRecoveryEntry(prodBuild, prodEnv(), {
    now: () => hardClock,
    log: () => {},
    connect: () => ({ begin: fn => fn({ unsafe: async () => [] }) }),
    softBudgetMs: 30_000,
    hardBudgetMs: 25_000,
    runWork: async ({ signal }) => {
      hardAborted = signal.aborted;
      hardClock += 26_000;
      return { state: 'NO_WORK' };
    },
    scanVoids: async ({ signal }) => {
      assert.equal(signal.aborted, true);
      return 'VOID_RETRY';
    }
  });
  const hardSummary = await (await hardBudgeted(new Request('https://localhost'), prodContext())).json();
  assert.equal(hardAborted, false);
  assert.equal(hardSummary.voidState, 'VOID_RETRY');

  // Invalid non-empty Production config fails closed with 503 and sanitized log.
  const failedLogs = [];
  const broken = createProductionRecoveryEntry(prodBuild, prodEnv({ PLAY_SUPPORT_DB_CA: 'invalid' }), {
    log: (kind, data) => failedLogs.push([kind, data])
  });
  assert.equal((await broken(new Request('https://localhost'), prodContext())).status, 503);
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
    PLAY_SUPPORT_DB_URL: 'postgresql://play_support_writer:secret@db.krydukthwdvccggbyjfw.supabase.co:5432/postgres',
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

  // 2. Production client entry wires per-account binding guard reusing store-upstash atomicRateLimitIncr.
  const f = makeClientFixture({ verifyLimit: 2, now: () => 1_700_000_120_000 });
  const p1 = (await (await f.intentEntry(new Request(PROD_ORIGIN + '/.netlify/functions/play-support-intent', {
    method: 'POST', headers: { Authorization: 'Bearer jwt-1' }, body: JSON.stringify({ action: 'restore' })
  }), prodContext())).json()).permit;
  const p2 = (await (await f.intentEntry(new Request(PROD_ORIGIN + '/.netlify/functions/play-support-intent', {
    method: 'POST', headers: { Authorization: 'Bearer jwt-2' }, body: JSON.stringify({ action: 'restore' })
  }), prodContext())).json()).permit;
  const sendVerify = (permit, token = 'tok') => f.verifyEntry(new Request(PROD_ORIGIN + '/.netlify/functions/play-support-verify', {
    method: 'POST', headers: { Authorization: 'Bearer ' + permit }, body: JSON.stringify({ token })
  }), prodContext());

  assert.equal((await sendVerify(p1)).status, 202);
  assert.equal((await sendVerify(p1)).status, 202);
  const beforeBlocked = f.calls.length;
  // Third replay for same account binding is rejected (403) with zero Publisher calls and zero DB writes.
  assert.equal((await sendVerify(p1)).status, 403);
  assert.equal(f.calls.length, beforeBlocked);

  // Separate account binding still has its own quota.
  assert.equal((await sendVerify(p2)).status, 202);

  // Store failure in per-account guard fails closed (503) without Publisher or DB calls.
  const failing = createPlaySupportClientEntry('/.netlify/functions/play-support-verify', 'verify', {
    target: prodBuild,
    env: prodEnv(),
    increment: async () => { throw new Error('redis_down'); },
    createRuntime: () => ({
      beginSupportSql: async () => { throw new Error('unexpected_sql'); },
      codec: { encrypt: () => {}, decrypt: () => {} },
      publisher: { readPurchase: async () => { throw new Error('unexpected_publisher'); } },
      store: {}
    })
  });
  const failingMint = makeClientFixture();
  const pFail = (await (await failingMint.intentEntry(new Request(PROD_ORIGIN + '/.netlify/functions/play-support-intent', {
    method: 'POST', headers: { Authorization: 'Bearer jwt-1' }, body: JSON.stringify({ action: 'restore' })
  }), prodContext())).json()).permit;
  assert.equal((await failing(new Request(PROD_ORIGIN + '/.netlify/functions/play-support-verify', {
    method: 'POST', headers: { Authorization: 'Bearer ' + pFail }, body: JSON.stringify({ token: 'tok' })
  }), prodContext())).status, 503);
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
  assert.deepEqual(f.calls.filter(([name]) => name !== 'stageCheckoutSafe'), []);

  // Stage status uses Stage begin rules (sales flag + allowlist + stageCheckoutSafe + heartbeat) and keeps 403 body empty.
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
  const stageReq = (bearer = 'jwt-1') => new Request(stageBuild.origin + '/.netlify/functions/play-support-intent', {
    method: 'POST', headers: { Authorization: 'Bearer ' + bearer }, body: JSON.stringify({ action: 'status' })
  });

  const sOff = await stageIntent(stageReq(), stageCtx);
  assert.equal(sOff.status, 403);
  assert.equal(await sOff.text(), '');

  stageEnv.PLAY_SUPPORT_STAGE_SALES_ENABLED = '1';
  const sNotAllowlisted = await stageIntent(stageReq('jwt-2'), stageCtx);
  assert.equal(sNotAllowlisted.status, 403);
  assert.equal(await sNotAllowlisted.text(), '');

  const sNoHeartbeat = await stageIntent(stageReq(), stageCtx);
  assert.equal(sNoHeartbeat.status, 403);
  assert.equal(await sNoHeartbeat.text(), '');

  stageHealthy = true;
  stageSafe = false;
  const sPaused = await stageIntent(stageReq(), stageCtx);
  assert.equal(sPaused.status, 403);
  assert.equal(await sPaused.text(), '');

  stageSafe = true;
  const sOk = await stageIntent(stageReq(), stageCtx);
  assert.equal(sOk.status, 200);
  assert.equal(sOk.headers.get('cache-control'), 'no-store');
  assert.deepEqual(await sOk.json(), { checkout: 'AVAILABLE' });
  assert.deepEqual(stageCalls.filter(c => c !== 'stageCheckoutSafe'), []);
});
