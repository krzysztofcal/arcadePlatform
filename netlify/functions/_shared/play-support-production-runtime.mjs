import { playSupportProductionConnection } from './play-support-db.mjs';
import { createPlaySupportPublisher } from './play-support-publisher.mjs';
import {
  createPlaySupportRuntime, isCanonicalBase64Key32, parseStrictKeyring, PLAY_SUPPORT_SITE_ID
} from './play-support-stage-runtime.mjs';

export const PLAY_SUPPORT_PRODUCTION_ORIGIN = 'https://play.kcswh.pl';
export const PLAY_SUPPORT_PRODUCTION_SUPABASE_URL = 'https://otbqfijerkieoxwpxjnm.supabase.co';
export const playSupportProduction = Object.freeze({ environment: 'production', packageName: 'pl.kcswh.arcadepoker' });
const PRODUCTION_HEARTBEAT_TTL_MS = 11 * 60_000;
const PRODUCTION_HEARTBEAT_KEY = 'kcswh:prod:play-support:recovery';
const PRODUCTION_INTERVAL_SECONDS = 240;
const PRODUCTION_INTERVAL_KEY = 'kcswh:prod:play-support:recovery:lock';
const PUSH_SUBSCRIPTION_PATTERN = /^projects\/[a-z0-9-]+\/subscriptions\/[a-zA-Z0-9_.~-]+$/;
const PUSH_SERVICE_ACCOUNT_PATTERN = /^[^\s@]+@[^\s@]+\.gserviceaccount\.com$/;
const REQUIRED_PRODUCTION_CONFIG = [
  'PLAY_SUPPORT_DB_URL',
  'PLAY_SUPPORT_DB_CA',
  'PLAY_SUPPORT_PUBLISHER_CREDENTIALS',
  'PLAY_SUPPORT_TOKEN_KEYRING',
  'PLAY_SUPPORT_CAPABILITY_SIGNING_KEY',
  'PLAY_SUPPORT_PUSH_SUBSCRIPTION',
  'PLAY_SUPPORT_PUSH_SERVICE_ACCOUNT',
  'UPSTASH_REDIS_REST_URL',
  'UPSTASH_REDIS_REST_TOKEN'
];

export function hasPlaySupportProductionConfig(env) {
  const supabaseUrl = (env?.SUPABASE_URL || env?.SUPABASE_URL_V2 || '').trim();
  if (!REQUIRED_PRODUCTION_CONFIG.every(key => typeof env?.[key] === 'string' && env[key].trim().length > 0) ||
      supabaseUrl.replace(/\/$/, '') !== PLAY_SUPPORT_PRODUCTION_SUPABASE_URL ||
      env?.XP_TEST_MODE === '1' || env?.XP_REDIS_VERSION !== '3' ||
      env?.XP_REDIS_ENV !== 'prod' || env?.XP_KEY_NS !== 'kcswh:prod:xp:v3') {
    return false;
  }
  try {
    playSupportProductionConnection(env.PLAY_SUPPORT_DB_URL, env.PLAY_SUPPORT_DB_CA);
    parseStrictKeyring(env.PLAY_SUPPORT_TOKEN_KEYRING);
    createPlaySupportPublisher({
      ...playSupportProduction,
      credentials: JSON.parse(env.PLAY_SUPPORT_PUBLISHER_CREDENTIALS),
      fetchImpl: () => {}
    });
    const redisUrl = new URL(env.UPSTASH_REDIS_REST_URL);
    return isCanonicalBase64Key32(env.PLAY_SUPPORT_CAPABILITY_SIGNING_KEY) &&
      PUSH_SUBSCRIPTION_PATTERN.test(env.PLAY_SUPPORT_PUSH_SUBSCRIPTION) &&
      PUSH_SERVICE_ACCOUNT_PATTERN.test(env.PLAY_SUPPORT_PUSH_SERVICE_ACCOUNT) &&
      redisUrl.protocol === 'https:' && Boolean(redisUrl.hostname) &&
      !/\s/.test(env.UPSTASH_REDIS_REST_TOKEN);
  } catch {
    return false;
  }
}

