import { assertAccountActive } from "../../../shared/account-deletion.mjs";
import { beginSql, executeSql, klog } from "./supabase-admin.mjs";
import { postTransaction } from "./chips-ledger.mjs";

const GENESIS_SYSTEM_KEY = "GENESIS";
const PROMO_BONUS_TX_TYPE = "PROMO_BONUS";
const CLAIM_POLICIES = new Set(["once", "daily", "weekly", "monthly"]);

function toIso(value) {
  if (!value) return null;
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value.toISOString();
  }
  if (typeof value !== "string") return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
}

function parseJsonObject(value) {
  if (value && typeof value === "object" && !Array.isArray(value)) return value;
  if (typeof value !== "string" || !value.trim()) return {};
  try {
    const parsed = JSON.parse(value);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch (_error) {
    return {};
  }
}

function normalizeCampaign(row) {
  if (!row) return null;
  const claimPolicy = CLAIM_POLICIES.has(row.claim_policy) ? row.claim_policy : "once";
  return {
    id: row.id,
    code: row.code,
    title: row.title,
    description: row.description || "",
    campaignType: row.campaign_type,
    amount: Number(row.amount),
    status: row.status,
    startsAt: toIso(row.starts_at),
    endsAt: toIso(row.ends_at),
    eligibilityType: row.eligibility_type,
    eligibilityConfig: parseJsonObject(row.eligibility_config),
    claimPolicy,
    maxTotalClaims: row.max_total_claims == null ? null : Number(row.max_total_claims),
  };
}

function buildClaimPeriodKey(claimPolicy = "once", now = new Date()) {
  if (claimPolicy === "once") return "once";
  const date = now instanceof Date ? now : new Date(now);
  if (Number.isNaN(date.getTime())) return "once";

  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");

  if (claimPolicy === "daily") return `${year}-${month}-${day}`;
  if (claimPolicy === "monthly") return `${year}-${month}`;
  if (claimPolicy === "weekly") {
    const weekDate = new Date(Date.UTC(year, date.getUTCMonth(), date.getUTCDate()));
    const dayOfWeek = weekDate.getUTCDay() || 7;
    weekDate.setUTCDate(weekDate.getUTCDate() + 4 - dayOfWeek);
    const weekYear = weekDate.getUTCFullYear();
    const yearStart = new Date(Date.UTC(weekYear, 0, 1));
    const week = Math.ceil(((weekDate - yearStart) / 86400000 + 1) / 7);
    return `${weekYear}-W${String(week).padStart(2, "0")}`;
  }

  return "once";
}

function buildCampaignIdempotencyKey(campaignCode, userId, claimPeriodKey = "once") {
  const base = `bonus:${campaignCode}:${userId}`;
  return claimPeriodKey && claimPeriodKey !== "once" ? `${base}:${claimPeriodKey}` : base;
}

async function fetchUserCreatedAt(userId, runSql = executeSql) {
  const rows = await runSql(
    `
select created_at, is_anonymous
from auth.users
where id = $1
limit 1;
`,
    [userId],
  );
  return rows?.[0] ? { createdAt: toIso(rows[0].created_at), anonymous: rows[0].is_anonymous !== false } : null;
}

async function fetchActiveCampaignRows(runSql = executeSql, code = null) {
  return await runSql(
    `
select id, code, title, description, campaign_type, amount, status, starts_at, ends_at,
       eligibility_type, eligibility_config, claim_policy, max_total_claims
from public.bonus_campaigns
where status = 'active'
  and starts_at <= timezone('utc', now())
  and (ends_at is null or ends_at > timezone('utc', now()))
  and ($1::text is null or code = $1)
  and ($1::text is not null or campaign_type <> 'easter_egg')
order by starts_at asc, code asc;
`,
    [code],
  );
}

async function fetchWelcomeGrantConflict(userId, runSql = executeSql) {
  const rows = await runSql(
    `
select id
from public.chips_transactions
where user_id = $1
  and (
    tx_type = 'WELCOME_BONUS'
    or idempotency_key = $2
    or (tx_type = 'PROMO_BONUS' and metadata->>'campaign_type' = 'welcome')
  )
limit 1;
`,
    [userId, `welcome-bonus:${userId}`],
  );
  return rows?.[0] || null;
}

async function fetchClaim(campaignId, userId, claimPeriodKey, runSql = executeSql) {
  const rows = await runSql(
    `
select id, campaign_id, user_id, transaction_id, idempotency_key, claim_period_key, claimed_at, metadata
from public.bonus_claims
where campaign_id = $1
  and user_id = $2
  and claim_period_key = $3
limit 1;
`,
    [campaignId, userId, claimPeriodKey],
  );
  return rows?.[0] || null;
}

async function fetchPromoTransaction(userId, idempotencyKey, runSql = executeSql) {
  const rows = await runSql(
    `
select id, created_at, metadata
from public.chips_transactions
where user_id = $1
  and tx_type = 'PROMO_BONUS'
  and idempotency_key = $2
limit 1;
`,
    [userId, idempotencyKey],
  );
  return rows?.[0] || null;
}

async function fetchCampaignClaimCount(campaignId, runSql = executeSql) {
  // Campaign lifetime quota survives account/claim cascade. Independent of
  // Account Deletion flags and all cross-account identity mechanisms.
  const totals = await runSql('select paid_count as claim_count from private.bonus_campaign_paid_totals where campaign_id = $1;', [campaignId]);
  if (totals?.[0]) return Number(totals[0].claim_count);
  const rows = await runSql(
    `
select count(*)::bigint as claim_count
from public.bonus_claims
where campaign_id = $1;
`,
    [campaignId],
  );
  return Number(rows?.[0]?.claim_count || 0);
}

async function lockCampaign(campaignId, runSql = executeSql) {
  const rows = await runSql(
    `
select *
from public.bonus_campaigns
where id = $1
for update;
`,
    [campaignId],
  );
  return rows?.[0] || null;
}

async function isAllowlisted(campaignId, userId, runSql = executeSql) {
  const rows = await runSql(
    `
select 1
from public.bonus_campaign_eligible_users
where campaign_id = $1
  and user_id = $2
limit 1;
`,
    [campaignId, userId],
  );
  return rows.length > 0;
}

async function evaluateEligibility(campaign, userId, userCreatedAt, runSql = executeSql) {
  if (!userCreatedAt) return { eligible: false, reason: "user_not_found" };
  const config = campaign.eligibilityConfig || {};

  if (campaign.eligibilityType === "all_accounts") {
    return { eligible: true, reason: "eligible" };
  }

  if (campaign.eligibilityType === "created_after") {
    const threshold = toIso(config.created_at_gte || config.createdAfter || campaign.startsAt);
    if (!threshold) return { eligible: false, reason: "invalid_eligibility_config" };
    const eligible = Date.parse(userCreatedAt) >= Date.parse(threshold);
    return { eligible, reason: eligible ? "eligible" : "created_before_start" };
  }

  if (campaign.eligibilityType === "created_before") {
    const threshold = toIso(config.created_at_lte || config.createdBefore || campaign.startsAt);
    if (!threshold) return { eligible: false, reason: "invalid_eligibility_config" };
    const eligible = Date.parse(userCreatedAt) <= Date.parse(threshold);
    return { eligible, reason: eligible ? "eligible" : "created_after_cutoff" };
  }

  if (campaign.eligibilityType === "allowlist") {
    const eligible = await isAllowlisted(campaign.id, userId, runSql);
    return { eligible, reason: eligible ? "eligible" : "not_allowlisted" };
  }

  return { eligible: false, reason: "unsupported_eligibility_type" };
}

function publicStatus(status) {
  return {
    code: status.campaign.code,
    title: status.campaign.title,
    description: status.campaign.description,
    campaignType: status.campaign.campaignType,
    claimPolicy: status.campaign.claimPolicy,
    amount: status.campaign.amount,
    ...(status.campaign.campaignType === "poker_daily" ? { status: status.campaign.status, dailyRewards: status.dailyRewards, streakDay: status.streakDay, rewardDay: status.rewardDay, claimPeriodKey: status.claimPeriodKey, nextEligibleAt: status.nextEligibleAt, serverNow: status.serverNow } : {}),
    eligible: status.eligible,
    alreadyClaimed: status.alreadyClaimed,
    reason: status.reason,
    transactionId: status.transactionId || null,
  };
}

function validatePokerDaily(campaign) {
  if (campaign.campaignType !== "poker_daily") return true;
  const rewards = campaign.eligibilityConfig?.daily_rewards;
  return Array.isArray(rewards) && rewards.length === 4
    && rewards.every((amount) => Number.isSafeInteger(amount) && amount > 0)
    && campaign.amount === rewards[0] && campaign.claimPolicy === "daily"
    && campaign.eligibilityType === "all_accounts" && campaign.maxTotalClaims === null;
}

function readDailyReceipt(claim, rewards) {
  const metadata = parseJsonObject(claim?.metadata);
  const day = metadata.streak_day;
  if (!claim?.transaction_id || !Number.isSafeInteger(day) || day < 1 || day >= Number.MAX_SAFE_INTEGER
    || metadata.reward_day !== Math.min(day, 4)
    || metadata.amount !== rewards[Math.min(day, 4) - 1]
    || metadata.claim_period_key !== claim.claim_period_key) return null;
  return { streakDay: day, rewardDay: Math.min(day, 4), amount: metadata.amount };
}

async function validDailyEvidence(claim, campaign, userId, runSql) {
  const paid = readDailyReceipt(claim, campaign.eligibilityConfig.daily_rewards);
  if (!paid || claim.idempotency_key !== buildCampaignIdempotencyKey(campaign.code, userId, claim.claim_period_key)) return null;
  const transaction = await fetchPromoTransaction(userId, claim.idempotency_key, runSql);
  if (!transaction) return null;
  const metadata = parseJsonObject(transaction.metadata);
  if (transaction.id !== claim.transaction_id || metadata.amount !== paid.amount || metadata.streak_day !== paid.streakDay) return null;
  return paid;
}

async function campaignStatus(userId, campaign, now, runSql) {
  const base = { campaign, eligible: false, alreadyClaimed: false, reason: "campaign_not_found", transactionId: null };
  if (!campaign) return base;
  const daily = campaign.campaignType === "poker_daily";
  const claimPeriodKey = buildClaimPeriodKey(campaign.claimPolicy, now);
  const idempotencyKey = buildCampaignIdempotencyKey(campaign.code, userId, claimPeriodKey);
  Object.assign(base, { claimPeriodKey, idempotencyKey });
  if (daily) {
    base.serverNow = now.toISOString();
    base.nextEligibleAt = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1)).toISOString();
    if (!validatePokerDaily(campaign)) return { ...base, reason: "invalid_daily_rewards" };
    base.dailyRewards = campaign.eligibilityConfig.daily_rewards;
  }
  const user = await fetchUserCreatedAt(userId, runSql);
  base.createdAt = user?.createdAt || null;
  if ((daily || campaign.campaignType === "welcome" || campaign.campaignType === "easter_egg") && user?.anonymous) return { ...base, reason: "guest_not_eligible" };
  const eligibility = await evaluateEligibility(campaign, userId, base.createdAt, runSql);
  if (!eligibility.eligible) return { ...base, reason: eligibility.reason };
  const claim = await fetchClaim(campaign.id, userId, claimPeriodKey, runSql);
  const transaction = claim ? null : await fetchPromoTransaction(userId, idempotencyKey, runSql);
  const welcomeConflict = (!claim && !transaction && campaign.campaignType === "welcome")
    ? await fetchWelcomeGrantConflict(userId, runSql)
    : null;
  if (claim || transaction || welcomeConflict) {
    if (daily) {
      const paid = await validDailyEvidence(claim, campaign, userId, runSql);
      if (!paid) return { ...base, reason: "invalid_daily_claim" };
      Object.assign(base, paid);
      base.campaign = { ...campaign, amount: paid.amount };
    }
    return { ...base, alreadyClaimed: true, reason: "already_claimed", transactionId: claim?.transaction_id || transaction?.id || welcomeConflict?.id };
  }
  if (daily) {
    const yesterday = buildClaimPeriodKey("daily", new Date(now.getTime() - 86400000));
    const previous = await fetchClaim(campaign.id, userId, yesterday, runSql);
    const paid = previous ? await validDailyEvidence(previous, campaign, userId, runSql) : null;
    if (previous && !paid) return { ...base, reason: "invalid_daily_claim" };
    base.streakDay = paid ? paid.streakDay + 1 : 1;
    base.rewardDay = Math.min(base.streakDay, 4);
    base.campaign = { ...campaign, amount: base.dailyRewards[base.rewardDay - 1] };
  }
  if (campaign.status !== "active" || !campaign.startsAt || Date.parse(campaign.startsAt) > now.getTime()
    || (campaign.endsAt && Date.parse(campaign.endsAt) <= now.getTime())) return { ...base, reason: "campaign_inactive" };
  if (Number.isInteger(campaign.maxTotalClaims) && campaign.maxTotalClaims > 0
    && await fetchCampaignClaimCount(campaign.id, runSql) >= campaign.maxTotalClaims) return { ...base, reason: "max_total_claims_reached" };
  return { ...base, eligible: true, reason: "eligible" };
}

