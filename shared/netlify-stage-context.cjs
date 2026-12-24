// Public policy only. Adding another parent requires reviewed code and separate Netlify enrollment GO.
const STAGE_WS_URL = 'wss://ws-preview.kcswh.pl/ws';
const STAGE_PROJECT_REF = 'krydukthwdvccggbyjfw';
const STAGE_PARENT_BRANCH = 'feat/1114-profiles-phase-a';
const STAGE_PARENT_ORIGIN = 'https://feat-1114-profiles-phase-a--playkcswh.netlify.app';
function isStageNetlifyContext(context, origin, identity) {
  if (context === 'deploy-preview' && identity === 'netlify-functions') {
    return typeof origin === 'string' && /^https:\/\/deploy-preview-[1-9][0-9]*--playkcswh\.netlify\.app$/.test(origin);
  }
  return context === 'branch-deploy' && identity === 'netlify-stage-parent' && origin === STAGE_PARENT_ORIGIN;
}
function isProductionNetlifyContext(context, identity) {
  return context === 'production' && identity === 'netlify-functions';
}
// Production builds and Functions must agree on one issuer. Retirement is an
// operator acknowledgement, never a substitute for disabling the Stage provider.
function productionFacebookIssuer(env) {
  const project = 'https://otbqfijerkieoxwpxjnm.supabase.co';
  if ((env.SUPABASE_URL || env.SUPABASE_URL_V2) !== project ||
      (env.SUPABASE_URL_V2 && env.SUPABASE_URL_V2 !== project)) return null;
  const issuer = env.AUTH_FACEBOOK_AUTH0_ISSUER;
  const domain = typeof issuer === 'string' && /^https:\/\/([a-z0-9][a-z0-9-]{0,62}\.eu\.auth0\.com)\/$/.exec(issuer)?.[1];
  if (!domain) return null;
  const retired = env.AUTH_FACEBOOK_AUTH0_STAGE_RETIRED;
  if (domain === 'dev-v3trcqzgd3b2xceh.eu.auth0.com' ? retired !== domain : !!retired) return null;
  return issuer;
}
module.exports = { productionFacebookIssuer, STAGE_WS_URL, STAGE_PROJECT_REF, STAGE_PARENT_BRANCH, STAGE_PARENT_ORIGIN, isStageNetlifyContext, isProductionNetlifyContext };
