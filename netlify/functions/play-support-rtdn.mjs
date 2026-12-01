import postgres from 'postgres';
import {
  BUILD_DEPLOY_CONTEXT, BUILD_DEPLOY_ID, BUILD_IMMUTABLE_ORIGIN, BUILD_SOURCE_SHA
} from './_generated/deploy-context.mjs';
import { createPlaySupportPushVerifier } from './_shared/play-support-rtdn-auth.mjs';
import { createPlaySupportRtdnRuntime } from './_shared/play-support-rtdn-runtime.mjs';

import { createStageRecoveryHeartbeat } from './_shared/play-support-stage-heartbeat.mjs';
import { createPlaySupportStageRuntime, matchesPlaySupportStage } from './_shared/play-support-stage-runtime.mjs';

const PATH = '/.netlify/functions/play-support-rtdn';

export function createStageRtdnEntry(build, env, connect = postgres) {
  let handler;
  const heartbeat = createStageRecoveryHeartbeat(build, env);
  return async (request, context) => {
    if (!matchesPlaySupportStage(request, context, build, env, PATH)) {
      return new Response(null, { status: 404 });
    }
    if (request.method !== 'POST') return new Response(null, { status: 405 });
    try {
      if (!handler) {
        const runtime = createPlaySupportStageRuntime(env, connect);
        const verifyAuthorization = createPlaySupportPushVerifier({
          audience: build.origin + PATH, serviceAccountEmail: env.PLAY_SUPPORT_PUSH_SERVICE_ACCOUNT
        });
        handler = createPlaySupportRtdnRuntime({
          ...runtime, subscription: env.PLAY_SUPPORT_PUSH_SUBSCRIPTION, verifyAuthorization, recoveryHealthy: heartbeat.healthy
        });
      }
      return await handler(request);
    } catch {
      return new Response(null, { status: 503 });
    }
  };
}

export default createStageRtdnEntry({
  context: BUILD_DEPLOY_CONTEXT, deployId: BUILD_DEPLOY_ID, origin: BUILD_IMMUTABLE_ORIGIN, sha: BUILD_SOURCE_SHA
}, process.env);
