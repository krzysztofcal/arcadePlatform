import { randomUUID, randomBytes, createHash } from 'node:crypto';

export function accountDeletionEnabled(env = process.env) { return env.ACCOUNT_DELETION_ENABLED === '1'; }

// Fixed SQL alias p. Released zero-owner seats may be historical on CLOSED
// or OPEN tables. Peer escrow must remain conserved; unknown rights fail closed.
// Reused by the Poker drain and the independent wallet-retirement check.
export const deletionPokerSeatPendingSql = `not coalesce((p.status='INACTIVE' and p.stack=0
  and exists(select 1 from public.poker_tables t where t.id=p.table_id and t.status in ('CLOSED','OPEN'))
  and exists(select 1 from public.poker_state terminal where terminal.table_id=p.table_id
    and (terminal.state->>'phase' in ('HAND_DONE','SETTLED','INIT') or
      (terminal.state->>'phase' in ('PREFLOP','FLOP','TURN','RIVER','SHOWDOWN')
       and not exists(select 1 from jsonb_array_elements(coalesce(terminal.state->'handSeats',terminal.state->'seats','[]'::jsonb)) h where h->>'userId'=p.user_id::text)
       and coalesce((terminal.state->'contributionsByUserId'->>p.user_id::text)::bigint,0)=0))
    and (terminal.state->>'phase' in ('HAND_DONE','SETTLED') or exists(select 1 from public.poker_tables opened where opened.id=p.table_id and opened.status='OPEN'))
    and coalesce(to_jsonb(p)->>'leave_after_hand','false')='false'
    and coalesce(terminal.state->'pendingDetachByUserId'->>p.user_id::text,'false')='false'
    and jsonb_typeof(terminal.state->'stacks')='object'
    and not (terminal.state->'stacks' ? p.user_id::text))
  and exists(select 1 from public.chips_accounts escrow where escrow.account_type='ESCROW'
    and escrow.system_key='POKER_TABLE:' || p.table_id::text
    and (escrow.balance=0 or exists(select 1 from public.poker_tables ot where ot.id=p.table_id and ot.status='OPEN')) and escrow.balance=(
      select coalesce(sum(value::bigint),0) from public.poker_state ps,jsonb_each_text(ps.state->'stacks') where ps.table_id=p.table_id) + (
      select case when ps.state->>'phase' in ('PREFLOP','FLOP','TURN','RIVER','SHOWDOWN') then
        (select coalesce(sum(value::bigint),0) from jsonb_each_text(ps.state->'contributionsByUserId')) else 0 end from public.poker_state ps where ps.table_id=p.table_id))),false)`;

const PHASES = ['preparing', 'poker', 'burn', 'cleanup', 'auth', 'completed'];

