# Implementation Plan: Unified consent onboarding and privacy center

**Branch**: `1427-consent-center` | **Date**: 2026-12-03 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/1427-consent-center/spec.md`

## Summary

The work has three parts:
- **Consent screen:** replace the single-purpose crash-report prompt in the Android app with one consent screen that has per-item switches plus "Reject all", "Accept all" and "Save".
- **Privacy section:** add a "Privacy and consents" section to `account.html`, which serves both the website and the APK.
- **Photo choice:** fold the Google photo choice into both, by handing over to the existing photo panel.

Everything reuses existing stores and flows:
- the #1306 native crash consent;
- the Google photo endpoint and client;
- Klaro via `window.ArcadeConsent`.

There are no server, schema or native changes. The decisions are in [research.md](research.md), R1–R13.

## Technical Context

**Language/Version**: Browser JavaScript (ES5-style IIFEs, JSP-compatible, no modules); HTML/CSS. The Android shell is Capacitor 8 and is not changed.

**Primary Dependencies**:
- `mobile/poker/diagnostics.js` (APK-only consent UI and the `PokerDiagnostics` bridge);
- `js/profile-google-photo.js` (`window.ProfileGooglePhoto`);
- `js/account-page.js`;
- `js/consent-services.js` (`window.ArcadeConsent.showManager`);
- `js/i18n.js` (`window.I18N`).

**Storage**: No new storage. Existing: native SharedPreferences (crash), the server photo consent, Klaro. New: the `localStorage` marker `arcade.photoOffer.v1:<userId>` and the `sessionStorage` key `mobilePokerPhotoOfferPrompted`.

**Testing**: `node --test`, extending existing files only (`tests/mobile-poker-security.test.mjs`, `tests/android-diagnostics-qa.test.mjs`), plus the `Android Diagnostics QA` workflow.

**Target Platform**: The Android app (Stage and Production packages) and the website `account.html`.

**Project Type**: Web pages plus a Capacitor mobile wrapper that packages the same pages.

**Performance Goals**: The consent screen appears within the existing launch-overlay wait. The photo status GET is lobby-only with a 3 s timeout.

**Constraints**:
- Fail closed: no row when state is unknown, and no consent without an explicit action.
- CSP: no new script file.
- CSS one line per selector, scoped under `.account-privacy` and `.consent-screen`.
- `klog` only.
- The dialog pattern from skills.md → Application dialogs.

**Scale/Scope**: About 6 source files, 2 test files and 1 QA harness. Three consent purposes.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Gate | Status | Evidence |
|---|---|---|
| I. Simplicity and existing mechanisms | PASS | No new file or dependency. Extends `diagnostics.js`, `account-page.js` and `profile-google-photo.js`. Photo grant and withdraw stay in the existing panel. Analytics uses the existing `ArcadeConsent.showManager` (R1, R7). |
| II. Authoritative runtime boundaries | PASS (N/A) | No poker, WS or table code is touched. |
| III. Fail-closed and environment separation | PASS | An unknown photo state means no row or "Unavailable". A failed `setConsent` stops the save (R12). No Production target; `DIAGNOSTICS_COLLECTION` and `GOOGLE_PHOTO_IMPORT_ENABLED` are unchanged. |
| IV. Platform, logging, style | PASS | IIFE and global pattern, `klog`, no new script so no CSP change, SRI hash for `js/profile-google-photo.js` updated in `account.html`, scoped one-line CSS. |
| V. Fundamental tests, concrete plans | PASS | Only consent-recording invariants, in existing test files (R13). No rendering, CSS or glue tests. Concrete paths and functions are given below. No git commands. |
| VI. VPS checkout placement | PASS | agy works in its own `agy/1427-*` worktree created through `scripts/ops/agent-workdir-preflight.mjs`. |
| Deployment gates | PASS | Production AAB, WWW Candidate and Publish stay OWNER-gated and are out of scope. |

**Post-design re-check (after Phase 1):** PASS. The data model adds only a UX marker, and the contracts reuse existing endpoints.

## Project Structure

### Documentation (this feature)

```text
specs/1427-consent-center/
├── spec.md
├── checklists/requirements.md
├── plan.md              # this file
├── research.md          # R1–R13
├── data-model.md
├── quickstart.md
├── contracts/consent-ui.md
└── tasks.md             # $speckit-tasks output
```

### Source Code (repository root)

```text
account.html                          # #privacyCenter section; SRI hash of js/profile-google-photo.js
js/account-page.js                    # renderPrivacyPhotoRow, renderPrivacyAnalyticsRow, handlePrivacyPhotoIntent
js/profile-google-photo.js            # read-only ProfileGooglePhoto.getStatus()
js/i18n.js                            # privacy* and consent* keys (EN/PL)
css/profile-account.css               # .account-privacy rules
mobile/poker/diagnostics.js           # showConsentScreen, loadPhotoOffer, save path, initConsentUi, mountAccountSetting target, FALLBACK_TEXT
mobile/poker/mobile.css               # .consent-screen rules
scripts/qa/android-diagnostics-qa.mjs # (+ android-diagnostics-helpers.mjs) selectors for the new screen
tests/mobile-poker-security.test.mjs  # consent UI test extended
tests/android-diagnostics-qa.test.mjs # harness selector expectations
```

**Structure Decision**: Existing layout. The website and the APK share `account.html` and `js/`, and APK-only code stays in `mobile/poker/`.

## Design notes (per user story)

- **US1 (consent screen).** `diagnostics.js::showFirstLaunchPrompt` becomes `showConsentScreen(bridge, items, offer)` (contract §3).
  - Selection happens in `initConsentUi`: `crash` when `state.eligible && state.state === 'unset'`, and `photo` when `loadPhotoOffer()` returns a non-null `{ userId }` (it never rejects; R10).
  - Close, Back and Privacy link handling follow R11. The save order follows R12.
- **US2 (privacy section).**
  - `account.html` gets `#privacyCenter` (contract §2).
  - `diagnostics.js::mountAccountSetting` targets `#privacyRowCrash`, falling back to `#accountMore`.
  - `account-page.js::renderPrivacyPhotoRow` uses `ProfileGooglePhoto.getStatus()` and the data-model row rules, deferred per R9. "Manage" is shown only while `#googlePhotoPanel` is visible. When the state is On, "Stop using" triggers the existing `#googlePhotoWithdraw`, which opens its dialog (SC-003). Retry calls `ProfileGooglePhoto.load()`.
