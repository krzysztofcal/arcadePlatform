import './_setup/xp-test-env.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFile, mkdtemp, rm, appendFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { PGlite } from '@electric-sql/pglite';
import postgres from 'postgres';
import { postTransaction } from '../netlify/functions/_shared/chips-ledger.mjs';
import { evaluatePending, referralOrigin } from '../netlify/functions/_shared/poker-referrals.mjs';
import { createReferralHandler } from '../netlify/functions/poker-referrals.mjs';
import { runReferralSweep } from '../netlify/functions/poker-referrals-scheduled.mjs';

const schema = `
create schema auth;
create schema private;
create role anon;
create role authenticated;
create role service_role;
create table auth.users(id uuid primary key,email text, created_at timestamptz default clock_timestamp(), email_confirmed_at timestamptz default clock_timestamp(),
is_anonymous boolean default false, deleted_at timestamptz, banned_until timestamptz);
create table public.account_deletion_requests(old_user_id uuid);
create table public.user_profiles(user_id uuid primary key, public_profile_blocked boolean default false);
create table private.profile_terms_policy(singleton boolean, active boolean, version text);
insert into private.profile_terms_policy values(true,true,'a5');
create table private.profile_terms_receipts(subject_kind text,subject_id text,terms_version text,expires_at timestamptz,accepted_at timestamptz default clock_timestamp());
create table public.poker_actions(user_id uuid,table_id uuid,hand_id text,action_type text,meta jsonb,created_at timestamptz default clock_timestamp());
create table public.chips_accounts(id uuid primary key default gen_random_uuid(),user_id uuid,retired_user_id uuid,account_type text,
  status text default 'active',poker_access_override text default 'AUTO',system_key text, balance bigint default 0,next_entry_seq bigint default 1);
insert into public.chips_accounts(account_type,system_key) values('SYSTEM','GENESIS');
create table public.chips_transactions(id uuid primary key default gen_random_uuid(),reference text,description text,metadata jsonb,
 idempotency_key text unique,payload_hash text,tx_type text,user_id uuid,created_by uuid,created_at timestamptz default now(),sequence bigserial);
create table public.chips_entries(id bigserial,entry_seq bigserial,transaction_id uuid,account_id uuid,amount bigint,metadata jsonb, created_at timestamptz default now());
create table public.chips_transaction_idempotency(idempotency_key text primary key, transaction_id uuid, payload_hash text, tx_type text, user_id uuid,
 transaction_created_at timestamptz, replay_transaction jsonb,replay_entries jsonb,replay_completed_at timestamptz,created_at timestamptz default now());
create function public.save_idempotency() returns trigger language plpgsql as $$
begin
 insert into public.chips_transaction_idempotency(idempotency_key,transaction_id,payload_hash,tx_type,user_id,transaction_created_at)
 values(new.idempotency_key,new.id,new.payload_hash,new.tx_type,new.user_id,new.created_at);
 return new;
end; $$;
create trigger save_idem after insert on public.chips_transactions for each row execute function public.save_idempotency();
create function public.raise_insufficient_funds() returns boolean language plpgsql as $$begin raise exception 'insufficient funds'; end;$$;
`;

