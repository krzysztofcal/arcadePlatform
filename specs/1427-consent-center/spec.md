# Feature Specification: Unified consent onboarding and privacy center (#1427)

**Feature Branch**: `1427-consent-center`
**Created**: 2026-12-03
**Status**: Draft (plan review)
**Input**: OWNER request in #1427 (mandatory M1 gate in #1140/#1138): consents are scattered across the app, and players should see and choose them in one place.

## Context (verified on main @ 2950b3e7 + later merges)
The optional consents and where they live today:

| Consent | Where it is asked | Where it can be changed | Store / API | Scope |
|---|---|---|---|---|
| Crash and error reports (#1306, T014) | First-launch dialog on the Poker lobby (`mobile/poker/diagnostics.js::showFirstLaunchPrompt`) | Account → More toggle (`diagnostics.js::mountAccountSetting`) | Native SharedPreferences, gate component, `PokerDiagnostics.getConsent/setConsent` | Android app only |
| Google profile photo (g2 web profile/leaderboard; g4 also Poker tables) | Account → Google photo panel (`account.html#googlePhotoPanel`, `js/profile-google-photo.js`) | Same panel; withdraw dialog `#googlePhotoWithdrawDialog` | Server records via `netlify/functions/profile-google-photo.mjs` (`import`, `upgrade-consent`, `select`, `withdraw`), notice versions in `_shared/profile-google-photo.mjs` | Signed-in Google accounts; web and app |
| Website analytics (Google Analytics) | Klaro consent manager (`js/consent-manager.js`, `js/klaro-config.js`) | Klaro manager | Browser storage (Klaro) | WWW only; stripped from the APK (`mobile/poker/package-web.mjs`) |

Constraints:
- Photo import needs a fresh Google `provider_token`. The Android app signs in natively with `signInWithIdToken` (`mobile/poker/runtime.js`), which yields **no** `provider_token`. An Android import therefore goes through the existing "Confirm with Google" reconnect step (`googlePhotoReconnect`).
- Photo consent is per account (server). Crash consent is per installation (device). Analytics consent is per browser.

## User Scenarios

### US1: One consent screen after install (P1)
A new player opens the app for the first time and sees one screen with all optional consents. Each one is a separate switch with a short explanation and a link to the matching Privacy section. The screen has "Accept all", "Reject all" and "Save my choices". None of the switches is on by default.

**Acceptance:**
1. Fresh install: the screen replaces today's single crash-report dialog. No switch is pre-selected, and no choice is made before the player acts.
2. "Reject all" and "Accept all" are equally prominent. Closing the screen or pressing Back counts as no decision: the SDK stays off and the screen returns at the next cold start (same as T014 D2). Opening a Privacy link and returning shows the screen again (#1426 behaviour).
3. "Accept all" only applies to the items that are currently available (see US3). It never records consent for something the player cannot yet use.

### US2: Privacy center in Account (P1)
A player opens Account → "Privacy and consents" and sees every optional consent with its current state. They can change any of them, and withdrawing is as easy as granting.

**Acceptance:**
1. The privacy center reuses the existing mechanisms:
   - crash reports: T014 toggle and withdrawal with restart;
   - Google photo: existing panel actions and withdraw dialog.

   There is no second, parallel implementation.
2. The state shown always matches the backing store (native `getConsent`; photo GET).
3. Guests see the device-level items. Account-level items show "sign in with Google to use".

### US3: Google photo in the consent flow (P2)
A signed-in Google player can choose the photo consent on the same screen or in the privacy center, with the same notice text as today (g2/g4). After the first Google sign-in, an undecided photo consent is offered once.

**Acceptance:**
1. Consent to the photo is recorded only when the import actually happens: server record via `import`/`upgrade-consent` with the current notice version. Switching it on starts the existing import flow, including the "Confirm with Google" step on Android.
2. Withdrawal uses the existing `withdraw` action and dialog.

### US4: Website analytics row (P3, WWW)
On the website the privacy center shows an "Analytics" row that opens the existing Klaro manager. The row is absent in the APK.

### Edge cases
- Existing installs that already decided on crash reports are not shown the onboarding screen again because of crash reports alone (see plan decision 1427-D3).
- A failed write or import shows an error, and nothing is shown as granted unless it was stored.
- Language switch EN/PL updates all texts. Android Back closes dialogs through `mobile/poker/runtime.js`.

## Requirements
- **FR-001:** One onboarding screen with an independent switch per optional purpose. No pre-ticked switches.
- **FR-002:** "Accept all" and "Reject all" are equally prominent, plus per-item save.
- **FR-003:** The Account privacy center lists every optional consent with its live state. Withdrawal takes one action plus the existing confirmation.
- **FR-004:** Reuse T014 and the photo APIs. No change to the consent semantics, the notice versions or the server schema.
- **FR-005:** Android: analytics row absent. WWW: crash row absent. Photo row needs a signed-in Google account.
- **FR-006:** Existing choices are preserved on update, and no one is silently opted in.
- **FR-007:** Use the existing dialog pattern (AGENTS.md → Application dialogs) and EN/PL i18n. No `window.confirm`.
- **FR-008:** No Production flag change, migration or Privacy policy wording change without separate OWNER GO. If the meaning of the disclosures changes, a new Privacy version follows the a7 process.

## Success criteria
- **SC-001:** A new player can grant or refuse every optional consent from one screen in one step.
- **SC-002:** Every consent can be changed later from one Account section, and the shown state matches the store in all emulator and device checks.
- **SC-003:** No regression in T014 scenarios D1–D15 (`Android Diagnostics QA`, `scenarios=all`).
