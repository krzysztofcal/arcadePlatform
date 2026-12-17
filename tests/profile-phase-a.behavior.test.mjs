import test from 'node:test';
import assert from 'node:assert/strict';
import { PGlite } from '@electric-sql/pglite';
import { readFile } from 'node:fs/promises';
import { PUBLIC_AVATAR_VARIANTS, projectPublicAvatar } from '../shared/profile-avatar-projection.mjs';
import { readTermsStatus, acceptTerms, requireCurrentTerms, cleanupExpiredGuestReceipts } from '../shared/profile-terms.mjs';
import { publicProfile, updateUserProfile } from '../netlify/functions/_shared/user-profile.mjs';
const id='00000000-0000-4000-8000-000000000003';
test('catalog adds ten variants without changing six legacy identifiers; phase A never projects an uploaded image or BIO',()=>{
 assert.equal(PUBLIC_AVATAR_VARIANTS.length,16);
 assert.deepEqual(PUBLIC_AVATAR_VARIANTS.slice(0,6),['comet-blue','falcon-orange','fox-blue','nova-purple','orbit-green','panda-pink']);
 assert.deepEqual(projectPublicAvatar({avatarKey:id+'.webp',avatarVariant:'fox-blue',storageBaseUrl:'https://test.supabase.co'}),{type:'default',variant:'fox-blue'});
 assert.equal('bio' in publicProfile({handle:'blue-fox-123456',displayName:'Blue Fox',bio:'old text',avatarVariant:'fox-blue'}),false);
});
test('manual profile identity writes fail before persistence',async()=>{
 for(const key of ['bio','displayName','handle']) await assert.rejects(updateUserProfile(id,{[key]:'manual'}, {executeSql:async()=>{throw Error('must not read/write');}}),{code:'profile_field_read_only'});
});
test('Terms require current version, preserve one server timestamp on retry and cannot be spoofed by an old receipt',async()=>{
 const db=new PGlite();
 try {
  await db.exec('create schema private; create schema auth; create role anon; create role authenticated; create role service_role; create table auth.users(id uuid primary key); create table public.user_profiles(user_id uuid primary key references auth.users,avatar_variant text); create table public.account_deletion_requests(old_user_id uuid);');
  await db.exec(await readFile(new URL('../supabase/migrations/20261026120000_profile_phase_a.sql',import.meta.url),'utf8'));
  await db.query('insert into auth.users values($1)',[id]);
  await db.exec("update private.profile_terms_policy set active=true where singleton=true");
  const tx={unsafe:async(q,p=[]) => (await db.query(q,p)).rows};
  await assert.rejects(requireCurrentTerms(tx,{kind:'account',id}),{code:'terms_required'});
  await assert.rejects(acceptTerms(tx,{kind:'account',id},{version:'old',requestId:'test-terms-request-1'}),{code:'terms_version_changed'});
  const a=await acceptTerms(tx,{kind:'account',id},{version:'2026-10-26-a1',requestId:'test-terms-request-1'});
  const b=await acceptTerms(tx,{kind:'account',id},{version:'2026-10-26-a1',requestId:'test-terms-request-2'});
  assert.equal(String(a.acceptedAt),String(b.acceptedAt));
  assert.equal((await readTermsStatus(tx,{kind:'account',id})).current,true);
  await db.exec("update private.profile_terms_policy set version='next-version'");
  await assert.rejects(acceptTerms(tx,{kind:'account',id},{version:'2026-10-26-a1',requestId:'test-terms-request-1'}),{code:'terms_version_changed'});
  await assert.rejects(requireCurrentTerms(tx,{kind:'account',id}),{code:'terms_required'});
  const guest={kind:'guest',id:'guest_00000000-0000-4000-8000-000000000004'};
  const guestAccepted=await acceptTerms(tx,guest,{version:'next-version',requestId:'guest-terms-request-1'});assert.equal(guestAccepted.current,true);
  await db.exec("update private.profile_terms_receipts set expires_at=now()-interval '1 second' where subject_kind='guest'");
  await assert.rejects(requireCurrentTerms(tx,guest),{code:'terms_required'});
  assert.equal((await acceptTerms(tx,guest,{version:'next-version',requestId:'guest-terms-request-2'})).current,true);
  await db.exec('update private.profile_terms_policy set active=false');
  await requireCurrentTerms(tx,{kind:'account',id});
  await assert.rejects(acceptTerms(tx,{kind:'account',id},{version:'next-version',requestId:'test-terms-request-3'}),{code:'terms_not_active'});
  // OFF is a policy value, not a schema bypass. New runtime still requires the policy table/row.
  assert.equal((await readTermsStatus(tx,{kind:'account',id})).required,false);
  await db.exec('alter table private.profile_terms_policy rename to hidden_profile_terms_policy');
  await assert.rejects(requireCurrentTerms(tx,{kind:'account',id}),error=>error.code==='42P01');
  await db.exec('alter table private.hidden_profile_terms_policy rename to profile_terms_policy;delete from private.profile_terms_policy');
  await assert.rejects(requireCurrentTerms(tx,{kind:'account',id}),{code:'terms_unavailable',status:503});

 }finally{await db.close();}
});
test('one-shot normalization touches only dirty profiles, preserves avatar revisions unless detaching a photo and is idempotent',async()=>{
 const url=process.env.PROFILE_NORMALIZATION_TEST_DB_URL;
 let db;
 if(url){
  const parsed=new URL(url);assert.ok(['127.0.0.1','localhost'].includes(parsed.hostname));assert.match(parsed.pathname,/_test$/);
  const {default:postgres}=await import('postgres');const sql=postgres(url,{max:1,prepare:false});
  db={exec:q=>sql.unsafe(q),query:async(q,p=[])=>( {rows:await sql.unsafe(q,p)} ),close:()=>sql.end()};
 }else db=new PGlite();
 try{
  await db.exec(`do $$begin if not exists(select 1 from pg_roles where rolname='anon') then create role anon; end if;if not exists(select 1 from pg_roles where rolname='authenticated') then create role authenticated; end if;if not exists(select 1 from pg_roles where rolname='service_role') then create role service_role; end if;end$$;
   create schema auth;create schema private;create schema storage;create table storage.objects(bucket_id text);create table auth.users(id uuid primary key,email text);create table public.account_deletion_requests(old_user_id uuid);
   create table private.account_avatar_objects(user_id uuid,output_path text,unique(user_id,output_path));`);
  await db.exec(await readFile(new URL('../supabase/migrations/20260710130000_user_profiles.sql',import.meta.url),'utf8'));
  await db.exec('alter table public.user_profiles add column leaderboard_visible boolean not null default true;create table public.phase_a_invariant(user_id uuid,ch integer,xp integer,escrow integer,ledger jsonb,game jsonb);');
  await db.exec(await readFile(new URL('../supabase/migrations/20261026120000_profile_phase_a.sql',import.meta.url),'utf8'));
  const guardMigration=await readFile(new URL('../supabase/migrations/20261018184941_account_self_deletion_v2.sql',import.meta.url),'utf8');
  const guard=guardMigration.match(/create function public\.account_guard_owned_write_v2\(\)[\s\S]*?end\$\$;/)[0];
  await db.exec(guard+"create trigger account_owned_write_v2 before insert or update on public.user_profiles for each row execute function public.account_guard_owned_write_v2('user_id');");
  const fixture=[
   ['blue-fox-482731','Blue Fox 482731','',null,null,'zen-lime'],
   ['blue-fox-482732','Manual Name','',null,null,'pixel-teal'],
   ['blue-fox-482733','Blue Fox 482733','legacy bio',null,null,'fox-blue'],
   ['blue-fox-482734','Blue Fox 482734','','old-avatar.webp',null,'ace-silver'],
   ['manual-handle','Manual Identity','legacy bio','combined.webp','2026-01-01T00:00:00Z','tiger-gold'],
   ['blue-fox-482736','Blue Fox 482736','',null,'2026-01-01T00:00:00Z','raven-violet'],
   ['unknown-identity','Unknown Identity','',null,null,'wave-cyan'],
   ['deletion-profile','Deletion Name','keep bio','keep.webp','2026-01-01T00:00:00Z','ember-coral']
  ];
  const ids=fixture.map((_,i)=>'00000000-0000-4000-8000-'+String(i+101).padStart(12,'0'));
  for(let i=0;i<fixture.length;i++){
   await db.query('insert into auth.users values($1,$2)',[ids[i],'synthetic-'+i+'@example.test']);
   await db.query('insert into public.user_profiles(user_id,handle,display_name,bio,avatar_key,handle_customized_at,avatar_variant,avatar_revision,leaderboard_visible) values($1,$2,$3,$4,$5,$6,$7,$8,false)',[ids[i],...fixture[i].slice(0,5),fixture[i][5],i+5]);
   await db.query(`insert into public.phase_a_invariant values($1,464,200,300,'{"entries":[-300,300]}','{"handId":"same-hand"}')`,[ids[i]]);
  }
  await db.query('update public.user_profiles set google_photo_suppressed=true where user_id=$1',[ids[0]]);
  await db.query('insert into public.account_deletion_requests values($1)',[ids[7]]);
  const rows=async()=>JSON.parse(JSON.stringify((await db.query('select * from public.user_profiles order by user_id')).rows));
  const preserved=async()=>JSON.parse(JSON.stringify({auth:(await db.query('select * from auth.users order by id')).rows,game:(await db.query('select * from public.phase_a_invariant order by user_id')).rows,deletion:(await db.query('select * from public.account_deletion_requests')).rows}));
  const before=await rows(),invariants=await preserved();
  const cleanup=await readFile(new URL('../specs/1114-arcade-profiles-avatars/operations/normalize-profiles.sql',import.meta.url),'utf8');
  const inventorySql=(await readFile(new URL('../specs/1114-arcade-profiles-avatars/operations/inventory.sql',import.meta.url),'utf8')).replace('BEGIN TRANSACTION READ ONLY;','').replace('COMMIT;','');
  const inventory=(await db.query(inventorySql)).rows[0].inventory;
  for(const [key,value] of Object.entries({profiles:8,eligible:6,excludedDeletion:1,customizedHandle:2,unknownHandle:1,displayName:4,bio:2,detachPhoto:2,revisionIncrement:2,setSuppression:2,missingPhotoTracker:2,handleMarkerWrites:0}))assert.equal(inventory[key],value,key);
  await assert.rejects(db.exec(cleanup.replace(' update private.profile_terms_policy set identity_normalized_at='," raise exception 'synthetic late failure'; update private.profile_terms_policy set identity_normalized_at=")),/synthetic late failure/);
  await db.exec('rollback');assert.deepEqual(await rows(),before);assert.deepEqual(await preserved(),invariants);assert.equal(Number((await db.query('select count(*) n from private.account_avatar_objects')).rows[0].n),0);
  await db.exec(cleanup);const after=await rows();
  assert.deepEqual(after[0],before[0],'already correct new-catalog profile must be byte-for-byte unchanged');
  assert.deepEqual(after[7],before[7],'deletion profile is excluded');
  for(let i=0;i<after.length;i++){
   for(const field of ['user_id','avatar_variant','leaderboard_visible','handle_customized_at','created_at'])assert.deepEqual(after[i][field],before[i][field],field);
   const detach=[3,4].includes(i);assert.equal(after[i].avatar_revision,before[i].avatar_revision+(detach?1:0));
   assert.equal(after[i].google_photo_suppressed,before[i].google_photo_suppressed||detach);
  }
  for(const i of [0,1,2,3])assert.equal(after[i].handle,before[i].handle);
  for(const i of [4,5,6])assert.notEqual(after[i].handle,before[i].handle,'customized/unknown handle gets a generated identity');
  for(let i=1;i<7;i++){assert.equal(after[i].display_name,after[i].handle.split('-').map(v=>v[0].toUpperCase()+v.slice(1)).join(' '));assert.equal(after[i].bio,'');assert.equal(after[i].avatar_key,null);}
  assert.deepEqual((await db.query('select output_path from private.account_avatar_objects order by output_path')).rows.map(r=>r.output_path),['combined.webp','old-avatar.webp']);
  assert.deepEqual(await preserved(),invariants,'Auth/email/CH/XP/escrow/ledger/game/deletion unchanged');
  assert.equal((await db.query(inventorySql)).rows[0].inventory.eligible,0);
  const policy=(await db.query('select * from private.profile_terms_policy')).rows;
  await db.exec(cleanup);assert.deepEqual(await rows(),after);assert.deepEqual(Array.from((await db.query('select * from private.profile_terms_policy')).rows),policy);
  assert.deepEqual(await preserved(),invariants);
 }finally{await db.close();}
});
test('chooser uses a revision guard, idempotent retry, persistent variant and suppression without changing identity or balances',async()=>{
 const db=new PGlite();try{
  await db.exec('create role anon;create role authenticated;create role service_role;create schema auth;create schema private;create table auth.users(id uuid primary key);create function auth.uid() returns uuid language sql as $$select null::uuid$$;create table public.account_deletion_requests(old_user_id uuid);create table private.account_avatar_objects(user_id uuid,output_path text,unique(user_id,output_path));');
  await db.exec(await readFile(new URL('../supabase/migrations/20260710130000_user_profiles.sql',import.meta.url),'utf8'));
  await db.exec('alter table public.user_profiles add column leaderboard_visible boolean default true;');
  await db.exec(await readFile(new URL('../supabase/migrations/20261026120000_profile_phase_a.sql',import.meta.url),'utf8'));
  await db.exec(await readFile(new URL('../specs/1114-arcade-profiles-avatars/operations/enable-catalog.sql',import.meta.url),'utf8'));
  // #1312: the profile revision (its trigger also watches the later public-profile block column).
  await db.exec('alter table public.user_profiles add column if not exists public_profile_blocked boolean not null default false;');
  await db.exec(await readFile(new URL('../supabase/migrations/20261216230000_profile_revision.sql',import.meta.url),'utf8'));
  await db.query('insert into auth.users values($1)',[id]);
  const deps={env:{ACCOUNT_DELETION_ENABLED:'1'},executeSql:async(q,p=[])=>(await db.query(q,p)).rows,beginSql:fn=>db.transaction(tx=>fn({unsafe:async(q,p=[])=>(await tx.query(q,p)).rows}))};
  const {ensureUserProfile}=await import('../netlify/functions/_shared/user-profile.mjs');
  const original=await ensureUserProfile(id,deps);
  const oldKey='10000000-0000-4000-8000-000000000001.webp';
  await db.query('update public.user_profiles set avatar_key=$1 where user_id=$2',[oldKey,id]);
  await db.exec('update private.profile_terms_policy set active=true');
  await assert.rejects(updateUserProfile(id,{avatarVariant:'zen-lime',expectedRevision:1},deps),{code:'terms_required'});
  await deps.beginSql(tx=>acceptTerms(tx,{kind:'account',id},{version:'2026-10-26-a1',requestId:'accept-before-chooser'}));
  const selected=await updateUserProfile(id,{avatarVariant:'zen-lime',expectedRevision:1},deps);
  assert.equal(selected.avatarVariant,'zen-lime');assert.equal(selected.avatarRevision,2);assert.ok(selected.profileRevision>original.profileRevision,'#1312 revision moves forward');assert.equal(selected.googlePhotoSuppressed,true);assert.equal(selected.avatarKey,null);
  assert.equal((await db.query('select output_path from private.account_avatar_objects where user_id=$1',[id])).rows[0].output_path,oldKey);
  assert.equal(selected.handle,original.handle);assert.equal(selected.displayName,original.displayName);
  assert.equal((await updateUserProfile(id,{avatarVariant:'zen-lime',expectedRevision:1},deps)).avatarRevision,2);
  await assert.rejects(updateUserProfile(id,{avatarVariant:'pixel-teal',expectedRevision:1},deps),{code:'stale_avatar_revision'});
  assert.equal((await ensureUserProfile(id,deps)).avatarVariant,'zen-lime');
  await db.query('insert into public.account_deletion_requests values($1)',[id]);
  await assert.rejects(updateUserProfile(id,{avatarVariant:'pixel-teal',expectedRevision:2},deps),{code:'account_not_active'});
 }finally{await db.close();}
});
test('Terms endpoint trusts the verified identity only, rejects client-supplied subjects and leaves public documents independent',async()=>{
 const {createOnboardingHandler}=await import('../netlify/functions/profile-onboarding.mjs');
 let sqlCalls=0;
 const deps={verifyGuest:()=>({ok:false}),verifySupabaseJwt:async()=>({valid:true,userId:id}),beginSql:async fn=>{sqlCalls++;return fn({unsafe:async(q,p)=>{
  if(q.includes('profile_terms_policy'))return [{version:'2026-10-26-a1',active:true,variants_enabled:false}];
  if(q.includes('profile_terms_receipts')){assert.equal(p[0],'account');assert.equal(p[1],id);return [];}
  throw Error('unexpected_query');
 }});}};
 const handler=createOnboardingHandler(deps);
 const event={httpMethod:'GET',headers:{origin:'https://arcade.test',authorization:'Bearer test'}};
 const status=await handler(event);assert.equal(status.statusCode,200);assert.equal(JSON.parse(status.body).avatarVariants.length,6);
 assert.equal(JSON.parse(status.body).privacyUrl,'/legal/privacy.2026-10-26-a1.en.html');
 const deny=await handler({...event,httpMethod:'POST',body:JSON.stringify({action:'acceptTerms',version:'2026-10-26-a1',requestId:'terms-12345',userId:'other'})});assert.equal(deny.statusCode,400);assert.equal(sqlCalls,1);
 const unauthorized=createOnboardingHandler({...deps,verifySupabaseJwt:async()=>({valid:false})});
 assert.equal((await unauthorized(event)).statusCode,401);assert.equal(sqlCalls,1);
 assert.equal((await handler({...event,headers:{origin:'https://evil.invalid'}})).statusCode,403);assert.equal(sqlCalls,1);
});
test('WS reaction reuses its lifecycle transaction rather than requesting a second pool connection',async()=>{
 const source=await readFile(new URL('../ws-server/server.mjs',import.meta.url),'utf8');
 const body=source.slice(source.indexOf('    if (frame.type === "reaction_send")'),source.indexOf('    if (frame.type === "lobby_subscribe")'));
 const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
 let active=0,begins=0,checked=0;const results=[],tx={name:'existing-lifecycle-tx'};
 const begin=async fn=>{assert.equal(active,0,'must not acquire nested pool connection');begins++;active++;try{return await fn(tx);}finally{active--;}};
 const globals={frame:{type:'reaction_send',requestId:'reaction-terms-1',payload:{tableId:'table-test',reactionKey:'invalid'}},ws:{},connState:{session:{identityMode:'registered',userId:id}},resolveRoomId:()=>({ok:true,roomId:'table-test'}),tableManager:{connectionTableAssociation:()=>({joinedTableId:'table-test'}),tableSnapshot:()=>({youSeat:1}),isBotUser:()=>false,isTableClosed:()=>false},sendCommandResult:(_ws,_state,r)=>results.push(r),accountDeletionEnabled:()=>true,loadBeginSqlWs:async()=>begin,assertAccountActive:async value=>assert.equal(value,tx),beginTermsSql:begin,requireCurrentTerms:async value=>{assert.equal(value,tx);checked++;},evaluateHumanReactionCommand:()=>({ok:false,reason:'invalid_reaction'})};
 await new AsyncFunction(...Object.keys(globals),body)(...Object.values(globals));
 assert.equal(begins,1);assert.equal(checked,1);assert.equal(results[0].reason,'invalid_reaction');
 globals.requireCurrentTerms=async()=>{throw Object.assign(Error('terms_required'),{code:'terms_required'});};
 globals.evaluateHumanReactionCommand=()=>assert.fail('pending Terms must not publish/evaluate a new reaction');
 await new AsyncFunction(...Object.keys(globals),body)(...Object.values(globals));
 assert.equal(results[1].reason,'terms_required');assert.equal(begins,2);
});
async function termsClientFixture({autoInit=true,required=true,storage=null}={}){
 const vm=await import('node:vm');
 let user=id,serverVersion='2026-10-26-a1',tokenHook=null,rejectOldVersion=false,variantsEnabled=false,getHook=null,failGet=false,deniedGet=0,failPost=false,postHook=null,postWelcome={outcome:'not_eligible'},getWelcome=null,getCurrentOverride=null,welcomeAutoHook=null,welcomeAutoResult={outcome:'granted',code:'welcome-2026',amount:500,balance:500},failWelcomeAuto=false;const posts=[],welcomePosts=[],events={},nodes=[],emitted=[],emittedEvents=[];
 const storageMap=new Map(storage||[]);
 const node=()=>({textContent:'',hidden:false,disabled:false,open:false,attrs:{},fields:{},setAttribute(k,v){this.attrs[k]=String(v);},getAttribute(k){return Object.hasOwn(this.attrs,k)?this.attrs[k]:null;},addEventListener(type,fn){this[type]=fn;},querySelector(key){return this.fields[key]||(this.fields[key]=node());},showModal(){this.open=true;},close(){this.open=false;}});
 const doc={readyState:'loading',documentElement:{lang:'en'},head:{appendChild(){}},body:{appendChild(n){nodes.push(n);}},createElement:node,querySelector:()=>({sheet:{}}),addEventListener(type,fn){events[type]=fn;},dispatchEvent(event){emitted.push(event.type);emittedEvents.push(event);}};
 let authChanged;
 const token=value=>'eyJhbGciOiJub25lIn0.'+Buffer.from(JSON.stringify({sub:value})).toString('base64url')+'.fixture';
 const window={SupabaseAuth:{getCurrentUser:async()=>({id:user}),onAuthChange:fn=>{authChanged=fn;}},SupabaseAuthBridge:{getAccessToken:async()=>{if(tokenHook){const hook=tokenHook;tokenHook=null;return hook();}return token(user);}},crypto:globalThis.crypto};
 const fetch=async(url,options)=>{
  if(String(url).includes('welcome-auto')){
   welcomePosts.push({body:JSON.parse(options.body),token:options.headers.Authorization});
   if(welcomeAutoHook){const hook=welcomeAutoHook;welcomeAutoHook=null;await hook();}
   if(failWelcomeAuto){failWelcomeAuto=false;throw Error('welcome_auto_lost');}
   return {ok:true,json:async()=>welcomeAutoResult};
  }
  if(options.method==='POST'){
   posts.push({body:JSON.parse(options.body),token:options.headers.Authorization});
   if(postHook){const hook=postHook;postHook=null;await hook();}
   if(failPost){failPost=false;throw Error('network_lost');}
   if(rejectOldVersion){rejectOldVersion=false;serverVersion='next-version';return {ok:false,json:async()=>({error:'terms_version_changed'})};}
  }
  const current=options.method==='POST'?true:(getCurrentOverride!==null?getCurrentOverride:false);
  const result={required:required,version:serverVersion,current:current,variantsEnabled:variantsEnabled,avatarVariants:PUBLIC_AVATAR_VARIANTS.slice(0,variantsEnabled?16:6),...(options.method==='POST'?{welcome:postWelcome}:(current&&getWelcome?{welcome:getWelcome}:{}))};
  if(options.method==='GET'&&getHook){const hook=getHook;getHook=null;await hook();}
  if(options.method==='GET'&&deniedGet){const status=deniedGet;deniedGet=0;return {ok:false,status,json:async()=>({error:'unauthorized'})};}
  if(options.method==='GET'&&failGet){failGet=false;throw Error('offline');}
  return {ok:true,json:async()=>result};
 };
 const sessionStorage={getItem:k=>storageMap.has(String(k))?storageMap.get(String(k)):null,setItem:(k,v)=>storageMap.set(String(k),String(v)),removeItem:k=>storageMap.delete(String(k))};
 vm.runInNewContext(await readFile(new URL('../js/profile-onboarding.js',import.meta.url),'utf8'),{window,document:doc,fetch,location:{pathname:'/account.html',search:''},URLSearchParams,sessionStorage,crypto:globalThis.crypto,atob:globalThis.atob,CustomEvent:class{constructor(type,opts){this.type=type;this.detail=opts&&opts.detail;}},setTimeout,clearTimeout});
 const flush=async()=>{await new Promise(r=>setTimeout(r,0));await new Promise(r=>setTimeout(r,0));};
 if(autoInit){events.DOMContentLoaded();await flush();}
 return {window,posts,welcomePosts,emitted,emittedEvents,storageMap,start:()=>events.DOMContentLoaded(),setVariants:value=>{variantsEnabled=value;},holdGet:fn=>{getHook=fn;},holdPost:fn=>{postHook=fn;},holdWelcomeAuto:fn=>{welcomeAutoHook=fn;},failNextPost:()=>{failPost=true;},failNextWelcomeAuto:()=>{failWelcomeAuto=true;},setPostWelcome:value=>{postWelcome=value;},setGetWelcome:value=>{getWelcome=value;},setWelcomeAutoResult:value=>{welcomeAutoResult=value;},setGetCurrent:value=>{getCurrentOverride=value;},denyNextGet:value=>{deniedGet=value;},failNextGet:()=>{failGet=true;},dialog:()=>nodes.find(n=>n.open),allNodes:()=>nodes,flush,token,emitSameUser:()=>authChanged('TOKEN_REFRESHED',{id:user}),setUser:value=>{user=value;authChanged('SIGNED_IN',value?{id:value}:null);},holdToken:fn=>{tokenHook=fn;},rejectNextVersion:()=>{rejectOldVersion=true;}};
}
test('Terms acceptance never posts under a replacement identity while credentials are pending',async()=>{
 const h=await termsClientFixture();const dialog=h.dialog();assert.ok(dialog);
 let release;h.holdToken(()=>new Promise(resolve=>{release=resolve;}));
 const accepting=dialog.querySelector('[data-terms-accept]').onclick();await h.flush();
 const other='00000000-0000-4000-8000-000000000004';h.setUser(other);release(h.token(other));await accepting;await h.flush();
 assert.equal(h.posts.length,0,'a stale confirmation must not record replacement-user consent');
});
test('a changed Terms version is displayed with its document before another explicit acceptance',async()=>{
 const h=await termsClientFixture();h.rejectNextVersion();
 assert.equal(h.dialog().querySelector('[data-privacy-link]').href,'/legal/privacy.en.html');
 await h.dialog().querySelector('[data-terms-accept]').onclick();await h.flush();
 const next=h.dialog();assert.ok(next);assert.match(next.querySelector('[data-terms-copy]').textContent,/next-version/);assert.match(next.querySelector('[data-terms-link]').href,/terms\.next-version\.en\.html/);
 await next.querySelector('[data-terms-accept]').onclick();assert.equal(h.posts.length,2);assert.equal(h.posts[0].body.version,'2026-10-26-a1');assert.equal(h.posts[1].body.version,'next-version');
});
test('human table creation acquires lifecycle before the Terms policy lock',async()=>{
 const {loadPokerHandler}=await import('./helpers/poker-test-helpers.mjs');const order=[];
 const handler=loadPokerHandler('netlify/functions/poker-create-table.mjs',{
  baseHeaders:()=>({}),corsHeaders:()=>({}),extractBearerToken:()=>'',verifySupabaseJwt:async()=>({valid:true,userId:id}),klog:()=>{},beginSql:async fn=>fn({}),accountDeletionEnabled:()=>true,
  assertAccountActive:async()=>{order.push('lifecycle');},requireCurrentTerms:async()=>{order.push('policy');},readPokerTierPolicySnapshot:async()=>({}),resolvePokerEnabledBuyIns:()=>[100],createPokerTableWithState:async()=>{order.push('create');return {tableId:'fixture-table'};},notifyWsLobbyMaterialize:async()=>({ok:true}),checkWsBuyInCapability:async()=>({ok:true})
 });
 const before=process.env.CHIPS_ENABLED;process.env.CHIPS_ENABLED='1';try{
  const result=await handler({httpMethod:'POST',headers:{origin:'https://arcade.test'},body:JSON.stringify({maxPlayers:6,buyIn:100})});assert.equal(result.statusCode,200);assert.deepEqual(order.slice(0,2),['lifecycle','policy']);
 }finally{if(before===undefined)delete process.env.CHIPS_ENABLED;else process.env.CHIPS_ENABLED=before;}
});

