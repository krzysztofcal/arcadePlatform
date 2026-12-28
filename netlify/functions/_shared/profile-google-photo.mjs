import crypto from "node:crypto";
import deployPolicy from "../../../shared/netlify-stage-context.cjs";
import facebookAuth0 from "./facebook-auth0.cjs";
import { BUILD_DEPLOY_CONTEXT, BUILD_ARTIFACT_IDENTITY } from "../_generated/deploy-context.mjs";
import { accountDeletionEnabled, assertAccountActive, lockAccountLifecycle } from "../../../shared/account-deletion.mjs";
import { requireCurrentTerms } from "../../../shared/profile-terms.mjs";
import { CAPABILITY_MS, deleteTrackedPhoto, normalizeAvatarImage, signedPhotoUrls, writeTrackedOutput } from "./profile-avatar.mjs";
import { googlePhotoEnabled } from "./profile-photo-publication.mjs";
import { beginSql, executeSql } from "./supabase-admin.mjs";

// #1140 UGC phase D: voluntary, withdrawable Google and Facebook profile photos.
// - Consent is a separate unticked choice sent with this request; sign-in alone never imports or grants anything.
// - Proof: either a Google provider token (verified against Google's fixed userinfo endpoint) or a Google ID token
//   (verified with RS256 against Google's JWKS and GOOGLE_PHOTO_ID_TOKEN_AUDIENCES) must prove the same `sub` as
//   the account's server-side Google identity. user_metadata, e-mail or a client URL are never trusted.
// - Facebook uses a matching direct token or an issuer-bound Auth0 identity.
// - Only approved image hosts can supply the image. Store the normalized copy
//   privately. Never persist or log proof tokens, source URLs or original images.
// - A moderator avatar hold (phase C) refuses the import; without the phase C table the import fails closed.
export { googlePhotoEnabled };
export const GOOGLE_PHOTO_NOTICE_VERSION = "2026-11-17-g2";
export const GOOGLE_PHOTO_TABLE_NOTICE_VERSION = "2026-11-21-g4";
export const FACEBOOK_PHOTO_NOTICE_VERSION = "2026-12-22-f1";
const PREVIOUS_TABLE_NOTICE_VERSION = "2026-11-21-g3";
const PHOTO_SCOPE = "web-leaderboard-poker-signed-in";

export function currentNotice(env = process.env) {
  return env.POKER_TABLE_PHOTO_ENABLED === "1" ? GOOGLE_PHOTO_TABLE_NOTICE_VERSION : GOOGLE_PHOTO_NOTICE_VERSION;
}

const USERINFO_URL = "https://openidconnect.googleapis.com/v1/userinfo";
const CERTS_URL = "https://www.googleapis.com/oauth2/v3/certs";
const ID_TOKEN_ISSUERS = new Set(["accounts.google.com", "https://accounts.google.com"]);
const VALID_KID_RE = /^[a-zA-Z0-9_-]{1,128}$/;
const MAX_JWKS_BYTES = 64 * 1024;
const PHOTO_HOST_RE = /^lh[3-6]\.googleusercontent\.com$/;
const FACEBOOK_GRAPH_VERSION = "v25.0";
const FACEBOOK_ME_URL = `https://graph.facebook.com/${FACEBOOK_GRAPH_VERSION}/me?fields=id,picture.width(512).height(512){url,is_silhouette}`;
const FACEBOOK_LOOKASIDE_HOST = "platform-lookaside.fbsbx.com";
const FACEBOOK_CDN_HOST_RE = /^(?:[a-z0-9-]+\.)+fbcdn\.net$/i;
const FACEBOOK_MAX_REDIRECTS = 2;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_PHOTO_BYTES = 1024 * 1024;
const TIMEOUT_MS = 5000;
const jwksCacheByFetch = new WeakMap();

/**
 * Classifies an OAuth provider access token before sending it to any upstream endpoint.
 */
export function classifyProviderToken(token) {
  if (typeof token !== "string") return "google";
  if (token.startsWith("EAA")) return "facebook";
  if (/^gh._/.test(token)) return "github";
  return "google";
}

export function photoError(code, status = 409) {
  return Object.assign(new Error(code), { code, status });
}

function requireUser(userId) {
  if (typeof userId !== "string" || !UUID_RE.test(userId)) throw photoError("unauthorized", 401);
  return userId.toLowerCase();
}

async function assertNoModeratorHold(tx, userId) {
  const [table] = await tx.unsafe("select to_regclass('private.ugc_avatar_holds') is not null as present;", []);
  if (table?.present !== true) throw photoError("photo_import_unavailable");
  const [hold] = await tx.unsafe("select exists(select 1 from private.ugc_avatar_holds where user_id = $1) as held;", [userId]);
  if (hold?.held === true) throw photoError("photo_import_blocked");
}

// Only trust the issuer paired with this project. The Android and web clients
// share one custom OIDC provider. Never use user_metadata or a supplied URL.
function facebookIssuer({ env = process.env, buildContext = BUILD_DEPLOY_CONTEXT, artifactIdentity = BUILD_ARTIFACT_IDENTITY }) {
  if (!deployPolicy.isProductionNetlifyContext(buildContext, artifactIdentity)) return null;
  return facebookAuth0.productionFacebookIssuer(env);
}

// Count all identities for this provider, even malformed ones. The status
// query only returns a boolean. Keep the app-scoped ID inside the function.
const AUTH0_FACEBOOK_ID = `select case when count(*) = 1 then max(bound.asid) end as asid
  from (select case when i.identity_data->>'iss' = $2::text
          and i.identity_data->>'sub' = i.provider_id
          and i.provider_id ~ '^facebook[|][1-9][0-9]{0,24}$'
          then split_part(i.provider_id, '|', 2) end as asid
        from auth.identities i
        where i.user_id = $1 and i.provider = 'custom:auth0-facebook' limit 2) bound`;

