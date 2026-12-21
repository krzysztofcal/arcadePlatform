import assert from "node:assert/strict";
import test from "node:test";

const {
  ensureUserProfile,
  ownerProfile,
  publicProfile,
  updateUserProfile,
} = await import("../netlify/functions/_shared/user-profile.mjs");
const { computeXpLevel } = await import("../netlify/functions/_shared/xp-level.mjs");
const { createProfileMeHandler } = await import("../netlify/functions/profile-me.mjs");
const { createProfilePublicHandler, publicProfilesEnabled } = await import("../netlify/functions/profile-public.mjs");
const { projectPublicAvatar } = await import("../shared/profile-avatar-projection.mjs");
const { normalizePublicPokerIdentity, projectPublicPokerIdentity } = await import("../ws-server/poker/read-model/public-poker-identity.mjs");

const USER_ID = "00000000-0000-4000-8000-000000000003";

function event(method, body = null, query = {}) {
  return {
    httpMethod: method,
    headers: { origin: "https://arcade.test", authorization: "Bearer token" },
    body: body == null ? null : JSON.stringify(body),
    queryStringParameters: query,
  };
}

function profile(overrides = {}) {
  return {
    userId: USER_ID,
    handle: "blue-fox-482731",
    displayName: "Blue Fox 482731",
    avatarKey: "internal/private-key.webp",
    avatarVariant: "fox-blue",
    handleCustomizedAt: null,
    leaderboardVisible: true,
    ...overrides,
  };
}

function dbProfile(overrides = {}) {
  const value = profile(overrides);
  return {
    user_id: value.userId,
    handle: value.handle,
    display_name: value.displayName,
    bio: value.bio,
    avatar_key: value.avatarKey,
    avatar_variant: value.avatarVariant,
    handle_customized_at: value.handleCustomizedAt,
    leaderboard_visible: value.leaderboardVisible,
  };
}

function transactionForProfile(row, updateError = null) {
  return async (callback) => callback({
    unsafe: async (query, params) => {
      if (query === "select pg_advisory_xact_lock(hashtextextended($1, 0));"){
        assert.deepEqual(params, ["account-lifecycle:" + row.user_id]);
        return [];
      }
      if (query.includes("insert into public.user_profiles")) return [row];
      if (query.includes("for update")) return [row];
      if (query.includes("update public.user_profiles")) {
        if (updateError) throw updateError;
        return [row];
      }
      throw new Error("unexpected_query");
    },
  });
}

test("profile helper delegates idempotent creation to the database function", async () => {
  let called = null;
  const result = await ensureUserProfile(USER_ID, {
    executeSql: async (query, params) => {
      called = { query, params };
      if (query.includes("from public.user_profiles")) return [];
      return [dbProfile()];
    },
  });
  assert.match(called.query, /from public\.ensure_user_profile\(\$1::uuid\)/);
  assert.deepEqual(called.params, [USER_ID]);
  assert.equal(result.leaderboardVisible, true);
});

test("ensureUserProfile returns existing profile without beginSql or ensure_user_profile", async () => {
  let beginSqlCalled = false;
  let ensureFuncCalled = false;
  const existingRow = dbProfile({ displayName: "Existing User" });

  const result = await ensureUserProfile(USER_ID, {
    beginSql: async () => {
      beginSqlCalled = true;
      throw new Error("beginSql should not be called for existing profile");
    },
    executeSql: async (query, params) => {
      if (query.includes("ensure_user_profile")) {
        ensureFuncCalled = true;
        throw new Error("ensure_user_profile should not be called for existing profile");
      }
      if (query.includes("from public.user_profiles")) {
        return [existingRow];
      }
      return [];
    },
  });

  assert.equal(beginSqlCalled, false);
  assert.equal(ensureFuncCalled, false);
  assert.equal(result.displayName, "Existing User");
  assert.equal(result.userId, USER_ID);
});

test("owner profile still loads without badges when the badge projection is unavailable", async () => {
  const queries = [];
  const result = await ensureUserProfile(USER_ID, {
    includeBadges: true,
    executeSql: async (query) => {
      queries.push(query);
      if (query.includes("play_support_owner_projection")) throw Object.assign(new Error("missing"), { code: "42883" });
      return [dbProfile({ displayName: "Existing User" })];
    },
  });
  assert.equal(result.displayName, "Existing User");
  assert.equal(result.badgePreferences, undefined);
  assert.equal(queries.length, 2);
});

test("ensureUserProfile uses locked path with beginSql when profile is missing", async () => {
  let beginSqlCalled = false;
  let ensureFuncCalled = false;
  const createdRow = dbProfile({ displayName: "Created User" });

  const result = await ensureUserProfile(USER_ID, {
    env: { ACCOUNT_DELETION_ENABLED: "1" },
    beginSql: async (cb) => {
      beginSqlCalled = true;
      const tx = {
        unsafe: async (query, params) => {
          if (query.includes("ensure_user_profile")) {
            ensureFuncCalled = true;
            return [createdRow];
          }
          if (query.includes("select pg_advisory_xact_lock")) {
            return [];
          }
          if (query.includes("auth.users")) {
            return [{ present: true, deleting: false }];
          }
          return [];
        },
      };
      return cb(tx);
    },
    executeSql: async (query, params) => {
      if (query.includes("from public.user_profiles")) {
        return [];
      }
      return [];
    },
  });

  assert.equal(beginSqlCalled, true);
  assert.equal(ensureFuncCalled, true);
  assert.equal(result.displayName, "Created User");
});

