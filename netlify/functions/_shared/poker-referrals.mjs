import contexts from '../../../shared/netlify-stage-context.cjs';
import { BUILD_DEPLOY_CONTEXT, BUILD_DEPLOY_ORIGIN, BUILD_ARTIFACT_IDENTITY } from '../_generated/deploy-context.mjs';

import { createHash, randomBytes } from 'node:crypto';
import { lockAccountLifecycle } from '../../../shared/account-deletion.mjs';
import { postTransaction } from './chips-ledger.mjs';

const secret = bytes => randomBytes(bytes).toString('base64url');
const digest = value => createHash('sha256').update(value).digest('hex');
const refuse = () => { throw Object.assign(new Error('invitation_unavailable'), { code:'invitation_unavailable' }); };
const month = "date_trunc('month',now() at time zone 'UTC')::date";

// Bind may precede profile creation. Issuing invitations and paying always require a current profile.
async function eligibility(tx, id) {
  const [row] = await tx.unsafe(`
    select exists(select 1 from public.user_profiles p where p.user_id=u.id and p.public_profile_blocked is false for share)
      and exists(select 1 from private.profile_terms_policy t join private.profile_terms_receipts r
        on r.terms_version=t.version and r.subject_kind='account' and r.subject_id=u.id::text
        and (r.expires_at is null or r.expires_at>now()) where t.singleton and t.active for share) as ready,
      exists(select 1 from public.user_profiles p where p.user_id=u.id and p.public_profile_blocked)
      or coalesce((select c.status<>'active' or c.poker_access_override='FORCE_RESTRICTED'
        from public.chips_accounts c where c.user_id=u.id and c.account_type='USER' for share),false) as restricted
    from auth.users u where u.id=$1 and u.is_anonymous is false and u.deleted_at is null
      and u.email_confirmed_at is not null and (u.banned_until is null or u.banned_until <= now())
      and not exists(select 1 from public.account_deletion_requests where old_user_id=u.id)
    for share of u`, [id]);
  return row && !row.restricted ? row : null;
}

async function quotaUsed(tx, id) {
  const [row] = await tx.unsafe(`select least(5,count(*))::int used from private.referral_pairs
    where inviter=$1 and slot is not null and month_utc=${month}`,[id]);
  return row.used;
}

// A signup that started in the last 24 hours reserves one place. Only opening a link reserves nothing, so a widely
// shared link never blocks itself. Binding checks the limit of open pairs again.
// Serialize with binding on the inviter's account lifecycle lock.
async function atCapacity(tx,id,code) {
  const [row]=await tx.unsafe(`select (select count(*) from private.referral_pairs
    where inviter=$1 and state in ('tracking','qualified','held'))+
    (select count(*) from private.referral_intents where code=$2 and expires_at>clock_timestamp()
      and email_commitment is not null and issued_at>clock_timestamp()-interval '24 hours')>=20 as full`,[id,code]);
  return row.full;
}

export async function acknowledgeReferrals(tx,id,ids) {
  await lockAccountLifecycle(tx,[id]);
  await tx.unsafe(`update private.referral_pairs set
    inviter_read=case when inviter=$1 then true else inviter_read end,
    invitee_read=case when invitee=$1 then true else invitee_read end
    where state='paid' and ((inviter=$1 and inviter_tx=any($2::uuid[]))
    or (invitee=$1 and invitee_tx=any($2::uuid[])))`,[id,ids]);
  return {ok:true};
}

export async function referralSummary(tx, id, origin, paused=false) {
  const [history]=await tx.unsafe('select 1 from private.referral_pairs where inviter=$1 or invitee=$1 limit 1',[id]);
  if (paused && !history) return {enabled:false};
  await lockAccountLifecycle(tx,[id]);
  if (!(await eligibility(tx,id))?.ready) return { enabled:false };
  const [existing] = await tx.unsafe('select code, revoked from private.referral_codes where inviter=$1',[id]);
  if (existing?.revoked) {
    if (!history) return {enabled:false};
    paused=true;
  }
  const code = existing?.code || secret(16);
  if (!existing && !paused) await tx.unsafe('insert into private.referral_codes(inviter,code) values($1,$2)',[id,code]);
  if (!paused && await atCapacity(tx,id,code)) paused=true;
  const [stats] = await tx.unsafe(`select count(*)::int as invited, count(*) filter(where state='paid')::int as rewarded,
    ((${month} + interval '1 month') at time zone 'UTC') as reset
    from private.referral_pairs where inviter=$1`,[id]);
  const notices = await tx.unsafe(`select case when inviter=$1 then inviter_tx else invitee_tx end as id,
    case when inviter=$1 then 1000 else 500 end as amount from private.referral_pairs
    where ((inviter=$1 and not inviter_read) or (invitee=$1 and not invitee_read)) and state='paid' order by paid_at desc,id limit 20`,[id]);
  const monthUsed = await quotaUsed(tx,id);
  return { enabled:true, paused, inviteUrl:!paused && monthUsed<5 ? origin+'/invite#ref='+code : null,
    invited:stats.invited, rewarded:stats.rewarded, earnedCh:stats.rewarded*1000,
    monthUsed, monthLimit:5, monthResetAt:stats.reset, notices:Array.from(notices) };
}

