import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PGlite } from '@electric-sql/pglite';
const USER='11111111-1111-4111-8111-111111111111', OTHER='22222222-2222-4222-8222-222222222222';
const REQUEST='33333333-3333-4333-8333-333333333333', TABLE='44444444-4444-4444-8444-444444444444';
process.env.ACCOUNT_DELETION_ENABLED='1';
process.env.XP_TEST_MODE='1';
process.env.XP_KEY_NS='kcswh:stage:xp:v3';
process.env.XP_REDIS_ENV='stage';
process.env.XP_REDIS_VERSION='3';
let db;
after(async()=> { delete process.env.ACCOUNT_DELETION_ENABLED; await db?.close(); });
async function fixture(balance=75) {
  if (!db) {
    db=new PGlite();
    await db.exec(`create role anon; create role authenticated; create role service_role;
      create table bonus_campaigns(id uuid primary key,created_by uuid);
      create table bonus_campaign_eligible_users(campaign_id uuid,user_id uuid,created_by uuid);
      create table bonus_claims(campaign_id uuid,user_id uuid);
      create table user_profiles(user_id uuid,avatar_key text);
      create table favorites(user_id uuid);
      create table profile_avatar_uploads(id uuid primary key,user_id uuid,source_path text);
      create schema auth; create table auth.users(id uuid primary key,created_at timestamptz default now(),email text default 'same@example.test'); create function auth.uid() returns uuid language sql as $$select null::uuid$$;
      create table chips_accounts(id uuid primary key default gen_random_uuid(), user_id uuid references auth.users(id),
        account_type text not null, system_key text, status text not null default 'active', balance bigint not null default 0,
        next_entry_seq bigint not null default 1, unique(user_id,account_type), unique(system_key),
        constraint chips_accounts_user_or_system_key check((account_type='USER' and user_id is not null and system_key is null) or (account_type<>'USER' and user_id is null and system_key is not null)),
        constraint chips_accounts_user_system_exclusive check((account_type='USER' and user_id is not null and system_key is null) or (account_type<>'USER' and user_id is null and system_key is not null)));
      create table chips_transactions(id uuid primary key default gen_random_uuid(), reference text, description text, metadata jsonb, idempotency_key text unique,
        payload_hash text, tx_type text, user_id uuid, created_by uuid, created_at timestamptz default now());
      create table chips_entries(id bigint generated always as identity, transaction_id uuid references chips_transactions(id),
        account_id uuid references chips_accounts(id), amount bigint, metadata jsonb, entry_seq bigint default 1);
      create table chips_transaction_idempotency(idempotency_key text primary key, transaction_id uuid, payload_hash text, tx_type text, user_id uuid,
        transaction_created_at timestamptz, replay_transaction jsonb, replay_entries jsonb, replay_completed_at timestamptz, created_at timestamptz default now());
      create function test_registry() returns trigger language plpgsql as $$begin
        insert into chips_transaction_idempotency(idempotency_key,transaction_id,payload_hash,tx_type,user_id,transaction_created_at)
        values(new.idempotency_key,new.id,new.payload_hash,new.tx_type,new.user_id,new.created_at); return new; end$$;
      create trigger test_registry after insert on chips_transactions for each row execute function test_registry();
      create function raise_insufficient_funds() returns boolean language plpgsql as $$begin raise exception 'insufficient'; end$$;
      create table poker_tables(id uuid primary key,created_by uuid,status text,lifecycle_kind text,managed_profile_key text,last_activity_at timestamptz,updated_at timestamptz,
        max_players int default 6,stakes jsonb,buy_in bigint default 100,created_at timestamptz,rotation_due_at timestamptz);
      create table poker_seats(table_id uuid,user_id uuid,seat_no int,status text,is_bot boolean,stack bigint,bot_profile text,leave_after_hand boolean default false);
      create table poker_actions(id uuid default gen_random_uuid(),table_id uuid,version bigint,user_id uuid,action_type text,amount bigint,hand_id text,request_id text,phase_from text,phase_to text,meta jsonb);
      create table poker_requests(table_id uuid,user_id uuid,request_id text,kind text,result_json jsonb,created_at timestamptz default now(),unique(table_id,user_id,request_id,kind));
      create table poker_state(table_id uuid primary key,state jsonb,version bigint default 1,updated_at timestamptz default now());`);
    await db.exec(await readFile(new URL('../supabase/migrations/20261011200000_poker_single_player_table_flag.sql',import.meta.url),'utf8'));
    await db.exec(await readFile(new URL('../supabase/manual/1117-account-deletion-requests-v2.sql',import.meta.url),'utf8'));
    await db.exec(await readFile(new URL('../supabase/manual/1117-account-deletion-wallet-retirement-v2.sql',import.meta.url),'utf8'));
    await db.exec(await readFile(new URL('../supabase/manual/1117-account-deletion-avatar-tracking-v2.sql',import.meta.url),'utf8'));
    await db.exec(await readFile(new URL('../supabase/migrations/20261019170000_account_avatar_manifest_guards.sql',import.meta.url),'utf8'));
    await db.exec(await readFile(new URL('../supabase/migrations/20261020082604_account_avatar_mvp_closure.sql',import.meta.url),'utf8'));
    await db.exec(await readFile(new URL('../supabase/migrations/20261020094224_account_avatar_reconciliation.sql',import.meta.url),'utf8'));
    await db.exec(await readFile(new URL('../supabase/migrations/20261022091126_account_avatar_known_capability_policy.sql',import.meta.url),'utf8'));
    await db.exec(`alter table bonus_campaigns add column max_total_claims bigint;
      alter table bonus_claims add column transaction_id uuid;
      create table private.bonus_campaign_paid_totals(campaign_id uuid primary key,paid_count bigint);
      create table private.account_reward_config(id boolean);
      create table private.account_reward_identities(identity_key text);
      create table private.account_reward_payouts(identity_key text);`);
    await db.exec(await readFile(new URL('../supabase/migrations/20261020190000_account_bonus_uuid_policy.sql',import.meta.url),'utf8'));
    await db.exec('alter table public.profile_avatar_uploads enable trigger account_avatar_manifest_guard_v3');
  }
  await db.exec('truncate chips_entries,chips_transactions,chips_transaction_idempotency,chips_accounts,account_deletion_requests,poker_seats,poker_state,poker_requests,auth.users cascade');
  await db.query('insert into auth.users values($1),($2)',[USER,OTHER]);
  await db.query("insert into chips_accounts(user_id,account_type,balance) values($1,'USER',$2)",[USER,balance]);
  await db.exec("insert into chips_accounts(account_type,system_key,balance) values('SYSTEM','GENESIS',0)");
  await db.query(`insert into account_deletion_requests(request_id,old_user_id,status,phase,accepted_at,lease_until,lease_generation,progress)
    values($1,$2,'PROCESSING','burn',now(),now()+interval '120 seconds',1,'{"poker":{"done":true}}')`,[REQUEST,USER]);
  const adapt=client=>{
    const tx=async(strings,...values)=> (await client.query(strings.reduce((q,s,i)=>q+(i?'$'+i:'')+s,''),values)).rows;
    tx.unsafe=async(sql,params=[])=> (await client.query(sql,params)).rows; return tx;
  };
  const begin=fn=>db.transaction(client=>fn(adapt(client)));
  return {begin};
}

const {
 createAccountDeletionRuntime,cleanupDeletionPoker,projectDeletionPokerState,repairCompletedDeletionPoker,
 createDeletionPokerCoordinator,assertDeletionPokerAbsent,pokerPrivacyStateSha256,parsePokerRepairManifest
}=await import('../ws-server/poker/runtime/account-deletion.mjs');
const {requestDeletion,advanceDeletion,deleteAuthUser}=await import('../shared/account-deletion.mjs');
const {executePokerLeave,finalizeDeferredLeavesAfterSettlement}=await import('../shared/poker-domain/leave.mjs');
const {materializeShowdownAndPayout}=await import('../netlify/functions/_shared/poker-materialize-showdown.mjs');
const {awardPotsAtShowdown}=await import('../netlify/functions/_shared/poker-payout.mjs');
const {computeShowdown}=await import('../netlify/functions/_shared/poker-showdown.mjs');
const {cleanupDeletionAvatars}=await import('../shared/account-deletion-storage.mjs');
const {__createMemoryStoreForTests,guardedUserMutation,blockRedisIdentity,cleanupRedisIdentity}=await import('../netlify/functions/_shared/store-upstash.mjs');
const {createXpLedgerKeys}=await import('../netlify/functions/_shared/xp-ledger.mjs');
const {createHash}=await import('node:crypto');

