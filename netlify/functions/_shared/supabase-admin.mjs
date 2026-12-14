import { accountDeletionEnabled, assertAccountActiveUnlocked } from '../../../shared/account-deletion.mjs';
import crypto from "crypto";
import postgres from "postgres";
import { buildApiCorsPolicy, buildCorsHeaders } from "./api-cors.mjs";

// Exception policy: console.* usage is allowed ONLY inside klog.
// All other logging must go through klog for consistent log capture.
const klog = (kind, data) => {
  try {
    console.log(`[klog] ${kind}`, JSON.stringify(data));
  } catch {
    console.log(`[klog] ${kind}`, data);
  }
};

function baseHeaders() {
  return {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
  };
}

function looksLikeJsonString(value) {
  if (typeof value !== "string") return false;
  const s = value.trim();
  return (s.startsWith("{") && s.endsWith("}")) || (s.startsWith("[") && s.endsWith("]"));
}

function normalizeJsonDeep(value) {
  if (value == null) return value;

  // ✅ Preserve timestamps coming back from postgres as Date objects
  if (value instanceof Date) {
    const t = value.getTime();
    return Number.isNaN(t) ? null : value.toISOString();
  }

  if (typeof value === "string" && looksLikeJsonString(value)) {
    try {
      const parsed = JSON.parse(value.trim());
      return normalizeJsonDeep(parsed);
    } catch {
      return value;
    }
  }

  if (Array.isArray(value)) {
    return value.map(normalizeJsonDeep);
  }

  if (typeof value === "object") {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      out[k] = normalizeJsonDeep(v);
    }
    return out;
  }

  return value;
}

function normalizeRow(row) {
  if (!row || typeof row !== "object") return row;
  const out = {};
  for (const [k, v] of Object.entries(row)) {
    out[k] = normalizeJsonDeep(v);
  }
  return out;
}

const SUPABASE_JWT_SECRET = process.env.SUPABASE_JWT_SECRET || process.env.SUPABASE_JWT_SECRET_V2 || "";
const SUPABASE_DB_URL = process.env.SUPABASE_DB_URL || "";
const SUPABASE_URL = process.env.SUPABASE_URL || process.env.SUPABASE_URL_V2 || "";
const SUPABASE_JWT_ISSUER = process.env.SUPABASE_JWT_ISSUER || "";
const SUPABASE_AUTH_API_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY_V2 || "";

const JWKS_CACHE_TTL_MS = 10 * 60 * 1000;
const JWKS_REFRESH_MIN_INTERVAL_MS = 30 * 1000;
const JWKS_MAX_BYTES = 64 * 1024;
const JWKS_MAX_KEYS = 32;
const JWKS_TIMEOUT_MS = 5000;
const JWKS_ALGS = new Set(["ES256", "RS256"]);
const VALID_KID_RE = /^[A-Za-z0-9._-]{1,128}$/;
const jwksCacheByUrl = new Map();

function clearJwksCache() {
  jwksCacheByUrl.clear();
}

const DB_MAX_RAW = Number(process.env.SUPABASE_DB_MAX || process.env.POKER_DB_MAX || 5);
const DB_MAX = Number.isFinite(DB_MAX_RAW) ? Math.min(10, Math.max(2, Math.floor(DB_MAX_RAW))) : 5;

const POSTGRES_OPTIONS = { max: DB_MAX, idle_timeout: 30, connect_timeout: 10, prepare: false };

let sqlClient = null;
let sqlInitLogged = false;
let jwtSecretMissingLogged = false;

function getSql() {
  if (sqlClient) return sqlClient;
  if (!SUPABASE_DB_URL) {
    if (!sqlInitLogged) {
      sqlInitLogged = true;
      klog("chips_db_url_missing", { hasDbUrl: false });
    }
    return null;
  }
  sqlClient = postgres(SUPABASE_DB_URL, POSTGRES_OPTIONS);
  if (!sqlInitLogged) {
    sqlInitLogged = true;
    let dbHost = "unknown";
    try {
      dbHost = new URL(SUPABASE_DB_URL).host || "unknown";
    } catch {
      dbHost = "invalid";
    }
    klog("chips_db_client_init", { dbHost, preparedStatementsDisabled: POSTGRES_OPTIONS.prepare === false });
  }
  return sqlClient;
}