- **US3 (photo).**
  - The full screen, or a photo-only question (R2, R11), writes the marker (R6).
  - "On" navigates to `/account.html?photo=1#privacyCenter`, and `account-page.js::handlePrivacyPhotoIntent` focuses the next panel step.
- **US4 (analytics).** `account-page.js::renderPrivacyAnalyticsRow` is shown only when `window.ArcadeConsent` exists. Klaro is stripped from the APK, so the row is absent there.
- **i18n.**
  - Keys in `js/i18n.js`: `privacyCenterTitle`, `privacyCenterIntro`, `privacyPolicyLink`, `privacyRowCrash`, `privacyRowPhoto`, `privacyRowAnalytics`, `privacyStateOn`, `privacyStateOff`, `privacyStateSignIn`, `privacyStateChecking`, `privacyStateDeletionPending`, `privacyStateUnavailable`, `privacyRetry`, `privacyManage`, `privacyWithdraw`, `privacyAnalyticsOpen`.
  - Keys in both `js/i18n.js` and the `diagnostics.js` `FALLBACK_TEXT`: `consentScreenTitle`, `consentScreenIntro`, `consentAcceptAll`, `consentRejectAll`, `consentSave`, `consentPhotoRowTitle`, `consentPhotoRowDesc`, `consentPhotoNextStep`.
  - The photo notice text is not duplicated.
- **Legal and Store.** Privacy policy a7 and Data safety are unchanged (FR-012).

## Complexity Tracking

No constitution violations.