test('deletion Leave retains audit metadata and recovers committed cashout reload before one BURN', async(t)=>{
  const {createDeletionPokerLeave,createDeletionPokerCoordinator}=await import('../ws-server/poker/runtime/account-deletion.mjs');
  const {createTableManager}=await import('../ws-server/poker/table/table-manager.mjs');
  const {buildBootstrappedPokerState}=await import('../ws-server/poker/engine/poker-engine.mjs');
  const {deriveDeterministicRuntimeHandState}=await import('../ws-server/poker/shared/runtime-hand-state.mjs');
  const {createPersistedStateWriter}=await import('../ws-server/poker/persistence/persisted-state-writer.mjs');
  const {buildStateSnapshotPayload}=await import('../ws-server/poker/read-model/state-snapshot.mjs');
  const {begin}=await fixture(75);
  const TABLE='88888888-8888-4888-8888-888888888888';
  t.after(async()=>{
    for(const table of ['poker_hole_cards','poker_actions','poker_state','poker_seats'])
      await db.query(`delete from ${table} where table_id=$1`,[TABLE]);
    await db.query('delete from poker_tables where id=$1',[TABLE]);
  });
  const BOT='77777777-7777-4777-8777-777777777777';
  await db.exec(`create table if not exists poker_hole_cards(table_id uuid,hand_id text,user_id uuid,cards jsonb,primary key(table_id,hand_id,user_id));
    create unique index if not exists deletion_test_settlement on poker_actions(table_id,hand_id)
    where hand_id is not null and btrim(hand_id)<>'' and action_type='HAND_SETTLED'`);
  await db.query("insert into poker_tables(id,status,lifecycle_kind,is_single_player) values($1,'OPEN','STANDARD',false) on conflict(id) do update set status='OPEN'",[TABLE]);
  await db.query("insert into chips_accounts(account_type,system_key,balance) values('ESCROW',$1,300),('SYSTEM','POKER_BOT_BANKROLL_100',0)",['POKER_TABLE:'+TABLE]);
  const ids=[USER,OTHER,BOT],starts=Object.fromEntries(ids.map(id=>[id,100]));
  const core={version:1,roomId:TABLE,maxSeats:3,members:ids.map((userId,i)=>({userId,seat:i+1})),
    seats:Object.fromEntries(ids.map((id,i)=>[id,i+1])),publicStacks:starts,
    seatDetailsByUserId:Object.fromEntries(ids.map(id=>[id,{isBot:id!==USER}]))};
  const initial={...buildBootstrappedPokerState({tableId:TABLE,coreState:core,dealerSeatNo:1,startingStacks:starts,handVersion:1}),tableId:TABLE};
  const {deck,holeCardsByUserId,...stored}=initial;
  await db.query('insert into poker_state(table_id,version,state) values($1,1,$2)',[TABLE,stored]);
  for(const [i,id] of ids.entries())await db.query("insert into poker_seats values($1,$2,$3,'ACTIVE',$4,$5)",[TABLE,id,i+1,id!==USER,initial.stacks[id]]);
  await db.exec("update account_deletion_requests set phase='poker',status='PENDING',lease_until=null,progress='{}'");
  const manager=createTableManager({defaultBuyIn:100,maxSeats:3});
  const install=row=>manager.restoreTableFromPersisted(TABLE,{tableMeta:{buyIn:100},tableStatus:'OPEN',presenceByUserId:new Map(),
    coreState:{...core,version:Number(row.version),pokerState:{...row.state,...deriveDeterministicRuntimeHandState(row.state)},
      members:core.members.filter(m=>row.state.stacks?.[m.userId]!=null&&!row.state.leftTableByUserId?.[m.userId]),
      seats:Object.fromEntries(core.members.filter(m=>row.state.stacks?.[m.userId]!=null&&!row.state.leftTableByUserId?.[m.userId]).map(m=>[m.userId,m.seat]))}});
  assert.equal(install({version:1,state:stored}).ok,true);
  let failReload=false,reloads=0,leaveCalls=0;
  const coordination=createDeletionPokerCoordinator({enqueue:async(_id,run)=>run(),
    block:id=>manager.blockTableMutations(id),unblock:id=>manager.unblockTableMutations(id),
    restore:async()=>{reloads++;if(failReload)return {ok:false};return install((await db.query('select version,state from poker_state where table_id=$1',[TABLE])).rows[0]);}});
  const leave=createDeletionPokerLeave({coordinate:coordination.coordinate,
    executeLeave:async input=>{
      leaveCalls++;
      const result=await executePokerLeave({...input,beginSql:begin,includeState:true,klog:()=>{},runPostLeaveBotAutoplay:false,hasConnectedHumanPresence:()=>true});
      assert.equal(JSON.stringify(result).includes('handStartStacksByUserId'),false);
      return result;
    }});
  let loseBurnResult=true;
  const sqlErrors=[];
  const runtime=createAccountDeletionRuntime({beginSql:async fn=>{
    const result=await begin(fn).catch(error=>{sqlErrors.push(error.message);throw error;});
    if(result?.receipt&&loseBurnResult){loseBurnResult=false;throw new Error('lost committed BURN response');}
    return result;
  },env:{ACCOUNT_DELETION_ENABLED:'1'},klog:()=>{},
    leaveFromTable:leave,coordinatePokerPrivacy:coordination.coordinate,resyncPokerPrivacy:coordination.resync});
  const advance=async()=>{
    await db.query("update account_deletion_requests set next_attempt_at=now()-interval '1 second' where request_id=$1",[REQUEST]);
    return advanceDeletion({beginSql:begin,requestId:REQUEST,steps:runtime.steps});
  };
  assert.equal((await advance()).waiting,true);
  let state=manager.persistedPokerState(TABLE);
  assert.deepEqual(state.handStartStacksByUserId,starts);
  assert.equal(state.leftTableByUserId[USER],true);
  const writeLogs=[];
  const writer=createPersistedStateWriter({beginSql:begin,env:{SUPABASE_DB_URL:'postgres://fixture.invalid/db',ACCOUNT_DELETION_ENABLED:'1'},klog:(kind,data)=>writeLogs.push({kind,...data})});
  for(let step=0;state.phase!=='SETTLED'&&step<20;step++){
    const version=manager.tableSnapshot(TABLE,OTHER).stateVersion;
    const acted=manager.applyAction({tableId:TABLE,handId:state.handId,userId:state.turnUserId,
      action:Number(state.toCallByUserId[state.turnUserId]||0)>0?'CALL':'CHECK',requestId:'deletion-bot-'+step});
    assert.equal(acted.accepted,true);
    state=manager.persistedPokerState(TABLE);
    assert.equal(Number((await db.query('select version from poker_state where table_id=$1',[TABLE])).rows[0].version),version,JSON.stringify({step,version,persistedVersion:manager.persistedStateVersion(TABLE)}));
    const persisted=await writer.writeMutation({tableId:TABLE,expectedVersion:version,nextState:state});
    assert.equal(persisted.ok,true,JSON.stringify(persisted));
    assert.equal(writeLogs.some(log=>log.kind.endsWith('_failed')),false,JSON.stringify(writeLogs));
    assert.equal(persisted.newVersion,version+1,JSON.stringify(persisted));
    manager.setPersistedStateVersion(TABLE,persisted.newVersion);
    for(const userId of [OTHER,'observer'])assert.equal(JSON.stringify(buildStateSnapshotPayload({tableSnapshot:manager.tableSnapshot(TABLE,userId),userId})).includes('handStartStacksByUserId'),false);
  }
  assert.equal(state.phase,'SETTLED');
  const audit=(await db.query("select meta from poker_actions where table_id=$1 and hand_id=$2 and action_type='HAND_SETTLED'",[TABLE,state.handId])).rows[0].meta;
  assert.equal(audit.integrity.status,'OK');assert.deepEqual(audit.integrity.flags,[]);
  assert.equal(audit.integrity.startingStackTotal,300);assert.equal(audit.integrity.endingStackTotal,300);
  // Commit real cashout, then lose the reload. The table must remain fenced.
  failReload=true;
  assert.equal((await advance()).retryable,true);
  assert.equal(manager.isTableMutationBlocked(TABLE),true);
  assert.equal((await db.query("select count(*)::int n from poker_seats where user_id=$1 and status in ('ACTIVE','WAITING_NEXT_HAND')",[USER])).rows[0].n,0);
  const cashoutsBefore=(await db.query("select count(*)::int n from chips_transactions where tx_type='TABLE_CASH_OUT'")).rows[0].n;
  assert.equal((await db.query("select balance::int n from chips_accounts where user_id=$1",[USER])).rows[0].n,175);
  assert.equal((await db.query('select status,phase from account_deletion_requests')).rows[0].status,'RETRY');
  assert.equal((await advance()).retryable,true);
  assert.equal((await db.query("select count(*)::int n from chips_transactions where tx_type='BURN'")).rows[0].n,0);
  failReload=false;
  assert.equal((await advance()).advanced,true,'resync must run even after the owner disappears from SQL poker scan');
  assert.equal(manager.isTableMutationBlocked(TABLE),false);
  assert.equal(leaveCalls,2,'recovery reload must not run financial Leave again');
  assert.equal(reloads,4);
  assert.equal((await db.query("select count(*)::int n from chips_transactions where tx_type='TABLE_CASH_OUT'")).rows[0].n,cashoutsBefore);
  assert.equal((await advance()).retryable,true); // lose the real BURN response after commit
  const burnRetry=await advance();
  assert.equal(burnRetry.advanced,true,JSON.stringify({burnRetry,sqlErrors,request:(await db.query('select status,phase,error_code,progress from account_deletion_requests')).rows[0]})); // durable retirement receipt replays
  assert.equal((await db.query("select count(*)::int n from chips_transactions where tx_type='BURN'")).rows[0].n,1);
  assert.equal((await db.query("select amount::int n from chips_entries e join chips_transactions t on t.id=e.transaction_id where t.tx_type='BURN' and amount<0")).rows[0].n,-175);
  assert.equal((await db.query("select balance::int n from chips_accounts where system_key=$1",['POKER_TABLE:'+TABLE])).rows[0].n,200);
  assert.equal((await db.query('select sum(amount)::int n from chips_entries')).rows[0].n,0);
  assert.equal((await db.query('select count(*)::int n from auth.users where id=$1',[USER])).rows[0].n,1,'Auth remains last, not called by this regression');
});