async function getBonusCampaignStatus(userId, campaignCode, deps = {}) {
  const runSql = deps.executeSql || executeSql;
  const rows = await fetchActiveCampaignRows(runSql, campaignCode);
  return campaignStatus(userId, normalizeCampaign(rows?.[0]), deps.now ? new Date(deps.now) : new Date(), runSql);
}

async function listBonusCampaignStatuses(userId, deps = {}) {
  const runSql = deps.executeSql || executeSql;
  const rows = await fetchActiveCampaignRows(runSql, null);
  const items = [];
  for (const row of rows) {
    if (row?.campaign_type === "easter_egg") continue;
    const status = await campaignStatus(userId, normalizeCampaign(row), deps.now ? new Date(deps.now) : new Date(), runSql);
    if (status.campaign) items.push(publicStatus(status));
  }
  if (!deps.includeDailyStatus) return { items };
  const dailyRows = await runSql(`
select * from public.bonus_campaigns
where campaign_type = 'poker_daily' and status in ('active', 'paused', 'ended')
order by (status = 'active') desc, created_at desc, id desc limit 1;
`, []);
  const status = await campaignStatus(userId, normalizeCampaign(dailyRows?.[0]), deps.now ? new Date(deps.now) : new Date(), runSql);
  return { items, dailyBonus: status.campaign ? publicStatus(status) : null };
}

