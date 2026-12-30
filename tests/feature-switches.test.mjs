import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { PGlite } from "@electric-sql/pglite";

process.env.XP_TEST_MODE = "1";
process.env.XP_CORS_ALLOW = process.env.XP_CORS_ALLOW || "https://play.kcswh.pl,https://arcade.test";

const { FEATURE_SWITCH_NAMES, createFeatureSwitches } = await import("../netlify/functions/_shared/feature-switches.mjs");
const { createProfilePublicHandler } = await import("../netlify/functions/profile-public.mjs");
const { createXpLeaderboardHandler } = await import("../netlify/functions/xp-leaderboard.mjs");
const { createXpLeaderboardMeHandler } = await import("../netlify/functions/xp-leaderboard-me.mjs");
const { createPlaySupportClientEntry } = await import("../netlify/functions/_shared/play-support-stage-client.mjs");
const { PLAY_SUPPORT_PRODUCTION_ORIGIN, PLAY_SUPPORT_PRODUCTION_SUPABASE_URL } = await import("../netlify/functions/_shared/play-support-production-runtime.mjs");
const { PLAY_SUPPORT_STAGE_CA } = await import("../netlify/functions/_shared/play-support-stage-ca.mjs");
const {
  applyFeatureSwitch,
  parseFeatureSwitchDbUrl,
  runFeatureSwitchCli,
  validateFeatureSwitchRequest,
  verifyOwnerApproval,
} = await import("../scripts/ops/feature-switch.mjs");

const USER_ID = "00000000-0000-4000-8000-000000000001";
const SITE_ID = "f7e19a84-28f7-41f7-978a-f3b4552a404d";

test("reader caches all allowlisted switches in one query, coalesces misses, and fails closed", async () => {
  let time = 100;
  let calls = 0;
  let mode = "all_on";
  const reader = createFeatureSwitches(async (query, params) => {
    calls += 1;
    assert.match(query, /from private\.feature_switches/);
    assert.deepEqual(params, [FEATURE_SWITCH_NAMES]);
    if (mode === "all_on") {
      return [
        { name: "poker_table_photos", enabled: true },
        { name: "play_sales", enabled: false },
        { name: "xp_leaderboard", enabled: true },
        { name: "public_profiles", enabled: true },
        { name: "facebook_photo", enabled: true },
      ];
    }
    if (mode === "malformed") {
      return [
        { name: "poker_table_photos", enabled: "true" },
        { name: "play_sales", enabled: 1 },
        { name: "xp_leaderboard", enabled: null },
        { name: "facebook_photo", enabled: "false" },
      ];
    }
    if (mode === "error") throw new Error("db_down");
    return null;
  }, () => time);

  // Unknown or prototype keys never trigger SQL and always fail closed.
  assert.equal(await reader.isEnabled("unknown_flag"), false);
  assert.equal(await reader.isEnabled("toString"), false);
  assert.equal(await reader.isEnabled(null), false);
  assert.equal(calls, 0);

  // Concurrent reads for multiple switch names coalesce to one SQL query.
  const results = await Promise.all([
    reader.isEnabled("poker_table_photos"),
    reader.isEnabled("play_sales"),
    reader.isEnabled("xp_leaderboard"),
    reader.isEnabled("public_profiles"),
    reader.isEnabled("facebook_photo"),
  ]);
  assert.deepEqual(results, [true, false, true, true, true]);
  assert.equal(calls, 1);

  // Cached for 30 s.
  time += 29_999;
  assert.equal(await reader.isEnabled("public_profiles"), true);
  assert.equal(calls, 1);

  // Expired after 30 s -> malformed values and missing rows fail closed.
  time += 1;
  mode = "malformed";
  assert.equal(await reader.isEnabled("poker_table_photos"), false);
  assert.equal(await reader.isEnabled("play_sales"), false);
  assert.equal(await reader.isEnabled("xp_leaderboard"), false);
  assert.equal(await reader.isEnabled("public_profiles"), false);
  assert.equal(await reader.isEnabled("facebook_photo"), false);
  assert.equal(calls, 2);

  // SQL error fails closed and caches failure for TTL window.
  time += 30_000;
  mode = "error";
  assert.equal(await reader.isEnabled("public_profiles"), false);
  assert.equal(await reader.isEnabled("facebook_photo"), false);
  assert.equal(await reader.isEnabled("xp_leaderboard"), false);
  assert.equal(calls, 3);
});