test('Leave that ends a hand rolls back SETTLED, cashout, seats and request when HAND_SETTLED is not written',async(t)=>{
  const {maybeWriteSettlementAudit}=await import('../ws-server/poker/persistence/persisted-state-writer.mjs');
  const {begin}=await fixture(75);
  await db.exec('delete from account_deletion_requests'); // ordinary Leave, no deletion in progress
  const TABLE='99999999-9999-4999-8999-999999999999',BOT2='55555555-5555-4555-8555-555555555555',BOT3='66666666-6666-4666-8666-666666666666';
  t.after(async()=>{
    for(const table of ['poker_actions','poker_state','poker_seats','poker_requests'])await db.query(`delete from ${table} where table_id=$1`,[TABLE]);
    await db.query('delete from poker_tables where id=$1',[TABLE]);
  });
  await db.exec(`create table if not exists poker_hole_cards(table_id uuid,hand_id text,user_id uuid,cards jsonb,primary key(table_id,hand_id,user_id));
    create unique index if not exists deletion_test_settlement on poker_actions(table_id,hand_id)
    where hand_id is not null and btrim(hand_id)<>'' and action_type='HAND_SETTLED'`);
  await db.query("insert into poker_tables(id,status,lifecycle_kind,is_single_player) values($1,'OPEN','STANDARD',false)",[TABLE]);
  await db.query("insert into chips_accounts(account_type,system_key,balance) values('ESCROW',$1,400)",['POKER_TABLE:'+TABLE]);
  // Earlier folds leave one bot against the leaving human; Leave ends the hand by fold.
  const seats=[{userId:OTHER,seatNo:1},{userId:BOT2,seatNo:2,isBot:true},{userId:BOT3,seatNo:3,isBot:true},{userId:USER,seatNo:4}];
  const per=values=>Object.fromEntries(seats.map(({userId},i)=>[userId,values[i]]));
  const state={tableId:TABLE,phase:'PREFLOP',handId:'leave-ends-hand',handSeed:'leave-ends-hand-seed',seats,
    handSeats:seats.map(({userId,seatNo})=>({userId,seatNo})),stacks:per([112,96,94,94]),handStartStacksByUserId:per([112,96,96,96]),
    potTotal:4,sidePots:[],leftTableByUserId:{},foldedByUserId:per([true,true,false,false]),actedThisRoundByUserId:per([true,true,false,true]),
    betThisRoundByUserId:per([0,0,2,2]),toCallByUserId:per([0,0,0,0]),contributionsByUserId:per([0,0,2,2]),
    currentBet:2,communityDealt:0,community:[],turnUserId:BOT3};
  await db.query('insert into poker_state(table_id,version,state) values($1,7,$2)',[TABLE,state]);
  for(const seat of seats)await db.query("insert into poker_seats values($1,$2,$3,'ACTIVE',$4,$5)",[TABLE,seat.userId,seat.seatNo,!!seat.isBot,state.stacks[seat.userId]]);
  const snapshot=async()=>(await db.query(`select
    (select row_to_json(s) from (select version,state from poker_state where table_id=$1) s) as state,
    (select json_agg(row_to_json(a) order by account_type,system_key) from (select account_type,system_key,balance from chips_accounts) a) as accounts,
    (select count(*)::int from chips_transactions) as transactions,(select count(*)::int from chips_entries) as entries,
    (select json_agg(row_to_json(p) order by seat_no) from (select user_id,seat_no,status,is_bot,stack from poker_seats where table_id=$1) p) as seats,
    (select count(*)::int from poker_requests where table_id=$1) as requests,
    (select count(*)::int from poker_actions where table_id=$1) as actions`,[TABLE])).rows[0];
  const before=await snapshot();
  const leave=writeSettlementAudit=>executePokerLeave({beginSql:begin,tableId:TABLE,userId:USER,requestId:'leave-ends-hand',
    klog:()=>{},runPostLeaveBotAutoplay:false,writeSettlementAudit});
  // The real writer inserts HAND_SETTLED after the SETTLED write; a later throw or a skipped
  // (also alreadyApplied) result must undo both.
  for(const outcome of [()=>{throw new Error('audit_insert_failed');},()=>({ok:true,skipped:true,alreadyApplied:true})]){
    let reached=null;
    await assert.rejects(leave(async input=>{
      const written=await maybeWriteSettlementAudit(input);
      const [row]=await input.tx.unsafe('select version,state->>\'phase\' as phase from poker_state where table_id=$1',[TABLE]);
      reached={written:written.ok===true&&!written.skipped,version:Number(row.version),phase:row.phase};
      return outcome();
    }),/audit_insert_failed|settlement_audit_unavailable/);
    assert.deepEqual(reached,{written:true,version:8,phase:'SETTLED'});
    assert.deepEqual(await snapshot(),before);
  }
  // Control: with the real writer the same Leave commits.
  const result=await leave(maybeWriteSettlementAudit);
  assert.equal(result.cashedOut,94);
  assert.equal((await db.query("select balance::int n from chips_accounts where user_id=$1",[USER])).rows[0].n,75+94);
  assert.equal((await db.query("select count(*)::int n from poker_actions where table_id=$1 and action_type='HAND_SETTLED'",[TABLE])).rows[0].n,1);
  const committed=(await db.query('select state from poker_state where table_id=$1',[TABLE])).rows[0].state;
  assert.equal(committed.phase,'SETTLED');assert.deepEqual(committed.stacks,{[OTHER]:112,[BOT2]:96,[BOT3]:98});
  // Idempotent retries never reach the writer: the stored request replays, and a new request sees SETTLED (not live).
  const writerMustNotRun=async()=>{throw new Error('writer_must_not_run');};
  assert.deepEqual(await leave(writerMustNotRun),result);
  const retried=await executePokerLeave({beginSql:begin,tableId:TABLE,userId:USER,requestId:'leave-ends-hand-retry',
    klog:()=>{},runPostLeaveBotAutoplay:false,writeSettlementAudit:writerMustNotRun});
  assert.equal(retried.ok,true);assert.equal(retried.cashedOut,0);
  assert.equal((await db.query("select balance::int n from chips_accounts where user_id=$1",[USER])).rows[0].n,75+94);
});

