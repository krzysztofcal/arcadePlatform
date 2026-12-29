import { createHash } from "node:crypto";
import { assertAccountActive } from "../../shared/account-deletion.mjs";
import { DEFAULT_CASH_TABLE_BUY_IN_CHIPS as TARGET } from "../../shared/poker-domain/table-economy.mjs";
import { baseHeaders, beginSql, corsHeaders, extractBearerToken, klog, verifySupabaseJwt } from "./_shared/supabase-admin.mjs";
import { postTransaction } from "./_shared/chips-ledger.mjs";
import { featureSwitches } from "./_shared/feature-switches.mjs";
import { withLegacyHandler } from "./_shared/with-legacy-handler.mjs";

const COOLDOWN = 4 * 60 * 60 * 1000;
const DAILY_MAX = 3;
const day = date => date.toISOString().slice(0, 10);

export function rescueWindow(row) {
  const now = new Date(row.server_now);
  const last = row.claimed_at == null ? null : new Date(row.claimed_at);
  const count = last && day(last) === day(now) ? Number(row.daily_count) : 0;
  const midnight = Date.parse(day(now)) + 86400000;
  const next = Math.max(last ? last.getTime() + COOLDOWN : 0, count >= DAILY_MAX ? midnight : 0);
  return { now, count, next };
}

// Re-evaluate the offer after taking the lifecycle and wallet locks on POST.
// Use a fresh statement after any wait so a concurrent buy-in and its seat are visible together.
async function inspect(tx, userId, claiming) {
  if (claiming) {
    await assertAccountActive(tx, userId);
    const [wallet] = await tx.unsafe("select id from public.chips_accounts where user_id=$1 and account_type='USER' for update", [userId]);
    if (!wallet) return { enabled: false };
  }
  const [row] = await tx.unsafe(`
    select a.balance, a.next_entry_seq, c.claimed_at, c.daily_count, clock_timestamp() as server_now,
      exists(select 1 from public.poker_seats s where s.user_id=a.user_id
        and (s.status is distinct from 'INACTIVE' or s.stack is distinct from 0 or s.leave_after_hand is not false))
      or exists(select 1 from public.poker_tournament_entries e join public.poker_tournaments t on t.id=e.tournament_id
        where e.user_id=a.user_id and e.state='ACTIVE' and t.state not in ('FINISHED','CANCELLED')) as pending
    from public.chips_accounts a
    join auth.users u on u.id=a.user_id
    join public.user_profiles p on p.user_id=a.user_id
    left join private.poker_rescue_claims c on c.user_id=a.user_id
    where a.user_id=$1 and a.account_type='USER' and a.status='active' and a.balance >= 0 and a.balance < $2
      and a.poker_access_override is distinct from 'FORCE_RESTRICTED' and p.public_profile_blocked is false
      and u.is_anonymous is false and u.deleted_at is null and (u.banned_until is null or u.banned_until <= now())
      and not exists(select 1 from public.account_deletion_requests where old_user_id=u.id)
      and exists(select 1 from private.feature_switches where name='poker_rescue' and enabled)
      and exists(select 1 from private.profile_terms_policy t join private.profile_terms_receipts r
        on r.terms_version=t.version and r.subject_kind='account' and r.subject_id=u.id::text
        and (r.expires_at is null or r.expires_at>now()) where t.singleton and t.active)`, [userId, TARGET]);
  if (!row) return { enabled: false };
  if (row.pending) return { enabled: true, reason: "pending" };

  const { now, count, next } = rescueWindow(row);
  if (next > now.getTime()) {
    return { enabled: true, reason: count >= DAILY_MAX ? "limit" : "cooldown",
      serverNow: now.toISOString(), nextEligibleAt: new Date(next).toISOString() };
  }
  // Optimistic version only. The client never chooses the amount, slot, time or owner.
  const amount = TARGET - Number(row.balance);
  const offerId = createHash("sha256").update([userId, day(now), count, row.next_entry_seq, amount].join(":")).digest("hex");
  return { enabled: true, reason: "ready", amount, target: TARGET, offerId, serverNow: now.toISOString(), remaining: DAILY_MAX - count };
}

