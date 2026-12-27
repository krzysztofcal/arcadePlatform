import crypto from "node:crypto";
import { featureSwitches } from "./_shared/feature-switches.mjs";
import { atomicRateLimitIncr, xpStoreUnavailableResponse } from "./_shared/store-upstash.mjs";
import { baseHeaders, corsHeaders, extractBearerToken, klog, verifySupabaseJwt } from "./_shared/supabase-admin.mjs";
import { dismissPhotoOffer, currentNotice, googlePhotoEnabled, googlePhotoStatus, GOOGLE_PHOTO_TABLE_NOTICE_VERSION, importGooglePhoto, withdrawGooglePhoto, selectGooglePhoto, upgradeGooglePhotoConsent, ownerGooglePhotoPreview } from "./_shared/profile-google-photo.mjs";
import { withLegacyHandler } from "./_shared/with-legacy-handler.mjs";

// #1140 UGC phase D (#1427 adds anonymous notice GET and idToken import proof; #1646 adds Facebook provider import), 404 unless GOOGLE_PHOTO_IMPORT_ENABLED=1 & UGC_SAFETY_ENABLED=1:
// GET (no Authorization) -> { noticeVersion, scope?, importEnabled: true } (no DB access)
// GET (Bearer) -> { noticeVersion, googleLinked, photoProvider, facebook, consent, photoInUse, importEnabled }
// POST { action: "import", provider?: "google" | "facebook", consent: true, noticeVersion, providerToken | idToken } (at most 5 imports per account and hour; idToken requires GOOGLE_PHOTO_ID_TOKEN_AUDIENCES and is refused for Facebook)
// POST { action: "upgrade-consent", consent: true, noticeVersion, expectedConsentRevision } confirms g4 for the stored copy.
// POST { action: "select", expectedRevision } reuses the owned consented copy; no Google/Facebook proof/download.
// POST { action: "withdraw" }
// Optional signInOffer booleans advertise eligibility to updated clients.
// POST { action: "dismiss-offer", provider } records only a prompt answer.
// A first-choice import includes signInOffer: true and the usual proof and consent.
// POST import with provider "facebook" and source "auth0" uses the owner identity, f1 and scope. No proof tokens accepted.
// Never log the body or any upstream response.
const IMPORT_LIMIT_PER_HOUR = 5;
const MAX_BODY = 8192;

function json(statusCode, headers, body) {
  return { statusCode, headers: { ...headers, "cache-control": "no-store" }, body: JSON.stringify(body) };
}

async function allowImport(userId) {
  const hash = crypto.createHash("sha256").update(`photo:${userId}`).digest("hex").slice(0, 32);
  const { count } = await atomicRateLimitIncr(`kcswh:profile:google-photo:${hash}:${Math.floor(Date.now() / 3600000)}`, 3600);
  return count <= IMPORT_LIMIT_PER_HOUR;
}

