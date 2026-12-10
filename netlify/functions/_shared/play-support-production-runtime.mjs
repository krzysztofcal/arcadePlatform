import { playSupportProductionConnection } from './play-support-db.mjs';
import { createPlaySupportRuntime, PLAY_SUPPORT_SITE_ID } from './play-support-stage-runtime.mjs';

export const PLAY_SUPPORT_PRODUCTION_ORIGIN = 'https://play.kcswh.pl';
export const PLAY_SUPPORT_PRODUCTION_SUPABASE_URL = 'https://otbqfijerkieoxwpxjnm.supabase.co';
export const playSupportProduction = Object.freeze({ environment: 'production', packageName: 'pl.kcswh.arcadepoker' });
const PRODUCTION_HEARTBEAT_TTL_MS = 11 * 60_000;
const PRODUCTION_HEARTBEAT_KEY = 'kcswh:prod:play-support:recovery';
const REQUIRED_PRODUCTION_CONFIG = [
  'PLAY_SUPPORT_DB_URL',
  'PLAY_SUPPORT_DB_CA',
  'PLAY_SUPPORT_PUBLISHER_CREDENTIALS',
  'PLAY_SUPPORT_TOKEN_KEYRING',
  'PLAY_SUPPORT_CAPABILITY_SIGNING_KEY',
  'PLAY_SUPPORT_PUSH_SUBSCRIPTION',
  'PLAY_SUPPORT_PUSH_SERVICE_ACCOUNT'
];

export function hasPlaySupportProductionConfig(env) {
  return REQUIRED_PRODUCTION_CONFIG.every(key => typeof env?.[key] === 'string' && env[key].trim().length > 0);
}

async function productionRedis(env) {
  if (env.XP_TEST_MODE === '1' || env.XP_REDIS_VERSION !== '3' ||
      env.XP_REDIS_ENV !== 'prod' || env.XP_KEY_NS !== 'kcswh:prod:xp:v3') return null;
  const { store, isMemoryStore, xpStoreUnavailable } = await import('./store-upstash.mjs');
  return isMemoryStore || xpStoreUnavailable ? null : store;
}

export function createProductionRecoveryHeartbeat(build, env, { now = Date.now, getRedis = productionRedis } = {}) {
  const key = validBuildIdentity(build) && (env?.CONTEXT === undefined || env.CONTEXT === 'production')
    ? PRODUCTION_HEARTBEAT_KEY : null;
  const ttlSeconds = Math.floor(PRODUCTION_HEARTBEAT_TTL_MS / 1000);

  return {
    async refresh() {
      try {
        if (!key) return false;
        const redis = await getRedis(env);
        if (!redis) return false;
        const deadline = now() + PRODUCTION_HEARTBEAT_TTL_MS;
        return await redis.setex(key, ttlSeconds, String(deadline), { signal: AbortSignal.timeout(2000) }) === 'OK';
      } catch {
        return false;
      }
    },

    async healthy() {
      try {
        if (!key) return false;
        const redis = await getRedis(env);
        const recorded = Number(await redis?.get(key, { signal: AbortSignal.timeout(2000) }));
        const time = now();
        return Number.isSafeInteger(recorded) && recorded > time &&
          recorded <= time + PRODUCTION_HEARTBEAT_TTL_MS;
      } catch {
        return false;
      }
    }
  };
}

function validBuildIdentity(build) {
  return build?.context === 'production' && typeof build.deployId === 'string' && Boolean(build.deployId) &&
    /^[a-f0-9]{40}$/.test(build.sha ?? '');
}

export function matchesPlaySupportProduction(request, context, build, env, path) {
  const target = new URL(request.url);
  return validBuildIdentity(build) && context?.deploy?.context === 'production' &&
    context?.site?.id === PLAY_SUPPORT_SITE_ID && context.deploy.id === build.deployId &&
    context?.deploy?.published !== false && target.protocol === 'https:' &&
    target.origin === PLAY_SUPPORT_PRODUCTION_ORIGIN && target.pathname === path &&
    (env?.CONTEXT === undefined || env.CONTEXT === 'production');
}

export function matchesPlaySupportProductionSchedule(context, build, env) {
  return validBuildIdentity(build) &&
    (context?.site?.id === undefined || context.site.id === PLAY_SUPPORT_SITE_ID) &&
    (context?.deploy?.context === undefined || context.deploy.context === 'production') &&
    (context?.deploy?.id === undefined || context.deploy.id === build.deployId) &&
    context?.deploy?.published !== false &&
    (env?.CONTEXT === undefined || env.CONTEXT === 'production');
}

export function createPlaySupportProductionRuntime(env, connect) {
  const connection = playSupportProductionConnection(env.PLAY_SUPPORT_DB_URL, env.PLAY_SUPPORT_DB_CA);
  return createPlaySupportRuntime(playSupportProduction, connection, env, connect);
}