export async function issueIntent(tx, code) {
  const [owner] = await tx.unsafe('select inviter from private.referral_codes where code=$1 and not revoked',[code]);
  if (!owner) refuse();
  await lockAccountLifecycle(tx,[owner.inviter]);
  if (await atCapacity(tx,owner.inviter,code) || !(await eligibility(tx,owner.inviter))?.ready || await quotaUsed(tx,owner.inviter)>=5) refuse();
  // One link opened by a crowd or a bot must not use up the global ceiling below for everybody else.
  const [opened]=await tx.unsafe(`select count(*)>=200 as full from private.referral_intents
    where code=$1 and issued_at>clock_timestamp()-interval '24 hours'`,[code]);
  if (opened.full) refuse();
  // Hard global storage ceiling even under distributed traffic. Expired tickets
  // count until pruned, so a stopped scheduler cannot grow this table forever.
  await tx.unsafe("select pg_advisory_xact_lock(hashtextextended('referral:intent:v1',0))");
  const [cap]=await tx.unsafe('select count(*)>=35000 as full from private.referral_intents');
  if (cap.full) refuse();
  const ticket = secret(32);
  const [row] = await tx.unsafe(`insert into private.referral_intents(digest,code,expires_at)
    values($1,$2,clock_timestamp()+interval '7 days') returning expires_at`,[digest(ticket),code]);
  return {ticket,expiresAt:row.expires_at};
}

// A ticket holds a place for 24 hours after its signup started.
const noPlace = "(email_commitment is null or issued_at<=clock_timestamp()-interval '24 hours')";
const commitment = (ticket,email) => digest(ticket+'|'+email.trim().toLowerCase());

// Commit to the intended identity before signup. The random salt stays with
// the client. Never persist an address or accept a replacement identity.
export async function prepareInvitation(tx, ticket, email) {
  const [source]=await tx.unsafe(`select c.inviter,c.code from private.referral_intents i
    join private.referral_codes c using(code) where i.digest=$1 and not c.revoked`,[digest(ticket)]);
  if (!source) refuse();
  await lockAccountLifecycle(tx,[source.inviter]);
  const [intent]=await tx.unsafe(`select ${noPlace} as waiting from private.referral_intents where digest=$1`,[digest(ticket)]);
  // The place is taken here. Refuse before the account exists instead of after signup.
  if (!intent || (intent.waiting && await atCapacity(tx,source.inviter,source.code))) refuse();
  const next=secret(32);
  const [row]=await tx.unsafe(`update private.referral_intents set digest=$2,email_commitment=$3,
      issued_at=case when ${noPlace} then clock_timestamp() else issued_at end where digest=$1 and expires_at>clock_timestamp()
      and (email_commitment is null or email_commitment=$4) returning expires_at`,
    [digest(ticket),digest(next),commitment(next,email),commitment(ticket,email)]);
  if (!row) refuse();
  return {ticket:next,expiresAt:row.expires_at};
}