const API_CORS_POLICY = buildApiCorsPolicy();
if (API_CORS_POLICY.invalidConfiguredOriginCount > 0) {
  klog("api_cors_config_invalid", {
    context: API_CORS_POLICY.buildContext,
    invalidOriginCount: API_CORS_POLICY.invalidConfiguredOriginCount,
  });
}

function corsHeaders(origin, options = {}) {
  return buildCorsHeaders({
    origin,
    policy: API_CORS_POLICY,
    methods: options.methods || "GET, POST, DELETE, OPTIONS",
    allowedHeaders: options.allowedHeaders || "authorization, content-type",
    credentials: options.credentials !== false,
    baseHeaders: baseHeaders(),
  });
}

const extractBearerToken = (headers) => {
  const headerValue = headers?.authorization || headers?.Authorization || headers?.AUTHORIZATION;
  if (!headerValue || typeof headerValue !== "string") return null;
  const match = /^Bearer\s+(.+)$/i.exec(headerValue.trim());
  return match ? match[1].trim() : null;
};
const decodeBase64UrlJson = (segment) => {
  if (!segment) return null;
  try {
    const decoded = Buffer.from(segment, "base64url").toString("utf8");
    return JSON.parse(decoded);
  } catch {
    return null;
  }
};
const safeCompareBase64Url = (a, b) => {
  if (!a || !b) return false;
  let left;
  let right;
  try {
    left = Buffer.from(a, "base64url");
    right = Buffer.from(b, "base64url");
  } catch {
    return false;
  }
  if (left.length !== right.length) return false;
  return crypto.timingSafeEqual(left, right);
};
const buildJwtUser = (payload) => {
  if (!payload || typeof payload !== "object") return null;
  const sub = typeof payload.sub === "string" ? payload.sub.trim() : "";
  if (!sub) return null;
  const user = { id: sub, sub };
  if (typeof payload.email === "string") {
    user.email = payload.email;
  }
  user.claims = payload;
  return user;
};
const buildJwtAuthResult = ({ provided, valid, userId, reason, payload }) => {
  const user = valid ? buildJwtUser(payload) : null;
  return {
    provided,
    valid,
    userId: userId || user?.id || null,
    reason,
    user,
  };
};
function hasRemoteJwtVerifier() {
  return !!(normalizeSupabaseUrl(SUPABASE_URL) && SUPABASE_AUTH_API_KEY);
}

function normalizeSupabaseUrl(raw) {
  const text = typeof raw === "string" ? raw.trim() : "";
  if (!text) return null;
  try {
    const url = new URL(text);
    if (url.protocol !== "https:") return null;
    return url.origin;
  } catch {
    return null;
  }
}

async function verifySupabaseJwtRemote(token, requestOptions) {
  const baseUrl = normalizeSupabaseUrl(SUPABASE_URL);
  if (!baseUrl || !SUPABASE_AUTH_API_KEY) {
    return buildJwtAuthResult({ provided: true, valid: false, reason: "remote_verify_unconfigured" });
  }
  const { fetchImpl = globalThis.fetch, ...fetchOptions } = requestOptions || {};
  let response;
  try {
    response = await fetchImpl(baseUrl + "/auth/v1/user", {
      ...fetchOptions,
      method: "GET",
      headers: {
        apikey: SUPABASE_AUTH_API_KEY,
        authorization: "Bearer " + token,
      },
    });
  } catch {
    return buildJwtAuthResult({ provided: true, valid: false, reason: "remote_verify_failed" });
  }
  if (!response || !response.ok) {
    return buildJwtAuthResult({ provided: true, valid: false, reason: response?.status >= 500 || response?.status === 429 ? "remote_verify_failed" : "remote_verify_rejected" });
  }
  let user;
  try {
    user = await response.json();
  } catch {
    return buildJwtAuthResult({ provided: true, valid: false, reason: "remote_verify_invalid_response" });
  }
  const userId = typeof user?.id === "string" ? user.id.trim() : "";
  if (!userId) {
    return buildJwtAuthResult({ provided: true, valid: false, reason: "missing_sub" });
  }
  return {
    provided: true,
    valid: true,
    userId,
    reason: "ok",
    user: { id: userId, sub: userId, email: typeof user.email === "string" ? user.email : undefined, claims: user },
  };
}

