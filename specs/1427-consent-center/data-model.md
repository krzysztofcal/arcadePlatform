# Data Model: Unified consent onboarding and privacy center (#1427)

There are no schema, server or native storage changes. The feature reads existing records and adds one device-local UX marker.

| Entity | Owner / storage | Fields used | States and transitions | Change |
|---|---|---|---|---|
| CrashConsent | Native `PokerDiagnostics` (SharedPreferences and the gate component, #1306) | `eligible`, `state` from `getConsent()` | `unset → granted`, `unset → denied`, `granted ⇄ denied` (withdrawal with restart, existing) | none |
| GooglePhotoConsent | Server, `netlify/functions/profile-google-photo.mjs` | `noticeVersion`, `googleLinked`, `importEnabled`, `consent.decision`, `consent.noticeVersion`, `copyStored`, `photoInUse` | none → granted (by `import`/`upgrade-consent` only); granted → withdrawn (`withdraw`); withdrawn with `copyStored` → deletion pending → none | none |
| AnalyticsConsent | Klaro (browser storage), `js/consent-services.js` | managed by `window.ArcadeConsent.showManager()` | Klaro-defined | none |
| PhotoOfferMarker | `localStorage` `arcade.photoOffer.v1:<userId>` | value | absent → `declined` (photo off saved), absent → `deferred-to-account` (photo on saved); never removed by the feature | **new, UX only, not consent** |
| PromptSessionKeys | `sessionStorage` | `mobilePokerDiagnosticsPrompted` (existing), `mobilePokerPhotoOfferPrompted` (new) | set on close/Back/Escape or a choice; cleared by a cold start | one new key |

## Derived view: photo row state

The row state comes from `ProfileGooglePhoto.getStatus()`. Rules are applied in order; the first match wins.

1. `phase === 'loading'` → Checking.
2. `phase === 'signedOut'` → Sign in with Google.
3. `phase === 'error'` → Unavailable plus Retry.
4. No copy, and `importEnabled === false` → row hidden.
5. `consent.decision === 'granted'` → On.
6. Not granted, and `copyStored === true` → Deletion pending.
7. `googleLinked !== true` → Sign in with Google.
8. Otherwise → Off.
