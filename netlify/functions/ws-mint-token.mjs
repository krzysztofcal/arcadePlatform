import { createHmac, timingSafeEqual } from "node:crypto";
import { buildApiCorsPolicy, buildCorsHeaders } from "./_shared/api-cors.mjs";
import { withLegacyHandler } from "./_shared/with-legacy-handler.mjs";

function klog(kind, data) {
  const payload = data && typeof data === "object" ? ` ${JSON.stringify(data)}` : "";
  process.stdout.write(`[klog] ${kind}${payload}\n`);
}

function baseHeaders() {
  return {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
  };
}

function corsHeaders(origin, env = process.env) {
  const policy = buildApiCorsPolicy({ configuredOrigins: env.XP_CORS_ALLOW });
  if (policy.invalidConfiguredOriginCount > 0) {
    klog("api_cors_config_invalid", { context: policy.buildContext, invalidOriginCount: policy.invalidConfiguredOriginCount });
  }
  return buildCorsHeaders({
    origin,
    policy,
    methods: "POST,OPTIONS",
    allowedHeaders: "authorization, content-type",
    credentials: true,
    baseHeaders: baseHeaders(),
  });
}

function extractBearerToken(headers) {
  const headerValue = headers?.authorization || headers?.Authorization || headers?.AUTHORIZATION;
  if (!headerValue || typeof headerValue !== "string") return null;
  const match = /^Bearer\s+(.+)$/i.exec(headerValue.trim());
  return match ? match[1].trim() : null;
}

function decodeBase64UrlJson(segment) {
  if (!segment) return null;
  try {
    return JSON.parse(Buffer.from(segment, "base64url").toString("utf8"));
  } catch {
    return null;
  }
}