test('local request → all-in showdown/side-pot → real cashout+BURN → indexed cleanup → official Auth delete, restart/retry',async t=>{
  const {begin}=await fixture(75);
  await db.exec('delete from account_deletion_requests');
  await db.query('insert into poker_tables(id,status) values($1,\'OPEN\')',[TABLE]);
  await db.query("insert into chips_accounts(account_type,system_key,balance) values('ESCROW',$1,300)",['POKER_TABLE:'+TABLE]);
  const seats=[{userId:USER,seatNo:1},{userId:OTHER,seatNo:2}];
  const community=[{r:2,s:'C'},{r:7,s:'D'},{r:9,s:'H'},{r:11,s:'S'},{r:3,s:'C'}];
  const state={tableId:TABLE,phase:'RIVER',handId:'local-hand',handSeed:'local-fixture-seed',community,communityDealt:5,pot:300,
    seats,handSeats:seats,stacks:{[USER]:0,[OTHER]:0},dealerSeatNo:1,turnUserId:null,currentBet:0,
    contributionsByUserId:{[USER]:100,[OTHER]:200},allInByUserId:{[USER]:true,[OTHER]:true},
    foldedByUserId:{[USER]:false,[OTHER]:false},leftTableByUserId:{[USER]:false,[OTHER]:false},
    actedThisRoundByUserId:{[USER]:true,[OTHER]:true},toCallByUserId:{[USER]:0,[OTHER]:0},betThisRoundByUserId:{[USER]:0,[OTHER]:0}};
  await db.query('insert into poker_state(table_id,state) values($1,$2)',[TABLE,state]);
  await db.query("insert into poker_seats values($1,$2,1,'ACTIVE',false,0),($1,$3,2,'ACTIVE',false,0)",[TABLE,USER,OTHER]);
  const namespace=process.env.XP_KEY_NS,keys=createXpLedgerKeys({namespace}),store=__createMemoryStoreForTests();
  const epochKey=namespace+':lifecycle:epoch';await store.set(epochKey,'fixture-epoch');
  for(const id of [USER,OTHER])await guardedUserMutation({store,userId:id,key:keys.profile(id),value:'private fixture',operation:'set',beginSql:begin});
  // Production identifiers are fixtures. Both HTTP adapters are injected below.
  const credentials = await mkdtemp(join(tmpdir(), 'auth0-worker-'));
  t.after(() => rm(credentials, {recursive:true, force:true}));
  await writeFile(join(credentials,'arcade-auth0-deletion'), 'x'.repeat(32)+'\n'+'y'.repeat(64)+'\n', {mode:0o400});
  const domain='dev-v3trcqzgd3b2xceh.eu.auth0.com', issuer='https://'+domain+'/';
  const env={ACCOUNT_DELETION_ENABLED:'1',SUPABASE_URL:'https://otbqfijerkieoxwpxjnm.supabase.co',SUPABASE_SERVICE_ROLE_KEY:'fixture-only',
    SUPABASE_DB_URL:'postgresql://role.otbqfijerkieoxwpxjnm@aws-0-eu-west-3.pooler.supabase.com/postgres',
    AUTH_FACEBOOK_AUTH0_ISSUER:issuer,AUTH_FACEBOOK_AUTH0_STAGE_RETIRED:domain,
    CREDENTIALS_DIRECTORY:credentials,
    UPSTASH_REDIS_REST_URL:'https://local-redis.invalid',ACCOUNT_DELETION_AVATAR_TRACKING_MARKER:'fixture'};
  await db.query('update account_deletion_release set redis_cutover=$1',[{namespace,epoch:'fixture-epoch',endpoint_hash:createHash('sha256').update(env.UPSTASH_REDIS_REST_URL).digest('hex'),writers_drained:true,legacy_xp_reset_verified:true,manifest_hash:'f'.repeat(64)}]);
  await db.exec("insert into private.avatar_tracking_cutover(marker,cutover_at,legacy_inventory_verified,upload_bucket,public_bucket) values('fixture',now()-interval '1 day',true,'profile-avatar-uploads','profile-avatars')");
  const request=await begin(tx=>requestDeletion(tx,USER));
  const identity={provider:'custom:auth0-facebook',id:'facebook|12345',user_id:USER};
  await db.exec('create table auth.identities(user_id uuid references auth.users(id) on delete cascade,provider text,provider_id text,identity_data jsonb)');
  await db.query('insert into auth.identities values ($1,$2,$3,$4)',[USER,identity.provider,identity.id,{iss:issuer,sub:identity.id}]);
  let leaveCalls=0,authCalls=0,disconnected=0,authPresent=true,auth0Calls=0;
  let prematureAbsence=true;
  const auth0Fetch=async(url,options)=>{
    assert.equal(options.redirect,'error');
    if(url===issuer+'oauth/token'){
      assert.deepEqual(JSON.parse(options.body),{client_id:'x'.repeat(32),client_secret:'y'.repeat(64),
        grant_type:'client_credentials',audience:issuer+'api/v2/',scope:'delete:users'});
      return Response.json({token_type:'Bearer',access_token:'fixture-access'});
    }
    assert.equal(url,issuer+'api/v2/users/facebook%7C12345');
    assert.equal(options.method,'DELETE');
    assert.deepEqual(options.headers,{Authorization:'Bearer fixture-access'});
    assert.equal(authCalls,0);
    auth0Calls++;
    if(auth0Calls===1)throw new Error('lost Auth0 response');
    return new Response(null,{status:204});
  };
  const fetchImpl=async(url,options={})=>{
    assert.ok(url.endsWith('/admin/users/'+USER));
    assert.equal(await store.get(keys.profile(USER)),null,'Auth must follow proven cleanup');
    assert.equal((await db.query("select balance::int n from chips_accounts where account_type='USER' and coalesce(user_id,retired_user_id)=$1",[USER])).rows[0].n,0);
    if(options.method==='DELETE'){
      assert.equal(auth0Calls,2);
      authCalls++;await db.query('delete from auth.users where id=$1',[USER]);authPresent=false;
      throw new Error('lost successful provider response');
    }
    if(prematureAbsence){
      prematureAbsence=false;
      return new Response('',{status:404});
    }
    return authPresent?new Response(JSON.stringify({id:USER,identities:[identity]}),{status:200}):new Response('',{status:404});
  };
  const dependencies={beginSql:begin,env,auth0Fetch,klog:()=>{},redisIsMemory:false,
    coordinatePokerPrivacy:async(context,tableId,run)=>run(),
    blockIdentity:id=>blockRedisIdentity(id,store),disconnectUser:async()=>{disconnected++;},
    leaveFromTable:async({tableId,userId,requestId})=>{
      leaveCalls++;
      return executePokerLeave({beginSql:begin,tableId,userId,requestId,klog:()=>{},runPostLeaveBotAutoplay:false});
    },
    cleanupAvatars:context=>cleanupDeletionAvatars({...context,fetch:async()=>{throw new Error('unexpected Storage request in no-avatar fixture');}}),
    cleanupRedis:options=>cleanupRedisIdentity({...options,store}),
    deleteAuth:options=>deleteAuthUser({...options,fetchImpl})};
  let runtime=createAccountDeletionRuntime(dependencies);
  const advance=async()=>{
    // Advance the local retry clock only, never a provider/runtime timer.
    await db.query('update account_deletion_requests set next_attempt_at=now()-interval \'1 second\' where request_id=$1',[request.request_id]);
    return advanceDeletion({beginSql:begin,requestId:request.request_id,steps:runtime.steps});
  };
  assert.equal((await advance()).advanced,true); // preparing: Redis fence + disconnect
  assert.equal(disconnected,1);
  assert.equal((await advance()).waiting,true); // Leave cannot fold/cash out an all-in
  let pending=(await db.query('select state from poker_state')).rows[0].state;
  assert.equal(pending.foldedByUserId[USER],false);
  assert.equal(pending.pendingDetachByUserId[USER],true);
  assert.equal(pending.phase,'SHOWDOWN');
  assert.equal((await db.query('select count(*)::int n from chips_transactions')).rows[0].n,0);
  const settled=materializeShowdownAndPayout({state:pending,seatUserIdsInOrder:[USER,OTHER],holeCardsByUserId:{[USER]:[{r:14,s:'S'},{r:14,s:'H'}],[OTHER]:[{r:13,s:'S'},{r:13,s:'H'}]},computeShowdown,awardPotsAtShowdown}).nextState;
  assert.equal(settled.stacks[USER],200,'eligible main pot retained');
  assert.equal(settled.stacks[OTHER],100,'side pot retained by deeper all-in');
  delete settled.holeCardsByUserId;delete settled.deck;
  await db.query('update poker_state set state=$1,version=version+1',[settled]);
  const finalized=await finalizeDeferredLeavesAfterSettlement({beginSql:begin,tableId:TABLE});
  assert.equal(finalized.ok,true);
  assert.equal((await db.query("select balance::int n from chips_accounts where account_type='USER' and coalesce(user_id,retired_user_id)=$1",[USER])).rows[0].n,275);
  // The remaining player leaves through the canonical executor, reaching the
  // terminal boundary before private historical projection is removed.
  await executePokerLeave({beginSql:begin,tableId:TABLE,userId:OTHER,requestId:'peer-final-leave',klog:()=>{},runPostLeaveBotAutoplay:false});
  const originalSettlement=(await db.query('select state from poker_state where table_id=$1',[TABLE])).rows[0].state.handSettlement;
  runtime=createAccountDeletionRuntime(dependencies); // VPS restart: durable request, same real adapters
  for(let i=0;i<12;i++){
    const outcome=await advance();
    const row=(await db.query('select * from account_deletion_requests')).rows[0];
    assert.notEqual(row.status,'ERROR',JSON.stringify(outcome));
    if(row.phase==='auth' && !prematureAbsence && auth0Calls<=1){
      assert.equal(row.status,'RETRY');
      assert.equal(row.progress.authIntent,undefined);
      assert.equal(authPresent,true);
      runtime=createAccountDeletionRuntime(dependencies);
    }
    if(row.status==='COMPLETED')break;
  }
  const row=(await db.query('select * from account_deletion_requests')).rows[0];
  assert.equal(row.status,'COMPLETED',JSON.stringify({phase:row.phase,error:row.error_code}));
  assert.deepEqual(row.progress.pokerPrivacyFinancialReceipts[TABLE],originalSettlement,'retain exact original financial proof');
  const txs=(await db.query('select tx_type from chips_transactions order by created_at')).rows;
  assert.deepEqual(txs.map(t=>t.tx_type),['TABLE_CASH_OUT','TABLE_CASH_OUT','BURN']);
  assert.equal((await db.query("select amount::int n from chips_entries e join chips_transactions t on t.id=e.transaction_id where t.tx_type='BURN' and amount<0")).rows[0].n,-275);
  assert.equal(auth0Calls,2);
  assert.doesNotMatch(JSON.stringify(row.progress),/facebook\||fixture-access|fixture-m2m/);
  assert.equal(authCalls,1);assert.equal(leaveCalls,1);
  assert.equal(await store.get(keys.profile(USER)),null);assert.equal(await store.get(keys.profile(OTHER)),'private fixture');
  assert.equal((await db.query('select count(*)::int n from auth.users where id=$1',[OTHER])).rows[0].n,1);
  assert.equal((await advance()).advanced,false);
  assert.equal((await db.query('select count(*)::int n from chips_transactions')).rows[0].n,3);
  // Auth recreation is modelled locally, not a hosted signup/OAuth proof.
  const fresh='55555555-5555-4555-8555-555555555555';
  await db.query('insert into auth.users(id) values($1)',[fresh]);
  assert.equal(await store.get(keys.profile(fresh)),null);
  assert.equal((await db.query('select count(*)::int n from chips_accounts where user_id=$1',[fresh])).rows[0].n,0);
  await assert.rejects(guardedUserMutation({store,userId:USER,key:keys.profile(USER),value:'resurrect',operation:'set',beginSql:begin}));
  const {claimWelcomeBonus}=await import('../netlify/functions/_shared/welcome-bonus.mjs');
  const {postTransaction}=await import('../netlify/functions/_shared/chips-ledger.mjs');
  const bonusDeps={env:{ACCOUNT_DELETION_ENABLED:'1',WELCOME_BONUS_START_AT:'2020-01-01'},
    executeSql:(query,params)=>begin(tx=>tx.unsafe(query,params)),
    postTransaction:payload=>begin(tx=>postTransaction({...payload,tx}))};
  assert.equal((await claimWelcomeBonus(fresh,bonusDeps)).claimed,true);
  assert.equal((await claimWelcomeBonus(fresh,bonusDeps)).reason,'already_claimed');
  assert.equal((await db.query('select balance::int n from chips_accounts where user_id=$1',[fresh])).rows[0].n,500);
  assert.equal((await db.query("select count(*)::int n from chips_transactions where tx_type='BURN'")).rows[0].n,1);
  assert.equal((await db.query('select sum(amount)::int n from chips_entries')).rows[0].n,0);
  await guardedUserMutation({store,userId:fresh,key:keys.profile(fresh),value:'new identity',operation:'set',beginSql:begin});
  assert.equal(await store.get(keys.profile(OTHER)),'private fixture');
});

test('closed inactive zero-stack history is not a Poker obligation; uncertain/live value still blocks BURN',async()=>{
  const {begin}=await fixture(75);
  await db.query("insert into poker_tables(id,status) values($1,'CLOSED') on conflict(id) do update set status='CLOSED'",[TABLE]);
  await db.query("insert into chips_accounts(account_type,system_key,balance) values('ESCROW',$1,0)",['POKER_TABLE:'+TABLE]);
  await db.query("insert into poker_seats values($1,$2,1,'INACTIVE',false,0)",[TABLE,USER]);
  await db.query('insert into poker_state(table_id,state) values($1,$2)',[TABLE,{tableId:TABLE,phase:'HAND_DONE',seats:[{userId:USER,seatNo:1}],stacks:{}}]);
  const {assertDeletionLease}=await import('../shared/account-deletion.mjs');
  const runtime=createAccountDeletionRuntime({beginSql:begin,klog:()=>{},redisIsMemory:false,
    leaveFromTable:async()=>{throw new Error('must not cash out unproven stack');}});
  const context=phase=>({userId:USER,requestId:REQUEST,generation:1,progress:{},
    assertLease:tx=>assertDeletionLease(tx,{requestId:REQUEST,generation:1,phase})});
  const phase=async value=>db.query('update account_deletion_requests set phase=$1,progress=$2',[value,value==='burn'?{poker:{done:true}}:{}]);
  await phase('poker');
  assert.deepEqual(await runtime.steps.poker(context('poker')),{done:true});
  // Do not generalize the exception to ACTIVE/value-bearing/open/unsettled cases.
  for(const bad of ['active','positive_seat','open','unsettled','positive_escrow','stack_key','missing_stacks']){
    await db.query("update poker_seats set status=$1,stack=$2",[bad==='active'?'ACTIVE':'INACTIVE',bad==='positive_seat'?1:0]);
    await db.query('update poker_tables set status=$1',[bad==='open'?'OPEN':'CLOSED']);
    await db.query('update poker_state set state=$1',[{tableId:TABLE,phase:(bad==='unsettled'||bad==='open')?'RIVER':'HAND_DONE',seats:[{userId:USER,seatNo:1}],handSeats:[{userId:USER,seatNo:1}],...(bad==='missing_stacks'?{}:{stacks:bad==='stack_key'?{[USER]:0}:{}})}]);
    await db.query("update chips_accounts set balance=$1 where account_type='ESCROW'",[bad==='positive_escrow'?1:0]);
    await phase('poker');await assert.rejects(runtime.steps.poker(context('poker')),/must not cash out/);
    await phase('burn');await assert.rejects(runtime.steps.burn(context('burn')),error=>error.code==='financial_mismatch');
    assert.equal((await db.query('select count(*)::int n from chips_transactions')).rows[0].n,0);
  }
  await db.exec("update poker_seats set status='INACTIVE',stack=0;update poker_tables set status='CLOSED';update chips_accounts set balance=0 where account_type='ESCROW'");
  await db.query('update poker_state set state=$1',[{tableId:TABLE,phase:'HAND_DONE',seats:[{userId:USER,seatNo:1}],stacks:{}}]);
  await phase('burn');assert.equal((await runtime.steps.burn(context('burn'))).done,true);
  assert.equal((await runtime.steps.burn(context('burn'))).done,true);
  assert.equal((await db.query("select count(*)::int n from chips_transactions where tx_type='BURN'")).rows[0].n,1);
  assert.equal((await db.query('select sum(amount)::int n from chips_entries')).rows[0].n,0);
  assert.equal((await db.query("select balance::int n from chips_accounts where retired_user_id=$1",[USER])).rows[0].n,0);
  assert.equal((await db.query('select count(*)::int n from poker_seats where user_id=$1',[USER])).rows[0].n,1,'wallet retirement does not remove historical seats');
});