test("profile-public and xp-leaderboard gates enforce env ceiling first, then runtime switch", async () => {
  const getEvent = (queryStringParameters = { handle: "fox-1" }) => ({
    httpMethod: "GET",
    headers: { origin: "https://play.kcswh.pl", authorization: "Bearer token" },
    queryStringParameters,
  });

  // profile-public: env off skips switch; switch off returns 404 not_found without reading profile.
  let profileReads = 0;
  let switchReads = 0;
  const profileEnvOff = createProfilePublicHandler({
    env: { PUBLIC_PROFILES_ENABLED: "0" },
    verifySupabaseJwt: async () => ({ valid: true, userId: USER_ID }),
    publicProfilesSwitch: async () => { switchReads += 1; return true; },
    findPublicProfile: async () => { profileReads += 1; return null; },
    allowPublicRead: async () => true,
  });
  const envOffRes = await profileEnvOff(getEvent());
  assert.equal(envOffRes.statusCode, 404);
  assert.deepEqual(JSON.parse(envOffRes.body), { error: "not_found" });
  assert.equal(switchReads, 0);
  assert.equal(profileReads, 0);

  let switchState = false;
  const profileSwitchable = createProfilePublicHandler({
    env: { PUBLIC_PROFILES_ENABLED: "1" },
    verifySupabaseJwt: async () => ({ valid: true, userId: USER_ID }),
    publicProfilesSwitch: async () => {
      if (switchState === "throw") throw new Error("boom");
      return switchState;
    },
    findPublicProfile: async () => {
      profileReads += 1;
      return { userId: USER_ID, handle: "fox-1", displayName: "Fox", avatarVariant: "fox-blue" };
    },
    allowPublicRead: async () => true,
    getUserXpTotal: async () => 50,
    attachPublishedPhotos: async (list) => list,
    readPublicAchievements: async () => null,
  });
  const switchOffRes = await profileSwitchable(getEvent());
  assert.equal(switchOffRes.statusCode, 404);
  assert.deepEqual(JSON.parse(switchOffRes.body), { error: "not_found" });
  assert.equal(profileReads, 0);

  switchState = "throw";
  assert.equal((await profileSwitchable(getEvent())).statusCode, 404);
  assert.equal(profileReads, 0);

  switchState = true;
  assert.equal((await profileSwitchable(getEvent())).statusCode, 200);
  assert.equal(profileReads, 1);

  // xp-leaderboard and xp-leaderboard-me: same 404 not_found contract.
  let lbReads = 0;
  let lbEnvReads = 0;
  const lbHandler = createXpLeaderboardHandler({
    env: {},
    verifySupabaseJwt: async () => ({ valid: true, userId: USER_ID }),
    leaderboardEnabled: () => false,
    leaderboardSwitch: async () => { lbEnvReads += 1; return true; },
    readLeaderboardPage: async () => { lbReads += 1; return { response: { rows: [] }, diagnostics: { publicRows: 0 } }; },
  });
  assert.equal((await lbHandler(getEvent({}))).statusCode, 404);
  assert.equal(lbEnvReads, 0);

  let lbSwitch = false;
  const lbOnEnv = createXpLeaderboardHandler({
    verifySupabaseJwt: async () => ({ valid: true, userId: USER_ID }),
    leaderboardEnabled: () => true,
    leaderboardSwitch: async () => lbSwitch,
    allowLeaderboardRead: async () => true,
    readLeaderboardPage: async () => { lbReads += 1; return { response: { rows: [] }, diagnostics: { publicRows: 0 } }; },
  });
  const lbMeOnEnv = createXpLeaderboardMeHandler({
    verifySupabaseJwt: async () => ({ valid: true, userId: USER_ID }),
    leaderboardEnabled: () => true,
    leaderboardSwitch: async () => lbSwitch,
    allowLeaderboardRead: async () => true,
    readLeaderboardMe: async () => { lbReads += 1; return { response: { me: null }, diagnostics: { missingProfiles: 0 } }; },
  });

  const lbOffRes = await lbOnEnv(getEvent({}));
  const lbMeOffRes = await lbMeOnEnv(getEvent({}));
  assert.equal(lbOffRes.statusCode, 404);
  assert.deepEqual(JSON.parse(lbOffRes.body), { error: "not_found" });
  assert.equal(lbMeOffRes.statusCode, 404);
  assert.deepEqual(JSON.parse(lbMeOffRes.body), { error: "not_found" });
  assert.equal(lbReads, 0);

  lbSwitch = true;
  assert.equal((await lbOnEnv(getEvent({}))).statusCode, 200);
  assert.equal((await lbMeOnEnv(getEvent({}))).statusCode, 200);
  assert.equal(lbReads, 2);
});