function safeCompareBase64Url(a, b) {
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
  return timingSafeEqual(left, right);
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

function resolveSupabaseAuthApiKey(env) {
  return env.SUPABASE_SERVICE_ROLE_KEY || env.SUPABASE_ANON_KEY || env.SUPABASE_ANON_KEY_V2 || "";
}

function hasRemoteJwtVerifier(env) {
  return !!(normalizeSupabaseUrl(env.SUPABASE_URL || env.SUPABASE_URL_V2 || "") && resolveSupabaseAuthApiKey(env));
}

async function verifySupabaseJwtRemote(token, env) {
  const baseUrl = normalizeSupabaseUrl(env.SUPABASE_URL || env.SUPABASE_URL_V2 || "");
  const apiKey = resolveSupabaseAuthApiKey(env);
  if (!baseUrl || !apiKey) {
    return { valid: false, userId: null, reason: "remote_verify_unconfigured" };
  }

  let response;
  try {
    response = await fetch(baseUrl + "/auth/v1/user", {
      method: "GET",
      headers: {
        apikey: apiKey,
        authorization: "Bearer " + token,
      },
    });
  } catch {
    return { valid: false, userId: null, reason: "remote_verify_failed" };
  }

  if (!response || !response.ok) {
    return { valid: false, userId: null, reason: "remote_verify_rejected" };
  }

  let user;
  try {
    user = await response.json();
  } catch {
    return { valid: false, userId: null, reason: "remote_verify_invalid_response" };
  }

  const userId = typeof user?.id === "string" ? user.id.trim() : "";
  if (!userId) {
    return { valid: false, userId: null, reason: "missing_sub" };
  }

  return { valid: true, userId, reason: "ok" };
}

async function verifySupabaseJwt(token, env = process.env) {
  if (!token) {
    return { valid: false, userId: null, reason: "missing_token" };
  }
  const secret = env.SUPABASE_JWT_SECRET || env.SUPABASE_JWT_SECRET_V2 || "";
  if (!secret) {
    return hasRemoteJwtVerifier(env)
      ? verifySupabaseJwtRemote(token, env)
      : { valid: false, userId: null, reason: "missing_jwt_secret" };
  }

  const [headerSegment, payloadSegment, signatureSegment] = token.split(".");
  if (!headerSegment || !payloadSegment || !signatureSegment) {
    return { valid: false, userId: null, reason: "malformed_token" };
  }

  const header = decodeBase64UrlJson(headerSegment);
  const payload = decodeBase64UrlJson(payloadSegment);
  if (!header || !payload) {
    return { valid: false, userId: null, reason: "invalid_encoding" };
  }

  if (header.alg !== "HS256") {
    return hasRemoteJwtVerifier(env)
      ? verifySupabaseJwtRemote(token, env)
      : { valid: false, userId: null, reason: "unsupported_alg" };
  }

  const expectedSig = createHmac("sha256", secret)
    .update(`${headerSegment}.${payloadSegment}`)
    .digest("base64url");
  if (!safeCompareBase64Url(signatureSegment, expectedSig)) {
    return { valid: false, userId: null, reason: "invalid_signature" };
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (!Number.isFinite(payload.exp) || Number(payload.exp) <= nowSec) {
    return { valid: false, userId: null, reason: "expired" };
  }

  const userId = typeof payload.sub === "string" ? payload.sub.trim() : "";
  if (!userId) {
    return { valid: false, userId: null, reason: "missing_sub" };
  }

  return { valid: true, userId, reason: "ok" };
}

function getHeader(headers, key) {
  if (!headers || typeof headers !== "object") return undefined;
  return headers[key] ?? headers[key.toLowerCase()] ?? headers[key.toUpperCase()];
}

function parseJsonBody(rawBody) {
  if (rawBody == null || rawBody === "") {
    return { ok: true, value: {} };
  }
  if (typeof rawBody !== "string") {
    return { ok: false };
  }
  try {
    const parsed = JSON.parse(rawBody);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return { ok: false };
    }
    return { ok: true, value: parsed };
  } catch {
    return { ok: false };
  }
}

function toBase64UrlJson(value) {
  return Buffer.from(JSON.stringify(value), "utf8").toString("base64url");
}

function signWsToken({ sub, secret, ttlSec }) {
  const nowSec = Math.floor(Date.now() / 1000);
  const header = { alg: "HS256", typ: "JWT" };
  const payload = {
    sub,
    iat: nowSec,
    exp: nowSec + ttlSec,
  };
  const encodedHeader = toBase64UrlJson(header);
  const encodedPayload = toBase64UrlJson(payload);
  const data = `${encodedHeader}.${encodedPayload}`;
  const signature = createHmac("sha256", secret).update(data).digest("base64url");
  return `${data}.${signature}`;
}

function resolveMintSecret(env) {
  if (typeof env.WS_AUTH_HS256_SECRET === "string" && env.WS_AUTH_HS256_SECRET.length > 0) {
    return env.WS_AUTH_HS256_SECRET;
  }
  if (typeof env.WS_AUTH_TEST_SECRET === "string" && env.WS_AUTH_TEST_SECRET.length > 0) {
    return env.WS_AUTH_TEST_SECRET;
  }
  return null;
}

function resolveTtlSec(env) {
  const parsed = Number(env.WS_MINT_TTL_SEC || "300");
  if (!Number.isFinite(parsed) || parsed <= 0) return 300;
  return Math.min(3600, Math.floor(parsed));
}

function invalidRequest(headers) {
  return { statusCode: 400, headers, body: JSON.stringify({ error: "invalid_request" }) };
}

async function handler(event) {
  if (process.env.WS_MINT_ENABLED === "0") {
    return { statusCode: 503, headers: baseHeaders(), body: JSON.stringify({ error: "disabled" }) };
  }

  const origin = getHeader(event.headers, "origin");
  const originCors = corsHeaders(origin);
  const optionsHeaders = originCors || baseHeaders();

  if (event.httpMethod === "OPTIONS") {
    if (origin && !originCors) {
      return { statusCode: 403, headers: baseHeaders(), body: JSON.stringify({ error: "forbidden_origin" }) };
    }
    return { statusCode: 204, headers: optionsHeaders, body: "" };
  }

  if (event.httpMethod !== "POST") {
    return { statusCode: 405, headers: optionsHeaders, body: JSON.stringify({ error: "method_not_allowed" }) };
  }

  const mintSecret = resolveMintSecret(process.env);
  if (!mintSecret) {
    klog("ws_mint_token_unconfigured", { hasAuthSecret: false });
    return { statusCode: 500, headers: optionsHeaders, body: JSON.stringify({ error: "server_error" }) };
  }

  const adminHeader = getHeader(event.headers, "x-ws-mint-secret");
  const hasAdminHeader = typeof adminHeader === "string" && adminHeader.length > 0;
  const adminSecret = process.env.WS_MINT_ADMIN_SECRET;
  const bodyParsed = parseJsonBody(event.body);
  if (!bodyParsed.ok) {
    return invalidRequest(optionsHeaders);
  }

  const expiresInSec = resolveTtlSec(process.env);

  if (hasAdminHeader) {
    if (typeof adminSecret !== "string" || adminSecret.length < 16 || adminHeader !== adminSecret) {
      klog("ws_mint_token_admin_unauthorized", { hasAdminSecret: !!adminSecret });
      return { statusCode: 401, headers: optionsHeaders, body: JSON.stringify({ error: "unauthorized" }) };
    }

    const subRaw = bodyParsed.value.sub;
    const sub = typeof subRaw === "string" ? subRaw.trim() : "";
    if (!sub || sub.length > 128) {
      return invalidRequest(optionsHeaders);
    }

    const token = signWsToken({ sub, secret: mintSecret, ttlSec: expiresInSec });
    return {
      statusCode: 200,
      headers: optionsHeaders,
      body: JSON.stringify({ ok: true, token, userId: sub, mode: "admin", expiresInSec }),
    };
  }

  if (!origin || !originCors) {
    return { statusCode: 403, headers: baseHeaders(), body: JSON.stringify({ error: "forbidden_origin" }) };
  }

  const token = extractBearerToken(event.headers);
  const auth = await verifySupabaseJwt(token);
  if (!auth.valid || !auth.userId) {
    klog("ws_mint_token_user_unauthorized", { reason: auth.reason || "invalid" });
    return { statusCode: 401, headers: originCors, body: JSON.stringify({ error: "unauthorized" }) };
  }

  const userId = auth.userId;
  if (process.env.ACCOUNT_DELETION_ENABLED === '1') {
    try {
      const apiUrl = String(process.env.SUPABASE_URL || process.env.SUPABASE_URL_V2 || '').replace(/\/$/, '');
      const key = process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY_V2 || process.env.SUPABASE_SERVICE_ROLE_KEY;
      const activeResponse = await fetch(apiUrl + '/rest/v1/rpc/account_is_active', {
        method:'POST', headers:{apikey:key,authorization:'Bearer ' + token,'content-type':'application/json'},
        body:'{}', signal:AbortSignal.timeout(10000)
      });
      if (!activeResponse.ok || await activeResponse.json() !== true) throw new Error('inactive');
    } catch { return { statusCode:403,headers:originCors,body:JSON.stringify({error:'account_not_active'}) }; }
  }

  const wsToken = signWsToken({ sub: userId, secret: mintSecret, ttlSec: expiresInSec });
  return {
    statusCode: 200,
    headers: originCors,
    body: JSON.stringify({ ok: true, token: wsToken, userId, mode: "user", expiresInSec }),
  };
}
export { handler as legacyHandler };

export default withLegacyHandler(handler);