const realPostgres=process.env.REFERRAL_TEST_POSTGRES==='1';
async function setup() {
  const migration=await readFile(new URL('../supabase/migrations/20261217170000_poker_referrals.sql',import.meta.url),'utf8');
  if (realPostgres) {
    // No externally supplied connection. Each test owns a fresh local cluster.
    const socket=await mkdtemp(process.cwd()+'/.pg-ref-');
    const data=socket+'/db';
    let db,started=false;
    const close=async()=>{
      try { await db?.end({timeout:2}); }
      finally {
        if (started) execFileSync('pg_ctl',['-D',data,'-m','immediate','-w','stop']);
        await rm(socket,{recursive:true,force:true});
      }
    };
    try {
      assert.match(socket,/^\/[a-zA-Z0-9_./-]+$/);
      assert.ok(socket.length<88);
      execFileSync('initdb',['-D',data,'-U','referral_owner','--no-locale','--encoding=UTF8','--auth-local=trust','--auth-host=reject']);
      await appendFile(data+'/postgresql.conf',"\nlisten_addresses=''\nunix_socket_directories='"+socket+"'\nport=5432\n");
      execFileSync('pg_ctl',['-D',data,'-l',socket+'/server.log','-w','start']);
      started=true;
      db=postgres({host:socket,port:5432,database:'postgres',username:'referral_owner',max:4,prepare:false});
      const [instance]=await db.unsafe("select inet_server_addr() is null as local,current_setting('data_directory') as dir");
      assert.ok(instance.local && instance.dir===data);
      await db.unsafe(schema+migration);
      return {begin:fn=>db.begin(fn), q:(s,p)=>db.unsafe(s,p),close};
    } catch (e) { await close(); throw e; }
  }
  const db=new PGlite();
  await db.exec(schema+migration);
  // WebAssembly clock has millisecond resolution. Keep intentionally sequential
  // signup, settlement and snapshot timestamps on distinct ticks in this fixture.
  const tick=()=>new Promise(resolve=>setTimeout(resolve,2));
  const q=async(s,p=[])=>{await tick();return (await db.query(s,p)).rows;};
  const tx=(parts,...params)=>q(parts.reduce((s,p,i)=>s+(i?'$'+i:'')+p,''),params);
  tx.unsafe=q;
  return {q,close:()=>db.close(),begin:async fn=>{
    await q('begin');
    try {const result=await fn(tx);await q('commit');return result;}
    catch (e){await q('rollback');throw e;}
  }};
}

test('referrals only use the matching application and database',()=>{
  const ref='otbqfijerkieoxwpxjnm';
  const env={SUPABASE_URL:'https://'+ref+'.supabase.co',SUPABASE_DB_URL:'postgres://unit:fixture@db.'+ref+'.supabase.co/postgres'};
  assert.equal(referralOrigin(env,'production',null,'netlify-functions'),'https://play.kcswh.pl');
  assert.equal(referralOrigin(env,'deploy-preview','https://deploy-preview-100--playkcswh.netlify.app','netlify-functions'),null);
  assert.equal(referralOrigin({...env,SUPABASE_DB_URL:'invalid'},'production',null,'netlify-functions'),null);
});

