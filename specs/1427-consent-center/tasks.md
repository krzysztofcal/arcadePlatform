---

description: "Task list for #1427 unified consent onboarding and privacy center"
---

# Tasks: Unified consent onboarding and privacy center

**Input**: Design documents from `/specs/1427-consent-center/`

**Prerequisites**: plan.md, spec.md (clarified), research.md, data-model.md, contracts/consent-ui.md, quickstart.md

**Tests**: Fundamental only, in existing files (research R13): the server proof rules and the consent-recording invariants. There are no rendering, CSS or glue tests. Presentation is checked through quickstart screenshots.

**Organization**: Grouped by user story. Implementation is delegated to agy (`agy/1427-*` worktree). The coordinator verifies.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: US1–US4 from spec.md

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: None. No new files, dependencies or tooling.

---

## Phase 2: Foundational (Blocking Prerequisites)

- [ ] T001 Add the section skeleton to `account.html` per contracts §4: `section#privacyCenter.card.account-privacy` before `#accountMore`, a title, an intro, the hidden row hosts `#privacyRowCrash`, `#privacyRowPhoto` and `#privacyRowAnalytics`, and the Privacy link.
- [ ] T002 [P] Add the `privacyCenterTitle`, `privacyCenterIntro` and `privacyPolicyLink` keys (EN/PL) to `js/i18n.js`, and the `.account-privacy` rules (one line per selector) to `css/profile-account.css`.
- [ ] T003 [P] In `netlify/functions/profile-google-photo.mjs`, add the anonymous GET per contracts §1: no bearer, `googlePhotoEnabled(env)` → `200 { noticeVersion, scope?, importEnabled: true }`, else 404, with no DB access. Export `currentNotice` from `netlify/functions/_shared/profile-google-photo.mjs` and update the header comment. Add the case to `tests/profile-google-photo.behavior.test.mjs`.

**Checkpoint**: The empty card shows on both surfaces, and the anonymous GET returns the notice on the Deploy Preview.

---

## Phase 3: User Story 1 - One consent screen at first app launch (Priority: P1) 🎯 MVP

**Goal**: The multi-item consent screen, shown until a first explicit choice.

**Independent Test**: quickstart rows 1–3 and 8.

### Tests for User Story 1

- [ ] T004 [US1] Extend the "JS diagnostics consent UI" test in `tests/mobile-poker-security.test.mjs`:
  - Reject all, Accept all and Save call `setConsent` at most once with `{granted:false}` or `{granted:true}`, skip it only when the stored state equals the choice, and always call it for `unset`;
  - for a guest they write `arcade.photoConsent.v1` `{decision, noticeVersion, scope}`; for a signed-in player they never write it and navigate to `?photo=grant` or `?photo=withdraw` only on a change;
  - they write `arcade.consentScreen.v1 = 'done'`;
  - close, Back and Escape call `markPrompted` only;
  - the Privacy link does not call `markPrompted`;
  - a `setConsent` failure writes nothing else and shows `diagnosticsChoiceSaveFailed`;
  - `loadPhotoNotice` returning `null` lists no photo row.

### Implementation for User Story 1

- [ ] T005 [US1] Add `loadPhotoNotice()` to `mobile/poker/diagnostics.js`. It GETs `window.ArcadeApi.url('/.netlify/functions/profile-google-photo')` with `credentials: 'omit'` and a 3 s timeout:
  - with a `window.supabaseClient` session: the bearer request, listed only if `importEnabled === true && googleLinked === true` or if the consent is granted;
  - without one: anonymous.

  It returns `Promise<{signedIn, granted, noticeVersion, scope}|null>`, never rejects, and resolves to `null` when `ArcadeApi` is missing or the response is not 200 (research R7).
- [ ] T006 [US1] Replace `showFirstLaunchPrompt` with `showConsentScreen(bridge, rows)` in `mobile/poker/diagnostics.js`, per contracts §5:
  - the photo notice comes from the `googlePhotoConsent`/`googlePhotoConsentG4` text matching `noticeVersion`;
  - buttons with equal classes;
  - `wireModalTrap`;
  - the save order and stop-on-failure follow research R10;
  - writes only for changed rows;
  - signed-in navigation to `/account.html?photo=grant#privacyCenter` (newly on) or `?photo=withdraw` (newly off with consent granted) per research R10.
- [ ] T007 [US1] Rewrite `initConsentUi` in `mobile/poker/diagnostics.js` for the lobby:
  - show the screen when `arcade.consentScreen.v1 !== 'done'` and `!wasPrompted()`;
  - crash row `{ state }` when `state.eligible === true`;
  - photo row when `loadPhotoNotice()` is non-null; initial on only if (guest) the pending choice is `granted`, or (signed in) `granted === true`;
  - no screen when neither row exists;
  - keep `waitForLaunchOverlay`.
