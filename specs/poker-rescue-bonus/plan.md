# Implementation and verification

## Constitution check

Use the existing signed-in Chips client, account lifecycle lock and balanced transaction writer. WS retains all game decisions. No additional polling of tables or client-reported stacks. Only financial, authorization and installed-client contract tests enter the suite. Verify presentation in the browser and on Stage.

## Write path

1. `netlify/functions/poker-rescue.mjs` checks `CHIPS_ENABLED`, identity and the default-off `poker_rescue` switch. Use the shared rate limiter before querying wallets, allowing 30 reads and 12 claim attempts per account per minute. GET has no wallet effects. POST accepts only `offerId`. This version identifies the quoted state and confers no authority.
2. `inspect` takes the lifecycle lock with `assertAccountActive` on claims and locks the USER account. Read a fresh snapshot after any wait, including the switch, indexed pending seats, tournament status and database time. The existing [Read Committed](https://www.postgresql.org/docs/current/transaction-iso.html) wallet writes serialize with this [row lock](https://www.postgresql.org/docs/current/explicit-locking.html). Admission is decided at that check. No table lock or WS call is needed.
3. `rescueWindow` computes the later of four hours after payment and the next UTC midnight when capped. `claim` uses a stable user/day/ordinal key. `netlify/functions/_shared/chips-ledger.mjs` posts `POKER_RESCUE_BONUS` from GENESIS, keeps full replay and checks the resulting balance in the same transaction as the private counter. The campaign guard stays intact. The catalog of full replay types in `scripts/ops/chips-ledger-missing-table-bot-retirement.mjs` stays aligned.
4. `poker/poker.js` requests offers from `js/chips/client.js` for low balances, insufficient funds, relevant foreground and bonus refreshes. `poker/index.html` shows the shared banner. `js/i18n.js` supplies both languages. Timers update locally until expiry. The server returns one small offer or one receipt without seat details. No game-history downloads. Old clients ignore the new endpoint.

## Delivery

Apply only `supabase/migrations/20261229130000_poker_rescue.sql` after all prerequisites, including the referral switch migration. Confirm the new enum, [private RLS table](https://supabase.com/docs/guides/database/postgres/row-level-security), index, disabled switch and history. Check seat index build time and lock impact on Stage before approving a Production equivalent. The manifest tracks that separate approval.

Use the [switch runbook](../../docs/runtime-feature-switches.md). Plan for the switch cache on enable. Turning it off prevents new admissions while preserving completed ledger entries and cooldowns. Do not remove the enum or counter. The WS image includes the ledger module. Follow the exact-SHA WS Preview gate alongside Netlify Preview and APK Stage before readiness. Each migration, funded smoke, deployment, activation and release requires its respective OWNER authorization.