function buildBonusCampaignEntries(userId, campaign, claimPeriodKey = "once") {
  const shared = {
    source: "bonus_campaign",
    campaign_id: campaign.id,
    campaign_code: campaign.code,
    campaign_type: campaign.campaignType,
    claim_policy: campaign.claimPolicy,
    claim_period_key: claimPeriodKey,
    ...campaign.awardMetadata,
  };
  return [
    {
      accountType: "USER",
      userId,
      amount: campaign.amount,
      metadata: { ...shared, entry_role: "bonus_recipient" },
    },
    {
      accountType: "SYSTEM",
      systemKey: GENESIS_SYSTEM_KEY,
      amount: -campaign.amount,
      metadata: { ...shared, entry_role: "genesis_offset" },
    },
  ];
}

async function insertBonusClaim({ campaign, userId, transactionId, idempotencyKey, claimPeriodKey, decisionAt }, runSql = executeSql) {
  const metadata = {
    source: "bonus_campaign",
    campaign_id: campaign.id,
    campaign_code: campaign.code,
    campaign_type: campaign.campaignType,
    claim_policy: campaign.claimPolicy,
    claim_period_key: claimPeriodKey,
    amount: campaign.amount,
    ...campaign.awardMetadata,
  };
  const rows = await runSql(
    `
insert into public.bonus_claims (campaign_id, user_id, transaction_id, idempotency_key, claim_period_key, metadata, claimed_at)
values ($1, $2, $3, $4, $5, ($6::text)::jsonb, $7::timestamptz)
on conflict (campaign_id, user_id, claim_period_key) do update
set metadata = public.bonus_claims.metadata
returning id, campaign_id, user_id, transaction_id, idempotency_key, claim_period_key, claimed_at;
`,
    [campaign.id, userId, transactionId, idempotencyKey, claimPeriodKey, JSON.stringify(metadata), decisionAt],
  );
  return rows?.[0] || null;
}

