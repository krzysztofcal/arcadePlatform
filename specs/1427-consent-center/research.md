# Research: Unified consent onboarding and privacy center (#1427)

Phase 0 output of `$speckit-plan`. The OWNER decisions from spec → Clarifications (2026-12-03) are R1, R5 and R6. Technical decisions are verified against current `main`.

## R1: Photo consent on the screen, import at the next Google sign-in
- **Decision:**
  - The consent screen has a photo switch with the approved notice text and no preview.
  - The choice is stored on the device as a pending choice (R6).
  - At the next Google sign-in, `js/profile-google-photo.js` imports the photo with the proof available from that sign-in. It does this through the existing `import` action, which records the server consent with the notice version shown.
- **Rationale:** this is the OWNER's choice. One decision, made at onboarding, and no second Google step.
- **Alternatives considered:**
  - Hand-over to Account with "Confirm with Google": a second step, which the OWNER rejected.
  - Native AuthorizationClient access token: new native code and an OAuth scope review.

## R2: Proof sources per sign-in path (verified)
- **Website and Stage APK.** Browser OAuth (`js/auth/supabaseClient.js::signInWithGoogle`, which calls `signInWithOAuth`) returns a session with `provider_token`. The existing `providerToken` proof works unchanged.
- **Production APK.** Native Credential Manager sign-in (`mobile/poker/runtime.js::signInWithGoogle`, which calls `signInWithIdToken`) gives only a Google **ID token**. Native sign-in is Production-only (`bound.channel !== 'production'` → `google_unavailable`; `configure-android.mjs::googleWebClientId('stage')` → `null`).
- **Decision:** the server accepts a second proof, `idToken`, in `netlify/functions/_shared/profile-google-photo.mjs::importGooglePhoto`. The new `verifyGoogleIdToken(idToken, expectedSub, fetchImpl, env)` checks:
  - RS256 signature against Google JWKS (`https://www.googleapis.com/oauth2/v3/certs`) using `node:crypto` (`createPublicKey({ format: 'jwk' })`, `crypto.verify`), with an in-memory key cache honouring `Cache-Control`;
  - `iss` ∈ {`accounts.google.com`, `https://accounts.google.com`};
  - `aud` ∈ the comma list in env `GOOGLE_PHOTO_ID_TOKEN_AUDIENCES` (the public web client ID; non-secret);
  - `exp` > now and `iat` ≥ now − 10 min;
  - `sub === expectedSub`;
  - photo URL from `picture` through the existing `photoUrl()`.

  Exactly one of `providerToken` or `idToken` is accepted (`allowed` set extended). An unset audience env rejects `idToken` with `google_proof_required` (fail closed). The token is never logged or stored, as today.
- **Rationale:** it keeps the existing guarantee ("the current Google proof returns the account's server-side `sub`") with Google's own signature, and needs no native code or dependency.
- **Alternatives considered:** trusting `user_metadata.avatar_url`, which the existing design forbids (the file header comment).

## R3: Handing the native ID token to the photo client
- **Decision:**
  - `mobile/poker/runtime.js::signInWithGoogle` keeps `credential.idToken` in a module variable after a successful exchange. It is cleared on sign-out, on a `googleGeneration` change and on take.
  - `MobilePoker.takeGoogleIdToken()` returns it once and clears it. It is in memory only, never stored.
  - A new `MobilePoker.googleIdTokenProof()` runs the native picker with a fresh nonce **without** a Supabase exchange, for a signed-in player who switches the photo on later (FR-010).
- **Rationale:** the smallest bridge between the native sign-in and `profile-google-photo.js`, with no persistence of the token.
- **Verified flow:** native sign-in starts only from the Account page button (`js/account-page.js` → `auth.signInWithGoogle()` → `MobilePoker.signInWithGoogle`). It resolves in-page with no navigation (`js/auth/supabaseClient.js::signInWithGoogle`, "no browser callback"), so the module variable is still alive when `profile-google-photo.js` sees the new owner.

