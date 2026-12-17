import contexts from '../../../shared/netlify-stage-context.cjs';
import { BUILD_DEPLOY_CONTEXT, BUILD_DEPLOY_ORIGIN, BUILD_ARTIFACT_IDENTITY } from '../_generated/deploy-context.mjs';

import { createHash, randomBytes } from 'node:crypto';
import { lockAccountLifecycle } from '../../../shared/account-deletion.mjs';
import { postTransaction } from './chips-ledger.mjs';

const secret = bytes => randomBytes(bytes).toString('base64url');
const digest = value => createHash('sha256').update(value).digest('hex');
const refuse = () => { throw Object.assign(new Error('invitation_unavailable'), { code:'invitation_unavailable' }); };
const month = "date_trunc('month',now() at time zone 'UTC')::date";

export async function referralSettings(tx) {
  const [settings] = await tx.unsafe('select admissions, grants from private.referral_settings where singleton for share');
  return settings || {};
}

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
    where inviter=$1 and state in ('paid','qualified','held') and month_utc=${month}`,[id]);
  return row.used;
}

// A live ticket reserves one slot until binding or expiration.
// Serialize with binding on the inviter's account lifecycle lock.
async function atCapacity(tx,id,code) {
  const [row]=await tx.unsafe(`select (select count(*) from private.referral_pairs
    where inviter=$1 and state in ('tracking','qualified','held'))+
    (select count(*) from private.referral_intents where code=$2 and expires_at>clock_timestamp())>=20 as full`,[id,code]);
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
  await lockAccountLifecycle(tx,[id]);
  if (!(await eligibility(tx,id))?.ready) return { enabled:false };
  const [existing] = await tx.unsafe('select code, revoked from private.referral_codes where inviter=$1',[id]);
  if (existing?.revoked) paused=true;
  if (paused) {
    const [history]=await tx.unsafe('select 1 from private.referral_pairs where inviter=$1 or invitee=$1 limit 1',[id]);
    if (!history) return {enabled:false};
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
  // Hard global storage ceiling even under distributed traffic. Expired tickets
  // count until pruned, so a stopped scheduler cannot grow this table forever.
  await tx.unsafe("select pg_advisory_xact_lock(hashtextextended('referral:intent:v1',0))");
  const [cap]=await tx.unsafe('select count(*)>=5000 as full from private.referral_intents');
  if (cap.full) refuse();
  const ticket = secret(32);
  const [row] = await tx.unsafe('insert into private.referral_intents(digest,code) values($1,$2) returning expires_at',[digest(ticket),code]);
  return {ticket,expiresAt:row.expires_at};
}

const commitment = (ticket,email) => digest(ticket+'|'+email.trim().toLowerCase());

// Commit to the intended identity before signup. The random salt stays with
// the client. Never persist an address or accept a replacement identity.
export async function prepareInvitation(tx, ticket, email) {
  const next=secret(32);
  const [row]=await tx.unsafe(`update private.referral_intents set digest=$2,email_commitment=$3,
      issued_at=clock_timestamp() where digest=$1 and expires_at>clock_timestamp()
      and (email_commitment is null or email_commitment=$4) returning expires_at`,
    [digest(ticket),digest(next),commitment(next,email),commitment(ticket,email)]);
  if (!row) refuse();
  return {ticket:next,expiresAt:row.expires_at};
}

// The policy trigger runs before COMMIT. First observation in a different
// transaction provides an upper bound on the time the change became visible.
async function observePolicy(tx) {
  await tx.unsafe('select version from private.profile_terms_policy where singleton for share');
  await tx.unsafe('update private.referral_terms_history set observed_at=clock_timestamp() where observed_at is null');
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
  await observePolicy(tx);
  const [created] = await tx.unsafe(`
    insert into private.referral_pairs(inviter, invitee, ticket_hash, account_created, verified_at, deadline)
    select c.inviter,u.id,i.digest,u.created_at,u.email_confirmed_at,u.created_at+interval '336 hours'
    from private.referral_intents i join private.referral_codes c using(code) cross join auth.users u
    where i.digest=$2 and c.inviter=$3 and not c.revoked and u.id=$1
      and u.created_at>i.issued_at and u.created_at<=clock_timestamp() and i.expires_at>clock_timestamp()
      and u.email_confirmed_at<=clock_timestamp()
      and (select count(*) from private.referral_pairs where inviter=c.inviter and state in ('paid','qualified','held') and month_utc=${month})<5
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