// Internal diagnostics only. Callers supply fixed stages (or a validated phase)
// and outcomes. Never copy a provider's message, SQLSTATE or arbitrary code.
export function pokerFailure(stage, error, outcome = 'retry') {
  const cause = error?.code;
  const detail = cause === 'tournament_result_mismatch' ? error.diagnosticCode : null;
  let code = 'dependency_unavailable';
  if (['55P03', '40P01', '40001', 'resource_busy', 'tournament_busy'].includes(cause)) code = 'resource_busy';
  else if (['poker_privacy_conflict', 'durable_action_state_conflict'].includes(cause)) code = 'version_conflict';
  else if (cause === 'poker_privacy_unknown_field') code = 'unknown_field';
  else if (cause === 'poker_privacy_resync_required' || cause === 'readback_failed') code = 'readback_failed';
  else if (cause === 'tournament_recorder_missing') code = 'elimination_unconfirmed';
  else if (['elimination_unconfirmed', 'version_conflict', 'tournament_audit_missing'].includes(detail)) code = detail;
  else if (['account_not_active', 'table_kind_mismatch', 'tournament_result_mismatch', 'tournament_slot_busy',
    'tournament_audit_missing', 'financial_mismatch', 'progress_overdue'].includes(cause)) code = cause;
  return { stage, code, outcome };
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function isAccountUuid(value) {
  return typeof value === 'string' && UUID.test(value);
}

// SQL predicate (no lock) that the account exists and has no deletion request; `param` is the placeholder holding the
// account UUID. Shared by the unlocked read fast paths so they cannot drift from each other.
export function accountActiveSql(param = '$1') {
  return `exists(select 1 from auth.users u where u.id = ${param}) and not exists(select 1 from public.account_deletion_requests d where d.old_user_id = ${param})`;
}

function requireUuid(value) {
  if (typeof value !== 'string' || !UUID.test(value)) throw Object.assign(new Error('invalid_identity'), { code: 'invalid_identity' });
  return value.toLowerCase();
}

// All SQL writers must acquire this lock BEFORE their final ACTIVE check/effect.
// This helper alone does not fence Redis, WS delivery or callers not using it.
export async function lockAccountLifecycle(tx, userIds, { nowait = false } = {}) {
  const ids = [...new Set(userIds.map(requireUuid))].sort();
  for (const id of ids) {
    const key = 'account-lifecycle:' + id;
    if (nowait) {
      const [row] = await tx.unsafe('select pg_try_advisory_xact_lock(hashtextextended($1, 0)) as locked;', [key]);
      if (row?.locked !== true) throw Object.assign(new Error('account_lifecycle_busy'), { code: '55P03' });
    } else {
      await tx.unsafe('select pg_advisory_xact_lock(hashtextextended($1, 0));', [key]);
    }
  }
}

async function requireActiveRow(tx, userId) {
  const [row] = await tx.unsafe(`select exists(select 1 from auth.users where id=$1) as present,
    exists(select 1 from public.account_deletion_requests where old_user_id=$1) as deleting;`, [userId]);
  if (row?.present !== true || row?.deleting !== false) {
    throw Object.assign(new Error('account_not_active'), { code: 'account_not_active' });
  }
}

export async function assertAccountActive(tx, userId) {
  userId = requireUuid(userId);
  await lockAccountLifecycle(tx, [userId]);
  await requireActiveRow(tx, userId);
}

// Lockless snapshot for request authentication only, in a transaction that does nothing else. It sees every committed
// deletion request; a lock here would protect nothing after this transaction commits, but it would queue parallel
// requests of one account and make the owned-write trigger's try-lock fail (40001). Never use it before a write:
// writers must call assertAccountActive, which takes the exclusive lifecycle lock in the writing transaction.
export async function assertAccountActiveUnlocked(tx, userId) {
  await requireActiveRow(tx, requireUuid(userId));
}

export async function requestDeletion(tx, userId) {
  userId = requireUuid(userId);
  await lockAccountLifecycle(tx, [userId]);
  const [existing] = await tx.unsafe('select * from public.account_deletion_requests where old_user_id=$1;', [userId]);
  if (existing) return existing;
  await assertAccountActive(tx, userId);
  const [row] = await tx.unsafe(`insert into public.account_deletion_requests(request_id,old_user_id)
    values($1,$2) returning *;`, [randomUUID(), userId]);
  return row;
}

export function deletionStatus(row) {
  if (!row) return null;
  return { requestId: row.request_id, status: row.status, phase: row.phase,
    accepted: row.accepted_at != null, completed: row.status === 'COMPLETED', requiresIntervention: row.incident === true && row.status !== 'COMPLETED',
    retryable: !['ERROR', 'COMPLETED'].includes(row.status) };
}

export async function getDeletionStatus(tx, userId) {
  const [row] = await tx.unsafe('select * from public.account_deletion_requests where old_user_id=$1;', [requireUuid(userId)]);
  return deletionStatus(row);
}

// SQL phase adapters MUST call this in the same transaction as their effects.
// It serializes with takeover/error transitions, not external network effects.
export async function assertDeletionLease(tx, { requestId, generation, phase }) {
  requireUuid(requestId);
  const [row] = await tx.unsafe(`select * from public.account_deletion_requests
    where request_id=$1 and lease_generation=$2 and phase=$3
      and status='PROCESSING' and lease_until>clock_timestamp() for update;`, [requestId, generation, phase]);
  if (!row) throw Object.assign(new Error('deletion_lease_lost'), { code: 'deletion_lease_lost' });
  return row;
}

// One bounded durable phase per invocation. External adapters must be exact-owner,
// idempotent and reconcile lost responses. Lease CAS fences progress, not an
// in-flight external side effect; it is NOT a PostgreSQL+Redis transaction.
export async function advanceDeletion({ beginSql, requestId, steps, klog = () => {} }) {
  requireUuid(requestId);
  if (!PHASES.slice(0, -1).every((phase) => typeof steps?.[phase] === 'function')) {
    throw Object.assign(new Error('deletion_dependencies_incomplete'), { code: 'deletion_dependencies_incomplete' });
  }
  const row = await beginSql(async (tx) => {
    const [claimed] = await tx.unsafe(`update public.account_deletion_requests set
      status='PROCESSING', lease_generation=lease_generation+1,
      lease_until=clock_timestamp()+interval '120 seconds'
      where request_id=$1 and status in ('PENDING','PROCESSING','RETRY')
      and next_attempt_at<=clock_timestamp() and (lease_until is null or lease_until<clock_timestamp()) returning *;`, [requestId]);
    return claimed;
  });
  if (!row) return { advanced: false };
  if (!PHASES.slice(0, -1).includes(row.phase)) throw new Error('invalid_deletion_phase');
  let result;
  try {
    result = await steps[row.phase]({ userId: row.old_user_id, requestId: row.request_id,
      generation: row.lease_generation, phase: row.phase,
      beginSql, progress: row.progress || {},
      assertLease: (tx) => assertDeletionLease(tx, { requestId: row.request_id, generation: row.lease_generation, phase: row.phase }) });
    if (result?.waitUntil) {
      const until = new Date(result.waitUntil);
      if (!Number.isFinite(until.getTime()) || until.getTime() <= Date.now()) throw new Error('invalid_wait');
      await beginSql((tx) => tx.unsafe(`update public.account_deletion_requests set
        status='PENDING',lease_until=null,next_attempt_at=$3,actionable_since=$4
        where request_id=$1 and lease_generation=$2 and status='PROCESSING' and lease_until>clock_timestamp();`,
      [requestId,row.lease_generation,until.toISOString(),result.actionableAt || until.toISOString()]));
      klog('account_deletion_waiting', { stage: row.phase,
        code: row.phase === 'poker' ? 'waiting_for_game' : 'scheduled_wait', outcome: 'waiting' });
      return { advanced:false, waiting:true };
    }
    // Explicit success only; a missing/uncertain outcome never completes a phase.
    if (result?.done !== true) throw Object.assign(new Error('dependency_unavailable'), { code: 'dependency_unavailable' });
  } catch (error) {
    const financial = error?.code === 'financial_mismatch';
    let incident = financial;
    if (financial) {
      // A discovered financial discrepancy must not vanish when a lease expires.
      // SQL adapters serialize this condition with actual effects using assertLease.
      await beginSql((tx) => tx.unsafe(`update public.account_deletion_requests set
        status=case when status='COMPLETED' then status else 'ERROR' end,
        error_code='financial_mismatch', incident=true, lease_until=null
        where request_id=$1;`, [requestId]));
    } else {
      const [retried] = await beginSql((tx) => tx.unsafe(`update public.account_deletion_requests set
        status='RETRY', error_code='dependency_unavailable', incident=incident or actionable_since<clock_timestamp()-interval '30 minutes',
        lease_until=null, next_attempt_at=clock_timestamp()+interval '30 seconds'
        where request_id=$1 and lease_generation=$2 and status='PROCESSING' and lease_until>clock_timestamp() returning incident;`,
      [requestId, row.lease_generation]));
      incident = retried?.incident === true && row.incident !== true;
    }
    if (incident) klog('account_deletion_operator_incident', pokerFailure(row.phase, error, 'incident'));
    else if (row.phase !== 'burn') klog('account_deletion_retry', pokerFailure(row.phase, error));
    return { advanced: false, retryable: !financial, incident, financial };
  }
  return beginSql(async (tx) => {
    const next = PHASES[PHASES.indexOf(row.phase) + 1];
    const [updated] = await tx.unsafe(`update public.account_deletion_requests set phase=$3,
      status=$4, accepted_at=coalesce(accepted_at,clock_timestamp()), progress_at=clock_timestamp(),
      actionable_since=clock_timestamp(), progress=jsonb_set(progress,ARRAY[$5::text],coalesce(progress->$5::text,'{}'::jsonb) || ($6::text)::jsonb),
      completed_at=case when $3='completed' then clock_timestamp() else null end,
      lease_until=null, error_code=null, next_attempt_at=clock_timestamp()
      where request_id=$1 and lease_generation=$2 and status='PROCESSING' and lease_until>clock_timestamp() returning *;`,
    [requestId, row.lease_generation, next, next === 'completed' ? 'COMPLETED' : 'PENDING', row.phase, JSON.stringify({ done:true })]);
    return { advanced: !!updated, state: deletionStatus(updated) };
  });
}

// Official documented Supabase Auth Admin HTTP API, without adding an SDK.
// Only the final auth phase may call this, after financial/Storage dependencies.
export async function deleteAuthUser({ userId, supabaseUrl, serviceRoleKey, authorizeDeletion, fetchImpl = globalThis.fetch }) {
  userId = requireUuid(userId);
  if (typeof authorizeDeletion !== 'function') throw new Error('auth_delete_intent_required');
  // Caller must durably persist Auth intent and validate finalized prerequisites,
  // exact owner/phase/generation. Revalidate immediately before the external effect.
  await authorizeDeletion(userId, 'lookup');
  const base = new URL(supabaseUrl);
  if (base.protocol !== 'https:' || base.username || base.password || base.pathname !== '/' || base.search || base.hash || !serviceRoleKey) {
    throw new Error('auth_delete_unconfigured');
  }
  const url = base.origin + '/auth/v1/admin/users/' + userId;
  const headers = { apikey: serviceRoleKey, authorization: 'Bearer ' + serviceRoleKey };
  const read = () => fetchImpl(url, { headers, redirect: 'error', signal: AbortSignal.timeout(15000) });
  const before = await read();
  const reconcile = async () => {
    await authorizeDeletion(userId, 'absent');
    return { done: true, reconciled: true };
  };
  if (before.status === 404) return reconcile();
  if (!before.ok) throw new Error('auth_lookup_failed');
  const existing = await before.json();
  if ((existing?.id || existing?.user?.id) !== userId) throw new Error('auth_identity_mismatch');
  await authorizeDeletion(userId, 'delete', existing.user || existing);
  try {
    const removed = await fetchImpl(url, { method: 'DELETE', headers, redirect: 'error', signal: AbortSignal.timeout(15000) });
    if (removed.ok) return { done: true };
  } catch {
    // A lost response may follow a committed delete. Reconcile exact old UUID.
  }
  await authorizeDeletion(userId, 'lookup');
  const after = await read();
  if (after.status === 404) return reconcile();
  throw new Error('auth_delete_unconfirmed');
}


export async function scanDeletionRequests(beginSql, limit = 10) {
  limit = Math.max(1, Math.min(10, Number(limit) || 10));
  return beginSql((tx) => tx.unsafe(`select request_id from public.account_deletion_requests
    where status in ('PENDING','PROCESSING','RETRY') and next_attempt_at<=clock_timestamp()
      and (lease_until is null or lease_until<clock_timestamp()) order by next_attempt_at limit $1;`, [limit]));
}

export async function issueDeletionStatusAccess(tx, userId) {
  const token = randomBytes(32).toString('base64url');
  const hash = createHash('sha256').update(token).digest('hex');
  const [row] = await tx.unsafe(`update public.account_deletion_requests set status_token_hash=$2,
    status_token_expires_at=clock_timestamp()+interval '24 hours' where old_user_id=$1 returning *;`, [requireUuid(userId),hash]);
  if (!row) throw new Error('deletion_request_missing');
  return { ...deletionStatus(row), statusToken:token };
}

export async function readDeletionStatusAccess(tx, requestId, token) {
  requireUuid(requestId);
  if (typeof token !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(token)) return null;
  const [row] = await tx.unsafe(`select * from public.account_deletion_requests where request_id=$1
    and status_token_hash=$2 and status_token_expires_at>clock_timestamp();`,
  [requestId,createHash('sha256').update(token).digest('hex')]);
  return deletionStatus(row);
}


// Authorization and synchronous transport enqueue share the acceptance lock.
// A frame already enqueued before acceptance cannot be recalled from the network.
export function queueAccountPrivateFrame({ws,connection,ownerId,frame,beginSql,close,canDeliver=()=>true}) {
  ws.__deletionSendCount=(ws.__deletionSendCount || 0)+1;
  if (ws.__deletionSendCount>100) { ws.__deletionSendCount--; close('send_queue_full'); return Promise.resolve(); }
  ws.__deletionSendTail=(ws.__deletionSendTail || Promise.resolve()).then(() => beginSql(async(tx)=>{
    await assertAccountActive(tx,ownerId);
    if (ws.readyState===1 && connection.session?.userId===ownerId && !connection.sessionInvalidated && canDeliver()) ws.send(JSON.stringify(frame));
  })).catch(()=>close('account_not_active')).finally(()=>{ws.__deletionSendCount--;});
  return ws.__deletionSendTail;
}