async function privacyFixture(open=false, beforeRetirement=null) {
 const {begin}=await fixture(75);
 await db.query("insert into poker_tables(id,status,created_by,lifecycle_kind,is_single_player) values($1,$2,$3,'STANDARD',false) on conflict(id) do update set status=excluded.status,created_by=excluded.created_by,lifecycle_kind='STANDARD',is_single_player=false",[TABLE,open?'OPEN':'CLOSED',USER]);
 const state={phase:open?'FLOP':'HAND_DONE',handId:open?'peer-hand':'',seats:[{userId:USER,seatNo:1},{userId:OTHER,seatNo:2}],
  handSeats:open?[{userId:OTHER,seatNo:2}]:[{userId:USER,seatNo:1},{userId:OTHER,seatNo:2}],stacks:open?{[OTHER]:90}:{},
  foldedByUserId:{[USER]:true,[OTHER]:false},contributionsByUserId:open?{[OTHER]:10}:{[USER]:100,[OTHER]:77},missedTurnsByUserId:{[USER]:1,[OTHER]:2}};
 await db.query("insert into chips_accounts(account_type,system_key,balance) values('ESCROW',$1,$2)",['POKER_TABLE:'+TABLE,open?100:0]);
 await db.query("insert into poker_seats values($1,$2,1,'INACTIVE',false,0)",[TABLE,USER]);
 await db.query('insert into poker_state(table_id,state) values($1,$2)',[TABLE,state]);
 if(beforeRetirement) await beforeRetirement(begin);
 const runtime=createAccountDeletionRuntime({beginSql:begin,klog:()=>{}});
 const context={userId:USER,requestId:REQUEST,generation:1,assertLease:tx=>assertLease(tx)};
 const assertLease=async tx=>{const {assertDeletionLease}=await import('../shared/account-deletion.mjs');return assertDeletionLease(tx,{requestId:REQUEST,generation:1,phase:'burn'});};
 await runtime.steps.burn(context);
 await db.query("update account_deletion_requests set phase='cleanup'");
 context.assertLease=async tx=>{const {assertDeletionLease}=await import('../shared/account-deletion.mjs');return assertDeletionLease(tx,{requestId:REQUEST,generation:1,phase:'cleanup'});};
 const history={immutable:'archive receipt',owner:USER};
 await db.query("insert into poker_requests(table_id,user_id,request_id,kind,result_json) values($1,$2,'original-receipt','ACT',$3)",[TABLE,USER,history]);
 const finances=async()=>JSON.stringify({tx:(await db.query('select * from chips_transactions order by id')).rows,entries:(await db.query('select * from chips_entries order by id')).rows,
  registry:(await db.query('select * from chips_transaction_idempotency order by idempotency_key')).rows,wallets:(await db.query('select * from chips_accounts order by id')).rows,
  receipts:(await db.query('select * from poker_requests')).rows});
 return{begin,context,state,finances,coordinate:async(c,t,run)=>run()};
}

test('owner privacy CLOSED/retry preserves other player projections and immutable finance; Auth gate rereads real rows',async()=>{
 const f=await privacyFixture();const before=await f.finances();
 assert.equal((await cleanupDeletionPoker({...f,beginSql:f.begin})).done,true);
 const [row]=(await db.query('select version,state from poker_state')).rows;
 assert.deepEqual(row.state,projectDeletionPokerState(f.state,USER));
 assert.equal((await db.query('select created_by from poker_tables where id=$1',[TABLE])).rows[0].created_by,null);
 assert.equal((await db.query('select count(*)::int n from poker_seats where user_id=$1',[USER])).rows[0].n,0);
 await cleanupDeletionPoker({...f,beginSql:f.begin});assert.equal((await db.query('select version from poker_state')).rows[0].version,row.version);
 assert.equal(await f.finances(),before);
 await f.begin(tx=>assertDeletionPokerAbsent(tx,USER));
 await db.query('update poker_state set state=$1',[{...row.state,unknownOwner:USER}]);
 await assert.rejects(f.begin(tx=>assertDeletionPokerAbsent(tx,USER)),/privacy_unconfirmed/);
});

// Independent inventory of identifier paths in the fixtures. Walk keys as
// well as values before projection so a newly discarded field fails here too.
function assertKnownPokerReferences(state) {
 const uuid=/[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}/i;
 const allowed=new Set([
  'tableId','roomId','handId','handSeed','turnUserId','seats[].userId','handSeats[].userId','stacks.*',
  'handStartStacksByUserId.*','contributionsByUserId.*','actedThisRoundByUserId.*','betThisRoundByUserId.*',
  'lastBettingRoundActionByUserId.*','toCallByUserId.*','foldedByUserId.*','allInByUserId.*','leftTableByUserId.*',
  'missedTurnsByUserId.*','sitOutByUserId.*','pendingAutoSitOutByUserId.*','waitingForNextHandByUserId.*',
  'pendingDetachByUserId.*','inactivityEjectionByUserId.*','inactivityEjectionByUserId.*.handId',
  'showdown.handId','showdown.winners[]','showdown.handsByUserId.*','showdown.potsAwarded[].winners[]',
  'showdown.potsAwarded[].eligibleUserIds[]','showdown.potsAwarded[].returnUserId',
  'handSettlement.handId','handSettlement.payouts.*'
 ]);
 const visit=(value,path)=>{
  if(Array.isArray(value)) return value.forEach(item=>visit(item,path+'[]'));
  if(value && typeof value==='object'){
   for(const [key,item] of Object.entries(value)){
    const playerKey=uuid.test(key);
    const child=(path?path+'.':'')+(playerKey?'*':key);
    if(playerKey) assert.ok(allowed.has(child),child);
    visit(item,child);
   }
  }else if(typeof value==='string' && uuid.test(value)){
   assert.ok(!path.endsWith('.*') && allowed.has(path),path);
  }
 };
 visit(state,'');
}

const THIRD='abcdefab-abcd-4abc-8abc-abcdefabcdef';
const closedTournament={status:'CLOSED',lifecycle_kind:'TOURNAMENT'};

test('engine split main pot, side pot and uncalled return preserve each peer in seat order',async()=>{
 const {applySeatsAndStacksToState}=await import('../shared/poker-domain/bots.mjs');
 const {buildBootstrappedPokerState}=await import('../ws-server/poker/engine/poker-engine.mjs');
 const {applyAction}=await import('../ws-server/poker/shared/poker-action-reducer.mjs');
 const players=[USER,OTHER,THIRD], stacks={[USER]:50,[OTHER]:100,[THIRD]:140};
 const init=applySeatsAndStacksToState({phase:'INIT'},{tableId:TABLE,
  seatEntries:players.map((userId,i)=>({userId,seatNo:i+1})),stackEntries:Object.entries(stacks)});
 const active=buildBootstrappedPokerState({tableId:TABLE,handVersion:12,dealerSeatNo:1,stakes:{sb:100,bb:200},
  startingStacks:stacks,coreState:{seats:Object.fromEntries(players.map((id,i)=>[id,i+1])),
   members:players.map((userId,i)=>({userId,seat:i+1}))}});
 active.deck=['TH','JH','QH','KH','AH'];
 active.holeCardsByUserId={[USER]:['2S','3S'],[OTHER]:['4S','5S'],[THIRD]:['6S','7S']};
 const action=applyAction({pokerState:active,userId:USER,action:'CALL'});
 assert.equal(action.ok,true);
 const {deck,holeCardsByUserId,...settled}=action.state;
 assert.equal(settled.phase,'SETTLED');
 assert.deepEqual(settled.handSettlement.payouts,stacks);
 const pots=[
  {amount:150,winners:players,eligibleUserIds:players},
  {amount:100,winners:[OTHER,THIRD],eligibleUserIds:[OTHER,THIRD]},
  {amount:40,winners:[THIRD],eligibleUserIds:[THIRD],returnUserId:THIRD}
 ];
 assert.deepEqual(settled.showdown.potsAwarded,pots);
 const closed={...settled,phase:'HAND_DONE',handId:'',stacks:{},contributionsByUserId:{}};
 const {deck:privateDeck,holeCardsByUserId:privateCards,...storedActive}=active;
 for(const state of [init,storedActive,settled,closed]) assertKnownPokerReferences(state);
 for(const state of [init,storedActive,settled]) assert.throws(()=>projectDeletionPokerState(state,USER));
 for(const owner of players){
  const peers=players.filter(id=>id!==owner);
  const next=projectDeletionPokerState(closed,owner,closedTournament);
  assert.equal(JSON.stringify(next).includes(owner),false);
  assert.deepEqual(next.handSettlement,{...settled.handSettlement,payouts:Object.fromEntries(peers.map(id=>[id,stacks[id]]))});
  assert.deepEqual(next.showdown,{...settled.showdown,winners:peers,
   handsByUserId:Object.fromEntries(peers.map(id=>[id,settled.showdown.handsByUserId[id]])),
   potsAwarded:pots.map(({amount,winners,returnUserId})=>{
    const remaining=winners.filter(id=>id!==owner);
    return {amount,winners:remaining,eligibleUserIds:remaining,...(returnUserId && returnUserId!==owner?{returnUserId}:{})};
   })});
 }
});

