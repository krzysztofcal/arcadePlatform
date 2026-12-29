# Checks and rollout
## Local
- `node --test tests/poker-referrals.behavior.test.mjs` (PGlite). With `REFERRAL_TEST_POSTGRES=1` and PostgreSQL 17 `initdb`/`pg_ctl` on PATH the same tests start their own temporary cluster and add two parallel workers and a settlement during a sweep. Never give it a shared database.
- `node scripts/check-db-migrations.mjs`, `tests/feature-switches.test.mjs`, `tests/app-api-contract.test.mjs`, `tests/account-auth.contract.test.mjs`, `tests/mobile-poker-*.test.mjs`, missions and achievements tests.
- Run `tests/bonus-campaigns.transaction.test.mjs` on the migrated disposable PostgreSQL fixture in the Tests workflow. Verify the campaign trigger rejects the old payment type and both new receipts have replay entries.

## Order, every step with its own OWNER GO
1. Confirm the original referral migration and apply `20261229140000_poker_referral_reward.sql` through `DB Stage Apply PR` for the exact PR head, file and SHA-256. Keep grants off. The ledger module ships with WS. Verify matching WS Preview, Netlify Preview and APK Stage before readiness.
2. Switch `poker_referrals` on Stage. Check the PL and EN texts, the link, signup by email and Google, refresh, decline, and the paused view.
3. After separate approval for Stage grants and a funded test with named test accounts, check zero referral payments before play. Settle one online hand with a manual move, run the approved sweep and verify both receipts and balance changes. A second sweep and subsequent hands must pay nothing. The worker does not run on a preview by itself.
4. After owner merge, apply the Production equivalent and release the updated services and clients with invitations and grants still off. Check pending pairs and their earliest settlement before activation.
5. Before activation, review Terms and Privacy wording for the promotion and the address digest, and Data safety for the Android app.
6. Switch `poker_referrals` on Production, then the separate migration that sets `grants=true`.

## Stop
Switch off `poker_referrals` to stop new invitations. Hands of accepted invitations still count and awards continue. `grants=false` stops awards, qualified pairs wait. Never delete pairs or reverse ledger rows by hand.

On `referral_reconciliation_required` inspect the held pair read-only and compare both ledger keys. Any repair needs its own GO.
