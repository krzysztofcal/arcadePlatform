import { playSupportStageConnection } from './play-support-db.mjs';
import { PLAY_SUPPORT_STAGE_CA } from './play-support-stage-ca.mjs';
import { createPlaySupportPublisher } from './play-support-publisher.mjs';
import { createPlaySupportTokenCodec } from './play-support-token.mjs';
import { createPlaySupportWorkStore } from './play-support-work-store.mjs';

const SITE_ID = 'f7e19a84-28f7-41f7-978a-f3b4552a404d';
export const playSupportStage = Object.freeze({ environment: 'stage', packageName: 'pl.kcswh.arcadepoker.stage' });

export function matchesPlaySupportStage(request, context, build, env, path) {
  const target = new URL(request.url);
  return build.context === 'deploy-preview' && context?.deploy?.context === 'deploy-preview' &&
    context?.site?.id === SITE_ID && typeof build.deployId === 'string' && Boolean(build.deployId) &&
    context.deploy.id === build.deployId && /^[a-f0-9]{40}$/.test(build.sha ?? '') &&
    env.PLAY_SUPPORT_STAGE_SOURCE_SHA === build.sha && target.protocol === 'https:' &&
    target.origin === build.origin && target.pathname === path;
}

export function createPlaySupportStageRuntime(env, connect) {
  const connection = playSupportStageConnection(env.PLAY_SUPPORT_DB_URL, PLAY_SUPPORT_STAGE_CA);
  const credentials = JSON.parse(env.PLAY_SUPPORT_PUBLISHER_CREDENTIALS);
  const keyring = JSON.parse(env.PLAY_SUPPORT_TOKEN_KEYRING);
  const codec = createPlaySupportTokenCodec({
    activeVersion: keyring.activeVersion,
    keys: new Map(Object.entries(keyring.keys).map(([version, key]) => [Number(version), Buffer.from(key, 'base64')]))
  });
  const publisher = createPlaySupportPublisher({ ...playSupportStage, credentials });
  let sql;
  const beginSupportSql = fn => {
    sql ??= connect(connection);
    return sql.begin(fn);
  };
  const store = createPlaySupportWorkStore(beginSupportSql);
  return { ...playSupportStage, beginSupportSql, codec, publisher, store };
}
