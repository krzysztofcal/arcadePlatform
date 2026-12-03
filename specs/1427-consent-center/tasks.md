# Tasks: Unified consent onboarding and privacy center (#1427)

**Precondition:** OWNER decisions 1427-D1…D6 recorded in #1427. Tasks assume the recommended options; change scope if the OWNER chooses otherwise.

**Workflow:**
- Implementation is delegated to agy, one stage per `agy/1427-*` worktree.
- The coordinator reviews the diff, checks for removed assertions and fixture literals, takes screenshots and runs QA.
- The work ships as one Draft PR.

## Stage 1: Privacy center on Account (WWW and Android) — US2, US4
- [ ] **T001** `account.html`:
  - add the `#privacyCenter` section with the row hosts `#privacyRowCrash`, `#privacyRowPhoto` and `#privacyRowAnalytics`, plus a Privacy link, before `#accountMore`;
  - load `js/privacy-center.js` (deferred).
- [ ] **T002** `js/profile-google-photo.js`:
  - add the read-only `ProfileGooglePhoto.getStatus()` returning `{ phase: 'loading'|'signedOut'|'error'|'ready', status }`; the existing event order is unchanged;
  - update the SRI hash in `account.html`.
- [ ] **T003** `js/privacy-center.js`:
  - `renderPhotoRow(snapshot)` on the existing `profile:photo-status` event, deferred with `setTimeout(…, 0)` so it reads the final DOM, with the state mapping from plan A.3 (Checking, On, Deletion pending, Off, Sign in, Unavailable with Retry calling `ProfileGooglePhoto.load()`, hidden) and a "Manage" button shown only while `#googlePhotoPanel` is visible;
  - `renderAnalyticsRow()` is shown only if `window.klaro`, and its button opens Klaro;
  - `handlePhotoDeepLink()` keeps the `#privacyCenter?photo=1` intent until a `profile:photo-status` with the panel visible, then focuses `#googlePhotoConsent` or `#googlePhotoReconnect` and clears it.
- [ ] **T004** `mobile/poker/diagnostics.js::mountAccountSetting`: mount into `#privacyRowCrash` (fallback `#accountMore`). There is no logic change.
- [ ] **T005** i18n EN/PL in `js/i18n.js` (`privacyCenter*`, `privacyRow*`, `privacyState*` (including Checking, DeletionPending, Unavailable), `privacyRetry`, `privacyManage`, `privacyAnalyticsOpen`), plus scoped CSS `.account-privacy` in `css/profile-account.css`.
- [ ] **T006** Tests:
  - `tests/privacy-center.test.mjs`: row state mapping, analytics row hidden without Klaro, deep-link focus after the status event;
  - update the existing consent UI test in `tests/mobile-poker-security.test.mjs` so the toggle mounts in `#privacyRowCrash`.

## Stage 2: Android consent screen — US1, US3
- [ ] **T007** `mobile/poker/diagnostics.js`:
  - replace `showFirstLaunchPrompt` with `showConsentScreen(bridge, items)`;
  - switches off by default;
  - "Reject all", "Accept all" and "Save choices" with equal styling;
  - close, Back and Escape call `markPrompted()` only (no consent, no D6 marker); the Privacy link does not;
  - focus trap through `wireModalTrap`;
  - keep the #1426 return-after-Privacy behaviour.
- [ ] **T008** `diagnostics.js`: `loadPhotoOffer()` (lobby only) is a read-only GET of `window.ArcadeApi.url('/.netlify/functions/profile-google-photo')` with the Supabase session token and `credentials: 'omit'`; missing `ArcadeApi` or session means no photo row; with a 3 s timeout and fail closed. Its conditions are a Google identity, `importEnabled`, consent not granted, no stored copy, and no D6 marker.
- [ ] **T009** `diagnostics.js` save path:
  - crash: `setConsent({ granted: true|false })` with the existing error handling; on failure stop (no marker, no navigation);
  - photo off: D6 marker `arcade.photoOffer.v1:<userId>` = `declined`;
  - photo on: marker `deferred-to-account`, then navigate to `/account.html#privacyCenter?photo=1`.
- [ ] **T010** `diagnostics.js::initConsentUi`:
  - item selection for first launch;
  - a photo-only follow-up when the crash state is decided and the photo is undecided (D2a/D3a), using its own session key `mobilePokerPhotoOfferPrompted` instead of the crash prompt key.
- [ ] **T011** i18n EN/PL `consent*` keys in `js/i18n.js` and in the diagnostics `FALLBACK_TEXT` table, plus scoped CSS `.consent-screen` in `mobile/poker/mobile.css`.
- [ ] **T012** Tests: update the consent UI test in `tests/mobile-poker-security.test.mjs` to cover:
  - the crash-only screen;
  - Accept all, Reject all and Save each calling `setConsent` once with the correct value;
  - close and Back calling only `markPrompted`, and the Privacy link not calling it;
  - a `setConsent` failure stopping the save;
  - the photo row omitted on a fetch failure;
  - the photo-on navigation target.
- [ ] **T013** `scripts/qa/android-diagnostics-qa.mjs` and its helpers: update the consent-core and D-scenario selectors to the new screen buttons, then update `tests/android-diagnostics-qa.test.mjs` to match.

## Stage 3: Verification (coordinator)
- [ ] **T014** Unit tests (`node --test` on the touched tests only), package checks (`mobile/poker/package-web.mjs`, `verify-android-diagnostics.mjs`) and CodeQL clean.
- [ ] **T015** `Android Diagnostics QA` with `scenarios=core,withdrawal`, then `all`. All PASS.
- [ ] **T016** Screenshots:
  - Stage APK emulator: fresh install, Reject all, Accept all with the photo next step, and the Account privacy center;
  - WWW Deploy Preview: Account privacy center with the photo and analytics rows (EN and PL).
- [ ] **T017** agy-review of the final diff, then mark the PR ready only after `android-poc` debug-apk completes.
- [ ] **T018** OWNER local Stage APK acceptance and record in `docs/antigravity-evaluation.md`.
