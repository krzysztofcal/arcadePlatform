import { createHmac } from 'node:crypto';
import postgres from 'postgres';
import {
  BUILD_DEPLOY_CONTEXT, BUILD_DEPLOY_ID, BUILD_IMMUTABLE_ORIGIN, BUILD_SOURCE_SHA
} from '../_generated/deploy-context.mjs';
import { playSupportBinding, playSupportUuid } from './play-support-capability.mjs';
import { createPlaySupportCheckout } from './play-support-checkout.mjs';
import {
  createPlaySupportProductionRuntime, createProductionRecoveryHeartbeat, createProductionSalesStop,
  hasPlaySupportProductionConfig, matchesPlaySupportProduction,
  PLAY_SUPPORT_PRODUCTION_ORIGIN, PLAY_SUPPORT_PRODUCTION_SUPABASE_URL, playSupportProduction
} from './play-support-production-runtime.mjs';
import { createStageRecoveryHeartbeat } from './play-support-stage-heartbeat.mjs';
import { createPlaySupportStageRuntime, matchesPlaySupportStage, playSupportStage } from './play-support-stage-runtime.mjs';
import { createPlaySupportVerification } from './play-support-verify.mjs';
// supabase-admin reads SUPABASE_DB_URL at load time; keep it lazy as on main.
const klog = (event, data) => import('./supabase-admin.mjs').then(m => m.klog(event, data)).catch(() => {});

const stageUrl = 'https://krydukthwdvccggbyjfw.supabase.co';
const checkoutKeys = new Set(['action', 'sku', 'attemptId', 'attemptProof']);
const build = {
  context: BUILD_DEPLOY_CONTEXT, deployId: BUILD_DEPLOY_ID, origin: BUILD_IMMUTABLE_ORIGIN, sha: BUILD_SOURCE_SHA
};

async function verifyRemoteJwt(token) {
  const { verifySupabaseJwtRemote } = await import('./supabase-admin.mjs');
  // Supabase Auth verifies the session; billing SQL checks account lifecycle.
  return verifySupabaseJwtRemote(token, { signal: AbortSignal.timeout(5000), redirect: 'error' });
}

function createProductionAccountLimiter({ scope, limit, now = Date.now, increment } = {}) {
  let incr = increment;
  let ns;
  return async accountKey => {
    if (typeof accountKey !== 'string' || !accountKey) return false;
    try {
      if (!incr) {
        const upstash = await import('./store-upstash.mjs');
        incr = upstash.atomicRateLimitIncr;
      }
      if (!ns) {
        const { resolveXpNamespace } = await import('./xp-ledger.mjs');
        ns = resolveXpNamespace();
      }
      const key = `${ns}:play-support:${scope}:ratelimit:${accountKey}:${Math.floor(now() / 60_000)}`;
      const { count } = await incr(key, 60);
      return count <= limit;
    } catch (error) {
      klog('play_support_rate_limit_failed', {
        environment: 'production', scope, message: error?.message || 'error'
      });
      throw error;
    }
  };
}

async function readIntent(request) {
  if (!request.body || Number(request.headers.get('content-length')) > 1024) return null;
  const chunks = [];
  let size = 0;
  for await (const chunk of request.body) {
    size += chunk.length;
    if (size > 1024) return null;
    chunks.push(chunk);
  }
  const input = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
  const keys = Object.keys(input);
  if (input.action === 'restore' || input.action === 'status') return keys.length === 1 ? input : null;
  if (input.action !== 'begin' || keys.length !== checkoutKeys.size ||
      !keys.every(key => checkoutKeys.has(key))) return null;
  return input;
}