test('one verified pair per new account, distinct human hands, atomic grants, cap and deletion',async t=>{
  const previous=process.env.CHIPS_ENABLED;
  t.after(()=>{if(previous===undefined) delete process.env.CHIPS_ENABLED; else process.env.CHIPS_ENABLED=previous;});
  process.env.CHIPS_ENABLED='1';
  const {q,begin,close}=await setup();
  t.after(close);
  const account=async(email=randomUUID()+"@example.test")=>{
    const id=randomUUID();
    await q('insert into auth.users(id,email) values($1,$2)',[id,email]);
    await q('insert into public.user_profiles(user_id) values($1)',[id]);
    await q("insert into private.profile_terms_receipts values('account',$1,'a5',null)",[id]);
    await q("insert into public.chips_accounts(user_id,account_type) values($1,'USER')",[id]);
    return id;
  };
  const host=await account(), old=await account();
  const handler=createReferralHandler({origin:'https://arcade.test',beginSql:begin,
    verify:async id=>({valid:true,userId:id}),allow:async()=>true});
  async function call(id,body,expected=200){
    const res=await handler({httpMethod:body?'POST':'GET',headers:id?{authorization:'Bearer '+id}:{},body:JSON.stringify(body)});
    assert.equal(res.statusCode,expected,res.body);
    return JSON.parse(res.body);
  }
  assert.deepEqual(await call(host),{enabled:false});
  assert.equal((await q("select has_table_privilege('anon','private.referral_pairs','select') as exposed"))[0].exposed,false);
  await q('update private.referral_settings set admissions=true,grants=true');
  const code=(await call(host)).inviteUrl.split('=')[1];
  async function add(){
    const email=randomUUID()+'@example.test';
    const raw=await call(null,{action:'intent',code});
    const {ticket}=await call(null,{action:'prepare',ticket:raw.ticket,email});
    await call(null,{action:'prepare',ticket,email:'wrong@example.test'},409);
    const bind={action:'bind',ticket};
    await call(host,bind,409);
    await call(old,bind,409);
    const id=await account(email);
    await call(await account(),bind,409);
    await call(id,bind);
    await call(id,bind);
    await call(old,bind,409);
    return id;
  }
  async function play(id,count,start=1,insert=q){
    const table=randomUUID();
    await insert(`insert into public.poker_actions(user_id,table_id,hand_id,action_type,meta)
      select $1::uuid,$2::uuid,n::text,act,'{"source":"human"}'::jsonb from generate_series($3::int,$4::int)n cross join unnest(array['CALL','FOLD']) act
      union all select null,$2::uuid,n::text,'HAND_SETTLED',jsonb_build_object('integrity',jsonb_build_object('status','OK'),'participants',jsonb_build_array(jsonb_build_object('userId',$1::uuid)))
      from generate_series($3::int,$4::int)n`,[id,table,start,start+count-1]);
  }
  const stale=await call(null,{action:'intent',code});
  await q("update private.referral_intents set expires_at=now()-interval '1 hour'");
  await call(await account(),{action:'bind',ticket:stale.ticket},409);
  const uncertain=await add();
  await play(uncertain,10);
  await q(`update public.poker_actions set meta=jsonb_set(meta,'{integrity,status}','"MISMATCH"') where action_type='HAND_SETTLED'`);
  assert.equal((await begin(tx=>evaluatePending(tx,host))).paid,0);
  assert.equal((await q('select state from private.referral_pairs where invitee=$1',[uncertain]))[0].state,'held');
  await q('delete from auth.users where id=$1',[uncertain]);
  const delayedTerms=await add();
  await play(delayedTerms,10);
  await q('update private.profile_terms_receipts r set accepted_at=p.deadline from private.referral_pairs p where r.subject_id=p.invitee::text and p.invitee=$1',[delayedTerms]);
  assert.equal((await begin(tx=>evaluatePending(tx,host))).paid,0);
  await q('delete from auth.users where id=$1',[delayedTerms]);
  const one=await add();
  const replacement=await call(null,{action:'intent',code});
  await call(one,{action:'bind',ticket:replacement.ticket},409);
  const run=async write=>(await begin(tx=>evaluatePending(tx,host,write))).paid;
  // The tenth hand, even if processed later, uses its own UTC month.
  // The fixture backdates the original policy along with the prior month's hands.
  await q("update private.referral_terms_history set effective_at=now()-interval '65 days',observed_at=now()-interval '64 days'");
  const prior=await add();
  await play(prior,10);
  await q(`update private.referral_pairs set account_created=(date_trunc('month',now() at time zone 'UTC') at time zone 'UTC')-interval '2 days',
    verified_at=(date_trunc('month',now() at time zone 'UTC') at time zone 'UTC')-interval '2 days',
    deadline=(date_trunc('month',now() at time zone 'UTC') at time zone 'UTC')+interval '12 days' where invitee=$1`,[prior]);
  await q('update private.referral_pairs set bound_at=verified_at where invitee=$1',[prior]);
  await q('update private.profile_terms_receipts set accepted_at=(select verified_at from private.referral_pairs where invitee=$1::uuid) where subject_id=$1::text',[prior]);
  await q("update public.poker_actions set created_at=(date_trunc('month',now() at time zone 'UTC') at time zone 'UTC')-interval '1 second'");
  // Earlier evidence was captured before normal action history retention.
  await q(`insert into private.referral_hands(pair_id,table_id,hand_id,settled_at)
    select p.id,a.table_id,a.hand_id,a.created_at from public.poker_actions a
    join private.referral_pairs p on p.invitee=a.user_id where a.user_id=$1 and a.action_type='CALL'`,[prior]);
  await q('update private.referral_settings set grants=false');
  await q("update private.profile_terms_policy set version='after-tenth'");
  assert.equal(await run(),0);
  assert.equal((await q('select qualifying_terms from private.referral_pairs where invitee=$1',[prior]))[0].qualifying_terms,'a5');
  await q("update private.profile_terms_policy set version='a5'");
  assert.equal((await q(`select month_utc=(date_trunc('month',now() at time zone 'UTC')-interval '1 month')::date as valid
    from private.referral_pairs where invitee=$1`,[prior]))[0].valid,true);
  await q('delete from auth.users where id=$1',[prior]);
  await q('update private.referral_settings set grants=true');
  const overlap=await add();
  if (realPostgres) {
    await begin(async tx=>{
      await tx.unsafe("update private.profile_terms_policy set version='uncommitted'");
      await play(overlap,10);
    });
  } else {
    await q("update private.profile_terms_policy set version='uncommitted'");
    await play(overlap,10);
  }
  assert.equal((await begin(tx=>evaluatePending(tx,host))).paid,0);
  assert.equal((await q('select state from private.referral_pairs where invitee=$1',[overlap]))[0].state,'held');
  await q('delete from auth.users where id=$1',[overlap]);
  await q("update private.profile_terms_policy set version='a5'");
  const late=await add();
  await play(late,10);
  await q("update public.poker_actions a set created_at=p.deadline from private.referral_pairs p where p.invitee=$1 and a.action_type='HAND_SETTLED'",[late]);
  const bot=await add();
  await play(bot,10);
  await q("update public.poker_actions set meta='{}' where user_id=$1",[bot]);
  if (realPostgres) {
    await assert.rejects(begin(async tx=>{
      await tx.unsafe("set local track_activities=off");
      return evaluatePending(tx,host);
    }),/incomplete_snapshot/);
    await begin(async tx=>{
      await tx.unsafe("set local track_activities=off");
      await tx.unsafe('select 1');
      await assert.rejects(run(),/incomplete_snapshot/);
    });
  }
  await play(one,9);
  assert.equal(await run(),0);
  await q('delete from auth.users where id in ($1,$2)',[late,bot]);
  // The client's next binding observes the new policy before the last hand.
  const observer=await add();
  await q('delete from auth.users where id=$1',[observer]);
  await play(one,1,10);
  let legs=0;
  await assert.rejects(run(async options=>{
    if (++legs===2) throw new Error('injected');
    return postTransaction(options);
  }),/injected/);
  assert.equal((await q('select count(*)::int as n from public.chips_transactions'))[0].n,0);
  await q('update private.referral_settings set grants=false');
  assert.equal(await run(),0);
  assert.equal((await call(host)).monthUsed,1);
  assert.equal((await call(host)).rewarded,0);
  await q('update private.referral_settings set grants=true');
  process.env.CHIPS_ENABLED='0';
  assert.equal(await run(),0);
  process.env.CHIPS_ENABLED='1';
  await q("update private.profile_terms_policy set version='a6'");
  assert.equal(await run(),0);
  await q(`insert into private.profile_terms_receipts select subject_kind,subject_id,'a6',null,clock_timestamp()
      from private.profile_terms_receipts where terms_version='a5'`);
  assert.equal(await run(),1);
  assert.equal((await q("select qualifying_terms from private.referral_pairs where invitee=$1",[one]))[0].qualifying_terms,'a5');
  await q("update private.profile_terms_policy set version='a5'");
  assert.equal(await run(),0);
  assert.equal((await call(one)).notices[0].amount,500);
  await q('update private.referral_settings set admissions=false');
  assert.equal((await call(one)).notices[0].amount,500);
  assert.equal((await call(host)).inviteUrl,null);
  const ack={action:'ack',ids:[(await call(one)).notices[0].id]};
  await call(null,ack,401);
  await call(host,ack);
  assert.equal((await call(one)).notices.length,1);
  await call(one,ack);
  assert.equal((await call(one)).notices.length,0);
  await q('update private.referral_settings set admissions=true');
  const restricted=await add();
  await play(restricted,10);
  await q("update public.chips_accounts set poker_access_override='FORCE_RESTRICTED' where user_id=$1",[restricted]);
  assert.equal(await run(),0);
  const blocked=await add();
  await play(blocked,10);
  await q('update public.user_profiles set public_profile_blocked=true where user_id=$1',[blocked]);
  assert.equal(await run(),0);
  const staleEvidence=await add();
  await q(`update private.referral_pairs set account_created=now()-interval '8 days',
    evidence_through=now()-interval '7 days' where invitee=$1`,[staleEvidence]);
  const early=await add(), last=await add();
  for(let i=0;i<3;i++) await play(await add(),10);
  await q("update private.referral_pairs set check_at=now()-interval '2 days' where invitee=$1",[staleEvidence]);
  const events=[];
  const metrics=await runReferralSweep(begin,(...args)=>events.push(args));
  assert.ok(metrics.oldestDueMinutes>=2880);
  assert.deepEqual(metrics,{paid:0,failed:0,held:1,qualified:3,oldestDueMinutes:metrics.oldestDueMinutes});
  assert.deepEqual(events,[['referral_backlog_warning',{oldestDueMinutes:metrics.oldestDueMinutes}],
    ['referral_reconciliation_required',{held:1}],['referral_sweep',metrics]]);
  assert.ok(!JSON.stringify(events).includes(host));
  assert.equal((await q('select state from private.referral_pairs where invitee=$1',[staleEvidence]))[0].state,'held');
  assert.equal((await call(host)).rewarded,1);
  await q('delete from auth.users where id=$1',[staleEvidence]);
  if (realPostgres) {
    assert.equal(await run(),3);
    // Older uncommitted settlement outranks the later visible one.
    await begin(async tx=>{
      await play(early,10,1,(sql,args)=>tx.unsafe(sql,args));
      await play(last,10);
      assert.equal(await run(),0);
      assert.equal((await call(host)).monthUsed,4);
    });
  } else {
    await play(early,10);
    await play(last,10);
  }
  await q('update private.referral_settings set grants=false');
  assert.equal(await run(),0);
  assert.equal((await call(host)).monthUsed,5);
  assert.equal((await call(host)).inviteUrl,null);
  await call(null,{action:'intent',code},409);
  await q("update private.referral_settings set grants=true");
  await q("update private.referral_pairs set check_at=now()");
  if(realPostgres) assert.equal((await Promise.all([run(),run()])).reduce((a,b)=>a+b),1);
  else assert.deepEqual(await runReferralSweep(begin),{paid:4,failed:0,held:0,qualified:0,oldestDueMinutes:0});
  assert.equal((await q('select state from private.referral_pairs where invitee=$1',[early]))[0].state,'paid');
  assert.equal((await q('select state from private.referral_pairs where invitee=$1',[last]))[0].state,'capped');
  const summary=await call(host);
  assert.equal(summary.rewarded,5);
  assert.equal(summary.monthUsed,5);
  assert.equal(summary.earnedCh,5000);
  assert.equal(summary.inviteUrl,null);
  assert.ok(!JSON.stringify(summary).includes(one));
  assert.equal(Number((await q('select balance from public.chips_accounts where user_id=$1',[host]))[0].balance),5000);
  const [total]=await q('select count(*)::int n,sum(amount)::int balance from public.chips_entries');
  assert.equal(total.n,20);
  assert.equal(total.balance,0);
  await q('delete from auth.users where id=$1',[one]);
  assert.equal((await call(host)).monthUsed,5);
  await call(null,{action:'intent',code},409);
  const newCode=(await call(old)).inviteUrl.split('=')[1];
  await q("insert into private.referral_intents(digest,code) select lpad(n::text,64,'0'),$1 from generate_series(1,20) n",[newCode]);
  assert.equal((await call(old)).inviteUrl,null);
  await call(null,{action:'intent',code:newCode},409);
  await q("delete from private.referral_intents where code=$1",[newCode]);
  await q("insert into private.referral_intents(digest,code) select lpad(n::text,64,'0'),$1 from generate_series(1,5000) n",[code]);
  await call(null,{action:'intent',code:newCode},409);
});
