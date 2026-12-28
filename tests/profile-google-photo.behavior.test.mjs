import assert from "node:assert/strict";
import { generateKeyPairSync, randomBytes, randomUUID, sign } from "node:crypto";
import { readFile } from "node:fs/promises";
import test, { afterEach } from "node:test";
import vm from "node:vm";
import { PGlite } from "@electric-sql/pglite";
import sharp from "sharp";

// #1140 UGC phase D: voluntary Google photo against the real phase D migration in an in-process Postgres.
// The fixture stands in for #1155 (profile columns, Terms policy), account deletion and phase C (avatar holds).
const photo = await import("../netlify/functions/_shared/profile-google-photo.mjs");
const { publishedPhotoKeys, attachPublishedPhotos } = await import("../netlify/functions/_shared/profile-photo-publication.mjs");
const { publicProfile } = await import("../netlify/functions/_shared/user-profile.mjs");
const { createProfileGooglePhotoHandler } = await import("../netlify/functions/profile-google-photo.mjs");
const migration = await readFile(new URL("../supabase/migrations/20261107140000_google_photo_consent.sql", import.meta.url), "utf8");

const NOTICE = photo.GOOGLE_PHOTO_NOTICE_VERSION;
const TOKEN = "ya29.test-provider-token-0000";
const PICTURE = "https://lh3.googleusercontent.com/a/ACg8ocTestPhoto=s96-c";
const PNG = await sharp({ create: { width: 300, height: 200, channels: 3, background: "#c33" } }).withMetadata({orientation:6}).png().toBuffer();
// A valid image that is larger than 1 MiB: only the stream limit can refuse it.
const LARGE_PNG = await sharp(randomBytes(1000 * 1000 * 3), { raw: { width: 1000, height: 1000, channels: 3 } }).png({ compressionLevel: 0 }).toBuffer();

const databases = new Set();
afterEach(async () => { for (const db of databases) await db.close(); databases.clear(); });

async function database({ holds = true, guard = false } = {}) {
  const db = new PGlite();
  databases.add(db);
  await db.exec(`create role anon; create role authenticated; create role service_role; create schema auth; create schema private; create schema storage; create table storage.buckets(id text primary key,public boolean); insert into storage.buckets values('profile-avatar-uploads',false);
  grant usage on schema private to service_role;
  create table auth.users(id uuid primary key, is_anonymous boolean default false);
  create table auth.identities(id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade, provider text not null, provider_id text not null, identity_data jsonb);
  create table public.user_profiles(user_id uuid primary key references auth.users(id) on delete cascade, handle text not null, display_name text not null,
    avatar_key text, avatar_variant text not null default 'fox-blue', avatar_revision integer not null default 1, google_photo_suppressed boolean not null default false,
    leaderboard_visible boolean not null default true, public_profile_blocked boolean not null default false);
  create table public.account_deletion_requests(old_user_id uuid);
  create table private.account_avatar_objects(user_id uuid not null, output_path text not null, deleted_at timestamptz, primary key (user_id, output_path));
  create table public.profile_avatar_uploads(id uuid primary key, user_id uuid not null references auth.users(id) on delete cascade, source_path text not null unique,
    declared_mime_type text not null, declared_size integer not null, created_at timestamptz default now(), expires_at timestamptz not null, consumed_at timestamptz,
    tracking_version integer, signing_finished_at timestamptz, capability_until timestamptz, output_path text, output_write_started_at timestamptz,
    output_write_finished_at timestamptz, source_deleted_at timestamptz, output_deleted_at timestamptz);
  create table private.profile_terms_policy(singleton boolean primary key, version text not null, active boolean not null, variants_enabled boolean not null);
  insert into private.profile_terms_policy values (true, 'a1', false, false);
  create table private.profile_terms_receipts(subject_kind text, subject_id text, account_user_id uuid, terms_version text, accepted_at timestamptz default now(), request_id text, expires_at timestamptz);`);
  if (holds) await db.exec("create table private.ugc_avatar_holds(user_id uuid primary key references auth.users(id) on delete cascade, admin_user_id uuid not null);");
  if (guard) {
    await db.exec("alter table public.account_deletion_requests add column request_id uuid,add column status text,add column phase text,add column lease_until timestamptz,add column progress jsonb;");
    const source=await readFile(new URL('../supabase/migrations/20261019170000_account_avatar_manifest_guards.sql',import.meta.url),'utf8');
    const start=source.indexOf('create function public.account_avatar_manifest_guard_v3()');
    const end=source.indexOf('alter table public.profile_avatar_uploads disable trigger',start);
    await db.exec(source.slice(start,end));
  }
  await db.exec(migration);
  const executeSql = async (query, params = []) => (await db.query(query, params)).rows;
  const beginSql = (work) => db.transaction((tx) => work({ unsafe: async (query, params = []) => (await tx.query(query, params)).rows }));
  let serial = 1;
  const user = async ({ google = "google-sub-1", avatarKey = null } = {}) => {
    const id = randomUUID();
    await executeSql("insert into auth.users(id) values($1)", [id]);
    if (google) await executeSql("insert into auth.identities(user_id, provider, provider_id) values($1,'google',$2)", [id, google]);
    await executeSql("insert into public.user_profiles(user_id, handle, display_name, avatar_key) values($1,$2,$3,$4)", [id, `player-${serial}`, `Player ${serial}`, avatarKey]);
    serial += 1;
    return id;
  };
  return { db, executeSql, beginSql, user };
}

// Fake network: Google userinfo, the Google image host and our Storage. Records every call.
function network(env, { sub = "google-sub-1", picture = PICTURE, image = PNG, userinfoStatus = 200, imageHeaders = {}, onUserinfo, onImage, onStorage, deleteStatus = 200, tracking = true } = {}) {
  const calls = [];
  const fetch = async (url, options = {}) => {
    const call = { url: String(url), method: options.method || "GET", headers: { ...(options.headers || {}) }, redirect: options.redirect, body: typeof options.body === "string" ? options.body : null, bytes:Buffer.isBuffer(options.body)?Buffer.from(options.body):null };
    calls.push(call);
    if (call.url === "https://openidconnect.googleapis.com/v1/userinfo") {
      if (onUserinfo) await onUserinfo();
      return new Response(JSON.stringify({ sub, picture }), { status: userinfoStatus, headers: { "content-type": "application/json" } });
    }
    if (call.url.startsWith("https://lh3.googleusercontent.com/")) {
      if (onImage) await onImage();
      return new Response(image, { status: 200, headers: { "content-type": "image/png", ...imageHeaders } });
    }
    if (call.url.startsWith("https://test.supabase.co/storage/")) {
      if (onStorage) await onStorage(call);
      if (call.url.endsWith('/object/sign/profile-avatar-uploads')) {
        const payload=JSON.parse(call.body);
        return new Response(JSON.stringify(payload.paths.map(path=>({path,signedURL:'/object/sign/profile-avatar-uploads/'+path+'?token=synthetic'}))));
      }
      return new Response("{}", { status: call.method === "DELETE" ? deleteStatus : 200 });
    }
    throw new Error(`unexpected fetch ${call.url}`);
  };
  const deps = { executeSql: env.executeSql, beginSql: env.beginSql, fetch, storageConfig: { baseUrl: "https://test.supabase.co", serviceKey: "service-key" }, env: { GOOGLE_PHOTO_IMPORT_ENABLED: "1", UGC_SAFETY_ENABLED: "1", ...(tracking ? { ACCOUNT_DELETION_AVATAR_TRACKING_ENABLED: "1" } : {}) } };
  return { calls, deps };
}

const privatePath=key=>'pending/'+key.slice(0,-5);
const input = (over = {}) => ({ action: "import", consent: true, noticeVersion: NOTICE, providerToken: TOKEN, ...over });
const profileRow = async (env, id) => (await env.executeSql("select avatar_key, avatar_revision, google_photo_suppressed from public.user_profiles where user_id=$1", [id]))[0];
const consentRow = async (env, id) => (await env.executeSql("select decision, notice_version, consent_revision, withdrawn_at, imported_avatar_key from private.profile_photo_consents where user_id=$1", [id]))[0];

test("sign-in answers follow the account, never grant consent and guard stale imports", async () => {
  const db = await database();
  for (const migrationName of ["20261217010000_runtime_switches", "20261221150000_runtime_switches_v2",
    "20261222210000_runtime_switches_facebook_photo", "20261227190000_photo_signin_offer", "20261227190000_photo_signin_offer"]) {
    await db.db.exec(await readFile(new URL(`../supabase/migrations/${migrationName}.sql`, import.meta.url), "utf8"));
  }
  assert.deepEqual(await db.executeSql("select enabled from private.feature_switches where name='photo_signin_offer'"), [{ enabled: false }]);
  assert.deepEqual(await db.executeSql("select enabled from private.feature_switch_history where name='photo_signin_offer'"), [{ enabled: false }]);
  const first = await db.user(), second = await db.user(), changed = await db.user();
  const { calls, deps } = network(db);
  const on = { ...deps, signInOfferEnabled: true, facebookPhotoEnabled: true };
  const offer = async user => (await photo.googlePhotoStatus(user, on)).signInOffer;
  assert.equal((await photo.googlePhotoStatus(first, deps)).signInOffer, undefined);
  assert.deepEqual(await offer(first), { google: true, facebook: false });
  await assert.rejects(photo.dismissPhotoOffer(first, "facebook", on));
  await db.executeSql("insert into auth.identities(user_id, provider, provider_id) values($1,'facebook','987')", [first]);
  await photo.dismissPhotoOffer(first, "google", on);
  await photo.dismissPhotoOffer(first, "google", on);
  assert.deepEqual(await offer(first), { google: false, facebook: true });
  assert.equal(await consentRow(db, first), undefined);
  assert.equal((await offer(second)).google, true);
  await assert.rejects(photo.importGooglePhoto(first, input({ signInOffer: true }), on), e => e.code === "stale_avatar_revision");
  await db.executeSql("update public.user_profiles set avatar_revision=2 where user_id=$1", [changed]);
  assert.equal((await offer(changed)).google, false);
  await assert.rejects(photo.importGooglePhoto(changed, input({ signInOffer: true }), on), e => e.code === "stale_avatar_revision");
  assert.equal(calls.length, 0);
  assert.equal((await photo.importGooglePhoto(second, input({ signInOffer: true }), on)).photoInUse, true);
  assert.equal((await offer(second)).google, false);
  assert.equal((await photo.importGooglePhoto(first, input(), on)).photoInUse, true, "manual choice still available");
  await db.executeSql("delete from auth.users where id=$1", [first]);
  assert.deepEqual(await db.executeSql("select provider from private.profile_photo_offer_answers where user_id=$1", [first]), []);
});

test("an explicit import proves the Google account, stores a normalized copy tracked first, and publishes it on WWW only with consent", async () => {
  const env = await database();
  const id = await env.user();
  let atWrite = null;
  const net = network(env, {
    onStorage: async (call) => {
      if (call.method === "POST") atWrite = (await env.executeSql("select output_path, tracking_version, signing_finished_at is not null as signed, capability_until > now() + interval '7199 seconds' as horizon, output_write_started_at is not null as started, output_write_finished_at is null as open, source_deleted_at is not null as no_source from public.profile_avatar_uploads where user_id=$1", [id]))[0];
    },
  });
  const status = await photo.importGooglePhoto(id, input(), net.deps);
  assert.equal(status.photoInUse, true);
  assert.equal(status.consent.decision, "granted");
  assert.equal(status.consent.noticeVersion, NOTICE);
  const profile = await profileRow(env, id);
  assert.match(profile.avatar_key, /^[0-9a-f-]{36}\.webp$/);
  assert.deepEqual([profile.avatar_revision, profile.google_photo_suppressed], [2, false]);
  assert.deepEqual(await consentRow(env, id), { decision: "granted", notice_version: NOTICE, consent_revision: 1, withdrawn_at: null, imported_avatar_key: profile.avatar_key });
  assert.deepEqual(atWrite, { output_path: null, tracking_version: 3, signed: true, horizon: true, started: false, open: true, no_source: false }, "the write is an open V3 manifest intent while it runs");
  assert.equal((await env.executeSql("select count(*)::int n from public.profile_avatar_uploads where user_id=$1 and signing_finished_at is not null", [id]))[0].n, 1, "the private-source capability stays covered after the POST");
  assert.equal((await env.executeSql("select count(*)::int n from private.account_avatar_objects where user_id=$1 and output_path=$2", [id, profile.avatar_key]))[0].n, 0);

  const legacy = await database();
  const lid = await legacy.user();
  const lnet = network(legacy, { tracking: false });
  await assert.rejects(photo.importGooglePhoto(lid, input(), lnet.deps), e => e.code === 'avatar_tracking_unavailable');
  assert.equal(lnet.calls.length, 0, 'Google import requires deletion tracking before any I/O');

  const [userinfo, download, upload] = net.calls;
  assert.equal(userinfo.headers.Authorization, `Bearer ${TOKEN}`);
  assert.equal(userinfo.redirect, "error");
  assert.equal(download.url, "https://lh3.googleusercontent.com/a/ACg8ocTestPhoto=s256-c");
  assert.equal(download.redirect, "error");
  assert.equal(Object.keys(download.headers).some((h) => /authorization|apikey/i.test(h)), false, "no credentials to the image host");
  assert.equal(upload.url, `https://test.supabase.co/storage/v1/object/profile-avatar-uploads/pending/${profile.avatar_key.slice(0,-5)}`);
  assert.deepEqual([upload.headers["content-type"], upload.headers["cache-control"], upload.headers["x-upsert"]], ["image/webp", "0", "false"]);
  const normalized=await sharp(upload.bytes).metadata();
  assert.deepEqual([normalized.format,normalized.width,normalized.height,normalized.orientation,normalized.exif],['webp',256,256,undefined,undefined]);

  const keys = await publishedPhotoKeys([id], net.deps);
  assert.equal(keys.get(id), profile.avatar_key);
  // #1305: across a block (either direction) the Google photo is not published to that viewer; others still see it.
  await env.executeSql("create table if not exists private.user_blocks(blocker_user_id uuid not null, blocked_user_id uuid not null, primary key(blocker_user_id, blocked_user_id))");
  const blocked = randomUUID(), blocker = randomUUID(), stranger = randomUUID();
  await env.executeSql("insert into private.user_blocks values ($1, $2), ($3, $1)", [id, blocked, blocker]);
  assert.equal((await publishedPhotoKeys([id], { ...net.deps, viewerId: blocked })).size, 0, 'the person I blocked does not get my photo');
  assert.equal((await publishedPhotoKeys([id], { ...net.deps, viewerId: blocker })).size, 0, 'someone who blocked me does not get my photo');
  assert.equal((await publishedPhotoKeys([id], { ...net.deps, viewerId: stranger })).get(id), profile.avatar_key, 'unblocked viewers still see it');
  assert.equal((await publishedPhotoKeys([id], { ...net.deps, viewerId: 'not-a-uuid' })).get(id), profile.avatar_key, 'an invalid viewer id is ignored, not trusted');
  assert.equal((await publishedPhotoKeys([id], { ...net.deps, env: {} })).size, 0, "nothing is published while the flag is off");
  process.env.SUPABASE_URL = "https://test.supabase.co";
  const base = { userId: id, handle: "player-1", displayName: "Player 1", avatarKey: profile.avatar_key, avatarVariant: "fox-blue" };
  const [decorated]=await attachPublishedPhotos([base],net.deps);
  assert.deepEqual(publicProfile(decorated).avatar,{type:'uploaded',variant:'fox-blue',url:`https://test.supabase.co/storage/v1/object/sign/profile-avatar-uploads/${privatePath(profile.avatar_key)}?token=synthetic`});
  const sign=net.calls.find(call=>call.url.endsWith('/object/sign/profile-avatar-uploads'));
  assert.deepEqual(JSON.parse(sign.body),{expiresIn:60,paths:[privatePath(profile.avatar_key)]});
  assert.deepEqual(publicProfile(base).avatar, { type: "default", variant: "fox-blue" }, "an avatar key without consent stays unpublished");

  // Choosing an Arcade avatar later (phase A detaches the key and suppresses) stops publication.
  await env.executeSql("update public.user_profiles set avatar_key = null, google_photo_suppressed = true where user_id=$1", [id]);
  assert.equal((await publishedPhotoKeys([id], net.deps)).size, 0);
});

