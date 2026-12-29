# Checks and rollout
## Local
- `node --test tests/poker-referrals.behavior.test.mjs` (PGlite). With `REFERRAL_TEST_POSTGRES=1` and PostgreSQL 17 `initdb`/`pg_ctl` on PATH the same tests start their own temporary cluster and add two parallel workers and a settlement during a sweep. Never give it a shared database.
- `node scripts/check-db-migrations.mjs`, `tests/feature-switches.test.mjs`, `tests/app-api-contract.test.mjs`, `tests/account-auth.contract.test.mjs`, `tests/mobile-poker-*.test.mjs`, missions and achievements tests.

## Order, every step with its own OWNER GO
1. Stage migration through `DB Stage Apply PR` for the exact PR head, file and SHA-256.
2. Switch `poker_referrals` on Stage. Check the PL and EN texts, the link, signup by email and Google, refresh, decline, and the paused view.
3. Funded Stage test with named test accounts: ten hands, one sweep, both receipts, balances before and after. The worker does not run on a preview by itself.
4. Merge, Production migration, WWW release. Everything is still off.
5. Before activation: Terms and Privacy wording for the promotion and the address digest, Data safety for the Android app.
6. Switch `poker_referrals` on Production, then the separate migration that sets `grants=true`.

## Stop
Switch off `poker_referrals`: no new invitations. Hands of accepted invitations still count and awards continue. `grants=false` stops awards, qualified pairs wait. Never delete pairs or reverse ledger rows by hand.

On `referral_reconciliation_required` inspect the held pair read-only and compare both ledger keys. Any repair needs its own GO.