test("public projection never returns internal identity or avatar storage key", () => {
  const projected = publicProfile(profile());
  assert.deepEqual(projected, {
    handle: "blue-fox-482731",
    displayName: "Blue Fox 482731",
    avatar: { type: "default", variant: "fox-blue" },
  });
  assert.equal("userId" in projected, false);
  assert.equal(JSON.stringify(projected).includes("internal/private-key.webp"), false);
  assert.equal("leaderboardVisible" in projected, false);
});

test("owner projection exposes leaderboard visibility without leaking it publicly", () => {
  const owner = ownerProfile(profile({ leaderboardVisible: false }));
  assert.equal(owner.leaderboardVisible, false);
  assert.equal("leaderboardVisible" in publicProfile(profile({ leaderboardVisible: false })), false);
});

test("phase A projects a catalog avatar even when a legacy upload exists", () => {
  assert.deepEqual(publicProfile(profile({avatarKey:"10000000-0000-4000-8000-000000000001.webp"})).avatar,{type:"default",variant:"fox-blue"});
});

test("public projection exposes only current XP and computed level", () => {
  const projected = publicProfile(profile(), { xp: 235, level: computeXpLevel(235) });
  assert.equal(projected.xp, 235);
  assert.equal(projected.level, 3);
  assert.equal("userId" in projected, false);
  assert.equal("avatarKey" in projected, false);
});

test("poker identity shares avatar rules without inheriting full public profile fields", () => {
  const avatar = projectPublicAvatar({
    avatarKey: "10000000-0000-4000-8000-000000000001.webp",
    avatarVariant: "fox-blue",
    storageBaseUrl: "https://stageabc.supabase.co"
  });
  const projected = projectPublicPokerIdentity({
    public_profile_blocked: false,
    handle: "blue-fox-482731",
    display_name: "Blue Fox 482731",
    bio: "public but not a poker field",
    xp: 900,
    avatar_key: "10000000-0000-4000-8000-000000000001.webp",
    avatar_variant: "fox-blue"
  }, { storageBaseUrl: "https://stageabc.supabase.co" });

  assert.deepEqual(projected, {
    handle: "blue-fox-482731",
    displayName: "Blue Fox 482731",
    avatar
  });
  assert.equal("bio" in projected, false);
  assert.equal("xp" in projected, false);
  assert.equal("avatarKey" in projected, false);
});

test("poker identity accepts uploaded avatars only from the configured Arcade Hub Storage origin", () => {
  const identity = {
    handle: "blue-fox-482731",
    displayName: "Blue Fox 482731",
    avatar: {
      type: "uploaded",
      url: "https://arcadehub.supabase.co/storage/v1/object/public/profile-avatars/10000000-0000-4000-8000-000000000001.webp"
    }
  };

  assert.deepEqual(normalizePublicPokerIdentity(identity, {
    storageBaseUrl: "https://arcadehub.supabase.co"
  }), identity);
  assert.equal(normalizePublicPokerIdentity(identity, {
    storageBaseUrl: "https://foreign-project.supabase.co"
  }), null);
  assert.equal(normalizePublicPokerIdentity(identity), null);
});

test("shared avatar projection falls back for unknown variants and untrusted storage origins", () => {
  assert.deepEqual(projectPublicAvatar({ avatarVariant: "unknown" }), { type: "default", variant: "default" });
  assert.deepEqual(projectPublicPokerIdentity({
    public_profile_blocked: false,
    handle: "default-avatar-101",
    display_name: "Default Avatar 101",
    avatar_variant: "unknown"
  }), {
    handle: "default-avatar-101",
    displayName: "Default Avatar 101",
    avatar: { type: "default", variant: "default" }
  });
  assert.deepEqual(projectPublicAvatar({
    avatarKey: "10000000-0000-4000-8000-000000000001.webp",
    avatarVariant: "orbit-green",
    storageBaseUrl: "https://images.example.com"
  }), { type: "default", variant: "orbit-green" });
});

test("server XP level boundaries match the client progression", () => {
  assert.equal(computeXpLevel(0), 1);
  assert.equal(computeXpLevel(99), 1);
  assert.equal(computeXpLevel(100), 2);
  assert.equal(computeXpLevel(234), 2);
  assert.equal(computeXpLevel(235), 3);
});

test("profile-me rejects empty and unknown PATCH fields", async () => {
  const handler = createProfileMeHandler({
    verifySupabaseJwt: async () => ({ valid: true, userId: USER_ID }),
    ensureUserProfile: async () => profile(),
  });
  for (const payload of [{}, { displayNmae: "Typo" }]) {
    const response = await handler(event("PATCH", payload));
    assert.equal(response.statusCode, 400);
    assert.deepEqual(JSON.parse(response.body), { error: "invalid_request" });
  }
});

test("profile-me rejects non-boolean leaderboard visibility", async () => {
  const handler = createProfileMeHandler({
    verifySupabaseJwt: async () => ({ valid: true, userId: USER_ID }),
    updateUserProfile: async () => { const error = new Error("invalid_leaderboard_visibility"); error.code = "invalid_leaderboard_visibility"; error.status = 400; throw error; },
  });
  const response = await handler(event("PATCH", { leaderboardVisible: "false" }));
  assert.equal(response.statusCode, 400);
  assert.deepEqual(JSON.parse(response.body), { error: "invalid_leaderboard_visibility" });
});

test("profile helper rejects non-boolean leaderboard visibility before a database write", async () => {
  let writes = 0;
  await assert.rejects(
    () => updateUserProfile(USER_ID, { leaderboardVisible: "false" }, {
      executeSql: async () => [dbProfile()],
      beginSql: async () => { writes += 1; },
    }),
    { code: "invalid_leaderboard_visibility", status: 400 },
  );
  assert.equal(writes, 0);
});