test("nothing leaves the server without a valid explicit request, a linked Google identity, current Terms and no moderator hold", async () => {
  const env = await database();
  const id = await env.user();
  for (const [bad, code] of [[{ consent: false }, "consent_required"], [{ consent: "yes" }, "consent_required"], [{ noticeVersion: "old" }, "notice_version_changed"],
    [{ providerToken: "" }, "google_proof_required"], [{ extra: 1 }, "invalid_request"]]) {
    const net = network(env);
    await assert.rejects(photo.importGooglePhoto(id, input(bad), net.deps), (e) => e.code === code, code);
    assert.equal(net.calls.length, 0, `${code}: no network call`);
  }
  const cases = [
    [async () => env.user({ google: null }), "google_identity_required"],
    [async () => { const u = await env.user(); await env.executeSql("insert into private.ugc_avatar_holds values($1,$2)", [u, randomUUID()]); return u; }, "photo_import_blocked"],
    [async () => { const u = await env.user(); await env.executeSql("insert into public.account_deletion_requests values($1)", [u]); return u; }, "account_not_active"],
  ];
  for (const [make, code] of cases) {
    const u = await make();
    const net = network(env);
    await assert.rejects(photo.importGooglePhoto(u, input(), net.deps), (e) => e.code === code, code);
    assert.equal(net.calls.length, 0, `${code}: no network call`);
  }
  await env.executeSql("update private.profile_terms_policy set active = true", []);
  const net = network(env);
  await assert.rejects(photo.importGooglePhoto(id, input(), net.deps), (e) => e.code === "terms_required");
  assert.equal(net.calls.length, 0);

  const noPhaseC = await database({ holds: false });
  const u = await noPhaseC.user();
  const netC = network(noPhaseC);
  await assert.rejects(photo.importGooglePhoto(u, input(), netC.deps), (e) => e.code === "photo_import_unavailable", "fails closed without the phase C hold table");
  assert.equal(netC.calls.length, 0);
});

test("a wrong proof or an unusable photo changes nothing and stores nothing", async () => {
  assert.ok(LARGE_PNG.length > 1024 * 1024 && (await sharp(LARGE_PNG).metadata()).width === 1000, "fixture: valid image over 1 MiB");
  const env = await database();
  const id = await env.user();
  const variants = [
    [{ sub: "someone-else" }, "google_proof_invalid", 1],
    [{ userinfoStatus: 401 }, "google_proof_invalid", 1],
    [{ picture: "https://evil.example.com/a.png" }, "google_photo_unavailable", 1],
    [{ picture: "http://lh3.googleusercontent.com/a/x" }, "google_photo_unavailable", 1],
    [{ picture: "https://lh3.googleusercontent.com:8443/a/x" }, "google_photo_unavailable", 1],
    [{ picture: null }, "google_photo_unavailable", 1],
    [{ imageHeaders: { "content-length": String(2 * 1024 * 1024) } }, "google_photo_unavailable", 2],
    [{ image: LARGE_PNG }, "google_photo_unavailable", 2],
    [{ image: Buffer.from("<svg xmlns='http://www.w3.org/2000/svg'/>") }, "google_photo_unavailable", 2],
  ];
  for (const [options, code, expectedCalls] of variants) {
    const net = network(env, options);
    await assert.rejects(photo.importGooglePhoto(id, input(), net.deps), (e) => e.code === code, JSON.stringify(options).slice(0, 60));
    assert.equal(net.calls.length, expectedCalls, "no Storage call");
  }
  assert.deepEqual(await profileRow(env, id), { avatar_key: null, avatar_revision: 1, google_photo_suppressed: false });
  assert.equal(await consentRow(env, id), undefined, "no consent row without a completed import");
  assert.equal((await env.executeSql("select count(*)::int n from private.account_avatar_objects", []))[0].n, 0);
  assert.equal((await env.executeSql("select count(*)::int n from public.profile_avatar_uploads", []))[0].n, 0);
});

test("a change during the import (new avatar choice or a moderator hold) wins: the new copy is deleted and nothing is attached", async () => {
  for (const [label, during, code] of [
    ["avatar changed", (env, id) => env.executeSql("update public.user_profiles set avatar_revision = avatar_revision + 1 where user_id=$1", [id]), "stale_avatar_revision"],
    ["moderator hold", (env, id) => env.executeSql("insert into private.ugc_avatar_holds values($1,$2)", [id, randomUUID()]), "photo_import_blocked"],
  ]) {
    const env = await database();
    const id = await env.user();
    const net = network(env, { onImage: () => during(env, id) });
    await assert.rejects(photo.importGooglePhoto(id, input(), net.deps), (e) => e.code === code, label);
    const posted = net.calls.find((c) => c.method === "POST");
    const removed = net.calls.find((c) => c.method === "DELETE");
    assert.ok(posted && removed, `${label}: the written copy is deleted`);
    assert.equal((await profileRow(env, id)).avatar_key, null);
    assert.equal(await consentRow(env, id), undefined);
    assert.equal((await env.executeSql("select count(*)::int n from public.profile_avatar_uploads where user_id=$1 and signing_finished_at is not null", [id]))[0].n, 1, `${label}: stays in the manifest for the purge`);
  }
});

test("an account deletion during the write never loses the object: it stays in the manifest, uncertain if the write is uncertain", async () => {
  const env = await database();
  const id = await env.user();
  const net = network(env, { deleteStatus: 500, onStorage: async (call) => { if (call.method === "POST") await env.executeSql("insert into public.account_deletion_requests values($1)", [id]); } });
  await assert.rejects(photo.importGooglePhoto(id, input(), net.deps), (e) => e.code === "account_not_active");
  const [row] = await env.executeSql("select source_path,signing_finished_at is not null as finished,source_deleted_at from public.profile_avatar_uploads where user_id=$1", [id]);
  assert.ok(net.calls.some((c) => c.method === "DELETE"), "compensating delete attempted");
  assert.deepEqual([!!row.source_path, row.finished, row.source_deleted_at], [true, true, null], "a failed compensation leaves a confirmed manifest output for the purge");
  assert.equal((await profileRow(env, id)).avatar_key, null);

  const lost = await database();
  const lid = await lost.user();
  const lnet = network(lost, { onStorage: async (call) => { if (call.method === "POST") throw new Error("response lost"); } });
  await assert.rejects(photo.importGooglePhoto(lid, input(), lnet.deps));
  const [uncertain] = await lost.executeSql("select signing_finished_at is not null as started,source_deleted_at from public.profile_avatar_uploads where user_id=$1", [lid]);
  assert.deepEqual([uncertain.started, uncertain.source_deleted_at], [true, null], "a lost write response stays uncertain for the deletion reconciliation");
});

test("a copy from a failed or uncertain import stays listed until deleted: it blocks a new import and the next withdrawal deletes it", async () => {
  const env = await database();
  const id = await env.user();
  const net = network(env, { deleteStatus: 500, onImage: () => photo.withdrawGooglePhoto(id, network(env).deps) });
  await assert.rejects(photo.importGooglePhoto(id, input(), net.deps), (e) => e.code === "stale_avatar_revision");
  const [orphan] = await env.executeSql("select avatar_key from private.profile_photo_pending_deletions where user_id=$1", [id]);
  assert.ok(orphan, "the copy whose compensating deletion failed stays listed");
  const status = await photo.googlePhotoStatus(id, net.deps);
  assert.equal(status.copyStored, true);
  const blocked = network(env);
  await assert.rejects(photo.importGooglePhoto(id, input(), blocked.deps), (e) => e.code === "photo_copy_exists");
  assert.equal(blocked.calls.length, 0);
  const retry = network(env);
  const done = await photo.withdrawGooglePhoto(id, retry.deps);
  assert.deepEqual([done.copyDeleted, done.copyStored], [true, false]);
  assert.ok(retry.calls.some((c) => c.method === "DELETE"));
  assert.equal((await env.executeSql("select count(*)::int n from private.profile_photo_pending_deletions", []))[0].n, 0);
  await photo.importGooglePhoto(id, input(), network(env).deps);
  assert.equal((await env.executeSql("select count(*)::int n from private.profile_photo_pending_deletions", []))[0].n, 0, "an attached import is unlisted");

});

test("a write with a lost response stays listed as uncertain: deletions are repeated but it is unlisted only after the horizon", async () => {
  const env = await database();
  const id = await env.user();
  // The POST response is lost; the compensating DELETE succeeds (nothing there yet); the object lands afterwards.
  await assert.rejects(photo.importGooglePhoto(id, input(), network(env, { onStorage: async (call) => { if (call.method === "POST") throw new Error("response lost"); } }).deps));
  const [row] = await env.executeSql("select uncertain_until > now() + interval '7190 seconds' as marked from private.profile_photo_pending_deletions where user_id=$1", [id]);
  assert.equal(row?.marked, true, "still listed and marked uncertain although its deletion was confirmed");
  assert.equal((await photo.googlePhotoStatus(id, network(env).deps)).copyStored, true);
  await assert.rejects(photo.importGooglePhoto(id, input(), network(env).deps), (e) => e.code === "photo_copy_exists");

  const early = network(env);
  const first = await photo.withdrawGooglePhoto(id, early.deps);
  assert.ok(early.calls.some((c) => c.method === "DELETE"), "a withdrawal deletes the late object");
  assert.deepEqual([first.copyDeleted, first.copyStored], [false, true], "but cannot confirm before the horizon");

  const [{ avatar_key: lostKey }] = await env.executeSql("select avatar_key from private.profile_photo_pending_deletions where user_id=$1", [id]);
  await env.executeSql("update private.profile_photo_pending_deletions set uncertain_until = now() - interval '1 second' where user_id=$1", [id]);
  // After the horizon: a failed final DELETE keeps the copy listed and is reported.
  const failedFinal = await photo.withdrawGooglePhoto(id, network(env, { deleteStatus: 500 }).deps);
  assert.deepEqual([failedFinal.copyDeleted, failedFinal.copyStored], [false, true]);
  assert.equal((await env.executeSql("select count(*)::int n from private.profile_photo_pending_deletions where user_id=$1 and avatar_key=$2", [id, lostKey]))[0].n, 1);
  // A confirmed final DELETE of exactly that key unlists it.
  const final = network(env);
  const later = await photo.withdrawGooglePhoto(id, final.deps);
  const deletes = final.calls.filter((c) => c.method === "DELETE");
  assert.equal(deletes.length, 1);
  assert.deepEqual(JSON.parse(deletes[0].body), { prefixes: [privatePath(lostKey)] }, "the final DELETE targets the listed key");
  assert.deepEqual([later.copyDeleted, later.copyStored], [true, false]);
  assert.equal((await env.executeSql("select count(*)::int n from private.profile_photo_pending_deletions", []))[0].n, 0);

  // Only a 4xx answer proves the write was refused: then the copy is unlisted once deleted. A 5xx answer stays uncertain.
  for (const [status, listed] of [[409, 0], [502, 1]]) {
    const other = await database();
    const oid = await other.user();
    const failing = network(other);
    const original = failing.deps.fetch;
    failing.deps.fetch = async (url, options = {}) => (options.method === "POST" && String(url).includes("/storage/") ? new Response("no", { status }) : original(url, options));
    await assert.rejects(photo.importGooglePhoto(oid, input(), failing.deps));
    assert.equal((await other.executeSql("select count(*)::int n from private.profile_photo_pending_deletions", []))[0].n, listed, `POST ${status}`);
  }

  // A crash during the write leaves the key listed as uncertain from the start.
  const crash = await database();
  const xid = await crash.user();
  let duringWrite = null;
  await assert.rejects(photo.importGooglePhoto(xid, input(), network(crash, { onStorage: async (call) => {
    if (call.method === "POST") {
      duringWrite = (await crash.executeSql("select uncertain_until > now() as marked from private.profile_photo_pending_deletions where user_id=$1", [xid]))[0];
      throw new Error("crash");
    }
  } }).deps));
  assert.equal(duringWrite?.marked, true);
});

test("a withdrawal while the copy is being written cannot orphan it", async () => {
  const env = await database();
  const id = await env.user();
  const deleted = [];
  const net = network(env, {
    onStorage: async (call) => {
      if (call.method === "POST") await photo.withdrawGooglePhoto(id, network(env).deps);
      if (call.method === "DELETE") deleted.push(call);
    },
  });
  await assert.rejects(photo.importGooglePhoto(id, input(), net.deps), (e) => e.code === "stale_avatar_revision");
  assert.equal(deleted.length, 1, "the import deletes its own object after the write, although the withdrawal unlisted it");
  assert.equal((await env.executeSql("select count(*)::int n from private.profile_photo_pending_deletions", []))[0].n, 0);

  const failing = await database();
  const fid = await failing.user();
  const fnet = network(failing, { deleteStatus: 500, onStorage: async (call) => { if (call.method === "POST") await photo.withdrawGooglePhoto(fid, network(failing).deps); } });
  await assert.rejects(photo.importGooglePhoto(fid, input(), fnet.deps));
  assert.equal((await failing.executeSql("select count(*)::int n from private.profile_photo_pending_deletions where user_id=$1", [fid]))[0].n, 1, "listed again when its deletion fails");
  assert.equal((await photo.googlePhotoStatus(fid, fnet.deps)).copyStored, true);
});

