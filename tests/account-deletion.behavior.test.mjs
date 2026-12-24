import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { chmod, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import './_setup/xp-test-env.mjs';
import { deletionProject, deletionSubject, removeAuth0Profile } from '../ws-server/poker/runtime/auth0-account-deletion.mjs';
import { requestDeletion, assertAccountActive, assertAccountActiveUnlocked, getDeletionStatus, advanceDeletion, assertDeletionLease, deleteAuthUser, issueDeletionStatusAccess, readDeletionStatusAccess, queueAccountPrivateFrame } from '../shared/account-deletion.mjs';

const OWNER = '11111111-1111-4111-8111-111111111111';
const OTHER = '22222222-2222-4222-8222-222222222222';
const phases = ['preparing', 'poker', 'burn', 'cleanup', 'auth'];
let database;
after(async () => { if (database) await database.close(); });
async function fixture(t) {
  if (!database) {
  database = new PGlite();
  const db = database;
  await db.exec(`create role anon; create role authenticated; create role service_role;
    create table poker_tables(id uuid primary key,status text); create table chips_accounts(account_type text,system_key text,balance bigint); create schema auth; create table auth.users(id uuid primary key); create table public.user_profiles(user_id uuid,display_name text); create table public.favorites(user_id uuid,game_id text); create table public.poker_state(table_id uuid,state jsonb); create table public.poker_seats(table_id uuid,user_id uuid,status text default 'ACTIVE',stack bigint default 0); create table public.bonus_campaigns(created_by uuid); create table public.bonus_campaign_eligible_users(created_by uuid); create function auth.uid() returns uuid language sql as $$ select null::uuid $$;`);
  await db.exec(await readFile(new URL('../supabase/manual/1117-account-deletion-requests-v2.sql', import.meta.url), 'utf8'));
  }
  const db = database;
  await db.exec('delete from public.account_deletion_requests; delete from auth.users;');
  await db.query('insert into auth.users values($1),($2)', [OWNER, OTHER]);
  const adapter = (client) => ({ unsafe: async (sql, params = []) => (await client.query(sql, params)).rows });
  const beginSql = (fn) => db.transaction((tx) => fn(adapter(tx)));
  return { db, beginSql };
}

test('durable request replays once, denies deleted/missing UUID and leaves another owner active', async (t) => {
  const { db, beginSql } = await fixture(t);
  const first = await beginSql((tx) => requestDeletion(tx, OWNER));
  const duplicate = await beginSql((tx) => requestDeletion(tx, OWNER));
  assert.equal(first.request_id, duplicate.request_id);
  assert.equal((await db.query('select count(*)::int as n from public.account_deletion_requests')).rows[0].n, 1);
  assert.deepEqual(await beginSql((tx) => getDeletionStatus(tx, OTHER)), null);
  assert.equal((await beginSql((tx) => getDeletionStatus(tx, OWNER))).accepted, false);
  await assert.rejects(beginSql((tx) => assertAccountActive(tx, OWNER)), { code: 'account_not_active' });
  await beginSql((tx) => assertAccountActive(tx, OTHER));
  await db.query('delete from auth.users where id=$1', [OTHER]);
  await assert.rejects(beginSql((tx) => requestDeletion(tx, OTHER)), { code: 'account_not_active' });
});

test('no-table request advances one durable phase per call and Auth is last', async (t) => {
  const { db, beginSql } = await fixture(t);
  const row = await beginSql((tx) => requestDeletion(tx, OWNER));
  const called = [];
  const steps = Object.fromEntries(phases.map((p) => [p, async ({ userId }) => { assert.equal(userId, OWNER); called.push(p); return { done: true }; }]));
  for (let i = 0; i < phases.length; i++) {
    const out = await advanceDeletion({ beginSql, requestId: row.request_id, steps });
    assert.equal(out.advanced, true);
    assert.equal(out.state.completed, i === phases.length - 1);
  }
  assert.deepEqual(called, phases);
  assert.equal((await advanceDeletion({ beginSql, requestId: row.request_id, steps })).advanced, false);
  await db.query('delete from auth.users where id=$1', [OWNER]);
  assert.equal((await beginSql((tx) => getDeletionStatus(tx, OWNER))).completed, true);
});

test('missing adapters and uncertain result cannot advance; financial mismatch stops destructive work', async (t) => {
  const { db, beginSql } = await fixture(t);
  const row = await beginSql((tx) => requestDeletion(tx, OWNER));
  await assert.rejects(advanceDeletion({ beginSql, requestId: row.request_id, steps: {} }), { code: 'deletion_dependencies_incomplete' });
  const steps = Object.fromEntries(phases.map((p) => [p, async () => ({ done: true })]));
  steps.preparing = async () => undefined;
  assert.equal((await advanceDeletion({ beginSql, requestId: row.request_id, steps })).advanced, false);
  let current = (await db.query('select * from public.account_deletion_requests')).rows[0];
  assert.equal(current.phase, 'preparing'); assert.equal(current.accepted_at, null); assert.equal(current.status, 'RETRY');
  await db.exec("update public.account_deletion_requests set next_attempt_at=clock_timestamp()");
  steps.preparing = async () => { throw Object.assign(new Error('sensitive text not persisted'), { code: 'financial_mismatch' }); };
  await advanceDeletion({ beginSql, requestId: row.request_id, steps });
  current = (await db.query('select * from public.account_deletion_requests')).rows[0];
  assert.equal(current.status, 'ERROR'); assert.equal(current.incident, true); assert.equal(current.error_code, 'financial_mismatch');
  assert.equal((await advanceDeletion({ beginSql, requestId: row.request_id, steps })).advanced, false);
});

test('expired lease result cannot commit phase progress', async (t) => {
  const { db, beginSql } = await fixture(t);
  const row = await beginSql((tx) => requestDeletion(tx, OWNER));
  const steps = Object.fromEntries(phases.map((p) => [p, async () => ({ done: true })]));
  steps.preparing = async () => {
    await db.exec("update public.account_deletion_requests set lease_until=clock_timestamp()-interval '1 second'");
    return { done: true };
  };
  assert.equal((await advanceDeletion({ beginSql, requestId: row.request_id, steps })).advanced, false);
  assert.equal((await beginSql((tx) => getDeletionStatus(tx, OWNER))).accepted, false);
  steps.preparing = async () => ({ done: true });
  assert.equal((await advanceDeletion({ beginSql, requestId: row.request_id, steps })).advanced, true);
});

test('Auth hard delete uses exact old UUID, official API and reconciles lost response only with 404', async () => {
  const calls = [];
  const base = { userId: OWNER, supabaseUrl: 'https://stage.example.test', serviceRoleKey: 'test-only', authorizeDeletion: async (id) => assert.equal(id, OWNER) };
  const fetchImpl = async (url, options) => {
    calls.push(options.method || 'GET'); assert.ok(url.endsWith('/admin/users/' + OWNER));
    if (options.method === 'DELETE') throw new Error('response lost');
    return calls.length === 1 ? new Response(JSON.stringify({ id: OWNER }), { status: 200 }) : new Response('', { status: 404 });
  };
  assert.deepEqual(await deleteAuthUser({ ...base, fetchImpl }), { done: true, reconciled: true });
  assert.deepEqual(calls, ['GET', 'DELETE', 'GET']);
  await assert.rejects(deleteAuthUser({ ...base, fetchImpl: async () => new Response('{}', { status: 500 }) }));
  await assert.rejects(deleteAuthUser({ ...base, fetchImpl: async () => new Response(JSON.stringify({ id: OTHER }), { status: 200 }) }), /identity_mismatch/);
  let n = 0;
  await assert.rejects(deleteAuthUser({ ...base, fetchImpl: async () => ++n === 1 ? new Response(JSON.stringify({ id: OWNER }), { status: 200 }) : new Response('{}', { status: 500 }) }), /unconfirmed/);
});


test('replacement lease denies stale SQL adapter; financial incident survives expired worker', async (t) => {
  const { db, beginSql } = await fixture(t);
  const row = await beginSql((tx) => requestDeletion(tx, OWNER));
  const steps = Object.fromEntries(phases.map((p) => [p, async () => ({ done: true })]));
  steps.preparing = async (context) => {
    await db.exec("update public.account_deletion_requests set lease_generation=lease_generation+1");
    await assert.rejects(beginSql((tx) => context.assertLease(tx)), { code: 'deletion_lease_lost' });
    throw Object.assign(new Error('mismatch found'), { code: 'financial_mismatch' });
  };
  await advanceDeletion({ beginSql, requestId: row.request_id, steps });
  const state = (await db.query('select * from public.account_deletion_requests')).rows[0];
  assert.equal(state.status, 'ERROR'); assert.equal(state.incident, true);
  assert.equal((await advanceDeletion({ beginSql, requestId: row.request_id, steps })).advanced, false);
});

test('Auth deletion requires authorized durable intent before even not-found reconciliation', async () => {
  let calls = 0;
  const options = { userId: OWNER, supabaseUrl: 'https://stage.example.test', serviceRoleKey: 'test-only',
    fetchImpl: async () => { calls++; return new Response('', { status: 404 }); } };
  await assert.rejects(deleteAuthUser(options), /intent_required/);
  assert.equal(calls, 0);
  await assert.rejects(deleteAuthUser({ ...options, authorizeDeletion: async () => { throw new Error('lease_lost'); } }), /lease_lost/);
  assert.equal(calls, 0);
  assert.deepEqual(await deleteAuthUser({ ...options, authorizeDeletion: async () => {} }), { done: true, reconciled: true });
});


test('lost authorization before DELETE is not swallowed as an uncertain provider response', async () => {
  let authorizations = 0;
  const calls = [];
  await assert.rejects(deleteAuthUser({ userId: OWNER, supabaseUrl: 'https://stage.example.test', serviceRoleKey: 'test-only',
    authorizeDeletion: async () => { if (++authorizations === 2) throw new Error('lease_lost'); },
    fetchImpl: async (url, options) => { calls.push(options.method || 'GET'); return new Response(JSON.stringify({ id: OWNER }), { status: 200 }); }
  }), /lease_lost/);
  assert.deepEqual(calls, ['GET']);
});


test('bounded status capability reveals only its request after Auth removal and expires',async(t)=>{
 const {db,beginSql}=await fixture(t);
 await beginSql(tx=>requestDeletion(tx,OWNER));
 const issued=await beginSql(tx=>issueDeletionStatusAccess(tx,OWNER));
 await db.query('delete from auth.users where id=$1',[OWNER]);
 assert.equal((await beginSql(tx=>readDeletionStatusAccess(tx,issued.requestId,issued.statusToken))).requestId,issued.requestId);
 assert.equal(await beginSql(tx=>readDeletionStatusAccess(tx,OTHER,issued.statusToken)),null);
 assert.equal(await beginSql(tx=>readDeletionStatusAccess(tx,issued.requestId,'bad')),null);
 await db.exec("update public.account_deletion_requests set status_token_expires_at=clock_timestamp()-interval '1 second'");
 assert.equal(await beginSql(tx=>readDeletionStatusAccess(tx,issued.requestId,issued.statusToken)),null);
 const stored=(await db.query('select status_token_hash from public.account_deletion_requests')).rows[0];
 assert.notEqual(stored.status_token_hash,issued.statusToken);
});

test('planned wait persists cursor deadline without acceptance or destructive progression',async(t)=>{
 const {db,beginSql}=await fixture(t);const row=await beginSql(tx=>requestDeletion(tx,OWNER));
 const steps=Object.fromEntries(phases.map(p=>[p,async()=>({done:true})]));
 steps.preparing=async()=>({waitUntil:new Date(Date.now()+10000).toISOString()});
 assert.equal((await advanceDeletion({beginSql,requestId:row.request_id,steps})).waiting,true);
 const state=(await db.query('select * from public.account_deletion_requests')).rows[0];
 assert.equal(state.phase,'preparing');assert.equal(state.accepted_at,null);assert.equal(state.incident,false);
 assert.equal((await advanceDeletion({beginSql,requestId:row.request_id,steps})).advanced,false);
});

test('real WS phase coordinator resumes no-table request; incomplete cleanup never invokes Auth',async(t)=>{
 const {createAccountDeletionRuntime}=await import('../ws-server/poker/runtime/account-deletion.mjs');
 const {db,beginSql}=await fixture(t);const request=await beginSql(tx=>requestDeletion(tx,OWNER));
 const observed=[];
 const runtime=createAccountDeletionRuntime({beginSql,env:{ACCOUNT_DELETION_ENABLED:'1'},redisIsMemory:false,klog:()=>{},
  blockIdentity:async id=>{assert.equal(id,OWNER);observed.push('blocked');},disconnectUser:async()=>observed.push('disconnected'),
  leaveFromTable:async()=>{throw new Error('unexpected table');},
  retireWallet:async({tx,assertLease})=>{const row=await assertLease(tx);assert.equal(row.progress.poker.done,true);await tx.unsafe("update public.account_deletion_requests set progress=jsonb_set(progress,'{walletRetirement}', '{\"retiredAt\":\"test-only\"}'::jsonb) where request_id=$1",[request.request_id]);return {done:true};},
  cleanupAvatars:async()=>({done:true}),cleanupRedis:async()=>({done:false,reason:'legacy_unproven'}),deleteAuth:async()=>{observed.push('auth');return {done:true};}
 });
 await runtime.tick();await runtime.tick();await runtime.tick();await runtime.tick();
 const state=(await db.query('select * from public.account_deletion_requests')).rows[0];
 assert.equal(state.phase,'cleanup');assert.equal(state.status,'RETRY');assert.equal(state.completed_at,null);
 assert.deepEqual(observed,['blocked','disconnected']);
});


test('private WS enqueue rejects an already active socket after durable deletion intent',async(t)=>{
 const {beginSql}=await fixture(t);const sent=[];const closed=[];
 const ws={readyState:1,send:value=>sent.push(JSON.parse(value))};
 const connection={session:{userId:OWNER}};
 const send=()=>queueAccountPrivateFrame({ws,connection,ownerId:OWNER,frame:{private:'synthetic-cards'},beginSql,close:reason=>closed.push(reason)});
 await send();assert.equal(sent.length,1);
 let current=true;
 await queueAccountPrivateFrame({ws,connection,ownerId:OWNER,frame:{private:'stale-after-await'},canDeliver:()=>current,
   beginSql:fn=>beginSql(async tx=>{current=false;return fn(tx);}),close:reason=>closed.push(reason)});
 assert.equal(sent.length,1,'quarantine during asynchronous authorization suppresses the captured frame');
 assert.deepEqual(closed,[]);
 await beginSql(tx=>requestDeletion(tx,OWNER));
 await send();assert.equal(sent.length,1);assert.deepEqual(closed,['account_not_active']);
 connection.session.userId=OTHER;
 await queueAccountPrivateFrame({ws,connection,ownerId:OTHER,frame:{private:'other-owner'},beginSql,close:reason=>closed.push(reason)});
 assert.equal(sent.length,2);
});


test('privileged profile/favorite writes cannot recreate a suspended owner; exact cleanup and other owner survive',async(t)=>{
 const {db,beginSql}=await fixture(t);
 await db.query('insert into user_profiles values($1,$2)',[OWNER,'synthetic']);
 await db.query('insert into favorites values($1,$2)',[OWNER,'snake']);
 await beginSql(tx=>requestDeletion(tx,OWNER));
 await assert.rejects(db.query('insert into favorites values($1,$2)',[OWNER,'tetris']),{code:'42501'});
 await assert.rejects(db.query('update user_profiles set display_name=$2 where user_id=$1',[OWNER,'late']),{code:'42501'});
 await db.query('insert into favorites values($1,$2)',[OTHER,'tetris']);
 await db.query('delete from favorites where user_id=$1',[OWNER]);
 assert.equal((await db.query('select count(*)::int n from favorites where user_id=$1',[OWNER])).rows[0].n,0);
 assert.equal((await db.query('select count(*)::int n from favorites where user_id=$1',[OTHER])).rows[0].n,1);
});


test('deletion tick distinguishes a game wait, retry, overdue incident and financial stop without exposing the request', async t => {
  const { createAccountDeletionRuntime } = await import('../ws-server/poker/runtime/account-deletion.mjs');
  const { db, beginSql } = await fixture(t);
  const request = await beginSql(tx => requestDeletion(tx, OWNER));
  const privateData = `select ${OWNER} ${request.request_id} {"handSeed":"seed","cards":["As"]}`;
  const logs = [];
  const runtime = createAccountDeletionRuntime({
    beginSql, env: { ACCOUNT_DELETION_ENABLED: '1' }, klog: (...args) => logs.push(args),
  });
  await db.exec("update account_deletion_requests set phase='poker', accepted_at=clock_timestamp()");
  runtime.steps.poker = async () => ({ waitUntil: new Date(Date.now() + 15000).toISOString() });
  await runtime.tick();
  assert.deepEqual(logs.splice(0), [['account_deletion_waiting', { stage: 'poker', code: 'waiting_for_game', outcome: 'waiting' }]]);
  for (const [failure, code, overdue] of [
    [privateData, 'dependency_unavailable'],
    ['55P03', 'resource_busy'],
    ['poker_privacy_conflict', 'version_conflict'],
    ['poker_privacy_resync_required', 'readback_failed'],
    ['poker_privacy_unknown_field', 'unknown_field', true],
    ['poker_privacy_unknown_field', 'unknown_field', true],
    ['financial_mismatch', 'financial_mismatch'],
  ]) {
    await db.exec("update account_deletion_requests set next_attempt_at=clock_timestamp()");
    if (overdue) await db.exec("update account_deletion_requests set actionable_since=clock_timestamp()-interval '31 minutes'");
    const [{ incident }] = (await db.query('select incident from account_deletion_requests')).rows;
    runtime.steps.poker = async () => { throw Object.assign(new Error(privateData), { code: failure, detail: privateData }); };
    await runtime.tick();
    const financial = code === 'financial_mismatch';
    const alert = financial || (overdue && !incident);
    assert.deepEqual(logs.splice(0), [[alert ? 'account_deletion_operator_incident' : 'account_deletion_retry',
      { stage: 'poker', code, outcome: alert ? 'incident' : 'retry' }]]);
    const [row] = (await db.query(`select status, phase, error_code, incident,
      next_attempt_at > clock_timestamp() as deferred from account_deletion_requests`)).rows;
    assert.deepEqual(row, { status: financial ? 'ERROR' : 'RETRY', phase: 'poker', deferred: !financial,
      error_code: financial ? 'financial_mismatch' : 'dependency_unavailable', incident: Boolean(overdue || financial) });
  }
  await runtime.tick();
  assert.deepEqual(logs, []);
});

test('deletion scan treats only known error codes as busy and never logs provider fields', async () => {
  const { createAccountDeletionRuntime } = await import('../ws-server/poker/runtime/account-deletion.mjs');
  const logs = [];
  const privateData = `select ${OWNER} {"cards":["AS"],"requestId":"${OTHER}"}`;
  for (const [failure, code] of [['55P03', 'resource_busy'], [privateData, 'dependency_unavailable']]) {
    const runtime = createAccountDeletionRuntime({
      beginSql: async () => { throw Object.assign(new Error(privateData), { code: failure }); },
      env: { ACCOUNT_DELETION_ENABLED: '1' }, klog: (...args) => logs.push(args),
    });
    await runtime.tick();
    assert.deepEqual(logs.splice(0), [['account_deletion_tick_failed', { stage: 'tick', code, outcome: 'retry' }]]);
  }
});

test('BURN diagnostic redacts provider details and preserves the original failure',async()=>{
 const {createAccountDeletionRuntime}=await import('../ws-server/poker/runtime/account-deletion.mjs');
 const failure=Object.assign(new Error('private SQL/token must not be logged'),{code:'57014'});
 const logs=[];
 const runtime=createAccountDeletionRuntime({beginSql:async fn=>fn({unsafe:async()=>[]}),
  env:{ACCOUNT_DELETION_ENABLED:'1'},klog:(event,data)=>logs.push({event,data}),
  retireWallet:async()=>{throw failure;}});
 await assert.rejects(runtime.steps.burn({userId:OWNER,requestId:OTHER}),error=>error===failure);
 assert.deepEqual(logs,[{event:'account_deletion_burn_failed',data:{
  stage:'burn',code:'dependency_unavailable',outcome:'retry'
 }}]);
});


test('completed status suppresses active intervention without clearing historical incident', async(t)=>{
 const {db,beginSql}=await fixture(t);const row=await beginSql(tx=>requestDeletion(tx,OWNER));
 await db.query("update account_deletion_requests set incident=true,status='RETRY',phase='poker',accepted_at=clock_timestamp() where request_id=$1",[row.request_id]);
 assert.equal((await beginSql(tx=>getDeletionStatus(tx,OWNER))).requiresIntervention,true);
 await db.query("update account_deletion_requests set status='COMPLETED',phase='completed',completed_at=clock_timestamp() where request_id=$1",[row.request_id]);
 const state=await beginSql(tx=>getDeletionStatus(tx,OWNER));
 assert.equal(state.completed,true);assert.equal(state.requiresIntervention,false);assert.equal(state.retryable,false);
 const [saved]=(await db.query('select * from account_deletion_requests where request_id=$1',[row.request_id])).rows;
 assert.equal(saved.incident,true);
});

test('unlocked auth check matches assertAccountActive results and takes no lifecycle lock', async (t) => {
  const { db, beginSql } = await fixture(t);
  await beginSql((tx) => assertAccountActiveUnlocked(tx, OTHER));
  await beginSql((tx) => requestDeletion(tx, OWNER));
  await assert.rejects(beginSql((tx) => assertAccountActiveUnlocked(tx, OWNER)), { code: 'account_not_active' });
  await db.query('delete from auth.users where id=$1', [OTHER]);
  await assert.rejects(beginSql((tx) => assertAccountActiveUnlocked(tx, OTHER)), { code: 'account_not_active' });
  const seen = [];
  const spy = { unsafe: async (sql, params = []) => { seen.push([sql, params]); return [{ present: true, deleting: false }]; } };
  await assertAccountActiveUnlocked(spy, OWNER);
  assert.equal(seen.length, 1);
  assert.equal(seen.some(([sql]) => /advisory/.test(sql)), false);
  assert.deepEqual(seen[0][1], [OWNER]);
});

const prod = 'https://otbqfijerkieoxwpxjnm.supabase.co';
const stage = 'https://krydukthwdvccggbyjfw.supabase.co';
const domain = 'dev-v3trcqzgd3b2xceh.eu.auth0.com';
const issuer = 'https://' + domain + '/';
const subject = 'facebook|123456789';
const productionEnv = {
  SUPABASE_DB_URL:'postgresql://db.otbqfijerkieoxwpxjnm.supabase.co/postgres',
  SUPABASE_URL:prod, AUTH_FACEBOOK_AUTH0_ISSUER:issuer, AUTH_FACEBOOK_AUTH0_STAGE_RETIRED:domain,
};

test('Auth0 deletion binds exactly one SQL + Admin identity, excluding legacy, unrelated and Stage identities', async t => {
  const {db,beginSql} = await fixture(t);
  await db.exec('create table auth.identities(user_id uuid references auth.users(id) on delete cascade,provider text,provider_id text,identity_data jsonb)');
  const identity = {user_id:OWNER,provider:'custom:auth0-facebook',id:subject};
  const resolve = (identities, project=prod) => beginSql(tx => deletionSubject(tx,project,OWNER,{
    id:OWNER,identities,user_metadata:{sub:subject,iss:issuer}
  }));
  const insert = (data, id=subject, user=OWNER, provider=identity.provider) =>
    db.query('insert into auth.identities values ($1,$2,$3,$4)',[user,provider,id,data]);
  await insert({iss:issuer,sub:'facebook|99'},'facebook|99',OTHER);
  await insert({},'123456789',OWNER,'facebook');
  assert.equal(await resolve([{...identity,provider:'facebook'}]),null);
  assert.equal(await resolve(undefined),null);
  await assert.rejects(resolve([identity]));
  const valid = {iss:issuer,sub:subject};
  await insert(valid);
  assert.equal(await resolve([identity]),subject);
  assert.equal(await resolve([identity],stage),null);
  for (const identities of [[],undefined,[identity,identity],[{...identity,user_id:OTHER}],[{...identity,id:'facebook|99'}]]) {
    await assert.rejects(resolve(identities));
  }
  for (const data of [{}, {...valid,iss:'https://other.invalid/'}, {...valid,sub:'facebook|99'}]) {
    await db.query('update auth.identities set identity_data=$1 where provider_id=$2',[data,subject]);
    await assert.rejects(resolve([identity]));
  }
  await db.query('update auth.identities set identity_data=$1 where provider_id=$2',[valid,subject]);
  await insert(valid);
  await assert.rejects(resolve([identity]));
});

test('Auth0 credentials stay on the pinned production tenant and deletion requires a current lease and HTTP 204', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'auth0-worker-'));
  t.after(() => rm(dir, {recursive:true, force:true}));
  const credential = join(dir, 'arcade-auth0-deletion');
  const clientEnv = {...productionEnv, CREDENTIALS_DIRECTORY:dir};
  const pair = 'a'.repeat(32) + '\n' + 'b'.repeat(64) + '\n';
  let calls = [];
  const request = async (env, overrides={}) => removeAuth0Profile({env,subject,reauthorize:async()=>{},
    fetchImpl:async(url, options)=>{
      calls.push(url);
      assert.equal(options.redirect,'error');
      if(options.method==='POST')return Response.json({token_type:'Bearer',access_token:'fixture-token',scope:'delete:users'});
      return new Response(null,{status:204});
    },...overrides});
  await assert.rejects(request(clientEnv), /auth0_deletion_unconfigured/);
  for (const bad of [pair + 'extra', pair.slice(1), pair.slice(0,40), pair + '\n', 'x'.repeat(500)]) {
    await writeFile(credential,bad,{mode:0o400});
    await assert.rejects(request(clientEnv), /auth0_deletion_unconfigured/);
    await rm(credential);
  }
  await writeFile(credential + '.other',pair,{mode:0o400});
  await symlink(credential + '.other',credential);
  await assert.rejects(request(clientEnv), /auth0_deletion_unconfigured/);
  await rm(credential);
  await writeFile(credential,pair,{mode:0o400});
  await chmod(credential,0o444);
  await assert.rejects(request(clientEnv), /auth0_deletion_unconfigured/);
  await chmod(credential,0o400);
  assert.equal(deletionProject({SUPABASE_URL_V2:stage}),stage);
  assert.equal(deletionProject({SUPABASE_URL:prod+'/',SUPABASE_URL_V2:prod}),prod);
  for (const bad of [{SUPABASE_URL:stage},{SUPABASE_URL:prod+'.invalid'},{SUPABASE_URL_V2:stage},
    {SUPABASE_DB_URL:''},{SUPABASE_DB_URL:'postgresql://db.krydukthwdvccggbyjfw.supabase.co/postgres'},
    {SUPABASE_DB_URL:'postgresql://role.krydukthwdvccggbyjfw@aws-0-eu-west-3.pooler.supabase.com/postgres'},
    {SUPABASE_DB_URL:'postgresql://role.otbqfijerkieoxwpxjnm@aws-0-eu-west-3.pooler.supabase.com.invalid/postgres'},
    {AUTH_FACEBOOK_AUTH0_ISSUER:issuer+'wrong/'},{AUTH_FACEBOOK_AUTH0_STAGE_RETIRED:''},
    {CREDENTIALS_DIRECTORY:''},{CREDENTIALS_DIRECTORY:'relative'},
    {AUTH0_DELETION_CLIENT_SECRET:'b'.repeat(64)},{AUTH0_DELETION_CLIENT_ID:'a'.repeat(32)}]) {
    await assert.rejects(request({...clientEnv,...bad}));
  }
  for(const id of ['', [subject], 'google|1','facebook|0','facebook|1/other','facebook|1?x=y']){
    await assert.rejects(request(clientEnv,{subject:id}));
  }
  assert.deepEqual(calls,[]);
  await assert.rejects(request(clientEnv,{reauthorize:async()=>{throw new Error('lease lost');}}),/lease lost/);
  assert.deepEqual(calls,[issuer+'oauth/token']);
  for (const invalid of [new Response(null,{status:401}),Response.json({}),
    Response.json({token_type:'Bearer',access_token:'fake',scope:'read:users delete:users'})]) {
    await assert.rejects(request(clientEnv,{fetchImpl:async()=>invalid}),/token_unavailable/);
  }
  for(const status of [200,302,401,403,404,429,503]){
    await assert.rejects(request(clientEnv,{fetchImpl:async(_url,options)=>options.method==='POST'
      ? Response.json({token_type:'Bearer',access_token:'fixture-token'})
      : new Response(null,{status})}),/deletion_unconfirmed/);
  }
});