function createProfileGooglePhotoHandler(deps = {}) {
  const env = deps.env || process.env;
  const verifyJwt = deps.verifySupabaseJwt || verifySupabaseJwt;
  const status = deps.googlePhotoStatus || googlePhotoStatus;
  const importPhoto = deps.importGooglePhoto || importGooglePhoto;
  const withdraw = deps.withdrawGooglePhoto || withdrawGooglePhoto;
  const selectPhoto = deps.selectGooglePhoto || selectGooglePhoto;
  const upgradeConsent = deps.upgradeGooglePhotoConsent || upgradeGooglePhotoConsent;
  const preview = deps.ownerGooglePhotoPreview || ownerGooglePhotoPreview;
  const dismiss = deps.dismissPhotoOffer || dismissPhotoOffer;
  const offerSwitch = deps.signInOfferSwitch || (() => featureSwitches.isEnabled("photo_signin_offer"));
  const fbPhotoSwitch = deps.facebookPhotoSwitch || (() => featureSwitches.isEnabled("facebook_photo"));
  const log = deps.klog || klog;
  const allow = deps.allowImport || allowImport;
  const storeUnavailable = deps.xpStoreUnavailableResponse || xpStoreUnavailableResponse;
  const notice = deps.currentNotice || currentNotice;
  return async function handler(event) {
    const origin = event.headers?.origin || event.headers?.Origin;
    const cors = corsHeaders(origin, { methods: "GET, POST, OPTIONS" });
    if (!cors) return json(403, baseHeaders(), { error: "forbidden_origin" });
    if (event.httpMethod === "OPTIONS") return { statusCode: 204, headers: cors, body: "" };
    if (event.httpMethod !== "GET" && event.httpMethod !== "POST") return json(405, cors, { error: "method_not_allowed" });
    const importEnabled = googlePhotoEnabled(env);
    const hasAuthHeader = !!(event.headers?.authorization || event.headers?.Authorization || event.headers?.AUTHORIZATION);
    if (event.httpMethod === "GET" && !hasAuthHeader) {
      if (!importEnabled) return json(404, cors, { error: "not_found" });
      const noticeVersion = notice(env);
      const body = noticeVersion === GOOGLE_PHOTO_TABLE_NOTICE_VERSION
        ? { noticeVersion, scope: "web-leaderboard-poker-signed-in", importEnabled: true }
        : { noticeVersion, importEnabled: true };
      return json(200, cors, body);
    }
    const readStarted=Date.now();
    const auth = await verifyJwt(extractBearerToken(event.headers));
    if (!auth?.valid || !auth.userId) return json(401, cors, { error: "unauthorized" });
    const readFbEnabled = async () => {
      if (!importEnabled) return false;
      try { return (await fbPhotoSwitch()) === true; } catch { return false; }
    };
    const readOfferEnabled = async () => {
      if (!importEnabled) return false;
      try { return (await offerSwitch()) === true; } catch { return false; }
    };
    const readTimings={authMs:Date.now()-readStarted};
    try {
      if (event.httpMethod === "GET") {
        // Disabling new imports must not hide an existing user's withdrawal controls.
        const statusStarted=Date.now();
        try {
          const [facebookPhotoEnabled, signInOfferEnabled] = await Promise.all([readFbEnabled(), readOfferEnabled()]);
          let current;
          try { current = await status(auth.userId, { env, facebookPhotoEnabled, signInOfferEnabled }); }
          catch (error) { if (!importEnabled && error?.code === '42P01') return json(404, cors, {error:'not_found'}); throw error; }
          if (!importEnabled && !current.consent && !current.copyStored) return json(404, cors, {error:'not_found'});
          readTimings.statusMs=Date.now()-statusStarted;
          let ownPreview = {};
          if (importEnabled && current.consent?.decision === 'granted' && current.copyStored) {
            try { ownPreview = await preview(auth.userId,{env,timings:readTimings}); } catch { /* Status/withdrawal remain available; no preview on uncertain eligibility. */ }
          }
          return json(200, cors, {...current, ...ownPreview, photoInUse: importEnabled && (ownPreview.photoInUse ?? current.photoInUse) === true, importEnabled});
        }finally{log('google_photo_read_timing',{...readTimings,totalMs:Date.now()-readStarted});}
      }
      if (typeof event.body === "string" && event.body.length > MAX_BODY) return json(413, cors, { error: "invalid_request" });
      let body;
      try {
        body = JSON.parse(event.body || "null");
      } catch {
        return json(400, cors, { error: "invalid_json" });
      }
      if (!body || typeof body !== "object" || Array.isArray(body)) return json(400, cors, { error: "invalid_request" });
      if (body.action === "withdraw") {
        if (Object.keys(body).length !== 1) return json(400, cors, { error: "invalid_request" });
        const result = await withdraw(auth.userId, { env, facebookPhotoEnabled: await readFbEnabled() });
        klog("google_photo_withdrawn", {});
        return json(200, cors, {...result,importEnabled});
      }
      if (!importEnabled) return json(404, cors, { error: "not_found" });
      if (body.action === "upgrade-consent") {
        return json(200, cors, { ...await upgradeConsent(auth.userId, body, { env, facebookPhotoEnabled: await readFbEnabled() }), importEnabled });
      }
      if (body.action === "select") {
        const result = await selectPhoto(auth.userId, body, { env, facebookPhotoEnabled: await readFbEnabled() });
        klog('google_photo_selected', {});
        return json(200, cors, {...result, importEnabled});
      }
      if (body.action === "dismiss-offer") {
        if (Object.keys(body).length !== 2 || !["google", "facebook"].includes(body.provider)) return json(400, cors, { error: "invalid_request" });
        if (!await readOfferEnabled() || (body.provider === "facebook" && !await readFbEnabled())) return json(404, cors, { error: "not_found" });
        // Bound repeated writes separately so dismissing never consumes import attempts.
        try {
          if (!await allow('offer:' + auth.userId)) return json(429, cors, { error: "rate_limit_exceeded" });
        } catch { return json(503, cors, { error: "rate_limit_unavailable" }); }
        return json(200, cors, await dismiss(auth.userId, body.provider, { env, signInOfferEnabled: true, facebookPhotoEnabled: body.provider === "facebook" }));
      }
      if (body.action !== "import") return json(400, cors, { error: "invalid_request" });
      const facebookPhotoEnabled = await readFbEnabled();
      if (body.provider === "facebook" && !facebookPhotoEnabled) return json(404, cors, { error: "not_found" });
      const signInOfferEnabled = body.signInOffer === true && await readOfferEnabled();
      if (body.signInOffer !== undefined && !signInOfferEnabled) return json(404, cors, { error: "not_found" });
      const unavailable = storeUnavailable(cors);
      if (unavailable) return unavailable;
      let allowed;
      try {
        allowed = await allow(auth.userId);
      } catch (error) {
        klog("google_photo_rate_limit_failed", { code: error?.code || "rate_limit_unavailable" });
        return json(503, cors, { error: "rate_limit_unavailable" });
      }
      if (!allowed) return json(429, cors, { error: "rate_limit_exceeded" });
      const result = await importPhoto(auth.userId, body, { env, facebookPhotoEnabled, signInOfferEnabled });
      klog("google_photo_imported", {});
      return json(200, cors, {...result,importEnabled});
    } catch (error) {
      if (error?.code==='account_not_active') return json(409,cors,{error:'account_not_active'});
      if (error?.status && error.status < 500) return json(error.status, cors, { error: error.code });
      klog("google_photo_failed", { code: error?.status === 503 ? error.code : "server_error" });
      return json(error?.status === 503 ? 503 : 500, cors, { error: error?.status === 503 ? error.code : "server_error" });
    }
  };
}

const handler = createProfileGooglePhotoHandler();

export { createProfileGooglePhotoHandler, handler as legacyHandler };

export default withLegacyHandler(handler);
