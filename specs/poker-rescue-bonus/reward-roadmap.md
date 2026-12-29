# CH reward roadmap

Rescue and referrals have separate activation gates. Achievement and level amounts below are proposals. Keep each launch separate, default off and subject to economy and abuse review. All balances are virtual and have no cash-out.

## 1. Verify first-hand referrals before activation

[PR #1603](https://github.com/krzysztofcal/arcadePlatform/pull/1603) introduced the [#1595 invitation flow](../1595-referrals/spec.md). Keep `poker_referrals` and `private.referral_settings.grants` off until the corresponding [rollout steps](../1595-referrals/quickstart.md) are approved.

- One settled online hand with the new player's own action within 336 hours of registration qualifies the pair if the other eligibility checks pass. The first five qualifying pairs per inviter per UTC month earn 500 CH for the newcomer and 1,000 CH for the inviter.
- `grant` in `netlify/functions/_shared/poker-referrals.mjs` uses `POKER_REFERRAL_REWARD` for both credits. `tests/bonus-campaigns.transaction.test.mjs` checks the real deferred campaign trigger still rejects `PROMO_BONUS` without a claim and verifies both referral receipts. Check pending pairs, prior receipts and holds before activation.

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