test('legacy CLOSED projection validates entire removed values and case-insensitive UUID payouts',()=>{
 const upper=THIRD.toUpperCase();
 const bot={userId:OTHER,seatNo:2,status:'INACTIVE',isBot:true,botProfile:'TIGHT'};
 const state={phase:'HAND_DONE',tableId:TABLE,handId:'',stacks:{},seats:[{userId:upper,seatNo:1,status:'ACTIVE'},bot],
  handSeats:[{userId:THIRD,seatNo:1}],missedTurnsByUserId:{[THIRD]:2},pendingDetachByUserId:{[upper]:false},
  lastBettingRoundActionByUserId:{[OTHER]:'call',[THIRD]:'all_in'},
  inactivityEjectionByUserId:{[THIRD]:{handId:'ws_hand_'+TABLE+'_12_2',isSinglePlayer:false}},
  showdown:{winners:[OTHER,upper],potsAwarded:[{amount:10,winners:[OTHER,upper],eligibleUserIds:[OTHER,upper]}]},
  handSettlement:{handId:'last',payouts:{[upper]:5,[OTHER]:5}}};
 assertKnownPokerReferences(state);
 const before=structuredClone(state);
 const next=projectDeletionPokerState(state,THIRD,closedTournament);
 assert.deepEqual(state,before);
 assert.equal(JSON.stringify(next).toLowerCase().includes(THIRD),false);
 assert.deepEqual(next.handSettlement.payouts,{[OTHER]:5});
 assert.deepEqual(next.seats,[bot]);
 assert.deepEqual(next.lastBettingRoundActionByUserId,{[OTHER]:'call'});
 for(const payouts of [[],null,{[THIRD]:5,[upper]:5},{[THIRD]:-1},{[OTHER]:1.5},
  {[OTHER]:Number.MAX_SAFE_INTEGER+1},{[THIRD]:'5'},{[THIRD]:{amount:5,peer:USER}}]){
  assert.throws(()=>projectDeletionPokerState({...state,handSettlement:{payouts}},THIRD,closedTournament),
   {code:'poker_privacy_unknown_field'});
 }
 for(const fields of [{pendingDetachByUserId:{[upper]:true}}, {stacks:{[upper]:0}}, {turnUserId:upper},
  {phase:'RIVER',handId:'live',handSeats:[{userId:upper,seatNo:1}]},
  {phase:'RIVER',handId:'live',handSeats:[bot],contributionsByUserId:{[upper]:1}}]){
  assert.throws(()=>projectDeletionPokerState({phase:'INIT',stacks:{},...fields},THIRD));
 }
});

test('unknown UUID paths including nested seat and map values fail before projection',()=>{
 const closed={phase:'HAND_DONE',handId:'',seats:[{userId:USER,seatNo:1}],stacks:{}};
 const fields=[
  {newField:THIRD},{newList:[THIRD]},{newMap:{[THIRD]:true}},{lastAggressorUserId:OTHER},
  {lastActionRequestIdByUserId:{[OTHER]:'earlier'}},
  {seats:[{userId:USER,seatNo:1,extra:[THIRD]}]},{handSeats:[{userId:USER,seatNo:1,status:THIRD}]},
  {seats:[{userId:USER,seatNo:1,unknown:false}]},{handSeats:[{userId:USER,seatNo:1,unknown:{peer:OTHER}}]},
  {missedTurnsByUserId:{[USER]:{peer:THIRD}}},{foldedByUserId:{[USER]:[THIRD]}},
  {lastBettingRoundActionByUserId:{[USER]:THIRD}},
  {inactivityEjectionByUserId:{[USER]:{handId:THIRD,isSinglePlayer:false}}},
  {inactivityEjectionByUserId:{[USER]:{handId:'last',isSinglePlayer:false,peer:THIRD}}},
  {showdown:{winners:[OTHER],potsAwarded:[{amount:10,winners:[OTHER],eligibleUserIds:[USER,OTHER],peer:THIRD}]}},
  {handSettlement:{payouts:{[USER]:1,[OTHER]:{peer:THIRD}}}}
 ];
 for(const extra of fields){
  const state={...closed,...extra};
  assert.throws(()=>projectDeletionPokerState(state,USER,closedTournament),{code:'poker_privacy_unknown_field'});
 }
 assert.throws(()=>assertKnownPokerReferences({...closed,newList:[THIRD]}),/newList/);
});

test('tournament blind all-in → closed table → deletion clears only the departed player and preserves the audit on retry',async t=>{
 const {buildBootstrappedPokerState}=await import('../ws-server/poker/engine/poker-engine.mjs');
 const {runOutBlinds}=await import('../ws-server/poker/shared/poker-action-reducer.mjs');
 const {maybeWriteSettlementAudit}=await import('../ws-server/poker/persistence/persisted-state-writer.mjs');
 const {markTournamentTableClosed}=await import('../netlify/functions/_shared/poker-tournaments.mjs');
 const tournament='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
 const hand=buildBootstrappedPokerState({
  tableId:TABLE,handVersion:398,dealerSeatNo:1,stakes:{sb:300,bb:600},startingStacks:{[USER]:150,[OTHER]:8850},
  coreState:{seats:{[USER]:1,[OTHER]:2},members:[{userId:USER,seat:1},{userId:OTHER,seat:2}]}
 });
 hand.deck=['2H','3C','7D','8S','9C'];
 hand.holeCardsByUserId={[USER]:['4H','5S'],[OTHER]:['AC','AD']};
 const {deck,holeCardsByUserId,...settled}=runOutBlinds(hand,'2026-12-19T17:50:16Z');
 assert.deepEqual(settled.showdown.winners,[OTHER]);
 assert.ok(settled.showdown.handsByUserId[USER]);
 assert.ok(settled.showdown.potsAwarded[0].eligibleUserIds.includes(USER));
 const f=await privacyFixture(false,async begin=>{
  await db.exec(`create unique index if not exists deletion_test_settlement on poker_actions(table_id,hand_id)
    where hand_id is not null and btrim(hand_id)<>'' and action_type='HAND_SETTLED'`);
  t.after(()=>db.query("delete from poker_actions where table_id=$1 and hand_id=$2 and version=399",[TABLE,hand.handId]));
  await db.exec("create table public.poker_tournaments(id uuid primary key,table_id uuid,state text,table_closed_at timestamptz)");
  try{
   await db.query("insert into poker_tournaments values($1,$2,'FINISHED',null)",[tournament,TABLE]);
   await db.query("update poker_tables set status='OPEN',lifecycle_kind='TOURNAMENT' where id=$1",[TABLE]);
   await db.query("update poker_state set state=$1,version=399 where table_id=$2",[settled,TABLE]);
   await db.query("update poker_seats set status='ACTIVE',stack=150 where table_id=$1",[TABLE]);
   const audit=await begin(tx=>maybeWriteSettlementAudit({tx,tableId:TABLE,stateVersion:399,state:settled}));
   assert.deepEqual(audit,{ok:true});
   await begin(tx=>markTournamentTableClosed(tx,{tournamentId:tournament}));
  }finally{await db.exec('drop table public.poker_tournaments');}
 });
 const before=await f.finances();
 const readAudit=async()=> (await db.query("select meta from poker_actions where table_id=$1 and version=399 and action_type='HAND_SETTLED'",[TABLE])).rows;
 const originalAudit=await readAudit();
 assert.equal(originalAudit.length,1);
 assert.equal(originalAudit[0].meta.integrity.status,'OK');
 assert.equal(originalAudit[0].meta.integrity.payoutTotal,750);
 const snapshot=async()=> (await db.query('select state,version from poker_state where table_id=$1',[TABLE])).rows[0];
 const closed=await snapshot();
 assert.equal(closed.state.phase,'HAND_DONE');
 assertKnownPokerReferences(closed.state);
 assert.equal((await cleanupDeletionPoker({...f,beginSql:f.begin})).done,true);
 const after=await snapshot();
 assert.equal(Number(after.version),401);
 assert.ok(!JSON.stringify(after.state).includes(USER));
 assert.deepEqual(after.state.showdown.handsByUserId,{[OTHER]:settled.showdown.handsByUserId[OTHER]});
 assert.deepEqual(after.state.showdown.potsAwarded,settled.showdown.potsAwarded.map(p=>({...p,eligibleUserIds:[OTHER]})));
 assert.deepEqual(after.state.handSettlement,closed.state.handSettlement);
 await f.begin(tx=>assertDeletionPokerAbsent(tx,USER));
 assert.equal((await cleanupDeletionPoker({...f,beginSql:f.begin})).done,true);
 assert.deepEqual(await snapshot(),after);
 assert.equal(await f.finances(),before);
 assert.deepEqual(await readAudit(),originalAudit);
});

test('terminal tournament projection covers tied winners and uncalled returns without changing amounts or peers',async()=>{
 const f=await privacyFixture();
 const showdown={winners:[OTHER,USER],potsAwarded:[
  {amount:100,winners:[OTHER,USER],eligibleUserIds:[USER,OTHER]},
  {amount:40,winners:[USER],eligibleUserIds:[USER],returnUserId:USER}
 ]};
 const handSettlement={handId:'last',payouts:{[USER]:90,[OTHER]:50}};
 await db.query("update poker_tables set lifecycle_kind='TOURNAMENT' where id=$1",[TABLE]);
 await db.query('update poker_state set state=$1 where table_id=$2',[{...f.state,showdown,handSettlement},TABLE]);
 assert.equal((await cleanupDeletionPoker({...f,beginSql:f.begin})).done,true);
 const [{state}]=(await db.query('select state from poker_state where table_id=$1',[TABLE])).rows;
 assert.deepEqual(state.showdown,{winners:[OTHER],potsAwarded:[
  {amount:100,winners:[OTHER],eligibleUserIds:[OTHER]}, {amount:40,winners:[],eligibleUserIds:[]}
 ]});
 assert.deepEqual(state.handSettlement.payouts,{[OTHER]:50});
 const [{progress}]=(await db.query('select progress from account_deletion_requests where request_id=$1',[REQUEST])).rows;
 assert.deepEqual(progress.pokerPrivacyFinancialReceipts[TABLE],handSettlement);
});