test("profile-me rejects all former manual identity fields before invoking persistence", async () => {
 const handler=createProfileMeHandler({verifySupabaseJwt:async()=>({valid:true,userId:USER_ID}),updateUserProfile:async()=>{throw Error("must not write");}});
 for(const payload of [{handle:"custom-player"},{displayName:"Manual"},{bio:"Text"}])assert.equal((await handler(event("PATCH",payload))).statusCode,400);
});

test("profile-me slow timing splits the profile phase into read and photos, without identifiers", async () => {
  const logs = [];
  let clock = 0;
  const realNow = Date.now;
  Date.now = () => clock;
  try {
    const handler = createProfileMeHandler({
      verifySupabaseJwt: async () => { clock += 100; return { valid: true, userId: USER_ID }; },
      ensureUserProfile: async () => { clock += 300; return profile(); },
      attachPublishedPhotos: async (profiles) => { clock += 700; return profiles; },
      klog: (kind, data) => logs.push({ kind, data }),
    });
    assert.equal((await handler(event("GET"))).statusCode, 200);
  } finally {
    Date.now = realNow;
  }
  const timing = logs.find((entry) => entry.kind === "profile_me_timing");
  assert.deepEqual(timing.data, { method: "GET", poker: false, authMs: 100, profileMs: 1000, readMs: 300, photosMs: 700, totalMs: 1100 });
});

test("profile-me GET checks the account lifecycle once in the profile transaction; PATCH keeps the JWT check", async () => {
  const verified = [];
  let active = true;
  const handler = createProfileMeHandler({
    verifySupabaseJwt: async (_token, options) => { verified.push(options && options.allowDeleting === true); return { valid: true, userId: USER_ID }; },
    ensureUserProfile: async () => { if (!active) throw Object.assign(new Error("account_not_active"), { code: "account_not_active" }); return profile(); },
    updateUserProfile: async () => profile(),
  });
  assert.equal((await handler(event("GET"))).statusCode, 200);
  active = false;
  const denied = await handler(event("GET", null, { includePoker: "1" }));
  assert.equal(denied.statusCode, 401);
  assert.deepEqual(JSON.parse(denied.body), { error: "unauthorized" });
  active = true;
  assert.equal((await handler(event("PATCH", { leaderboardVisible: true }))).statusCode, 200);
  assert.deepEqual(verified, [true, true, false]);
  // An unavailable database during that check denies access as a server error and returns no profile data.
  const outage = createProfileMeHandler({ verifySupabaseJwt: async () => ({ valid: true, userId: USER_ID }), ensureUserProfile: async () => { throw new Error("connection terminated"); } });
  const failed = await outage(event("GET"));
  assert.equal(failed.statusCode, 500);
  assert.deepEqual(JSON.parse(failed.body), { error: "server_error" });
});

test("profile-me includePoker returns the full authoritative table projection and balance", async () => {
  const tableId = "table-full-runtime-identifier-4f2a";
  const calls = [];
  const handler = createProfileMeHandler({
    verifySupabaseJwt: async () => ({ valid: true, userId: USER_ID }),
    ensureUserProfile: async () => profile(),
    getUserBalance: async (userId) => {
      calls.push(["balance", userId]);
      return { balance: 735 };
    },
    loadPokerProjection: async (userId) => {
      calls.push(["poker", userId]);
      return {
        inPoker: true,
        tables: [{ tableId, status: "OPEN", seatNo: 2, seatStatus: "ACTIVE", stack: 980, stakes: { sb: 5, bb: 10 }, maxPlayers: 6, stateVersion: 42, handStatus: "FLOP", leaving: true }]
      };
    }
  });

  const response = await handler(event("GET", null, { includePoker: "1" }));
  const body = JSON.parse(response.body);

  assert.equal(response.statusCode, 200);
  assert.equal(body.balance, 735);
  assert.equal(body.poker.inPoker, true);
  assert.equal(body.poker.tables[0].tableId, tableId);
  assert.equal(body.poker.tables[0].leaving, true);
  assert.deepEqual(calls, [["balance", USER_ID], ["poker", USER_ID]]);
});

test("profile-me keeps the correct balance when authoritative poker projection is unavailable", async () => {
  const handler = createProfileMeHandler({
    verifySupabaseJwt: async () => ({ valid: true, userId: USER_ID }),
    ensureUserProfile: async () => profile(),
    getUserBalance: async () => ({ balance: 735 }),
    loadPokerProjection: async () => { throw new Error("ws_projection_unavailable"); }
  });

  const response = await handler(event("GET", null, { includePoker: "1" }));
  const body = JSON.parse(response.body);

  assert.equal(response.statusCode, 200);
  assert.equal(body.balance, 735);
  assert.notEqual(body.balance, 0);
  assert.equal(body.poker, null);
});

