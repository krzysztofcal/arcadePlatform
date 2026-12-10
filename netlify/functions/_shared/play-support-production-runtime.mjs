import { playSupportProductionConnection } from './play-support-db.mjs';
import { createPlaySupportRuntime, PLAY_SUPPORT_SITE_ID } from './play-support-stage-runtime.mjs';

export const PLAY_SUPPORT_PRODUCTION_ORIGIN = 'https://play.kcswh.pl';
export const PLAY_SUPPORT_PRODUCTION_SUPABASE_URL = 'https://otbqfijerkieoxwpxjnm.supabase.co';
export const playSupportProduction = Object.freeze({ environment: 'production', packageName: 'pl.kcswh.arcadepoker' });

export function playSupportLog(kind, data) {
  const payload = data && typeof data === 'object' ? ` ${JSON.stringify(data)}` : '';
  process.stdout.write(`[klog] ${kind}${payload}\n`);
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
