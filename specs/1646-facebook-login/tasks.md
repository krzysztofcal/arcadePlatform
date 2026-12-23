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
- [x] T010a Add Stage debug-only Android configuration, public client setup, manifest checks and Meta facebook-login 19.1.0.
- [x] T010b Implement the NATIVE_ONLY bridge and guarded Supabase exchange. Add deterministic regressions.
- [ ] T010c Review the exact diff, build the test APK and verify its merged manifest and signing hash.
- [ ] T010d Register the Android test hash with Meta and verify first login, cancel, repeat login and restart on a device (OWNER).