test("profile-me preserves wallet when the public WS proxy returns a successful non-JSON response", async () => {
  const logs = [];
  const handler = createProfileMeHandler({
    verifySupabaseJwt: async () => ({ valid: true, userId: USER_ID }),
    ensureUserProfile: async () => profile(),
    getUserBalance: async () => ({ balance: 708 }),
    env: { POKER_WS_INTERNAL_BASE_URL: "https://ws-preview.example", POKER_WS_INTERNAL_TOKEN: "test-token" },
    fetchImpl: async (url, options) => {
      assert.equal(new URL(url).pathname, "/internal/account/poker");
      assert.equal(new URL(url).searchParams.get("userId"), USER_ID);
      assert.equal(options.headers.authorization, "Bearer test-token");
      return new Response("OK", { status: 200, headers: { "content-type": "text/plain" } });
    },
    klog: (kind, data) => logs.push({ kind, data })
  });
  const response = await handler(event("GET", null, { includePoker: "1" }));
  assert.equal(response.statusCode, 200);
  const body = JSON.parse(response.body);
  assert.equal(body.balance, 708);
  assert.equal(body.poker, null);
  assert.ok(logs.some(log => log.data.reason === "invalid_json"));
});

test("manual identity updates are rejected regardless of historical handle state", async () => {
 for(const payload of [{handle:"second-handle"},{displayName:"Manual"},{bio:"Text"}])await assert.rejects(updateUserProfile(USER_ID,payload),{code:"profile_field_read_only"});
});

test("leaderboard opt-out synchronizes Redis before the database write", async () => {
  const updatedRow = dbProfile({ leaderboardVisible: false });
  const effects = [];
  const result = await updateUserProfile(USER_ID, { leaderboardVisible: false }, {
    executeSql: async () => [dbProfile()],
    beginSql: async (callback) => { effects.push("db"); return transactionForProfile(updatedRow)(callback); },
    syncLeaderboardVisibility: async (userId, visible) => { effects.push("redis"); assert.deepEqual({ userId, visible }, { userId: USER_ID, visible: false }); },
  });
  assert.equal(result.leaderboardVisible, false);
  assert.deepEqual(effects, ["redis", "db"]);
});

test("leaderboard opt-out leaves the database visible when Redis synchronization fails", async () => {
  let databaseWrites = 0;
  await assert.rejects(
    () => updateUserProfile(USER_ID, { leaderboardVisible: false }, {
      executeSql: async () => [dbProfile()],
      beginSql: async () => { databaseWrites += 1; },
      syncLeaderboardVisibility: async () => { throw new Error("redis_unavailable"); },
    }),
    /redis_unavailable/,
  );
  assert.equal(databaseWrites, 0);
});

test("leaderboard opt-in commits the database before Redis and an identical retry repairs projections", async () => {
  const effects = [];
  const deps = {
    executeSql: async () => [dbProfile({ leaderboardVisible: true })],
    beginSql: async (callback) => { effects.push("db"); return transactionForProfile(dbProfile({ leaderboardVisible: true }))(callback); },
    syncLeaderboardVisibility: async () => { effects.push("redis"); throw new Error("redis_unavailable"); },
  };
  await assert.rejects(() => updateUserProfile(USER_ID, { leaderboardVisible: true }, deps), /redis_unavailable/);
  assert.deepEqual(effects, ["db", "redis"]);

  effects.length = 0;
  deps.syncLeaderboardVisibility = async (userId, visible) => { effects.push("redis"); assert.deepEqual({ userId, visible }, { userId: USER_ID, visible: true }); };
  const repaired = await updateUserProfile(USER_ID, { leaderboardVisible: true }, deps);
  assert.equal(repaired.leaderboardVisible, true);
  assert.deepEqual(effects, ["db", "redis"]);
});

test("profile-public is disabled by default and uses generic not found responses", async () => {
  let reads = 0;
  const disabled = createProfilePublicHandler({verifySupabaseJwt:async()=>({valid:true,userId:USER_ID}),
    env: { PUBLIC_PROFILES_ENABLED: "0" },
    findPublicProfile: async () => { reads += 1; return profile(); },
    allowPublicRead: async () => true,
  });
  const disabledResponse = await disabled(event("GET", null, { handle: "blue-fox-482731" }));
  assert.equal(disabledResponse.statusCode, 404);
  assert.deepEqual(JSON.parse(disabledResponse.body), { error: "not_found" });
  assert.equal(reads, 0);

  const enabled = createProfilePublicHandler({verifySupabaseJwt:async()=>({valid:true,userId:USER_ID}),
    env: { PUBLIC_PROFILES_ENABLED: "1" },
    publicProfilesSwitch: async () => true,
    findPublicProfile: async () => null,
    allowPublicRead: async () => true,
  });
  const unknown = await enabled(event("GET", null, { handle: "unknown-player" }));
  const invalid = await enabled(event("GET", null, { handle: "not valid" }));
  assert.equal(unknown.statusCode, 404);
  assert.deepEqual(JSON.parse(unknown.body), JSON.parse(invalid.body));
});

test("profile-public returns current XP and level without internal fields", async () => {
  const handler = createProfilePublicHandler({verifySupabaseJwt:async()=>({valid:true,userId:USER_ID}),
    env: { PUBLIC_PROFILES_ENABLED: "1" },
    publicProfilesSwitch: async () => true,
    findPublicProfile: async () => profile(),
    getUserXpTotal: async (userId) => {
      assert.equal(userId, USER_ID);
      return 235;
    },
    allowPublicRead: async () => true,
  });
  const response = await handler(event("GET", null, { handle: "blue-fox-482731" }));
  const body = JSON.parse(response.body);
  assert.equal(response.statusCode, 200);
  assert.deepEqual(body, {
    handle: "blue-fox-482731",
    displayName: "Blue Fox 482731",
    avatar: { type: "default", variant: "fox-blue" },
    xp: 235,
    level: 3,
  });
  assert.equal("userId" in body, false);
  assert.equal("email" in body, false);
  assert.equal("avatarKey" in body, false);
  assert.equal("totalXp" in body, false);
});

