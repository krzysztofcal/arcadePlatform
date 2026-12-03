# Data Model: Unified consent onboarding and privacy center (#1427)

There are no schema or native storage changes. The feature reads existing records and adds two device-local values.

| Entity | Storage | Fields | States and transitions | Change |
|---|---|---|---|---|
| CrashConsent | Native `PokerDiagnostics` (#1306) | `eligible`, `state` from `getConsent()` | `unset → granted\|denied`, `granted ⇄ denied` (existing withdrawal with restart) | none |
| GooglePhotoConsent | Server `private.profile_photo_consents` through `netlify/functions/profile-google-photo.mjs` | `noticeVersion`, `googleLinked`, `importEnabled`, `consent.decision`, `copyStored`, `photoInUse` | none → granted only by `import`/`upgrade-consent`; granted → withdrawn → (copy deleted) none | none (an `idToken` proof is added to `import`) |
| PendingPhotoChoice | `localStorage` `arcade.photoConsent.v1` | `decision` (`'granted'`\|`'declined'`), `noticeVersion` (`'2026-11-17-g2'`\|`'2026-11-21-g4'`), `scope` (`'web-leaderboard-poker-signed-in'` for g4, absent for g2) | absent → written only for a guest (the screen or the guest row); cleared by the first signed-in `ready` (`applyPendingConsent`, whatever the outcome) or by a guest withdrawal in the section | **new** |
| ConsentScreenCompletion | `localStorage` `arcade.consentScreen.v1` | `'done'` | absent → `done` on Reject all, Accept all or Save; never cleared by the feature | **new** |
| PromptSession | `sessionStorage` `mobilePokerDiagnosticsPrompted` | `'1'` | set on close, Back or Escape; cleared by a cold start | existing |
| AnalyticsConsent | Klaro | — | managed by `window.ArcadeConsent.showManager()` | none |

## Derived view: photo row state

Uses `ProfileGooglePhoto.getStatus()` on the Account page. The rules apply in order; the first match wins.

1. `phase === 'loading'` → Checking.
2. `phase === 'error'` → Unavailable plus Retry.
3. `phase === 'signedOut'` and `pending.decision === 'granted'` → "On after Google sign-in", with a withdraw action that clears the pending choice.
4. `phase === 'signedOut'` → Off, with a switch that writes the pending choice. This needs a notice from the anonymous GET; if there is none, the row is hidden.
5. No copy, and `importEnabled === false` → row hidden.
6. `consent.decision === 'granted'` → On, with "Stop using" (existing `#googlePhotoWithdraw`).
7. Not granted, and `copyStored === true` → Deletion pending.
8. `googleLinked !== true` (for example, an e-mail account) → "Sign in with Google to use", with no action.
9. Otherwise → Off, with a grant action `ProfileGooglePhoto.requestImport()` that does the import with one proof step. If `lastError` is set, its reason is shown through `errorText()`.
