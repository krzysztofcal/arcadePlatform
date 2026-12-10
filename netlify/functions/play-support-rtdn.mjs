import postgres from 'postgres';
import {
  BUILD_DEPLOY_CONTEXT, BUILD_DEPLOY_ID, BUILD_IMMUTABLE_ORIGIN, BUILD_SOURCE_SHA
} from './_generated/deploy-context.mjs';
import { createPlaySupportPushVerifier } from './_shared/play-support-rtdn-auth.mjs';
import { createPlaySupportRtdnRuntime } from './_shared/play-support-rtdn-runtime.mjs';

import {
  createPlaySupportProductionRuntime, hasPlaySupportProductionConfig,
  matchesPlaySupportProduction, PLAY_SUPPORT_PRODUCTION_ORIGIN
} from './_shared/play-support-production-runtime.mjs';
import { createStageRecoveryHeartbeat } from './_shared/play-support-stage-heartbeat.mjs';
import { createPlaySupportStageRuntime, matchesPlaySupportStage } from './_shared/play-support-stage-runtime.mjs';

const PATH = '/.netlify/functions/play-support-rtdn';

export function createPlaySupportRtdnEntry(build, env, connect = postgres, { fetchImpl } = {}) {
  let handler;
  const heartbeat = build.context === 'deploy-preview' ? createStageRecoveryHeartbeat(build, env) : null;
  return async (request, context) => {
    const isStage = matchesPlaySupportStage(request, context, build, env, PATH);
    const isProduction = !isStage && matchesPlaySupportProduction(request, context, build, env, PATH);
    if (!isStage && !isProduction) {
      return new Response(null, { status: 404 });
    }
    if (request.method !== 'POST') return new Response(null, { status: 405 });
    if (isProduction && !hasPlaySupportProductionConfig(env)) {
      return new Response(null, { status: 503 });
    }
    try {
      if (!handler) {
        const runtime = isStage
          ? createPlaySupportStageRuntime(env, connect)
          : createPlaySupportProductionRuntime(env, connect, { fetchImpl });
        const audience = (isStage ? build.origin : PLAY_SUPPORT_PRODUCTION_ORIGIN) + PATH;
        const verifyAuthorization = createPlaySupportPushVerifier({
          audience, serviceAccountEmail: env.PLAY_SUPPORT_PUSH_SERVICE_ACCOUNT, fetchImpl
        });
        handler = createPlaySupportRtdnRuntime({
          ...runtime,
          subscription: env.PLAY_SUPPORT_PUSH_SUBSCRIPTION,
          verifyAuthorization,
          recoveryHealthy: isStage ? heartbeat.healthy : async () => false
        });
      }
      return await handler(request);
    } catch {
      return new Response(null, { status: 503 });
    }
  };
}

export const createStageRtdnEntry = createPlaySupportRtdnEntry;

export default createPlaySupportRtdnEntry({
  context: BUILD_DEPLOY_CONTEXT, deployId: BUILD_DEPLOY_ID, origin: BUILD_IMMUTABLE_ORIGIN, sha: BUILD_SOURCE_SHA
}, process.env);
