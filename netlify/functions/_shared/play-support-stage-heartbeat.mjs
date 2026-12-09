const ttlMs = 30_000;
const maxRunnerWindowMs = 90 * 60_000;
const redisTimeout = () => ({ signal: AbortSignal.timeout(2000) });

export function stageRunnerDeadline(env, time) {
  const expiry = Number(env.PLAY_SUPPORT_STAGE_RUNNER_EXPIRES_AT_MS);
  return /^[a-f0-9]{64}$/.test(env.PLAY_SUPPORT_STAGE_RUNNER_TOKEN ?? '') &&
    Number.isSafeInteger(expiry) && expiry > time && expiry - time <= maxRunnerWindowMs ? expiry : 0;
}

async function stageRedis(env) {
  if (env.XP_TEST_MODE === '1' || env.XP_REDIS_VERSION !== '3' ||
      env.XP_REDIS_ENV !== 'stage' || env.XP_KEY_NS !== 'kcswh:stage:xp:v3') return null;
  const { store, isMemoryStore, xpStoreUnavailable } = await import('./store-upstash.mjs');
  return isMemoryStore || xpStoreUnavailable ? null : store;
}

export function createStageRecoveryHeartbeat(build, env, { now = Date.now, getRedis = stageRedis } = {}) {
  const key = build.context === 'deploy-preview' && /^[a-f0-9]{24}$/.test(build.deployId ?? '') &&
    /^[a-f0-9]{40}$/.test(build.sha ?? '') && env.PLAY_SUPPORT_STAGE_SOURCE_SHA === build.sha
    ? `kcswh:stage:play-support:recovery:${build.deployId}:${build.sha}` : null;

  return {
    async refresh(authorizedUntil) {
      try {
        if (!key || stageRunnerDeadline(env, now()) !== authorizedUntil) return false;
        const redis = await getRedis(env);
        const time = now();
        const deadline = Math.min(time + ttlMs, authorizedUntil);
        const ttl = Math.floor((deadline - time) / 1000);
        if (!redis || ttl < 1 || stageRunnerDeadline(env, time) !== authorizedUntil) return false;
        return await redis.setex(key, ttl, String(deadline), redisTimeout()) === 'OK';
      } catch {
        return false;
      }
    },

    async healthy() {
      try {
        if (!key || !stageRunnerDeadline(env, now())) return false;
        const redis = await getRedis(env);
        const recorded = Number(await redis?.get(key, redisTimeout()));
        const time = now();
        const authorizedUntil = stageRunnerDeadline(env, time);
        return Number.isSafeInteger(recorded) && recorded > time &&
          recorded <= Math.min(time + ttlMs, authorizedUntil);
      } catch {
        return false;
      }
    }
  };
}