test("play_sales switch only narrows Stage and Production sales and leaves restore unchanged", async () => {
  const beginBody = { action: "begin", sku: "supporter_gold", attemptId: USER_ID, attemptProof: "a".repeat(64) };
  const binding = "d".repeat(32);

  // Stage fixture
  const stageBuild = {
    context: "deploy-preview",
    deployId: "a".repeat(24),
    sha: "b".repeat(40),
    origin: `https://${"a".repeat(24)}--playkcswh.netlify.app`,
  };
  const stageCtx = { site: { id: SITE_ID }, deploy: { context: "deploy-preview", id: stageBuild.deployId } };
  let stageSwitch = false;
  let stageSwitchCalls = 0;
  let stageCheckouts = 0;
  const stageEnv = {
    SUPABASE_URL: "https://krydukthwdvccggbyjfw.supabase.co",
    PLAY_SUPPORT_STAGE_SOURCE_SHA: stageBuild.sha,
    PLAY_SUPPORT_STAGE_TEST_USER_IDS: USER_ID,
    PLAY_SUPPORT_STAGE_SALES_ENABLED: "0",
    PLAY_SUPPORT_STAGE_RUNNER_TOKEN: "a".repeat(64),
    PLAY_SUPPORT_STAGE_RUNNER_EXPIRES_AT_MS: String(Date.now() + 60_000),
    PLAY_SUPPORT_CAPABILITY_SIGNING_KEY: Buffer.alloc(32, 9).toString("base64"),
  };
  const stageIntent = createPlaySupportClientEntry("/.netlify/functions/play-support-intent", "intent", {
    target: stageBuild,
    env: stageEnv,
    playSalesEnabled: async () => {
      stageSwitchCalls += 1;
      if (typeof stageSwitch === "function") return stageSwitch();
      return stageSwitch;
    },
    verifyJwt: async () => ({ valid: true, userId: USER_ID, user: { claims: { aud: "authenticated", role: "authenticated" } } }),
    getRedis: async () => ({ get: async () => String(Date.now() + 25_000) }),
    createRuntime: () => ({
      beginSupportSql: async (fn) => fn({
        unsafe: async (sql) => {
          if (sql.includes("play_support_restore_binding")) return [{ binding }];
          stageCheckouts += 1;
          return [{ outcome: "AUTHORIZED", account_binding: binding, expires_at: new Date(Date.now() + 30_000) }];
        },
      }),
      codec: { encrypt: () => ({}), decrypt: () => "" },
      publisher: { readPurchase: async () => ({}) },
      store: { stageCheckoutSafe: async () => true },
    }),
  });
  const stageReq = (payload) => new Request(stageBuild.origin + "/.netlify/functions/play-support-intent", {
    method: "POST",
    headers: { Authorization: "Bearer jwt" },
    body: JSON.stringify(payload),
  });

  // Env off + switch on -> still disabled without calling switch.
  stageSwitch = true;
  assert.equal((await stageIntent(stageReq({ action: "status" }), stageCtx)).status, 403);
  assert.equal((await stageIntent(stageReq(beginBody), stageCtx)).status, 403);
  assert.equal(stageSwitchCalls, 0);

  // Env on + switch off -> status 403 SALES_DISABLED, begin 403, restore still 200.
  stageEnv.PLAY_SUPPORT_STAGE_SALES_ENABLED = "1";
  stageSwitch = false;
  const stageOffStatus = await stageIntent(stageReq({ action: "status" }), stageCtx);
  assert.equal(stageOffStatus.status, 403);
  assert.deepEqual(await stageOffStatus.json(), { outcome: "SALES_DISABLED" });
  const stageOffBegin = await stageIntent(stageReq(beginBody), stageCtx);
  assert.equal(stageOffBegin.status, 403);
  assert.equal(await stageOffBegin.text(), "");
  assert.equal((await stageIntent(stageReq({ action: "restore" }), stageCtx)).status, 200);
  assert.equal(stageCheckouts, 0);

  // canCheckout narrowing: gate passes, then switch flips off inside canCheckout -> 409 DENIED before checkout SQL.
  let stageGateStep = 0;
  stageSwitch = () => ++stageGateStep === 1;
  const narrowedBegin = await stageIntent(stageReq(beginBody), stageCtx);
  assert.equal(narrowedBegin.status, 409);
  assert.deepEqual(await narrowedBegin.json(), { outcome: "DENIED" });
  assert.equal(stageCheckouts, 0);

  // Both on -> begin AUTHORIZED.
  stageSwitch = true;
  const stageOk = await stageIntent(stageReq(beginBody), stageCtx);
  assert.equal(stageOk.status, 200);
  assert.equal((await stageOk.json()).outcome, "AUTHORIZED");

  // Production fixture
  const prodBuild = {
    context: "production",
    deployId: "c".repeat(24),
    sha: "f".repeat(40),
    origin: `https://${"c".repeat(24)}--playkcswh.netlify.app`,
  };
  const prodCtx = { site: { id: SITE_ID }, deploy: { context: "production", id: prodBuild.deployId, published: true } };
  const prodEnv = {
    SUPABASE_URL: PLAY_SUPPORT_PRODUCTION_SUPABASE_URL,
    PLAY_SUPPORT_DB_URL: "postgresql://play_support_writer.otbqfijerkieoxwpxjnm:secret@aws-1-eu-west-3.pooler.supabase.com:6543/postgres",
    PLAY_SUPPORT_DB_CA: PLAY_SUPPORT_STAGE_CA,
    PLAY_SUPPORT_PUBLISHER_CREDENTIALS: JSON.stringify({
      client_email: "prod-play@arcade-hub-prod.iam.gserviceaccount.com",
      private_key: generateKeyPairSync("rsa", { modulusLength: 2048 }).privateKey.export({ type: "pkcs8", format: "pem" }),
    }),
    PLAY_SUPPORT_TOKEN_KEYRING: JSON.stringify({ activeVersion: 1, keys: { 1: Buffer.alloc(32, 1).toString("base64") } }),
    PLAY_SUPPORT_CAPABILITY_SIGNING_KEY: Buffer.alloc(32, 9).toString("base64"),
    PLAY_SUPPORT_PUSH_SERVICE_ACCOUNT: "push@arcade-hub-prod.iam.gserviceaccount.com",
    PLAY_SUPPORT_PUSH_SUBSCRIPTION: "projects/arcade-hub-prod/subscriptions/play-prod",
    XP_REDIS_VERSION: "3",
    XP_REDIS_ENV: "prod",
    XP_KEY_NS: "kcswh:prod:xp:v3",
    UPSTASH_REDIS_REST_URL: "https://redis.invalid",
    UPSTASH_REDIS_REST_TOKEN: "token",
    PLAY_SUPPORT_PRODUCTION_SALES_ENABLED: "1",
  };
  let prodSwitch = false;
  let prodStopped = false;
  let limiterCalls = 0;
  let prodCheckouts = 0;
  const prodIntent = createPlaySupportClientEntry("/.netlify/functions/play-support-intent", "intent", {
    target: prodBuild,
    env: prodEnv,
    playSalesEnabled: async () => (typeof prodSwitch === "function" ? prodSwitch() : prodSwitch),
    verifyJwt: async () => ({ valid: true, userId: USER_ID, user: { claims: { aud: "authenticated", role: "authenticated" } } }),
    increment: async () => { limiterCalls += 1; return { count: limiterCalls, ttlSet: true }; },
    getRedis: async () => ({
      get: async (key) => {
        if (key === "kcswh:prod:play-support:sales-stop") return prodStopped ? "1" : null;
        return String(Date.now() + 60_000);
      },
    }),
    createRuntime: () => ({
      beginSupportSql: async (fn) => fn({
        unsafe: async (sql) => {
          if (sql.includes("play_support_restore_binding")) return [{ binding }];
          prodCheckouts += 1;
          return [{ outcome: "AUTHORIZED", account_binding: binding, expires_at: new Date(Date.now() + 30_000) }];
        },
      }),
      codec: { encrypt: () => ({}), decrypt: () => "" },
      publisher: { readPurchase: async () => ({}) },
      store: { stageCheckoutSafe: async () => true },
    }),
  });
  const prodReq = (payload) => new Request(PLAY_SUPPORT_PRODUCTION_ORIGIN + "/.netlify/functions/play-support-intent", {
    method: "POST",
    headers: { Authorization: "Bearer jwt" },
    body: JSON.stringify(payload),
  });

  // Switch off -> 403 SALES_DISABLED before limiter; restore still 200.
  const prodOffBegin = await prodIntent(prodReq(beginBody), prodCtx);
  assert.equal(prodOffBegin.status, 403);
  assert.deepEqual(await prodOffBegin.json(), { outcome: "SALES_DISABLED" });
  const prodOffStatus = await prodIntent(prodReq({ action: "status" }), prodCtx);
  assert.equal(prodOffStatus.status, 403);
  assert.deepEqual(await prodOffStatus.json(), { outcome: "SALES_DISABLED" });
  assert.equal(limiterCalls, 0);
  assert.equal((await prodIntent(prodReq({ action: "restore" }), prodCtx)).status, 200);
  assert.equal(prodCheckouts, 0);

  // Redis stop wins even when switch is on.
  prodSwitch = true;
  prodStopped = true;
  assert.equal((await prodIntent(prodReq(beginBody), prodCtx)).status, 403);
  assert.equal(prodCheckouts, 0);

  // canCheckout narrowing on Production: gate passes, then switch flips off inside canCheckout -> 403 SALES_DISABLED.
  prodStopped = false;
  let prodGateStep = 0;
  prodSwitch = () => ++prodGateStep === 1;
  const prodNarrowed = await prodIntent(prodReq(beginBody), prodCtx);
  assert.equal(prodNarrowed.status, 403);
  assert.deepEqual(await prodNarrowed.json(), { outcome: "SALES_DISABLED" });
  assert.equal(prodCheckouts, 0);

  // All gates open -> AUTHORIZED.
  prodSwitch = true;
  const prodOk = await prodIntent(prodReq(beginBody), prodCtx);
  assert.equal(prodOk.status, 200);
  assert.equal((await prodOk.json()).outcome, "AUTHORIZED");
});

