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

## One Free tenant

- [x] T009 [US4] Remove Stage inputs from .github/workflows/android-poc.yml, restrict mobile/poker/{configure-android.mjs,runtime.js,verify-android-diagnostics.mjs} and pass the retirement confirmation in .github/workflows/android-release-aab.yml.
- [x] T010 [US5] Gate WWW and photo imports in scripts/generate-build-info.js, netlify/functions/_shared/facebook-auth0.cjs and netlify/functions/_shared/profile-google-photo.mjs. Retain withdrawal.
- [x] T011 [US5] Record owner cutover checks in docs/facebook-auth0.md. Exercise both channels, issuer and project boundaries, native retries and consent using local fixtures.

## Production deletion configuration

- [x] T012 Register the fixed `ws-production-auth0-deletion` operation, approval and trusted installer.
- [x] T013 Deliver the pair through systemd to `removeAuth0Profile`. Exercise approval, protected files, partial writes, rotation and worker retries locally.
- [ ] T014 Separate OWNER actions after merge for installation, configuration, activation and verification per the operator procedure.