## R4: When the pending choice is applied
- **Decision:** `js/profile-google-photo.js::applyPendingConsent()` runs after the first `ready` status of a signed-in owner. If the pending choice is `granted` and the server consent is not granted, it calls `import` with:
  - the pending `noticeVersion` and `scope`;
  - proof `providerToken` (session) or `idToken` (`MobilePoker.takeGoogleIdToken()`).

  It **always clears the pending choice on this first signed-in `ready`**, whatever happens: success, a server error, no proof, or an account without a Google link (e-mail sign-in). With no proof (for example after a reload), it then shows the photo row's grant action focused, so one tap (`requestImport()`) completes the import. This consumes the pending choice once and never carries it over to a later account (FR-008, US3-6).
- **Notes:**
  - Browser OAuth (website, Stage APK) returns to `/account.html` (`runtime.js` `callback` → `location.replace('/account.html')` → code exchange), where the session carries `provider_token`.
  - Native sign-in (Production APK) resolves in-page on `/account.html` (R3).
  - A `notice_version_changed` response clears the pending choice and shows the offer with the current text (US3-3).
  - Clearing on the first signed-in `ready` prevents a second account from inheriting the choice (US3-6).

## R5: Consent screen display rule (OWNER: simplest)
- **Decision:**
  - Show the screen on the lobby while `localStorage` `arcade.consentScreen.v1` ≠ `done`.
  - Set it to `done` on any explicit choice (Reject all, Accept all, Save).
  - Switch initial states: crash on only if `getConsent().state === 'granted'`. Photo:
    - guest: on only if the pending choice is `granted`;
    - signed in: on only if the server consent is `granted`, read by `loadPhotoNotice()` with the session bearer (R7).

    A fresh installation therefore has everything off.
  - The photo row on the screen never writes a pending choice for a signed-in player.
  - Close, Back and Escape call the existing `markPrompted()` (session only), so the screen returns at the next cold start. The Privacy link does not call it (#1426).
- **Rationale:** one rule for new and existing installations. There is no separate photo follow-up and no extra marker.

## R6: Pending photo choice storage
- **Decision:** `localStorage` `arcade.photoConsent.v1` = `{ decision: 'granted'|'declined', noticeVersion, scope }`. It is written by the consent screen and by the guest photo row in Account, and cleared by R4 or by a withdrawal in the section.
- **Rationale:** no server change for a pre-login choice. Consent itself is recorded server-side only at import.

## R7: Notice text before sign-in
- **Decision:** `diagnostics.js::loadPhotoNotice()` reads the Supabase session already loaded on the lobby (`window.supabaseClient` from `js/auth/supabaseClient.js`).
  - With a session, it uses the existing authenticated GET, which returns `noticeVersion`, `consent`, `googleLinked` and `importEnabled`. The photo row is listed only if `importEnabled === true` and `googleLinked === true`, or if the consent is granted.
  - Without a session, it uses the new anonymous GET. `netlify/functions/profile-google-photo.mjs` answers an **anonymous** GET (no bearer) with `{ noticeVersion, scope, importEnabled: true }` when `googlePhotoEnabled(env)`, and 404 otherwise. There is no personal data and no DB access. The screen shows the existing i18n text for that version (`googlePhotoConsent` for g2, `googlePhotoConsentG4` for g4). A failed or 404 read means the photo row is not listed (fail closed). The lobby uses `window.ArcadeApi.url(…)`, because a relative URL hits `https://localhost` in the APK.
- **Rationale:** the notice depends on the server env `POKER_TABLE_PHOTO_ENABLED`, which the app cannot know.

## R8: Code location
- **Decision:**
  - Extend `js/account-page.js` (photo and analytics rows), `js/profile-google-photo.js` (`getStatus()`, `applyPendingConsent()`, the native proof) and `mobile/poker/diagnostics.js` (the screen; the crash row through `mountAccountSetting`).
  - No new script file, so no CSP change.
  - The SRI hash of `js/profile-google-photo.js` in `account.html` must be updated. It is the only touched file with SRI (verified by grep of all `*.html`).

## R9: Photo state accessor and event timing
- **Decision:** `ProfileGooglePhoto.getStatus()` returns `{ phase: 'loading'|'signedOut'|'error'|'ready', status, pending, lastError }`.
  - `lastError` is the code of the last failed import in this page (for example `google_photo_unavailable`, `google_proof_invalid`, `request_failed`), shown with the existing `errorText()` (US3-4).
  - The new `ProfileGooglePhoto.requestImport()` is the user-action import: it uses the proof order from contracts §3 and the existing notice checkbox semantics. The row's checkbox is the visible notice consent.
  - The phase is derived from `generation`, `resolvingOwner`, the new `reading` and `readFailed` flags in `readStatus`, and `owner`.
  - `pending` is the R6 value.
  - Listeners on `profile:photo-status` defer DOM reads with `setTimeout(…, 0)`, because `render()` dispatches before it updates visibility. The existing order is unchanged.

## R10: Save order and failure
- **Decision:** the crash row saves first (`bridge.setConsent({ granted })`). It is skipped only when the stored state already equals the choice (`state === 'granted'|'denied'`), never for `unset`. On a failure the save stops: the error shows, and the pending choice, the completion flag and navigation are all skipped.
- **Photo, guest:** write the pending choice.
- **Photo, signed in:**
  - newly on → `/account.html?photo=grant#privacyCenter`, where the row's grant action is focused (one tap, `requestImport()`);
  - newly off with consent granted → `/account.html?photo=withdraw#privacyCenter`, which opens the existing withdraw dialog;
  - unchanged → nothing.

## R11: Privacy policy
- **Decision:** the current text ("If you give separate, voluntary permission in Account…", `legal/privacy.en.html`) no longer matches. It is updated to a8 through the `arcade-legal-docs` process (EN/PL): permission in Account or on the app's consent screen, and the import at the next Google sign-in. The OWNER accepts the text and Production publication follows the WWW SOP. Data safety is unchanged.

## R12: Production configuration
- **Decision:** `GOOGLE_PHOTO_ID_TOKEN_AUDIENCES` is needed only where the native ID token is used (the Production APK, against Production functions). Its Production value needs OWNER GO and is part of the release, out of scope here.

## R13: Tests (constitution V)
- **Decision:** extend the existing files only.
  - **`tests/profile-google-photo.behavior.test.mjs`, server (backend business rule):** ID-token verification with a locally generated RSA key and an injected JWKS fetch. Cases: valid; wrong `aud`, `iss` or `sub`; expired; `iat` too old; bad signature; audience env unset; both proofs sent. Plus one anonymous-GET case.
  - **`tests/profile-google-photo.behavior.test.mjs`, client:** `applyPendingConsent` imports only for `granted`, clears after any server response, and never imports without proof.
  - **`tests/mobile-poker-security.test.mjs`:**
    - one `setConsent` per save with the right value;
    - close and Back store nothing;
    - a failure stops the save;
    - the pending choice is written with `noticeVersion`;
    - `takeGoogleIdToken()` returns the token once.
  - **QA harness:** update the selectors in `scripts/qa/android-diagnostics-qa.mjs` and `tests/android-diagnostics-qa.test.mjs`.
  - There are no rendering, CSS or row-mapping tests.

## R14: Verification limits
- **Facts:**
  - The Stage APK has no native Google sign-in, so the ID-token path cannot be exercised end-to-end on Stage. It is covered by the R13 server tests, and end-to-end only on the Production internal track after OWNER GO.
  - The browser-OAuth path (`providerToken`) is verified end-to-end on the Stage APK and the Deploy Preview.