test("profile-public fails closed when the XP store read fails", async () => {
  const handler = createProfilePublicHandler({verifySupabaseJwt:async()=>({valid:true,userId:USER_ID}),
    env: { PUBLIC_PROFILES_ENABLED: "1" },
    publicProfilesSwitch: async () => true,
    findPublicProfile: async () => profile(),
    getUserXpTotal: async () => { throw new Error("upstash_unavailable"); },
    allowPublicRead: async () => true,
  });
  const response = await handler(event("GET", null, { handle: "blue-fox-482731" }));
  assert.equal(response.statusCode, 500);
  assert.deepEqual(JSON.parse(response.body), { error: "server_error" });
  assert.equal(response.headers["cache-control"], "no-store");
  assert.equal(response.body.includes('"xp"'), false);
});

test("profile-public enables deploy previews when the function scope lacks the flag", () => {
  assert.equal(publicProfilesEnabled({ CONTEXT: "deploy-preview" }), true);
  assert.equal(publicProfilesEnabled({ CONTEXT: "deploy-preview", PUBLIC_PROFILES_ENABLED: "0" }), false);
  assert.equal(publicProfilesEnabled({ CONTEXT: "production" }), false);
  assert.equal(publicProfilesEnabled({}, { headers: { host: "deploy-preview-677--playkcswh.netlify.app" } }), true);
  assert.equal(publicProfilesEnabled({}, { headers: { host: "play.kcswh.pl" } }), false);
});

 test("blocked public identities are absent while owner projection remains available", async () => {
 const blocked = profile({publicProfileBlocked:true});
 assert.equal(publicProfile(blocked),null);
 assert.equal(ownerProfile(blocked).handle,blocked.handle);
 assert.equal(projectPublicPokerIdentity({public_profile_blocked:true,handle:blocked.handle,display_name:blocked.displayName,avatar_variant:"fox-blue"}),null);
 assert.equal(projectPublicPokerIdentity({handle:blocked.handle,display_name:blocked.displayName,avatar_variant:"fox-blue"}),null);
 const handler=createProfilePublicHandler({env:{PUBLIC_PROFILES_ENABLED:"1"},publicProfilesSwitch:async()=>true,verifySupabaseJwt:async()=>({valid:true,userId:USER_ID}),findPublicProfile:async()=>blocked,allowPublicRead:async()=>true});
 const response=await handler(event("GET",null,{handle:blocked.handle}));
 assert.equal(response.statusCode,404);
 assert.equal(response.headers["cache-control"],"no-store");
 assert.equal(JSON.stringify(response).includes(blocked.handle),false);
 });

test('public profile block migration: disposable PostgreSQL17, default, operator guard and unblock', {skip:!process.env.PROFILE_BLOCK_TEST_DB_URL}, async()=>{
 const {readFile}=await import('node:fs/promises');
 const {default:postgres}=await import('postgres');
 const url=new URL(process.env.PROFILE_BLOCK_TEST_DB_URL);
 assert.equal(url.hostname,'127.0.0.1'); assert.match(url.pathname,/_test$/);
 const sql=postgres(url.href,{max:1,prepare:false});
 try {
  assert.match((await sql`show server_version`)[0].server_version,/^17\./);
  assert.equal((await sql`select count(*)::int n from pg_tables where schemaname='public'`)[0].n,0);
  await sql.unsafe(`create schema private; create table public.user_profiles(user_id uuid primary key,avatar_variant text,avatar_revision int,leaderboard_visible boolean,protected jsonb);
   insert into public.user_profiles values ('${USER_ID}','fox-blue',7,true,'{"CH":100,"XP":20,"poker":"unchanged"}');`);
  await sql.unsafe(await readFile(new URL('../supabase/migrations/20261028180000_public_profile_block.sql',import.meta.url),'utf8'));
  const before=(await sql`select * from user_profiles`)[0];assert.equal(before.public_profile_blocked,false);
  // Reuse an existing unprivileged role or create one only inside this disposable cluster.
  await sql.unsafe(`do $$begin if not exists(select 1 from pg_roles where rolname='profile_block_test_user') then create role profile_block_test_user; end if; end$$;
   grant usage on schema public to profile_block_test_user;grant select,insert,update on public.user_profiles to profile_block_test_user;`);
  await sql.unsafe('set role profile_block_test_user');
  await assert.rejects(sql`update user_profiles set public_profile_blocked=true`,e=>e.code==='42501');
  await sql.unsafe('reset role');
  await sql`update user_profiles set public_profile_blocked=true`;
  assert.equal((await sql`select * from user_profiles where not public_profile_blocked`).length,0);
  await sql`update user_profiles set public_profile_blocked=true`;
  await sql`update user_profiles set public_profile_blocked=false`;
  assert.deepEqual((await sql`select * from user_profiles`)[0],before);
  await sql.unsafe('alter table user_profiles drop column public_profile_blocked');
  await assert.rejects(sql`select * from user_profiles where not public_profile_blocked`,e=>e.code==='42703');
 }finally{await sql.end();}
});

 test("profile-me keeps complete owner access for a publicly blocked account",async()=>{
 const blocked=profile({publicProfileBlocked:true,avatarRevision:9,leaderboardVisible:false});
 const expected=ownerProfile(profile({avatarRevision:9,leaderboardVisible:false}));
 const handler=createProfileMeHandler({
  verifySupabaseJwt:async()=>({valid:true,userId:USER_ID}),
  ensureUserProfile:async(id)=>{assert.equal(id,USER_ID);return blocked;},
  updateUserProfile:async(id)=>{assert.equal(id,USER_ID);return blocked;},
  getUserBalance:async()=>({balance:735}),loadPokerProjection:async()=>null
 });
 for(const request of [event("GET"),event("PATCH",{avatarVariant:"fox-blue",expectedRevision:9})]){
  const response=await handler(request);assert.equal(response.statusCode,200);
  assert.deepEqual(JSON.parse(response.body),expected);
 }
 const response=await handler(event("GET",null,{includePoker:"1"}));
 assert.equal(response.statusCode,200);
 assert.deepEqual(JSON.parse(response.body),{...expected,balance:735,poker:null});
 assert.equal(publicProfile(blocked),null);
 });

 test("findPublicProfile retains the block flag as defense in depth without restricting owner projection",async()=>{
 const {findPublicProfile}=await import("../netlify/functions/_shared/user-profile.mjs");
 for(const blocked of [false,true]){
  const result=await findPublicProfile("fox-123",async(query)=>{
   assert.match(query,/select[^;]*leaderboard_visible, public_profile_blocked/);
   assert.match(query,/and public_profile_blocked = false/);
   // Deliberately return a blocked row to test projection independently of the SQL filter.
   return [{user_id:USER_ID,handle:"fox-123",display_name:"Fox",avatar_variant:"fox-blue",avatar_revision:7,leaderboard_visible:false,public_profile_blocked:blocked}];
  });
  assert.equal(result.publicProfileBlocked,blocked);
  assert.equal(publicProfile(result)===null,blocked);
  assert.equal(ownerProfile(result).handle,"fox-123");
  assert.equal(ownerProfile(result).avatarRevision,7);
  assert.equal(ownerProfile(result).leaderboardVisible,false);
 }
 });