test("scripts/ops/feature-switch.mjs validates inputs and runs atomic updates with PGlite + real migrations", async () => {
  const baseEnv = {
    GITHUB_EVENT_NAME: "workflow_dispatch",
    GITHUB_REPOSITORY: "krzysztofcal/arcadePlatform",
    GITHUB_REF: "refs/heads/main",
    GITHUB_RUN_ATTEMPT: "1",
    GITHUB_ACTOR: "arcade-code-agent[bot]",
    GITHUB_TRIGGERING_ACTOR: "arcade-code-agent[bot]",
    GITHUB_SHA: "a".repeat(40),
    FEATURE_SWITCH_TARGET: "stage",
    FEATURE_SWITCH_NAME: "public_profiles",
    FEATURE_SWITCH_ENABLED: "false",
    FEATURE_SWITCH_EXPECTED_REVISION: "1",
    FEATURE_SWITCH_REASON: "Verify Stage toggle for issue 1324",
    FEATURE_SWITCH_CONFIRMATION: "SWITCH stage public_profiles false 1",
  };

  const parsed = validateFeatureSwitchRequest(baseEnv);
  assert.equal(parsed.target, "stage");
  assert.equal(parsed.switchName, "public_profiles");
  assert.equal(parsed.enabled, false);
  assert.equal(parsed.expectedRevision, 1n);

  for (const [override, code] of [
    [{ GITHUB_REF: "refs/heads/feature" }, /unauthorized_dispatch/],
    [{ GITHUB_ACTOR: "other-user", GITHUB_TRIGGERING_ACTOR: "other-user" }, /unauthorized_dispatch/],
    [{ GITHUB_TRIGGERING_ACTOR: "krzysztofcal" }, /unauthorized_dispatch/],
    [{ GITHUB_RUN_ATTEMPT: "2" }, /unauthorized_dispatch/],
    [{ FEATURE_SWITCH_TARGET: "preview" }, /invalid_target/],
    [{ FEATURE_SWITCH_NAME: "chips_enabled" }, /unknown_switch/],
    [{ FEATURE_SWITCH_ENABLED: "1" }, /invalid_enabled/],
    [{ FEATURE_SWITCH_EXPECTED_REVISION: "0" }, /invalid_expected_revision/],
    [{ FEATURE_SWITCH_REASON: "too short" }, /invalid_reason/],
    [{ FEATURE_SWITCH_REASON: "line1\nline2 extra" }, /invalid_reason/],
    [{ FEATURE_SWITCH_CONFIRMATION: "SWITCH stage public_profiles false 2" }, /confirmation_mismatch/],
  ]) {
    assert.throws(() => validateFeatureSwitchRequest({ ...baseEnv, ...override }), code);
  }
  assert.throws(() => parseFeatureSwitchDbUrl("http://not-postgres.invalid/db"), /invalid_db_url/);
  // The URL must belong to the pinned project of the approved target (direct or Supavisor pooler form).
  const stagePooler = "postgresql://postgres.krydukthwdvccggbyjfw:pw@aws-0-eu-central-1.pooler.supabase.com:5432/postgres";
  const prodPooler = "postgresql://postgres.otbqfijerkieoxwpxjnm:pw@aws-0-eu-central-1.pooler.supabase.com:5432/postgres";
  assert.ok(parseFeatureSwitchDbUrl(stagePooler, "stage"));
  assert.ok(parseFeatureSwitchDbUrl(prodPooler, "production"));
  assert.ok(parseFeatureSwitchDbUrl("postgresql://postgres:pw@db.krydukthwdvccggbyjfw.supabase.co:5432/postgres", "stage"));
  assert.throws(() => parseFeatureSwitchDbUrl(prodPooler, "stage"), /db_url_project_mismatch/);
  assert.throws(() => parseFeatureSwitchDbUrl(stagePooler, "production"), /db_url_project_mismatch/);
  assert.throws(() => parseFeatureSwitchDbUrl("postgresql://postgres:pw@db.otbqfijerkieoxwpxjnm.supabase.co:5432/postgres", "stage"), /db_url_project_mismatch/);
  assert.throws(() => parseFeatureSwitchDbUrl("postgresql://postgres.krydukthwdvccggbyjfw:pw@evil.example.com:5432/postgres", "stage"), /db_url_project_mismatch/);

  const db = new PGlite();
  const tempDir = await mkdtemp(join(tmpdir(), "feature-switch-test-"));
  try {
    await db.exec("create schema private; create role anon; create role authenticated; create role service_role; grant usage on schema private to service_role;");
    const m1 = await readFile(new URL("../supabase/migrations/20261217010000_runtime_switches.sql", import.meta.url), "utf8");
    const m2 = await readFile(new URL("../supabase/migrations/20261221150000_runtime_switches_v2.sql", import.meta.url), "utf8");
    const m3 = await readFile(new URL("../supabase/migrations/20261222210000_runtime_switches_facebook_photo.sql", import.meta.url), "utf8");
    await db.exec(m1);
    await db.exec(m2);
    await db.exec(m3);
    // The row of photo_signin_offer (#1646) may exist before the migration of poker_table_3d (#1676): it must survive it.
    const m4 = await readFile(new URL("../supabase/migrations/20261228120000_runtime_switch_poker_table_3d.sql", import.meta.url), "utf8");
    // Only the switch part of the #1595 migration: its tables are covered by poker-referrals.behavior.test.mjs.
    const m5 = (await readFile(new URL("../supabase/migrations/20261229120000_poker_referrals.sql", import.meta.url), "utf8"))
      .match(/alter table private\.feature_switches[^]*$/)[0];
    await db.exec("alter table private.feature_switches drop constraint feature_switches_name_check; insert into private.feature_switches(name, enabled) values ('photo_signin_offer', false);");
    await db.exec(m4);
    // Re-running latest forward migration is additive / idempotent.
    await db.exec(m4);
    await db.exec(m5);
    const m6 = (await readFile(new URL("../supabase/migrations/20261229130000_poker_rescue.sql", import.meta.url), "utf8"))
      .match(/alter table private\.feature_switches[^]*$/)[0];
    await db.exec(m6);
    await db.exec(await readFile(new URL("../supabase/migrations/20261229160000_runtime_switch_poker_game_lobby.sql", import.meta.url), "utf8"));

    const android = await readFile(new URL("../supabase/migrations/20261229220000_runtime_switch_poker_table_3d_android.sql", import.meta.url), "utf8");
    await db.exec(android);
    await db.exec(android);
    assert.equal((await db.query("select 1 from private.feature_switch_history where name='poker_table_3d_android' and revision=1 and not enabled")).rows.length, 1);
    const rows = (await db.query("select name, enabled, revision from private.feature_switches order by name")).rows;
    assert.deepEqual(rows.map((r) => [r.name, r.enabled, Number(r.revision)]), [
      ["facebook_photo", false, 1],
      ["photo_signin_offer", false, 1],
      ["play_sales", true, 1],
      ["poker_game_lobby", false, 1],
      ["poker_referrals", false, 1],
      ["poker_rescue", false, 1],
      ["poker_table_3d", false, 1],
      ["poker_table_3d_android", false, 1],
      ["poker_table_photos", true, 1],
      ["public_profiles", true, 1],
      ["xp_leaderboard", true, 1],
    ]);
    await assert.rejects(db.exec("insert into private.feature_switches(name, enabled) values ('bad_switch', true)"), /check constraint/);

    const runTx = (fn) => db.transaction((tx) => fn({
      unsafe: async (q, p = []) => (await tx.query(q, p)).rows,
    }));

    // CLI --validate writes summary and JSON without DB.
    const summaryPath = join(tempDir, "summary.md");
    let stdout = "";
    const validated = await runFeatureSwitchCli(["--validate"], { ...baseEnv, GITHUB_STEP_SUMMARY: summaryPath }, {
      writeStdout: (s) => { stdout += s; },
    });
    assert.equal(validated.status, "VALIDATED");
    assert.equal(JSON.parse(stdout).expectedRevision, "1");
    assert.match(await readFile(summaryPath, "utf8"), /public_profiles/);

    // CLI --apply flips public_profiles false (rev 1 -> 2), writes history and summary.
    stdout = "";
    // Without a verified OWNER approval the database is never touched.
    let touched = false;
    await assert.rejects(() => runFeatureSwitchCli(["--apply"], baseEnv, {
      verifyOwnerApproval: async () => { throw new Error("owner_approval_required"); },
      runTx: async () => { touched = true; },
    }), /owner_approval_required/);
    assert.equal(touched, false);

    const applied = await runFeatureSwitchCli(["--apply"], { ...baseEnv, GITHUB_STEP_SUMMARY: summaryPath }, {
      verifyOwnerApproval: async () => {},
      runTx,
      writeStdout: (s) => { stdout += s; },
    });
    assert.equal(applied.status, "APPLIED");
    assert.equal(applied.before.enabled, true);
    assert.equal(applied.before.revision, "1");
    assert.equal(applied.after.enabled, false);
    assert.equal(applied.after.revision, "2");
    assert.equal(applied.history.revision, "2");
    assert.equal(applied.history.reason, baseEnv.FEATURE_SWITCH_REASON);
    assert.equal(JSON.parse(stdout).after.revision, "2");

    // Stale revision fails and does not mutate.
    await assert.rejects(() => applyFeatureSwitch(parsed, runTx), /stale_revision/);

    // No-change at current revision fails.
    const noChangeReq = validateFeatureSwitchRequest({
      ...baseEnv,
      FEATURE_SWITCH_EXPECTED_REVISION: "2",
      FEATURE_SWITCH_CONFIRMATION: "SWITCH stage public_profiles false 2",
    });
    await assert.rejects(() => applyFeatureSwitch(noChangeReq, runTx), /no_change/);

    // Readback mismatch rolls back the entire transaction (row stays false at revision 2).
    const flipBackReq = validateFeatureSwitchRequest({
      ...baseEnv,
      FEATURE_SWITCH_ENABLED: "true",
      FEATURE_SWITCH_EXPECTED_REVISION: "2",
      FEATURE_SWITCH_CONFIRMATION: "SWITCH stage public_profiles true 2",
    });
    await assert.rejects(() => applyFeatureSwitch(flipBackReq, (fn) => db.transaction((tx) => fn({
      unsafe: async (q, p = []) => {
        const res = await tx.query(q, p);
        if (q.includes("from private.feature_switch_history")) {
          return [{ ...res.rows[0], reason: "tampered_reason" }];
        }
        return res.rows;
      },
    }))), /readback_mismatch/);

    const afterRollback = (await db.query("select enabled, revision from private.feature_switches where name = 'public_profiles'")).rows[0];
    assert.equal(afterRollback.enabled, false);
    assert.equal(Number(afterRollback.revision), 2);
    const historyCount = (await db.query("select count(*)::int as c from private.feature_switch_history where name = 'public_profiles'")).rows[0].c;
    assert.equal(historyCount, 2);
    // After COMMIT a failed report says the switch WAS changed; an unexpected DB failure is "outcome unknown".
    await assert.rejects(() => runFeatureSwitchCli(["--apply"], { ...baseEnv, FEATURE_SWITCH_ENABLED: "true", FEATURE_SWITCH_EXPECTED_REVISION: "2", FEATURE_SWITCH_CONFIRMATION: "SWITCH " + baseEnv.FEATURE_SWITCH_TARGET + " " + baseEnv.FEATURE_SWITCH_NAME + " true 2" }, {
      verifyOwnerApproval: async () => {}, runTx, writeStdout: () => { throw new Error("stdout closed"); },
    }), /applied_but_report_failed_read_state/);
    await assert.rejects(() => runFeatureSwitchCli(["--apply"], baseEnv, {
      verifyOwnerApproval: async () => {}, runTx: async () => { throw new Error("Connection terminated unexpectedly"); },
    }), /outcome_unknown_read_state_before_deciding/);

  } finally {
    await rm(tempDir, { recursive: true, force: true });
    await db.close();
  }
});