async function providerSubject(tx, userId, provider, issuer) {
  if (provider === "custom:auth0-facebook") {
    const [row] = await tx.unsafe(AUTH0_FACEBOOK_ID, [userId, issuer]);
    if (!row?.asid) throw photoError("facebook_identity_required");
    return row.asid;
  }
  const rows = await tx.unsafe("select provider_id from auth.identities where user_id = $1 and provider = $2 limit 2;", [userId, provider]);
  if (rows?.length !== 1 || typeof rows[0].provider_id !== "string" || !rows[0].provider_id) {
    throw photoError(provider === "facebook" ? "facebook_identity_required" : "google_identity_required");
  }
  return rows[0].provider_id;
}

// Checks done before any network call and again, under the row locks, before the photo is attached. At most one
// copy exists and it is always on the consent record: a new import needs the earlier copy deleted first (withdraw).
async function importChecks(tx, userId, ownKey = null, provider = "google", issuer = null) {
  await assertAccountActive(tx, userId);
  await requireCurrentTerms(tx, { kind: "account", id: userId });
  await assertNoModeratorHold(tx, userId);
  const [bucket]=await tx.unsafe("select exists(select 1 from storage.buckets where id='profile-avatar-uploads' and public=false) as private;",[]);
  if (bucket?.private!==true) throw photoError('photo_import_unavailable');
  const sub = await providerSubject(tx, userId, provider, issuer);
  const [consent] = await tx.unsafe("select imported_avatar_key from private.profile_photo_consents where user_id = $1 for update;", [userId]);
  const [pending] = await tx.unsafe("select exists(select 1 from private.profile_photo_pending_deletions where user_id = $1 and avatar_key is distinct from $2) as any;", [userId, ownKey]);
  if (consent?.imported_avatar_key || pending?.any === true) throw photoError("photo_copy_exists");
  return sub;
}

// Deletes exactly the given listed copies. A copy is unlisted after a confirmed deletion unless its write is still
// uncertain: then it stays listed (and counts as not deleted) until uncertain_until has passed.
async function deletePendingCopies(userId, deps, keys) {
  if (!keys.length) return true;
  const runSql = deps.executeSql || executeSql;
  const rows = await runSql(
    `select avatar_key, coalesce(uncertain_until > now(), false) as uncertain from private.profile_photo_pending_deletions
     where user_id = $1 and avatar_key = any($2::text[]) order by avatar_key;`,
    [userId, keys],
  );
  let all = true;
  for (const { avatar_key: key, uncertain } of rows || []) {
    try {
      await deleteTrackedPhoto(userId, key, deps);
      if (uncertain) {
        all = false;
        continue;
      }
      await runSql("delete from private.profile_photo_pending_deletions where user_id = $1 and avatar_key = $2 and (uncertain_until is null or uncertain_until <= now());", [userId, key]);
    } catch {
      all = false;
    }
  }
  return all;
}

function photoUrl(value) {
  let url;
  try {
    url = new URL(String(value || ""));
  } catch {
    throw photoError("google_photo_unavailable", 404);
  }
  if (url.protocol !== "https:" || !PHOTO_HOST_RE.test(url.hostname) || url.port || url.username || url.password) {
    throw photoError("google_photo_unavailable", 404);
  }
  url.pathname = url.pathname.replace(/=s\d+(-c)?$/, "=s256-c");
  url.search = "";
  url.hash = "";
  return url.href;
}

