import { createHmac, timingSafeEqual } from 'node:crypto';
import postgres from 'postgres';
import {
  BUILD_DEPLOY_CONTEXT, BUILD_DEPLOY_ID, BUILD_IMMUTABLE_ORIGIN, BUILD_SOURCE_SHA
} from './_generated/deploy-context.mjs';
import { createPlaySupportStageRuntime, matchesPlaySupportStage } from './_shared/play-support-stage-runtime.mjs';
import { createStageRecoveryHeartbeat, stageRunnerDeadline } from './_shared/play-support-stage-heartbeat.mjs';
import { reconcilePlaySupportVoids } from './_shared/play-support-void-reconcile.mjs';
import { runPlaySupportWork } from './_shared/play-support-work.mjs';

const path = '/.netlify/functions/play-support-reconcile';
const tokenPattern = /^[a-f0-9]{64}$/;
const healthyStates = new Set(['NO_WORK', 'COMPLETE', 'PENDING']);
const states = new Set([...healthyStates, 'RETRY', 'STALE', 'SUPPORT_REQUIRED', 'REAL_STAGE_PURCHASE']);

export function createStageReconcileEntry(build, env, {
  connect = postgres, runWork = runPlaySupportWork, scanVoids = reconcilePlaySupportVoids, now = Date.now, getRedis
} = {}) {
  let runtime;
  const heartbeat = createStageRecoveryHeartbeat(build, env, { now, getRedis });
  return async (request, context) => {
    const reply = status => new Response(null, { status, headers: { 'Cache-Control': 'no-store' } });
    const token = env.PLAY_SUPPORT_STAGE_RUNNER_TOKEN;
    const expiresAt = stageRunnerDeadline(env, now());
    if (!matchesPlaySupportStage(request, context, build, env, path) ||
        !expiresAt) return reply(404);
    if (request.method !== 'POST') return reply(405);
    if (request.body || new URL(request.url).search) return reply(400);
    const auth = request.headers.get('authorization') ?? '';
    const scopedToken = createHmac('sha256', Buffer.from(token, 'hex'))
      .update(build.deployId + ':' + build.sha).digest();
    if (!auth.startsWith('Bearer ') || !tokenPattern.test(auth.slice(7)) ||
        !timingSafeEqual(scopedToken, Buffer.from(auth.slice(7), 'hex'))) return reply(401);

    try {
      runtime ??= createPlaySupportStageRuntime(env, connect);
      const input = { ...runtime, signal: AbortSignal.timeout(10000) };
      const { state } = await runWork(input);
      if (!states.has(state)) return reply(503);
      const voidState = await scanVoids(input).catch(() => 'VOID_RETRY');
      // A Redis outage must not stop the supervisor from draining purchases.
      if (healthyStates.has(state) && !['VOID_HISTORY_GAP', 'VOID_RETRY'].includes(voidState)) await heartbeat.refresh(expiresAt);
      // An incident recorded by native verification may be waiting on backoff.
      const checkoutPaused = !await runtime.store.stageCheckoutSafe();
      return Response.json({ state, checkoutPaused, voidState }, { headers: { 'Cache-Control': 'no-store' } });
    } catch {
      return reply(503);
    }
  };
}

export default createStageReconcileEntry({
  context: BUILD_DEPLOY_CONTEXT, deployId: BUILD_DEPLOY_ID, origin: BUILD_IMMUTABLE_ORIGIN, sha: BUILD_SOURCE_SHA
}, process.env);