async function productionRedis(env) {
  if (env.XP_TEST_MODE === '1' || env.XP_REDIS_VERSION !== '3' ||
      env.XP_REDIS_ENV !== 'prod' || env.XP_KEY_NS !== 'kcswh:prod:xp:v3') return null;
  const { store, isMemoryStore, xpStoreUnavailable } = await import('./store-upstash.mjs');
  return isMemoryStore || xpStoreUnavailable ? null : store;
}

function withAbort(promise, signal) {
  if (!signal) return promise;
  if (signal.aborted) return Promise.reject(signal.reason ?? new Error('aborted'));
  let onAbort;
  return Promise.race([
    promise,
    new Promise((_, reject) => {
      onAbort = () => reject(signal.reason ?? new Error('aborted'));
      signal.addEventListener('abort', onAbort, { once: true });
    })
  ]).finally(() => {
    if (onAbort) signal.removeEventListener('abort', onAbort);
  });
}

export function createProductionRecoveryHeartbeat(build, env, { now = Date.now, getRedis = productionRedis } = {}) {
  const key = validBuildIdentity(build) && (env?.CONTEXT === undefined || env.CONTEXT === 'production')
    ? PRODUCTION_HEARTBEAT_KEY : null;
  const ttlSeconds = Math.floor(PRODUCTION_HEARTBEAT_TTL_MS / 1000);

  return {
    async acquireRunLock(signal) {
      try {
        if (!key || signal?.aborted) return 'unavailable';
        const redis = await withAbort(getRedis(env), signal);
        if (!redis || typeof redis.setNxEx !== 'function') return 'unavailable';
        const result = await withAbort(
          redis.setNxEx(PRODUCTION_INTERVAL_KEY, PRODUCTION_INTERVAL_SECONDS, String(now()), { signal }),
          signal
        );
        return result === 'OK' ? 'acquired' : 'throttled';
      } catch {
        return 'unavailable';
      }
    },

    async refresh(signal = AbortSignal.timeout(2000)) {
      try {
        if (!key || signal?.aborted) return false;
        const redis = await withAbort(getRedis(env), signal);
        if (!redis) return false;
        const deadline = now() + PRODUCTION_HEARTBEAT_TTL_MS;
        return await withAbort(redis.setex(key, ttlSeconds, String(deadline), { signal }), signal) === 'OK';
      } catch {
        return false;
      }
    },

    async healthy(signal = AbortSignal.timeout(2000)) {
      try {
        if (!key || signal?.aborted) return false;
        const redis = await withAbort(getRedis(env), signal);
        const recorded = Number(await withAbort(redis?.get(key, { signal }), signal));
        const time = now();
        return Number.isSafeInteger(recorded) && recorded > time &&
          recorded <= time + PRODUCTION_HEARTBEAT_TTL_MS;
      } catch {
        return false;
      }
    }
  };
}

// Emergency sales stop (OWNER): while this key exists, Production checkout is refused at once, without a deploy.
// Only checkout reads it; verify, restore, RTDN and recovery keep processing existing purchases.
export const PLAY_SUPPORT_PRODUCTION_SALES_STOP_KEY = 'kcswh:prod:play-support:sales-stop';

export function createProductionSalesStop(env, { getRedis = productionRedis } = {}) {
  return async function salesAllowed(signal = AbortSignal.timeout(2000)) {
    try {
      const redis = await withAbort(getRedis(env), signal);
      if (!redis || typeof redis.get !== 'function') return false;
      const value = await withAbort(redis.get(PLAY_SUPPORT_PRODUCTION_SALES_STOP_KEY, { signal }), signal);
      return value === null || value === undefined;
    } catch {
      return false;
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
    (context?.site === undefined || context.site?.id === PLAY_SUPPORT_SITE_ID) &&
    (context?.deploy === undefined || (
      context.deploy?.context === 'production' &&
      context.deploy?.id === build.deployId &&
      context.deploy?.published !== false
    )) &&
    (env?.CONTEXT === undefined || env.CONTEXT === 'production');
}

export function createPlaySupportProductionRuntime(env, connect, options) {
  const connection = playSupportProductionConnection(env.PLAY_SUPPORT_DB_URL, env.PLAY_SUPPORT_DB_CA);
  return createPlaySupportRuntime(playSupportProduction, connection, env, connect, { ...options, strictKeyring: true });
}
