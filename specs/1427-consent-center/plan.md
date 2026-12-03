# Implementation Plan: Unified consent onboarding and privacy center

**Branch**: `1427-consent-center` | **Date**: 2026-12-03 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/1427-consent-center/spec.md` (clarified 2026-12-03)

## Summary

The work has four parts:
- **Consent screen:** one Android screen with crash and photo switches plus "Reject all", "Accept all" and "Save". It replaces the crash prompt and is shown until a first explicit choice.
- **Pending photo choice:** a photo "yes" before sign-in is kept on the device. The next Google sign-in imports the photo with the proof from that same sign-in:
  - the existing `providerToken` (website and Stage browser OAuth);
  - a new Google **ID token** proof (Production native sign-in), verified on the server.
- **Privacy section:** "Privacy and consents" in `account.html`, on the website and in the APK.
- **Policy:** a Privacy policy update (a8) for the new consent place and timing.

The decisions are in [research.md](research.md), R1–R14.

## Technical Context

**Language/Version**: Browser JavaScript (ES5-style IIFEs, JSP-compatible, no modules); Node 20 ESM for Netlify functions; HTML/CSS. There are no native (Java) changes.

**Primary Dependencies**:
- `mobile/poker/diagnostics.js`, `mobile/poker/runtime.js`;
- `js/profile-google-photo.js`, `js/account-page.js`, `js/consent-services.js`, `js/i18n.js`;
- `netlify/functions/profile-google-photo.mjs` and `_shared/profile-google-photo.mjs`;
- `node:crypto` for the JWT check. No new package.

**Storage**: No schema change. New device-local `localStorage` keys: `arcade.photoConsent.v1` and `arcade.consentScreen.v1`.

**Testing**: `node --test`, extending existing files only. Plus the `Android Diagnostics QA` workflow.

**Target Platform**: The Android app (Stage: browser OAuth; Production: native sign-in) and the website `account.html`.

**Project Type**: Web pages and Netlify functions, plus a Capacitor wrapper that packages the same pages.

**Performance Goals**:
- The screen appears within the existing launch-overlay wait.
- The anonymous notice GET has a 3 s timeout.
- The Google JWKS is cached in memory per function instance.

**Constraints**:
- Fail closed: no row without a notice, no import without proof, no consent without an action.
- No new script file, so no CSP change.
- The SRI hash for `js/profile-google-photo.js` is updated.
- `klog` only.
- One-line CSS scoped under `.account-privacy` and `.consent-screen`.
- Tokens are never logged or stored.

**Scale/Scope**: About 9 source files, 3 test files, 1 QA harness and 1 legal text update (EN/PL).

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Gate | Status | Evidence |
|---|---|---|
| I. Simplicity and existing mechanisms | PASS | Extends the existing `import` action, consent record, panel, `ArcadeConsent.showManager` and T014 consent. No new file, dependency or migration. The D3 rule is one flag (R5). The ID-token proof is the smallest way to drop the second Google step that the OWNER chose (R2). |
| II. Authoritative runtime boundaries | PASS (N/A) | No poker, WS or table code. |
| III. Fail-closed and environment separation | PASS | Audience env unset → `idToken` rejected. A failed notice read → no photo row. Save failure → stop (R10). The pending choice is consumed once (R4). The Production env value and policy publication need OWNER GO (R11, R12). |
| IV. Platform, logging, style | PASS | IIFEs, `klog`, no CSP change, SRI updated, scoped CSS. |
| V. Fundamental tests, concrete plans | PASS | The server proof verification is a backend business rule. Consent invariants go in existing files. No UI, CSS or glue tests (R13). Concrete paths, no git commands. |
| VI. VPS checkout placement | PASS | agy uses its own `agy/1427-*` worktree through `scripts/ops/agent-workdir-preflight.mjs`. |
| Deployment gates | PASS | Production AAB, Production env, WWW Candidate and Publish stay OWNER-gated and out of scope. |

**Post-design re-check:** PASS. The anonymous GET exposes only public configuration (notice version), with no DB access.

## Project Structure

### Documentation (this feature)

```text
specs/1427-consent-center/
├── spec.md                  # with Clarifications 2026-12-03
├── checklists/requirements.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/consent-ui.md
├── review.md
└── tasks.md
```

### Source Code (repository root)

```text
netlify/functions/_shared/profile-google-photo.mjs  # verifyGoogleIdToken, importGooglePhoto proof choice
netlify/functions/profile-google-photo.mjs          # anonymous GET branch, header comment
mobile/poker/runtime.js                             # takeGoogleIdToken, googleIdTokenProof
mobile/poker/diagnostics.js                         # showConsentScreen, loadPhotoNotice, initConsentUi, mountAccountSetting target, FALLBACK_TEXT
mobile/poker/mobile.css                             # .consent-screen
js/profile-google-photo.js                          # getStatus, setPending, applyPendingConsent, proof selection
js/account-page.js                                  # renderPrivacyPhotoRow, renderPrivacyAnalyticsRow, handlePrivacyPhotoIntent
js/i18n.js                                          # privacy*, consent* keys
css/profile-account.css                             # .account-privacy
account.html                                        # #privacyCenter, SRI hash
legal/ (a8 candidate, EN/PL)                        # photo consent place and timing (arcade-legal-docs process)
tests/profile-google-photo.behavior.test.mjs        # server idToken and anonymous GET; client applyPendingConsent
tests/mobile-poker-security.test.mjs                # consent screen invariants; takeGoogleIdToken
scripts/qa/android-diagnostics-qa.mjs (+ helpers), tests/android-diagnostics-qa.test.mjs  # selectors
```

**Structure Decision**: Existing layout. The website and the APK share `account.html` and `js/`. APK-only code stays in `mobile/poker/` and server code in `netlify/functions/`.

## Design notes (per user story)

- **US1.** `diagnostics.js::initConsentUi`:
  - on the lobby, when `arcade.consentScreen.v1 !== 'done'` and not `wasPrompted()`, it builds `rows`:
    - crash: from `getConsent()` when `eligible`;
    - photo: from `loadPhotoNotice()`, which uses the authenticated GET when a session exists and otherwise the anonymous GET, through `ArcadeApi.url`, and resolves to `null` on any failure; plus the guest pending choice;
  - then it calls `showConsentScreen` (contract §5). The save order follows R10.
- **US2.** `#privacyCenter` (contract §4).
  - The crash row comes from `mountAccountSetting`.
  - The photo row comes from `renderPrivacyPhotoRow` using the data-model derived view. Its actions:
    - "Stop using" clicks the existing `#googlePhotoWithdraw`;
    - the guest switch uses `ProfileGooglePhoto.setPending`;
    - the signed-in grant action calls `ProfileGooglePhoto.requestImport()`, a one-proof-step import, and shows `lastError`.
  - The analytics row comes from `renderPrivacyAnalyticsRow`.