test("feature-switch workflow enforces dispatch gates, environment isolation, and no secrets in validate", async () => {
  const workflow = await readFile(new URL("../.github/workflows/feature-switch.yml", import.meta.url), "utf8");
  assert.match(workflow, /workflow_dispatch:/);
  assert.match(workflow, /group:\s*feature-switch-\$\{\{\s*inputs\.target\s*\}\}/);
  assert.match(workflow, /cancel-in-progress:\s*false/);
  for (const input of ["target:", "switch:", "enabled:", "expected_revision:", "reason:", "confirmation:"]) {
    assert.ok(workflow.includes(input), `missing input ${input}`);
  }
  for (const name of FEATURE_SWITCH_NAMES) {
    assert.ok(workflow.includes(name), `missing switch option ${name}`);
  }
  const [validateSection, applySection] = workflow.split("\n  apply:\n");
  assert.ok(validateSection && applySection);
  assert.equal(/secrets\./.test(validateSection), false, "validate job must never reference secrets");
  assert.match(validateSection, /refs\/heads\/main/);
  assert.match(validateSection, /krzysztofcal/);
  assert.match(validateSection, /arcade-code-agent\[bot\]/);
  assert.match(validateSection, /feature-switch\.mjs --validate/);
  assert.match(applySection, /needs:\s*validate/);
  assert.match(applySection, /environment:\s*feature-switch-\$\{\{\s*inputs\.target\s*\}\}/);
  assert.match(applySection, /secrets\.FEATURE_SWITCH_DB_URL/);
  assert.match(applySection, /feature-switch\.mjs --apply/);
});