async function transactionClock(deps, runSql) {
  const value = deps.transactionNow ? await deps.transactionNow() : deps.now || (await runSql("select clock_timestamp() as decision_at;", []))?.[0]?.decision_at;
  const now = new Date(value);
  if (Number.isNaN(now.getTime())) throw new Error("invalid_claim_clock");
  return now;
}

async function claimBonusCampaign(userId, campaignCode, deps = {}) {
  const writeTransaction = deps.postTransaction || postTransaction;
  const begin = deps.beginSql || beginSql;
  const preflight = await getBonusCampaignStatus(userId, campaignCode, deps);
  const empty = { claimed: false, transaction: null, entries: [], account: null };
  if (!preflight.eligible || !preflight.campaign) return { ...preflight, ...empty };
  if (deps.expectedCampaignType && preflight.campaign.campaignType !== deps.expectedCampaignType) {
    return { ...preflight, ...empty, eligible: false, reason: "invalid_campaign_type" };
  }
  if (deps.expectedClaimPolicy && preflight.campaign.claimPolicy !== deps.expectedClaimPolicy) {
    return { ...preflight, ...empty, eligible: false, reason: "invalid_claim_policy" };
  }
  try {
    return await begin(async (sqlTx) => {
      const txSql = (query, params = []) => sqlTx.unsafe(query, params);
      if (typeof deps.assertAccountActive === "function") {
        await deps.assertAccountActive(sqlTx, userId);
      } else if (deps.requireAccountActive === true || !deps.postTransaction) {
        await assertAccountActive(sqlTx, userId);
      }
      if (preflight.campaign.campaignType === "welcome") {
        await txSql("select pg_advisory_xact_lock(hashtextextended($1, 0));", [`welcome-bonus:${userId}`]);
      }
      const campaign = normalizeCampaign(await lockCampaign(preflight.campaign.id, txSql));
      if (deps.expectedCampaignType && campaign?.campaignType !== deps.expectedCampaignType) {
        return { ...preflight, ...empty, campaign, eligible: false, reason: "invalid_campaign_type" };
      }
      if (deps.expectedClaimPolicy && campaign?.claimPolicy !== deps.expectedClaimPolicy) {
        return { ...preflight, ...empty, campaign, eligible: false, reason: "invalid_claim_policy" };
      }
      const now = await transactionClock(deps, txSql);
      const status = await campaignStatus(userId, campaign, now, txSql);
      if (!status.eligible) return { ...status, ...empty };
      const finalNow = await transactionClock(deps, txSql);
      if (buildClaimPeriodKey(campaign.claimPolicy, finalNow) !== status.claimPeriodKey
        || (campaign.endsAt && Date.parse(campaign.endsAt) <= finalNow.getTime())) {
        return { ...status, ...empty, eligible: false, reason: "claim_period_changed" };
      }
      const award = { ...status.campaign };
      if (campaign.campaignType === "poker_daily") award.awardMetadata = {
        streak_day: status.streakDay, reward_day: status.rewardDay,
        amount: award.amount, claim_decision_at: finalNow.toISOString(),
      };
      const entries = buildBonusCampaignEntries(userId, award, status.claimPeriodKey);
      const metadata = { ...entries[0].metadata, amount: award.amount };
      delete metadata.entry_role;
      const result = await writeTransaction({
        userId, txType: PROMO_BONUS_TX_TYPE, idempotencyKey: status.idempotencyKey,
        reference: status.idempotencyKey, description: award.title, metadata, entries,
        createdBy: userId, tx: sqlTx,
      });
      const transactionId = result?.transaction?.id;
      if (!transactionId) throw new Error("bonus_claim_write_failed");
      const claim = await insertBonusClaim({ campaign: award, userId, transactionId,
        idempotencyKey: status.idempotencyKey, claimPeriodKey: status.claimPeriodKey,
        decisionAt: finalNow.toISOString() }, txSql);
      if (!claim?.id || claim.transaction_id !== transactionId) throw new Error("bonus_claim_write_failed");
      klog("bonus_campaign_claimed", { userId, campaignCode, transactionId, amount: award.amount });
      return { ...status, eligible: false, alreadyClaimed: true, claimed: true, reason: "claimed",
        transactionId, claim, transaction: result.transaction, entries: result.entries || [], account: result.account || null };
    });
  } catch (error) {
    klog("bonus_campaign_failed", { userId, campaignCode, reason: error?.code || error?.message || "server_error" });
    throw error;
  }
}