// Process the whole bounded inviter cohort before selecting winners. A transaction-scoped
// lifecycle lock replaces durable leases. A worker crash releases it and rolls back both legs.
async function recordEvidence(tx, inviter) {
  await observePolicy(tx);
  // A HAND_SETTLED timestamp is transaction start time. Read only the
  // prefix older than every outstanding transaction. Never block WS writes.
  const [boundary]=await tx.unsafe(`select least(now(),min(xact_start),
    (select min(prepared) from pg_prepared_xacts where database=current_database()))::text as cutoff,
    pg_has_role(current_user,'pg_read_all_stats','USAGE')
    and current_setting('track_activities')='on'
    and count(*) filter(where backend_type is null or state is null
      or state not in ('active','idle','idle in transaction','idle in transaction (aborted)','fastpath function call')
      or (state<>'idle' and xact_start is null))=0 and not exists(
      select 1 from pg_prepared_xacts where database=current_database()) as visible
    from pg_stat_activity where datname=current_database() and (backend_type='client backend' or backend_type is null)
      and pid<>pg_backend_pid()`);
  if (!boundary.visible) throw new Error('incomplete_snapshot');
  // Require >=7 days of human action and settlement retention before activation.
  // Leave one day of margin. After an uncovered gap, a later visible qualifier
  // cannot take a slot until the missing interval is reconciled.
  await tx.unsafe(`update private.referral_pairs p set state='held'
    where inviter=$1 and state='tracking'
      and coalesce(evidence_through,account_created)<deadline
      and coalesce(evidence_through,account_created)<=clock_timestamp()-interval '144 hours'
      and (select count(*) from private.referral_hands h where h.pair_id=p.id)<10`,[inviter]);
  await tx.unsafe(`
    with evidence as (
    select p.id,h.* from private.referral_pairs p
    cross join lateral (
      select distinct a.table_id,a.hand_id,s.created_at as settled_at,
        (s.meta->'integrity'->>'status'='OK') is true as confirmed
      from public.poker_actions a join public.poker_actions s
        on s.table_id=a.table_id and s.hand_id=a.hand_id and s.action_type='HAND_SETTLED'
        and s.hand_id is not null and btrim(s.hand_id)<>''
      where a.user_id=p.invitee and a.created_at>=p.account_created and a.created_at<p.deadline
        and a.action_type in ('FOLD','CHECK','CALL','BET','RAISE','ALL_IN') and a.meta->>'source'='human'
        and s.created_at>=p.account_created and s.created_at<p.deadline and s.created_at<$2::text::timestamptz
        and s.meta->'participants' @> jsonb_build_array(jsonb_build_object('userId',p.invitee::text))
        and not exists(select 1 from private.referral_hands e
          where e.pair_id=p.id and e.table_id=a.table_id and e.hand_id=a.hand_id)
      order by settled_at,a.table_id,a.hand_id
      limit (10-(select count(*) from private.referral_hands where pair_id=p.id))
    ) h where p.inviter=$1 and p.state='tracking'
    ), uncertain as (
      update private.referral_pairs set state='held' where id in (select id from evidence where not confirmed)
    )
    insert into private.referral_hands(pair_id,table_id,hand_id,settled_at)
    select id,table_id,hand_id,settled_at from evidence where confirmed
    on conflict do nothing`,[inviter,boundary.cutoff]);
  const transitions=await tx.unsafe(`
    with policy as (
      select version,active,effective_at,observed_at,lead(effective_at,1,'infinity'::timestamptz)
        over(order by effective_at,revision) as until_at from private.referral_terms_history
    ), played as (
      select p.id,p.invitee,p.deadline,greatest(p.bound_at,p.verified_at,max(h.settled_at)) as completed
      from private.referral_pairs p join private.referral_hands h on h.pair_id=p.id
      where p.inviter=$1 and p.state='tracking' group by p.id having count(*)=10
    ), ambiguous as (
      select p.id from played p join private.referral_terms_history h
        on h.effective_at<=p.completed and (h.observed_at is null or p.completed<h.observed_at)
    ), held as (
      update private.referral_pairs set state='held' where id in (select id from ambiguous)
    ), complete as (
      select distinct on (p.id) p.id,r.terms_version,
        greatest(p.completed,r.accepted_at,t.effective_at) as qualified,
        (t.observed_at is null or greatest(p.completed,r.accepted_at,t.effective_at)<t.observed_at) as uncertain
      from played p join policy t on t.active and t.until_at>p.completed
      join private.profile_terms_receipts r on r.subject_kind='account'
        and r.subject_id=p.invitee::text and r.terms_version=t.version
      where not exists(select 1 from ambiguous a where a.id=p.id)
        and greatest(p.completed,r.accepted_at,t.effective_at) <
        least(p.deadline,t.until_at,$2::text::timestamptz,coalesce(r.expires_at,'infinity'::timestamptz))
      order by p.id,qualified,t.effective_at
    ) update private.referral_pairs p set state=case when c.uncertain then 'held' else 'qualified' end,
        qualifying_terms=case when not c.uncertain then c.terms_version end,
        qualified_at=case when not c.uncertain then c.qualified end,
        month_utc=case when not c.uncertain then date_trunc('month',c.qualified at time zone 'UTC')::date end
      from complete c where p.id=c.id returning p.state`,[inviter,boundary.cutoff]);
  // One extra sweep after deadline for settlements still committing. Never count late hands.
  await tx.unsafe(`update private.referral_pairs set
    evidence_through=least(deadline,greatest(account_created,evidence_through,$2::text::timestamptz)),
    state=case when state='tracking' and deadline<$2::text::timestamptz-interval '20 minutes' then
      case when (select count(*) from private.referral_hands h where h.pair_id=referral_pairs.id)=10
        then 'held' else 'expired' end else state end,
    check_at=now()+interval '10 minutes'
    where inviter=$1 and state in ('tracking','qualified')`,[inviter,boundary.cutoff]);
  return transitions.filter(row=>row.state==='qualified').length;
}

