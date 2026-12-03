# Implementation Plan: Unified consent onboarding and privacy center (#1427)

**Branch**: `1427-consent-center` | **Spec**: `specs/1427-consent-center/spec.md` | **Issue**: #1427 (M1 gate in #1140)

## Summary
This feature adds two things:
- An Android **consent screen** that replaces today's single crash-report dialog. It shows every optional consent that can be decided on this device right now.
- An Account **"Privacy and consents"** section (Android and WWW) that lists every optional consent with its live state and the existing grant and withdraw actions.

Nothing new is stored. The plan reuses:
- the T014 native consent (`PokerDiagnostics`);
- the Google photo endpoint and client (`netlify/functions/profile-google-photo.mjs`, `js/profile-google-photo.js`);
- Klaro on WWW;
- the existing dialog pattern and i18n.

## OWNER decisions (needed before implementation)

| ID | Question | Options | Recommendation |
|---|---|---|---|
| **1427-D1** | How does the Google photo appear on the Android consent screen? On Android there is no `provider_token` after native sign-in. | (a) The photo switch is on the screen. If the player turns it on, saving opens the existing Account photo flow with "Confirm with Google" and the notice checkbox, and consent is recorded only after a successful import. (b) Add a native Google AuthorizationClient access token so the import works without leaving the screen. This needs new native code and an OAuth scope review. (c) The photo is not on the screen, only in the privacy center and the Account panel. | **(a)**: no new native code or OAuth scope, and the existing g2/g4 notice text and the import remain the only legal path. |
| **1427-D2** | When is the screen shown? | (a) At first app launch (crash consent unset). The photo row appears only if the player is already signed in with Google, the import is enabled and there is no photo record. After the first Google sign-in, an undecided photo choice is offered once through a small follow-up dialog. (b) Only at first launch, with no follow-up after sign-in. | **(a)** |
| **1427-D3** | Existing installs: crash consent already decided, photo undecided. | (a) Do not show the screen again. The photo follow-up appears at most once per account per device. (b) Show the full screen once after the update. | **(a)**: least friction, nothing previously decided is asked again. |
| **1427-D4** | What does "Accept all" do? | (a) It switches on all rows shown, then the same save path runs. For the photo row this means "continue to Google confirmation" (D1a). (b) Show no "Accept all", only per-item switches with "Save" and "Reject all". | **(a)**, with "Reject all" equally prominent (same button style and size). Nothing is pre-ticked. |
| **1427-D5** | WWW: also add the privacy center to `account.html` (photo row plus an analytics row that opens Klaro)? | (a) Yes. (b) Android only. | **(a)**: one place on both surfaces, with minimal code (the rows only link existing controls). |
| **1427-D6** | Where is "photo offer declined" remembered? The server has no "declined" photo state. | (a) A local per-device marker keyed by the user id hash (`localStorage`). No schema change. (b) A new server column. This needs a migration and a DB Stage Apply PR. | **(a)**: it is only an "already asked" UX marker, not consent. |

## Technical context
- **Android, APK-only script.** `mobile/poker/diagnostics.js` is injected only by `mobile/poker/package-web.mjs` (`/mobile/diagnostics.js`). It owns:
  - `showFirstLaunchPrompt` (lobby/offline);
  - `mountAccountSetting` (`/account.html`, currently under `#accountMore`);
  - `initConsentUi`.
- **Photo.** `window.ProfileGooglePhoto` (`load`, `select`, `getChoice`, …) in `js/profile-google-photo.js`. The GET status gives `{ noticeVersion, googleLinked, consent, photoInUse, importEnabled, copyStored }`. The panel is `account.html#googlePhotoPanel` with `#googlePhotoConsent`, `#googlePhotoImport`, `#googlePhotoReconnect`, `#googlePhotoWithdraw` and `#googlePhotoWithdrawDialog`.
- **Analytics.** Klaro on WWW (`js/consent-services.js` calls `window.klaro.show`). It is removed from the APK.
- **Dialog pattern.** `accountDeletionDialog` / `.account-delete-dialog` (skills.md → Application dialogs). Android Back is handled by `mobile/poker/runtime.js`.
- **Constraints.** JSP-compatible JS (no modules), `klog` only, CSS one line per selector, EN/PL in `js/i18n.js` and the diagnostics `tr()` table.

## Design

### A. Privacy center section (`account.html`, both surfaces)
1. **`account.html`:** add `<section class="card account-privacy" id="privacyCenter" aria-labelledby="privacyCenterTitle">` before `#accountMore`. It contains:
   - a title;
   - one-line intro text;
   - three row hosts: `#privacyRowCrash` (hidden), `#privacyRowPhoto` (hidden) and `#privacyRowAnalytics` (hidden);
   - a link to `/legal/privacy.html`.
