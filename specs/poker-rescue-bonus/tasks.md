# Rescue verification checklist

- [x] Add the migration, manifest, `poker_rescue` registry entry, workflow choice and runbook row.
- [x] Implement the signed-in endpoint, full replay type and PL/EN web and mobile lobby flow.
- [x] Run `node scripts/check-db-migrations.mjs`, `node tests/feature-switches.test.mjs`, `node tests/app-api-contract.test.mjs` and `node tests/poker-rescue.behavior.test.mjs`. With PostgreSQL 17 tools on PATH, run the last suite with `REFERRAL_TEST_POSTGRES=1` to exercise concurrent transactions using the shared disposable fixture. Recheck referrals, missions and ledger retention.
- [x] Apply the original Stage migration and verify disabled behavior. [Activate the Stage switch at revision 2](https://github.com/krzysztofcal/arcadePlatform/actions/runs/52569051196) after merge.
- [x] Replace the manual rescue claim with a foreground lobby request and verify automatic credit locally.
- [ ] Verify the new client on WWW Preview and APK Stage with OWNER approval.
- [ ] With separate OWNER approval, use a designated funded Stage account to check the exact amount, a two-client race, one receipt, a pending seat and cooldown after another buy-in. Verify no offer for guests or offline play. Stop on any balance or ledger mismatch.
- [ ] Record the disabled Preview smoke before readiness and the enabled Stage result before Production. Keep Production and Google Play separate.