export async function bindInvitation(tx, id, ticket) {
  const hash = digest(ticket);
  const [source] = await tx.unsafe(`select c.inviter from private.referral_intents i
    join private.referral_codes c using(code) where i.digest=$1 and not c.revoked`,[hash]);
  if (source?.inviter===id) refuse();
  await lockAccountLifecycle(tx, source ? [id, source.inviter] : [id]);
  const [bound] = await tx.unsafe('select ticket_hash=$2 as same from private.referral_pairs where invitee=$1',[id,hash]);
  if (bound?.same) return {ok:true};
  if (bound || !source || !await eligibility(tx,id) || !(await eligibility(tx,source.inviter))?.ready) refuse();
  const [identity]=await tx.unsafe(`select u.email,i.email_commitment from auth.users u
    cross join private.referral_intents i where u.id=$1 and i.digest=$2 for update of i`,[id,hash]);
  if (!identity?.email || commitment(ticket,identity.email)!==identity.email_commitment) refuse();
  const [created] = await tx.unsafe(`
    insert into private.referral_pairs(inviter, invitee, ticket_hash, account_created, verified_at, deadline)
    select c.inviter,u.id,i.digest,u.created_at,u.email_confirmed_at,u.created_at+interval '336 hours'
    from private.referral_intents i join private.referral_codes c using(code) cross join auth.users u
    where i.digest=$2 and c.inviter=$3 and not c.revoked and u.id=$1
      and u.created_at>i.issued_at and u.created_at<=clock_timestamp() and i.expires_at>clock_timestamp()
      and u.email_confirmed_at<=clock_timestamp()
      and (select count(*) from private.referral_pairs where inviter=c.inviter and slot is not null and month_utc=${month})<5
      and (select count(*) from private.referral_pairs where inviter=c.inviter and state in ('tracking','qualified','held'))<20
    on conflict do nothing returning id`,[id,hash,source.inviter]);
  if (!created) refuse();
  await tx.unsafe('delete from private.referral_intents where digest=$1',[hash]);
  return {ok:true};
}

export function referralOrigin(env=process.env, context=BUILD_DEPLOY_CONTEXT, origin=BUILD_DEPLOY_ORIGIN, identity=BUILD_ARTIFACT_IDENTITY) {
  const production=contexts.isProductionNetlifyContext(context,identity);
  if (!production && !contexts.isStageNetlifyContext(context,origin,identity)) return null;
  const ref = production ? 'otbqfijerkieoxwpxjnm' : contexts.STAGE_PROJECT_REF;
  if ((env.SUPABASE_URL || env.SUPABASE_URL_V2)!=='https://'+ref+'.supabase.co') return null;
  try {
    const db = new URL(env.SUPABASE_DB_URL);
    if (!['postgresql:','postgres:'].includes(db.protocol) || db.pathname!=='/postgres' || !db.password || !['','5432','6543'].includes(db.port) || db.hash || [...db.searchParams.keys()].some(k=>!['sslmode','pgbouncer'].includes(k)) ||
        !(db.hostname==='db.'+ref+'.supabase.co' ||
          (db.hostname.endsWith('.pooler.supabase.com') && db.username.endsWith('.'+ref)))) return null;
  } catch { return null; }
  return production ? 'https://play.kcswh.pl' : origin;
}

async function grant(tx, write, pair, userId, role, amount) {
  const key = 'referral:v1:'+pair.id+':'+role;
  const result = await write({tx,userId,createdBy:userId,txType:'POKER_REFERRAL_REWARD',reference:key,
    idempotencyKey:key,description:'Arcade Poker referral',
    metadata:{campaign_type:'referral',role,amount},
    entries:[
      {accountType:'USER',userId,amount,metadata:{entry_role:'bonus_recipient'}},
      {accountType:'SYSTEM',systemKey:'GENESIS',amount:-amount,metadata:{entry_role:'genesis_offset'}}
    ]});
  if (!result?.transaction?.id) throw new Error('missing_receipt');
  return result.transaction.id;
}

const firstHand = 'select h.settled_at from private.referral_hands h where h.pair_id=p.id order by h.settled_at limit 1';

// Pairs that need attention now: a stored hand, a reserved award or a passed deadline.
// Twenty minutes let a settlement that started before the deadline finish.
const due = `state in ('tracking','qualified') and check_at<=now()
    and (state='qualified' or deadline<now()-interval '20 minutes' or exists(${firstHand}))`;
export const dueInviters = `select inviter from private.referral_pairs p where inviter is not null and ${due}
  group by inviter order by min(check_at),inviter limit 10`;

// The first eligible hand, the binding, the verified address and the first accepted Terms decide the time and the UTC month.
// A later Terms version never takes a qualification away. It only delays the award until the player accepts it.
const openPairs = `select p.id,p.inviter,p.invitee,p.state,done.at::text as at,p.deadline<now()-interval '20 minutes' as late
  from private.referral_pairs p left join lateral (
    select greatest(p.bound_at,p.verified_at,hand.settled_at,terms.accepted) as at from (${firstHand}) hand
    cross join lateral (select min(r.accepted_at) as accepted from private.profile_terms_receipts r
      where r.subject_kind='account' and r.subject_id=p.invitee::text) terms
    where terms.accepted is not null
  ) done on done.at<p.deadline
  where p.inviter=$1 and p.state in ('tracking','qualified') order by p.qualified_at,done.at,p.id`;