2. **Crash row (Android).** In `mobile/poker/diagnostics.js::mountAccountSetting`, change the mount target from `#accountMore` to `#privacyRowCrash` and unhide it. Fallback: if the host is missing, keep `#accountMore` so older pages still work. The logic is unchanged (toggle, confirm, withdrawal with restart).
3. **Photo row (both surfaces).** The new file `js/privacy-center.js` (IIFE, deferred, loaded by `account.html`) provides:
   - `renderPhotoRow(status)`: reads the status already loaded by `ProfileGooglePhoto` through a new read-only accessor `ProfileGooglePhoto.getStatus()`, which returns a snapshot `{ phase: 'loading'|'signedOut'|'error'|'ready', status }` derived from the existing `owner`, `resolvingOwner`, `photoState` and `status` variables. It re-renders on the **existing** `profile:photo-status` event (no new event). `render()` dispatches that event **before** it updates the panel visibility (`js/profile-google-photo.js::render`), so the listener defers its DOM read with `setTimeout(…, 0)` and does not reorder the existing dispatch. State mapping mirrors `profile-google-photo.js::render`:
     - consent granted (photo in use, or copy stored while an Arcade avatar is selected) → "On";
     - not granted, copy stored (deletion pending) → "Deletion pending";
     - not granted, no copy → "Off";
     - no session, or not Google-linked → "Sign in with Google to use";
     - `phase === 'loading'` → row shows "Checking…" with no buttons;
     - `phase === 'error'` (signed in, status read failed) → "Unavailable" plus a "Retry" button calling the existing `ProfileGooglePhoto.load()` (never "Sign in");
     - `importEnabled === false` and no copy → row hidden (checked before the Google-link check).
   - A single "Manage" button that scrolls to `#googlePhotoPanel` and focuses it. It is shown only while `#googlePhotoPanel` is visible. All grant and withdraw actions stay in the existing panel. This avoids a second implementation (anti-pattern: duplicate logic paths).
4. **Analytics row (WWW only).** `js/privacy-center.js::renderAnalyticsRow` is shown only when `window.klaro` exists. Its button calls the existing `consent-services.js` opener (`window.klaro.show`). Klaro is absent in the APK, so the row stays hidden there with no special casing.
5. **Integrity.** `js/profile-google-photo.js` has an SRI hash in `account.html`. The hash must be updated in the same change, so this is part of the T-task.

### B. Android consent screen (replaces the single-purpose prompt)
1. **`mobile/poker/diagnostics.js`:** rename and extend `showFirstLaunchPrompt` into `showConsentScreen(bridge, items)`. Rows are built from the available items:
   - **crash** (always, when `state.eligible === true && state.state === 'unset'`);
   - **photo** (only under D1a/D2a conditions: Supabase session with a Google identity, `ProfileGooglePhoto`-independent status fetch through the existing endpoint, `importEnabled === true`, `consent` not granted, `copyStored !== true`, and no D6 marker).