function parseJwksKeys(jwks) {
  const keys = new Map();
  if (!Array.isArray(jwks) || jwks.length > JWKS_MAX_KEYS) return null;
  for (const jwk of jwks) {
    if (!jwk || typeof jwk !== "object" || typeof jwk.kid !== "string" || !VALID_KID_RE.test(jwk.kid)) continue;
    if (jwk.use && jwk.use !== "sig") continue;
    let alg = null;
    if (jwk.kty === "EC" && jwk.crv === "P-256" && (!jwk.alg || jwk.alg === "ES256")) {
      alg = "ES256";
    } else if (jwk.kty === "RSA" && (!jwk.alg || jwk.alg === "RS256")) {
      alg = "RS256";
    }
    if (!alg) continue;
    try {
      const key = crypto.createPublicKey({ key: jwk, format: "jwk" });
      keys.set(jwk.kid, { key, alg });
    } catch {
      // Ignore malformed individual keys while preserving valid ones.
    }
  }
  return keys;
}

async function fetchJwksKeys(baseUrl, fetchImpl) {
  let response;
  try {
    response = await fetchImpl(`${baseUrl}/auth/v1/.well-known/jwks.json`, {
      method: "GET",
      headers: { accept: "application/json" },
      redirect: "error",
      signal: AbortSignal.timeout(JWKS_TIMEOUT_MS),
    });
  } catch {
    return null;
  }
  if (!response || !response.ok) return null;
  const contentLength = Number(response.headers?.get?.("content-length"));
  if (Number.isFinite(contentLength) && contentLength > JWKS_MAX_BYTES) return null;
  let text;
  try {
    text = typeof response.text === "function" ? await response.text() : JSON.stringify(await response.json());
  } catch {
    return null;
  }
  if (typeof text !== "string" || Buffer.byteLength(text, "utf8") > JWKS_MAX_BYTES) return null;
  try {
    const parsed = JSON.parse(text);
    return parseJwksKeys(parsed?.keys);
  } catch {
    return null;
  }
}

async function loadJwksKeys(baseUrl, { forceRefresh = false, fetchImpl = globalThis.fetch, now = Date.now } = {}) {
  if (!baseUrl || typeof fetchImpl !== "function") return null;
  const currentMs = now();
  let entry = jwksCacheByUrl.get(baseUrl);
  if (!forceRefresh && entry?.keys && currentMs < entry.expiresAt) {
    return entry.keys;
  }
  if (forceRefresh && entry?.keys && currentMs < entry.expiresAt && (currentMs - entry.fetchedAt) < JWKS_REFRESH_MIN_INTERVAL_MS) {
    return entry.keys;
  }
  if (entry?.inFlight) {
    return await entry.inFlight;
  }
  const promise = (async () => {
    const keys = await fetchJwksKeys(baseUrl, fetchImpl);
    const finishedMs = now();
    if (keys) {
      jwksCacheByUrl.set(baseUrl, {
        keys,
        expiresAt: finishedMs + JWKS_CACHE_TTL_MS,
        fetchedAt: finishedMs,
        inFlight: null,
      });
      return keys;
    }
    const existing = jwksCacheByUrl.get(baseUrl);
    if (existing && existing.inFlight === promise) {
      existing.inFlight = null;
    }
    return null;
  })();
  jwksCacheByUrl.set(baseUrl, {
    keys: entry?.keys || null,
    expiresAt: entry?.expiresAt || 0,
    fetchedAt: entry?.fetchedAt || 0,
    inFlight: promise,
  });
  return await promise;
}