test("profile-public requires a verified viewer before any profile, XP or rate read", async () => {
 for(const token of ["", "invalid", "expired", "wrong-project"]){
  let reads=0;
  const handler=createProfilePublicHandler({env:{PUBLIC_PROFILES_ENABLED:"1"},verifySupabaseJwt:async()=>({valid:false}),findPublicProfile:async()=>{reads++;return profile();},allowPublicRead:async()=>{reads++;return true;},getUserXpTotal:async()=>{reads++;return 10;}});
  const request=event("GET",null,{handle:profile().handle});request.headers.authorization=token?"Bearer "+token:"";
  const response=await handler(request);assert.equal(response.statusCode,401);assert.deepEqual(JSON.parse(response.body),{error:"unauthorized"});assert.equal(response.headers["cache-control"],"no-store");assert.equal(reads,0);
 }
});

test("profile-public OPTIONS stays unauthenticated and verifier errors fail closed", async()=>{
 let calls=0;const handler=createProfilePublicHandler({env:{PUBLIC_PROFILES_ENABLED:"1"},verifySupabaseJwt:async()=>{calls++;throw Error("private verifier detail");},findPublicProfile:async()=>{throw Error("must not read");}});
 const options=await handler(event("OPTIONS"));assert.equal(options.statusCode,204);assert.equal(calls,0);
 const response=await handler(event("GET"));assert.equal(response.statusCode,500);assert.equal(calls,1);assert.equal(response.headers["cache-control"],"no-store");assert.equal(response.body.includes("private verifier detail"),false);
});

test("owner badge preference PATCH validates input and uses the verified account", async () => {
  const calls = [];
  const handler = createProfileMeHandler({
    verifySupabaseJwt: async () => ({ valid: true, userId: USER_ID }),
    attachPublishedPhotos: async profiles => profiles,
    updateUserProfile: async (id, patch) => {
      calls.push([id, patch]);
      if (patch.supporterBadge === "silver") {
        throw Object.assign(new Error("invalid_request"), { code: "invalid_request", status: 400 });
      }
      return profile({ badgePreferences: { owned: ["bronze"], selected: patch.supporterBadge, visible: false } });
    },
  });
  for (const patch of [{ supporterBadge: "platinum" }, { supporterBadgeVisible: "false" }]) {
    const response = await handler(event("PATCH", patch));
    assert.deepEqual([response.statusCode, JSON.parse(response.body)], [400, { error: "invalid_request" }]);
  }
  assert.equal(calls.length, 0);
  assert.equal((await handler(event("PATCH", { supporterBadge: "silver" }))).statusCode, 400);
  for (const selected of ["bronze", null]) {
    const patch = { supporterBadge: selected, supporterBadgeVisible: false };
    const response = await handler(event("PATCH", patch));
    assert.equal(response.statusCode, 200);
    assert.deepEqual(calls.at(-1), [USER_ID, patch]);
    const body = JSON.parse(response.body);
    assert.deepEqual(body.ownedSupporterBadges, ["bronze"]);
    assert.equal(body.supporterBadge, selected);
    assert.equal(body.supporterBadgeVisible, false);
  }
});

test("public profile omits the badge when its SQL projection fails", async () => {
  const { findPublicProfile } = await import("../netlify/functions/_shared/user-profile.mjs");
  const queries = [];
  const found = await findPublicProfile(profile().handle, async query => {
    queries.push(query);
    if (queries.length === 1) throw Object.assign(new Error("projection unavailable"), { code: "42883" });
    return [dbProfile()];
  });
  assert.match(queries[0], /play_support_public_badge/);
  assert.doesNotMatch(queries[1], /play_support_public_badge/);
  assert.equal(Object.hasOwn(publicProfile(found), "supporterBadge"), false);
});