async function verifyGoogleProof(providerToken, expectedSub, fetchImpl) {
  let response;
  try {
    response = await fetchImpl(USERINFO_URL, {
      headers: { Authorization: `Bearer ${providerToken}`, Accept: "application/json" },
      redirect: "error",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    throw photoError("google_unavailable", 503);
  }
  if (response.status === 401 || response.status === 403) throw photoError("google_proof_invalid", 403);
  if (!response.ok) throw photoError("google_unavailable", 503);
  const info = await response.json().catch(() => null);
  if (!info || typeof info.sub !== "string" || info.sub !== expectedSub) throw photoError("google_proof_invalid", 403);
  return photoUrl(info.picture);
}

function allowedIdTokenAudiences(env = process.env) {
  return String((env && env.GOOGLE_PHOTO_ID_TOKEN_AUDIENCES) || "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
}

function parseMaxAgeMs(headers) {
  const raw = headers && typeof headers.get === "function" ? String(headers.get("cache-control") || "") : "";
  if (/\b(?:no-store|no-cache)\b/i.test(raw)) return 0;
  const match = /(?:^|,)\s*max-age=(\d+)\s*(?:,|$)/i.exec(raw);
  if (!match) return 300 * 1000;
  const seconds = Number(match[1]);
  if (!Number.isFinite(seconds) || seconds <= 0) return 0;
  return Math.min(seconds, 86400) * 1000;
}

async function readJwksPayload(response) {
  if (response.body && typeof response.body[Symbol.asyncIterator] === "function") {
    const chunks = [];
    let size = 0;
    for await (const chunk of response.body) {
      size += chunk.byteLength;
      if (size > MAX_JWKS_BYTES) throw photoError("google_unavailable", 503);
      chunks.push(Buffer.from(chunk));
    }
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  }
  if (typeof response.text === "function") {
    const text = await response.text();
    if (Buffer.byteLength(text, "utf8") > MAX_JWKS_BYTES) throw photoError("google_unavailable", 503);
    return JSON.parse(text);
  }
  if (typeof response.json === "function") {
    return response.json();
  }
  throw photoError("google_unavailable", 503);
}

async function fetchGoogleJwks(fetchImpl) {
  let response;
  try {
    response = await fetchImpl(CERTS_URL, {
      headers: { Accept: "application/json" },
      redirect: "error",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    throw photoError("google_unavailable", 503);
  }
  if (!response || !response.ok) throw photoError("google_unavailable", 503);
  let data;
  try {
    data = await readJwksPayload(response);
  } catch (error) {
    if (error?.code === "google_unavailable") throw error;
    throw photoError("google_unavailable", 503);
  }
  const jwks = data && data.keys;
  if (!Array.isArray(jwks) || jwks.length > 32) throw photoError("google_unavailable", 503);
  const keys = new Map();
  for (const jwk of jwks) {
    if (
      !jwk || jwk.kty !== "RSA" ||
      (jwk.alg !== undefined && jwk.alg !== "RS256") ||
      (jwk.use !== undefined && jwk.use !== "sig") ||
      typeof jwk.kid !== "string" || !VALID_KID_RE.test(jwk.kid)
    ) {
      continue;
    }
    try {
      const key = crypto.createPublicKey({ key: jwk, format: "jwk" });
      if (key.asymmetricKeyDetails?.modulusLength < 2048 || keys.has(jwk.kid)) continue;
      keys.set(jwk.kid, key);
    } catch {
      continue;
    }
  }
  if (!keys.size) throw photoError("google_unavailable", 503);
  return { keys, ttlMs: parseMaxAgeMs(response.headers) };
}

async function getGooglePublicKey(kid, fetchImpl, nowMs) {
  let entry = jwksCacheByFetch.get(fetchImpl);
  if (!entry) {
    entry = { keys: new Map(), expiresAt: 0, refreshAfter: 0, inflight: null };
    jwksCacheByFetch.set(fetchImpl, entry);
  }
  if (nowMs < entry.expiresAt && entry.keys.has(kid)) {
    return entry.keys.get(kid);
  }
  if (!entry.inflight && (nowMs >= entry.expiresAt || nowMs >= entry.refreshAfter)) {
    entry.refreshAfter = nowMs + 30 * 1000;
    entry.inflight = fetchGoogleJwks(fetchImpl)
      .then((loaded) => {
        entry.keys = loaded.keys;
        entry.expiresAt = Date.now() + loaded.ttlMs;
      })
      .finally(() => {
        entry.inflight = null;
      });
  }
  if (entry.inflight) await entry.inflight;
  return entry.keys.get(kid) || null;
}

/**
 * Verifies a Google Sign-In ID token (RS256) against Google's JWKS and returns the normalized photo URL.
 */
export async function verifyGoogleIdToken(idToken, expectedSub, fetchImpl = fetch, env = process.env) {
  const audiences = allowedIdTokenAudiences(env);
  if (!audiences.length) throw photoError("google_proof_required", 400);
  if (typeof idToken !== "string" || idToken.length > 8192) throw photoError("google_proof_invalid", 403);
  const parts = /^([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]+)$/.exec(idToken);
  if (!parts) throw photoError("google_proof_invalid", 403);
  let header;
  let claims;
  try {
    header = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
    claims = JSON.parse(Buffer.from(parts[2], "base64url").toString("utf8"));
  } catch {
    throw photoError("google_proof_invalid", 403);
  }
  if (!header || typeof header !== "object" || Array.isArray(header) || !claims || typeof claims !== "object" || Array.isArray(claims)) {
    throw photoError("google_proof_invalid", 403);
  }
  if (header.alg !== "RS256" || typeof header.kid !== "string" || !VALID_KID_RE.test(header.kid)) {
    throw photoError("google_proof_invalid", 403);
  }
  if (typeof claims.iss !== "string" || !ID_TOKEN_ISSUERS.has(claims.iss)) {
    throw photoError("google_proof_invalid", 403);
  }
  if (typeof claims.aud !== "string" || !audiences.includes(claims.aud)) {
    throw photoError("google_proof_invalid", 403);
  }
  if (typeof claims.sub !== "string" || !claims.sub || claims.sub !== expectedSub) {
    throw photoError("google_proof_invalid", 403);
  }
  const nowMs = Date.now();
  const nowSec = Math.floor(nowMs / 1000);
  if (
    typeof claims.exp !== "number" || !Number.isFinite(claims.exp) ||
    typeof claims.iat !== "number" || !Number.isFinite(claims.iat) ||
    claims.exp <= nowSec ||
    claims.iat < nowSec - 600 ||
    claims.iat > nowSec + 60
  ) {
    throw photoError("google_proof_invalid", 403);
  }
  const key = await getGooglePublicKey(header.kid, fetchImpl, nowMs);
  if (!key) throw photoError("google_proof_invalid", 403);
  let verified = false;
  try {
    verified = crypto.verify("RSA-SHA256", Buffer.from(`${parts[1]}.${parts[2]}`), key, Buffer.from(parts[3], "base64url"));
  } catch {
    verified = false;
  }
  if (!verified) throw photoError("google_proof_invalid", 403);
  return photoUrl(claims.picture);
}

function facebookPhotoUrl(value) {
  let url;
  try {
    url = new URL(String(value || ""));
  } catch {
    throw photoError("facebook_photo_unavailable", 404);
  }
  const host = url.hostname.toLowerCase();
  const allowedHost = host === FACEBOOK_LOOKASIDE_HOST || FACEBOOK_CDN_HOST_RE.test(host);
  if (url.protocol !== "https:" || !allowedHost || url.port || url.username || url.password) {
    throw photoError("facebook_photo_unavailable", 404);
  }
  url.hash = "";
  return url.href;
}

async function verifyFacebookProof(providerToken, expectedSub, fetchImpl) {
  let response;
  try {
    response = await fetchImpl(FACEBOOK_ME_URL, {
      headers: { Authorization: `Bearer ${providerToken}`, Accept: "application/json" },
      redirect: "error",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    throw photoError("facebook_unavailable", 503);
  }
  if (response.status === 400 || response.status === 401 || response.status === 403) throw photoError("facebook_proof_invalid", 403);
  if (!response.ok) throw photoError("facebook_unavailable", 503);
  const info = await response.json().catch(() => null);
  if (!info || typeof info.id !== "string" || !info.id || info.id !== expectedSub) throw photoError("facebook_proof_invalid", 403);
  const pic = info.picture && typeof info.picture === "object" ? info.picture.data : null;
  if (!pic || typeof pic !== "object" || pic.is_silhouette === true) throw photoError("facebook_photo_unavailable", 404);
  return facebookPhotoUrl(pic.url);
}

async function fetchAuth0FacebookPhoto(asid, fetchImpl) {
  // Public app-scoped picture lookup, without a provider token. A missing
  // silhouette flag is inconclusive, so keep the current avatar in that case.
  let info;
  try {
    const response = await fetchImpl(
      `https://graph.facebook.com/v27.0/${asid}/picture?redirect=false&width=512&height=512`,
      { headers: { Accept: "application/json" }, redirect: "error", signal: AbortSignal.timeout(TIMEOUT_MS) },
    );
    const body = await readImageBody(response, "facebook_photo_unavailable", 64 * 1024);
    info = JSON.parse(body.toString("utf8"));
  } catch {
    throw photoError("facebook_photo_unavailable", 404);
  }
  if (info?.error || info?.data?.is_silhouette !== false || typeof info.data.url !== "string") {
    throw photoError("facebook_photo_unavailable", 404);
  }
  return facebookPhotoUrl(info.data.url);
}

async function readImageBody(response, errorCode, maxBytes = MAX_PHOTO_BYTES) {
  if (!response.ok || !response.body) throw photoError(errorCode, 404);
  if (Number(response.headers.get("content-length") || 0) > maxBytes) throw photoError(errorCode, 404);
  const reader = response.body.getReader();
  const chunks = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel().catch(() => {});
      throw photoError(errorCode, 404);
    }
    chunks.push(Buffer.from(value));
  }
  if (!size) throw photoError(errorCode, 404);
  return Buffer.concat(chunks);
}

async function downloadPhoto(url, fetchImpl) {
  let response;
  try {
    // No credentials of ours are ever sent to the image host.
    response = await fetchImpl(url, { redirect: "error", signal: AbortSignal.timeout(TIMEOUT_MS), headers: { Accept: "image/jpeg,image/png,image/webp" } });
  } catch {
    throw photoError("google_photo_unavailable", 404);
  }
  return readImageBody(response, "google_photo_unavailable");
}

async function downloadFacebookPhoto(initialUrl, fetchImpl) {
  let currentUrl = facebookPhotoUrl(initialUrl);
  const deadline = Date.now() + TIMEOUT_MS;
  for (let hop = 0; ; hop += 1) {
    const remaining = deadline - Date.now();
    if (remaining <= 0) throw photoError("facebook_photo_unavailable", 404);
    let response;
    try {
      // No credentials of ours are ever sent to the image host; redirects are validated hop-by-hop.
      response = await fetchImpl(currentUrl, {
        redirect: "manual",
        signal: AbortSignal.timeout(remaining),
        headers: { Accept: "image/jpeg,image/png,image/webp" },
      });
    } catch {
      throw photoError("facebook_photo_unavailable", 404);
    }
    if (response.status === 301 || response.status === 302 || response.status === 303 || response.status === 307 || response.status === 308) {
      await response.body?.cancel?.().catch(() => {});
      if (hop >= FACEBOOK_MAX_REDIRECTS) throw photoError("facebook_photo_unavailable", 404);
      const location = response.headers && typeof response.headers.get === "function" ? response.headers.get("location") : null;
      if (!location) throw photoError("facebook_photo_unavailable", 404);
      let nextHref;
      try {
        nextHref = new URL(location, currentUrl).href;
      } catch {
        throw photoError("facebook_photo_unavailable", 404);
      }
      currentUrl = facebookPhotoUrl(nextHref);
      continue;
    }
    return readImageBody(response, "facebook_photo_unavailable");
  }
}

// First answer wins across devices. A dismissed offer or an unsuccessful attempt
// suppresses future prompts, but cannot create consent or block manual import.
async function recordOfferAnswer(tx, user, provider) {
  const rows = await tx.unsafe(
    `insert into private.profile_photo_offer_answers (user_id, provider) values ($1, $2)
     on conflict (user_id, provider) do nothing returning provider`, [user, provider]);
  return rows.length === 1;
}

export async function dismissPhotoOffer(userId, provider, deps = {}) {
  const user = requireUser(userId);
  const env = deps.env || process.env;
  if (!googlePhotoEnabled(env) || !deps.signInOfferEnabled ||
      (provider === "facebook" && !deps.facebookPhotoEnabled)) throw photoError("not_found", 404);
  if (provider !== "google" && provider !== "facebook") throw photoError("invalid_request", 400);
  const runTx = deps.beginSql || beginSql;
  await runTx(async (tx) => {
    await assertAccountActive(tx, user);
    await requireCurrentTerms(tx, { kind: "account", id: user });
    const [identity] = await tx.unsafe(
      `select exists(select 1 from auth.identities where user_id = $1 and provider = $3)
              or ($3 = 'facebook' and (${AUTH0_FACEBOOK_ID}) is not null) as linked`,
      [user, facebookIssuer(deps), provider]);
    if (!identity?.linked) throw photoError("invalid_request", 400);
    await recordOfferAnswer(tx, user, provider);
  });
  return { answered: true };
}

export async function googlePhotoStatus(userId, deps = {}) {
  const user = requireUser(userId);
  const runSql = deps.executeSql || executeSql;
  const [row] = await runSql(
    `select c.decision, c.notice_version, c.granted_at, c.withdrawn_at, c.imported_avatar_key, c.consent_revision,
            p.avatar_key, p.avatar_revision, (to_jsonb(p)->>'profile_revision')::bigint as profile_revision, p.google_photo_suppressed,
            exists(select 1 from private.profile_photo_pending_deletions d where d.user_id = $1) as pending_copy,
            exists(select 1 from auth.identities i where i.user_id = $1 and i.provider = 'google') as google_linked,
            exists(select 1 from auth.identities i where i.user_id = $1 and i.provider = 'facebook') as facebook_linked,
            (${AUTH0_FACEBOOK_ID}) is not null as auth0_facebook_linked
            ${deps.signInOfferEnabled ? `, p.public_profile_blocked,
              exists(select 1 from private.profile_photo_offer_answers where user_id=$1 and provider='google') as google_answered,
              exists(select 1 from private.profile_photo_offer_answers where user_id=$1 and provider='facebook') as facebook_answered` : ""}
     from (select $1::uuid as user_id) u
     left join private.profile_photo_consents c on c.user_id = u.user_id
     left join public.user_profiles p on p.user_id = u.user_id;`,
    [user, facebookIssuer(deps)],
  );
  const iso = (value) => (value ? new Date(value).toISOString() : null);
  const env = deps.env || process.env;
  const untouched = Number(row?.avatar_revision) === 1 && !row.avatar_key && !row.decision && !row.pending_copy &&
    row.public_profile_blocked === false && row.google_photo_suppressed === false;
  const hasKnownCopy = !!row?.imported_avatar_key || row?.decision === "granted";
  const photoProvider = hasKnownCopy && row?.notice_version
    ? (row.notice_version === FACEBOOK_PHOTO_NOTICE_VERSION ? "facebook" : "google")
    : null;
  return {
    avatarRevision: row?.avatar_revision ? Number(row.avatar_revision) : null,
    // #1312: the owner profile revision after this read or write, for client-side ordering.
    profileRevision: row?.profile_revision ? Number(row.profile_revision) : null,
    noticeVersion: currentNotice(env),
    consentRevision: row?.consent_revision ?? null,
    ...(deps.signInOfferEnabled && googlePhotoEnabled(env) ? { signInOffer: {
      google: untouched && row.google_linked === true && row.google_answered === false,
      facebook: untouched && deps.facebookPhotoEnabled === true && (row.facebook_linked || row.auth0_facebook_linked) === true && row.facebook_answered === false,
    } } : {}),
    googleLinked: row?.google_linked === true,
    photoProvider,
    facebook: {
      linked: row?.facebook_linked === true,
      auth0Linked: row?.auth0_facebook_linked === true,
      importEnabled: googlePhotoEnabled(env) && deps.facebookPhotoEnabled === true,
      noticeVersion: FACEBOOK_PHOTO_NOTICE_VERSION,
    },
    consent: row?.decision ? { decision: row.decision, noticeVersion: row.notice_version, grantedAt: iso(row.granted_at), withdrawnAt: iso(row.withdrawn_at) } : null,
    photoInUse: row?.decision === "granted" && !!row.imported_avatar_key && row.imported_avatar_key === row.avatar_key && row.google_photo_suppressed === false,
    // Our copy still exists (after a withdrawal: its deletion failed and is retried by the next withdrawal).
    copyStored: !!row?.imported_avatar_key || row?.pending_copy === true,
  };
}

// Reuse consent and the V3 source manifest. The caller never supplies a key or a URL.
async function existingCopy(tx, user, deps) {
  const env = deps.env || process.env;
  if (!googlePhotoEnabled(env)) throw photoError("photo_import_unavailable");
  if (env.ACCOUNT_DELETION_AVATAR_TRACKING_ENABLED !== '1' && !accountDeletionEnabled(env)) throw photoError('avatar_tracking_unavailable',503);
  await assertAccountActive(tx, user);
  await requireCurrentTerms(tx, { kind: 'account', id: user });
  const [consent] = await tx.unsafe(`select c.decision,c.imported_avatar_key,c.consent_revision,
    p.avatar_revision,p.avatar_variant,p.avatar_key,p.google_photo_suppressed,p.public_profile_blocked
    from private.profile_photo_consents c join public.user_profiles p on p.user_id=c.user_id
    where c.user_id=$1 for update of c,p;`, [user]);
  const profile=consent;
  if (!profile || profile.public_profile_blocked || consent.decision !== 'granted' || !/^[0-9a-f-]{36}[.]webp$/.test(consent.imported_avatar_key || '')) throw photoError('photo_copy_unavailable');
  const key = consent.imported_avatar_key;
  let eligible;
  try{[eligible] = await tx.unsafe(`select
    exists(select 1 from storage.buckets where id='profile-avatar-uploads' and public=false) as private,
    exists(select 1 from public.profile_avatar_uploads where user_id=$1 and id=$2::uuid and source_path=$3
      and tracking_version=3 and signing_finished_at is not null and source_deleted_at is null) as owned,
    exists(select 1 from private.profile_photo_pending_deletions where user_id=$1) as pending,
    exists(select 1 from private.ugc_avatar_holds where user_id=$1) as held;`, [user, key.slice(0,-5), 'pending/'+key.slice(0,-5)]);}
  catch(error){if(error?.code==='42P01')throw photoError('photo_import_unavailable');throw error;}
  if(eligible?.held===true)throw photoError('photo_import_blocked');
  if (eligible?.private !== true || eligible.owned !== true || eligible.pending !== false) throw photoError('photo_copy_unavailable');
  return { key, revision: Number(profile.avatar_revision), consentRevision: Number(consent.consent_revision), variant: profile.avatar_variant, previousKey: profile.avatar_key, inUse: profile.avatar_key === key && profile.google_photo_suppressed === false };
}

async function availableCopyUrl(copy, deps) {
  try {
    const urls = await signedPhotoUrls([copy.key], deps);
    if (urls.has(copy.key)) return urls.get(copy.key);
  } catch {}
  throw photoError('photo_copy_unavailable');
}

function sameCopy(before, after) {
  return before.key === after.key && before.consentRevision === after.consentRevision && before.revision === after.revision;
}

// Owner-only preview, even when Arcade is selected. Never used by public/profile/leaderboard projections.
export async function ownerGooglePhotoPreview(userId, deps = {}) {
  const user = requireUser(userId), runTx = deps.beginSql || beginSql;
  const started=Date.now();
  const before = await runTx(tx => existingCopy(tx, user, deps));
  const checked=Date.now();if(deps.timings)deps.timings.dbBeforeMs=checked-started;
  const url = await availableCopyUrl(before, deps); // no database locks during Storage I/O
  const signed=Date.now();if(deps.timings)deps.timings.signMs=signed-checked;
  await runTx(async tx => { if (!sameCopy(before, await existingCopy(tx, user, deps))) throw photoError('stale_avatar_revision'); });
  if(deps.timings)deps.timings.dbAfterMs=Date.now()-signed;
  return { previewAvatar: { type: 'uploaded', variant: before.variant, url }, avatarRevision: before.revision, photoInUse: before.inUse };
}

export async function selectGooglePhoto(userId, input = {}, deps = {}) {
  const user = requireUser(userId), runTx = deps.beginSql || beginSql;
  if (!input || typeof input !== 'object' || Array.isArray(input) || Object.keys(input).some(key => !['action','expectedRevision'].includes(key))
      || input.action !== 'select' || !Number.isSafeInteger(input.expectedRevision) || input.expectedRevision < 1) throw photoError('invalid_request',400);
  const before = await runTx(async tx => {
    const copy = await existingCopy(tx, user, deps);
    if (copy.revision !== input.expectedRevision) throw photoError('stale_avatar_revision');
    return copy;
  });
  await availableCopyUrl(before, deps); // proves the owned object is available; no Google download or new consent
  await runTx(async tx => {
    const current = await existingCopy(tx, user, deps);
    if (!sameCopy(before, current) || current.revision !== input.expectedRevision) throw photoError('stale_avatar_revision');
    if(current.previousKey&&current.previousKey!==current.key)await tx.unsafe('insert into private.account_avatar_objects(user_id,output_path) values($1,$2) on conflict(user_id,output_path) do nothing;', [user,current.previousKey]);
    await tx.unsafe('update public.user_profiles set avatar_key=$2, google_photo_suppressed=false, avatar_revision=avatar_revision+1 where user_id=$1;', [user, current.key]);
  });
  return googlePhotoStatus(user, deps);
}

export async function upgradeGooglePhotoConsent(userId, input, deps = {}) {
  const user = requireUser(userId);
  const env = deps.env || process.env;
  if (currentNotice(env) !== GOOGLE_PHOTO_TABLE_NOTICE_VERSION || !googlePhotoEnabled(env)) throw photoError("photo_import_unavailable");
  if (input.consent !== true || input.noticeVersion !== GOOGLE_PHOTO_TABLE_NOTICE_VERSION
    || !Number.isInteger(input.expectedConsentRevision) || Object.keys(input).length !== 4) throw photoError("invalid_request", 400);
  await (deps.beginSql || beginSql)(async tx => {
    const copy = await existingCopy(tx, user, deps);
    if (copy.consentRevision !== input.expectedConsentRevision) throw photoError("avatar_revision_conflict", 409);
    const rows = await tx.unsafe(`update private.profile_photo_consents
      set notice_version = $2, consent_revision = consent_revision + 1, granted_at = now()
      where user_id = $1 and notice_version = any($3::text[]) and decision = 'granted' and imported_avatar_key = $4
      returning user_id`, [user, GOOGLE_PHOTO_TABLE_NOTICE_VERSION, [GOOGLE_PHOTO_NOTICE_VERSION, PREVIOUS_TABLE_NOTICE_VERSION], copy.key]);
    if (!rows.length) throw photoError("notice_version_changed", 409);
  });
  return googlePhotoStatus(user, deps);
}

export async function importGooglePhoto(userId, input = {}, deps = {}) {
  const user = requireUser(userId);
  const allowed = new Set(["action", "consent", "noticeVersion", "providerToken", "idToken", "scope", "provider", "source", "signInOffer"]);
  if (!input || typeof input !== "object" || Array.isArray(input) || Object.keys(input).some((key) => !allowed.has(key))) throw photoError("invalid_request", 400);
  if (input.provider !== undefined && input.provider !== "google" && input.provider !== "facebook") throw photoError("invalid_request", 400);
  if (input.signInOffer !== undefined && (input.signInOffer !== true || deps.signInOfferEnabled !== true ||
      !googlePhotoEnabled(deps.env || process.env))) throw photoError("not_found", 404);
  const isFacebook = input.provider === "facebook";
  const viaAuth0 = isFacebook && input.source === "auth0";
  if (input.source !== undefined && !viaAuth0) throw photoError("invalid_request", 400);
  const provider = viaAuth0 ? "custom:auth0-facebook" : isFacebook ? "facebook" : "google";
  if (input.consent !== true) throw photoError("consent_required", 400);
  const env = deps.env || process.env;
  if (isFacebook) {
    if (input.noticeVersion !== FACEBOOK_PHOTO_NOTICE_VERSION || input.scope !== PHOTO_SCOPE) throw photoError("notice_version_changed");
  } else {
    if (input.noticeVersion !== currentNotice(env)) throw photoError("notice_version_changed");
    if (input.scope !== (input.noticeVersion === GOOGLE_PHOTO_TABLE_NOTICE_VERSION ? PHOTO_SCOPE : undefined)) throw photoError("notice_version_changed");
  }
  const hasProviderToken = input.providerToken !== undefined;
  const hasIdToken = input.idToken !== undefined;
  if (hasProviderToken && hasIdToken) throw photoError("invalid_request", 400);
  const issuer = viaAuth0 ? facebookIssuer(deps) : null;
  if (viaAuth0) {
    if (hasProviderToken || hasIdToken) throw photoError("invalid_request", 400);
    if (!googlePhotoEnabled(env) || deps.facebookPhotoEnabled !== true) throw photoError("not_found", 404);
    if (!issuer) throw photoError("facebook_identity_required");
  } else if (isFacebook) {
    if (hasIdToken) throw photoError("invalid_request", 400);
    if (!hasProviderToken || typeof input.providerToken !== "string" || !/^[\x21-\x7e]{16,4096}$/.test(input.providerToken)) {
      throw photoError("facebook_proof_required", 400);
    }
    if (classifyProviderToken(input.providerToken) !== "facebook") throw photoError("facebook_proof_invalid", 403);
  } else {
    if (!hasProviderToken && !hasIdToken) throw photoError("google_proof_required", 400);
    if (hasProviderToken && (typeof input.providerToken !== "string" || !/^[\x21-\x7e]{16,4096}$/.test(input.providerToken))) {
      throw photoError("google_proof_required", 400);
    }
    if (hasProviderToken && classifyProviderToken(input.providerToken) !== "google") {
      throw photoError("google_proof_invalid", 403);
    }
    if (hasIdToken) {
      if (typeof input.idToken !== "string" || !input.idToken) throw photoError("google_proof_required", 400);
      if (!allowedIdTokenAudiences(env).length) throw photoError("google_proof_required", 400);
    }
  }
  if (env.ACCOUNT_DELETION_AVATAR_TRACKING_ENABLED !== '1' && !accountDeletionEnabled(env)) throw photoError('avatar_tracking_unavailable',503);
  const runTx = deps.beginSql || beginSql;
  const fetchImpl = deps.fetch || fetch;

  // 1. Short transaction, no lock held during the network calls.
  const before = await runTx(async (tx) => {
    const sub = await importChecks(tx, user, null, provider, issuer);
    const [profile] = await tx.unsafe("select avatar_revision from public.user_profiles where user_id = $1;", [user]);
    if (!profile) throw photoError("profile_not_found", 404);
    if (input.signInOffer) {
      // Check again under lock before any network I/O. The attach step also
      // checks this revision after the download, just as for manual imports.
      const [eligible] = await tx.unsafe(
        `select 1 from public.user_profiles p where user_id=$1 and avatar_revision=1
           and avatar_key is null and not public_profile_blocked and not google_photo_suppressed
           and not exists(select 1 from private.profile_photo_consents where user_id=$1)
           for update of p`, [user]);
      if (!eligible || !await recordOfferAnswer(tx, user, isFacebook ? "facebook" : "google"))
        throw photoError("stale_avatar_revision");
    }
    return { sub, revision: Number(profile.avatar_revision) };
  });
  // 2. Proof, download and normalization.
  const url = isFacebook
    ? viaAuth0
      ? await fetchAuth0FacebookPhoto(before.sub, fetchImpl)
      : await verifyFacebookProof(input.providerToken, before.sub, fetchImpl)
    : hasIdToken
      ? await verifyGoogleIdToken(input.idToken, before.sub, fetchImpl, env)
      : await verifyGoogleProof(input.providerToken, before.sub, fetchImpl);
  const photoUnavailableCode = isFacebook ? "facebook_photo_unavailable" : "google_photo_unavailable";
  let image;
  try {
    const rawImage = isFacebook ? await downloadFacebookPhoto(url, fetchImpl) : await downloadPhoto(url, fetchImpl);
    image = await normalizeAvatarImage(rawImage, deps);
  } catch (error) {
    throw error?.code === photoUnavailableCode ? error : photoError(photoUnavailableCode, 404);
  }
  // 3. Listed for deletion, then written under the avatar manifest protocol (tracked before the Storage write).
  const key = `${crypto.randomUUID()}.webp`;
  // Listed as uncertain from the start, so a crash or a concurrent withdrawal during the write cannot unlist it early.
  await (deps.executeSql || executeSql)(
    "insert into private.profile_photo_pending_deletions (user_id, avatar_key, uncertain_until) values ($1, $2, now() + ($3::bigint * interval '1 millisecond'));",
    [user, key, CAPABILITY_MS],
  );
  let attached = false;
  let writeUncertain = true;
  try {
    try {
      await writeTrackedOutput(user, image, deps, key);
      writeUncertain = false;
    } catch (error) {
      writeUncertain = error?.writeUncertain === true;
      throw error;
    }
    // 4. Attach under the lifecycle lock and the profile row lock, re-checking everything.
    await runTx(async (tx) => {
      const sub = await importChecks(tx, user, key, provider, issuer);
      if (sub !== before.sub) throw photoError(isFacebook ? "facebook_identity_required" : "google_identity_required");
      const [profile] = await tx.unsafe("select avatar_key, avatar_revision from public.user_profiles where user_id = $1 for update;", [user]);
      if (!profile) throw photoError("profile_not_found", 404);
      if (Number(profile.avatar_revision) !== before.revision) throw photoError("stale_avatar_revision");
      for (const tracked of new Set([profile.avatar_key].filter(Boolean))) {
        await tx.unsafe("insert into private.account_avatar_objects (user_id, output_path) values ($1, $2) on conflict (user_id, output_path) do nothing;", [user, tracked]);
      }
      await tx.unsafe(
        `insert into private.profile_photo_consents (user_id, notice_version, decision, granted_at, imported_avatar_key)
         values ($1, $2, 'granted', now(), $3)
         on conflict (user_id) do update set notice_version = excluded.notice_version, decision = 'granted',
           consent_revision = private.profile_photo_consents.consent_revision + 1, granted_at = now(), withdrawn_at = null,
           imported_avatar_key = excluded.imported_avatar_key;`,
        [user, input.noticeVersion, key],
      );
      await tx.unsafe("update public.user_profiles set avatar_key = $2, google_photo_suppressed = false, avatar_revision = avatar_revision + 1 where user_id = $1;", [user, key]);
      await tx.unsafe("delete from private.profile_photo_pending_deletions where user_id = $1 and avatar_key = $2;", [user, key]);
    });
    attached = true;
  } finally {
    // Not attached (refused, failed or uncertain): always delete our own object now that the write is over, even if a
    // concurrent withdrawal already unlisted it; it is listed again until a deletion is confirmed.
    if (!attached) {
      const runSql = deps.executeSql || executeSql;
      // The write is over: listed again (defensive), with the uncertainty cleared when its outcome is known, then
      // deleted under the same rules.
      await runSql(
        `insert into private.profile_photo_pending_deletions (user_id, avatar_key, uncertain_until)
         values ($1, $2, case when $3 then now() + ($4::bigint * interval '1 millisecond') end)
         on conflict (user_id, avatar_key) do update set uncertain_until = excluded.uncertain_until;`,
        [user, key, writeUncertain, CAPABILITY_MS],
      ).catch(() => {});
      await deletePendingCopies(user, deps, [key]).catch(() => {});
    }
  }
  // An earlier avatar object (e.g. a legacy upload) is not deleted here; it stays tracked for the existing purge.
  return googlePhotoStatus(user, deps);
}

// Withdrawal: the photo stops being shown at once (Arcade avatar), future sign-ins never re-import it, and our copy
// is deleted. The copy's key stays on the record until the Storage deletion succeeds, so a failed deletion is
// reported and retried by the next withdrawal. Every withdrawal bumps avatar_revision, so an import that is still
// running loses its attach check. Allowed while Terms are pending; refused (409) once account deletion has started.
export async function withdrawGooglePhoto(userId, deps = {}) {
  const user = requireUser(userId);
  const { imported, pendingKeys } = await (deps.beginSql || beginSql)(async (tx) => {
    await lockAccountLifecycle(tx, [user]);
    const [state] = await tx.unsafe(
      `select exists(select 1 from auth.users where id = $1) as present,
              exists(select 1 from public.account_deletion_requests where old_user_id = $1) as deleting;`,
      [user],
    );
    if (state?.present !== true) throw photoError("unauthorized", 401);
    if (state?.deleting === true) throw photoError("account_deleting");
    const [consent] = await tx.unsafe("select decision, imported_avatar_key from private.profile_photo_consents where user_id = $1 for update;", [user]);
    const [profile] = await tx.unsafe("select avatar_key from public.user_profiles where user_id = $1 for update;", [user]);
    if (!profile) throw photoError("profile_not_found", 404);
    const key = consent?.imported_avatar_key || null;
    // Exactly the copies to delete, fixed here: an import that starts after this commit lists its own key later
    // and is not cleaned up by this withdrawal (earlier imports fail on the revision bump below).
    const listed = await tx.unsafe("select avatar_key from private.profile_photo_pending_deletions where user_id = $1 order by avatar_key for update;", [user]);
    if (consent && consent.decision !== "withdrawn") {
      await tx.unsafe(
        "update private.profile_photo_consents set decision = 'withdrawn', withdrawn_at = now(), consent_revision = consent_revision + 1 where user_id = $1;",
        [user],
      );
    }
    await tx.unsafe(
      `update public.user_profiles set google_photo_suppressed = true,
         avatar_key = case when $2 then null else avatar_key end, avatar_revision = avatar_revision + 1 where user_id = $1;`,
      [user, !!key && profile.avatar_key === key],
    );
    return { imported: key, pendingKeys: (listed || []).map((row) => row.avatar_key) };
  });
  // Also copies of imports that failed or were outrun by this withdrawal (it bumped avatar_revision above).
  let copyDeleted = await deletePendingCopies(user, deps, pendingKeys).catch(() => false);
  if (imported) {
    try {
      await deleteTrackedPhoto(user, imported, deps);
      await (deps.executeSql || executeSql)(
        "update private.profile_photo_consents set imported_avatar_key = null where user_id = $1 and decision = 'withdrawn' and imported_avatar_key = $2;",
        [user, imported],
      );
    } catch {
      copyDeleted = false;
    }
  }
  return { ...(await googlePhotoStatus(user, deps)), copyDeleted };
}