async function qualify(tx, pair) {
  const [row]=await tx.unsafe(`
    with done as (select $2::text::timestamptz as at,date_trunc('month',$2::text::timestamptz at time zone 'UTC')::date as month),
    free as (select done.*,(select min(n) from generate_series(1,5) n where not exists(
      select 1 from private.referral_pairs q where q.inviter=$3 and q.month_utc=done.month and q.slot=n)) as slot from done)
    update private.referral_pairs p set qualified_at=free.at,month_utc=free.month,slot=free.slot,
      state=case when free.slot is null then 'capped' else 'qualified' end
    from free where p.id=$1 returning p.state`,[pair.id,pair.at,pair.inviter]);
  return row.state;
}

async function pay(tx, pair, write) {
  // A committed award always has both receipts and the paid state. A lone key is an inconsistency for a person to
  // check. Never use a replay to repair balances.
  const prefix='referral:v1:'+pair.id+':';
  const conflict=await tx.unsafe('select 1 from public.chips_transaction_idempotency where idempotency_key in ($1,$2)',
    [prefix+'inviter',prefix+'invitee']);
  if (conflict.length) {
    await tx.unsafe("update private.referral_pairs set state='held' where id=$1",[pair.id]);
    return 'held';
  }
  const inviterTx=await grant(tx,write,pair,pair.inviter,'inviter',1000);
  const inviteeTx=await grant(tx,write,pair,pair.invitee,'invitee',500);
  const paid=await tx.unsafe(`update private.referral_pairs set state='paid',paid_at=clock_timestamp(),
    inviter_tx=$2,invitee_tx=$3 where id=$1 and state='qualified' returning id`,[pair.id,inviterTx,inviteeTx]);
  if (paid.length!==1) throw new Error('referral_conflict');
  return 'paid';
}

// One inviter per transaction, under the account lifecycle locks shared with deletion. A crash releases the locks
// and rolls back both awards. The row lock lets a table settlement store a hand at the same time.
export async function evaluatePending(tx, inviter, write=postTransaction) {
  await tx.unsafe("set local lock_timeout='1s'");
  await tx.unsafe("set local statement_timeout='3s'");
  const result={qualified:0,paid:0,held:0};
  const [settings]=await tx.unsafe('select grants from private.referral_settings where singleton for share');
  const before=await tx.unsafe(openPairs,[inviter]);
  await lockAccountLifecycle(tx,[inviter,...before.map(pair=>pair.invitee)]);
  const pairs=await tx.unsafe(openPairs+' for no key update of p',[inviter]);
  const locked=new Set(before.map(pair=>pair.id));
  const [code]=await tx.unsafe('select revoked from private.referral_codes where inviter=$1 for share',[inviter]);
  const owner=code && !code.revoked ? await eligibility(tx,inviter) : null;
  const paying=settings?.grants===true && process.env.CHIPS_ENABLED==='1' && owner?.ready;
  const eligible=[];
  // Remove restricted accounts first so that they never hold a monthly slot.
  for (const pair of pairs) {
    if (!locked.has(pair.id) || (pair.state==='tracking' && !pair.at && !pair.late)) continue;
    const player=await eligibility(tx,pair.invitee);
    if (player && owner) eligible.push({...pair,ready:player.ready});
    else await tx.unsafe("update private.referral_pairs set state='disqualified',slot=null where id=$1",[pair.id]);
  }
  for (const pair of eligible) {
    let state=pair.state;
    if (state==='tracking') {
      if (pair.at) state=await qualify(tx,pair);
      if (state==='qualified') result.qualified++;
      if (state==='tracking' && pair.late) {
        await tx.unsafe("update private.referral_pairs set state='expired' where id=$1",[pair.id]);
        continue;
      }
    }
    if (state==='qualified' && paying && pair.ready) {
      state=await pay(tx,pair,write);
      result[state]++;
    }
  }
  // Everything that is still due (missing Terms, paused awards) goes to the back, so it can never fill the queue.
  await tx.unsafe(`update private.referral_pairs p set check_at=now()+interval '1 hour' where inviter=$1 and ${due}`,[inviter]);
  await tx.unsafe(`delete from private.referral_hands h using private.referral_pairs p
    where p.inviter=$1 and p.id=h.pair_id and p.state<>'tracking'`,[inviter]);
  return result;
}
