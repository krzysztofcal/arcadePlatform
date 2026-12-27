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
module.exports = { productionFacebookIssuer };