test("a withdrawal deletes only the copies listed when it committed, never those of a later import", async () => {
  const env = await database();
  const id = await env.user();
  let releasePost;
  const postGate = new Promise((resolve) => { releasePost = resolve; });
  let reachedPost;
  const atPost = new Promise((resolve) => { reachedPost = resolve; });
  const later = network(env, { onStorage: async (call) => { if (call.method === "POST") { reachedPost(); await postGate; } } });
  let importRun;
  const out = network(env);
  // After the withdrawal's transaction commits, a new import starts and lists its key; the withdrawal's cleanup
  // runs while that import is still writing.
  out.deps.beginSql = async (work) => {
    const result = await env.beginSql(work);
    importRun = photo.importGooglePhoto(id, input(), later.deps);
    await atPost;
    return result;
  };
  await photo.withdrawGooglePhoto(id, out.deps);
  releasePost();
  const status = await importRun;
  assert.equal(out.calls.filter((c) => c.method === "DELETE").length, 0, "the withdrawal does not delete the later import's copy");
  assert.equal(status.photoInUse, true);
  const key = (await profileRow(env, id)).avatar_key;
  assert.ok(key);
  assert.equal(later.calls.some((c) => c.method === "DELETE"), false, "the attached copy is intact");
});

test("a withdrawal during a first import wins", async () => {
  const env = await database();
  const id = await env.user();
  const net = network(env, { onImage: () => photo.withdrawGooglePhoto(id, network(env).deps) });
  await assert.rejects(photo.importGooglePhoto(id, input(), net.deps), (e) => e.code === "stale_avatar_revision");
  const profile = await profileRow(env, id);
  assert.deepEqual([profile.avatar_key, profile.google_photo_suppressed], [null, true]);
  assert.equal(await consentRow(env, id), undefined);
  assert.equal((await publishedPhotoKeys([id], net.deps)).size, 0);
});

test("a failed deletion of our copy is reported and retried by the next withdrawal", async () => {
  const env = await database();
  const id = await env.user();
  await photo.importGooglePhoto(id, input(), network(env).deps);
  const key = (await profileRow(env, id)).avatar_key;
  const failed = await photo.withdrawGooglePhoto(id, network(env, { deleteStatus: 500 }).deps);
  assert.deepEqual([failed.copyDeleted, failed.copyStored, failed.photoInUse, failed.consent.decision], [false, true, false, "withdrawn"]);
  const pending = await consentRow(env, id);
  assert.equal(pending.imported_avatar_key, key, "the key is kept until the copy is gone");
  assert.equal((await profileRow(env, id)).avatar_key, null, "but it is no longer shown");
  assert.equal((await publishedPhotoKeys([id], network(env).deps)).size, 0);
  const retry = network(env);
  const done = await photo.withdrawGooglePhoto(id, retry.deps);
  assert.deepEqual([done.copyDeleted, done.copyStored], [true, false]);
  assert.ok(retry.calls.some((c) => c.method === "DELETE"));
  const after = await consentRow(env, id);
  assert.deepEqual([after.imported_avatar_key, after.consent_revision, String(after.withdrawn_at)], [null, pending.consent_revision, String(pending.withdrawn_at)], "a retry does not record a new withdrawal");
});

test("withdrawal shows the Arcade avatar at once, deletes our copy and is recorded; a new import needs the old copy deleted first", async () => {
  const env = await database();
  const legacy = `${randomUUID()}.webp`;
  const id = await env.user({ avatarKey: legacy });
  const net = network(env);
  await photo.importGooglePhoto(id, input(), net.deps);
  const first = (await profileRow(env, id)).avatar_key;
  assert.equal(net.calls.filter((c) => c.method === "DELETE").length, 0, "a legacy upload is not deleted, only tracked");
  assert.equal((await env.executeSql("select count(*)::int n from private.account_avatar_objects where user_id=$1 and output_path=$2", [id, legacy]))[0].n, 1);

  const again = network(env);
  await assert.rejects(photo.importGooglePhoto(id, input(), again.deps), (e) => e.code === "photo_copy_exists");
  assert.equal(again.calls.length, 0, "refused before any network call while a copy exists");
  // A copy left by a failed deletion also blocks a new import until a withdrawal deletes it.
  await photo.withdrawGooglePhoto(id, network(env, { deleteStatus: 500 }).deps);
  await assert.rejects(photo.importGooglePhoto(id, input(), network(env).deps), (e) => e.code === "photo_copy_exists");
  await photo.withdrawGooglePhoto(id, network(env).deps);
  await photo.importGooglePhoto(id, input(), network(env).deps);
  const second = (await profileRow(env, id)).avatar_key;
  assert.notEqual(second, first);
  assert.equal((await consentRow(env, id)).consent_revision, 3);

  const out = network(env);
  const status = await photo.withdrawGooglePhoto(id, out.deps);
  assert.deepEqual([status.photoInUse, status.consent.decision], [false, "withdrawn"]);
  const profile = await profileRow(env, id);
  assert.deepEqual([profile.avatar_key, profile.google_photo_suppressed, profile.avatar_revision], [null, true, 6]);
  assert.equal(status.copyDeleted, true);
  const consent = await consentRow(env, id);
  assert.deepEqual([consent.decision, consent.imported_avatar_key, consent.consent_revision], ["withdrawn", null, 4]);
  assert.ok(consent.withdrawn_at);
  assert.equal(out.calls.filter((c) => c.method === "DELETE").length, 1, "our copy is deleted");
  assert.equal((await publishedPhotoKeys([id], out.deps)).size, 0);

  const plain = await env.user();
  await photo.withdrawGooglePhoto(plain, network(env).deps);
  assert.equal((await profileRow(env, plain)).google_photo_suppressed, true, "withdrawal without consent still stops any import");
  const deleting = await env.user();
  await env.executeSql("insert into public.account_deletion_requests values($1)", [deleting]);
  await assert.rejects(photo.withdrawGooglePhoto(deleting, network(env).deps), (e) => e.code === "account_deleting");
});

test("the consent record is private and follows account deletion", async () => {
  const env = await database();
  // The application connects with service_role privileges: every statement kind used on the new tables is granted.
  for (const [table, kinds] of [["profile_photo_consents", ["SELECT", "INSERT", "UPDATE"]], ["profile_photo_pending_deletions", ["SELECT", "INSERT", "UPDATE", "DELETE"]]]) {
    for (const kind of kinds) {
      assert.equal((await env.executeSql(`select has_table_privilege('service_role', 'private.${table}', '${kind}') as ok`, []))[0].ok, true, `${table} ${kind}`);
    }
  }
  const id = await env.user();
  await photo.importGooglePhoto(id, input(), network(env).deps);
  for (const role of ["anon", "authenticated"]) {
    for (const table of ["profile_photo_consents", "profile_photo_pending_deletions"]) {
      await assert.rejects(env.db.transaction(async (tx) => { await tx.query(`set local role ${role}`); await tx.query(`select 1 from private.${table}`); }), /permission denied/i, `${role} ${table}`);
    }
  }
  await assert.rejects(env.executeSql("insert into private.profile_photo_consents(user_id, notice_version, decision, granted_at, withdrawn_at) values($1,'x','withdrawn',now(),null)", [randomUUID()]), /check|foreign/i);
  await env.executeSql("delete from auth.users where id=$1", [id]);
  assert.equal((await env.executeSql("select count(*)::int n from private.profile_photo_consents", []))[0].n, 0);
});

test("the endpoint is signed-in only, dark by default, rate limited and never logs the provider token", async () => {
  const ev = (method, body) => ({ httpMethod: method, headers: { origin: "https://arcade.test", authorization: "Bearer t" }, body: body == null ? null : (typeof body === "string" ? body : JSON.stringify(body)) });
  const userId = randomUUID();
  const make = (over = {}) => createProfileGooglePhotoHandler({ env: { GOOGLE_PHOTO_IMPORT_ENABLED: "1", UGC_SAFETY_ENABLED: "1" }, verifySupabaseJwt: async () => ({ valid: true, userId }),
    googlePhotoStatus: async () => ({ photoInUse: false }), importGooglePhoto: async () => ({ photoInUse: true }), withdrawGooglePhoto: async () => ({ photoInUse: false }),
    allowImport: async () => true, xpStoreUnavailableResponse: () => null, ...over });
  const logs = [];
  const original = console.log;
  console.log = (...args) => { logs.push(args.join(" ")); };
  try {
    const preflight=await make()(ev("OPTIONS"));
    assert.equal(preflight.statusCode,204);
    assert.match(preflight.headers['access-control-allow-methods'],/POST/);
    assert.match(preflight.headers['access-control-allow-headers'],/authorization/i);
    assert.match(preflight.headers['access-control-allow-headers'],/content-type/i);
    assert.equal((await make()(ev("PUT"))).statusCode, 405);
    assert.equal((await make({ verifySupabaseJwt: async () => ({ valid: false }) })(ev("GET"))).statusCode, 401);
    assert.equal((await make({ env: {} })(ev("GET"))).statusCode, 404);
    assert.equal((await make()(ev("GET"))).statusCode, 200);
    assert.equal((await make()(ev("POST", input()))).statusCode, 200);
    assert.equal((await make()(ev("POST", { action: "withdraw" }))).statusCode, 200);
    assert.equal((await make()(ev("POST", { action: "withdraw", consent: true }))).statusCode, 400);
    assert.equal((await make()(ev("POST", { action: "other" }))).statusCode, 400);
    assert.equal((await make()(ev("POST", "{"))).statusCode, 400);
    assert.equal((await make()(ev("POST", "x".repeat(9000)))).statusCode, 413);
    assert.equal((await make({ allowImport: async () => false })(ev("POST", input()))).statusCode, 429);
    assert.equal((await make({ allowImport: async () => { throw new Error("redis down"); } })(ev("POST", input()))).statusCode, 503);
    const refused = await make({ importGooglePhoto: async () => { throw photo.photoError("google_proof_invalid", 403); } })(ev("POST", input()));
    assert.deepEqual([refused.statusCode, JSON.parse(refused.body)], [403, { error: "google_proof_invalid" }]);
    const broken = await make({ importGooglePhoto: async () => { throw new Error(`boom ${TOKEN}`); } })(ev("POST", input()));
    assert.deepEqual([broken.statusCode, JSON.parse(broken.body)], [500, { error: "server_error" }]);
  } finally {
    console.log = original;
  }
  assert.equal(logs.some((line) => line.includes(TOKEN) || line.includes("googleusercontent")), false, "no token or photo URL in logs");
});


test("disabling new imports preserves withdrawal and existing-copy status without publishing or allowing another import", async () => {
 const id=randomUUID();let withdrawals=0;
 const handler=createProfileGooglePhotoHandler({env:{},verifySupabaseJwt:async()=>({valid:true,userId:id}),
  googlePhotoStatus:async()=>({googleLinked:true,consent:{decision:'granted'},copyStored:true,photoInUse:false}),
  withdrawGooglePhoto:async user=>{assert.equal(user,id);withdrawals++;return {copyDeleted:true};},
  importGooglePhoto:async()=>{assert.fail('OFF must never import');}});
 const event=(method,body)=>({httpMethod:method,headers:{origin:'https://arcade.test',authorization:'Bearer token'},body:JSON.stringify(body)});
 const status=await handler(event('GET'));assert.equal(status.statusCode,200);assert.equal(JSON.parse(status.body).importEnabled,false);
 assert.equal((await handler(event('POST',{action:'import'}))).statusCode,404);
 const withdrawn=await handler(event('POST',{action:'withdraw'}));assert.equal(withdrawn.statusCode,200);assert.equal(JSON.parse(withdrawn.body).importEnabled,false);assert.equal(withdrawals,1);
});


test('Google photo rollout also requires the existing UGC safety gate', () => {
 assert.equal(photo.googlePhotoEnabled({GOOGLE_PHOTO_IMPORT_ENABLED:'1'}),false);
 assert.equal(photo.googlePhotoEnabled({GOOGLE_PHOTO_IMPORT_ENABLED:'1',UGC_SAFETY_ENABLED:'1'}),true);
});


test('Google import obeys the real enabled V3 manifest guard, not only a simplified table fixture', async () => {
 const env=await database({guard:true});const id=await env.user();const net=network(env);
 const status=await photo.importGooglePhoto(id,input(),net.deps);assert.equal(status.photoInUse,true);
 const rows=await env.executeSql('select tracking_version,output_path,output_write_finished_at,source_deleted_at from public.profile_avatar_uploads where user_id=$1',[id]);
 assert.equal(rows.length,1);assert.equal(rows[0].tracking_version,3);assert.equal(rows[0].output_path,null);assert.equal(rows[0].source_deleted_at,null);
 assert.equal((await photo.withdrawGooglePhoto(id,net.deps)).photoInUse,false);
});