async function claim(tx, userId, offerId, write) {
  const offer = await inspect(tx, userId, true);
  if (offer.reason !== "ready" || offer.offerId !== offerId) return null;
  const { amount, serverNow } = offer;
  const slot = DAILY_MAX - offer.remaining + 1;
  const key = `poker-rescue:${userId}:${serverNow.slice(0, 10)}:${slot}`;
  const metadata = { source: "poker_rescue", amount, slot };
  const result = await write({
    userId, txType: "POKER_RESCUE_BONUS", idempotencyKey: key, reference: key, description: "Poker rescue bonus",
    metadata, createdBy: userId, tx,
    entries: [
      { accountType: "USER", userId, amount, metadata: { ...metadata, entry_role: "bonus_recipient" } },
      { accountType: "SYSTEM", systemKey: "GENESIS", amount: -amount, metadata: { ...metadata, entry_role: "genesis_offset" } }
    ]
  });
  const transactionId = result?.transaction?.id;
  if (!transactionId || Number(result.account?.balance) !== TARGET) throw new Error("rescue_receipt_mismatch");
  await tx.unsafe(`insert into private.poker_rescue_claims(user_id,claimed_at,daily_count) values ($1,$2,$3)
    on conflict (user_id) do update set claimed_at=excluded.claimed_at, daily_count=excluded.daily_count`,
    [userId, serverNow, slot]);
  return { claimed: true, amount, transactionId, account: { ...result.account, balance: Number(result.account.balance) } };
}

async function allowRequest(userId, read) {
  const { atomicRateLimitIncr } = await import("./_shared/store-upstash.mjs");
  const bucket = createHash("sha256").update(userId).digest("hex");
  const key = `poker:rescue:${read ? "read" : "claim"}:${bucket}:${Math.floor(Date.now() / 60000)}`;
  const { count } = await atomicRateLimitIncr(key, 60);
  return count > 0 && count <= (read ? 30 : 12);
}

export function createPokerRescueHandler(deps = {}) {
  const env = deps.env || process.env;
  const begin = deps.beginSql || beginSql;
  const verify = deps.verifySupabaseJwt || verifySupabaseJwt;
  const enabled = deps.isSwitchEnabled || (() => featureSwitches.isEnabled("poker_rescue"));
  return async (event) => {
    const cors = corsHeaders(event.headers?.origin || event.headers?.Origin);
    const reply = (statusCode, body) => ({
      statusCode,
      headers: { ...baseHeaders(), ...(cors || {}), "access-control-allow-methods": "GET, POST, OPTIONS", "cache-control": "no-store" },
      body: statusCode === 204 ? "" : JSON.stringify(body)
    });
    if (env.CHIPS_ENABLED !== "1") return reply(404, { error: "not_found" });
    if (!cors) return reply(403, { error: "forbidden_origin" });
    if (event.httpMethod === "OPTIONS") return reply(204);
    const get = event.httpMethod === "GET";
    if (!get && event.httpMethod !== "POST") return reply(405, { error: "method_not_allowed" });
    try {
      const auth = await verify(extractBearerToken(event.headers));
      if (!auth?.valid || !auth.userId || auth.user?.claims?.is_anonymous) return reply(401, { error: "unauthorized" });
      if (!await enabled()) return get ? reply(200, { enabled: false }) : reply(403, { error: "not_enabled" });
      if (!await (deps.allowRequest || allowRequest)(auth.userId, get)) return reply(429, { error: "rate_limit" });
      if (get) return reply(200, await begin(tx => inspect(tx, auth.userId, false)));
      let body;
      try { if (typeof event.body === "string" && event.body.length <= 128) body = JSON.parse(event.body); } catch {}
      if (typeof body?.offerId !== "string" || !/^[a-f0-9]{64}$/.test(body.offerId) || Object.keys(body).length !== 1) {
        return reply(400, { error: "invalid_request" });
      }
      const result = await begin(tx => claim(tx, auth.userId, body.offerId, deps.postTransaction || postTransaction));
      if (!result) return reply(409, { error: "offer_changed" });
      klog("poker_rescue_claimed", { amount: result.amount, transactionId: result.transactionId });
      return reply(200, result);
    } catch (error) {
      if (error?.code === "account_not_active") return reply(409, { error: "account_not_active" });
      klog("poker_rescue_failed", { method: event.httpMethod });
      return reply(503, { error: "unavailable" });
    }
  };
}

export const legacyHandler = createPokerRescueHandler();
export default withLegacyHandler(legacyHandler);
