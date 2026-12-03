# Contract: consent screen, privacy section and photo status accessor (#1427)

## 1. `ProfileGooglePhoto.getStatus()` (in `js/profile-google-photo.js`)
- **Returns:** `{ phase: 'loading'|'signedOut'|'error'|'ready', status: object|null }`. `status` is the last validated GET payload, the same object as the module's internal `status`.
- Read-only, synchronous, and without side effects.
- The existing `profile:photo-status` event is unchanged. Consumers must defer their DOM reads with `setTimeout(…, 0)`.

## 2. Account section DOM (`account.html`)
```
section#privacyCenter.card.account-privacy  (before #accountMore)
  h2#privacyCenterTitle[data-i18n=privacyCenterTitle]
  p[data-i18n=privacyCenterIntro]
  div#privacyRowCrash[hidden]      ← filled by diagnostics.js::mountAccountSetting (APK only)
  div#privacyRowPhoto[hidden]      ← js/account-page.js::renderPrivacyPhotoRow
  div#privacyRowAnalytics[hidden]  ← js/account-page.js::renderPrivacyAnalyticsRow (only if window.ArcadeConsent)
  a[href=/legal/privacy.html][data-i18n=privacyPolicyLink]
```
- **Photo row actions:** "Manage" (scrolls to `#googlePhotoPanel`, only while it is visible), "Stop using" (state On only; `.click()` on `#googlePhotoWithdraw`, which opens the existing withdraw dialog) and "Retry" (state Unavailable; `ProfileGooglePhoto.load()`).
- **Deep link:** `/account.html?photo=1#privacyCenter`. `js/account-page.js::handlePrivacyPhotoIntent` keeps the intent until the photo panel is visible, focuses `#googlePhotoConsent` (or `#googlePhotoReconnect`), then clears it.

## 3. Consent screen (`mobile/poker/diagnostics.js::showConsentScreen(bridge, items, offer)`)
- **Signature:** `showConsentScreen(bridge, items, offer)`.
- **`items`:** a subset of `['crash', 'photo']`, decided by `initConsentUi`.
- **`offer`:** `{ userId }` from `loadPhotoOffer()`. It is required when `photo` is in `items` and is used for the marker key.
- **`loadPhotoOffer()`:** returns `Promise<{ userId } | null>` and never rejects.
- Uses the existing dialog pattern (`wireModalTrap`, the `.account-delete-dialog` look).
- **Buttons:** `#consentRejectAll`, `#consentAcceptAll` and `#consentSave`, with equal classes. Each row has a switch: `#consentCrash` and `#consentPhoto`, unchecked at render.

The photo-only question (`items = ['photo']`) never calls `setConsent`, so an existing crash decision is never changed (FR-009).

| Action | CrashConsent | PhotoOfferMarker | Session key (`mobilePokerDiagnosticsPrompted` for the full screen, `mobilePokerPhotoOfferPrompted` for the photo-only question) | Navigation |
|---|---|---|---|---|
| Reject all | `setConsent({granted:false})` only if `crash` is in `items` | `declined` (if the photo row is shown) | set | none |
| Accept all | `setConsent({granted:true})` only if `crash` is in `items` | `deferred-to-account` (if the photo row is shown) | set | to `/account.html?photo=1#privacyCenter` if the photo row is shown |
| Save | per switch, only if `crash` is in `items` | per switch | set | as Accept, if the photo is on |
| Close, Back, Escape | none | none | set | none |
| Privacy link | none | none | not set | to the policy |
| `setConsent` failure | unchanged | not written | not set | none; error `diagnosticsChoiceSaveFailed` |