const DEFAULT_WELCOME_CAMPAIGN_CODE = "welcome-2026";
const WELCOME_UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const WELCOME_REQUEST_ID_RE = /^[a-zA-Z0-9_-]{8,96}$/;
const WELCOME_CUTOFF_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?(?:Z|[+-]\d{2}:\d{2})$/;
const BOUNDED_ERROR_CODE_RE = /^[a-z0-9_:-]{1,64}$/i;
const WELCOME_AUTO_GRANT_MAX_ATTEMPTS = 3;
const WELCOME_AUTO_GRANT_RETRY_DELAYS_MS = [50, 150];

function parseAutoGrantCutoff(value) {
  const raw = typeof value === "string" ? value.trim() : "";
  if (!raw || !WELCOME_CUTOFF_RE.test(raw)) return null;
  const ms = Date.parse(raw);
  if (!Number.isFinite(ms)) return null;
  return new Date(ms).toISOString();
}

function boundedAutoGrantCode(error) {
  const code = typeof error?.code === "string" ? error.code.trim() : "";
  if (code && BOUNDED_ERROR_CODE_RE.test(code)) return code;
  return "auto_grant_failed";
}

async function fetchAuthoritativeWelcomeGrantState(userId, campaignCode, runSql) {
  const rows = await runSql(
    `
with locked_campaign as materialized (
  select id, code, title, description, campaign_type, amount, status, starts_at, ends_at,
         eligibility_type, eligibility_config, claim_policy, max_total_claims
  from public.bonus_campaigns
  where code = $2
  for update
)
select
  clock_timestamp() as decision_at,
  (select row_to_json(c) from locked_campaign c) as campaign,
  u.created_at as account_created_at,
  u.is_anonymous as is_anonymous,
  not exists (
    select 1 from public.account_deletion_requests d where d.old_user_id = u.id
  ) as account_active,
  p.active as policy_active,
  p.version as policy_version,
  (
    select count(*)::int
    from private.profile_terms_receipts r_all
    where r_all.subject_kind = 'account'
      and r_all.subject_id = u.id::text
  ) as receipt_count,
  r.terms_version as receipt_version,
  r.request_id as receipt_request_id,
  r.account_user_id as receipt_account_user_id,
  r.expires_at as receipt_expires_at,
  exists (
    select 1 from public.bonus_claims bc
    where bc.campaign_id = (select id from locked_campaign)
      and bc.user_id = u.id
      and bc.claim_period_key = 'once'
  ) as has_campaign_claim,
  exists (
    select 1 from public.chips_transactions t
    where t.user_id = u.id
      and (
        t.tx_type = 'WELCOME_BONUS'
        or t.idempotency_key = ('welcome-bonus:' || u.id::text)
        or (t.tx_type = 'PROMO_BONUS' and (t.idempotency_key = ('bonus:' || $2 || ':' || u.id::text) or t.metadata->>'campaign_type' = 'welcome'))
      )
  ) as has_welcome_tx
from auth.users u
cross join private.profile_terms_policy p
left join private.profile_terms_receipts r
  on r.subject_kind = 'account'
 and r.subject_id = u.id::text
 and r.terms_version = p.version
where u.id = $1::uuid
  and p.singleton = true
limit 1;
`,
    [userId, campaignCode],
  );
  return rows?.[0] || null;
}