2. **Status fetch.** The photo status on the lobby is a read-only GET of the existing endpoint at `window.ArcadeApi.url('/.netlify/functions/profile-google-photo')`. A relative URL would hit the APK asset server at `https://localhost`. It uses the Supabase session token with `credentials: 'omit'`, as in `profile-google-photo.js::request`. There is no new endpoint. The photo row is lobby-only: `/poker/offline/play.html` loads neither `api-url.js` nor Supabase. If `ArcadeApi` or a session is missing, or anything fails, the photo row is omitted (fail closed) and the crash row still works.
3. **Controls.** Every row has a switch that is off by default. Buttons: "Reject all", "Accept all" and "Save choices" (same style). The close (X) button, Back and Escape mean no decision: they call `markPrompted()` as today (session-only, so the screen returns at the next cold start, T014 D2) and write no consent and no D6 marker. Opening the Privacy link does not call `markPrompted()`, so the screen returns after it (#1426).
4. **Save.** Saving does the following, in order:
   - **Crash:** `bridge.setConsent({ granted: true|false })` (the existing T014 contract) (`markPrompted` only after success, `diagnosticsChoiceSaveFailed` on error).
   - **Stop on error:** if the crash row is shown and `setConsent` rejects or returns an unexpected state, the save stops there: the error shows in the screen, no D6 marker is written and there is no navigation.
   - **Photo off:** write the D6 marker (`arcade.photoOffer.v1:<userId>` = `declined`). A plain user id is used: the Supabase session in the same `localStorage` already holds it, so hashing adds nothing.
   - **Photo on:** write the D6 marker `deferred-to-account`, then navigate to `/account.html#privacyCenter?photo=1` (hash parameter). `js/privacy-center.js::handlePhotoDeepLink` stores the `photo=1` intent and waits for the first `profile:photo-status` with `#googlePhotoPanel` visible, then scrolls and focuses `#googlePhotoConsent` (or `#googlePhotoReconnect` if that is the visible step) and clears the intent. If the panel stays hidden, it shows the photo row state instead. The player ticks the notice and presses the existing import or "Confirm with Google". Consent is recorded server-side only on a successful import (FR-004).
5. **Post-sign-in follow-up (D2a/D3a).** On lobby load, if the crash state is decided (independent of the crash prompt's `mobilePokerDiagnosticsPrompted` session key; the photo-only follow-up has its own session key `mobilePokerPhotoOfferPrompted`, so a crash choice earlier in the same session does not suppress it), the photo conditions hold and there is no D6 marker, show the same `showConsentScreen` with only the photo row, at most once (the D6 marker is written on any explicit choice; close or Back set only the follow-up session key, so it returns at the next cold start, as in US1).
6. **Order.** The launch overlay waits as before (`waitForLaunchOverlay`). `initConsentUi` decides which items to pass.

### C. i18n
- New keys, EN and PL, in both `js/i18n.js` and the `diagnostics.js` `FALLBACK_TEXT` table (same convention as the existing `diagnostics*` keys): `consentScreenTitle`, `consentScreenIntro`, `consentAcceptAll`, `consentRejectAll`, `consentSave`, `consentPhotoRowTitle`, `consentPhotoRowDesc`, `consentPhotoNextStep`. The existing `diagnosticsPrompt*` texts are reused for the crash row body.
- New keys in `js/i18n.js`: `privacyCenterTitle`, `privacyCenterIntro`, `privacyRowCrash`, `privacyRowPhoto`, `privacyRowAnalytics`, `privacyStateOn`, `privacyStateOff`, `privacyStateSignIn`, `privacyStateChecking`, `privacyStateDeletionPending`, `privacyStateUnavailable`, `privacyRetry`, `privacyManage`, `privacyAnalyticsOpen`.
- The photo notice text itself is not duplicated. The full g2/g4 text stays in `#googlePhotoConsentText`.

### D. Legal and Store
- The meaning of the processing does not change, so the Privacy policy stays at a7 and Data Safety is unchanged. If OWNER review of the screen wording finds a disclosure change, it follows the a7 Candidate process (FR-008).

### E. Packaging and gating
- `mobile/poker/package-web.mjs` already copies `diagnostics.js`. `js/privacy-center.js` is included because the APK packages `account.html` with its scripts. Verify this with the existing package checks. Production gating is unchanged (`DIAGNOSTICS_COLLECTION`, `GOOGLE_PHOTO_IMPORT_ENABLED`).

## Tests (fundamental only)
1. **`tests/privacy-center.test.mjs` (node, jsdom-free string and DOM-stub style like the existing UI tests):**
   - the photo row state mapping (Checking, On, Deletion pending, Off, Sign in, Unavailable with Retry, hidden) from `getStatus()` snapshots;
   - the analytics row hidden without `window.klaro`;
   - the `photo=1` intent focuses `#googlePhotoConsent` only after a `profile:photo-status` with the panel visible.
2. **Update the existing test "JS diagnostics consent UI: …" in `tests/mobile-poker-security.test.mjs` (no new harness):**
   - the screen renders a crash-only row set;
   - Accept all, Reject all and Save call `setConsent` once with the correct value;
   - close and Back call `markPrompted` but not `setConsent` and write no D6 marker; the Privacy link does not call `markPrompted`;
   - a `setConsent` failure stops the save (no marker, no navigation);
   - the photo row is absent when the status fetch fails.
3. **`scripts/qa/android-diagnostics-qa.mjs`:** adapt the selectors of the consent-core scenarios (the D1/D2 prompt texts become screen buttons). There are no new scenarios; one `scenarios=core,withdrawal` run must pass, and `all` passes before ready.
4. **Manual Stage APK (local artifact) by OWNER and coordinator:**
   - fresh install, then the screen;
   - Reject all;
   - reinstall, then Accept all, then Account photo flow with Google confirmation;
   - Account privacy center states;
   - WWW Deploy Preview: privacy center with photo and analytics rows.

   Screenshots of each page type are taken by the coordinator.

## Risks
- **The photo GET on the lobby adds a network call at first launch.** Mitigation: only when a Google session exists; a 3 s timeout; failure omits the row.
- **SRI hash drift on `js/profile-google-photo.js`.** Mitigation: an explicit task and the existing SRI check.
- **QA selectors break.** Mitigation: the harness is updated in the same PR, and a fast scenario run (about 6–9 min).
- **No change to WebSocket, poker state or global CSS.** New CSS rules are scoped under `.account-privacy` and `.consent-screen` (high-risk "Global CSS" avoided).

## Out of scope
- New consent purposes.
- A server "declined" state.
- Native AuthorizationClient (D1b).
- Klaro replacement.
- Production release (separate OWNER GO; Production AAB 1.0.3+ and WWW Candidate under the standard SOPs).
