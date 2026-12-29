import './_setup/xp-test-env.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFile, mkdtemp, rm, appendFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { PGlite } from '@electric-sql/pglite';
import postgres from 'postgres';
import { postTransaction } from '../netlify/functions/_shared/chips-ledger.mjs';
import { dueInviters, evaluatePending, referralOrigin } from '../netlify/functions/_shared/poker-referrals.mjs';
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
create table public.poker_tables(id uuid primary key,stakes jsonb);
create table public.poker_actions(user_id uuid,table_id uuid,hand_id text,action_type text,meta jsonb);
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
  const files=['20261217010000_runtime_switches','20261221150000_runtime_switches_v2','20261229120000_poker_referrals'];
  const migration=(await Promise.all(files.map(name=>readFile(new URL('../supabase/migrations/'+name+'.sql',import.meta.url),'utf8')))).join('\n');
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

const states=async (q,ids)=>Object.fromEntries((await q('select invitee,state from private.referral_pairs where invitee=any($1::uuid[])',[ids]))
  .map(row=>[row.invitee,row.state]));

async function world(t) {
  const previous=process.env.CHIPS_ENABLED;
  t.after(()=>{if(previous===undefined) delete process.env.CHIPS_ENABLED; else process.env.CHIPS_ENABLED=previous;});
  process.env.CHIPS_ENABLED='1';
  const {q,begin,close}=await setup();
  t.after(close);
  const w={q,begin,open:true};
  w.account=async(email=randomUUID()+'@example.test',terms=true)=>{
    const id=randomUUID();
    await q('insert into auth.users(id,email) values($1,$2)',[id,email]);
    await q('insert into public.user_profiles(user_id) values($1)',[id]);
    if (terms) await w.accept(id,'a5');
    await q("insert into public.chips_accounts(user_id,account_type) values($1,'USER')",[id]);
    return id;
  };
  w.accept=(id,version)=>q("insert into private.profile_terms_receipts values('account',$1,$2,null)",[id,version]);
  w.host=await w.account();
  const handler=createReferralHandler({origin:'https://arcade.test',beginSql:begin,isSwitchEnabled:async()=>w.open,
    verify:async id=>({valid:true,userId:id}),allow:async()=>true});
  w.call=async(id,body,expected=200)=>{
    const res=await handler({httpMethod:body?'POST':'GET',headers:id?{authorization:'Bearer '+id}:{},body:JSON.stringify(body)});
    assert.equal(res.statusCode,expected,res.body);
    return JSON.parse(res.body);
  };
  w.add=async(terms=true)=>{
    const code=(await w.call(w.host)).inviteUrl.split('=')[1];
    const email=randomUUID()+'@example.test';
    const raw=await w.call(null,{action:'intent',code});
    const {ticket}=await w.call(null,{action:'prepare',ticket:raw.ticket,email});
    const id=await w.account(email,terms);
    await w.call(id,{action:'bind',ticket});
    return id;
  };
  // The same call as in the WS settlement. A hand counts only with a human action of that player.
  w.play=async(id,count,{source='human',start=1,table=randomUUID(),run=q}={})=>{
    let stored=0;
    for (let n=start;n<start+count;n++) {
      await run("insert into public.poker_actions values($1,$2,$3,'CALL',jsonb_build_object('source',$4::text))",[id,table,String(n),source]);
      const [row]=await run('select private.poker_record_settled_hand($1) as result',
        [JSON.stringify({tableId:table,handId:String(n),facts:[{userId:id}]})]);
      assert.deepEqual(row.result.errors,[]);
      stored+=row.result.referrals;
    }
    return stored;
  };
  w.grants=on=>q('update private.referral_settings set grants=$1',[on]);
  w.run=write=>begin(tx=>evaluatePending(tx,w.host,write));
  w.sweep=async()=>{
    await q('update private.referral_pairs set check_at=now()');
    return runReferralSweep(begin,()=>{});
  };
  w.balance=async id=>Number((await q("select balance from public.chips_accounts where user_id=$1",[id]))[0].balance);
  return w;
}