test("supporter profile migration on disposable PostgreSQL", { skip: !process.env.PROFILE_BADGE_TEST_DB_URL }, async () => {
  const { readFile, readdir } = await import("node:fs/promises");
  const { default: postgres } = await import("postgres");
  const { findPublicProfile } = await import("../netlify/functions/_shared/user-profile.mjs");
  const url = new URL(process.env.PROFILE_BADGE_TEST_DB_URL);
  assert.equal(url.hostname, "127.0.0.1");
  assert.match(url.pathname, /_test$/);
  const sql = postgres(url.href, { max: 1, prepare: false, onnotice: () => {} });
  const rollback = new Error("rollback disposable profile fixtures");
  try {
    await assert.rejects(sql.begin(async tx => {
      assert.match((await tx`show server_version`)[0].server_version, /^17\./);
      await tx.unsafe(`
        create role anon; create role authenticated; create role service_role;
        create schema private; create schema auth;
        grant usage on schema private to service_role;
        create table auth.users(id uuid primary key);
        create table public.account_deletion_requests(old_user_id uuid, request_id uuid,
          lease_generation bigint, phase text, status text, lease_until timestamptz);
        alter table public.account_deletion_requests enable row level security;
        create table public.user_profiles(user_id uuid primary key, handle text, display_name text, avatar_key text,
          avatar_variant text, avatar_revision integer, google_photo_suppressed boolean, leaderboard_visible boolean,
          public_profile_blocked boolean default false);
        alter table public.user_profiles enable row level security;
        grant select on public.user_profiles to service_role;
        create policy profile_read on public.user_profiles for select to service_role using (true);
      `);
      const dir = new URL("../supabase/migrations/", import.meta.url);
      const files = await readdir(dir);
      for (const suffix of ["storage", "transitions", "account_cleanup", "transition_ownership", "ws_boundary", "profile_preferences", "celebration"]) {
        await tx.unsafe(await readFile(new URL(files.find(file => file.endsWith(`_play_support_${suffix}.sql`)), dir), "utf8"));
      }
      await tx`insert into auth.users values (${USER_ID})`;
      await tx`insert into public.user_profiles(user_id, handle) values (${USER_ID}, 'badge-user')`;
      await tx`with receipts as (
        insert into private.play_support_receipts(package_name, token_hash, sku, provider_state, is_test)
        select 'pl.kcswh.arcadepoker.stage', sha256(convert_to(sku, 'UTF8')), sku, 'PURCHASED', true
        from (values ('supporter_gold'), ('supporter_bronze')) v(sku) returning id, sku
      ) insert into private.play_support_entitlements(user_id, sku, source_receipt_id)
        select ${USER_ID}, sku, id from receipts`;
      await tx.unsafe("set local role service_role");
      const runSql = (query, params) => tx.unsafe(query, params);
      const publicBadge = async () => publicProfile(await findPublicProfile("badge-user", runSql)).supporterBadge;
      const owner = async () => ownerProfile(await ensureUserProfile(USER_ID, { executeSql: runSql, includeBadges: true }));
      const set = async (select, sku, visible = null) =>
        (await tx`select private.play_support_set_preference(${USER_ID}, ${select}, ${sku}, ${visible}) as result`)[0].result;
      assert.deepEqual((await owner()).ownedSupporterBadges, ["bronze", "gold"]);
      assert.equal(await publicBadge(), "gold");
      const patch = payload => updateUserProfile(USER_ID, payload, {
        executeSql: runSql, beginSql: callback => tx.savepoint(callback), env: {},
      });
      assert.equal(ownerProfile(await patch({ supporterBadge: "bronze" })).supporterBadge, "bronze");
      assert.equal(await publicBadge(), "bronze");
      await assert.rejects(patch({ supporterBadge: "silver" }), { code: "invalid_request", status: 400 });
      assert.equal(await set(true, "supporter_silver", false), "invalid_badge");
      assert.equal(await set(true, "supporter_unknown"), "invalid_badge");
      assert.equal(await publicBadge(), "bronze");
      assert.equal(await set(false, null, false), "ok");
      assert.equal((await owner()).supporterBadge, "bronze");
      assert.equal((await owner()).supporterBadgeVisible, false);
      assert.equal(await publicBadge(), undefined);
      assert.equal(await set(true, null, true), "ok");
      assert.equal((await owner()).supporterBadge, null);
      assert.equal(await publicBadge(), "gold");
      const cel1 = (await owner()).supporterCelebration;
      assert.ok(cel1 && ["bronze", "gold"].includes(cel1.tier) && typeof cel1.event === "string");
      assert.equal((await tx`select private.play_support_claim_celebration('00000000-0000-4000-8000-000000000099', ${cel1.event}) as tier`)[0].tier, null);
      assert.equal(ownerProfile(await patch({ claimSupporterCelebration: cel1.event })).tier, cel1.tier);
      await assert.rejects(patch({ claimSupporterCelebration: cel1.event }), { code: "celebration_not_claimable", status: 409 });
      assert.equal((await tx`select private.play_support_claim_celebration(${USER_ID}, ${cel1.event}) as tier`)[0].tier, null);
      await tx.unsafe("reset role");
      const cel2 = (await owner()).supporterCelebration;
      assert.ok(cel2 && cel2.event !== cel1.event);
      await tx`update private.play_support_entitlements set granted_at = now() - interval '11 minutes' where user_id = ${USER_ID} and grant_event_id = ${cel2.event}::uuid`;
      assert.equal((await owner()).supporterCelebration, undefined);
      assert.equal((await tx`select private.play_support_claim_celebration(${USER_ID}, ${cel2.event}) as tier`)[0].tier, null);
      await tx`update public.user_profiles set public_profile_blocked = true`;
      const projected = async () => (await tx`select private.play_support_public_badge(${USER_ID}) as badge`)[0].badge;
      assert.equal(await projected(), null);
      await tx`update public.user_profiles set public_profile_blocked = false`;
      await tx`insert into public.account_deletion_requests(old_user_id) values (${USER_ID})`;
      assert.equal(await projected(), null);
      assert.equal(await set(true, null), "inactive");
      await tx`delete from public.account_deletion_requests`;
      await tx`delete from auth.users`;
      assert.equal(await projected(), null);
      for (const role of ["anon", "authenticated", "arcade_ws_runtime", "service_role"]) {
        const [acl] = await tx`select has_function_privilege(${role},
          'private.play_support_set_preference(uuid,boolean,text,boolean)', 'EXECUTE') as setter,
          has_function_privilege(${role}, 'private.play_support_owner_projection(uuid)', 'EXECUTE') as owner_read,
          has_function_privilege(${role}, 'private.play_support_public_badge(uuid)', 'EXECUTE') as public_read,
          has_table_privilege(${role}, 'private.play_support_entitlements', 'INSERT,UPDATE,DELETE') as entitlement_write`;
        const server = role === "service_role";
        assert.deepEqual({ ...acl }, { setter: server, owner_read: server, public_read: server, entitlement_write: false });
        const [claimAcl] = await tx`select has_function_privilege(${role}, 'private.play_support_claim_celebration(uuid,text)', 'EXECUTE') as claim`;
        assert.equal(claimAcl.claim, server);
      }
      throw rollback;
    }), error => error === rollback);
  } finally {
    await sql.end();
  }
});

