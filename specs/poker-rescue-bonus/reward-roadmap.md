# CH reward roadmap

Only rescue is implemented in this change. Amounts below for new features are proposals. Keep each launch separate, default off and subject to economy and abuse review. All balances are virtual and have no cash-out.

## 1. Repair and verify existing referrals

[PR #1603](https://github.com/krzysztofcal/arcadePlatform/pull/1603) implements the [#1595 invitation flow](../1595-referrals/spec.md). Keep `poker_referrals` and `private.referral_settings.grants` off until the following checks pass.

- Reproduce the payout failure in `tests/poker-referrals.behavior.test.mjs` with the real deferred campaign trigger installed. In a disposable PostgreSQL test the tenth qualifying hand led to `Atomic bonus claim required` on commit. Both balances remained unchanged. The isolated referral fixture lacks this trigger.
- `grant` in `netlify/functions/_shared/poker-referrals.mjs` currently posts `PROMO_BONUS` without a `public.bonus_claims` row. `private.account_campaign_quota_guard` in `20261020190000_account_bonus_uuid_policy.sql` requires one. Introduce a dedicated full-replay referral ledger type through a forward migration and keep that guard intact. Reconcile any existing receipts or held pairs before changing payout behavior. Preserve both role-specific keys and one atomic pair payment.
- Verify `bindInvitation`, `evaluatePending` and the scheduled sweep. Require ten distinct qualifying settled hands with an actual player action within 336 hours of registration. Award 500 CH to the newcomer and 1,000 CH to the inviter. Test nine hands, the deadline, replay, self-referral, five rewarded pairs per inviter per UTC month, concurrent sixth qualification, a lone receipt, account deletion and rollback on either leg. Follow [the existing rollout](../1595-referrals/quickstart.md) with separate approval for grants.

## 2. Reward durable poker achievements

Start with participation milestones. Propose 50 CH for `hands_10`, 150 CH for `hands_100` and 500 CH for `hands_1000`. Total initial exposure is 700 CH per account. Avoid balance milestones, stakes, pot size and random hand strength as payment triggers.

- In `netlify/functions/poker-achievements.mjs` read authoritative `public.poker_player_achievements` unlocks from [#803](../803-achievements/spec.md). Use a versioned reward schedule with a UTC start time. Only unlocks at or after launch qualify. Existing achievements remain visible.
- Keep settlement independent. Show a claim action in `js/achievements.js` after the unlock is persisted. Recheck owner, account, code and `unlocked_at` under lock. Enforce one receipt per account and code even after schedule changes. The introductory schedule must never fund the same unlock twice.
- Test pre-launch unlocks, duplicate settlement, hidden and excluded codes, parallel claims, tampered amounts, rollback and retries after archival. Verify authenticated web and APK claims against the same wallet.

## 3. Reward level gains

Propose 100 CH per newly crossed account XP level from level 2. For example, a jump from level 4 to 7 earns 300 CH once. Confirm budget and eligibility of each XP source before launch.

- Use `readXpTotals` in `netlify/functions/_shared/xp-ledger.mjs` and `computeXpLevel` in `netlify/functions/_shared/xp-level.mjs`. Capture a trusted starting level before the first eligible post-launch XP award. Hold claims if the baseline is missing or the authoritative XP store is unavailable. Exclude guest conversion, imports and administrative corrections from paid increases. Require trustworthy source attribution before enabling.
- Keep a durable highest settled level in PostgreSQL. Reconcile a verified XP snapshot with that watermark under the lifecycle lock. Never lower it. Use one receipt and stable key per account and crossed level, with bounded catch-up batches. A failure during reconciliation must leave the level available for retry. Keep XP recording independent of CH writes.
- Test exact thresholds, multi-level advances, concurrent devices, duplicate events, XP corrections, missing Redis data, recovery after interruption and deletion. Display the bonus in the profile after a confirmed credit.

## Shared acceptance criteria

For new awards, use dedicated ledger types, GENESIS offsets and durable receipts with unique constraints. Protect admission with default-off switches. Reconciliation of existing obligations must remain possible. Review amounts with projected issuance, monitor actual daily CH issued and investigate abuse before expanding. No client selects a payment amount. Never initiate a purchase, ad or random draw.