test('tournament privacy refuses unconfirmed closure, unknown references and malformed showdown lists',async()=>{
 const f=await privacyFixture();
 const before=await f.finances();
 const showdown={winners:[OTHER],potsAwarded:[{amount:10,winners:[OTHER],eligibleUserIds:[USER,OTHER]}]};
 const hand={category:2,name:'PAIR',ranks:[14,8,7,5],best5:[
  {r:14,s:'C'},{r:14,s:'S'},{r:8,s:'C'},{r:7,s:'D'},{r:5,s:'H'}
 ]};
 const ownerHand=value=>({showdown:{...showdown,handsByUserId:{[USER]:value}}});
 for(const [status,kind,fields] of [
  ['OPEN','TOURNAMENT',{}], ['CLOSED','STANDARD',{}],
  ['CLOSED','TOURNAMENT',{handId:'ongoing'}],
  ['CLOSED','TOURNAMENT',{showdown:{...showdown,unknown:{id:USER}}}],
  ['CLOSED','TOURNAMENT',{handSeats:[{userId:USER,seatNo:1,unknown:[THIRD]}]}],
  ['CLOSED','TOURNAMENT',{handSettlement:{payouts:{[USER]:{peer:OTHER}}}}],
  ['CLOSED','TOURNAMENT',{showdown:{...showdown,winners:[{userId:USER}]}}],
  ['CLOSED','TOURNAMENT',ownerHand({...hand,name:'prefix-'+USER})],
  ['CLOSED','TOURNAMENT',ownerHand(null)],
  ['CLOSED','TOURNAMENT',ownerHand({...hand,unrecognized:OTHER})],
  ['CLOSED','TOURNAMENT',ownerHand({...hand,best5:[{...hand.best5[0],peer:OTHER},...hand.best5.slice(1)]})],
  ['CLOSED','TOURNAMENT',{showdown:{...showdown,winners:['prefix-'+USER]}}]
 ]){
  const state={...f.state,showdown,...fields};
  await db.query('update poker_tables set status=$1,lifecycle_kind=$2 where id=$3',[status,kind,TABLE]);
  await db.query('update poker_state set state=$1 where table_id=$2',[state,TABLE]);
  await assert.rejects(cleanupDeletionPoker({...f,beginSql:f.begin}),/poker_privacy_unconfirmed/);
  assert.deepEqual((await db.query('select state from poker_state where table_id=$1',[TABLE])).rows[0].state,state);
 }
 assert.equal((await db.query('select count(*)::int n from poker_seats where user_id=$1',[USER])).rows[0].n,1);
 assert.equal(await f.finances(),before);
});

test('Single Player retired owner cleanup keeps CLOSED history, real constraint and finance on retry',async()=>{
 const f=await privacyFixture();await db.exec("update poker_tables set is_single_player=true");const before=await f.finances();
 assert.equal((await cleanupDeletionPoker({...f,beginSql:f.begin})).done,true);
 const row=(await db.query('select status,lifecycle_kind,is_single_player,created_by from poker_tables where id=$1',[TABLE])).rows[0];
 assert.deepEqual(row,{status:'CLOSED',lifecycle_kind:'STANDARD',is_single_player:false,created_by:null});
 const version=(await db.query('select version from poker_state where table_id=$1',[TABLE])).rows[0].version;
 assert.equal((await cleanupDeletionPoker({...f,beginSql:f.begin})).done,true);
 assert.equal((await db.query('select version from poker_state where table_id=$1',[TABLE])).rows[0].version,version);
 assert.equal(await f.finances(),before);await f.begin(tx=>assertDeletionPokerAbsent(tx,USER));
 await assert.rejects(db.query('update poker_tables set is_single_player=true where id=$1',[TABLE]),/poker_tables_single_player_chk/);
});

test('OPEN Single Player is not converted or scrubbed before canonical closure',async()=>{
 const f=await privacyFixture(true);await db.exec("update poker_tables set is_single_player=true");const before=await f.finances();
 await assert.rejects(cleanupDeletionPoker({...f,beginSql:f.begin}),/poker_privacy_unconfirmed/);
 assert.equal(await f.finances(),before);
 const row=(await db.query('select status,is_single_player,created_by from poker_tables where id=$1',[TABLE])).rows[0];
 assert.deepEqual(row,{status:'OPEN',is_single_player:true,created_by:USER});
 assert.deepEqual((await db.query('select state from poker_state where table_id=$1',[TABLE])).rows[0].state,f.state);
});

test('owner privacy OPEN preserves active peer hand and positive escrow; BURN obligations permit only released owner',async()=>{
 const f=await privacyFixture(true);const before=await f.finances();
 assert.equal((await cleanupDeletionPoker({...f,beginSql:f.begin})).done,true);
 const [row]=(await db.query('select state from poker_state')).rows;
 assert.equal(row.state.phase,'FLOP');assert.deepEqual(row.state.stacks,{[OTHER]:90});assert.deepEqual(row.state.contributionsByUserId,{[OTHER]:10});
 assert.equal(await f.finances(),before);
});

test('privacy rejects current all-in, unknown owner field and changed CAS without deleting seat or finance',async()=>{
 const f=await privacyFixture();const before=await f.finances();
 for(const state of [{...f.state,phase:'RIVER',handSeats:[{userId:USER}],contributionsByUserId:{[USER]:100}}, {...f.state,unknown:{owner:USER}}]){
  await db.query('update poker_state set state=$1',[state]);await assert.rejects(cleanupDeletionPoker({...f,beginSql:f.begin}));
  assert.equal((await db.query('select count(*)::int n from poker_seats where user_id=$1',[USER])).rows[0].n,1);
 }
 const original={...f.state,handSettlement:{payouts:{[USER]:10,[OTHER]:5}}};
 await db.query('update poker_state set state=$1',[original]);
 for(const fault of ['receipt','version','content','lease']){
  const conflict=fn=>f.begin(tx=>fn({...tx,unsafe:async(sql,params)=>{
   if(fault==='receipt' && sql.includes("set progress=jsonb_set(progress,'{pokerPrivacyFinancialReceipts}'")) return [];
   if(sql.startsWith('update public.poker_state set state=')){
    if(fault==='version') await tx.unsafe('update poker_state set version=version+1');
    if(fault==='content') await tx.unsafe("update poker_state set state=state || '{\"changed\":true}'::jsonb");
   }
   return tx.unsafe(sql,params);
  }}));
  const coordinate=async(context,id,run)=>{
   if(fault==='lease') await db.query('update account_deletion_requests set lease_generation=2 where request_id=$1',[REQUEST]);
   return run();
  };
  await assert.rejects(cleanupDeletionPoker({...f,beginSql:conflict,coordinate}),
   {code:fault==='lease'?'deletion_lease_lost':'poker_privacy_conflict'});
  const [row]=(await db.query('select state,version::int from poker_state')).rows;
  assert.deepEqual(row,{state:original,version:1});
  assert.equal((await db.query('select progress from account_deletion_requests')).rows[0].progress.pokerPrivacyFinancialReceipts,undefined);
  assert.equal((await db.query('select count(*)::int n from poker_seats where user_id=$1',[USER])).rows[0].n,1);
  assert.equal(await f.finances(),before);
 }
});

test('committed SQL with failed cache restore stays fenced; retry resyncs even after SQL owner discovery is empty',async()=>{
 const {createPersistedStateWriter}=await import('../ws-server/poker/persistence/persisted-state-writer.mjs');
 const {createPersistedBootstrapRepository}=await import('../ws-server/poker/bootstrap/persisted-bootstrap-repository.mjs');
 const {adaptPersistedBootstrap}=await import('../ws-server/poker/bootstrap/persisted-bootstrap-adapter.mjs');
 const {createTableManager}=await import('../ws-server/poker/table/table-manager.mjs');
 const f=await privacyFixture(true), manager=createTableManager();
 const deps={beginSql:f.begin,env:{SUPABASE_DB_URL:'postgres://fixture.invalid/db',ACCOUNT_DELETION_ENABLED:'1'}};
 const load=async runtime=>{
  const snapshot=await createPersistedBootstrapRepository(deps).load(TABLE);
  const result=adaptPersistedBootstrap({tableId:TABLE,...snapshot});
  return result.ok?runtime.restoreTableFromPersisted(TABLE,result.table):result;
 };
 let fail=true;
 const coordination=createDeletionPokerCoordinator({enqueue:async(t,run)=>run(),
  block:t=>manager.blockTableMutations(t),unblock:t=>manager.unblockTableMutations(t),
  restore:async()=>fail?{ok:false}:load(manager)});
 await assert.rejects(cleanupDeletionPoker({...f,...deps,...coordination}),{code:'poker_privacy_resync_required'});
 assert(manager.isTableMutationBlocked(TABLE));
 await f.begin(tx=>assertDeletionPokerAbsent(tx,USER));
 await assert.rejects(coordination.coordinate({userId:OTHER,requestId:THIRD},TABLE,async()=>assert.fail()),{code:'resource_busy'});
 const stale=await createPersistedStateWriter(deps).writeMutation({tableId:TABLE,expectedVersion:1,nextState:f.state});
 assert.deepEqual(stale,{ok:false,reason:'conflict',currentVersion:2});
 const restarted=createTableManager();
 assert.equal((await load(restarted)).ok,true);
 assert.equal(restarted.persistedStateVersion(TABLE),2);
 assert(!JSON.stringify(restarted.persistedPokerState(TABLE)).includes(USER));
 assert.deepEqual(restarted.persistedPokerState(TABLE).stacks,{[OTHER]:90});
 fail=false;assert.equal((await cleanupDeletionPoker({...f,...deps,...coordination})).done,true);
 assert.equal(manager.isTableMutationBlocked(TABLE),false);
 assert.deepEqual(manager.persistedPokerState(TABLE),restarted.persistedPokerState(TABLE));
});