test("profile-me celebration claim succeeds once, rejects replay, and handles absent badge fields", async () => {
  const claimed = new Set();
  const handler = createProfileMeHandler({
    verifySupabaseJwt: async () => ({ valid: true, userId: USER_ID }),
    attachPublishedPhotos: async profiles => profiles,
    ensureUserProfile: async () => profile({ badgePreferences: undefined }),
    updateUserProfile: async (_id, patch) => {
      if (claimed.has(patch.claimSupporterCelebration)) {
        throw Object.assign(new Error("celebration_not_claimable"), { code: "celebration_not_claimable", status: 409 });
      }
      claimed.add(patch.claimSupporterCelebration);
      return profile({ badgePreferences: { owned: ["gold"], selected: null, visible: true, celebration: null }, claimedSupporterCelebrationTier: "gold" });
    },
  });
  const getRes = await handler(event("GET"));
  assert.equal(getRes.statusCode, 200);
  assert.equal(Object.hasOwn(JSON.parse(getRes.body), "supporterCelebration"), false);
  const badRes = await handler(event("PATCH", { claimSupporterCelebration: "" }));
  assert.deepEqual([badRes.statusCode, JSON.parse(badRes.body)], [400, { error: "invalid_request" }]);
  const okRes = await handler(event("PATCH", { claimSupporterCelebration: "ev-1" }));
  assert.equal(okRes.statusCode, 200);
  const okBody = JSON.parse(okRes.body);
  assert.equal(okBody.tier, "gold");
  assert.equal(Object.hasOwn(okBody, "supporterCelebration"), false);
  const replayRes = await handler(event("PATCH", { claimSupporterCelebration: "ev-1" }));
  assert.deepEqual([replayRes.statusCode, JSON.parse(replayRes.body)], [409, { error: "celebration_not_claimable" }]);
});

test("profile_revision (#1312): owner-visible changes and explicit badge bumps raise it once; other updates keep it", async () => {
 const { PGlite } = await import("@electric-sql/pglite");
 const { readFile } = await import("node:fs/promises");
 const db = new PGlite();
 try {
  await db.exec(`create schema private; create role anon; create role authenticated;
   create table public.user_profiles(user_id uuid primary key, handle text, display_name text, avatar_key text, avatar_variant text,
    avatar_revision int not null default 1, google_photo_suppressed boolean not null default false, leaderboard_visible boolean not null default true,
    public_profile_blocked boolean not null default false, updated_at timestamptz);
   insert into public.user_profiles(user_id, handle, display_name, avatar_variant) values ('${USER_ID}', 'fox-123', 'Fox', 'fox-blue');`);
  await db.exec(await readFile(new URL("../supabase/migrations/20261216230000_profile_revision.sql", import.meta.url), "utf8"));
  const rev = async () => (await db.query("select profile_revision::int as r from public.user_profiles")).rows[0].r;
  assert.equal(await rev(), 1);
  await db.exec("update public.user_profiles set leaderboard_visible = false"); assert.equal(await rev(), 2);
  await db.exec("update public.user_profiles set avatar_variant = 'owl-green', avatar_revision = avatar_revision + 1"); assert.equal(await rev(), 3);
  await db.exec("update public.user_profiles set updated_at = now()"); assert.equal(await rev(), 3, "a non-visible column keeps the revision");
  await db.exec("update public.user_profiles set leaderboard_visible = false"); assert.equal(await rev(), 3, "an unchanged value keeps the revision");
  // The supporter badge writer bumps explicitly (user-profile.mjs bumpProfileRevision): exactly one step.
  await db.exec("update public.user_profiles set profile_revision = profile_revision + 1"); assert.equal(await rev(), 4);
  // A writer can never move it backwards or keep it while changing a visible field.
  await db.exec("update public.user_profiles set profile_revision = 1, display_name = 'Fox 2'"); assert.equal(await rev(), 5);
 } finally { await db.close(); }
});