test('private copies issue only bounded signed reads and stop issuing them after catalog choice, hold, deletion or OFF', async()=>{
 const env=await database();const id=await env.user();const net=network(env);
 await photo.importGooglePhoto(id,input(),net.deps);
 const key=(await profileRow(env,id)).avatar_key;
 const profile={userId:id,avatarKey:key,avatarVariant:'fox-blue'};
 const read=async deps=>(await attachPublishedPhotos([profile],deps))[0];
 assert.ok((await read(net.deps)).publishedPhotoUrl.includes('/object/sign/profile-avatar-uploads/pending/'));
 assert.equal((await read({...net.deps,env:{}})).publishedPhotoUrl,undefined);
 const during=network(env,{onStorage:async call=>{if(call.url.endsWith('/object/sign/profile-avatar-uploads'))await env.executeSql('insert into private.ugc_avatar_holds values($1,$2)',[id,randomUUID()]);}});
 assert.equal((await read(during.deps)).publishedPhotoUrl,undefined,'a hold during signing wins before response');
 await env.executeSql('delete from private.ugc_avatar_holds where user_id=$1',[id]);
 await env.executeSql('insert into private.ugc_avatar_holds values($1,$2)',[id,randomUUID()]);
 assert.equal((await read(net.deps)).publishedPhotoUrl,undefined);
 await env.executeSql('delete from private.ugc_avatar_holds where user_id=$1',[id]);
 await env.executeSql('insert into public.account_deletion_requests values($1)',[id]);
 assert.equal((await read(net.deps)).publishedPhotoUrl,undefined);
 await env.executeSql('delete from public.account_deletion_requests where old_user_id=$1',[id]);
 const invalid={...net.deps,fetch:async()=>new Response(JSON.stringify([{path:privatePath(key),signedURL:'https://evil.invalid/photo?token=x'}]))};
 assert.equal((await read(invalid)).publishedPhotoUrl,undefined,'untrusted signed URL falls back');
 await env.executeSql("update storage.buckets set public=true where id='profile-avatar-uploads'");
 assert.equal((await read(net.deps)).publishedPhotoUrl,undefined);
 const other=await env.user();const blocked=network(env);
 await assert.rejects(photo.importGooglePhoto(other,input(),blocked.deps),e=>e.code==='photo_import_unavailable');
 assert.equal(blocked.calls.length,0,'public bucket fails before Google or Storage I/O');
 await env.executeSql("update storage.buckets set public=false where id='profile-avatar-uploads'");
 await env.executeSql('update public.user_profiles set avatar_key=null,google_photo_suppressed=true where user_id=$1',[id]);
 assert.equal((await read(net.deps)).publishedPhotoUrl,undefined);
 assert.ok(net.calls.every(call=>!call.url.includes('/object/profile-avatars/')),'no permanent public write');
});

test('existing Google copy can be selected after Arcade without reimport or renewed consent', async()=>{
 const env=await database();const id=await env.user();const net=network(env);await photo.importGooglePhoto(id,input(),net.deps);
 const consent=await consentRow(env,id);
 await env.db.exec(`create function public.ensure_user_profile(uuid) returns setof public.user_profiles language sql as 'select * from public.user_profiles where user_id=$1';`);
 const {updateUserProfile}=await import('../netlify/functions/_shared/user-profile.mjs');
 const arcade=await updateUserProfile(id,{avatarVariant:'fox-blue',expectedRevision:2},net.deps);
 const beforePublic=net.calls.length;const [inactive]=await attachPublishedPhotos([arcade],net.deps);assert.equal(inactive.publishedPhotoUrl,undefined);assert.equal(net.calls.length,beforePublic);
 assert.equal((await profileRow(env,id)).avatar_key,null);assert.deepEqual(await consentRow(env,id),consent);
 assert.equal((await publishedPhotoKeys([id],net.deps)).size,0);
 const preview=await photo.ownerGooglePhotoPreview(id,net.deps);assert.equal(preview.previewAvatar.type,'uploaded');
 const result=await photo.selectGooglePhoto(id,{action:'select',expectedRevision:3},net.deps);
 assert.equal(result.photoInUse,true);assert.equal((await profileRow(env,id)).avatar_revision,4);assert.deepEqual(await consentRow(env,id),consent);
 assert.equal(net.calls.filter(c=>new URL(c.url).hostname==='lh3.googleusercontent.com'||c.url==='https://openidconnect.googleapis.com/v1/userinfo').length,2);
 await updateUserProfile(id,{avatarVariant:'fox-blue',expectedRevision:4},net.deps);
 await photo.withdrawGooglePhoto(id,net.deps);const count=net.calls.length;
 await assert.rejects(photo.ownerGooglePhotoPreview(id,net.deps));await assert.rejects(photo.selectGooglePhoto(id,{action:'select',expectedRevision:6},net.deps));
 assert.equal(net.calls.length,count);assert.equal((await consentRow(env,id)).imported_avatar_key,null);
});

test('select and owner preview refuse unconsented, foreign, pending, held or unavailable copies without publishing',async()=>{
 const env=await database();const id=await env.user();const other=await env.user();const net=network(env);await photo.importGooglePhoto(id,input(),net.deps);const key=(await consentRow(env,id)).imported_avatar_key;
 const attempt=()=>photo.selectGooglePhoto(id,{action:'select',expectedRevision:2},net.deps);
 const denied=async mutate=>{await mutate();const count=net.calls.length;await assert.rejects(attempt());await assert.rejects(photo.ownerGooglePhotoPreview(id,net.deps));assert.equal(net.calls.length,count);};
 await assert.rejects(photo.selectGooglePhoto(id,{action:'select',expectedRevision:1},net.deps),{code:'stale_avatar_revision'});
 await assert.rejects(photo.selectGooglePhoto(id,{action:'select',expectedRevision:2},{...net.deps,env:{}}));
 await denied(()=>env.executeSql('insert into private.ugc_avatar_holds values($1,$2)',[id,other]));await env.executeSql('delete from private.ugc_avatar_holds where user_id=$1',[id]);
 await denied(()=>env.executeSql('update public.profile_avatar_uploads set user_id=$2 where user_id=$1',[id,other]));await env.executeSql('update public.profile_avatar_uploads set user_id=$1 where id=$2::uuid',[id,key.slice(0,-5)]);
 await denied(()=>env.executeSql('insert into private.profile_photo_pending_deletions(user_id,avatar_key) values($1,$2)',[id,key]));await env.executeSql('delete from private.profile_photo_pending_deletions where user_id=$1',[id]);
 await denied(()=>env.executeSql('update public.user_profiles set public_profile_blocked=true where user_id=$1',[id]));await env.executeSql('update public.user_profiles set public_profile_blocked=false where user_id=$1',[id]);
 await denied(()=>env.executeSql('insert into public.account_deletion_requests values($1)',[id]));await env.executeSql('delete from public.account_deletion_requests where old_user_id=$1',[id]);
 await denied(()=>env.executeSql("update private.profile_terms_policy set active=true"));await env.executeSql('update private.profile_terms_policy set active=false');
 const missing=network(env,{onStorage:()=>{throw new Error('missing object');}});await assert.rejects(photo.selectGooglePhoto(id,{action:'select',expectedRevision:2},missing.deps),{code:'photo_copy_unavailable'});assert.equal((await profileRow(env,id)).avatar_revision,2);
 await photo.withdrawGooglePhoto(id,net.deps);const count=net.calls.length;await assert.rejects(attempt());await assert.rejects(photo.ownerGooglePhotoPreview(id,net.deps));assert.equal(net.calls.length,count);
});

test('withdrawal or Arcade revision wins during Google select and owner preview signing',async()=>{
 for(const operation of ['select','preview']){
  const env=await database();const id=await env.user();const net=network(env);await photo.importGooglePhoto(id,input(),net.deps);
  let once=false;const race=network(env,{onStorage:async call=>{if(!once&&call.url.endsWith('/object/sign/profile-avatar-uploads')){once=true;await photo.withdrawGooglePhoto(id,net.deps);}}});
  await assert.rejects(operation==='select'?photo.selectGooglePhoto(id,{action:'select',expectedRevision:2},race.deps):photo.ownerGooglePhotoPreview(id,race.deps));
  assert.equal((await profileRow(env,id)).avatar_key,null);assert.equal((await consentRow(env,id)).decision,'withdrawn');
 }
 const env=await database();const id=await env.user();const net=network(env);await photo.importGooglePhoto(id,input(),net.deps);
 const race=network(env,{onStorage:async()=>{await env.executeSql('update public.user_profiles set avatar_key=null,google_photo_suppressed=true,avatar_revision=avatar_revision+1 where user_id=$1',[id]);}});
 await assert.rejects(photo.selectGooglePhoto(id,{action:'select',expectedRevision:2},race.deps),{code:'stale_avatar_revision'});assert.equal((await profileRow(env,id)).avatar_key,null);
});

test('an Arcade choice during copy availability checking defeats Google select CAS',async()=>{
 const env=await database();const id=await env.user();const net=network(env);await photo.importGooglePhoto(id,input(),net.deps);
 await env.db.exec(`create function public.ensure_user_profile(uuid) returns setof public.user_profiles language sql as 'select * from public.user_profiles where user_id=$1';`);
 const {updateUserProfile}=await import('../netlify/functions/_shared/user-profile.mjs');
 const race=network(env,{onStorage:async call=>{if(call.url.endsWith('/object/sign/profile-avatar-uploads'))await updateUserProfile(id,{avatarVariant:'comet-blue',expectedRevision:2},net.deps);}});
 await assert.rejects(photo.selectGooglePhoto(id,{action:'select',expectedRevision:2},race.deps),{code:'stale_avatar_revision'});
 assert.equal((await profileRow(env,id)).avatar_key,null);assert.equal((await consentRow(env,id)).decision,'granted');
});

test('select endpoint uses only authenticated owner and CAS, without Google proof or the import limiter',async()=>{
 const id=randomUUID();let calls=0;
 const handler=createProfileGooglePhotoHandler({env:{GOOGLE_PHOTO_IMPORT_ENABLED:'1',UGC_SAFETY_ENABLED:'1'},verifySupabaseJwt:async()=>({valid:true,userId:id}),selectGooglePhoto:async(user,body)=>{assert.equal(user,id);assert.deepEqual(body,{action:'select',expectedRevision:2});calls++;return {photoInUse:true};},allowImport:()=>{throw Error('must not reimport');}});
 const response=await handler({httpMethod:'POST',headers:{origin:'https://arcade.test',authorization:'Bearer synthetic'},body:JSON.stringify({action:'select',expectedRevision:2})});assert.equal(response.statusCode,200);assert.equal(calls,1);
});


test('owner preview keeps pre/post eligibility with twelve bounded SQL reads and separate timing phases',async()=>{
 const env=await database();const id=await env.user();const net=network(env);await photo.importGooglePhoto(id,input(),net.deps);let reads=0;const timings={};
 const result=await photo.ownerGooglePhotoPreview(id,{...net.deps,timings,beginSql:work=>env.beginSql(tx=>work({unsafe:async(...args)=>{reads++;return tx.unsafe(...args);}}))});
 assert.equal(result.previewAvatar.type,'uploaded');assert.equal(reads,12);assert.deepEqual(Object.keys(timings).sort(),['dbAfterMs','dbBeforeMs','signMs']);assert.ok(Object.values(timings).every(v=>Number.isFinite(v)&&v>=0));
});

test('authenticated photo GET logs only aggregate auth, status, DB and signing durations',async()=>{
 const id=randomUUID(),logs=[];const handler=createProfileGooglePhotoHandler({env:{GOOGLE_PHOTO_IMPORT_ENABLED:'1',UGC_SAFETY_ENABLED:'1'},verifySupabaseJwt:async()=>({valid:true,userId:id}),googlePhotoStatus:async()=>({consent:{decision:'granted'},copyStored:true}),ownerGooglePhotoPreview:async(_user,{timings})=>{Object.assign(timings,{dbBeforeMs:2,signMs:3,dbAfterMs:2});return {};},klog:(kind,data)=>logs.push({kind,data})});
 const result=await handler({httpMethod:'GET',headers:{origin:'https://arcade.test',authorization:'Bearer synthetic'}});assert.equal(result.statusCode,200);assert.equal(logs.length,1);assert.equal(logs[0].kind,'google_photo_read_timing');assert.deepEqual(Object.keys(logs[0].data).sort(),['authMs','dbAfterMs','dbBeforeMs','signMs','statusMs','totalMs']);assert.ok(Object.values(logs[0].data).every(v=>Number.isFinite(v)&&v>=0));assert.doesNotMatch(JSON.stringify(logs),new RegExp(id+'|Bearer|synthetic|https:'));
});


test('a missing moderation table keeps select and owner preview fail-closed with the existing availability error',async()=>{
 const env=await database();const id=await env.user();const net=network(env);await photo.importGooglePhoto(id,input(),net.deps);await env.db.exec('drop table private.ugc_avatar_holds');
 const calls=net.calls.length;await assert.rejects(photo.selectGooglePhoto(id,{action:'select',expectedRevision:2},net.deps),{code:'photo_import_unavailable'});await assert.rejects(photo.ownerGooglePhotoPreview(id,net.deps),{code:'photo_import_unavailable'});assert.equal(net.calls.length,calls);
});

test("g2 keeps WWW visibility and can confirm g4 for the same copy without reimport", async () => {
  const env = await database();
  const user = await env.user();
  const net = network(env);
  await photo.importGooglePhoto(user, input(), net.deps);
  const original = await consentRow(env, user);
  const g4 = photo.GOOGLE_PHOTO_TABLE_NOTICE_VERSION;
  const upgraded = { ...net.deps, env: { ...net.deps.env, POKER_TABLE_PHOTO_ENABLED: "1" } };
  const { createPokerTablePhotoHandler } = await import("../netlify/functions/poker-table-photo.mjs");
  await env.executeSql("create table private.user_blocks(blocker_user_id uuid, blocked_user_id uuid)");
  const spectator = await env.user();
  const table = createPokerTablePhotoHandler({
    photosEnabled: async () => true,
    env: upgraded.env, verify: async () => ({ valid: true, userId: spectator }),
    sql: env.executeSql, allow: async () => true,
    sign: async keys => new Map(keys.map(key => [key, "https://test.supabase.co/photo"]))
  });
  const read = () => table({ httpMethod: "GET", headers: { authorization: "Bearer synthetic" }, queryStringParameters: { ids: user } });
  assert.equal((await publishedPhotoKeys([user], net.deps)).get(user), original.imported_avatar_key);
  assert.equal(JSON.parse((await read()).body).photos[user], null);
  const grant = { action: "upgrade-consent", consent: true, noticeVersion: g4, expectedConsentRevision: original.consent_revision };
  await assert.rejects(photo.importGooglePhoto(user, input({ noticeVersion: g4 }), upgraded), { code: "notice_version_changed" });
  await assert.rejects(photo.upgradeGooglePhotoConsent(user, { ...grant, expectedConsentRevision: 0 }, upgraded), { code: "avatar_revision_conflict" });
  const calls = net.calls.length;
  await photo.upgradeGooglePhotoConsent(user, grant, upgraded);
  assert.equal(net.calls.length, calls);
  assert.equal((await publishedPhotoKeys([user], net.deps)).get(user), original.imported_avatar_key);
  assert.equal((await consentRow(env, user)).imported_avatar_key, original.imported_avatar_key);
  assert.ok(JSON.parse((await read()).body).photos[user]?.url);
  await env.executeSql("update public.user_profiles set google_photo_suppressed = true where user_id=$1", [user]);
  assert.equal(JSON.parse((await read()).body).photos[user], null);
  assert.equal((await publishedPhotoKeys([user], net.deps)).size, 0);
  await env.executeSql("update public.user_profiles set google_photo_suppressed = false where user_id=$1", [user]);
  assert.ok(JSON.parse((await read()).body).photos[user]?.url);
  for (const [add, remove] of [
    ["insert into private.user_blocks values($1,$2)", "delete from private.user_blocks where blocker_user_id=$1 and blocked_user_id=$2"],
    ["insert into private.user_blocks values($2,$1)", "delete from private.user_blocks where blocker_user_id=$2 and blocked_user_id=$1"]
  ]) {
    await env.executeSql(add, [spectator, user]);
    assert.equal(JSON.parse((await read()).body).photos[user], null);
    await env.executeSql(remove, [spectator, user]);
  }
  await env.executeSql("insert into private.ugc_avatar_holds values($1,$2)", [user, spectator]);
  assert.equal(JSON.parse((await read()).body).photos[user], null);
  await env.executeSql("delete from private.ugc_avatar_holds where user_id=$1", [user]);
  await env.executeSql("insert into public.account_deletion_requests values($1)", [spectator]);
  assert.equal(JSON.parse((await read()).body).photos[user], null);
  await env.executeSql("delete from public.account_deletion_requests where old_user_id=$1", [spectator]);
  await env.executeSql("update auth.users set is_anonymous=true where id=$1", [spectator]);
  assert.equal(JSON.parse((await read()).body).photos[user], null);
  await env.executeSql("update auth.users set is_anonymous=false where id=$1", [spectator]);
  assert.equal((await photo.googlePhotoStatus(user, net.deps)).noticeVersion, photo.GOOGLE_PHOTO_NOTICE_VERSION);
  assert.equal((await consentRow(env, user)).notice_version, g4);
  await assert.rejects(photo.upgradeGooglePhotoConsent(user, grant, net.deps), { code: "photo_import_unavailable" });
  await env.executeSql("update private.profile_photo_consents set notice_version='2026-11-21-g3' where user_id=$1", [user]);
  assert.equal(JSON.parse((await read()).body).photos[user], null);
  await photo.upgradeGooglePhotoConsent(user, { ...grant, expectedConsentRevision: original.consent_revision + 1 }, upgraded);
  assert.ok(JSON.parse((await read()).body).photos[user]?.url);
  await photo.withdrawGooglePhoto(user, upgraded);
  assert.equal(JSON.parse((await read()).body).photos[user], null);
  assert.equal((await publishedPhotoKeys([user], net.deps)).size, 0);
});