test('simultaneous deletions on one table serialize and preserve the original receipt at each version',async()=>{
 const {assertDeletionLease}=await import('../shared/account-deletion.mjs');
 const {createTableCommandQueue}=await import('../ws-server/poker/runtime/table-command-queue.mjs');
 const f=await privacyFixture();
 const peer=phase=>({userId:OTHER,requestId:THIRD,generation:1,
  assertLease:tx=>assertDeletionLease(tx,{requestId:THIRD,generation:1,phase})});
 await db.query(`insert into account_deletion_requests(request_id,old_user_id,status,phase,accepted_at,lease_until,lease_generation,progress)
  values($1,$2,'PROCESSING','burn',now(),now()+interval '120 seconds',1,'{"poker":{"done":true}}')`,[THIRD,OTHER]);
 await db.query("insert into poker_seats values($1,$2,2,'INACTIVE',false,0)",[TABLE,OTHER]);
 await createAccountDeletionRuntime({beginSql:f.begin,klog:()=>{}}).steps.burn(peer('burn'));
 await db.query("update account_deletion_requests set phase='cleanup' where request_id=$1",[THIRD]);
 const handSettlement={handId:'last',payouts:{[USER]:60,[OTHER]:40,[THIRD]:20}};
 await db.query('update poker_state set state=$1',[{...f.state,handSettlement}]);
 const before=await f.finances(), queue=createTableCommandQueue();
 let release;
 const bothQueued=new Promise(resolve=>{release=resolve;});
 const restored=[];
 const coordination=createDeletionPokerCoordinator({enqueue:(tableId,run)=>{
  const pending=queue.enqueue({tableId,run:async()=>{await bothQueued;return run();}});
  if(queue.pendingTotal()===2) release();
  return pending;
 },block:()=>{},unblock:()=>{},restore:async()=>{
  restored.push((await db.query('select version::int,state from poker_state')).rows[0]);
  return {ok:true};
 }});
 const clean=context=>cleanupDeletionPoker({context,beginSql:f.begin,...coordination});
 assert.deepEqual(await Promise.all([clean(f.context),clean(peer('cleanup'))]),[{done:true},{done:true}]);
 assert.deepEqual(restored.map(row=>row.version),[2,3]);
 const [first,second]=restored;
 const remaining=Object.hasOwn(first.state.handSettlement.payouts,USER)?USER:OTHER;
 const receipts=(await db.query('select old_user_id,progress from account_deletion_requests')).rows;
 for(const row of receipts) assert.deepEqual(row.progress.pokerPrivacyFinancialReceipts[TABLE],
  row.old_user_id===remaining?first.state.handSettlement:handSettlement);
 assert.deepEqual(second.state.handSettlement.payouts,{[THIRD]:20});
 for(const id of [USER,OTHER]) await f.begin(tx=>assertDeletionPokerAbsent(tx,id));
 assert.equal(await f.finances(),before);
});

test('financial mismatch survives failed cache restore while the table remains blocked',async()=>{
 const blocked=new Set();
 const coordinator=createDeletionPokerCoordinator({enqueue:async(t,run)=>run(),block:t=>blocked.add(t),
  unblock:t=>blocked.delete(t),restore:async()=>({ok:false})});
 const failure=Object.assign(new Error('financial_mismatch'),{code:'financial_mismatch'});
 await assert.rejects(coordinator.coordinate({userId:USER,requestId:REQUEST},TABLE,async()=>{throw failure;}),
  {code:'financial_mismatch'});
 assert(blocked.has(TABLE));
});

test('completed repair is exact two-table, idempotent and never invents lease/BURN/Auth effects',async()=>{
 const f=await privacyFixture();const second='66666666-6666-4666-8666-666666666666';
 await db.query("insert into poker_tables(id,status,created_by) values($1,'CLOSED',$2)",[second,USER]);
 await db.query('insert into poker_state(table_id,state) values($1,$2)',[second,{...f.state}]);
 await db.query('delete from auth.users where id=$1',[USER]);
 await db.query("update account_deletion_requests set status='COMPLETED',phase='completed',completed_at=now(),lease_until=null,incident=true");
 const before=await f.finances();const [original]=(await db.query('select * from account_deletion_requests')).rows;
 await db.exec("update account_deletion_release set redis_cutover='{\"namespace\":\"kcswh:stage:xp:v3\"}'");
 const options={env:{SUPABASE_URL:'https://krydukthwdvccggbyjfw.supabase.co',ACCOUNT_DELETION_ENABLED:'0'},beginSql:f.begin,userId:USER,requestId:REQUEST,tableIds:[TABLE,second],coordinate:f.coordinate};
 const states=(await db.query('select table_id,version,state from poker_state order by table_id')).rows;
 const manifest={version:1,stage:'krydukthwdvccggbyjfw',userId:USER,requestId:REQUEST,tables:states.map(row=>({tableId:row.table_id,version:Number(row.version),stateSha256:pokerPrivacyStateSha256(row.state),cleanedStateSha256:pokerPrivacyStateSha256(projectDeletionPokerState(row.state,USER))}))};
 options.manifest=manifest;
 await assert.rejects(repairCompletedDeletionPoker({...options,manifest:{...manifest,tables:manifest.tables.map(t=>({...t,cleanedStateSha256:'0'.repeat(64)}))}}),/manifest_drift/);
 const {createHash}=await import('node:crypto');const bytes=JSON.stringify(manifest),hash=createHash('sha256').update(bytes).digest('hex');
 assert.deepEqual(parsePokerRepairManifest(bytes,hash),manifest);
 assert.throws(()=>parsePokerRepairManifest(bytes,'0'.repeat(64)));
 await db.query('update poker_state set version=version+1 where table_id=$1',[second]);
 await assert.rejects(repairCompletedDeletionPoker(options),/manifest_drift/);
 assert.equal(await f.finances(),before);assert.equal((await db.query('select count(*)::int n from poker_seats where user_id=$1',[USER])).rows[0].n,1);
 await db.query('update poker_state set version=version-1 where table_id=$1',[second]);
 const originalSecond=states.find(row=>row.table_id===second).state;
 await db.query('update poker_state set state=$2 where table_id=$1',[second,{...originalSecond,unrelatedAuditChange:true}]);
 await assert.rejects(repairCompletedDeletionPoker(options),/manifest_drift/);
 assert.equal((await db.query('select state from poker_state where table_id=$1',[TABLE])).rows[0].state.seats[0].userId,USER);
 await db.query('update poker_state set state=$2 where table_id=$1',[second,originalSecond]);
 // Missing second-table escrow is an uncertainty, never fabricated as zero.
 await assert.rejects(repairCompletedDeletionPoker(options));
 await db.query("insert into chips_accounts(account_type,system_key,balance) values('ESCROW',$1,0)",['POKER_TABLE:'+second]);
 const ready=await f.finances();assert.equal((await repairCompletedDeletionPoker(options)).done,true);await repairCompletedDeletionPoker(options);
 assert.equal(await f.finances(),ready);
 const [after]=(await db.query('select * from account_deletion_requests')).rows;
 assert.equal(after.status,original.status);assert.equal(after.incident,true);assert.equal(after.lease_generation,original.lease_generation);assert.equal(after.lease_until,null);
 assert.equal((await db.query('select count(*)::int n from auth.users where id=$1',[USER])).rows[0].n,0);
 assert.equal((await db.query("select count(*)::int n from chips_transactions where tx_type='BURN'")).rows[0].n,1);
 await assert.rejects(repairCompletedDeletionPoker({...options,tableIds:[TABLE]}));
 await assert.rejects(repairCompletedDeletionPoker({...options,env:{...options.env,SUPABASE_URL:'https://production.supabase.co'}}));
 await assert.rejects(repairCompletedDeletionPoker({...options,env:{...options.env,ACCOUNT_DELETION_ENABLED:'1'}}));
});


test('failed privacy restore exposes no stale state or snapshot until successful canonical resync',async()=>{
 const {createTableManager}=await import('../ws-server/poker/table/table-manager.mjs');
 const manager=createTableManager(),tableId='privacy-read-fence',context={userId:'deleted-owner',requestId:'repair'};
 assert.equal(manager.restoreTableFromPersisted(tableId,{coreState:{version:5,members:[{userId:context.userId,seat:1}],seats:{[context.userId]:1},appliedRequestIds:[],maxSeats:4}}).ok,true);
 const oldView=manager.tableSnapshot(tableId,null);assert(JSON.stringify(oldView).includes(context.userId));
 let fail=true;
 const coordinator=createDeletionPokerCoordinator({enqueue:async(_id,run)=>run(),block:id=>manager.blockTableMutations(id),unblock:id=>manager.unblockTableMutations(id),restore:async id=>fail?{ok:false}:manager.restoreTableFromPersisted(id,{coreState:{version:10,members:[],seats:{},appliedRequestIds:[],maxSeats:4}})});
 await assert.rejects(coordinator.coordinate(context,tableId,async()=>{}),/resync_required/);
 for(const view of [manager.tableSnapshot(tableId,null),manager.tableState(tableId)]){assert.equal(view.unavailable,true);assert(!JSON.stringify(view).includes(context.userId));}
 assert.equal(manager.resync({ws:{},userId:'reader',tableId}).code,'table_resync_required');
 assert.equal(manager.bootstrapHand(tableId).code,'table_resync_required');
 fail=false;await coordinator.resync(context);
 assert.equal(manager.isTableMutationBlocked(tableId),false);
 assert.equal(manager.isTableViewCurrent(oldView),false,'captured pre-await view stays invalid after restore');
 assert.equal(manager.isTableViewCurrent(manager.tableSnapshot(tableId,null)),true);
 assert.notEqual(manager.tableSnapshot(tableId,null).unavailable,true);
 assert.deepEqual(manager.tableState(tableId).members,[]);
 assert(!JSON.stringify(manager.tableSnapshot(tableId,null)).includes(context.userId));
});

test('privacy serialized JSON binding matches postgres-js and preserves object CAS/financial proof',async()=>{
 const f=await privacyFixture();
 const settlement={payouts:{[USER]:10,[OTHER]:20},receipt:'immutable synthetic proof'};
 await db.query('update poker_state set state=$1',[{...f.state,handSettlement:settlement}]);
 // Actual Stage SELECT reproduced postgres-js binding a serialized string as
 // JSON string for a direct ::jsonb parameter. Text-first casts must bypass it.
 const typedBegin=fn=>f.begin(tx=>fn({...tx,unsafe:(query,params=[])=>{
   const encoded=[...params];for(const match of query.matchAll(/\$(\d+)::jsonb/g)){
     const index=Number(match[1])-1;if(typeof encoded[index]==='string')encoded[index]=JSON.stringify(encoded[index]);
   }
   return tx.unsafe(query,encoded);
 }}));
 assert.equal((await cleanupDeletionPoker({...f,beginSql:typedBegin})).done,true);
 const [state]=(await db.query('select state from poker_state')).rows;
 assert.equal(typeof state.state,'object');assert.deepEqual(state.state.handSettlement.payouts,{[OTHER]:20});
 const [request]=(await db.query('select progress from account_deletion_requests')).rows;
 assert.deepEqual(request.progress.pokerPrivacyFinancialReceipts[TABLE],settlement);
});
