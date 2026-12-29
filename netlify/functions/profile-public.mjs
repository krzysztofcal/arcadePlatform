import crypto from "node:crypto";
import { featureSwitches } from "./_shared/feature-switches.mjs";
import { xpStoreUnavailableResponse, atomicRateLimitIncr, getUserXpTotalStrict } from "./_shared/store-upstash.mjs";
import { baseHeaders, corsHeaders, extractBearerToken, verifySupabaseJwt, klog } from "./_shared/supabase-admin.mjs";
import { findPublicProfile, publicProfile } from "./_shared/user-profile.mjs";
import { attachPublishedPhotos } from "./_shared/profile-photo-publication.mjs";
import { computeXpLevel } from "./_shared/xp-level.mjs";
import { readPublicAchievements } from "./_shared/poker-achievements.mjs";
import { withLegacyHandler } from "./_shared/with-legacy-handler.mjs";

const RATE_LIMIT_PER_MIN = Math.max(0, Number(process.env.PROFILE_PUBLIC_RATE_LIMIT_IP_PER_MIN || 60));

function json(statusCode, headers, body) {
  return { statusCode, headers, body: JSON.stringify(body) };
}

function profileCors(origin) {
  const headers = corsHeaders(origin);
  return headers ? { ...headers, "access-control-allow-methods": "GET, OPTIONS" } : null;
}

function publicProfilesEnabled(env, event = {}) {
  if (Object.prototype.hasOwnProperty.call(env, "PUBLIC_PROFILES_ENABLED")) {
    return env.PUBLIC_PROFILES_ENABLED === "1";
  }
  if (env.CONTEXT === "deploy-preview" || env.NETLIFY_CONTEXT === "deploy-preview") return true;
  const host = event.headers?.host || event.headers?.Host || "";
  return /^deploy-preview-[a-z0-9-]+\.netlify\.app$/i.test(String(host).split(":")[0]);
}

function clientIp(event) {
  return event.headers?.["x-forwarded-for"]?.split(",")[0]?.trim() || event.headers?.["x-real-ip"] || "unknown";
}

async function allowPublicRead(event) {
  if (RATE_LIMIT_PER_MIN === 0) return true;
  try {
    const ipHash = crypto.createHash("sha256").update(clientIp(event)).digest("hex");
    const key = `kcswh:profile:public:${ipHash}:${Math.floor(Date.now() / 60000)}`;
    const { count } = await atomicRateLimitIncr(key, 60);
    return count <= RATE_LIMIT_PER_MIN;
  } catch (error) {
    klog("profile_public_rate_limit_failed", { message: error?.message || "error" });
    return true;
  }
}

function createProfilePublicHandler(deps = {}) {
  const env = deps.env || process.env;
  const verifyJwt = deps.verifySupabaseJwt || verifySupabaseJwt;
  const findProfile = deps.findPublicProfile || findPublicProfile;
  const allowRead = deps.allowPublicRead || allowPublicRead;
  const getPublicXp = deps.getUserXpTotal || getUserXpTotalStrict;
  const attachPhotos = deps.attachPublishedPhotos || attachPublishedPhotos;
  const readAchievements = deps.readPublicAchievements || readPublicAchievements;
  const publicProfilesSwitch = deps.publicProfilesSwitch || (() => featureSwitches.isEnabled("public_profiles"));
  return async function handler(event) {
    const origin = event.headers?.origin || event.headers?.Origin;
    const cors = profileCors(origin);
    if (!cors) return json(403, baseHeaders(), { error: "forbidden_origin" });
    if (event.httpMethod === "OPTIONS") return { statusCode: 204, headers: cors, body: "" };
    if (event.httpMethod !== "GET") return json(405, cors, { error: "method_not_allowed" });
    try {
      const token = extractBearerToken(event.headers);
      if (!token) return json(401, cors, { error: "unauthorized" });
      const auth = await verifyJwt(token);
      if (!auth.valid || !auth.userId) return json(401, cors, { error: "unauthorized" });
      if (!publicProfilesEnabled(env, event)) return json(404, cors, { error: "not_found" });
      const unavailable = xpStoreUnavailableResponse(cors);
      if (unavailable) return unavailable;
      let switchOn = false;
      try { switchOn = await publicProfilesSwitch() === true; } catch { switchOn = false; }
      if (!switchOn) return json(404, cors, { error: "not_found" });
      if (!await allowRead(event)) return json(429, cors, { error: "rate_limit_exceeded" });
      const [profile] = await attachPhotos([await findProfile(event.queryStringParameters?.handle)], { viewerId: auth.userId });
      if (!profile || profile.publicProfileBlocked === true) return json(404, { ...cors, "cache-control": "no-store" }, { error: "not_found" });
      const xpResult = await getPublicXp(profile.userId);
      const xpValue = typeof xpResult === "object" ? xpResult?.totalXp : xpResult;
      const xp = Math.max(0, Math.floor(Number(xpValue) || 0));
      const body = publicProfile(profile, {
        xp,
        level: computeXpLevel(xp),
      });
      // #803 (additive): unlocked public achievements; null when off or unavailable, so the field is simply absent.
      const achievements = await readAchievements(profile.userId);
      if (Array.isArray(achievements)) {
        body.achievements = achievements;
        body.achievementsCount = achievements.length;
      }
      return json(200, { ...cors, "cache-control": "no-store", Vary: "Origin" }, body);
    } catch (error) {
      klog("profile_public_failed", { code: error?.code || "profile_unavailable" });
      return json(500, { ...cors, "cache-control": "no-store" }, { error: "server_error" });
    }
  };
}

const handler = createProfilePublicHandler();

export { createProfilePublicHandler, handler as legacyHandler, publicProfilesEnabled };

export default withLegacyHandler(handler);
