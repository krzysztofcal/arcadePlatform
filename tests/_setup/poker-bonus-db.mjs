import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFile, mkdtemp, rm, appendFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';
import postgres from 'postgres';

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

export const realPostgres=process.env.REFERRAL_TEST_POSTGRES==='1';
export async function bonusDatabase(extraSchema = "", extraFiles = []) {
  const files=['20261217010000_runtime_switches','20261221150000_runtime_switches_v2','20261229120000_poker_referrals',...extraFiles];
  const migration=(await Promise.all(files.map(name=>readFile(new URL('../../supabase/migrations/'+name+'.sql',import.meta.url),'utf8')))).join('\n');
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
      await db.unsafe(schema+extraSchema+migration);
      return {begin:fn=>db.begin(fn), q:(s,p)=>db.unsafe(s,p),close};
    } catch (e) { await close(); throw e; }
  }
  const db=new PGlite();
  await db.exec(schema+extraSchema+migration);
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