test('avatar permissions fail closed before policy arrives and expose only the backend OFF/ON list',async()=>{
 const h=await termsClientFixture({autoInit:false,required:false});
 const choices=()=>Array.from(h.window.ArcadeTerms.getAvatarVariants(id));
 assert.deepEqual(choices(),[]);
 let release;h.holdGet(()=>new Promise(resolve=>{release=resolve;}));h.start();await h.flush();
 assert.deepEqual(choices(),[],'pending policy must expose no active choices');
 release();await h.flush();assert.deepEqual(choices(),PUBLIC_AVATAR_VARIANTS.slice(0,6));
 h.setVariants(true);await h.window.ArcadeTerms.refresh(false);
 assert.deepEqual(choices(),PUBLIC_AVATAR_VARIANTS);
 const copy=h.window.ArcadeTerms.getAvatarVariants(id);copy.length=0;
 assert.equal(choices().length,16,'callers cannot mutate the shared status');
 h.failNextGet();await h.window.ArcadeTerms.refresh(false);
 assert.deepEqual(choices(),[],'failed revalidation must not retain ON permissions');
 assert.ok(h.emitted.filter(type=>type==='profile:terms-status').length>=4);
});
test('avatar permissions belong to the current identity and ignore a late response after switching accounts',async()=>{
 const h=await termsClientFixture({required:false});h.setVariants(true);
 let release;h.holdGet(()=>new Promise(resolve=>{release=resolve;}));
 const stale=h.window.ArcadeTerms.refresh(false);await h.flush();
 const other='00000000-0000-4000-8000-000000000004';h.setVariants(false);h.setUser(other);
 assert.deepEqual(Array.from(h.window.ArcadeTerms.getAvatarVariants(other)),[]);
 await h.flush();assert.deepEqual(Array.from(h.window.ArcadeTerms.getAvatarVariants(other)),PUBLIC_AVATAR_VARIANTS.slice(0,6));
 release();await stale;await h.flush();
 assert.deepEqual(Array.from(h.window.ArcadeTerms.getAvatarVariants(id)),[]);
 assert.deepEqual(Array.from(h.window.ArcadeTerms.getAvatarVariants(other)),PUBLIC_AVATAR_VARIANTS.slice(0,6));
});