- [ ] T008 [P] [US1] Add the `consentScreenTitle`, `consentScreenIntro`, `consentAcceptAll`, `consentRejectAll`, `consentSave`, `consentPhotoRowTitle` and `consentPhotoAtSignIn` keys (EN/PL) to `js/i18n.js` and `FALLBACK_TEXT` in `mobile/poker/diagnostics.js`. Copy the `googlePhotoConsent` and `googlePhotoConsentG4` strings into `FALLBACK_TEXT` unchanged. Add the `.consent-screen` rules to `mobile/poker/mobile.css`.
- [ ] T009 [US1] Update the prompt selectors for the new screen in `scripts/qa/android-diagnostics-qa.mjs` and `scripts/qa/android-diagnostics-helpers.mjs`, and the expectations in `tests/android-diagnostics-qa.test.mjs`.

**Checkpoint**: `Android Diagnostics QA` with `scenarios=core,withdrawal` passes.

---

## Phase 4: User Story 2 - Privacy and consents section in Account (Priority: P1)

**Goal**: Live crash and photo rows that match the stored state, each withdrawable in ≤ 2 taps.

**Independent Test**: quickstart rows 3 and 5.

### Implementation for User Story 2

- [ ] T010 [US2] Change the mount target of `mountAccountSetting` in `mobile/poker/diagnostics.js` to `#privacyRowCrash` and unhide it, falling back to `#accountMore`. The logic is unchanged. Update the mount assertion in `tests/mobile-poker-security.test.mjs`.
- [ ] T011 [US2] Add to `window.ProfileGooglePhoto` in `js/profile-google-photo.js`:
  - `getStatus()`, returning `{phase, status, pending, lastError}` per research R9, with new `reading` and `readFailed` flags in `readStatus`;
  - `requestImport()`, the user-action import with the proof order from contracts §3, which sets `lastError`;
  - `setPending(decision)` per contracts §3, using the anonymous GET notice.

  Recompute the SRI hash in `account.html`.
- [ ] T012 [US2] Add `renderPrivacyPhotoRow()` to `js/account-page.js`:
  - a deferred (`setTimeout(…, 0)`) listener on `profile:photo-status`;
  - the data-model "Derived view" rules in order;
  - "Stop using" calls `.click()` on `#googlePhotoWithdraw`;
  - the guest switch calls `ProfileGooglePhoto.setPending`;
  - the signed-in grant action calls `ProfileGooglePhoto.requestImport()` and shows `lastError` through the existing `errorText`;
  - Retry calls `ProfileGooglePhoto.load()`;
  - texts re-render on `langchange`.
- [ ] T013 [P] [US2] Add the `privacyRowCrash`, `privacyRowPhoto`, `privacyStateOn`, `privacyStateOff`, `privacyStatePendingSignIn`, `privacyStateChecking`, `privacyStateDeletionPending`, `privacyStateUnavailable`, `privacyRetry` and `privacyWithdraw` keys (EN/PL) to `js/i18n.js`.

**Checkpoint**: The section shows correct states on the APK and the website.

---

## Phase 5: User Story 3 - Google photo fetched at sign-in (Priority: P2)

**Goal**: A pending "yes" imports the photo at the next Google sign-in with no extra step.

**Independent Test**: quickstart rows 4, 6 and 7, plus the server tests for the native path.

### Tests for User Story 3

- [ ] T014 [P] [US3] Extend `tests/profile-google-photo.behavior.test.mjs` (server). Use a locally generated RSA key, an injected JWKS fetch and an env audience. Cases for `importGooglePhoto` with `idToken`:
  - valid;
  - wrong `aud`, `iss` or `sub`;
  - `exp` passed;
  - `iat` older than 10 min;
  - bad signature;
  - unknown `kid`;
  - audience env unset;
  - both `providerToken` and `idToken` sent.

  Assert that nothing is imported on failure.
- [ ] T015 [P] [US3] Extend `tests/profile-google-photo.behavior.test.mjs` (client) for `applyPendingConsent`:
  - imports only when the pending choice is `granted` and the server consent is not granted;
  - sends the pending `noticeVersion`/`scope`;
  - always clears the pending choice on the first signed-in `ready` (success, any server error including `notice_version_changed`, no proof, or no Google link);
  - does not call `import` when no proof is available.
- [ ] T016 [P] [US3] Extend `tests/mobile-poker-security.test.mjs`: `takeGoogleIdToken()` returns the token from the last successful sign-in once and then `null`, and returns `null` after a sign-out.

### Implementation for User Story 3

- [ ] T017 [US3] Add `verifyGoogleIdToken(idToken, expectedSub, fetchImpl, env)` to `netlify/functions/_shared/profile-google-photo.mjs` per research R2:
  - RS256 via `node:crypto`;
  - JWKS from `https://www.googleapis.com/oauth2/v3/certs` cached per `Cache-Control`;
  - `iss`, `aud` ∈ `GOOGLE_PHOTO_ID_TOKEN_AUDIENCES`, `exp`, `iat ≥ now − 600 s`, `sub`;
  - returns `photoUrl(picture)`.

  In `importGooglePhoto`:
  - add `idToken` to `allowed`;
  - require exactly one proof;
  - use `verifyGoogleIdToken` when `idToken` is sent.

  Update the header comment of `netlify/functions/profile-google-photo.mjs`.