- **US3.**
  - **Server:** `verifyGoogleIdToken` plus `importGooglePhoto` accepting `idToken` (R2), and the anonymous GET (R7).
  - **Client:** `runtime.js` token hand-off (R3) and `profile-google-photo.js::applyPendingConsent` (R4).
- **US4.** `renderPrivacyAnalyticsRow` is shown only when `window.ArcadeConsent` exists. Klaro is stripped in the APK.
- **i18n.**
  - New `privacy*` keys in `js/i18n.js`: `privacyCenterTitle`, `privacyCenterIntro`, `privacyPolicyLink`, `privacyRowCrash`, `privacyRowPhoto`, `privacyRowAnalytics`, `privacyStateOn`, `privacyStateOff`, `privacyStatePendingSignIn`, `privacyStateChecking`, `privacyStateDeletionPending`, `privacyStateUnavailable`, `privacyRetry`, `privacyWithdraw`, `privacyAnalyticsOpen`.
  - New `consent*` keys in `js/i18n.js` and the `FALLBACK_TEXT` table in `diagnostics.js`: `consentScreenTitle`, `consentScreenIntro`, `consentAcceptAll`, `consentRejectAll`, `consentSave`, `consentPhotoRowTitle`, `consentPhotoAtSignIn`.
  - The notice text reuses `googlePhotoConsent` and `googlePhotoConsentG4` (copied into `FALLBACK_TEXT` only for the lobby fallback, with the same strings).
  - Dynamic texts use the existing `dataset.i18n` and `langchange` pattern.
- **Legal.** Privacy a8 (R11), through the `arcade-legal-docs` skill, with OWNER acceptance before any Production publication. Data safety is unchanged.

## Complexity Tracking

No constitution violations.