test("verifyOwnerApproval requires a protected environment and the OWNER's approval of this run", async () => {
  const request = { target: "production" };
  const env = { GITHUB_RUN_ID: "123" };
  const policy = {
    name: "feature-switch-production", can_admins_bypass: false,
    deployment_branch_policy: { custom_branch_policies: true, protected_branches: false },
    protection_rules: [{ type: "required_reviewers", prevent_self_review: false, reviewers: [{ type: "User", reviewer: { login: "krzysztofcal" } }] }],
  };
  const branches = { total_count: 1, branch_policies: [{ type: "branch", name: "main" }] };
  const approvals = [{ state: "approved", user: { login: "krzysztofcal" }, environments: [{ name: "feature-switch-production" }] }];
  const reader = (overrides = {}) => async (url) => {
    if (url.endsWith("/deployment-branch-policies")) return overrides.branches ?? branches;
    if (url.includes("/approvals")) return overrides.approvals ?? approvals;
    return overrides.policy ?? policy;
  };
  await verifyOwnerApproval(request, reader(), env);
  await assert.rejects(verifyOwnerApproval(request, reader({ policy: { ...policy, can_admins_bypass: true } }), env), /environment_protection_required/);
  await assert.rejects(verifyOwnerApproval(request, reader({ policy: { ...policy, protection_rules: [] } }), env), /environment_protection_required/);
  await assert.rejects(verifyOwnerApproval(request, reader({ policy: { ...policy, protection_rules: [{ ...policy.protection_rules[0], prevent_self_review: true }] } }), env), /environment_protection_required/);
  await assert.rejects(verifyOwnerApproval(request, reader({ policy: { ...policy, protection_rules: [{ type: "required_reviewers", reviewers: [{ type: "User", reviewer: { login: "someone" } }] }] } }), env), /environment_protection_required/);
  await assert.rejects(verifyOwnerApproval(request, reader({ branches: { total_count: 2, branch_policies: [{ type: "branch", name: "main" }, { type: "branch", name: "dev" }] } }), env), /environment_branch_required/);
  await assert.rejects(verifyOwnerApproval(request, reader({ approvals: [] }), env), /owner_approval_required/);
  await assert.rejects(verifyOwnerApproval(request, reader({ approvals: [{ ...approvals[0], user: { login: "arcade-code-agent[bot]" } }] }), env), /owner_approval_required/);
  await assert.rejects(verifyOwnerApproval(request, reader({ approvals: [{ ...approvals[0], environments: [{ name: "feature-switch-stage" }] }] }), env), /owner_approval_required/);
  await assert.rejects(verifyOwnerApproval({ target: "stage" }, reader(), env), /environment_protection_required/);
});

