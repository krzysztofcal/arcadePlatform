# #1595 · Ordered work
## Setup and foundations
- [x] T001 Confirm latest #797 and #801 interfaces, eligibility and retention in ws-server/poker/persistence/action-history-cleanup.mjs. Prove bounded joins on synthetic evidence before selecting indexes.
- [x] T002 Add the single forward-only supabase/migrations/20261217170000_poker_referrals.sql and supabase/production-migrations/manifest.json entry per data-model.md. Include private grants, off defaults, one immutable invitee per campaign, ten distinct hand keys at most and unique positions 1–5.
- [x] T003 Verify schema, old-user exclusion, least privilege and integration with account deletion in tests/poker-referrals.behavior.test.mjs.
## US1 · MVP invitation
- [x] T004 [US1] Add signed-in summary and private code generation in netlify/functions/poker-referrals.mjs and netlify/functions/_shared/poker-referrals.mjs.
- [x] T005 [US1] Add PL/EN share and copy in account.html, js/account-page.js, poker/index.html, poker/poker.js and js/i18n.js. Keep hidden until enabled.
## US2 · Attribution
- [x] T006 [US2] Implement expiring pre-signup intent and one-time verified binding in netlify/functions/_shared/poker-referrals.mjs. Test cross-account, self and stale cases in tests/poker-referrals.behavior.test.mjs.
- [x] T007 [US2] Route /invite in netlify.toml and handle the separate invite path before analytics in the web account entry. Preserve signup state in js/auth/supabaseClient.js without changing OAuth destinations.
- [x] T008 [US2] Integrate explicit app routing and manual pre-signup fallback in mobile/poker/configure-android.mjs and mobile/poker/runtime.js, js/referrals.js, mobile/poker/PokerInvitePlugin.java, mobile/poker/capacitor.config.json and mobile/poker/capacitor.production.json. Check packaging and existing auth regressions.
## US3 · Qualification and payment
- [x] T009 [US3] Implement bounded evaluatePending in netlify/functions/_shared/poker-referrals.mjs and protected scheduling in netlify/functions/poker-referrals-scheduled.mjs. Verify indexes and evidence lifetime.
- [x] T010 [US3] Implement settlePair with shared lifecycle locks, quota, 1000/500 CH PROMO_BONUS pairs in one transaction and receipt reconciliation in netlify/functions/_shared/poker-referrals.mjs.
- [x] T011 [US3] Run real local PostgreSQL races, time boundaries, deletion and fault injection from tests/poker-referrals.behavior.test.mjs. Verify existing ledger and missions.
## US4 · Progress
- [x] T012 [US4] Render aggregate status and confirmed notices through js/account-page.js, poker/poker.js and js/i18n.js. Check deduplication and sign-out.
## Final checks
- [ ] T013 Execute specs/1595-referrals/quickstart.md offline and document approval boundaries, privacy, switch recovery and remaining proofs.
- [ ] T014 Prepare supabase/migrations/20261217170000_poker_referrals.sql for separate OWNER dispatch and approval on the exact PR SHA and file digest. After evening GO and exact migration review follow .github/workflows/db-stage-apply-pr.yml and specs/p1-1595-handoff.md. Verify disabled schema or report the pending run. No funded play.