test('everything is off after installation and only a new account with its own ticket joins',async t=>{
  const w=await world(t), {q,call,host}=w;
  assert.deepEqual((await q("select enabled from private.feature_switches where name='poker_referrals'"))[0],{enabled:false});
  assert.deepEqual((await q('select grants from private.referral_settings'))[0],{grants:false});
  assert.equal((await q("select has_table_privilege('anon','private.referral_pairs','select') as exposed"))[0].exposed,false);
  w.open=false;
  assert.deepEqual(await call(null),{enabled:false});
  assert.deepEqual(await call(host),{enabled:false});
  await call(null,{action:'intent',code:'x'.repeat(22)},403);
  w.open=true;
  const old=await w.account();
  const code=(await call(host)).inviteUrl.split('=')[1];
  const email=randomUUID()+'@example.test';
  const raw=await call(null,{action:'intent',code});
  const {ticket}=await call(null,{action:'prepare',ticket:raw.ticket,email});
  await call(null,{action:'prepare',ticket,email:'wrong@example.test'},409);
  const bind={action:'bind',ticket};
  await call(host,bind,409);
  await call(old,bind,409);
  const id=await w.account(email);
  await call(await w.account(),bind,409);
  await call(id,bind);
  await call(id,bind);
  await call(old,bind,409);
  const second=await call(null,{action:'intent',code});
  await call(id,{action:'bind',ticket:second.ticket},409);
  await q("update private.referral_intents set expires_at=now()-interval '1 hour'");
  await call(await w.account(),{action:'bind',ticket:second.ticket},409);
  // Twenty open places per inviter and a global ceiling of tickets.
  await q("insert into private.referral_intents(digest,code) select lpad(n::text,64,'0'),$1 from generate_series(1,19) n",[code]);
  assert.equal((await call(host)).inviteUrl,null);
  await call(null,{action:'intent',code},409);
  const other=(await call(old)).inviteUrl.split('=')[1];
  await q("insert into private.referral_intents(digest,code) select lpad(n::text,64,'0'),$1 from generate_series(20,5000) n",[code]);
  await call(null,{action:'intent',code:other},409);
});

test('ten settled hands with an own human action pay both players once and together',async t=>{
  const w=await world(t), {q,call,host,run}=w;
  await w.grants(true);
  const one=await w.add();
  assert.equal(await w.play(one,12,{source:'bot'}),0);
  assert.equal(await w.play(host,3),0);
  const table=randomUUID();
  assert.equal(await w.play(one,9,{table}),9);
  assert.equal(await w.play(one,9,{table}),0);
  // Play history disappears after a short time. The stored hands must be enough.
  await q('delete from public.poker_actions');
  assert.equal((await w.sweep()).paid,0);
  assert.equal(await w.play(one,3,{table,start:10}),1);
  let legs=0;
  await assert.rejects(run(async options=>{
    if (++legs===2) throw new Error('injected');
    return postTransaction(options);
  }),/injected/);
  assert.equal((await q('select count(*)::int as n from public.chips_transactions'))[0].n,0);
  assert.deepEqual(await w.sweep(),{qualified:1,paid:1,held:0,failed:0});
  assert.equal((await w.sweep()).paid,0);
  assert.deepEqual([await w.balance(host),await w.balance(one)],[1000,500]);
  const [total]=await q('select count(*)::int as n,sum(amount)::int as balance from public.chips_entries');
  assert.deepEqual(total,{n:4,balance:0});
  const [notice]=(await call(one)).notices;
  assert.equal(notice.amount,500);
  w.open=false;
  const paused=await call(host);
  assert.deepEqual([paused.inviteUrl,paused.rewarded,paused.earnedCh],[null,1,1000]);
  assert.ok(!JSON.stringify(paused).includes(one));
  const ack={action:'ack',ids:[notice.id]};
  await call(null,ack,401);
  await call(host,ack);
  assert.equal((await call(one)).notices.length,1);
  await call(one,ack);
  assert.equal((await call(one)).notices.length,0);
  // A deleted account keeps the ledger and never frees the used place.
  await q('delete from auth.users where id=$1',[one]);
  assert.equal((await call(host)).monthUsed,1);
});

