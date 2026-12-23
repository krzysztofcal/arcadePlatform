# Tasks for #1646

The original WWW provider and Android Auth Tab shipped as separate steps.
The Stage prototype #1669 confirmed native login, WWW continuity and refresh.
The following tasks cover the shared implementation.

- [x] T001 Confirm main, Stage evidence, scope, provider contracts and isolation.
- [x] T002 Add regression cases in tests/account-auth.contract.test.mjs and tests/mobile-poker-{security,channel}.test.mjs.
- [x] T003 [US1] Configure scripts/generate-build-info.js and js/auth/supabaseClient.js for custom OIDC.
- [x] T004 [US2] Implement mobile/poker/{PokerFacebookPlugin,FacebookAuth0}.java, js/account-page.js and js/i18n.js.
- [x] T005 [US3] Replace the unused Auth Tab in mobile/poker/runtime.js and the shared sign-out path.
- [x] T006 [US4] Configure SDK packaging in mobile/poker/configure-android.mjs, verify-android-diagnostics.mjs and .github/workflows/android-{poc,release-aab}.yml.
- [x] T007 Run the focused Node suites and isolated session tests, including photo proof isolation in tests/profile-google-photo.behavior.test.mjs.

Exact-diff review in the PR, device acceptance, privacy approval and rollout are separate gates in plan.md.

- [x] T008 Keep login and optional photo import separate. Follow
  [photo tasks](../1646-facebook-photo/tasks.md) for the client and server changes.
