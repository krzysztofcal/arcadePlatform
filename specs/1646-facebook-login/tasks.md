# Tasks: Sign in with Facebook (#1646)

- [x] T001 Meta app, permissions `email` + `public_profile`, business verification (OWNER, 2026-12-22).
- [x] T002 Auth wrapper + tests.
- [x] T003 APK guard: button hidden and sign-in rejected without the #1651 Auth Tab + test.
- [x] T004 Account button, i18n, CSS.
- [x] T005 Coordinator check on Deploy Preview, Codex review.
- [x] T006 Stage provider keys and a real OWNER sign-in.
- [x] T007 Privacy a14 naming Facebook (#1654, live on Production 2026-12-22).
- [x] T008 Production: Meta app published, Facebook provider enabled, WWW login confirmed by OWNER.
- [x] T009a Extend provider and single-attempt regression tests for Android.
- [x] T009b Add Facebook to the #1651 Auth Tab and share the safe error and retry path.
- [ ] T009c Verify on a Google Play Internal build before Alpha (separate OWNER GO).
- [x] T010 Stage-only Meta SDK, Auth0 native exchange, Supabase custom provider and regression coverage.
- [x] T011 Stage APK `6d317f6f`. OWNER confirmed two sign-ins and persistence after restart.
  Stage returned HTTP 200 twice for one UUID. Cancellation and retry also exercised locally.
- [ ] T012 Decide how to handle existing accounts before any rollout. Keep legacy login unchanged in this experiment.
- [x] T013 Route the #1669 WWW alias through the same provider as the native APK and verify isolation.
- [ ] T014 Verify a real WWW sign-in against the APK's Stage UUID without recording any identifiers.