function verifyJwksSignature({ alg, keyEntry, signingInput, signatureSegment }) {
  let signature;
  try {
    signature = Buffer.from(signatureSegment, "base64url");
  } catch {
    return false;
  }
  if (!signature.length) return false;
  try {
    if (alg === "ES256") {
      return crypto.verify("sha256", Buffer.from(signingInput, "utf8"), { key: keyEntry.key, dsaEncoding: "ieee-p1363" }, signature);
    }
    if (alg === "RS256") {
      return crypto.verify("sha256", Buffer.from(signingInput, "utf8"), keyEntry.key, signature);
    }
    return false;
  } catch {
    return false;
  }
}

const AUTH_VERIFY_SLOW_MS = 25;
let authVerifyModeLogged = false;
const logAuthTiming = (start, mode = "local") => {
  const ms = Date.now() - start;
  if (!authVerifyModeLogged) {
    klog("auth_verify_mode", { mode });
    authVerifyModeLogged = true;
  }
  if (ms >= AUTH_VERIFY_SLOW_MS) {
    klog("auth_verify_ms", { mode, ms, thresholdMs: AUTH_VERIFY_SLOW_MS });
  }
};
const verifySupabaseJwt = async (token, { allowDeleting = false, fetchImpl = globalThis.fetch, now = Date.now } = {}) => {
  const start = Date.now();
  const finish = async (result, mode = "local") => {
    logAuthTiming(start, mode);
    if (result.valid && accountDeletionEnabled() && !allowDeleting) {
      try { await beginSql((tx) => assertAccountActiveUnlocked(tx, result.userId)); }
      catch { return buildJwtAuthResult({ provided:true,valid:false,reason:'account_not_active' }); }
    }
    return result;
  };
  const finishRemote = async () => finish(await verifySupabaseJwtRemote(token, fetchImpl === globalThis.fetch ? undefined : { fetchImpl }), "remote");
  if (!token) {
    return finish(buildJwtAuthResult({ provided: false, valid: false, reason: "missing_token" }));
  }

  const parts = token.split(".");
  if (parts.length !== 3) {
    return finish(buildJwtAuthResult({ provided: true, valid: false, reason: "malformed_token" }));
  }
  const [headerSegment, payloadSegment, signatureSegment] = parts;
  if (!headerSegment || !payloadSegment || !signatureSegment) {
    return finish(buildJwtAuthResult({ provided: true, valid: false, reason: "malformed_token" }));
  }

  const header = decodeBase64UrlJson(headerSegment);
  const payload = decodeBase64UrlJson(payloadSegment);
  if (!header || typeof header !== "object" || !payload || typeof payload !== "object") {
    return finish(buildJwtAuthResult({ provided: true, valid: false, reason: "invalid_encoding" }));
  }

  const alg = header.alg;
  if (typeof alg !== "string" || !alg || alg === "none") {
    return finish(buildJwtAuthResult({ provided: true, valid: false, reason: "unsupported_alg" }));
  }

  const nowSec = Math.floor(now() / 1000);
  const validateTimesAndSub = () => {
    if (!Number.isFinite(payload.exp)) {
      return buildJwtAuthResult({ provided: true, valid: false, reason: "missing_exp" });
    }
    if (Number(payload.exp) <= nowSec) {
      return buildJwtAuthResult({ provided: true, valid: false, reason: "expired" });
    }
    if (Number.isFinite(payload.nbf) && Number(payload.nbf) > nowSec) {
      return buildJwtAuthResult({ provided: true, valid: false, reason: "not_yet_valid" });
    }
    const userId = typeof payload.sub === "string" ? payload.sub.trim() : null;
    if (!userId) {
      return buildJwtAuthResult({ provided: true, valid: false, reason: "missing_sub" });
    }
    return buildJwtAuthResult({ provided: true, valid: true, userId, reason: "ok", payload });
  };

  if (alg === "HS256" || alg === "HS512") {
    if (!SUPABASE_JWT_SECRET) {
      if (!jwtSecretMissingLogged) {
        jwtSecretMissingLogged = true;
        klog("auth_jwt_secret_missing", {});
      }
      return hasRemoteJwtVerifier()
        ? finishRemote()
        : finish(buildJwtAuthResult({ provided: true, valid: false, reason: "missing_jwt_secret" }));
    }
    const hmacAlg = alg === "HS512" ? "sha512" : "sha256";
    const expectedSig = crypto.createHmac(hmacAlg, SUPABASE_JWT_SECRET)
      .update(`${headerSegment}.${payloadSegment}`)
      .digest("base64url");
    if (!safeCompareBase64Url(signatureSegment, expectedSig)) {
      return finish(buildJwtAuthResult({ provided: true, valid: false, reason: "invalid_signature" }));
    }
    return finish(validateTimesAndSub());
  }

  if (JWKS_ALGS.has(alg)) {
    const baseUrl = normalizeSupabaseUrl(SUPABASE_URL);
    const kid = typeof header.kid === "string" && VALID_KID_RE.test(header.kid) ? header.kid : null;
    if (baseUrl && kid) {
      let keys = await loadJwksKeys(baseUrl, { forceRefresh: false, fetchImpl, now });
      let keyEntry = keys?.get(kid) || null;
      if (keys && !keyEntry) {
        keys = await loadJwksKeys(baseUrl, { forceRefresh: true, fetchImpl, now });
        keyEntry = keys?.get(kid) || null;
      }
      if (keyEntry) {
        if (keyEntry.alg !== alg) {
          return finish(buildJwtAuthResult({ provided: true, valid: false, reason: "unsupported_alg" }));
        }
        if (!verifyJwksSignature({ alg, keyEntry, signingInput: `${headerSegment}.${payloadSegment}`, signatureSegment })) {
          return finish(buildJwtAuthResult({ provided: true, valid: false, reason: "invalid_signature" }));
        }
        const expectedIssuer = SUPABASE_JWT_ISSUER || `${baseUrl}/auth/v1`;
        if (payload.iss !== expectedIssuer) {
          return finish(buildJwtAuthResult({ provided: true, valid: false, reason: "invalid_issuer" }));
        }
        const audOk = payload.aud === "authenticated" || (Array.isArray(payload.aud) && payload.aud.includes("authenticated"));
        if (!audOk) {
          return finish(buildJwtAuthResult({ provided: true, valid: false, reason: "invalid_audience" }));
        }
        return finish(validateTimesAndSub());
      }
    }
    return hasRemoteJwtVerifier()
      ? finishRemote()
      : finish(buildJwtAuthResult({ provided: true, valid: false, reason: kid ? "unknown_kid" : "unsupported_alg" }));
  }

  return hasRemoteJwtVerifier()
    ? finishRemote()
    : finish(buildJwtAuthResult({ provided: true, valid: false, reason: "unsupported_alg" }));
};

