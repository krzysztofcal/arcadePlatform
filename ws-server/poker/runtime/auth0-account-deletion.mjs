// The former test tenant now belongs exclusively to Production. Historical
// Stage identities can have the same issuer AND subject as real players.
const PROJECT = 'otbqfijerkieoxwpxjnm';
const PRODUCTION = 'https://' + PROJECT + '.supabase.co';
const STAGE = 'https://krydukthwdvccggbyjfw.supabase.co';
const DOMAIN = 'dev-v3trcqzgd3b2xceh.eu.auth0.com';
const ISSUER = 'https://' + DOMAIN + '/';
const PROVIDER = 'custom:auth0-facebook';

function validSubject(subject) {
  return typeof subject === 'string' && /^facebook\|[1-9][0-9]{0,24}$/.test(subject);
}

export function deletionProject(env) {
  const url = (env.SUPABASE_URL || env.SUPABASE_URL_V2 || '').replace(/\/$/, '');
  if (![PRODUCTION, STAGE].includes(url) || (env.SUPABASE_URL_V2 && env.SUPABASE_URL_V2.replace(/\/$/, '') !== url)) {
    throw new Error('deletion_project_mismatch');
  }
  return url;
}

// The WS SQL client uses SUPABASE_DB_URL. Check it independently of the
// Admin API URL before any request to the Production-only tenant.
function productionDatabase(value) {
  try {
    const db = new URL(value);
    if (!['postgres:', 'postgresql:'].includes(db.protocol)) return false;
    if (db.hostname === 'db.' + PROJECT + '.supabase.co') return true;
    const [role, project, ...extra] = decodeURIComponent(db.username).split('.');
    return /^[a-zA-Z0-9_]+$/.test(role) && project === PROJECT && extra.length === 0
      && /^[a-z0-9-]+\.pooler\.supabase\.com$/.test(db.hostname);
  } catch {
    return false;
  }
}

// Called inside the guarded auth-phase transaction. Cross-check Supabase
// Admin's exact UUID against the still-linked SQL identity. Never trust a
// browser, email, user_metadata or a bare Facebook identifier.
export async function deletionSubject(tx, project, userId, user) {
  if (project === STAGE) return null;
  // Admin may omit an empty identity list. SQL must also confirm absence.
  const identities = user?.identities ?? [];
  if (project !== PRODUCTION || user?.id !== userId || !Array.isArray(identities)) {
    throw new Error('deletion_identity_unconfirmed');
  }
  const rows = await tx.unsafe(`select i.provider, i.provider_id, i.identity_data->>'iss' as issuer,
      i.identity_data->>'sub' as subject
    from auth.users u left join auth.identities i on i.user_id=u.id and i.provider=$2
    where u.id=$1 limit 2;`, [userId, PROVIDER]);
  const linked = identities.filter(i => i.provider === PROVIDER);
  if (rows.length !== 1) throw new Error('deletion_identity_ambiguous');
  const row = rows[0];
  if (row.provider === null && linked.length === 0) return null;
  if (linked.length !== 1 || linked[0].user_id !== userId || linked[0].id !== row.provider_id
    || row.provider !== PROVIDER || row.issuer !== ISSUER || row.subject !== row.provider_id
    || !validSubject(row.subject)) {
    throw new Error('deletion_identity_mismatch');
  }
  return row.subject;
}

// One token and one exact DELETE per attempt. No token, subject or provider
// response is persisted. An uncertain result leaves the SQL identity intact.
export async function removeAuth0Profile({env, subject, reauthorize, fetchImpl = globalThis.fetch}) {
  const client = env.AUTH0_DELETION_CLIENT_ID;
  const secret = env.AUTH0_DELETION_CLIENT_SECRET;
  if (deletionProject(env) !== PRODUCTION || !productionDatabase(env.SUPABASE_DB_URL)
    || env.AUTH_FACEBOOK_AUTH0_ISSUER !== ISSUER
    || env.AUTH_FACEBOOK_AUTH0_STAGE_RETIRED !== DOMAIN || !validSubject(subject)
    || !/^[a-zA-Z0-9_-]{32}$/.test(client || '') || typeof secret !== 'string' || !secret.trim()) {
    throw new Error('auth0_deletion_unconfigured');
  }
  const response = await fetchImpl(ISSUER + 'oauth/token', {
    method: 'POST', redirect: 'error', signal: AbortSignal.timeout(8000),
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify({client_id:client, client_secret:secret, grant_type:'client_credentials',
      audience:ISSUER + 'api/v2/', scope:'delete:users'})
  });
  const token = response.status === 200 ? await response.json() : null;
  if (token?.token_type !== 'Bearer' || typeof token.access_token !== 'string' || !token.access_token
    || (token.scope !== undefined && token.scope !== 'delete:users')) {
    throw new Error('auth0_deletion_token_unavailable');
  }
  await reauthorize();
  const result = await fetchImpl(ISSUER + 'api/v2/users/' + encodeURIComponent(subject), {
    method: 'DELETE', redirect: 'error', signal: AbortSignal.timeout(8000),
    headers: {Authorization:'Bearer ' + token.access_token}
  });
  // Auth0 also returns 204 on repeat deletion. An arbitrary 404 is not proof.
  if (result.status !== 204) throw new Error('auth0_deletion_unconfirmed');
}