async function grant(tx, write, pair, userId, role, amount) {
  const key = 'referral:v1:'+pair.id+':'+role;
  const result = await write({tx,userId,createdBy:userId,txType:'PROMO_BONUS',reference:key,
    idempotencyKey:key,description:'Arcade Poker referral',
    metadata:{campaign_type:'referral',role,amount},
    entries:[
      {accountType:'USER',userId,amount,metadata:{entry_role:'bonus_recipient'}},
      {accountType:'SYSTEM',systemKey:'GENESIS',amount:-amount,metadata:{entry_role:'genesis_offset'}}
    ]});
  if (!result?.transaction?.id) throw new Error('missing_receipt');
  return result.transaction.id;
}

async function settlePair(tx, pair, write) {
  const [reservation] = await tx.unsafe(`select min(n)::int as slot from generate_series(1,5) n
    where not exists(select 1 from private.referral_pairs p join private.referral_pairs q
      on p.inviter=q.inviter and p.month_utc=q.month_utc where q.id=$1 and p.slot=n)`,[pair.id]);
  if (!reservation.slot) {
    await tx.unsafe("update private.referral_pairs set state='capped' where id=$1",[pair.id]);
    return false;
  }
  const inviterTx = await grant(tx,write,pair,pair.inviter,'inviter',1000);
  const inviteeTx = await grant(tx,write,pair,pair.invitee,'invitee',500);
  const paid = await tx.unsafe(`update private.referral_pairs set state='paid',paid_at=clock_timestamp(),
    slot=$2,inviter_tx=$3,invitee_tx=$4 where id=$1 and state='qualified' returning id`,
    [pair.id,reservation.slot,inviterTx,inviteeTx]);
  if (paid.length!==1) throw new Error('referral_conflict');
  return true;
}

export async function evaluatePending(tx, inviter, write=postTransaction) {
  await tx.unsafe("set local lock_timeout='1s'");
  await tx.unsafe("set local statement_timeout='3s'");
  const settings = await referralSettings(tx);
  const active = `select id,invitee,state from private.referral_pairs where inviter=$1
    and state in ('tracking','qualified','held') order by id limit 21`;
  const cohort = await tx.unsafe(active,[inviter]);
  if (!cohort.length) return {paid:0,held:0,qualified:0};
  if (cohort.length>20) throw new Error('cohort_too_large');
  await lockAccountLifecycle(tx,[inviter,...cohort.map(p=>p.invitee)]);
  const locked = await tx.unsafe(active+' for update',[inviter]);
  if (locked.length!==cohort.length || locked.some((row,i)=>row.id!==cohort[i].id)) return {paid:0,held:0,qualified:0};
  const qualified=await recordEvidence(tx,inviter);
  const [code] = await tx.unsafe('select revoked from private.referral_codes where inviter=$1 for share',[inviter]);
  const owner = await eligibility(tx,inviter);
  let paid=0;
  const candidates = await tx.unsafe(`select id,inviter,invitee,state,month_utc::text as period from private.referral_pairs
    where inviter=$1 and state in ('qualified','held') order by qualified_at nulls first,id limit 20`,[inviter]);
  const waiting=new Set();
  for (const pair of candidates) {
    if (pair.state==='held' && !pair.period) break;
    if (pair.state==='held') waiting.add(pair.period);
    if (waiting.has(pair.period)) continue;
    const player = await eligibility(tx,pair.invitee);
    if (!player || !owner || !code || code.revoked) {
      await tx.unsafe("update private.referral_pairs set state='disqualified' where id=$1",[pair.id]);
      continue;
    }
    // The original receipt and qualification are frozen. Require current
    // compliance at payout without applying a new policy retroactively.
    if (!owner.ready || !settings.grants || process.env.CHIPS_ENABLED!=='1') break;
    if (!player.ready) {
      waiting.add(pair.period);
      continue;
    }
    // A previous successful commit always has both receipts and paid state.
    // Orphaned keys are inconsistent, never use a replay to repair balances.
    const prefix = 'referral:v1:'+pair.id+':';
    const conflict = await tx.unsafe('select 1 from public.chips_transaction_idempotency where idempotency_key in ($1,$2)',
      [prefix+'inviter',prefix+'invitee']);
    if (conflict.length) {
      await tx.unsafe("update private.referral_pairs set state='held' where id=$1",[pair.id]);
      waiting.add(pair.period);
      continue;
    }
    if (await settlePair(tx,pair,write)) paid++;
  }
  await tx.unsafe(`delete from private.referral_hands h using private.referral_pairs p
    where p.inviter=$1 and p.id=h.pair_id and p.state not in ('tracking','qualified','held')`,[inviter]);
  const [after]=await tx.unsafe(`select count(*)::int as held from private.referral_pairs
    where inviter=$1 and state='held'`,[inviter]);
  return {paid,qualified,held:after.held-locked.filter(row=>row.state==='held').length};
}
