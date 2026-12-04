import { createHmac } from 'node:crypto';
import postgres from 'postgres';
import {
  BUILD_DEPLOY_CONTEXT, BUILD_DEPLOY_ID, BUILD_IMMUTABLE_ORIGIN, BUILD_SOURCE_SHA
} from '../_generated/deploy-context.mjs';
import { playSupportUuid } from './play-support-capability.mjs';
import { createPlaySupportCheckout } from './play-support-checkout.mjs';
import { createStageRecoveryHeartbeat } from './play-support-stage-heartbeat.mjs';
import { createPlaySupportStageRuntime, matchesPlaySupportStage } from './play-support-stage-runtime.mjs';
import { createPlaySupportVerification } from './play-support-verify.mjs';

const stageUrl = 'https://krydukthwdvccggbyjfw.supabase.co';
const checkoutKeys = new Set(['action', 'sku', 'intentId', 'attemptId', 'attemptProof']);
const build = {
  context: BUILD_DEPLOY_CONTEXT, deployId: BUILD_DEPLOY_ID, origin: BUILD_IMMUTABLE_ORIGIN, sha: BUILD_SOURCE_SHA
};

async function verifyStageJwt(token) {
  const { verifySupabaseJwtRemote } = await import('./supabase-admin.mjs');
  // Stage Auth verifies the session; billing SQL checks account lifecycle.
  return verifySupabaseJwtRemote(token, { signal: AbortSignal.timeout(5000), redirect: 'error' });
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
  if (input.action === 'restore') return keys.length === 1 ? input : null;
  if (!keys.every(key => checkoutKeys.has(key)) ||
      !['begin', 'prepare', 'authorize', 'recover', 'cancel'].includes(input.action)) return null;
  // An attempt proof binds identity, but does not prove BillingClient was not invoked.
  // The public route may only cancel an untouched slot.
  if (input.action === 'cancel' && (keys.includes('attemptId') || keys.includes('attemptProof'))) return null;
  return input;
}

export function createStagePlayClientEntry(path, route, {
  target = build, env = process.env, connect = postgres, verifyJwt = verifyStageJwt,
  createRuntime = createPlaySupportStageRuntime, getRedis
} = {}) {
  let checkout;
  let verification;
  const heartbeat = createStageRecoveryHeartbeat(target, env, { getRedis });
  const testAccounts = new Set((env.PLAY_SUPPORT_STAGE_TEST_USER_IDS ?? '').split(',').map(value => value.trim())
    .filter(value => playSupportUuid.test(value)));

  return async (request, context) => {
    const headers = { 'Cache-Control': 'no-store' };
    const reply = status => new Response(null, { status, headers });
    const origin = request.headers.get('origin');
    if (!matchesPlaySupportStage(request, context, target, env, path) ||
        (origin !== null && origin !== target.origin) || new URL(request.url).search) return reply(404);
    if (request.method !== 'POST') return reply(405);

    try {
      let actor;
      let input;
      if (route === 'intent') {
        const supabaseUrl = env.SUPABASE_URL || env.SUPABASE_URL_V2 || '';
        if (supabaseUrl.replace(/\/$/, '') !== stageUrl) return reply(503);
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
        if (!['restore', 'cancel'].includes(input.action) &&
            (env.PLAY_SUPPORT_STAGE_SALES_ENABLED !== '1' || !testAccounts.has(actor))) return reply(403);
      }
      if (!verification) {
        const secret = env.PLAY_SUPPORT_CAPABILITY_SIGNING_KEY ?? '';
        if (!/^[A-Za-z0-9+/]{43}=$/.test(secret)) return reply(503);
        const signingKey = createHmac('sha256', Buffer.from(secret, 'base64'))
          .update('arcade-play-support-stage:' + target.deployId + ':' + target.sha).digest();
        const runtime = createRuntime(env, connect);
        const recoveryHealthy = heartbeat.healthy;
        const getActiveBinding = userId => runtime.beginSupportSql(async tx => {
          const [row] = await tx.unsafe('select arcade_play_api.play_support_restore_binding($1::uuid) as binding', [userId]);
          return row?.binding ?? null;
        });
        checkout = createPlaySupportCheckout({
          beginSupportSql: runtime.beginSupportSql, canCheckout: async (_, action) => action === 'cancel' || await runtime.store.stageCheckoutSafe(), recoveryHealthy, signingKey
        });
        verification = createPlaySupportVerification({
          ...runtime, signingKey, recoveryHealthy, getActiveBinding, allowSubmission: async () => true
        });
      }
      if (route === 'verify') return await verification.submit(request);
      if (input.action === 'restore') {
        const permit = await verification.issueRestore(actor);
        return permit ? Response.json({ permit }, { headers }) : reply(403);
      }
      const result = await checkout(actor, input);
      return Response.json(result, { headers, status: result.outcome === 'DENIED' ? 409 : 200 });
    } catch {
      return reply(503);
    }
  };
}
