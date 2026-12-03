---

description: "Task list for #1427 unified consent onboarding and privacy center"
---

# Tasks: Unified consent onboarding and privacy center

**Input**: Design documents from `/specs/1427-consent-center/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/consent-ui.md, quickstart.md

**Tests**: Only the consent-recording invariants are tested, in existing files (research R13, constitution V). There are no rendering, CSS or glue tests. Presentation is verified through quickstart screenshots.

**Organization**: Tasks are grouped by user story. Implementation is delegated to agy (`agy/1427-*` worktree). The coordinator verifies.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: US1–US4 from spec.md

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: None required. No new files, dependencies or tooling (constitution "no generic setup").

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Shared pieces used by more than one story.

- [ ] T001 Add the section skeleton to `account.html`:
  - `section#privacyCenter.card.account-privacy` before `#accountMore`;
  - `#privacyCenterTitle`, intro, the hidden row hosts `#privacyRowCrash`, `#privacyRowPhoto` and `#privacyRowAnalytics`, and the Privacy link, exactly as in contracts/consent-ui.md §2.
- [ ] T002 [P] Add the i18n keys `privacyCenterTitle`, `privacyCenterIntro` and `privacyPolicyLink` (EN/PL) in `js/i18n.js`, and the `.account-privacy` rules (one line per selector) in `css/profile-account.css`.

**Checkpoint**: The Account page shows an empty "Privacy and consents" card on both surfaces.

---

## Phase 3: User Story 1 - One consent screen at first app launch (Priority: P1) 🎯 MVP

**Goal**: The crash prompt becomes a multi-item consent screen with Reject all, Accept all and Save (crash row only at this stage).

**Independent Test**: quickstart rows 1–4.

### Tests for User Story 1

- [ ] T003 [US1] Extend the "JS diagnostics consent UI" test in `tests/mobile-poker-security.test.mjs`:
  - Reject all, Accept all and Save each call `setConsent` once with `{granted:false}` or `{granted:true}`;
  - close, Back and Escape call `markPrompted` and never `setConsent`;
  - the Privacy link does not call `markPrompted`;
  - a `setConsent` rejection shows `diagnosticsChoiceSaveFailed` and stops (research R11, R12).

### Implementation for User Story 1

- [ ] T004 [US1] Replace `showFirstLaunchPrompt` with `showConsentScreen(bridge, items, offer)` in `mobile/poker/diagnostics.js`:
  - row switches `#consentCrash` unchecked at render;
  - buttons `#consentRejectAll`, `#consentAcceptAll` and `#consentSave` with equal classes;
  - `wireModalTrap`;
  - close, Back and Escape call `markPrompted()` only;
  - the Privacy link keeps the #1426 behaviour;
  - the save order and stop-on-failure follow contracts §3.
- [ ] T005 [US1] Update `initConsentUi` in `mobile/poker/diagnostics.js` to pass `['crash']` when `state.eligible === true && state.state === 'unset'`, after `waitForLaunchOverlay`.
- [ ] T006 [P] [US1] Add the `consentScreenTitle`, `consentScreenIntro`, `consentAcceptAll`, `consentRejectAll` and `consentSave` keys (EN/PL) to `js/i18n.js` and to `FALLBACK_TEXT` in `mobile/poker/diagnostics.js`, plus the `.consent-screen` rules in `mobile/poker/mobile.css`.
- [ ] T007 [US1] Update the prompt selectors for the new buttons in `scripts/qa/android-diagnostics-qa.mjs` and `scripts/qa/android-diagnostics-helpers.mjs`, and the matching expectations in `tests/android-diagnostics-qa.test.mjs`.

**Checkpoint**: The `Android Diagnostics QA` run with `scenarios=core,withdrawal` passes.

---

## Phase 4: User Story 2 - Privacy and consents section in Account (Priority: P1)

**Goal**: Live crash and photo rows in the section, with state matching the store.

**Independent Test**: quickstart rows 4, 7 and 9.

### Implementation for User Story 2