function resolveWelcomeAutoConfig(env = process.env) {
  if (env?.CHIPS_ENABLED !== "1") return null;
  const cutoffIso = parseAutoGrantCutoff(env?.WELCOME_AUTO_GRANT_CUTOFF_UTC);
  if (!cutoffIso) return null;
  const configuredCode = typeof env?.WELCOME_AUTO_GRANT_CAMPAIGN_CODE === "string"
    ? env.WELCOME_AUTO_GRANT_CAMPAIGN_CODE.trim()
    : "";
  const campaignCode = configuredCode || DEFAULT_WELCOME_CAMPAIGN_CODE;
  if (!/^[a-z0-9][a-z0-9_-]*$/.test(campaignCode)) return null;
  return { cutoffIso, campaignCode };
}

/**
 * Cheap read-only check used by onboarding GET/POST before triggering welcome-auto.
 */
async function checkFirstWelcomePending({
  userId,
  requestId = undefined,
  termsVersion,
  env = process.env,
  executeSql: runSql = executeSql,
  includeRequestId = false,
  now = undefined,
} = {}) {
  const config = resolveWelcomeAutoConfig(env);
  if (!config) return { outcome: "not_eligible" };
  if (
    typeof userId !== "string" || !WELCOME_UUID_RE.test(userId)
    || typeof termsVersion !== "string" || !termsVersion || termsVersion.length > 64
    || (requestId !== undefined && (typeof requestId !== "string" || !WELCOME_REQUEST_ID_RE.test(requestId)))
  ) {
    return { outcome: "not_eligible" };
  }
  const rows = await runSql(
    `
select
  u.created_at as account_created_at,
  u.is_anonymous as is_anonymous,
  not exists (
    select 1 from public.account_deletion_requests d where d.old_user_id = u.id
  ) as account_active,
  p.active as policy_active,
  p.version as policy_version,
  (
    select count(*)::int
    from private.profile_terms_receipts r_all
    where r_all.subject_kind = 'account'
      and r_all.subject_id = u.id::text
  ) as receipt_count,
  r.terms_version as receipt_version,
  r.request_id as receipt_request_id,
  r.account_user_id as receipt_account_user_id,
  r.expires_at as receipt_expires_at,
  exists (
    select 1 from public.chips_transactions t
    where t.user_id = u.id
      and (
        t.tx_type = 'WELCOME_BONUS'
        or t.idempotency_key = ('welcome-bonus:' || u.id::text)
        or (t.tx_type = 'PROMO_BONUS' and (t.metadata->>'campaign_type' = 'welcome' or t.idempotency_key like 'bonus:welcome%'))
      )
  ) as has_welcome_tx,
  exists (
    select 1 from public.bonus_claims bc
    join public.bonus_campaigns c on c.id = bc.campaign_id
    where bc.user_id = u.id and c.campaign_type = 'welcome'
  ) as has_welcome_claim,
  c.status as campaign_status,
  c.starts_at as campaign_starts_at,
  c.ends_at as campaign_ends_at,
  c.eligibility_type as campaign_eligibility_type,
  c.eligibility_config as campaign_eligibility_config
from auth.users u
cross join private.profile_terms_policy p
left join private.profile_terms_receipts r
  on r.subject_kind = 'account'
 and r.subject_id = u.id::text
 and r.terms_version = p.version
left join public.bonus_campaigns c
  on c.code = $2
 and c.campaign_type = 'welcome'
where u.id = $1::uuid
  and p.singleton = true
limit 1;
`,
    [userId, config.campaignCode],
  );
  const row = rows?.[0];
  const createdAtIso = toIso(row?.account_created_at);
  const receiptMatches = Boolean(
    row
    && row.is_anonymous === false
    && row.account_active === true
    && createdAtIso
    && Date.parse(createdAtIso) >= Date.parse(config.cutoffIso)
    && row.policy_active === true
    && row.policy_version === termsVersion
    && Number(row.receipt_count) === 1
    && row.receipt_version === termsVersion
    && typeof row.receipt_request_id === "string"
    && WELCOME_REQUEST_ID_RE.test(row.receipt_request_id)
    && (requestId === undefined || row.receipt_request_id === requestId)
    && String(row.receipt_account_user_id || "").toLowerCase() === userId.toLowerCase()
    && row.receipt_expires_at == null,
  );
  if (!receiptMatches) return { outcome: "not_eligible" };
  if (row.has_welcome_tx === true || row.has_welcome_claim === true) {
    return { outcome: "already_claimed" };
  }
  const currentMs = (now ? new Date(now) : new Date()).getTime();
  const startsAtIso = toIso(row.campaign_starts_at);
  const endsAtIso = toIso(row.campaign_ends_at);
  if (
    row.campaign_status !== "active"
    || !startsAtIso
    || Date.parse(startsAtIso) > currentMs
    || (endsAtIso && Date.parse(endsAtIso) <= currentMs)
  ) {
    return { outcome: "not_eligible" };
  }
  const eligConfig = parseJsonObject(row.campaign_eligibility_config);
  if (row.campaign_eligibility_type === "created_after") {
    const threshold = toIso(eligConfig.created_at_gte || eligConfig.createdAfter || startsAtIso);
    if (!threshold || Date.parse(createdAtIso) < Date.parse(threshold)) return { outcome: "not_eligible" };
  } else if (row.campaign_eligibility_type === "created_before") {
    const threshold = toIso(eligConfig.created_at_lte || eligConfig.createdBefore || startsAtIso);
    if (!threshold || Date.parse(createdAtIso) > Date.parse(threshold)) return { outcome: "not_eligible" };
  }
  return {
    outcome: "pending",
    ...(includeRequestId ? { requestId: row.receipt_request_id } : {}),
  };
}

