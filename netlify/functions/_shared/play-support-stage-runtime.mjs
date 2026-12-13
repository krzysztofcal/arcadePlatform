import { playSupportStageConnection } from './play-support-db.mjs';
import { PLAY_SUPPORT_STAGE_CA } from './play-support-stage-ca.mjs';
import { createPlaySupportPublisher } from './play-support-publisher.mjs';
import { createPlaySupportTokenCodec } from './play-support-token.mjs';
import { createPlaySupportWorkStore } from './play-support-work-store.mjs';

export const PLAY_SUPPORT_SITE_ID = 'f7e19a84-28f7-41f7-978a-f3b4552a404d';
export const playSupportStage = Object.freeze({ environment: 'stage', packageName: 'pl.kcswh.arcadepoker.stage' });

export function isCanonicalBase64Key32(value) {
  if (typeof value !== 'string' || !/^[A-Za-z0-9+/]{43}=$/.test(value)) return false;
  const decoded = Buffer.from(value, 'base64');
  return decoded.length === 32 && decoded.toString('base64') === value;
}

export function parseStrictKeyring(raw) {
  const keyring = JSON.parse(raw);
  if (!keyring || typeof keyring !== 'object' || Array.isArray(keyring) ||
      !Number.isSafeInteger(keyring.activeVersion) || keyring.activeVersion < 1 ||
      !keyring.keys || typeof keyring.keys !== 'object' || Array.isArray(keyring.keys)) {
    throw new Error('play_support_keyring_config');
  }
  const keys = new Map();
  for (const [version, key] of Object.entries(keyring.keys)) {
    if (!/^[1-9]\d*$/.test(version) || !isCanonicalBase64Key32(key)) {
      throw new Error('play_support_keyring_config');
    }
    keys.set(Number(version), Buffer.from(key, 'base64'));
  }
  return createPlaySupportTokenCodec({ activeVersion: keyring.activeVersion, keys });
}

function parseStageKeyring(raw) {
  const keyring = JSON.parse(raw);
  return createPlaySupportTokenCodec({
    activeVersion: keyring.activeVersion,
    keys: new Map(Object.entries(keyring.keys).map(([version, key]) => [Number(version), Buffer.from(key, 'base64')]))
  });
}

export function createPlaySupportRuntime(target, connection, env, connect, { strictKeyring = false, fetchImpl } = {}) {
  const credentials = JSON.parse(env.PLAY_SUPPORT_PUBLISHER_CREDENTIALS);
  const codec = strictKeyring
    ? parseStrictKeyring(env.PLAY_SUPPORT_TOKEN_KEYRING)
    : parseStageKeyring(env.PLAY_SUPPORT_TOKEN_KEYRING);
  const publisher = createPlaySupportPublisher({ ...target, credentials, fetchImpl });
  let sql;
  const beginSupportSql = fn => {
    sql ??= connect(connection);
    return sql.begin(fn);
  };
  const store = createPlaySupportWorkStore(beginSupportSql);
  return { ...target, beginSupportSql, codec, publisher, store };
}

export function matchesPlaySupportStage(request, context, build, env, path) {
  const target = new URL(request.url);
  return build.context === 'deploy-preview' && context?.deploy?.context === 'deploy-preview' &&
    context?.site?.id === PLAY_SUPPORT_SITE_ID && typeof build.deployId === 'string' && Boolean(build.deployId) &&
    context.deploy.id === build.deployId && /^[a-f0-9]{40}$/.test(build.sha ?? '') &&
    env.PLAY_SUPPORT_STAGE_SOURCE_SHA === build.sha && target.protocol === 'https:' &&
    target.origin === build.origin && target.pathname === path;
}

export function createPlaySupportStageRuntime(env, connect) {
  const connection = playSupportStageConnection(env.PLAY_SUPPORT_DB_URL, PLAY_SUPPORT_STAGE_CA);
  return createPlaySupportRuntime(playSupportStage, connection, env, connect);
}