- [ ] T008 [US2] In `mobile/poker/diagnostics.js::mountAccountSetting`, mount the toggle into `#privacyRowCrash` and unhide it, falling back to `#accountMore`. The logic is unchanged. Update the mount assertion in the existing consent UI test in `tests/mobile-poker-security.test.mjs`.
- [ ] T009 [P] [US2] Add the read-only `getStatus()` to `window.ProfileGooglePhoto` in `js/profile-google-photo.js`:
  - it returns `{ phase: 'loading'|'signedOut'|'error'|'ready', status }` per research R8, using the new `reading` and `readFailed` flags in `readStatus`, so that a failed re-read with a kept `previousStatus` reports `error`;
  - the existing dispatch order is unchanged;
  - recompute the SRI hash in `account.html`.
- [ ] T010 [US2] Add `renderPrivacyPhotoRow()` in `js/account-page.js`:
  - listener on `profile:photo-status` deferred with `setTimeout(…, 0)`;
  - state rules from data-model.md "Derived view", applied in order;
  - "Manage" shown only while `#googlePhotoPanel` is visible;
  - when the state is On, a "Stop using" button calls `.click()` on the existing `#googlePhotoWithdraw`, which opens the existing `#googlePhotoWithdrawDialog` (2 taps, SC-003; no second withdraw path);
  - Retry calls `ProfileGooglePhoto.load()`.
- [ ] T011 [P] [US2] Add the `privacyRowCrash`, `privacyRowPhoto`, `privacyStateOn`, `privacyStateOff`, `privacyStateSignIn`, `privacyStateChecking`, `privacyStateDeletionPending`, `privacyStateUnavailable`, `privacyRetry`, `privacyManage` and `privacyWithdraw` keys (EN/PL) to `js/i18n.js`.

**Checkpoint**: The Account section shows the correct crash and photo states on the APK and the website.

---

## Phase 5: User Story 3 - Google photo choice in the same flow (Priority: P2)

**Goal**: A photo row on the consent screen and a one-time photo question, handing over to the Account panel.

**Independent Test**: quickstart rows 5–6.

### Tests for User Story 3

- [ ] T012 [US3] Extend the consent UI test in `tests/mobile-poker-security.test.mjs`:
  - a failed or timed-out `loadPhotoOffer` omits the photo row;
  - photo off writes `arcade.photoOffer.v1:<userId>` = `declined`;
  - photo on writes `deferred-to-account` and navigates to `/account.html?photo=1#privacyCenter`;
  - no marker is written when `setConsent` fails.

### Implementation for User Story 3

- [ ] T013 [US3] Add `loadPhotoOffer()` in `mobile/poker/diagnostics.js`:
  - lobby only;
  - GET `window.ArcadeApi.url('/.netlify/functions/profile-google-photo')` with the Supabase bearer token and `credentials: 'omit'`, 3 s timeout;
  - never rejects; it resolves to `{ userId }` only if Google is linked, `importEnabled === true`, consent is not granted, `copyStored !== true`, and there is no marker;
  - otherwise (including errors and the timeout) it resolves to `null`, meaning no row (fail closed, research R10);
  - `initConsentUi` checks for a truthy result and passes `offer.userId` to `showConsentScreen` for the marker key.
- [ ] T014 [US3] Add the photo row (`#consentPhoto`) and the marker and navigation steps to `showConsentScreen`'s save path in `mobile/poker/diagnostics.js`, per contracts §3. Session keys:
  - choices, close, Back and Escape set `mobilePokerDiagnosticsPrompted` (through `markPrompted()`) only when `crash` is in `items`;
  - for `items = ['photo']` they set `mobilePokerPhotoOfferPrompted` instead.
- [ ] T015 [US3] Extend `initConsentUi` in `mobile/poker/diagnostics.js`:
  - when `state.eligible === true && state.state === 'unset'`, await `loadPhotoOffer()` and pass `['crash', 'photo']` when it returns an offer (non-null), or `['crash']` otherwise (one screen, never two);
  - `mobilePokerDiagnosticsPrompted` (`wasPrompted()`) blocks only the unset branch, never the top of `initConsentUi` or the photo-only branch;
  - otherwise (crash decided or not eligible) pass `['photo']` when `loadPhotoOffer()` returns an offer (non-null) and `sessionStorage` `mobilePokerPhotoOfferPrompted` is not set (research R11).