export function createPlaySupportClientEntry(path, route, {
  target = build, env = process.env, connect = postgres, verifyJwt = verifyRemoteJwt,
  createRuntime, getRedis, allowSubmission, increment, verifyLimit = 10, intentLimit = 20, restoreLimit = 10, now = Date.now,
  playSalesEnabled
} = {}) {
  let checkout;
  let verification;
  let runtime;
  let canCheckout;
  let recoveryHealthy;
  const isPlaySalesOn = async () => {
    try {
      if (playSalesEnabled) return await playSalesEnabled() === true;
      const { featureSwitches } = await import('./feature-switches.mjs');
      return await featureSwitches.isEnabled('play_sales') === true;
    } catch {
      return false;
    }
  };
  const stageHeartbeat = target.context === 'deploy-preview' ? createStageRecoveryHeartbeat(target, env, { getRedis }) : null;
  const prodHeartbeat = target.context === 'production' ? createProductionRecoveryHeartbeat(target, env, { getRedis, now }) : null;
  const prodSalesAllowed = target.context === 'production' ? createProductionSalesStop(env, { getRedis }) : null;
  const intentLimiter = target.context === 'production'
    ? createProductionAccountLimiter({ scope: 'intent', limit: intentLimit, now, increment })
    : null;
  const restoreLimiter = target.context === 'production'
    ? createProductionAccountLimiter({ scope: 'restore', limit: restoreLimit, now, increment })
    : null;
  const verifyLimiter = target.context === 'production'
    ? createProductionAccountLimiter({ scope: 'verify', limit: verifyLimit, now, increment })
    : null;
  const testAccounts = new Set((env.PLAY_SUPPORT_STAGE_TEST_USER_IDS ?? '').split(',').map(value => value.trim())
    .filter(value => playSupportUuid.test(value)));

  return async (request, context) => {
    const headers = { 'Cache-Control': 'no-store' };
    const reply = status => new Response(null, { status, headers });
    const isStage = matchesPlaySupportStage(request, context, target, env, path);
    const isProduction = !isStage && matchesPlaySupportProduction(request, context, target, env, path);
    const expectedOrigin = isStage ? target.origin : PLAY_SUPPORT_PRODUCTION_ORIGIN;
    const origin = request.headers.get('origin');
    if ((!isStage && !isProduction) || (origin !== null && origin !== expectedOrigin) || new URL(request.url).search) {
      return reply(404);
    }
    if (request.method !== 'POST') return reply(405);
    if (isProduction && !hasPlaySupportProductionConfig(env)) return reply(503);

    try {
      let actor;
      let input;
      if (route === 'intent') {
        const supabaseUrl = env.SUPABASE_URL || env.SUPABASE_URL_V2 || '';
        const expectedSupabaseUrl = isStage ? stageUrl : PLAY_SUPPORT_PRODUCTION_SUPABASE_URL;
        if (supabaseUrl.replace(/\/$/, '') !== expectedSupabaseUrl) return reply(503);
        const auth = request.headers.get('authorization');
        if (!auth?.startsWith('Bearer ') || auth.length > 4096) return reply(401);
        const session = await verifyJwt(auth.slice(7));
        if (session?.reason === 'remote_verify_failed' || session?.reason === 'remote_verify_unconfigured') return reply(503);
        const user = session?.user?.claims;
        if (!session?.valid || typeof session.userId !== 'string' || !playSupportUuid.test(session.userId) ||
            user?.aud !== 'authenticated' || user.role !== 'authenticated' || user.is_anonymous === true) return reply(401);
        actor = session.userId;
        try { input = await readIntent(request); } catch { return reply(400); }
        if (!input) return reply(400);
        if (input.action === 'restore') {
          if (isProduction && await restoreLimiter(actor) !== true) {
            return reply(429);
          }
        } else {
          if (isStage && (env.PLAY_SUPPORT_STAGE_SALES_ENABLED !== '1' || !testAccounts.has(actor) || !await isPlaySalesOn())) {
            return input.action === 'status'
              ? Response.json({ outcome: 'SALES_DISABLED' }, { status: 403, headers })
              : reply(403);
          }
          // The emergency stop is read once, before the limiter, so a stopped sale always answers SALES_DISABLED.
          if (isProduction && (env.PLAY_SUPPORT_PRODUCTION_SALES_ENABLED !== '1' || await prodSalesAllowed() !== true || !await isPlaySalesOn())) {
            return Response.json({ outcome: 'SALES_DISABLED' }, { status: 403, headers });
          }
          if (isProduction && await intentLimiter(actor) !== true) {
            return reply(429);
          }
        }
      }
      if (!verification) {
        const secret = env.PLAY_SUPPORT_CAPABILITY_SIGNING_KEY ?? '';
        if (!/^[A-Za-z0-9+/]{43}=$/.test(secret)) return reply(503);
        const domain = isStage ? 'arcade-play-support-stage' : 'arcade-play-support-production';
        const signingKey = createHmac('sha256', Buffer.from(secret, 'base64'))
          .update(domain + ':' + target.deployId + ':' + target.sha).digest();
        const targetIdentity = isStage ? playSupportStage : playSupportProduction;
        runtime = {
          ...targetIdentity,
          ...(createRuntime
            ? createRuntime(env, connect)
            : (isStage ? createPlaySupportStageRuntime(env, connect) : createPlaySupportProductionRuntime(env, connect)))
        };
        recoveryHealthy = isStage ? stageHeartbeat.healthy : prodHeartbeat.healthy;
        canCheckout = isStage
          ? async () => env.PLAY_SUPPORT_STAGE_SALES_ENABLED === '1' && await isPlaySalesOn() && await runtime.store.stageCheckoutSafe()
          : async () => env.PLAY_SUPPORT_PRODUCTION_SALES_ENABLED === '1' && await isPlaySalesOn() && await runtime.store.stageCheckoutSafe();
        const verifyGuard = allowSubmission ?? (isStage
          ? async () => true
          : (_req, binding) => playSupportBinding.test(binding ?? '') && verifyLimiter(binding));
        const getActiveBinding = userId => runtime.beginSupportSql(async tx => {
          const [row] = await tx.unsafe('select arcade_play_api.play_support_restore_binding($1::uuid) as binding', [userId]);
          return row?.binding ?? null;
        });
        checkout = createPlaySupportCheckout({
          beginSupportSql: runtime.beginSupportSql, canCheckout, recoveryHealthy, signingKey,
          environment: runtime.environment, packageName: runtime.packageName, now
        });
        verification = createPlaySupportVerification({
          ...runtime, signingKey, recoveryHealthy, getActiveBinding, allowSubmission: verifyGuard, now
        });
      }
      if (route === 'verify') return await verification.submit(request);
      if (input.action === 'restore') {
        const permit = await verification.issueRestore(actor);
        return permit ? Response.json({ permit }, { headers }) : reply(403);
      }
      if (input.action === 'status') {
        const available = await canCheckout() === true && await recoveryHealthy() === true;
        if (available) return Response.json({ checkout: 'AVAILABLE' }, { headers });
        return Response.json({ outcome: 'SALES_DISABLED' }, { status: 403, headers });
      }
      if (isProduction && (await canCheckout() !== true || await recoveryHealthy() !== true)) {
        return Response.json({ outcome: 'SALES_DISABLED' }, { status: 403, headers });
      }
      const result = await checkout(actor, input);
      return Response.json(result, { headers, status: result.outcome === 'DENIED' ? 409 : 200 });
    } catch {
      return reply(503);
    }
  };
}

export const createStagePlayClientEntry = createPlaySupportClientEntry;