// Same bounded query is exercised on real disposable PostgreSQL when configured.
test('expired guest receipt retention is bounded, repeatable and independent of Terms/deletion flags',async()=>{
 const url=process.env.PROFILE_GUEST_RETENTION_TEST_DB_URL;
 let db,sql;
 if(url){
  const target=new URL(url);assert.equal(target.hostname,'127.0.0.1');assert.match(target.pathname,/_test$/);
  const {default:postgres}=await import('postgres');sql=postgres(url,{max:1,prepare:false});
  assert.match((await sql`show server_version`)[0].server_version,/^17\./);
  assert.notEqual((await sql`select system_identifier::text id from pg_control_system()`)[0].id,'7656985631720456337');
  assert.equal((await sql`select count(*)::int n from pg_tables where schemaname='private'`)[0].n,0);
  db={exec:q=>sql.unsafe(q),query:async(q,p=[])=>({rows:await sql.unsafe(q,p)}),close:()=>sql.end()};
 }else db=new PGlite();
 try{
  await db.exec(`create schema private;
   create table private.profile_terms_policy(active boolean,variants_enabled boolean);
   insert into private.profile_terms_policy values(false,true);
   create table private.profile_terms_receipts(subject_kind text,subject_id text,terms_version text,expires_at timestamptz,primary key(subject_kind,subject_id,terms_version));
   create table public.protected_retention_fixture(kind text primary key,value text);
   insert into public.protected_retention_fixture values('Auth','same'),('profile','same'),('CH','same'),('XP','same'),('Poker','same'),('Storage','same');
   insert into private.profile_terms_receipts select 'guest','expired_'||n,'a1',now()-interval '1 hour' from generate_series(1,102) n;
   insert into private.profile_terms_receipts values('account','owner','a1',null),('guest','live','a1',now()+interval '1 hour'),('guest','no_expiry','a1',null);`);
  if(sql)await db.exec(`do $$begin if not exists(select 1 from pg_roles where rolname='profile_retention_fixture') then create role profile_retention_fixture;end if;end$$;
   grant usage on schema private,public to profile_retention_fixture;
   grant select on all tables in schema private,public to profile_retention_fixture;
   grant insert,delete on private.profile_terms_receipts to profile_retention_fixture;
   set role profile_retention_fixture;`);
  const tx={unsafe:async(q,p=[]) => (await db.query(q,p)).rows};
  const before=await db.query('select * from public.protected_retention_fixture order by kind');
  let blocker;
  if(sql){
   const {default:postgres}=await import('postgres');blocker=postgres(url,{max:1,prepare:false});
   await blocker.unsafe('begin');
   await blocker.unsafe("select pg_advisory_xact_lock(hashtextextended('profile-terms:guest-retention',0))");
   assert.equal(await cleanupExpiredGuestReceipts(tx),0,'another sweep owns retention; do not wait or mutate');
   await blocker.unsafe('rollback');await blocker.unsafe('begin');await blocker.unsafe("select pg_advisory_xact_lock(hashtextextended('profile-terms:guest:expired_1',0))");await blocker.unsafe("select * from private.profile_terms_receipts where subject_id='expired_1' for update");
  }
  try{
   assert.equal(await cleanupExpiredGuestReceipts(tx),sql?99:100);
   assert.equal(await cleanupExpiredGuestReceipts(tx),2);
   assert.equal(await cleanupExpiredGuestReceipts(tx),0);
   if(blocker){
    // Concurrent acceptance/renewal owns this row: sweep skips it, then keeps it live.
    await blocker.unsafe("update private.profile_terms_receipts set expires_at=now()+interval '1 hour' where subject_id='expired_1'");
    await blocker.unsafe('commit');assert.equal(await cleanupExpiredGuestReceipts(tx),0);
   }
  }finally{if(blocker)await blocker.end();}
  const kept=(await db.query('select subject_id from private.profile_terms_receipts order by subject_id')).rows.map(r=>r.subject_id);
  assert.deepEqual(kept,sql?['expired_1','live','no_expiry','owner']:['live','no_expiry','owner']);
  assert.deepEqual(await db.query('select * from public.protected_retention_fixture order by kind'),before);
  assert.deepEqual(Array.from((await db.query('select * from private.profile_terms_policy')).rows),[{active:false,variants_enabled:true}]);
 }finally{await db.close();}
});