- [ ] T016 [US3] Add `handlePrivacyPhotoIntent()` in `js/account-page.js`: keep the `?photo=1` intent (read from `location.search`; `#privacyCenter` scrolls natively) until `#googlePhotoPanel` is visible after `profile:photo-status`, with the visibility check deferred by `setTimeout(…, 0)` (research R9), focus `#googlePhotoConsent` or `#googlePhotoReconnect`, then clear the intent.
- [ ] T017 [P] [US3] Add the `consentPhotoRowTitle`, `consentPhotoRowDesc` and `consentPhotoNextStep` keys (EN/PL) to `js/i18n.js` and to `FALLBACK_TEXT` in `mobile/poker/diagnostics.js`. The photo notice text is reused, not copied.

**Checkpoint**: The photo flow works on the Stage APK with a Google test account.

---

## Phase 6: User Story 4 - Website analytics in the privacy section (Priority: P3)

**Goal**: An analytics row on the website that opens Klaro.

**Independent Test**: quickstart row 8.

### Implementation for User Story 4

- [ ] T018 [US4] Add `renderPrivacyAnalyticsRow()` in `js/account-page.js`: shown only when `window.ArcadeConsent` exists, and its button calls `window.ArcadeConsent.showManager()`.
- [ ] T019 [P] [US4] Add the `privacyRowAnalytics` and `privacyAnalyticsOpen` keys (EN/PL) to `js/i18n.js`.

**Checkpoint**: The website shows the analytics row. The APK does not.

---

## Phase 7: Polish & Cross-Cutting Concerns

- [ ] T020 Run the quickstart "Automated" steps 1–2 (touched tests, `mobile/poker/package-web.mjs`, `mobile/poker/verify-android-diagnostics.mjs`).
- [ ] T021 Run `Android Diagnostics QA` with `scenarios=all`, which must pass every scenario (SC-005).
- [ ] T022 Coordinator: take the quickstart manual screenshots (emulator and Deploy Preview, EN and PL). Check the agy diff for removed assertions and fixture literals.
- [ ] T023 Run agy-review of the final diff. Mark the PR ready only after the `android-poc` debug-apk run completes.
- [ ] T024 Record the agy attempt in `docs/antigravity-evaluation.md`, then hand over to the OWNER for local Stage APK acceptance.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Foundational (T001–T002):** blocks US2, US3 and US4. US1 does not depend on it.
- **US1:** independent, and it is the MVP.
- **US2:** after Foundational.
- **US3:** after US1 (`showConsentScreen`) and US2 (`getStatus`, section host for the deep link).
- **US4:** after Foundational.
- **Polish:** after all stories.

### Within Each User Story

- Test tasks are written alongside the implementation and must pass before the checkpoint.
- The same file (`mobile/poker/diagnostics.js`, `js/account-page.js`) means sequential tasks.

### Parallel Opportunities

- T002 can run alongside T001.
- T006 can run alongside T004–T005.
- T009 and T011 can run alongside T008.
- T017 and T019 are independent i18n additions.

## Parallel Example: User Story 2

```text
T009 js/profile-google-photo.js getStatus()   ‖   T011 js/i18n.js privacy* keys
then T010 js/account-page.js renderPrivacyPhotoRow()
```

## Implementation Strategy

### MVP First

1. US1: the consent screen with the crash row.
2. Validate with QA `core,withdrawal`.

### Incremental Delivery (agy stages)

1. **Stage A:** Foundational, then US1, then US2 (T001–T011).
2. **Stage B:** US3 and US4 (T012–T019).
3. **Polish:** the coordinator.

The work ships as one Draft PR.

## Notes

- All dynamically built texts follow the existing language-switch pattern. In `mobile/poker/diagnostics.js` that is `dataset.i18n` plus an `updateTexts()` registered through `refreshLanguage` on `langchange`; in `js/account-page.js` it is the existing `langchange` listener re-rendering the rows (spec Edge Cases: language switch). This applies to T004, T008, T010, T014 and T018.

- No Production change, no migration, no Privacy wording change (FR-012).
- If the OWNER changes an assumption (spec A1–A6), the affected research decision and tasks must be updated before implementation.