async function executeSql(query, params = []) {
  const db = getSql();
  if (!db) {
    klog("chips_sql_config_missing", { hasDbUrl: !!SUPABASE_DB_URL });
    throw new Error("Supabase DB connection not configured (SUPABASE_DB_URL missing)");
  }

  try {
    const rows = await db.unsafe(query, params);

    if (Array.isArray(rows)) {
      return rows.map(normalizeRow);
    }

    return rows;
  } catch (error) {
    klog("chips_sql_error", {
      message: error?.message || "sql_failed",
      code: error?.code,
      detail: error?.detail,
      hint: error?.hint,
      constraint: error?.constraint,
      schema: error?.schema,
      table: error?.table,
    });
    throw error;
  }
}

async function beginSql(fn) {
  const db = getSql();
  if (!db) {
    throw new Error("Supabase DB connection not configured (SUPABASE_DB_URL missing)");
  }
  return await db.begin(fn);
}

async function closeSql() {
  if (sqlClient && typeof sqlClient.end === "function") {
    const current = sqlClient;
    sqlClient = null;
    sqlInitLogged = false;
    try {
      await current.end({ timeout: 5 });
    } catch {
      // Fallback for postgres client versions that don't support options
      await current.end();
    }
  }
}

export {
  baseHeaders,
  clearJwksCache,
  corsHeaders,
  executeSql,
  closeSql,
  extractBearerToken,
  klog,
  verifySupabaseJwt,
  verifySupabaseJwtRemote,
  beginSql,
};