test('WS guest retention uses the existing cadence, serializes ticks and recovers after failure',async()=>{
 const {runInNewContext}=await import('node:vm');
 const source=await readFile(new URL('../ws-server/server.mjs',import.meta.url),'utf8');
 const start=source.indexOf('let guestReceiptCleanupRunning=false;'),end=source.indexOf('const pokerAccessRefreshTimer =',start);
 let release,calls=0,fail=false;const statements=[];
 const context={loadBeginSqlWs:async()=>async fn=>{calls++;if(fail)throw Error('unavailable');return fn({unsafe:async q=>{statements.push(q);}});},cleanupExpiredGuestReceipts:async()=>new Promise(resolve=>{release=resolve;})};
 runInNewContext(source.slice(start,end)+';this.tick=runGuestReceiptCleanupTick;',context);
 const first=context.tick();await new Promise(resolve=>setImmediate(resolve));await context.tick();assert.equal(calls,1);
 assert.deepEqual(statements,["set local lock_timeout='250ms';","set local statement_timeout='2s';"]);
 release(0);await first;fail=true;await assert.rejects(context.tick(),/unavailable/);
 fail=false;const recovered=context.tick();await new Promise(resolve=>setImmediate(resolve));assert.equal(calls,3);release(0);await recovered;
 const timer=source.slice(end,source.indexOf('pokerAccessRefreshTimer.unref();',end));
 assert.match(timer,/void runGuestReceiptCleanupTick\(\)\.catch/);assert.doesNotMatch(timer,/if\s*\(/);
});


test('same-owner Terms revalidation retains display variants but blocks writes until verified',async()=>{
 const h=await termsClientFixture({required:false});h.setVariants(true);await h.window.ArcadeTerms.refresh(false);let release;
 h.holdGet(()=>new Promise(resolve=>{release=resolve;}));const pending=h.window.ArcadeTerms.refresh(false);await h.flush();
 assert.deepEqual(Array.from(h.window.ArcadeTerms.getAvatarVariants(id,true)),PUBLIC_AVATAR_VARIANTS);assert.deepEqual(Array.from(h.window.ArcadeTerms.getAvatarVariants(id)),[]);assert.equal(h.window.ArcadeTerms.isReady(id),false);
 release();await pending;assert.equal(h.window.ArcadeTerms.isReady(id),true);
 h.failNextGet();await h.window.ArcadeTerms.refresh(false);assert.equal(h.window.ArcadeTerms.isReady(id),false);assert.equal(h.window.ArcadeTerms.getAvatarVariants(id,true).length,16);assert.equal(h.window.ArcadeTerms.getAvatarVariants(id).length,0);
 h.setVariants(false);await h.window.ArcadeTerms.refresh(false);assert.equal(h.window.ArcadeTerms.getAvatarVariants(id,true).length,6);
 h.holdGet(()=>new Promise(resolve=>{release=resolve;}));h.emitSameUser();await h.flush();assert.equal(h.window.ArcadeTerms.getAvatarVariants(id,true).length,6);assert.equal(h.window.ArcadeTerms.isReady(id),false);release();await h.flush();
 h.setUser(null);assert.equal(h.window.ArcadeTerms.getAvatarVariants(id,true).length,0);await h.flush();
});


test('confirmed Terms access denial clears the retained gallery presentation',async()=>{
 const h=await termsClientFixture({required:false});h.setVariants(true);await h.window.ArcadeTerms.refresh(false);assert.equal(h.window.ArcadeTerms.getAvatarVariants(id,true).length,16);
 h.denyNextGet(403);await h.window.ArcadeTerms.refresh(false);assert.equal(h.window.ArcadeTerms.getAvatarVariants(id,true).length,0);assert.equal(h.window.ArcadeTerms.isReady(id),false);
});

test('automatic Welcome Bonus onboarding grants once on eligible first Terms receipt via welcome-auto and rejects all ineligible/duplicate cases',async()=>{
 const {randomUUID}=await import('node:crypto');
 const {createOnboardingHandler}=await import('../netlify/functions/profile-onboarding.mjs');
 const {createWelcomeAutoHandler}=await import('../netlify/functions/welcome-auto.mjs');
 const {claimBonusCampaign}=await import('../netlify/functions/_shared/bonus-campaigns.mjs');
 const db=new PGlite();
 try{
  await db.exec(`create role anon;create role authenticated;create role service_role;create schema auth;create schema private;
   create table auth.users(id uuid primary key,created_at timestamptz not null default now(),is_anonymous boolean not null default false);
   create table public.user_profiles(user_id uuid primary key references auth.users,avatar_variant text);
   create table public.account_deletion_requests(old_user_id uuid);
   create table public.chips_accounts(id uuid primary key default gen_random_uuid(),user_id uuid,system_key text unique,account_type text not null,status text not null default 'active',balance bigint not null default 0,next_entry_seq bigint not null default 1);
   create table public.chips_transactions(id uuid primary key default gen_random_uuid(),user_id uuid,tx_type text not null,idempotency_key text unique not null,metadata jsonb not null default '{}'::jsonb,created_at timestamptz not null default now());
   create table public.chips_entries(id bigserial primary key,transaction_id uuid not null references public.chips_transactions(id),account_id uuid,amount bigint not null);
   create table public.bonus_campaigns(id uuid primary key default gen_random_uuid(),code text unique not null,title text not null,description text,campaign_type text not null,amount bigint not null,status text not null,starts_at timestamptz not null,ends_at timestamptz,eligibility_type text not null,eligibility_config jsonb not null default '{}'::jsonb,claim_policy text not null default 'once',max_total_claims bigint);
   create table public.bonus_claims(id uuid primary key default gen_random_uuid(),campaign_id uuid not null,user_id uuid not null references auth.users(id) on delete cascade,transaction_id uuid not null,idempotency_key text not null,claim_period_key text not null default 'once',metadata jsonb not null default '{}'::jsonb,claimed_at timestamptz not null default now(),unique(campaign_id,user_id,claim_period_key));
   create table private.bonus_campaign_paid_totals(campaign_id uuid primary key,paid_count bigint not null default 0);
   create table public.bonus_campaign_eligible_users(campaign_id uuid,user_id uuid);
   insert into public.chips_accounts(system_key,account_type,status,balance) values('GENESIS','SYSTEM','active',0);`);
  await db.exec(await readFile(new URL('../supabase/migrations/20261026120000_profile_phase_a.sql',import.meta.url),'utf8'));
  await db.exec("update private.profile_terms_policy set active=true where singleton=true");
  await db.exec(`insert into public.bonus_campaigns(code,title,description,campaign_type,amount,status,starts_at,eligibility_type,eligibility_config,claim_policy)
   values('welcome-2026','500 CH Welcome Bonus','Starter chips','welcome',500,'active','2025-06-01T00:00:00Z','created_after','{"created_at_gte":"2025-06-01T00:00:00Z"}'::jsonb,'once');`);

  const executeSql=async(q,p=[])=>(await db.query(q,p)).rows;
  const beginSql=fn=>db.transaction(tx=>fn({unsafe:async(q,p=[])=>(await tx.query(q,p)).rows}));
  const postTransaction=async payload=>{
   const run=async tx=>{
    const [existing]=await tx.unsafe('select * from public.chips_transactions where idempotency_key=$1',[payload.idempotencyKey]);
    if(existing)return {transaction:existing,entries:[],account:{balance:500}};
    assert.equal(payload.entries.reduce((sum,e)=>sum+e.amount,0),0);
    const [txRow]=await tx.unsafe('insert into public.chips_transactions(user_id,tx_type,idempotency_key,metadata) values($1,$2,$3,$4) returning *',[payload.userId,payload.txType,payload.idempotencyKey,JSON.stringify(payload.metadata||{})]);
    for(const entry of payload.entries){
     let acctId;
     if(entry.accountType==='USER'){
      const [uAcct]=await tx.unsafe(`insert into public.chips_accounts(user_id,account_type,status,balance) values($1,'USER','active',0)
       on conflict do nothing returning id`,[entry.userId]);
      const found=uAcct||(await tx.unsafe("select id from public.chips_accounts where user_id=$1 and account_type='USER'",[entry.userId]))[0];
      acctId=found.id;
     }else{
      acctId=(await tx.unsafe("select id from public.chips_accounts where system_key=$1",[entry.systemKey]))[0].id;
     }
     await tx.unsafe('update public.chips_accounts set balance=balance+$2 where id=$1',[acctId,entry.amount]);
     await tx.unsafe('insert into public.chips_entries(transaction_id,account_id,amount) values($1,$2,$3)',[txRow.id,acctId,entry.amount]);
    }
    const [acct]=await tx.unsafe("select id,balance from public.chips_accounts where user_id=$1 and account_type='USER'",[payload.userId]);
    return {transaction:txRow,entries:payload.entries,account:acct};
   };
   return payload.tx?run(payload.tx):beginSql(run);
  };

  const cutoff='2026-12-14T00:00:00Z';
  const mkHandler=(envOverrides={},extraDeps={})=>createOnboardingHandler({
   env:{CHIPS_ENABLED:'1',WELCOME_AUTO_GRANT_CUTOFF_UTC:cutoff,...envOverrides},
   verifyGuest:extraDeps.verifyGuest||(()=>({ok:false})),
   verifySupabaseJwt:extraDeps.verifySupabaseJwt||(() => ({valid:false})),
   executeSql,
   beginSql,
   postTransaction,
   ...extraDeps,
  });
  const mkWelcomeAuto=(envOverrides={},extraDeps={})=>createWelcomeAutoHandler({
   env:{CHIPS_ENABLED:'1',WELCOME_AUTO_GRANT_CUTOFF_UTC:cutoff,...envOverrides},
   verifySupabaseJwt:extraDeps.verifySupabaseJwt||(() => ({valid:false})),
   executeSql,
   beginSql,
   postTransaction,
   ...extraDeps,
  });
  const req=(uid,method='POST',body={action:'acceptTerms',version:'2026-10-26-a1',requestId:'req-'+uid.slice(0,8)})=>({
   httpMethod:method,
   headers:{origin:'https://arcade.test',authorization:'Bearer '+uid},
   body:method==='GET'?null:JSON.stringify(body),
  });
  const autoReq=(uid,body={requestId:'req-'+uid.slice(0,8),version:'2026-10-26-a1'},method='POST')=>({
   httpMethod:method,
   headers:{origin:'https://arcade.test',authorization:'Bearer '+uid},
   body:body==null?null:JSON.stringify(body),
  });

  // 0. welcome-auto security & validation checks: OPTIONS preflight, auth required, no body amounts, valid requestId.
  const uAuth=randomUUID();
  const autoOpts=await mkWelcomeAuto()({httpMethod:'OPTIONS',headers:{origin:'https://arcade.test'}});
  assert.equal(autoOpts.statusCode,204);
  assert.equal(autoOpts.headers['access-control-max-age'],'7200');
  assert.equal((await mkWelcomeAuto()({httpMethod:'POST',headers:{origin:'https://arcade.test'},body:JSON.stringify({requestId:'valid-req-1234'})})).statusCode,401);
  const autoAuth=mkWelcomeAuto({},{verifySupabaseJwt:async()=>({valid:true,userId:uAuth})});
  assert.equal((await autoAuth(autoReq(uAuth,{requestId:'valid-req-1234',amount:9999}))).statusCode,400);
  assert.equal((await autoAuth(autoReq(uAuth,{requestId:'valid-req-1234',balance:9999}))).statusCode,400);
  assert.equal((await autoAuth(autoReq(uAuth,{requestId:'bad'}))).statusCode,400);
  assert.equal((await autoAuth(autoReq(uAuth,{requestId:'valid-req-1234'},'GET'))).statusCode,405);

  // 1. New client (welcomeMode: 'deferred'): terms POST returns pending without writing ledger; welcome-auto grants once; old inline retry afterwards cannot double-grant.
  const uEligible=randomUUID();
  await db.query("insert into auth.users(id,created_at,is_anonymous) values($1,'2026-12-14T00:00:00Z',false)",[uEligible]);
  const hEligible=mkHandler({},{verifySupabaseJwt:async()=>({valid:true,userId:uEligible})});
  const wEligible=mkWelcomeAuto({},{verifySupabaseJwt:async()=>({valid:true,userId:uEligible})});
  const invalidMode=await hEligible(req(uEligible,'POST',{action:'acceptTerms',version:'2026-10-26-a1',requestId:'first-eligible-req-1',welcomeMode:'other'}));
  assert.equal(invalidMode.statusCode,400);
  const getBefore=await hEligible(req(uEligible,'GET'));
  assert.equal(getBefore.statusCode,200);
  assert.equal(JSON.parse(getBefore.body).welcome,undefined);
  const post1=await hEligible(req(uEligible,'POST',{action:'acceptTerms',version:'2026-10-26-a1',requestId:'first-eligible-req-1',welcomeMode:'deferred'}));
  assert.equal(post1.statusCode,200);
  assert.deepEqual(JSON.parse(post1.body).welcome,{outcome:'pending'});
  assert.equal((await db.query("select count(*)::int n from public.chips_transactions where user_id=$1",[uEligible])).rows[0].n,0,'deferred terms POST must not grant synchronously');
  const getPending=await hEligible(req(uEligible,'GET'));
  assert.deepEqual(JSON.parse(getPending.body).welcome,{outcome:'pending',requestId:'first-eligible-req-1'});
  assert.equal((await db.query("select count(*)::int n from public.chips_transactions where user_id=$1",[uEligible])).rows[0].n,0,'GET handler must never grant');

  // Mismatched requestId on welcome-auto -> not_eligible (proof binding).
  const badProof=await wEligible(autoReq(uEligible,{requestId:'wrong-req-1234',version:'2026-10-26-a1'}));
  assert.equal(badProof.statusCode,200);
  assert.deepEqual(JSON.parse(badProof.body),{outcome:'not_eligible'});
  assert.equal((await db.query("select count(*)::int n from public.chips_transactions where user_id=$1",[uEligible])).rows[0].n,0);

  // Matching requestId on welcome-auto -> grants once with balance.
  const auto1=await wEligible(autoReq(uEligible,{requestId:'first-eligible-req-1',version:'2026-10-26-a1'}));
  assert.equal(auto1.statusCode,200);
  assert.deepEqual(JSON.parse(auto1.body),{outcome:'granted',code:'welcome-2026',amount:500,balance:500});
  assert.equal((await db.query("select balance::int b from public.chips_accounts where user_id=$1",[uEligible])).rows[0].b,500);
  assert.equal((await db.query('select sum(amount)::int s from public.chips_entries')).rows[0].s,0);
  const getAfterGrant=await hEligible(req(uEligible,'GET'));
  assert.equal(JSON.parse(getAfterGrant.body).welcome,undefined);

  // Mixing modes / idempotent replay -> already_claimed, no second credit.
  const autoReplay=await wEligible(autoReq(uEligible,{requestId:'first-eligible-req-1',version:'2026-10-26-a1'}));
  assert.deepEqual(JSON.parse(autoReplay.body),{outcome:'already_claimed'});
  const retryInline=await hEligible(req(uEligible,'POST',{action:'acceptTerms',version:'2026-10-26-a1',requestId:'first-eligible-req-1'}));
  assert.deepEqual(JSON.parse(retryInline.body).welcome,{outcome:'already_claimed'});
  const retryDeferred=await hEligible(req(uEligible,'POST',{action:'acceptTerms',version:'2026-10-26-a1',requestId:'first-eligible-req-1',welcomeMode:'deferred'}));
  assert.deepEqual(JSON.parse(retryDeferred.body).welcome,{outcome:'already_claimed'});

  // 1b. Old client body (no welcomeMode) -> profile-onboarding POST grants inline and subsequent welcome-auto cannot double-grant.
  const uLegacyClient=randomUUID();
  await db.query("insert into auth.users(id,created_at,is_anonymous) values($1,'2026-12-14T00:30:00Z',false)",[uLegacyClient]);
  const hLegacyClient=mkHandler({},{verifySupabaseJwt:async()=>({valid:true,userId:uLegacyClient})});
  const wLegacyClient=mkWelcomeAuto({},{verifySupabaseJwt:async()=>({valid:true,userId:uLegacyClient})});
  const inlineGrant=await hLegacyClient(req(uLegacyClient,'POST',{action:'acceptTerms',version:'2026-10-26-a1',requestId:'legacy-inline-req-1'}));
  assert.equal(inlineGrant.statusCode,200);
  assert.deepEqual(JSON.parse(inlineGrant.body).welcome,{outcome:'granted',code:'welcome-2026',amount:500,balance:500});
  const afterInlineAuto=await wLegacyClient(autoReq(uLegacyClient,{requestId:'legacy-inline-req-1',version:'2026-10-26-a1'}));
  assert.deepEqual(JSON.parse(afterInlineAuto.body),{outcome:'already_claimed'});
  assert.equal((await db.query("select count(*)::int n from public.chips_transactions where user_id=$1",[uLegacyClient])).rows[0].n,1);
  assert.equal((await db.query("select balance::int b from public.chips_accounts where user_id=$1",[uLegacyClient])).rows[0].b,500);
  assert.equal((await db.query('select sum(amount)::int s from public.chips_entries')).rows[0].s,0);
  // Repeat sign-in / different requestId -> not_eligible, no second credit.
  const repeatDiff=await hEligible(req(uEligible,'POST',{action:'acceptTerms',version:'2026-10-26-a1',requestId:'first-eligible-req-2'}));
  assert.deepEqual(JSON.parse(repeatDiff.body).welcome,{outcome:'not_eligible'});
  // Re-acceptance on a new Terms version -> not_eligible, no second credit.
  await db.exec("update private.profile_terms_policy set version='2026-12-15-a2'");
  const reaccept=await hEligible(req(uEligible,'POST',{action:'acceptTerms',version:'2026-12-15-a2',requestId:'reaccept-req-3'}));
  assert.deepEqual(JSON.parse(reaccept.body).welcome,{outcome:'not_eligible'});
  assert.deepEqual(JSON.parse((await wEligible(autoReq(uEligible,{requestId:'reaccept-req-3',version:'2026-12-15-a2'}))).body),{outcome:'not_eligible'});
  await db.exec("update private.profile_terms_policy set version='2026-10-26-a1'");
  assert.equal((await db.query("select count(*)::int n from public.chips_transactions where user_id=$1",[uEligible])).rows[0].n,1);

  // 2. Guest -> never triggers auto grant.
  const guestRes=await mkHandler({},{verifyGuest:()=>({ok:true,identityMode:'guest',userId:'guest_abc'})})({
   httpMethod:'POST',
   headers:{origin:'https://arcade.test',authorization:'Bearer h.'+Buffer.from(JSON.stringify({exp:Math.floor(Date.now()/1000)+600})).toString('base64url')+'.s'},
   body:JSON.stringify({action:'acceptTerms',version:'2026-10-26-a1',requestId:'guest-req-1'}),
  });
  assert.equal(guestRes.statusCode,200);
  assert.deepEqual(JSON.parse(guestRes.body).welcome,{outcome:'not_eligible'});

  // 3. Missing / invalid cutoff (disabled rollback switch).
  for(const badCutoff of [undefined,'','not-a-date','2026-12-14']){
   const uDisabled=randomUUID();
   await db.query("insert into auth.users(id,created_at,is_anonymous) values($1,'2026-12-14T01:00:00Z',false)",[uDisabled]);
   const res=await mkHandler({WELCOME_AUTO_GRANT_CUTOFF_UTC:badCutoff},{verifySupabaseJwt:async()=>({valid:true,userId:uDisabled})})(req(uDisabled));
   assert.equal(res.statusCode,200);
   assert.deepEqual(JSON.parse(res.body).welcome,{outcome:'not_eligible'});
   const wRes=await mkWelcomeAuto({WELCOME_AUTO_GRANT_CUTOFF_UTC:badCutoff},{verifySupabaseJwt:async()=>({valid:true,userId:uDisabled})})(autoReq(uDisabled));
   assert.deepEqual(JSON.parse(wRes.body),{outcome:'not_eligible'});
  }

  // 4. Account created before cutoff -> not_eligible, manual Claim still works.
  const uLegacy=randomUUID();
  await db.query("insert into auth.users(id,created_at,is_anonymous) values($1,'2026-12-13T23:59:59Z',false)",[uLegacy]);
  const legacyRes=await mkHandler({},{verifySupabaseJwt:async()=>({valid:true,userId:uLegacy})})(req(uLegacy));
  assert.deepEqual(JSON.parse(legacyRes.body).welcome,{outcome:'not_eligible'});
  assert.equal((await claimBonusCampaign(uLegacy,'welcome-2026',{executeSql,beginSql,postTransaction})).claimed,true);

  // 5. Ineligible/expired campaign -> not_eligible, terms still committed.
  await db.exec("update public.bonus_campaigns set status='paused' where code='welcome-2026'");
  const uExpired=randomUUID();
  await db.query("insert into auth.users(id,created_at,is_anonymous) values($1,'2026-12-14T02:00:00Z',false)",[uExpired]);
  const expiredRes=await mkHandler({},{verifySupabaseJwt:async()=>({valid:true,userId:uExpired})})(req(uExpired));
  assert.equal(expiredRes.statusCode,200);
  assert.equal(JSON.parse(expiredRes.body).current,true);
  assert.deepEqual(JSON.parse(expiredRes.body).welcome,{outcome:'not_eligible'});
  await db.exec("update public.bonus_campaigns set status='active' where code='welcome-2026'");

  // 6. Already claimed before onboarding -> already_claimed, no duplicate grant.
  const uPreClaimed=randomUUID();
  await db.query("insert into auth.users(id,created_at,is_anonymous) values($1,'2026-12-14T03:00:00Z',false)",[uPreClaimed]);
  assert.equal((await claimBonusCampaign(uPreClaimed,'welcome-2026',{executeSql,beginSql,postTransaction})).claimed,true);
  const preClaimedRes=await mkHandler({},{verifySupabaseJwt:async()=>({valid:true,userId:uPreClaimed})})(req(uPreClaimed));
  assert.deepEqual(JSON.parse(preClaimedRes.body).welcome,{outcome:'already_claimed'});
  assert.equal((await db.query("select count(*)::int n from public.chips_transactions where user_id=$1",[uPreClaimed])).rows[0].n,1);

  // 7. Bonus failure keeps onboarding success (terms committed) and welcome-auto yields pending_recovery; manual Claim recovers.
  const uFail=randomUUID();
  await db.query("insert into auth.users(id,created_at,is_anonymous) values($1,'2026-12-14T04:00:00Z',false)",[uFail]);
  const failTerms=await mkHandler({},{verifySupabaseJwt:async()=>({valid:true,userId:uFail})})(req(uFail,'POST',{action:'acceptTerms',version:'2026-10-26-a1',requestId:'req-'+uFail.slice(0,8),welcomeMode:'deferred'}));
  assert.equal(failTerms.statusCode,200);
  assert.deepEqual(JSON.parse(failTerms.body).welcome,{outcome:'pending'});
  const failRes=await mkWelcomeAuto({},{
   verifySupabaseJwt:async()=>({valid:true,userId:uFail}),
   postTransaction:async()=>{throw Object.assign(new Error('db_timeout'),{code:'bonus_timeout'});},
  })(autoReq(uFail));
  assert.equal(failRes.statusCode,200);
  assert.deepEqual(JSON.parse(failRes.body),{outcome:'pending_recovery'});
  assert.equal((await db.query("select count(*)::int n from public.chips_transactions where user_id=$1",[uFail])).rows[0].n,0);
  assert.equal((await claimBonusCampaign(uFail,'welcome-2026',{executeSql,beginSql,postTransaction})).claimed,true);
  assert.equal((await db.query('select sum(amount)::int s from public.chips_entries')).rows[0].s,0);

  // 8. Transient SQLSTATE 40001 on first attempt takes assertAccountActive before ledger write and still grants once.
  const uRetry=randomUUID();
  await db.query("insert into auth.users(id,created_at,is_anonymous) values($1,'2026-12-14T05:00:00Z',false)",[uRetry]);
  const retryTerms=await mkHandler({},{verifySupabaseJwt:async()=>({valid:true,userId:uRetry})})(req(uRetry,'POST',{action:'acceptTerms',version:'2026-10-26-a1',requestId:'req-'+uRetry.slice(0,8),welcomeMode:'deferred'}));
  assert.deepEqual(JSON.parse(retryTerms.body).welcome,{outcome:'pending'});
  const callOrder=[];
  let triggerAttempts=0;
  const retryRes=await mkWelcomeAuto({},{
   verifySupabaseJwt:async()=>({valid:true,userId:uRetry}),
   assertAccountActive:async(_tx,uid)=>{callOrder.push('assertAccountActive:'+uid);},
   postTransaction:async payload=>{callOrder.push('postTransaction');return postTransaction(payload);},
   beginSql:fn=>beginSql(tx=>fn(new Proxy(tx,{
    get(obj,key){
     if(key==='unsafe')return async(q,p)=>{
      if(String(q).includes('insert into public.bonus_claims')&&++triggerAttempts===1){
       throw Object.assign(new Error('Account lifecycle busy'),{code:'40001'});
      }
      return obj.unsafe(q,p);
     };
     return Reflect.get(obj,key);
    },
   }))),
  })(autoReq(uRetry));
  assert.equal(retryRes.statusCode,200);
  const retryBody=JSON.parse(retryRes.body);
  assert.deepEqual(retryBody,{outcome:'granted',code:'welcome-2026',amount:500,balance:500});
  assert.equal(triggerAttempts,2);
  assert.deepEqual(callOrder,['assertAccountActive:'+uRetry,'postTransaction','assertAccountActive:'+uRetry,'postTransaction']);
  assert.equal((await db.query("select count(*)::int n from public.chips_transactions where user_id=$1",[uRetry])).rows[0].n,1);
  assert.equal((await db.query("select balance::int b from public.chips_accounts where user_id=$1",[uRetry])).rows[0].b,500);
  assert.equal((await db.query('select sum(amount)::int s from public.chips_entries')).rows[0].s,0);

  // 9. Exhausting all 3 40001 attempts returns pending_recovery while keeping committed Terms receipt.
  const uExhausted=randomUUID();
  await db.query("insert into auth.users(id,created_at,is_anonymous) values($1,'2026-12-14T06:00:00Z',false)",[uExhausted]);
  const exhaustedTerms=await mkHandler({},{verifySupabaseJwt:async()=>({valid:true,userId:uExhausted})})(req(uExhausted,'POST',{action:'acceptTerms',version:'2026-10-26-a1',requestId:'exhausted-req-1',welcomeMode:'deferred'}));
  assert.equal(exhaustedTerms.statusCode,200);
  assert.equal(JSON.parse(exhaustedTerms.body).current,true);
  let exhaustedClaims=0;
  const exhaustedRes=await mkWelcomeAuto({},{
   verifySupabaseJwt:async()=>({valid:true,userId:uExhausted}),
   beginSql:fn=>beginSql(tx=>fn(new Proxy(tx,{
    get(obj,key){
     if(key==='unsafe')return async(q,p)=>{
      if(String(q).includes('insert into public.bonus_claims')){
       exhaustedClaims++;
       throw Object.assign(new Error('Account lifecycle busy'),{code:'40001'});
      }
      return obj.unsafe(q,p);
     };
     return Reflect.get(obj,key);
    },
   }))),
  })(autoReq(uExhausted,{requestId:'exhausted-req-1',version:'2026-10-26-a1'}));
  assert.equal(exhaustedRes.statusCode,200);
  assert.deepEqual(JSON.parse(exhaustedRes.body),{outcome:'pending_recovery'});
  assert.equal(exhaustedClaims,3);
  assert.equal((await db.query("select count(*)::int n from private.profile_terms_receipts where subject_kind='account' and subject_id=$1",[uExhausted])).rows[0].n,1);
  assert.equal((await db.query("select count(*)::int n from public.chips_transactions where user_id=$1",[uExhausted])).rows[0].n,0);
  assert.equal((await claimBonusCampaign(uExhausted,'welcome-2026',{executeSql,beginSql,postTransaction})).claimed,true);
  assert.equal((await db.query('select sum(amount)::int s from public.chips_entries')).rows[0].s,0);

  // 10. Pending check runs outside the terms transaction; a failing check keeps the committed receipt and returns current=true.
  const uCheckFail=randomUUID();
  await db.query("insert into auth.users(id,created_at,is_anonymous) values($1,'2026-12-14T07:00:00Z',false)",[uCheckFail]);
  const checkFailRes=await mkHandler({},{
   verifySupabaseJwt:async()=>({valid:true,userId:uCheckFail}),
   beginSql:fn=>beginSql(tx=>fn(new Proxy(tx,{
    get(obj,key){
     if(key==='unsafe')return async(q,p)=>{
      if(String(q).includes('bonus_campaigns'))throw new Error('pending_check_must_not_run_in_terms_tx');
      return obj.unsafe(q,p);
     };
     return Reflect.get(obj,key);
    },
   }))),
   executeSql:async(q,p)=>{
    if(String(q).includes('bonus_campaigns'))throw Object.assign(new Error('check_query_failed'),{code:'42P01'});
    return executeSql(q,p);
   },
  })(req(uCheckFail,'POST',{action:'acceptTerms',version:'2026-10-26-a1',requestId:'check-fail-req-1',welcomeMode:'deferred'}));
  assert.equal(checkFailRes.statusCode,200);
  const checkFailBody=JSON.parse(checkFailRes.body);
  assert.equal(checkFailBody.current,true);
  assert.deepEqual(checkFailBody.welcome,{outcome:'pending'});
  assert.equal((await db.query("select count(*)::int n from private.profile_terms_receipts where subject_kind='account' and subject_id=$1",[uCheckFail])).rows[0].n,1);
 }finally{await db.close();}
});

test('onboarding client closes dialog immediately on pending terms, calls welcome-auto with requestId, and recovers on next app load once',async()=>{
 const h=await termsClientFixture();
 let releasePost,releaseAuto;
 h.holdPost(()=>new Promise(resolve=>{releasePost=resolve;}));
 h.holdWelcomeAuto(()=>new Promise(resolve=>{releaseAuto=resolve;}));
 h.setPostWelcome({outcome:'pending'});
 h.setWelcomeAutoResult({outcome:'granted',code:'welcome-2026',amount:500,balance:500});
 const clicking=h.dialog().querySelector('[data-terms-accept]').onclick();
 await h.flush();
 assert.equal(h.window.ArcadeTerms.isWelcomePending(id),true);
 assert.ok(h.emittedEvents.some(e=>e.type==='profile:welcome-pending'&&e.detail?.pending===true&&e.detail?.userId===id));
 releasePost();await clicking;await h.flush();
 // Terms dialog closes immediately while welcome-auto is still in flight.
 assert.equal(h.posts[0].body.welcomeMode,'deferred');
 assert.equal(h.dialog(),undefined);
 assert.equal(h.window.ArcadeTerms.isWelcomePending(id),true);
 assert.equal(h.welcomePosts.length,1);
 assert.equal(h.welcomePosts[0].body.requestId,h.posts[0].body.requestId);
 assert.equal(h.emittedEvents.filter(e=>e.type==='profile:terms-accepted').length,0);
 releaseAuto();await h.flush();
 assert.equal(h.window.ArcadeTerms.isWelcomePending(id),false);
 const accepted=h.emittedEvents.find(e=>e.type==='profile:terms-accepted');
 assert.deepEqual(JSON.parse(JSON.stringify(accepted.detail.welcome)),{outcome:'granted',code:'welcome-2026',amount:500,balance:500});

 // Closed app before welcome-auto ran -> next app load GET returns pending+requestId -> client calls welcome-auto at most once.
 const nextLoad=await termsClientFixture({autoInit:false});
 nextLoad.setGetCurrent(true);
 nextLoad.setGetWelcome({outcome:'pending',requestId:'terms_saved_req_1'});
 nextLoad.setWelcomeAutoResult({outcome:'granted',code:'welcome-2026',amount:500,balance:500});
 nextLoad.start();
 await nextLoad.flush();
 assert.equal(nextLoad.welcomePosts.length,1);
 assert.equal(nextLoad.welcomePosts[0].body.requestId,'terms_saved_req_1');
 assert.equal(nextLoad.window.ArcadeTerms.isWelcomePending(id),false);
 assert.deepEqual(JSON.parse(JSON.stringify(nextLoad.emittedEvents.find(e=>e.type==='profile:terms-accepted')?.detail.welcome)),{outcome:'granted',code:'welcome-2026',amount:500,balance:500});
 await nextLoad.window.ArcadeTerms.refresh(false);
 await nextLoad.flush();
 assert.equal(nextLoad.welcomePosts.length,1,'next app load must call welcome-auto at most once');

 // Lost response -> GET shows current=true -> reconciles exactly once with welcome.outcome='unknown' and clears dialog error.
 const lost=await termsClientFixture();
 const lostDialog=lost.dialog();
 const lostPendingFalseBefore=lost.emittedEvents.filter(e=>e.type==='profile:welcome-pending'&&e.detail?.pending===false).length;
 lost.failNextPost();
 lost.setGetCurrent(true);
 const postCountBefore=lost.posts.length;
 await lostDialog.querySelector('[data-terms-accept]').onclick();
 await lost.flush();
 assert.equal(lost.posts.length,postCountBefore+1);
 assert.equal(lost.window.ArcadeTerms.isWelcomePending(id),false);
 assert.equal(lostDialog.open,false);
 assert.equal(lostDialog.querySelector('[data-terms-error]').textContent,'');
 const lostAcceptedEvents=lost.emittedEvents.filter(e=>e.type==='profile:terms-accepted');
 assert.equal(lostAcceptedEvents.length,1);
 assert.equal(lost.emittedEvents.filter(e=>e.type==='profile:welcome-pending'&&e.detail?.pending===false).length,lostPendingFalseBefore+1);
 assert.deepEqual(JSON.parse(JSON.stringify(lostAcceptedEvents[0].detail.welcome)),{outcome:'unknown'});

 // Failed POST where GET still returns current=false -> clears pending, keeps retry error, emits no terms-accepted.
 const unconfirmed=await termsClientFixture();
 const unconfirmedDialog=unconfirmed.dialog();
 const unconfirmedPendingFalseBefore=unconfirmed.emittedEvents.filter(e=>e.type==='profile:welcome-pending'&&e.detail?.pending===false).length;
 unconfirmed.failNextPost();
 unconfirmed.setGetCurrent(false);
 await unconfirmedDialog.querySelector('[data-terms-accept]').onclick();
 await unconfirmed.flush();
 assert.equal(unconfirmed.window.ArcadeTerms.isWelcomePending(id),false);
 assert.equal(unconfirmed.emittedEvents.filter(e=>e.type==='profile:terms-accepted').length,0);
 assert.equal(unconfirmed.emittedEvents.filter(e=>e.type==='profile:welcome-pending'&&e.detail?.pending===false).length,unconfirmedPendingFalseBefore+1);
 assert.match(unconfirmedDialog.querySelector('[data-terms-error]').textContent,/Could not record acceptance/);

 // Restart during pending -> GET sees current=true and stored pending marker -> emits unknown without POST.
 const restarted=await termsClientFixture({autoInit:false,storage:[['arcade:welcome-pending:'+id,JSON.stringify({at:Date.now()})]]});
 restarted.setGetCurrent(true);
 restarted.start();
 await restarted.flush();
 assert.equal(restarted.posts.length,0);
 assert.equal(restarted.window.ArcadeTerms.isWelcomePending(id),false);
 assert.deepEqual(JSON.parse(JSON.stringify(restarted.emittedEvents.find(e=>e.type==='profile:terms-accepted')?.detail.welcome)),{outcome:'unknown'});

 // In-flight POST disables both dialog buttons (disabled + aria-busy), ignores repeated taps, re-enables on failure, and reuses requestId.
 const busy=await termsClientFixture();
 const busyDialog=busy.dialog();
 const acceptBtn=busyDialog.querySelector('[data-terms-accept]');
 const backBtn=busyDialog.querySelector('[data-terms-back]');
 let releaseBusyPost;
 busy.holdPost(()=>new Promise(resolve=>{releaseBusyPost=resolve;}));
 busy.failNextPost();
 busy.setGetCurrent(false);
 const firstAttempt=acceptBtn.onclick();
 await busy.flush();
 assert.equal(acceptBtn.disabled,true);
 assert.equal(acceptBtn.getAttribute('aria-busy'),'true');
 assert.equal(backBtn.disabled,true);
 assert.equal(backBtn.getAttribute('aria-busy'),'true');
 // Repeated accept tap and Back tap must both be no-ops while POST is in flight.
 await acceptBtn.onclick();
 backBtn.onclick();
 assert.equal(busy.posts.length,1);
 assert.equal(busyDialog.open,true);
 releaseBusyPost();
 await firstAttempt;
 await busy.flush();
 assert.equal(acceptBtn.disabled,false);
 assert.equal(acceptBtn.getAttribute('aria-busy'),'false');
 assert.equal(backBtn.disabled,false);
 assert.equal(backBtn.getAttribute('aria-busy'),'false');
 assert.equal(busyDialog.open,true);
 // Manual retry reuses exact same requestId and settles cleanly.
 await acceptBtn.onclick();
 await busy.flush();
 assert.equal(busy.posts.length,2);
 assert.equal(busy.posts[1].body.requestId,busy.posts[0].body.requestId);
 assert.equal(busyDialog.open,false);
 assert.equal(acceptBtn.disabled,false);
 assert.equal(backBtn.disabled,false);
});

test('onboarding persists welcome-auto attempted only on terminal outcome and retries on next load after transient failure or unload',async()=>{
 const h1=await termsClientFixture();
 let releaseAuto;
 h1.holdWelcomeAuto(()=>new Promise(resolve=>{releaseAuto=resolve;}));
 h1.setPostWelcome({outcome:'pending'});
 h1.setWelcomeAutoResult({outcome:'pending_recovery'});
 const click1=h1.dialog().querySelector('[data-terms-accept]').onclick();
 await click1;await h1.flush();
 assert.equal(h1.welcomePosts.length,1);
 assert.equal(h1.storageMap.has('arcade:welcome-auto-attempted:'+id),false,'must not persist attempted before response');
 await h1.window.ArcadeTerms.refresh(false);await h1.flush();
 assert.equal(h1.welcomePosts.length,1,'must not start a second concurrent welcome-auto call');

 // Transient pending_recovery on Page 1 leaves sessionStorage clear so Page 2 can retry once.
 releaseAuto();await h1.flush();
 assert.equal(h1.storageMap.has('arcade:welcome-auto-attempted:'+id),false,'pending_recovery must not persist attempted');
 await h1.window.ArcadeTerms.refresh(false);await h1.flush();
 assert.equal(h1.welcomePosts.length,1,'same page does not spam retries after pending_recovery');

 const h2=await termsClientFixture({autoInit:false,storage:Array.from(h1.storageMap.entries())});
 h2.setGetCurrent(true);
 h2.setGetWelcome({outcome:'pending',requestId:h1.posts[0].body.requestId});
 h2.failNextWelcomeAuto();
 h2.start();await h2.flush();
 assert.equal(h2.welcomePosts.length,1,'next load retries welcome-auto after pending_recovery');
 assert.equal(h2.storageMap.has('arcade:welcome-auto-attempted:'+id),false,'network error must not persist attempted');

 // Page 3 receives terminal granted outcome -> now sessionStorage persists and blocks Page 4.
 const h3=await termsClientFixture({autoInit:false,storage:Array.from(h2.storageMap.entries())});
 h3.setGetCurrent(true);
 h3.setGetWelcome({outcome:'pending',requestId:h1.posts[0].body.requestId});
 h3.setWelcomeAutoResult({outcome:'granted',code:'welcome-2026',amount:500,balance:500});
 h3.start();await h3.flush();
 assert.equal(h3.welcomePosts.length,1);
 assert.equal(h3.storageMap.get('arcade:welcome-auto-attempted:'+id),'1');

 const h4=await termsClientFixture({autoInit:false,storage:Array.from(h3.storageMap.entries())});
 h4.setGetCurrent(true);
 h4.setGetWelcome({outcome:'pending',requestId:h1.posts[0].body.requestId});
 h4.start();await h4.flush();
 assert.equal(h4.welcomePosts.length,0,'terminal outcome blocks further welcome-auto calls in tab session');
});