test('hands and Terms count only inside the 14 days, a pause or new Terms only delays the award',async t=>{
  const w=await world(t), {q,run}=w;
  const late=await w.add(), noTerms=await w.add(false), blocked=await w.add(), paused=await w.add(), edge=await w.add();
  const age=(id,interval)=>q(`update private.referral_pairs set account_created=now()-interval '15 days',
    verified_at=now()-interval '15 days',bound_at=now()-interval '15 days',deadline=now()-$2::interval where invitee=$1`,[id,interval]);
  await w.play(edge,9);
  await age(edge,'1 minute');
  assert.equal(await w.play(edge,1,{start:10}),0);
  await w.play(late,9);
  await age(late,'1 hour');
  await w.play(noTerms,10);
  await w.play(blocked,10);
  await q("update public.chips_accounts set poker_access_override='FORCE_RESTRICTED' where user_id=$1",[blocked]);
  await w.play(paused,10);
  assert.equal((await run()).qualified,1);
  // Waiting for Terms or for awards must not keep this inviter at the front of the queue.
  assert.equal((await q(dueInviters)).length,0);
  assert.deepEqual(await states(q,[late,noTerms,blocked,paused,edge]),
    {[late]:'expired',[noTerms]:'tracking',[blocked]:'disqualified',[paused]:'qualified',[edge]:'tracking'});
  await q('update private.referral_hands set settled_at=now()-interval \'2 hours\'');
  await age(noTerms,'1 hour');
  await w.accept(noTerms,'a5');
  await w.grants(true);
  process.env.CHIPS_ENABLED='0';
  assert.equal((await run()).paid,0);
  process.env.CHIPS_ENABLED='1';
  assert.equal((await states(q,[noTerms]))[noTerms],'expired');
  await q("update private.profile_terms_policy set version='a6'");
  await w.accept(w.host,'a6');
  assert.equal((await run()).paid,0);
  await w.accept(paused,'a6');
  assert.equal((await run()).paid,1);
});

test('the first five of the UTC month take the places, later ones are closed at once and a lone receipt is held',async t=>{
  const w=await world(t), {q,run,call,host}=w;
  const prior=await w.add();
  await w.play(prior,10);
  const start="(date_trunc('month',now() at time zone 'UTC') at time zone 'UTC')";
  await q(`update private.referral_pairs set account_created=${start}-interval '2 days',verified_at=${start}-interval '2 days',
    bound_at=${start}-interval '2 days',deadline=${start}+interval '12 days'`);
  await q(`update private.referral_hands set settled_at=${start}-interval '1 second'`);
  await q(`update private.profile_terms_receipts set accepted_at=${start}-interval '2 days'`);
  const ids=[];
  for (let i=0;i<7;i++) ids.push(await w.add());
  const [absent,odd,third,fourth,fifth,sixth,idle]=ids;
  for (const id of [absent,odd,third,fourth,fifth,sixth]) await w.play(id,10);
  await q("update private.profile_terms_policy set version='a6'");
  for (const id of [host,prior,odd,third,fourth,fifth,sixth]) await w.accept(id,'a6');
  // Awards are paused: the places are still given in order, and the sixth player does not wait for them.
  assert.deepEqual(await run(),{qualified:6,paid:0,held:0});
  assert.equal((await states(q,[sixth]))[sixth],'capped');
  assert.equal((await call(host)).monthUsed,5);
  assert.equal((await call(host)).inviteUrl,null);
  assert.equal((await q('select month_utc<date_trunc(\'month\',now() at time zone \'UTC\') as before from private.referral_pairs where invitee=$1',[prior]))[0].before,true);
  await q(`insert into public.chips_transaction_idempotency(idempotency_key)
    select 'referral:v1:'||id||':invitee' from private.referral_pairs where invitee=$1`,[odd]);
  await w.grants(true);
  // Neither the absent player nor the held award stops the others.
  if (realPostgres) {
    const results=await Promise.allSettled([run(),run()]);
    assert.equal(results.reduce((sum,row)=>sum+(row.value?.paid||0),0),4);
  } else assert.deepEqual(await run(),{qualified:0,paid:4,held:1});
  assert.deepEqual(await states(q,ids),{[absent]:'qualified',[odd]:'held',[third]:'paid',[fourth]:'paid',[fifth]:'paid',
    [sixth]:'capped',[idle]:'tracking'});
  assert.equal(await w.balance(host),4000);
  await w.play(idle,10);
  await run();
  assert.equal((await states(q,[idle]))[idle],'capped');
  // A removed account that was never paid gives its place back.
  await q('delete from auth.users where id=$1',[absent]);
  assert.equal((await call(host)).monthUsed,4);
  if (realPostgres) {
    // The worker and a table settlement never wait for each other's rows.
    const next=await w.add();
    await w.begin(async tx=>{
      await evaluatePending(tx,host);
      assert.equal(await w.play(next,1),1);
    });
  }
});
