# Contracts: #1427

## 1. Server: `/.netlify/functions/profile-google-photo`
- **Anonymous GET (new):** no `Authorization` header.
  - When `googlePhotoEnabled(env)`: `200 { noticeVersion, scope?, importEnabled: true }`.
  - Otherwise: `404 { error: 'not_found' }`.
  - No DB access and no personal data.
- **Authenticated GET:** unchanged.
- **POST `import` (extended):** the body takes exactly one of `providerToken` (existing) or `idToken` (new). Sending both, or neither, gives `400 invalid_request` or `google_proof_required`.
  - `idToken` is verified by `verifyGoogleIdToken` (research R2).
  - Errors reuse `google_proof_invalid` (403) and `google_proof_required` (400).
  - The rate limit, consent record and storage are unchanged. The token is never logged.
- **Env:** `GOOGLE_PHOTO_ID_TOKEN_AUDIENCES`, a comma-separated list of public web client IDs. When unset, `idToken` is not accepted.

## 2. Native bridge (`mobile/poker/runtime.js`, `window.MobilePoker`)
- **`takeGoogleIdToken()`:** returns `string|null`. It is the ID token from the last successful `signInWithGoogle`, returned once and then cleared. It is also cleared on sign-out or a `googleGeneration` change. In memory only.
- **`googleIdTokenProof()`:** returns `Promise<string>`. It opens the native picker with a fresh nonce and makes no Supabase exchange.
  - It rejects with `google_canceled`, `google_unavailable` or `google_failed`.
  - Callers use it only when the existing flag `window.MobilePoker.nativeGoogle === true` (Production native sign-in, as `js/auth/supabaseClient.js::signInWithGoogle` already checks). Otherwise they use the browser `#googlePhotoReconnect`. A `google_unavailable` rejection never falls back to browser OAuth on a native build.

## 3. Photo client (`js/profile-google-photo.js`, `window.ProfileGooglePhoto`)
- **`getStatus()`:** returns `{ phase: 'loading'|'signedOut'|'error'|'ready', status, pending, lastError }`. Read-only.
- **`requestImport()`:** returns `Promise`. A user-action import of the current notice, with the proof order below. It sets `lastError` on failure.
- **`setPending(decision)`:** writes or clears `arcade.photoConsent.v1` with the notice from the anonymous GET. Used by the Account guest row.
- **`applyPendingConsent()`:** internal, runs once per owner after the first `ready`. It always clears the pending choice (research R4).
- **Proof selection in `request`:**
  1. `session.provider_token`;
  2. `MobilePoker.takeGoogleIdToken()`;
  3. a user action → `MobilePoker.googleIdTokenProof()` when `MobilePoker.nativeGoogle === true`, else the existing `#googlePhotoReconnect` (browser, including the Stage APK).
- **Events:** `profile:photo-status` is unchanged. Consumers defer their DOM reads with `setTimeout(…, 0)`.

## 4. Account section (`account.html`)
```
section#privacyCenter.card.account-privacy  (before #accountMore)
  h2#privacyCenterTitle  p(intro)
  div#privacyRowCrash[hidden]      ← diagnostics.js::mountAccountSetting (APK only)
  div#privacyRowPhoto[hidden]      ← account-page.js::renderPrivacyPhotoRow (data-model "Derived view")
  div#privacyRowAnalytics[hidden]  ← account-page.js::renderPrivacyAnalyticsRow (only if window.ArcadeConsent)
  a[href=/legal/privacy.html]
```
- **Deep link:** `/account.html?photo=grant|withdraw#privacyCenter`. `account-page.js::handlePrivacyPhotoIntent` waits for a deferred `ready`.
  - `grant`: focuses the row's grant action, unless the consent is already granted.
  - `withdraw`: clicks `#googlePhotoWithdraw`, which opens the existing dialog, if the consent is granted.

  The intent is then cleared with `history.replaceState`.

## 5. Consent screen (`mobile/poker/diagnostics.js::showConsentScreen(bridge, rows)`)
- **`rows`:** `{ crash: { state: 'unset'|'granted'|'denied' } | null, photo: { signedIn: boolean, granted: boolean, noticeVersion, scope } | null }`, built by `initConsentUi`. A row is `null` when unavailable. The initial switch is on only for `state === 'granted'` or `granted === true`.
- **Texts:** each row shows a short summary (`#<id>Summary`); the complete, unchanged notice (`#<id>Body`) opens in place under "Full text".
- **Controls:**
  - switches `#consentCrash` and `#consentPhoto`;
  - buttons `#consentRejectAll`, `#consentAcceptAll` and `#consentSave`, with equal classes;
  - the existing `wireModalTrap`.

| Action | CrashConsent (if the crash row is shown) | Photo (if the photo row is shown): guest → PendingPhotoChoice; signed in → navigation only | Completion `arcade.consentScreen.v1` | Navigation (signed in only) |
|---|---|---|---|---|
| Reject all | `setConsent({granted:false})` unless `state === 'denied'` | guest: `declined` | `done` | `?photo=withdraw` if the consent was granted |
| Accept all | `setConsent({granted:true})` unless `state === 'granted'` | guest: `granted` | `done` | `?photo=grant` if not granted |
| Save | per switch, same skip rule | guest: per switch | `done` | per switch change, as above |
| Close, Back, Escape | none | none | none (`markPrompted()` only) | none |
| Privacy link | none | none | none | to the policy |
| `setConsent` failure | unchanged | not written | not written | none; shows `diagnosticsChoiceSaveFailed` |

`setConsent` is skipped only when the stored state already equals the choice. It is always called for `unset`.
