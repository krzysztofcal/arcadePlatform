import './_setup/xp-test-env.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { postTransaction } from '../netlify/functions/_shared/chips-ledger.mjs';
import { dueInviters, evaluatePending, referralOrigin } from '../netlify/functions/_shared/poker-referrals.mjs';
import { createReferralHandler } from '../netlify/functions/poker-referrals.mjs';
import { runReferralSweep } from '../netlify/functions/poker-referrals-scheduled.mjs';
import { bonusDatabase as setup, realPostgres } from './_setup/poker-bonus-db.mjs';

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
  const {ticket,expiresAt}=await call(null,{action:'prepare',ticket:raw.ticket,email});
  const days=(Date.parse(expiresAt)-Date.now())/86400000;
  assert.ok(days>6.9 && days<=7.01);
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
  // Twenty open places per inviter. Only opening the link takes no place, starting a signup takes one for 24 hours.
  const opened=await call(null,{action:'intent',code});
  await q("insert into private.referral_intents(digest,code) select lpad(n::text,64,'0'),$1 from generate_series(1,19) n",[code]);
  assert.ok((await call(host)).inviteUrl);
  await q("update private.referral_intents set email_commitment='x' where digest like '000%'");
  assert.equal((await call(host)).inviteUrl,null);
  await call(null,{action:'intent',code},409);
  const late={action:'prepare',ticket:opened.ticket,email:'late@example.test'};
  await call(null,late,409);
  await q("update private.referral_intents set issued_at=now()-interval '25 hours' where digest like '000%'");
  const started=await call(null,late);
  // Coming back after more than 24 hours needs a free place again.
  await q("update private.referral_intents set issued_at=now()-interval '25 hours' where email_commitment<>'x'");
  await q("update private.referral_intents set issued_at=now() where digest like '000%'");
  await call(null,{...late,ticket:started.ticket},409);
  await q("update private.referral_intents set issued_at=now()-interval '25 hours' where digest like '000%'");
  await call(null,{...late,ticket:started.ticket});
  // One link has its own daily ceiling below the global one.
  const other=(await call(old)).inviteUrl.split('=')[1];
  await q("insert into private.referral_intents(digest,code) select lpad(n::text,64,'a'),$1 from generate_series(1,200) n",[other]);
  await call(null,{action:'intent',code:other},409);
  await q("delete from private.referral_intents where code=$1",[other]);
  await call(null,{action:'intent',code:other});
  await q("insert into private.referral_intents(digest,code) select lpad(n::text,64,'0'),$1 from generate_series(20,35000) n",[code]);
  await call(null,{action:'intent',code:other},409);
});

test('the first settled hand with an invitee action pays both players once and together',async t=>{
  const w=await world(t), {q,call,host,run}=w;
  await w.grants(true);
  const one=await w.add();
  assert.equal(await w.play(one,12,{source:'bot'}),0);
  assert.equal(await w.play(host,3),0);
  const table=randomUUID();
  // Bot actions, sitting out, and an action without settlement earn nothing.
  const [idle]=await q('select private.poker_record_settled_hand($1) as result',
    [JSON.stringify({tableId:table,handId:'idle',facts:[{userId:one}]})]);
  assert.equal(idle.result.referrals,0);
  await q("insert into public.poker_actions values($1,$2,'pending','CHECK',jsonb_build_object('source','human'))",[one,table]);
  assert.equal((await w.sweep()).paid,0);
  assert.deepEqual([await w.balance(host),await w.balance(one)],[0,0]);
  assert.equal(await w.play(one,1,{table}),1);
  assert.equal(await w.play(one,1,{table}),0);
  // Play history can disappear before the scheduled sweep.
  await q('delete from public.poker_actions');
  assert.equal((await q(dueInviters))[0]?.inviter,host);
  let legs=0;
  await assert.rejects(run(async options=>{
    if (++legs===2) throw new Error('injected');
    return postTransaction(options);
  }),/injected/);
  assert.equal((await q('select count(*)::int as n from public.chips_transactions'))[0].n,0);
  assert.deepEqual(await w.sweep(),{qualified:1,paid:1,held:0,failed:0});
  assert.equal(await w.play(one,9,{table,start:2}),0);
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
  await age(edge,'1 minute');
  assert.equal(await w.play(edge,1),0);
  await age(late,'1 hour');
  assert.equal(await w.play(late,1),0);
  await w.play(noTerms,1);
  await w.play(blocked,1);
  await q("update public.chips_accounts set poker_access_override='FORCE_RESTRICTED' where user_id=$1",[blocked]);
  await w.play(paused,1);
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
  await w.play(prior,1);
  const start="(date_trunc('month',now() at time zone 'UTC') at time zone 'UTC')";
  await q(`update private.referral_pairs set account_created=${start}-interval '2 days',verified_at=${start}-interval '2 days',
    bound_at=${start}-interval '2 days',deadline=${start}+interval '12 days'`);
  await q(`update private.referral_hands set settled_at=${start}-interval '1 second'`);
  // A second settlement before the sweep cannot move the first hand into a later month.
  await q(`insert into private.referral_hands(pair_id,table_id,hand_id,settled_at)
    select id,gen_random_uuid(),'second',${start} from private.referral_pairs where invitee=$1`,[prior]);
  await q(`update private.profile_terms_receipts set accepted_at=${start}-interval '2 days'`);
  const ids=[];
  for (let i=0;i<7;i++) ids.push(await w.add());
  const [absent,odd,third,fourth,fifth,sixth,idle]=ids;
  for (const id of [absent,odd,third,fourth,fifth,sixth]) await w.play(id,1);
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
  await w.play(idle,1);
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
