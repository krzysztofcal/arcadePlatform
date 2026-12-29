# Rescue verification checklist

- [x] Add the migration, manifest, `poker_rescue` registry entry, workflow choice and runbook row.
- [x] Implement the signed-in endpoint, full replay type and PL/EN web and mobile lobby flow.
- [x] Run `node scripts/check-db-migrations.mjs`, `node tests/feature-switches.test.mjs`, `node tests/app-api-contract.test.mjs` and `node tests/poker-rescue.behavior.test.mjs`. With PostgreSQL 17 tools on PATH, run the last suite with `REFERRAL_TEST_POSTGRES=1` to exercise concurrent transactions using the shared disposable fixture. Recheck referrals, missions and ledger retention.
- [ ] With OWNER approval, use DB Stage Apply for the exact reviewed migration. Verify disabled behavior. The new choice in the main-only Feature Switch workflow is available after merge. Enable on Stage only after that workflow supports it.
- [ ] With OWNER approval, verify the same head on Netlify Preview, WS Preview and APK Stage. Check backward compatibility with the switch off. Once the main workflow supports activation, use a designated funded Stage account to check the exact amount, a two-client race, one receipt, a pending seat and cooldown after another buy-in. Verify no offer for guests or offline play. Stop on any balance or ledger mismatch.
- [ ] Record the disabled Preview smoke before readiness and the enabled Stage result before Production. Keep Production and Google Play separate.
