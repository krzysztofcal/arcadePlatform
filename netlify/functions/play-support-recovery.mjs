import postgres from 'postgres';
import {
  BUILD_DEPLOY_CONTEXT, BUILD_DEPLOY_ID, BUILD_DEPLOY_ORIGIN, BUILD_SOURCE_SHA
} from './_generated/deploy-context.mjs';
import {
  createPlaySupportProductionRuntime, createProductionRecoveryHeartbeat,
  hasPlaySupportProductionConfig, matchesPlaySupportProductionSchedule
} from './_shared/play-support-production-runtime.mjs';
import { klog } from './_shared/supabase-admin.mjs';
import { reconcilePlaySupportVoids } from './_shared/play-support-void-reconcile.mjs';
import { runPlaySupportWork } from './_shared/play-support-work.mjs';

const MAX_CANDIDATES = 10;
const SOFT_BUDGET_MS = 20_000;
const HARD_BUDGET_MS = 25_000;
const STEP_TIMEOUT_MS = 10_000;
const HEALTHY_STATES = new Set(['NO_WORK', 'COMPLETE', 'PENDING']);
const VALID_STATES = new Set([...HEALTHY_STATES, 'RETRY', 'STALE', 'SUPPORT_REQUIRED']);

export const config = {
  schedule: '*/5 * * * *'
};

export function createProductionRecoveryEntry(build, env, {
  connect = postgres,
  createRuntime = createPlaySupportProductionRuntime,
  runWork = runPlaySupportWork,
  scanVoids = reconcilePlaySupportVoids,
  getRedis,
  now = Date.now,
  log = klog,
  maxCandidates = MAX_CANDIDATES,
  softBudgetMs = SOFT_BUDGET_MS,
  hardBudgetMs = HARD_BUDGET_MS
} = {}) {
  let runtime;
  let heartbeat;
  return async (_request, context) => {
    const headers = { 'Cache-Control': 'no-store' };
    const reply = status => new Response(null, { status, headers });
    if (!matchesPlaySupportProductionSchedule(context, build, env)) {
      return reply(404);
    }
    if (!hasPlaySupportProductionConfig(env)) {
      log('play_support_recovery_unconfigured', { environment: 'production' });
      return reply(204);
    }

    const startedAt = now();
    const stepSignal = () => {
      const remaining = hardBudgetMs - (now() - startedAt);
      return remaining <= 0
        ? AbortSignal.abort(new Error('play_support_recovery_budget'))
        : AbortSignal.timeout(Math.min(STEP_TIMEOUT_MS, remaining));
    };

    try {
      runtime ??= createRuntime(env, connect);
      heartbeat ??= createProductionRecoveryHeartbeat(build, env, { now, getRedis });
      const counts = {};
      let processed = 0;
      let lastState = 'NO_WORK';
      let stoppedByBudget = false;

      for (let i = 0; i < maxCandidates; i++) {
        if (now() - startedAt >= softBudgetMs) {
          stoppedByBudget = true;
          break;
        }
        const { state } = await runWork({ ...runtime, signal: stepSignal() });
        if (!VALID_STATES.has(state)) {
          log('play_support_recovery_failed', { environment: 'production', code: 'invalid_work_state' });
          return reply(503);
        }
        lastState = state;
        if (state === 'NO_WORK') break;
        processed++;
        counts[state] = (counts[state] ?? 0) + 1;
      }

      let voidState = 'VOID_DEFERRED';
      if (now() - startedAt < softBudgetMs) {
        voidState = await scanVoids({ ...runtime, signal: stepSignal(), now }).catch(() => 'VOID_RETRY');
      } else {
        stoppedByBudget = true;
      }

      const workHealthy = HEALTHY_STATES.has(lastState) && !counts.RETRY && !counts.STALE && !counts.SUPPORT_REQUIRED;
      const voidHealthy = !['VOID_HISTORY_GAP', 'VOID_RETRY'].includes(voidState);
      const heartbeatRefreshed = workHealthy && voidHealthy ? await heartbeat.refresh() : false;

      const summary = {
        environment: 'production',
        processed,
        counts,
        lastState,
        voidState,
        heartbeatRefreshed,
        stoppedByBudget,
        elapsedMs: Math.max(0, now() - startedAt)
      };
      log('play_support_recovery_ok', summary);
      return Response.json(summary, { headers });
    } catch (error) {
      log('play_support_recovery_failed', {
        environment: 'production',
        code: typeof error?.message === 'string' && /^play_support_[a-z0-9_]+$/.test(error.message)
          ? error.message : 'recovery_failed'
      });
      return reply(503);
    }
  };
}

export default createProductionRecoveryEntry({
  context: BUILD_DEPLOY_CONTEXT, deployId: BUILD_DEPLOY_ID, origin: BUILD_DEPLOY_ORIGIN, sha: BUILD_SOURCE_SHA
}, process.env);
