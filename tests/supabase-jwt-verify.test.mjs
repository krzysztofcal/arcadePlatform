import assert from "node:assert/strict";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { createSupabaseJwt, withEnv } from "./helpers/xp-test-helpers.mjs";

const secret = "test_supabase_jwt_secret_12345678901234567890";
const moduleUrl = pathToFileURL(path.resolve("netlify/functions/_shared/supabase-admin.mjs")).href;

const loadVerify = async () => {
  const mod = await import(`${moduleUrl}?cache=${Date.now()}`);
  return mod.verifySupabaseJwt;
};

const run = async () => {
  await withEnv({ SUPABASE_JWT_SECRET: secret }, async () => {
    const verifySupabaseJwt = await loadVerify();
    const result = await verifySupabaseJwt("");
    assert.equal(result.provided, false);
    assert.equal(result.valid, false);
    assert.equal(result.reason, "missing_token");
  });

  await withEnv({ SUPABASE_JWT_SECRET: secret }, async () => {
    const verifySupabaseJwt = await loadVerify();
    const result = await verifySupabaseJwt("abc");
    assert.equal(result.provided, true);
    assert.equal(result.valid, false);
    assert.equal(result.reason, "malformed_token");
  });

  await withEnv({ SUPABASE_JWT_SECRET: secret }, async () => {
    const verifySupabaseJwt = await loadVerify();
    const token = createSupabaseJwt({ sub: "user-1", secret, alg: "none" });
    const result = await verifySupabaseJwt(token);
    assert.equal(result.provided, true);
    assert.equal(result.valid, false);
    assert.equal(result.reason, "unsupported_alg");
  });

  await withEnv({ SUPABASE_JWT_SECRET: secret, SUPABASE_URL: "https://stageabc.supabase.co", SUPABASE_SERVICE_ROLE_KEY: "service-role" }, async () => {
    const previousFetch = globalThis.fetch;
    let receivedAuthorization = null;
    globalThis.fetch = async (url, options) => {
      assert.equal(url, "https://stageabc.supabase.co/auth/v1/user");
      assert.equal(options.headers.apikey, "service-role");
      receivedAuthorization = options.headers.authorization;
      return { ok: true, json: async () => ({ id: "remote-user-1", email: "remote.test" }) };
    };
    try {
      const verifySupabaseJwt = await loadVerify();
      const token = createSupabaseJwt({ sub: "ignored-local-sub", secret, alg: "ES256" });
      const result = await verifySupabaseJwt(token);
      assert.equal(result.valid, true);
      assert.equal(result.userId, "remote-user-1");
      assert.equal(result.user?.email, "remote.test");
      assert.equal(receivedAuthorization, "Bearer " + token);
    } finally {
      globalThis.fetch = previousFetch;
    }
  });

  await withEnv({ SUPABASE_JWT_SECRET: secret }, async () => {
    const verifySupabaseJwt = await loadVerify();
    const token = createSupabaseJwt({ sub: "user-abc", secret });
    const result = await verifySupabaseJwt(token);
    assert.equal(result.valid, true);
    assert.equal(result.userId, "user-abc");
    assert.equal(result.user?.id, "user-abc");
    assert.equal(result.user?.sub, "user-abc");
  });

  await withEnv({ SUPABASE_JWT_SECRET: secret, ACCOUNT_DELETION_ENABLED: "0" }, async () => {
    const verify = await loadVerify();
    const {createProfilePublicHandler}=await import('../netlify/functions/profile-public.mjs');
    const {createXpLeaderboardHandler}=await import('../netlify/functions/xp-leaderboard.mjs');
    const userId='00000000-0000-4000-8000-000000000001';let reads=0;
    const handlers=[
      createProfilePublicHandler({verifySupabaseJwt:verify,env:{PUBLIC_PROFILES_ENABLED:'1'},publicProfilesSwitch:async()=>true,allowPublicRead:async()=>true,findPublicProfile:async()=>{reads++;return {userId,handle:'test-player',displayName:'Test Player',avatarVariant:'fox-blue'};},getUserXpTotal:async()=>0}),
      createXpLeaderboardHandler({verifySupabaseJwt:verify,leaderboardEnabled:()=>true,leaderboardSwitch:async()=>true,allowLeaderboardRead:async()=>true,readLeaderboardPage:async()=>{reads++;return {response:{rows:[]},diagnostics:{publicRows:0}};}})
    ];
    const cases=[['',401],['malformed',401],[createSupabaseJwt({sub:userId,secret,expOffsetSec:-1}),401],[createSupabaseJwt({sub:userId,secret:'another-project-secret'}),401],[createSupabaseJwt({sub:userId,secret}),200]];
    for(const [index,handler] of handlers.entries())for(const [token,status] of cases){
      const before=reads;const response=await handler({httpMethod:'GET',headers:{authorization:token?'Bearer '+token:''},queryStringParameters:index===0?{handle:'test-player'}:{}});
      assert.equal(response.statusCode,status);assert.equal(response.headers['cache-control'],'no-store');assert.equal(reads-before,status===200?1:0);
    }
  });

  // B2: JWKS local verification with module-level key cache, TTL expiry, security checks, and unknown-kid remote fallback.
  await withEnv({ SUPABASE_URL: "https://jwksstage.supabase.co", SUPABASE_SERVICE_ROLE_KEY: "service-role", ACCOUNT_DELETION_ENABLED: "0" }, async () => {
    const crypto = await import("node:crypto");
    const mod = await import(`${moduleUrl}?jwks=${Date.now()}`);
    mod.clearJwksCache();
    const ec = crypto.generateKeyPairSync("ec", { namedCurve: "P-256" });
    const jwk = { ...ec.publicKey.export({ format: "jwk" }), kid: "kid-ec-1", use: "sig", alg: "ES256" };
    const signEs256 = (payload, header = { alg: "ES256", typ: "JWT", kid: "kid-ec-1" }) => {
      const h = Buffer.from(JSON.stringify(header)).toString("base64url");
      const p = Buffer.from(JSON.stringify(payload)).toString("base64url");
      const sig = crypto.sign("sha256", Buffer.from(`${h}.${p}`), { key: ec.privateKey, dsaEncoding: "ieee-p1363" }).toString("base64url");
      return `${h}.${p}.${sig}`;
    };
    let clockMs = 1_700_000_000_000;
    const now = () => clockMs;
    const calls = [];
    const fetchImpl = async (url) => {
      calls.push(url);
      if (url === "https://jwksstage.supabase.co/auth/v1/.well-known/jwks.json") {
        return { ok: true, headers: new Headers(), text: async () => JSON.stringify({ keys: [jwk] }) };
      }
      if (url === "https://jwksstage.supabase.co/auth/v1/user") {
        return { ok: true, json: async () => ({ id: "remote-fallback-user" }) };
      }
      throw new Error("unexpected url: " + url);
    };
    const baseClaims = () => ({
      sub: "jwks-user-1",
      iss: "https://jwksstage.supabase.co/auth/v1",
      aud: "authenticated",
      exp: Math.floor(clockMs / 1000) + 300,
    });

    // 1. Cold miss fetches JWKS once.
    const res1 = await mod.verifySupabaseJwt(signEs256(baseClaims()), { fetchImpl, now });
    assert.equal(res1.valid, true);
    assert.equal(res1.userId, "jwks-user-1");
    assert.deepEqual(calls, ["https://jwksstage.supabase.co/auth/v1/.well-known/jwks.json"]);

    // 2. Warm hit reuses cached key with zero network calls.
    clockMs += 5 * 60 * 1000;
    const res2 = await mod.verifySupabaseJwt(signEs256(baseClaims()), { fetchImpl, now });
    assert.equal(res2.valid, true);
    assert.equal(calls.length, 1);

    // 3. Security checks: issuer, audience, expiry, algorithm pinning, bad signature (never calls remote).
    const badIss = await mod.verifySupabaseJwt(signEs256({ ...baseClaims(), iss: "https://evil.test/auth/v1" }), { fetchImpl, now });
    assert.equal(badIss.valid, false);
    assert.equal(badIss.reason, "invalid_issuer");

    const badAud = await mod.verifySupabaseJwt(signEs256({ ...baseClaims(), aud: "anon" }), { fetchImpl, now });
    assert.equal(badAud.valid, false);
    assert.equal(badAud.reason, "invalid_audience");

    const expired = await mod.verifySupabaseJwt(signEs256({ ...baseClaims(), exp: Math.floor(clockMs / 1000) - 10 }), { fetchImpl, now });
    assert.equal(expired.valid, false);
    assert.equal(expired.reason, "expired");

    const wrongAlg = await mod.verifySupabaseJwt(signEs256(baseClaims(), { alg: "RS256", typ: "JWT", kid: "kid-ec-1" }), { fetchImpl, now });
    assert.equal(wrongAlg.valid, false);
    assert.equal(wrongAlg.reason, "unsupported_alg");

    const validTok = signEs256(baseClaims());
    const badSigTok = validTok.slice(0, -4) + "AAAA";
    const badSig = await mod.verifySupabaseJwt(badSigTok, { fetchImpl, now });
    assert.equal(badSig.valid, false);
    assert.equal(badSig.reason, "invalid_signature");
    assert.equal(calls.length, 1, "security rejections and bad sig must not hit network");

    // 4. Unknown kid falls back to remote /auth/v1/user (respecting refresh cooldown).
    const unknownKidTok = signEs256(baseClaims(), { alg: "ES256", typ: "JWT", kid: "kid-unknown" });
    const unknownRes = await mod.verifySupabaseJwt(unknownKidTok, { fetchImpl, now });
    assert.equal(unknownRes.valid, true);
    assert.equal(unknownRes.userId, "remote-fallback-user");
    assert.equal(calls.at(-1), "https://jwksstage.supabase.co/auth/v1/user");

    // 5. After TTL expiry, next call refreshes JWKS once.
    const callsBeforeExpiry = calls.length;
    clockMs += 11 * 60 * 1000;
    const resAfterTtl = await mod.verifySupabaseJwt(signEs256(baseClaims()), { fetchImpl, now });
    assert.equal(resAfterTtl.valid, true);
    assert.equal(calls.length, callsBeforeExpiry + 1);
    assert.equal(calls.at(-1), "https://jwksstage.supabase.co/auth/v1/.well-known/jwks.json");

    // 6. Failed JWKS fetch (keys === null) goes straight to remote fallback without a second JWKS fetch.
    mod.clearJwksCache();
    const failCalls = [];
    const failFetchImpl = async (url) => {
      failCalls.push(url);
      if (url === "https://jwksstage.supabase.co/auth/v1/.well-known/jwks.json") {
        return { ok: false, status: 503, headers: new Headers() };
      }
      if (url === "https://jwksstage.supabase.co/auth/v1/user") {
        return { ok: true, json: async () => ({ id: "remote-after-jwks-fail" }) };
      }
      throw new Error("unexpected url: " + url);
    };
    const failRes = await mod.verifySupabaseJwt(signEs256(baseClaims()), { fetchImpl: failFetchImpl, now });
    assert.equal(failRes.valid, true);
    assert.equal(failRes.userId, "remote-after-jwks-fail");
    assert.deepEqual(failCalls, [
      "https://jwksstage.supabase.co/auth/v1/.well-known/jwks.json",
      "https://jwksstage.supabase.co/auth/v1/user",
    ]);
  });
};

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
