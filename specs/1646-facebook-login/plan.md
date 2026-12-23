# Implementation Plan: Sign in with Facebook (#1646)

## Constitution Check

Extend the existing auth bridge and Supabase provider setting. No new SDK, data, feature flag or server changes.
Only deterministic provider and callback tests belong in the repository. Check presentation on a device.

## Android after #1651

- In `js/auth/supabaseClient.js`, require `openAuthTab` for Facebook in the APK. In `js/account-page.js`, share
  cancellation and diagnostic handling with GitHub.
- In `mobile/poker/runtime.js` and `mobile/poker/PokerAuthTabPlugin.java`, allow GitHub and Facebook in Auth Tab.
  Keep the ordinary browser routes unchanged. Preserve the fixed callback and PKCE checks.
- Verify provider isolation in `tests/account-auth.contract.test.mjs` and `tests/mobile-poker-security.test.mjs`.
  Device acceptance is pending. On a Google Play Internal build check cancel, retry and return to the same account
  with Firefox as default and the Chrome prompt accepted. Check Google and GitHub again before Alpha.
- See [Supabase Facebook](https://supabase.com/docs/guides/auth/social-sign-in/auth-facebook),
  [identity linking](https://supabase.com/docs/guides/auth/auth-identity-linking),
  [OAuth and PKCE](https://supabase.com/docs/reference/javascript/auth-signinwithoauth),
  [Auth Tab](https://developer.chrome.com/docs/android/custom-tabs/guide-auth-tab).

## Stage 1 on WWW (shipped)

- `js/auth/supabaseClient.js`: generalise `isGithubEnabled` into one small helper by provider name, keep the public
  function names, add the Facebook pair.
- `js/account-page.js`: replace the `isGithub` two-way branches in `handleOAuthSignIn` / `oauthErrorMessage` with a small
  provider table (button node, sign-in function name, message keys). Reveal each button independently.
- `account.html`, `css/profile-account.css`, `js/i18n.js`: button, monochrome mark, PL/EN keys.
- `mobile/poker/**`: no change. The #1651 Auth Tab transport is the only way to add Facebook to the APK later.
- Tests (fundamental): extend the GitHub auth-wrapper cases to Facebook; in the APK the provider is reported off and
  sign-in rejects without a request or navigation.
- Rollout: PR → Codex review (≤3 rounds) → OWNER Stage sign-in → merge → Privacy version → Meta app published →
  WWW release → OWNER enables the provider on Production.

## Firebase feasibility check, 2026-12-23

- Compare [Firebase Android sign-in](https://firebase.google.com/docs/auth/android/facebook-login)
  with [Supabase third-party auth](https://supabase.com/docs/guides/auth/third-party/overview)
  and [custom OIDC](https://supabase.com/docs/guides/auth/custom-oauth-providers).
- Pin Auth to the Stage health response. In `scripts/qa/facebook-firebase-spike.mjs`,
  start a fresh private PostgreSQL cluster and an isolated Auth process. Compare
  Google and Firebase discovery through the same provider registration API.
- Exercise the [Auth emulator](https://firebase.google.com/docs/emulator-suite/connect_auth)
  and the APK's auth-js client. Compare provider IDs, check the session boundary
  and run a password control through `ws-mint-token.mjs` and `verifyToken()`.
- Only if direct exchange succeeds, test the native bridge on a Stage device.
  See [results](research.md), [boundaries](data-model.md),
  [acceptance](contracts/native-session.md) and [validation](quickstart.md).

### Constitution check for the spike

The opt-in local lab measures compatibility outside the app and CI. It uses
firebase-tools and a pinned Auth release under an ignored directory. No secrets,
profile changes, new trust on Stage, migrations, runtime flags, user-facing changes,
Play build, WS deployment or change to installed clients. The WS server still
owns play. Only an authenticated user session may authorize the WS check.