- [ ] T018 [US3] In `mobile/poker/runtime.js`:
  - keep `credential.idToken` in memory after a successful exchange in `signInWithGoogle`, and clear it on sign-out or a `googleGeneration` change;
  - expose `takeGoogleIdToken()` (one-shot) and `googleIdTokenProof()` (picker with a fresh nonce, no exchange, Production only) on `window.MobilePoker`, per contracts §2.
- [ ] T019 [US3] In `js/profile-google-photo.js`:
  - add `applyPendingConsent()`, run once per owner after the first `ready` (research R4);
  - extend `request` proof selection: `provider_token`, then `MobilePoker.takeGoogleIdToken()`;
  - on a user action with no proof: `MobilePoker.googleIdTokenProof()` when `window.MobilePoker.nativeGoogle === true`, else the existing `#googlePhotoReconnect`. No browser fallback on native builds.

  Recompute the SRI hash in `account.html`.
- [ ] T020 [US3] Add `handlePrivacyPhotoIntent()` to `js/account-page.js`, per contracts §4:
  - read `photo=grant|withdraw` from `location.search` and wait for a deferred `ready`;
  - `grant`: focus the grant action unless already granted;
  - `withdraw`: click `#googlePhotoWithdraw` if granted;
  - then clear the intent with `history.replaceState`.

**Checkpoint**: Stage APK and Deploy Preview: pending "yes", then Google sign-in, then the photo is the avatar. The server tests pass for the native path.

---

## Phase 6: User Story 4 - Website analytics in the privacy section (Priority: P3)

**Goal**: An analytics row on the website.

**Independent Test**: quickstart row 9.

### Implementation for User Story 4

- [ ] T021 [US4] Add `renderPrivacyAnalyticsRow()` to `js/account-page.js`: shown only when `window.ArcadeConsent` exists, and its button calls `window.ArcadeConsent.showManager()`.
- [ ] T022 [P] [US4] Add the `privacyRowAnalytics` and `privacyAnalyticsOpen` keys (EN/PL) to `js/i18n.js`.

---

## Phase 7: Polish & Cross-Cutting Concerns

- [ ] T023 Prepare the Privacy policy a8 candidate (EN/PL) in `legal/` with the `arcade-legal-docs` skill: photo permission in Account or on the app consent screen, and the import at the next Google sign-in (research R11). The candidate is for OWNER text acceptance only; there is no publication in this PR.
- [ ] T024 Run the quickstart automated steps 1–2.
- [ ] T025 Run `Android Diagnostics QA` with `scenarios=all`, which must fully pass (SC-006).
- [ ] T026 Coordinator: take the quickstart manual screenshots (emulator and Deploy Preview, EN/PL). Scan the agy diff for removed assertions, fixture literals and logged tokens.
- [ ] T027 Run agy-review of the final diff. Mark the PR ready only after the `android-poc` debug-apk run completes. Record the agy attempt in `docs/antigravity-evaluation.md`, then hand over for OWNER local Stage APK acceptance.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Foundational (T001–T003):** blocks every story. T003 is needed by US1 (the notice) and US2 (`setPending`).
- **US1:** after Foundational, and it is the MVP.
- **US2:** after Foundational.
- **US3:** after US1 (the pending choice writer) and US2 (`getStatus`, the section).
- **US4:** after Foundational.
- **Polish:** last. T023 can start any time.

### Within Each User Story

- Tests are written alongside the implementation and pass before the checkpoint.
- Tasks in the same file (`diagnostics.js`, `account-page.js`, `profile-google-photo.js`) run in sequence.

### Parallel Opportunities

- T002 and T003 alongside T001.
- T008 alongside T005–T007.
- T013 alongside T010–T012.
- T014, T015 and T016 alongside each other.
- T017 (server) alongside T018 (`runtime.js`).
- T022 and T023 are independent.

## Parallel Example: User Story 3

```text
T014 + T017 netlify/functions/_shared/profile-google-photo.mjs (server proof)   ‖   T016 + T018 mobile/poker/runtime.js (token hand-off)
then T015 + T019 js/profile-google-photo.js applyPendingConsent, then T020 js/account-page.js
```

## Implementation Strategy

### MVP First

1. Foundational, then US1.
2. Validate with QA `core,withdrawal`.

### Incremental Delivery (agy stages)

1. **Stage A:** Foundational, US1 and US2 (T001–T013).
2. **Stage B:** US3 and US4 (T014–T022).
3. **Polish:** T023–T027, by the coordinator.

The work ships as one Draft PR.

## Notes

- No migration and no Production change. The Production `GOOGLE_PHOTO_ID_TOKEN_AUDIENCES` value, the a8 publication and the AAB are separate OWNER GO steps (research R11, R12).
- The native ID-token path is checked end-to-end only on the Production internal track (research R14).
