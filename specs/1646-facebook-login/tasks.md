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

## Native Firebase spike (#1663)

- [x] T011 Compare Stage Auth version, OIDC discovery and the token grants with synthetic inputs.
- [x] T012 Check repeat identity, isolation, refresh and WS controls in `scripts/qa/facebook-firebase-spike.mjs` using firebase-tools and disposable local Auth/Postgres.
- [x] T013 Check normal nonfinancial Stage sign-in, session refresh and WS auth against the existing #1663 Preview.
- [ ] T014 Blocked on T011. Verify the actual access-token-only login, new and returning profiles, cancel, missing Facebook app, restart and WS on a phone.