/**
 * Attempts a one-time automatic Welcome Bonus grant outside the committed terms transaction.
 */
async function tryFirstWelcome({
  userId,
  requestId,
  termsVersion = undefined,
  env = process.env,
  executeSql: _runSql = executeSql,
  beginSql: begin = beginSql,
  postTransaction: writeTransaction = postTransaction,
  assertAccountActive: assertActive = undefined,
  requireAccountActive = true,
  sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  now = undefined,
} = {}) {
  const config = resolveWelcomeAutoConfig(env);
  if (!config) return { outcome: "not_eligible" };
  const { cutoffIso, campaignCode } = config;
  const hasExplicitVersion = termsVersion !== undefined && termsVersion !== null;
  if (
    typeof userId !== "string" || !WELCOME_UUID_RE.test(userId)
    || typeof requestId !== "string" || !WELCOME_REQUEST_ID_RE.test(requestId)
    || (hasExplicitVersion && (typeof termsVersion !== "string" || !termsVersion || termsVersion.length > 64))
  ) {
    return { outcome: "not_eligible" };
  }

  const normalizedUserId = userId.toLowerCase();
  const attemptGrant = async () => {
    try {
      return await begin(async (sqlTx) => {
        const txSql = (query, params = []) => sqlTx.unsafe(query, params);
        // Lifecycle lock precedes welcome-bonus advisory lock and campaign row lock.
        if (typeof assertActive === "function") {
          await assertActive(sqlTx, userId);
          await txSql("select pg_advisory_xact_lock(hashtextextended($1, 0));", [`welcome-bonus:${normalizedUserId}`]);
        } else if (requireAccountActive === true || !writeTransaction) {
          await txSql(
            "select pg_advisory_xact_lock(hashtextextended($1, 0)), pg_advisory_xact_lock(hashtextextended($2, 0));",
            [`account-lifecycle:${normalizedUserId}`, `welcome-bonus:${normalizedUserId}`],
          );
        } else {
          await txSql("select pg_advisory_xact_lock(hashtextextended($1, 0));", [`welcome-bonus:${normalizedUserId}`]);
        }

        const state = await fetchAuthoritativeWelcomeGrantState(normalizedUserId, campaignCode, txSql);
        const targetVersion = hasExplicitVersion ? termsVersion : state?.policy_version;
        const createdAtIso = toIso(state?.account_created_at);
        const eligibleOnboarding = Boolean(
          state
          && typeof targetVersion === "string"
          && targetVersion.length > 0
          && targetVersion.length <= 64
          && state.is_anonymous === false
          && state.account_active === true
          && createdAtIso
          && Date.parse(createdAtIso) >= Date.parse(cutoffIso)
          && state.policy_active === true
          && state.policy_version === targetVersion
          && Number(state.receipt_count) === 1
          && state.receipt_version === targetVersion
          && state.receipt_request_id === requestId
          && String(state.receipt_account_user_id || "").toLowerCase() === normalizedUserId
          && state.receipt_expires_at == null,
        );
        if (!eligibleOnboarding) return { outcome: "not_eligible" };

        const campaign = normalizeCampaign(state.campaign);
        if (!campaign || campaign.campaignType !== "welcome" || campaign.claimPolicy !== "once") {
          return { outcome: "not_eligible" };
        }
        const decisionNow = now !== undefined ? new Date(now) : new Date(state.decision_at);
        if (Number.isNaN(decisionNow.getTime())) throw new Error("invalid_claim_clock");
        const nowMs = decisionNow.getTime();
        if (
          campaign.status !== "active"
          || !campaign.startsAt
          || Date.parse(campaign.startsAt) > nowMs
          || (campaign.endsAt && Date.parse(campaign.endsAt) <= nowMs)
        ) {
          return { outcome: "not_eligible" };
        }
        const eligibility = await evaluateEligibility(campaign, normalizedUserId, createdAtIso, txSql);
        if (!eligibility.eligible) return { outcome: "not_eligible" };
        if (state.has_campaign_claim === true || state.has_welcome_tx === true) {
          return { outcome: "already_claimed" };
        }
        if (
          Number.isInteger(campaign.maxTotalClaims)
          && campaign.maxTotalClaims > 0
          && await fetchCampaignClaimCount(campaign.id, txSql) >= campaign.maxTotalClaims
        ) {
          return { outcome: "not_eligible" };
        }

        const amount = Number(campaign.amount);
        if (!Number.isSafeInteger(amount) || amount <= 0) {
          klog("welcome_auto_grant_failed", { userId, code: "invalid_award_amount" });
          return { outcome: "pending_recovery" };
        }

        const claimPeriodKey = "once";
        const idempotencyKey = buildCampaignIdempotencyKey(campaign.code, userId, claimPeriodKey);
        const entries = buildBonusCampaignEntries(userId, campaign, claimPeriodKey);
        const metadata = { ...entries[0].metadata, amount };
        delete metadata.entry_role;
        const result = await writeTransaction({
          userId,
          txType: PROMO_BONUS_TX_TYPE,
          idempotencyKey,
          reference: idempotencyKey,
          description: campaign.title,
          metadata,
          entries,
          createdBy: userId,
          tx: sqlTx,
        });
        const transactionId = result?.transaction?.id;
        if (!transactionId) throw new Error("bonus_claim_write_failed");
        const claim = await insertBonusClaim(
          {
            campaign,
            userId,
            transactionId,
            idempotencyKey,
            claimPeriodKey,
            decisionAt: decisionNow.toISOString(),
          },
          txSql,
        );
        if (!claim?.id || claim.transaction_id !== transactionId) throw new Error("bonus_claim_write_failed");
        klog("bonus_campaign_claimed", { userId, campaignCode, transactionId, amount });

        const rawBalance = result.account?.balance;
        const parsedBalance = typeof rawBalance === "number"
          ? rawBalance
          : typeof rawBalance === "string" && rawBalance.trim()
            ? Number(rawBalance)
            : Number.NaN;
        const balance = Number.isSafeInteger(parsedBalance) && parsedBalance >= 0 ? parsedBalance : null;
        return {
          outcome: "granted",
          code: campaign.code || campaignCode,
          amount,
          ...(balance !== null ? { balance } : {}),
        };
      });
    } catch (error) {
      klog("bonus_campaign_failed", { userId, campaignCode, reason: error?.code || error?.message || "server_error" });
      throw error;
    }
  };

  try {
    for (let attempt = 1; attempt <= WELCOME_AUTO_GRANT_MAX_ATTEMPTS; attempt++) {
      try {
        return await attemptGrant();
      } catch (claimError) {
        if (claimError?.code !== "40001" || attempt >= WELCOME_AUTO_GRANT_MAX_ATTEMPTS) {
          throw claimError;
        }
        const delayMs = WELCOME_AUTO_GRANT_RETRY_DELAYS_MS[attempt - 1] ?? 150;
        if (delayMs > 0) await sleep(delayMs);
      }
    }
    return { outcome: "pending_recovery" };
  } catch (error) {
    klog("welcome_auto_grant_failed", { userId, code: boundedAutoGrantCode(error) });
    return { outcome: "pending_recovery" };
  }
}

export {
  DEFAULT_WELCOME_CAMPAIGN_CODE,
  GENESIS_SYSTEM_KEY,
  PROMO_BONUS_TX_TYPE,
  buildBonusCampaignEntries,
  buildCampaignIdempotencyKey,
  buildClaimPeriodKey,
  checkFirstWelcomePending,
  claimBonusCampaign,
  getBonusCampaignStatus,
  listBonusCampaignStatuses,
  parseAutoGrantCutoff,
  publicStatus,
  tryFirstWelcome,
  validatePokerDaily,
};