test("leaderboard 'me' reads the runtime switch only after a valid JWT", async () => {
  const { createXpLeaderboardMeHandler } = await import("../netlify/functions/xp-leaderboard-me.mjs");
  let reads = 0;
  const handler = createXpLeaderboardMeHandler({
    env: { XP_LEADERBOARD_ENABLED: "1" },
    leaderboardEnabled: () => true,
    leaderboardSwitch: async () => { reads += 1; return true; },
    verifySupabaseJwt: async () => ({ valid: false }),
  });
  const res = await handler({ httpMethod: "GET", headers: { origin: "https://play.kcswh.pl" }, queryStringParameters: {} });
  assert.equal(res.statusCode, 401);
  assert.equal(reads, 0);
});

test("a hanging switch read times out as off and does not block later requests", async () => {
  const { createFeatureSwitches } = await import("../netlify/functions/_shared/feature-switches.mjs");
  let t = 0;
  let calls = 0;
  const switches = createFeatureSwitches(async () => { calls += 1; return new Promise(() => {}); }, () => t, 20);
  assert.equal(await switches.isEnabled("public_profiles"), false);
  assert.equal(calls, 1);
  t += 31_000;
  assert.equal(await switches.isEnabled("public_profiles"), false);
  assert.equal(calls, 1, "while the first query still runs in the database, no second query is started");
});

test("after a slow query finally settles, the next TTL window reads again", async () => {
  const { createFeatureSwitches } = await import("../netlify/functions/_shared/feature-switches.mjs");
  let t = 0;
  let calls = 0;
  let release;
  const switches = createFeatureSwitches(async () => {
    calls += 1;
    if (calls === 1) return new Promise((resolve) => { release = () => resolve([{ name: "public_profiles", enabled: true }]); });
    return [{ name: "public_profiles", enabled: true }];
  }, () => t, 20);
  assert.equal(await switches.isEnabled("public_profiles"), false);
  release();
  await new Promise((resolve) => setImmediate(resolve));
  t += 31_000;
  assert.equal(await switches.isEnabled("public_profiles"), true);
  assert.equal(calls, 2);
});