test("anonymous GET returns the active photo notice without auth or DB access, and 404 when disabled", async () => {
  const make = (env) => createProfileGooglePhotoHandler({
    env,
    verifySupabaseJwt: async () => { assert.fail("anonymous GET must not verify JWT"); },
    googlePhotoStatus: async () => { assert.fail("anonymous GET must not query DB"); },
  });
  const anonGet = { httpMethod: "GET", headers: { origin: "https://arcade.test" }, body: null };

  const disabled = await make({})(anonGet);
  assert.equal(disabled.statusCode, 404);
  assert.deepEqual(JSON.parse(disabled.body), { error: "not_found" });

  const g2 = await make({ GOOGLE_PHOTO_IMPORT_ENABLED: "1", UGC_SAFETY_ENABLED: "1" })(anonGet);
  assert.equal(g2.statusCode, 200);
  assert.deepEqual(JSON.parse(g2.body), { noticeVersion: photo.GOOGLE_PHOTO_NOTICE_VERSION, importEnabled: true });

  const g4 = await make({ GOOGLE_PHOTO_IMPORT_ENABLED: "1", UGC_SAFETY_ENABLED: "1", POKER_TABLE_PHOTO_ENABLED: "1" })(anonGet);
  assert.equal(g4.statusCode, 200);
  assert.deepEqual(JSON.parse(g4.body), {
    noticeVersion: photo.GOOGLE_PHOTO_TABLE_NOTICE_VERSION,
    scope: "web-leaderboard-poker-signed-in",
    importEnabled: true,
  });
});