test("photo_signin_offer requires authentication and the import ceiling and leaves manual operations alone", async () => {
  const { createProfileGooglePhotoHandler } = await import("../netlify/functions/profile-google-photo.mjs");
  let reads = 0, enabled = false;
  const answers = [];
  const env = {};
  const handle = createProfileGooglePhotoHandler({
    env, verifySupabaseJwt: async token => token === "jwt" ? { valid: true, userId: USER_ID } : null,
    signInOfferSwitch: async () => { reads++; return enabled; },
    allowImport: async key => key === 'offer:' + USER_ID,
    facebookPhotoSwitch: async () => false,
    googlePhotoStatus: async (_, opts) => ({ signInOffer: opts.signInOfferEnabled }),
    dismissPhotoOffer: async (id, provider) => { answers.push([id, provider]); return { answered: true }; },
  });
  const request = (body, auth = true) => handle({
    httpMethod: body ? "POST" : "GET",
    headers: { origin: "https://play.kcswh.pl", ...(auth && { authorization: "Bearer jwt" }) },
    body: JSON.stringify(body),
  });
  const decline = { action: "dismiss-offer", provider: "google" };
  assert.equal((await request(decline)).statusCode, 404);
  Object.assign(env, { GOOGLE_PHOTO_IMPORT_ENABLED: "1", UGC_SAFETY_ENABLED: "1" });
  await request(undefined, false);
  assert.equal((await request(decline, false)).statusCode, 401);
  assert.equal(reads, 0);
  assert.equal((await request(decline)).statusCode, 404);
  assert.equal((await request({ action: "import", signInOffer: true })).statusCode, 404);
  enabled = true;
  assert.equal(JSON.parse((await request()).body).signInOffer, true);
  assert.equal((await request({ ...decline, provider: "facebook" })).statusCode, 404);
  assert.equal((await request({ ...decline, userId: USER_ID })).statusCode, 400);
  assert.equal((await request(decline)).statusCode, 200);
  assert.deepEqual(answers, [[USER_ID, "google"]]);
});

test("facebook_photo switch gates Facebook photo import after auth, ceiling wins, and withdrawal/select ignore it", async () => {
  const { createProfileGooglePhotoHandler } = await import("../netlify/functions/profile-google-photo.mjs");
  let switchReads = 0;
  let switchOn = true;
  let imported = 0;
  let withdrawn = 0;
  let selected = 0;

  const makeHandler = (env) => createProfileGooglePhotoHandler({
    env,
    verifySupabaseJwt: async () => ({ valid: true, userId: USER_ID }),
    facebookPhotoSwitch: async () => { switchReads += 1; return switchOn; },
    allowImport: async () => true,
    xpStoreUnavailableResponse: () => null,
    googlePhotoStatus: async (_u, deps) => ({
      googleLinked: false,
      photoProvider: null,
      facebook: { linked: true, importEnabled: !!deps.facebookPhotoEnabled, noticeVersion: "2026-12-22-f1" },
      consent: null,
      copyStored: false,
      photoInUse: false,
    }),
    importGooglePhoto: async () => { imported += 1; return { photoInUse: true, photoProvider: "facebook" }; },
    withdrawGooglePhoto: async () => { withdrawn += 1; return { photoInUse: false, copyDeleted: true }; },
    selectGooglePhoto: async () => { selected += 1; return { photoInUse: true, photoProvider: "facebook" }; },
  });

  const ev = (method, body) => ({
    httpMethod: method,
    headers: { origin: "https://play.kcswh.pl", authorization: "Bearer jwt" },
    body: body ? JSON.stringify(body) : null,
  });

  // Anonymous GET must never hit the switch.
  const anonRes = await makeHandler({ GOOGLE_PHOTO_IMPORT_ENABLED: "1", UGC_SAFETY_ENABLED: "1" })({
    httpMethod: "GET",
    headers: { origin: "https://play.kcswh.pl" },
  });
  assert.equal(anonRes.statusCode, 200);
  assert.equal(switchReads, 0);

  // Environment ceiling off wins without reading the switch.
  const ceilingOff = makeHandler({});
  assert.equal((await ceilingOff(ev("GET"))).statusCode, 404);
  assert.equal((await ceilingOff(ev("POST", { action: "import", provider: "facebook" }))).statusCode, 404);
  assert.equal(switchReads, 0);

  // Switch off: status reports facebook.importEnabled=false, Facebook import returns 404, withdrawal still works.
  switchOn = false;
  const ceilingOn = makeHandler({ GOOGLE_PHOTO_IMPORT_ENABLED: "1", UGC_SAFETY_ENABLED: "1" });
  const offStatus = await ceilingOn(ev("GET"));
  assert.equal(offStatus.statusCode, 200);
  assert.equal(JSON.parse(offStatus.body).facebook.importEnabled, false);
  const offImport = await ceilingOn(ev("POST", { action: "import", provider: "facebook" }));
  assert.equal(offImport.statusCode, 404);
  assert.equal(imported, 0);
  assert.equal((await ceilingOn(ev("POST", { action: "withdraw" }))).statusCode, 200);
  assert.equal(withdrawn, 1);
  assert.equal((await ceilingOn(ev("POST", { action: "select", expectedRevision: 2 }))).statusCode, 200);
  assert.equal(selected, 1);

  // Switch on: status reports facebook.importEnabled=true and Facebook import proceeds.
  switchOn = true;
  const onStatus = await ceilingOn(ev("GET"));
  assert.equal(JSON.parse(onStatus.body).facebook.importEnabled, true);
  const onImport = await ceilingOn(ev("POST", { action: "import", provider: "facebook" }));
  assert.equal(onImport.statusCode, 200);
  assert.equal(imported, 1);
});