test("importGooglePhoto with idToken verifies RS256 JWKS, claims, audience env, and fails closed without importing", async () => {
  const env = await database();
  const id = await env.user();
  const { publicKey, privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  const { privateKey: wrongPrivateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  const jwk = { ...publicKey.export({ format: "jwk" }), kid: "google-kid-1", alg: "RS256", use: "sig" };
  const audience = "1234567890-web.apps.googleusercontent.com";
  const signIdToken = (claims, header = { alg: "RS256", kid: "google-kid-1", typ: "JWT" }, key = privateKey) => {
    const h = Buffer.from(JSON.stringify(header)).toString("base64url");
    const c = Buffer.from(JSON.stringify(claims)).toString("base64url");
    const s = sign("RSA-SHA256", Buffer.from(`${h}.${c}`), key).toString("base64url");
    return `${h}.${c}.${s}`;
  };
  const nowSec = () => Math.floor(Date.now() / 1000);
  const baseClaims = (over = {}) => ({
    iss: "https://accounts.google.com",
    aud: audience,
    sub: "google-sub-1",
    picture: PICTURE,
    iat: nowSec(),
    exp: nowSec() + 300,
    ...over,
  });

  const makeNet = () => {
    let jwksFetches = 0;
    const base = network(env);
    const origFetch = base.deps.fetch;
    const fetch = async (url, options = {}) => {
      if (String(url) === "https://www.googleapis.com/oauth2/v3/certs") {
        jwksFetches += 1;
        base.calls.push({ url: String(url), method: options.method || "GET" });
        return new Response(JSON.stringify({ keys: [jwk] }), {
          status: 200,
          headers: { "content-type": "application/json", "cache-control": "public, max-age=3600" },
        });
      }
      return origFetch(url, options);
    };
    const deps = {
      ...base.deps,
      fetch,
      env: { ...base.deps.env, GOOGLE_PHOTO_ID_TOKEN_AUDIENCES: `other-client.apps.googleusercontent.com, ${audience}` },
    };
    return { deps, calls: base.calls, getJwksFetches: () => jwksFetches };
  };

  // Failure matrix: nothing is imported on any failure.
  const sharedNet = makeNet();
  const failures = [
    ["unset audience env", { idToken: signIdToken(baseClaims()) }, { ...sharedNet.deps, env: { ...sharedNet.deps.env, GOOGLE_PHOTO_ID_TOKEN_AUDIENCES: "" } }, "google_proof_required"],
    ["both providerToken and idToken", { providerToken: TOKEN, idToken: signIdToken(baseClaims()) }, sharedNet.deps, "invalid_request"],
    ["wrong aud", { idToken: signIdToken(baseClaims({ aud: "wrong-aud" })) }, sharedNet.deps, "google_proof_invalid"],
    ["wrong iss", { idToken: signIdToken(baseClaims({ iss: "https://evil.example.com" })) }, sharedNet.deps, "google_proof_invalid"],
    ["wrong sub", { idToken: signIdToken(baseClaims({ sub: "other-sub" })) }, sharedNet.deps, "google_proof_invalid"],
    ["exp passed", { idToken: signIdToken(baseClaims({ exp: nowSec() - 1 })) }, sharedNet.deps, "google_proof_invalid"],
    ["iat older than 10 min", { idToken: signIdToken(baseClaims({ iat: nowSec() - 601 })) }, sharedNet.deps, "google_proof_invalid"],
    ["bad signature", { idToken: signIdToken(baseClaims(), undefined, wrongPrivateKey) }, sharedNet.deps, "google_proof_invalid"],
    ["unknown kid", { idToken: signIdToken(baseClaims(), { alg: "RS256", kid: "unknown-kid", typ: "JWT" }) }, sharedNet.deps, "google_proof_invalid"],
  ];
  for (const [label, extra, deps, code] of failures) {
    await assert.rejects(
      photo.importGooglePhoto(id, { action: "import", consent: true, noticeVersion: NOTICE, ...extra }, deps),
      (e) => e.code === code,
      label,
    );
  }
  assert.deepEqual(await profileRow(env, id), { avatar_key: null, avatar_revision: 1, google_photo_suppressed: false });
  assert.equal(await consentRow(env, id), undefined, "no consent row after failed idToken imports");
  assert.equal((await env.executeSql("select count(*)::int n from public.profile_avatar_uploads", []))[0].n, 0);

  // Valid idToken imports and caches JWKS per Cache-Control max-age across calls.
  const okNet = makeNet();
  const validStatus = await photo.importGooglePhoto(id, {
    action: "import",
    consent: true,
    noticeVersion: NOTICE,
    idToken: signIdToken(baseClaims({ iss: "accounts.google.com" })),
  }, okNet.deps);
  assert.equal(validStatus.photoInUse, true);
  assert.equal(validStatus.consent.decision, "granted");
  assert.equal(okNet.getJwksFetches(), 1);

  const id2 = await env.user({ google: "google-sub-2" });
  const secondStatus = await photo.importGooglePhoto(id2, {
    action: "import",
    consent: true,
    noticeVersion: NOTICE,
    idToken: signIdToken(baseClaims({ sub: "google-sub-2" })),
  }, okNet.deps);
  assert.equal(secondStatus.photoInUse, true);
  assert.equal(okNet.getJwksFetches(), 1, "JWKS reused from memory cache within Cache-Control max-age");
});

test("profile-google-photo client applyPendingConsent imports once with pending notice/scope, always clears, and skips without proof", async () => {
  const clientSource = await readFile(new URL("../js/profile-google-photo.js", import.meta.url), "utf8");
  const flush = async () => {
    for (let i = 0; i < 4; i += 1) await new Promise(setImmediate);
    await new Promise((resolve) => setTimeout(resolve, 5));
  };

  async function runClientScenario({
    userId = "00000000-0000-4000-8000-000000000101",
    providerToken = null,
    takenIdToken = null,
    nativeGoogle = false,
    nativeProofToken = null,
    pending = null,
    getStatusResponse = {
      noticeVersion: "2026-11-21-g4",
      googleLinked: true,
      importEnabled: true,
      consent: null,
      copyStored: false,
      photoInUse: false,
    },
    postStatus = 200,
    postResponse = {
      noticeVersion: "2026-11-21-g4",
      googleLinked: true,
      importEnabled: true,
      consent: { decision: "granted", noticeVersion: "2026-11-21-g4" },
      copyStored: true,
      photoInUse: true,
      avatarRevision: 2,
    },
  } = {}) {
    const localMap = new Map();
    if (pending) localMap.set("arcade.photoConsent.v1", JSON.stringify(pending));
    const fetchCalls = [];
    const focused = [];
    let signInWithGoogleCalls = 0;
    let takeCalls = 0;
    let currentIdToken = takenIdToken;
    const grantBtn = { focus() { focused.push("privacyPhotoGrant"); } };
    const docListeners = {};
    const document = {
      readyState: "complete",
      getElementById(id) { return id === "privacyPhotoGrant" ? grantBtn : null; },
      addEventListener(name, fn) { (docListeners[name] = docListeners[name] || []).push(fn); },
      dispatchEvent() {},
    };
    const window = {
      document,
      localStorage: {
        getItem: (k) => (localMap.has(k) ? localMap.get(k) : null),
        setItem: (k, v) => { localMap.set(k, String(v)); },
        removeItem: (k) => { localMap.delete(k); },
      },
      SupabaseAuth: {
        getCurrentUser: async () => (userId ? { id: userId } : null),
        getClient: () => ({
          auth: {
            getSession: async () => ({
              data: {
                session: userId ? { access_token: "acc-1", user: { id: userId }, provider_token: providerToken } : null,
              },
            }),
          },
        }),
        onAuthChange() {},
        signInWithGoogle: async () => { signInWithGoogleCalls += 1; },
      },
      MobilePoker: {
        nativeGoogle,
        takeGoogleIdToken() {
          takeCalls += 1;
          const out = currentIdToken;
          currentIdToken = null;
          return out;
        },
        googleIdTokenProof: async () => {
          if (!nativeProofToken) throw new Error("google_canceled");
          return nativeProofToken;
        },
      },
      ProfileClient: {
        getMe: async () => ({ avatarRevision: 2 }),
        clear() {},
        beginWrite: () => () => {},
      },
      setTimeout,
      clearTimeout,
    };
    const fetch = async (url, opts = {}) => {
      const body = opts.body ? JSON.parse(opts.body) : null;
      fetchCalls.push({ url, method: opts.method || "GET", body });
      if ((opts.method || "GET") === "GET") {
        return { ok: true, status: 200, json: async () => getStatusResponse };
      }
      return { ok: postStatus >= 200 && postStatus < 300, status: postStatus, json: async () => postResponse };
    };
    vm.runInNewContext(clientSource, {
      window,
      document,
      fetch,
      CustomEvent: class { constructor(type, opts) { this.type = type; this.detail = opts?.detail; } },
      AbortController,
      setTimeout,
      clearTimeout,
    });
    await flush();
    return { api: window.ProfileGooglePhoto, localMap, fetchCalls, focused, getSignInCalls: () => signInWithGoogleCalls, getTakeCalls: () => takeCalls };
  }

  // 1. Granted pending with provider_token imports once with pending noticeVersion/scope and clears storage.
  const withProvider = await runClientScenario({
    providerToken: "prov-tok-1",
    pending: { decision: "granted", noticeVersion: "2026-11-21-g4", scope: "web-leaderboard-poker-signed-in" },
  });
  const providerImports = withProvider.fetchCalls.filter((c) => c.method === "POST");
  assert.equal(providerImports.length, 1);
  assert.deepEqual(providerImports[0].body, {
    action: "import",
    consent: true,
    noticeVersion: "2026-11-21-g4",
    scope: "web-leaderboard-poker-signed-in",
    providerToken: "prov-tok-1",
  });
  assert.equal(withProvider.localMap.has("arcade.photoConsent.v1"), false);
  // Running load again for the same owner never re-applies.
  withProvider.localMap.set("arcade.photoConsent.v1", JSON.stringify({ decision: "granted", noticeVersion: "2026-11-21-g4", scope: "web-leaderboard-poker-signed-in" }));
  await withProvider.api.load();
  await flush();
  assert.equal(withProvider.fetchCalls.filter((c) => c.method === "POST").length, 1);

  // 2. Granted pending with native takeGoogleIdToken sends idToken and pending g2 notice (no scope) and clears storage.
  const withIdToken = await runClientScenario({
    nativeGoogle: true,
    takenIdToken: "native-id-tok-1",
    pending: { decision: "granted", noticeVersion: "2026-11-17-g2" },
  });
  const idTokenImports = withIdToken.fetchCalls.filter((c) => c.method === "POST");
  assert.equal(idTokenImports.length, 1);
  assert.deepEqual(idTokenImports[0].body, {
    action: "import",
    consent: true,
    noticeVersion: "2026-11-17-g2",
    idToken: "native-id-tok-1",
  });
  assert.equal(withIdToken.localMap.has("arcade.photoConsent.v1"), false);

  // 3. Declined pending, already-granted server consent, unlinked account, and missing proof never call import and always clear.
  for (const [label, opts] of [
    ["declined", { providerToken: "p", pending: { decision: "declined", noticeVersion: "2026-11-21-g4" } }],
    ["already granted", { providerToken: "p", pending: { decision: "granted", noticeVersion: "2026-11-21-g4" }, getStatusResponse: { noticeVersion: "2026-11-21-g4", googleLinked: true, importEnabled: true, consent: { decision: "granted" }, copyStored: true, photoInUse: true } }],
    ["no google link", { providerToken: "p", pending: { decision: "granted", noticeVersion: "2026-11-21-g4" }, getStatusResponse: { noticeVersion: "2026-11-21-g4", googleLinked: false, importEnabled: true, consent: null, copyStored: false, photoInUse: false } }],
    ["no proof", { pending: { decision: "granted", noticeVersion: "2026-11-21-g4" } }],
  ]) {
    const res = await runClientScenario(opts);
    assert.equal(res.fetchCalls.filter((c) => c.method === "POST").length, 0, `${label}: must not call import`);
    assert.equal(res.localMap.has("arcade.photoConsent.v1"), false, `${label}: pending choice must be cleared`);
    if (label === "no proof") assert.deepEqual(res.focused, ["privacyPhotoGrant"], "no proof focuses grant action");
  }

  // 4. Server errors including notice_version_changed still clear the pending choice.
  const changedNotice = await runClientScenario({
    providerToken: "prov-tok-2",
    pending: { decision: "granted", noticeVersion: "2026-11-17-g2" },
    postStatus: 409,
    postResponse: { error: "notice_version_changed" },
  });
  assert.equal(changedNotice.localMap.has("arcade.photoConsent.v1"), false);
  assert.equal(changedNotice.api.getStatus().lastError, null, "notice_version_changed offers current notice without error");

  const unavailablePhoto = await runClientScenario({
    providerToken: "prov-tok-3",
    pending: { decision: "granted", noticeVersion: "2026-11-21-g4", scope: "web-leaderboard-poker-signed-in" },
    postStatus: 404,
    postResponse: { error: "google_photo_unavailable" },
  });
  assert.equal(unavailablePhoto.localMap.has("arcade.photoConsent.v1"), false);
  assert.equal(unavailablePhoto.api.getStatus().lastError, "google_photo_unavailable");

  // 5. Native user action requestImport uses googleIdTokenProof and never falls back to browser OAuth.
  const nativeAction = await runClientScenario({
    nativeGoogle: true,
    nativeProofToken: "fresh-native-proof",
  });
  await nativeAction.api.requestImport();
  const actionImports = nativeAction.fetchCalls.filter((c) => c.method === "POST");
  assert.equal(actionImports.length, 1);
  assert.equal(actionImports[0].body.idToken, "fresh-native-proof");
  assert.equal(nativeAction.getSignInCalls(), 0, "native build never falls back to SupabaseAuth.signInWithGoogle");
});

const FB_TOKEN = "EAAtestFacebookProviderToken0001";
const FB_LOOKASIDE = "https://platform-lookaside.fbsbx.com/platform/profilepic/?asid=101&height=512&width=512&ext=1&hash=abc";
const FB_CDN = "https://scontent-waw1-1.xx.fbcdn.net/v/t39.30808-1/photo.jpg?oe=123";
const fbInput = (over = {}) => ({
  action: "import",
  provider: "facebook",
  consent: true,
  noticeVersion: photo.FACEBOOK_PHOTO_NOTICE_VERSION,
  scope: "web-leaderboard-poker-signed-in",
  providerToken: FB_TOKEN,
  ...over,
});

function facebookNetwork(env, {
  fbId = "fb-user-1",
  isSilhouette = false,
  pictureUrl = FB_LOOKASIDE,
  graphStatus = 200,
  redirects = [FB_CDN],
  image = PNG,
  imageHeaders = {},
} = {}) {
  const calls = [];
  let redirectIndex = 0;
  const fetch = async (url, options = {}) => {
    const call = {
      url: String(url),
      method: options.method || "GET",
      headers: { ...(options.headers || {}) },
      redirect: options.redirect,
      body: typeof options.body === "string" ? options.body : null,
    };
    calls.push(call);
    if (call.url.startsWith("https://graph.facebook.com/v25.0/me")) {
      if (graphStatus >= 400) return new Response(JSON.stringify({ error: { message: "provider secret" } }), { status: graphStatus });
      return new Response(JSON.stringify({
        id: fbId,
        picture: { data: { url: pictureUrl, is_silhouette: isSilhouette } },
      }), { status: 200, headers: { "content-type": "application/json" } });
    }
    if (call.url.startsWith("https://platform-lookaside.fbsbx.com/") || /^https:\/\/[^/]+\.fbcdn\.net\//.test(call.url)) {
      if (redirectIndex < redirects.length) {
        const location = redirects[redirectIndex++];
        return new Response(null, { status: 302, headers: { location } });
      }
      return new Response(image, { status: 200, headers: { "content-type": "image/png", ...imageHeaders } });
    }
    if (call.url.startsWith("https://test.supabase.co/storage/")) {
      if (call.url.endsWith("/object/sign/profile-avatar-uploads")) {
        const payload = JSON.parse(call.body);
        return new Response(JSON.stringify(payload.paths.map((path) => ({ path, signedURL: "/object/sign/profile-avatar-uploads/" + path + "?token=synthetic" }))));
      }
      return new Response("{}", { status: 200 });
    }
    throw new Error(`unexpected fetch ${call.url}`);
  };
  const deps = {
    executeSql: env.executeSql,
    beginSql: env.beginSql,
    fetch,
    storageConfig: { baseUrl: "https://test.supabase.co", serviceKey: "service-key" },
    env: { GOOGLE_PHOTO_IMPORT_ENABLED: "1", UGC_SAFETY_ENABLED: "1", POKER_TABLE_PHOTO_ENABLED: "1", ACCOUNT_DELETION_AVATAR_TRACKING_ENABLED: "1" },
    facebookPhotoEnabled: true,
  };
  return { calls, deps };
}

test("Facebook import verifies Graph v25.0 proof, follows bounded CDN redirects, stores f1 consent, and serves table photos", async () => {
  const env = await database();
  const id = randomUUID();
  await env.executeSql("insert into auth.users(id) values($1)", [id]);
  await env.executeSql("insert into auth.identities(user_id, provider, provider_id) values($1,'facebook',$2)", [id, "fb-user-1"]);
  await env.executeSql("insert into public.user_profiles(user_id, handle, display_name) values($1,'fb-player','FB Player')", [id]);

  const net = facebookNetwork(env);
  const status = await photo.importGooglePhoto(id, fbInput(), net.deps);
  assert.equal(status.photoInUse, true);
  assert.equal(status.photoProvider, "facebook");
  assert.deepEqual(status.facebook, { linked: true, auth0Linked: false, importEnabled: true, noticeVersion: photo.FACEBOOK_PHOTO_NOTICE_VERSION });
  assert.equal(status.consent.noticeVersion, photo.FACEBOOK_PHOTO_NOTICE_VERSION);

  const [graphCall, lookasideCall, cdnCall] = net.calls;
  assert.equal(graphCall.url, "https://graph.facebook.com/v25.0/me?fields=id,picture.width(512).height(512){url,is_silhouette}");
  assert.equal(graphCall.headers.Authorization, `Bearer ${FB_TOKEN}`);
  assert.equal(graphCall.redirect, "error");
  assert.equal(lookasideCall.url, FB_LOOKASIDE);
  assert.equal(lookasideCall.redirect, "manual");
  assert.equal(cdnCall.url, FB_CDN);
  assert.equal(cdnCall.redirect, "manual");
  assert.equal(Object.keys(lookasideCall.headers).some((h) => /authorization|apikey/i.test(h)), false);
  assert.equal(Object.keys(cdnCall.headers).some((h) => /authorization|apikey/i.test(h)), false);

  // Table photo endpoint accepts 2026-12-22-f1 alongside 2026-11-21-g4.
  await env.executeSql("create table private.user_blocks(blocker_user_id uuid, blocked_user_id uuid)");
  const spectator = await env.user();
  const { createPokerTablePhotoHandler } = await import("../netlify/functions/poker-table-photo.mjs");
  const table = createPokerTablePhotoHandler({
    photosEnabled: async () => true,
    env: net.deps.env,
    verify: async () => ({ valid: true, userId: spectator }),
    sql: env.executeSql,
    allow: async () => true,
    sign: async (keys) => new Map(keys.map((key) => [key, "https://test.supabase.co/fb-table-photo"])),
  });
  const tableRes = await table({ httpMethod: "GET", headers: { authorization: "Bearer synthetic" }, queryStringParameters: { ids: id } });
  assert.equal(tableRes.statusCode, 200);
  assert.equal(JSON.parse(tableRes.body).photos[id].url, "https://test.supabase.co/fb-table-photo");

  // One stored copy per account: Google import is refused until withdrawn.
  await env.executeSql("insert into auth.identities(user_id, provider, provider_id) values($1,'google','g-sub-1')", [id]);
  const blockedGoogle = network(env);
  await assert.rejects(photo.importGooglePhoto(id, input(), blockedGoogle.deps), { code: "photo_copy_exists" });
  assert.equal(blockedGoogle.calls.length, 0);

  // Withdrawal deletes the Facebook copy and resets photoProvider to null.
  const withdrawn = await photo.withdrawGooglePhoto(id, net.deps);
  assert.deepEqual([withdrawn.copyDeleted, withdrawn.copyStored, withdrawn.photoProvider], [true, false, null]);
});

test("Auth0 Facebook photos require one bound subject, separate consent and a real picture, including on re-check", async () => {
  const env = await database();
  const id = await env.user({ google: null });
  const issuer = "https://dev-v3trcqzgd3b2xceh.eu.auth0.com/";
  const attach = (sub = "facebook|101", iss = issuer, claim = sub) => env.executeSql(
    "insert into auth.identities(user_id, provider, provider_id, identity_data) values($1,'custom:auth0-facebook',$2,$3::jsonb)",
    [id, sub, JSON.stringify({ iss, sub: claim })]);
  const clear = () => env.executeSql("delete from auth.identities where user_id=$1", [id]);
  const net = facebookNetwork(env);
  const request = fbInput({ source: "auth0" });
  delete request.providerToken;
  const picture = { url: FB_LOOKASIDE, is_silhouette: false };
  let reply = picture, changeSubject = false, requests = 0;
  const deps = {
    ...net.deps,
    buildContext: "production", artifactIdentity: "netlify-functions",
    env: { ...net.deps.env, SUPABASE_URL: "https://otbqfijerkieoxwpxjnm.supabase.co",
      AUTH_FACEBOOK_AUTH0_ISSUER: issuer, AUTH_FACEBOOK_AUTH0_STAGE_RETIRED: new URL(issuer).hostname },
    fetch: async (url, opts) => {
      if (!String(url).startsWith("https://graph.facebook.com/")) return net.deps.fetch(url, opts);
      requests++;
      assert.equal(String(url), "https://graph.facebook.com/v27.0/101/picture?redirect=false&width=512&height=512");
      assert.equal(opts.redirect, "error");
      assert.equal(new Headers(opts.headers).has("authorization"), false);
      if (changeSubject) { await clear(); await attach("facebook|202"); }
      return Response.json({ data: reply });
    },
  };
  const submit = (extra = {}, config = deps) => photo.importGooglePhoto(id, { ...request, ...extra }, config);
  const invalid = (code, extra, config) => assert.rejects(submit(extra, config), { code });
  await invalid("facebook_identity_required");
  for (const binding of [["other|101"], ["facebook|101", "https://other.invalid/"], ["facebook|101", issuer, "facebook|202"]]) {
    await attach(...binding);
    assert.equal((await photo.googlePhotoStatus(id, deps)).facebook.auth0Linked, false);
    await invalid("facebook_identity_required");
    await clear();
  }
  await attach();
  await attach("facebook|202");
  await invalid("facebook_identity_required");
  await clear();
  await attach();
  const available = await photo.googlePhotoStatus(id, deps);
  assert.deepEqual(available.facebook, { linked: false, auth0Linked: true, importEnabled: true, noticeVersion: request.noticeVersion });
  assert.doesNotMatch(JSON.stringify(available), /facebook[|]101|auth0[.]com/);
  await invalid("consent_required", { consent: false });
  await invalid("notice_version_changed", { scope: "unknown" });
  await invalid("not_found", {}, { ...deps, facebookPhotoEnabled: false });
  await invalid("facebook_identity_required", {}, { ...deps, env: net.deps.env });
  const stage = { ...deps, env: { ...deps.env, SUPABASE_URL: "https://krydukthwdvccggbyjfw.supabase.co" } };
  for (const other of [
    stage, { ...deps, buildContext: "deploy-preview" }, { ...deps, artifactIdentity: "ws-server" },
    { ...deps, env: { ...deps.env, AUTH_FACEBOOK_AUTH0_STAGE_RETIRED: "" } },
    { ...deps, env: { ...deps.env, AUTH_FACEBOOK_AUTH0_ISSUER: "https://other.eu.auth0.com/" } },
    { ...deps, env: { ...deps.env, SUPABASE_URL_V2: stage.env.SUPABASE_URL } },
  ]) {
    assert.equal((await photo.googlePhotoStatus(id, other)).facebook.auth0Linked, false);
    await invalid("facebook_identity_required", {}, other);
  }
  const disabled = { ...deps, env: { ...deps.env, UGC_SAFETY_ENABLED: "0" } };
  await invalid("not_found", {}, disabled);
  for (const extra of [{ url: FB_LOOKASIDE }, { providerToken: FB_TOKEN }, { idToken: TOKEN }, { provider: "google" }, { source: "unknown" }]) {
    await invalid("invalid_request", extra);
  }
  assert.equal(requests, 0);
  for (reply of [{ ...picture, is_silhouette: true }, { url: FB_LOOKASIDE }, { ...picture, url: "https://example.test/invalid" },
    { ...picture, extra: "x".repeat(65536) }]) {
    await invalid("facebook_photo_unavailable");
  }
  assert.equal(net.calls.length, 0);
  assert.equal((await profileRow(env, id)).avatar_key, null);
  reply = picture;
  const imported = await submit();
  assert.ok(imported.photoInUse && imported.photoProvider === "facebook" && imported.copyStored);
  await invalid("photo_copy_exists");
  // A pre-cutover copy can still be removed on Stage with no Auth0 trust.
  const withdrawn = await photo.withdrawGooglePhoto(id, { ...stage, facebookPhotoEnabled: false });
  assert.ok(withdrawn.copyDeleted && !withdrawn.copyStored && !withdrawn.photoInUse);
  changeSubject = true;
  await invalid("facebook_identity_required");
  assert.equal((await profileRow(env, id)).avatar_key, null);
  assert.equal(requests, 6);
});

test("Facebook proof mismatch, silhouette, foreign/excess redirects, and idToken refusal store nothing", async () => {
  const env = await database();
  const id = randomUUID();
  await env.executeSql("insert into auth.users(id) values($1)", [id]);
  await env.executeSql("insert into auth.identities(user_id, provider, provider_id) values($1,'facebook',$2)", [id, "fb-user-1"]);
  await env.executeSql("insert into public.user_profiles(user_id, handle, display_name) values($1,'fb-2','FB 2')", [id]);

  // Missing Facebook identity fails before any network call.
  const noFb = await env.user();
  const noFbNet = facebookNetwork(env);
  await assert.rejects(photo.importGooglePhoto(noFb, fbInput(), noFbNet.deps), { code: "facebook_identity_required" });
  assert.equal(noFbNet.calls.length, 0);

  // idToken with provider: "facebook" is refused before any network call.
  const idTokNet = facebookNetwork(env);
  await assert.rejects(photo.importGooglePhoto(id, fbInput({ providerToken: undefined, idToken: "a.b.c" }), idTokNet.deps), { code: "invalid_request" });
  assert.equal(idTokNet.calls.length, 0);

  for (const [opts, code, expectedCalls] of [
    [{ fbId: "fb-other-app" }, "facebook_proof_invalid", 1],
    [{ graphStatus: 400 }, "facebook_proof_invalid", 1],
    [{ graphStatus: 401 }, "facebook_proof_invalid", 1],
    [{ graphStatus: 503 }, "facebook_unavailable", 1],
    [{ isSilhouette: true }, "facebook_photo_unavailable", 1],
    [{ pictureUrl: "https://evil.example.com/a.jpg" }, "facebook_photo_unavailable", 1],
    [{ pictureUrl: "http://platform-lookaside.fbsbx.com/a.jpg" }, "facebook_photo_unavailable", 1],
    [{ redirects: ["https://evil.example.com/steal.jpg"] }, "facebook_photo_unavailable", 2],
    [{ redirects: ["http://scontent.xx.fbcdn.net/a.jpg"] }, "facebook_photo_unavailable", 2],
    [{ redirects: ["https://scontent.xx.fbcdn.net/1", "https://scontent.xx.fbcdn.net/2", "https://scontent.xx.fbcdn.net/3"] }, "facebook_photo_unavailable", 4],
  ]) {
    const net = facebookNetwork(env, opts);
    await assert.rejects(photo.importGooglePhoto(id, fbInput(), net.deps), (e) => e.code === code, JSON.stringify(opts));
    assert.equal(net.calls.length, expectedCalls, JSON.stringify(opts));
  }
  assert.deepEqual(await profileRow(env, id), { avatar_key: null, avatar_revision: 1, google_photo_suppressed: false });
  assert.equal(await consentRow(env, id), undefined);
});

test("server classifies tokens and refuses cross-provider tokens before any network call", async () => {
  assert.equal(photo.classifyProviderToken("EAAabc1234567890123"), "facebook");
  assert.equal(photo.classifyProviderToken("ghp_1234567890123456"), "github");
  assert.equal(photo.classifyProviderToken("gho_1234567890123456"), "github");
  assert.equal(photo.classifyProviderToken("ya29.1234567890123456"), "google");

  const env = await database();
  const id = await env.user();
  await env.executeSql("insert into auth.identities(user_id, provider, provider_id) values($1,'facebook',$2)", [id, "fb-user-1"]);

  for (const tok of [FB_TOKEN, "ghp_testGithubToken0001", "gho_testGithubToken0002"]) {
    const gNet = network(env);
    await assert.rejects(photo.importGooglePhoto(id, input({ providerToken: tok }), gNet.deps), { code: "google_proof_invalid" });
    assert.equal(gNet.calls.length, 0, "Facebook/GitHub token never sent to Google");
  }
  for (const tok of [TOKEN, "ghp_testGithubToken0001"]) {
    const fbNet = facebookNetwork(env);
    await assert.rejects(photo.importGooglePhoto(id, fbInput({ providerToken: tok }), fbNet.deps), { code: "facebook_proof_invalid" });
    assert.equal(fbNet.calls.length, 0, "Google/GitHub token never sent to Facebook");
  }
});

test("client classifies tokens, skips pre-sign-in pending consent on Facebook token, and gates the one-time Facebook offer dialog", async () => {
  const clientSource = await readFile(new URL("../js/profile-google-photo.js", import.meta.url), "utf8");
  const flush = async () => {
    for (let i = 0; i < 6; i += 1) await new Promise(setImmediate);
    await new Promise((resolve) => setTimeout(resolve, 5));
  };

  function makeButton(id) {
    const listeners = {};
    return {
      id,
      hidden: false,
      disabled: false,
      textContent: "",
      dataset: {},
      attributes: {},
      isConnected: true,
      addEventListener(type, fn) { (listeners[type] = listeners[type] || []).push(fn); },
      removeEventListener(type, fn) { listeners[type] = (listeners[type] || []).filter((f) => f !== fn); },
      dispatchEvent(ev) { for (const fn of listeners[ev.type] || []) fn(ev); },
      setAttribute(k, v) { this.attributes[k] = String(v); },
      click() { this.dispatchEvent({ type: "click", preventDefault() {}, cancelable: true }); },
      focus() { this._doc.activeElement = this; },
    };
  }

  async function runOfferScenario({
    userId = "00000000-0000-4000-8000-000000000202",
    providerToken = FB_TOKEN,
    appMetadata = {},
    pending = null,
    declinedStored = false,
    returnedFromSocialLogin = true,
    termsReady = true,
    termsPromptOpen = false,
    otherDialogOpen = false,
    mobilePoker = null,
    statusResponse = {
      noticeVersion: "2026-11-21-g4",
      googleLinked: false,
      photoProvider: null,
      facebook: { linked: true, importEnabled: true, noticeVersion: "2026-12-22-f1" },
      importEnabled: true,
      consent: null,
      copyStored: false,
      photoInUse: false,
    },
    postStatus = 200,
    postResponse = {
      noticeVersion: "2026-11-21-g4",
      googleLinked: false,
      photoProvider: "facebook",
      facebook: { linked: true, importEnabled: true, noticeVersion: "2026-12-22-f1" },
      importEnabled: true,
      consent: { decision: "granted", noticeVersion: "2026-12-22-f1" },
      copyStored: true,
      photoInUse: true,
      avatarRevision: 2,
    },
  } = {}) {
    const localMap = new Map();
    if (pending) localMap.set("arcade.photoConsent.v1", JSON.stringify(pending));
    if (declinedStored) localMap.set(`arcade.facebookPhotoOfferAnswered.v1:${userId}`, "1");

    const fetchCalls = [];
    const docListeners = {};
    const nodes = new Map();
    const document = {
      readyState: "complete",
      activeElement: null,
      getElementById(id) { return nodes.get(id) || null; },
      addEventListener(name, fn) { (docListeners[name] = docListeners[name] || []).push(fn); },
      dispatchEvent(ev) { for (const fn of docListeners[ev.type] || []) fn(ev); },
      querySelector(sel) {
        if (sel === ".arcade-terms-prompt:not([hidden])") return termsPromptOpen ? {} : null;
        if (sel === "dialog[open], .klaro .cm-modal") {
          const offerDlg = nodes.get("photoOfferDialog");
          if (otherDialogOpen) return {};
          return offerDlg && offerDlg.open ? offerDlg : null;
        }
        return null;
      },
    };
    for (const id of [
      "photoOfferTitle", "photoOfferText", "photoOfferError", "photoOfferSummary", "photoOfferDetails", "photoOfferDetailsText",
      "facebookPhotoOpen",
      "photoOfferDecline", "photoOfferAccept", "photoOfferClose",
      "googlePhotoLegend", "googlePhotoState", "googlePhotoOffer", "googlePhotoImport", "googlePhotoReconnect", "googlePhotoWithdraw",
      "googlePhotoRetry", "googlePhotoPanel", "arcadeAvatarPhotoHint",
    ]) {
      const el = makeButton(id);
      el._doc = document;
      nodes.set(id, el);
    }
    const dialog = makeButton("photoOfferDialog");
    dialog._doc = document;
    dialog.open = false;
    dialog.showModal = () => { dialog.open = true; };
    dialog.close = () => { dialog.open = false; document.dispatchEvent({ type: "close", target: dialog }); };
    nodes.set("photoOfferDialog", dialog);

    const prevFocus = makeButton("outsideTrigger");
    prevFocus._doc = document;
    document.activeElement = prevFocus;

    const window = {
      document,
      addEventListener() {},
      removeEventListener() {},
      localStorage: {
        getItem: (k) => (localMap.has(k) ? localMap.get(k) : null),
        setItem: (k, v) => { localMap.set(k, String(v)); },
        removeItem: (k) => { localMap.delete(k); },
      },
      ArcadeTerms: { isReady: (id) => termsReady && id === userId },
      SupabaseAuth: {
        getCurrentUser: async () => ({ id: userId }),
        returnedFromSocialLogin: () => returnedFromSocialLogin,
        getClient: () => ({
          auth: {
            getSession: async () => ({ data: { session: { access_token: "acc-1", user: { id: userId, app_metadata: appMetadata }, provider_token: providerToken } } }),
          },
        }),
        onAuthChange() {},
      },
      ProfileClient: { getMe: async () => ({ avatarRevision: 2 }), clear() {}, invalidate() {}, applyAvatar() {} },
      setTimeout,
      clearTimeout,
    };
    if (mobilePoker) window.MobilePoker = mobilePoker;

    const fetch = async (url, opts = {}) => {
      const body = opts.body ? JSON.parse(opts.body) : null;
      fetchCalls.push({ url, method: opts.method || "GET", body });
      if ((opts.method || "GET") === "GET") {
        return { ok: true, status: 200, json: async () => statusResponse };
      }
      return { ok: postStatus >= 200 && postStatus < 300, status: postStatus, json: async () => postResponse };
    };
    vm.runInNewContext(clientSource, {
      window,
      document,
      fetch,
      CustomEvent: class { constructor(type, opts) { this.type = type; this.detail = opts?.detail; } },
      AbortController,
      setTimeout,
      clearTimeout,
    });
    await flush();
    return { api: window.ProfileGooglePhoto, dialog, nodes, localMap, fetchCalls, document, prevFocus, window };
  }

  // The manual Google dialog grants only the notice shown, with no Facebook decision or silent retry.
  const googleStatus = { googleLinked: true, importEnabled: true, noticeVersion: "2026-11-21-g4",
    consent: null, copyStored: false, photoInUse: false };
  const googleOffer = { ...googleStatus, signInOffer: { google: true, facebook: false } };
  const facebookOffer = { ...googleStatus, googleLinked: false, signInOffer: { google: false, facebook: true },
    facebook: { importEnabled: true, auth0Linked: true, noticeVersion: "2026-12-22-f1" } };
  const firstLogin = { providerToken: TOKEN, statusResponse: googleOffer };
  const postBodies = res => res.fetchCalls.filter(c => c.method === "POST").map(c => c.body);
  const grant = { decision: "granted", noticeVersion: googleStatus.noticeVersion, scope: "web-leaderboard-poker-signed-in" };
  const userId = "00000000-0000-4000-8000-000000000202";
  for (const provider of ["google", "facebook"]) {
    const facebook = provider === "facebook";
    const config = facebook ? { appMetadata: { provider: "custom:auth0-facebook" },
      providerToken: "opaque", statusResponse: facebookOffer } : firstLogin;
    const keep = await runOfferScenario({ ...config, postResponse: { answered: true } });
    assert.equal(keep.dialog.open, true);
    assert.deepEqual(postBodies(keep), []);
    keep.nodes.get("photoOfferDecline").click();
    await flush();
    await keep.api.load();
    assert.equal(keep.dialog.open, false);
    assert.deepEqual(postBodies(keep), [{ action: "dismiss-offer", provider }]);
    const mobilePoker = { nativeGoogle: true, photoSignIn: { userId, provider }, takeGoogleIdToken: () => "google-proof" };
    const again = await runOfferScenario({ ...config, mobilePoker, providerToken: null,
      statusResponse: { ...config.statusResponse, signInOffer: { google: false, facebook: false } } });
    assert.equal(again.dialog.open, false);
    again.nodes.get(facebook ? "facebookPhotoOpen" : "googlePhotoImport").click();
    assert.equal(again.dialog.open, true, "manual choice still available on another device");
    for (const next of [config, { ...config, mobilePoker, providerToken: null }]) {
      const account = await runOfferScenario(next);
      assert.equal(account.dialog.open, true);
      const accept = account.nodes.get("photoOfferAccept");
      accept.click();
      accept.click();
      await flush();
      const posts = postBodies(account);
      assert.equal(posts.length, 1);
      assert.equal(posts[0].signInOffer, true);
      assert.equal(posts[0].consent, true);
      if (facebook) {
        assert.equal(posts[0].source, "auth0");
        assert.ok(!posts[0].idToken && !posts[0].providerToken);
      } else assert.equal(posts[0].idToken || posts[0].providerToken, next.mobilePoker ? "google-proof" : TOKEN);
    }
    const restored = await runOfferScenario({ ...config, returnedFromSocialLogin: false });
    assert.equal(restored.dialog.open, false);
  }
  for (const decision of ["granted", "declined"]) {
    const chosen = await runOfferScenario({ ...firstLogin, pending: { ...grant, decision } });
    assert.equal(chosen.dialog.open, false);
    assert.deepEqual(postBodies(chosen).map(b => b.action), [decision === "granted" ? "import" : "dismiss-offer"]);
    const priorAnswer = await runOfferScenario({ ...firstLogin, pending: { ...grant, decision },
      statusResponse: { ...googleOffer, signInOffer: { google: false } } });
    assert.deepEqual(postBodies(priorAnswer), []);
  }
  const failedDismiss = await runOfferScenario({ ...firstLogin, postStatus: 503 });
  failedDismiss.nodes.get("photoOfferDecline").click();
  await flush();
  await failedDismiss.api.load();
  assert.equal(failedDismiss.dialog.open, false);
  assert.deepEqual(postBodies(failedDismiss), [{ action: "dismiss-offer", provider: "google" }]);

  const carried = await runOfferScenario({ statusResponse: facebookOffer, declinedStored: true, providerToken: null,
    appMetadata: { provider: "custom:auth0-facebook" }, postResponse: { answered: true } });
  assert.equal(carried.dialog.open, false);
  await carried.api.load();
  assert.deepEqual(postBodies(carried), [{ action: "dismiss-offer", provider: "facebook" }]);

  const delayed = await runOfferScenario({ ...firstLogin, mobilePoker: { nativeGoogle: true }, providerToken: null });
  assert.equal(delayed.dialog.open, false);
  delayed.window.MobilePoker.photoSignIn = { userId, provider: "google" };
  delayed.document.dispatchEvent({ type: "profile:photo-signin" });
  await flush();
  assert.equal(delayed.dialog.open, true);
  delayed.nodes.get("photoOfferClose").click();
  await flush();
  assert.deepEqual(postBodies(delayed), [{ action: "dismiss-offer", provider: "google" }]);
  assert.equal((await runOfferScenario({ ...firstLogin, termsReady: false })).dialog.open, false);
  assert.equal((await runOfferScenario({ ...firstLogin, providerToken: "gho_fake" })).dialog.open, false);
  assert.equal((await runOfferScenario({ ...firstLogin, statusResponse: { ...googleOffer, consent: { decision: "withdrawn" } } })).dialog.open, false);

  const googleConfig = { providerToken: TOKEN, statusResponse: googleStatus,
    postResponse: { ...googleStatus, photoProvider: "google", copyStored: true, photoInUse: true,
      consent: { decision: "granted", noticeVersion: googleStatus.noticeVersion } } };
  for (const native of [false, true]) {
    const google = await runOfferScenario({ ...googleConfig, providerToken: native ? null : TOKEN,
      mobilePoker: native ? { nativeGoogle: true, takeGoogleIdToken: () => "synthetic-google-id" } : null });
    const posts = () => google.fetchCalls.filter(c => c.method === "POST").map(c => c.body);
    assert.equal(google.dialog.open, false);
    google.nodes.get("googlePhotoImport").click();
    assert.equal(google.dialog.open, true);
    google.nodes.get("photoOfferDecline").click();
    await flush();
    assert.deepEqual(posts(), []);
    google.nodes.get("googlePhotoImport").click();
    assert.deepEqual(posts(), []);
    google.nodes.get("photoOfferAccept").click();
    google.nodes.get("photoOfferAccept").click();
    await flush();
    assert.deepEqual(posts(), [{ action: "import", consent: true, noticeVersion: googleStatus.noticeVersion,
      scope: "web-leaderboard-poker-signed-in", ...(native ? { idToken: "synthetic-google-id" } : { providerToken: TOKEN }) }]);
    assert.equal([...google.localMap.keys()].some(key => key.includes("facebookPhotoOfferAnswered")), false);
  }
  const earlier = { decision: "granted", noticeVersion: "2026-11-17-g2" };
  const upgradeStatus = { ...googleStatus, photoProvider: "google", copyStored: true, photoInUse: true,
    consent: earlier, consentRevision: 7 };
  const upgrade = await runOfferScenario({ ...googleConfig, statusResponse: upgradeStatus, providerToken: null });
  upgrade.nodes.get("googlePhotoImport").click();
  upgrade.nodes.get("photoOfferAccept").click();
  await flush();
  assert.deepEqual(upgrade.fetchCalls.filter(c => c.method === "POST").map(c => c.body), [
    { action: "upgrade-consent", consent: true, noticeVersion: googleStatus.noticeVersion, expectedConsentRevision: 7 }
  ]);
  const changed = await runOfferScenario({ ...googleConfig, statusResponse: { ...googleStatus } });
  changed.nodes.get("googlePhotoImport").click();
  changed.api.getStatus().status.noticeVersion = "2026-11-17-g2";
  changed.nodes.get("photoOfferAccept").click();
  await flush();
  assert.equal(changed.fetchCalls.some(c => c.method === "POST"), false);

  // 1. Pre-sign-in pending consent NEVER sends a Facebook token to Google (even when googleLinked=true).
  const pendingWithFb = await runOfferScenario({
    providerToken: FB_TOKEN,
    pending: { decision: "granted", noticeVersion: "2026-11-21-g4", scope: "web-leaderboard-poker-signed-in" },
    statusResponse: {
      noticeVersion: "2026-11-21-g4",
      googleLinked: true,
      photoProvider: null,
      facebook: { linked: true, importEnabled: true, noticeVersion: "2026-12-22-f1" },
      importEnabled: true,
      consent: null,
      copyStored: false,
      photoInUse: false,
    },
  });
  assert.equal(pendingWithFb.fetchCalls.filter((c) => c.method === "POST").length, 0);
  assert.equal(pendingWithFb.api.getActiveProvider(), "facebook", "both linked + Facebook token offers Facebook");
  assert.equal(pendingWithFb.dialog.open, true, "still offers Facebook dialog once on WWW");

  // The token from custom OIDC proves neither Google nor direct Facebook access.
  for (const token of ['opaque-custom-provider', FB_TOKEN]) {
    const oidc = await runOfferScenario({
      providerToken: token,
      appMetadata: { provider: 'custom:auth0-facebook' },
      pending: { decision: 'granted', noticeVersion: '2026-11-21-g4', scope: 'web-leaderboard-poker-signed-in' },
      statusResponse: { noticeVersion: '2026-11-21-g4', googleLinked: true, importEnabled: true, photoProvider: null,
        consent: null, copyStored: false, photoInUse: false, facebook: { linked: true, importEnabled: true, noticeVersion: '2026-12-22-f1' } },
    });
    assert.ok(oidc.fetchCalls.some((c) => c.method === 'GET'));
    assert.equal(oidc.fetchCalls.some((c) => c.method === 'POST'), false);
    assert.equal(oidc.api.canOfferFacebook(), false);
  }

  // A verified server binding is the only way to import without a provider token.
  for (const mobilePoker of [null, { nativeGoogle: false }]) {
    const config = {
      mobilePoker, providerToken: mobilePoker ? null : "opaque-custom-provider",
      appMetadata: { provider: "custom:auth0-facebook" },
      statusResponse: { googleLinked: false, photoProvider: null, importEnabled: true, consent: null,
        copyStored: false, photoInUse: false,
        facebook: { linked: false, auth0Linked: true, importEnabled: true, noticeVersion: "2026-12-22-f1" } },
    };
    const auth0 = await runOfferScenario(config);
    assert.equal(auth0.api.getActiveProvider(), "facebook");
    assert.equal(auth0.fetchCalls.some(c => c.method === "POST"), false);
    auth0.nodes.get("photoOfferAccept").click();
    await flush();
    const expected = { action: "import", consent: true, provider: "facebook", source: "auth0",
      noticeVersion: "2026-12-22-f1", scope: "web-leaderboard-poker-signed-in" };
    assert.deepEqual(auth0.fetchCalls.filter(c => c.method === "POST").map(c => c.body), [expected]);
    const later = await runOfferScenario({ ...config, declinedStored: true });
    assert.equal(later.dialog.open, false);
    await later.api.requestImport();
    assert.deepEqual(later.fetchCalls.filter(c => c.method === "POST").map(c => c.body), [expected]);

    // A previous answer suppresses only the automatic offer. Opening or cancelling is not consent.
    for (const consent of [null, { decision: "withdrawn" }]) {
      const manual = await runOfferScenario({ ...config, declinedStored: true,
        statusResponse: { ...config.statusResponse, consent } });
      const open = manual.nodes.get("facebookPhotoOpen");
      const accept = manual.nodes.get("photoOfferAccept");
      const posts = () => manual.fetchCalls.filter(c => c.method === "POST").map(c => c.body);
      assert.equal(manual.dialog.open, false);
      open.click();
      await flush();
      assert.equal(manual.dialog.open, true);
      manual.nodes.get("photoOfferDecline").click();
      await flush();
      assert.deepEqual(posts(), []);
      open.click();
      await flush();
      assert.deepEqual(posts(), []);
      accept.click();
      accept.click();
      await flush();
      assert.deepEqual(posts(), [expected], "one explicit confirmation is sufficient");
    }

    const pendingDeletion = await runOfferScenario({ ...config,
      statusResponse: { ...config.statusResponse, consent: { decision: "withdrawn" }, copyStored: true } });
    pendingDeletion.nodes.get("facebookPhotoOpen").click();
    pendingDeletion.nodes.get("photoOfferAccept").click();
    await flush();
    assert.equal(pendingDeletion.fetchCalls.some(c => c.method === "POST"), false);
  }

  // 2. Accepting the Facebook offer dialog sends provider: "facebook" + f1 + EAA token and closes dialog.
  pendingWithFb.nodes.get("photoOfferAccept").click();
  await flush();
  const fbPosts = pendingWithFb.fetchCalls.filter((c) => c.method === "POST");
  assert.equal(fbPosts.length, 1);
  assert.deepEqual(fbPosts[0].body, {
    action: "import",
    consent: true,
    noticeVersion: "2026-12-22-f1",
    scope: "web-leaderboard-poker-signed-in",
    provider: "facebook",
    providerToken: FB_TOKEN,
  });
  assert.equal(pendingWithFb.dialog.open, false);

  // 3. Declining / Escape changes nothing, remembers per account in localStorage, restores focus, and never asks again.
  const declined = await runOfferScenario();
  assert.equal(declined.dialog.open, true);
  assert.equal(declined.document.activeElement.id, "photoOfferDecline");
  declined.dialog.dispatchEvent({ type: "keydown", key: "Escape", preventDefault() {}, cancelable: true });
  await flush();
  assert.equal(declined.dialog.open, false);
  assert.equal(declined.document.activeElement, declined.prevFocus);
  assert.equal(declined.fetchCalls.filter((c) => c.method === "POST").length, 0);
  assert.equal(declined.localMap.get("arcade.facebookPhotoOfferAnswered.v1:00000000-0000-4000-8000-000000000202"), "1");
  await declined.api.load();
  await flush();
  assert.equal(declined.dialog.open, false, "not asked again after decline");

  // 4. Offer suppressed in APK, before Terms accepted, over another open dialog, when consent/copy exists, or without fresh Facebook token.
  for (const [label, opts] of [
    ["APK", { mobilePoker: { nativeGoogle: false } }],
    ["before Terms ready", { termsReady: false }],
    ["Terms prompt open", { termsPromptOpen: true }],
    ["over open dialog", { otherDialogOpen: true }],
    ["no Facebook token", { providerToken: null }],
    ["Google token", { providerToken: TOKEN }],
    ["GitHub token", { providerToken: "ghp_1234567890123456" }],
    ["already declined", { declinedStored: true }],
    ["switch off", { statusResponse: { noticeVersion: "2026-11-21-g4", googleLinked: false, photoProvider: null, facebook: { linked: true, importEnabled: false, noticeVersion: "2026-12-22-f1" }, importEnabled: true, consent: null, copyStored: false, photoInUse: false } }],
    ["prior withdrawn consent", { statusResponse: { noticeVersion: "2026-11-21-g4", googleLinked: false, photoProvider: null, facebook: { linked: true, importEnabled: true, noticeVersion: "2026-12-22-f1" }, importEnabled: true, consent: { decision: "withdrawn" }, copyStored: false, photoInUse: false } }],
  ]) {
    const res = await runOfferScenario(opts);
    assert.equal(res.dialog.open, false, `${label}: offer dialog must not open`);
  }

  // 5. When both identities are linked and token is Google or absent, panel offers Google.
  const bothGoogleTok = await runOfferScenario({
    providerToken: TOKEN,
    statusResponse: {
      noticeVersion: "2026-11-21-g4",
      googleLinked: true,
      photoProvider: null,
      facebook: { linked: true, importEnabled: true, noticeVersion: "2026-12-22-f1" },
      importEnabled: true,
      consent: null,
      copyStored: false,
      photoInUse: false,
    },
  });
  assert.equal(bothGoogleTok.api.getActiveProvider(), "google");

  // 6. A failed import is explained in the dialog; closing it never brings the offer back.
  const failed = await runOfferScenario({ postStatus: 404, postResponse: { error: "facebook_photo_unavailable" } });
  failed.nodes.get("photoOfferAccept").click();
  await flush();
  assert.equal(failed.dialog.open, true);
  assert.equal(failed.nodes.get("photoOfferError").hidden, false);
  assert.match(failed.nodes.get("photoOfferError").textContent, /has no photo we can use/);
  failed.nodes.get("photoOfferDecline").click();
  await flush();
  assert.equal(failed.dialog.open, false, "offer does not reopen after a failure");
  assert.equal(failed.fetchCalls.filter((c) => c.method === "POST").length, 1);

  // 7. A withdrawn Facebook photo does not hide the Google offer, and the APK never offers Facebook.
  const both = { noticeVersion: "2026-11-21-g4", googleLinked: true, photoProvider: null, importEnabled: true, copyStored: false, photoInUse: false,
    facebook: { linked: true, importEnabled: true, noticeVersion: "2026-12-22-f1" }, consent: { decision: "withdrawn", noticeVersion: "2026-12-22-f1" } };
  assert.equal((await runOfferScenario({ providerToken: TOKEN, statusResponse: both })).api.getActiveProvider(), "google");
  const apk = await runOfferScenario({ mobilePoker: { nativeGoogle: true }, statusResponse: { ...both, googleLinked: false, consent: null } });
  assert.equal(apk.api.getActiveProvider(), "google");
  assert.equal(apk.nodes.get("googlePhotoPanel").hidden, true);
  assert.equal(apk.api.canOfferFacebook(), false);

  // 8. An account switch while the import reads the session never imports the new account's photo.
  const switched = await runOfferScenario({ declinedStored: true });
  const other = "00000000-0000-4000-8000-000000000303";
  let release;
  switched.window.SupabaseAuth.getClient = () => ({ auth: { getSession: () => new Promise((resolve) => { release = resolve; }) } });
  const importing = switched.api.requestImport();
  await flush();
  const answer = release;
  const session = { data: { session: { access_token: "acc-2", user: { id: other }, provider_token: FB_TOKEN } } };
  switched.window.SupabaseAuth.getClient = () => ({ auth: { getSession: async () => session } });
  switched.window.SupabaseAuth.getCurrentUser = async () => ({ id: other });
  await switched.api.load();
  answer(session);
  await importing;
  assert.equal(switched.fetchCalls.filter((c) => c.method === "POST").length, 0);
});
