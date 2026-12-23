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

## Stage Auth0 experiment

### Constitution Check

Keep the existing provider gate and restrict the additional native code to
the debug APK built for `feat/1646-facebook-auth0-stage`. The built-in Facebook
setting gates button visibility because Stage settings do not list custom OIDC
providers. Supabase separately enforces the enabled `custom:auth0-facebook`
provider. No WS, schema, runtime switch or Google Play changes. Test only auth
and build boundaries in the repository. Check the user interface manually.

- In `mobile/poker/configure-android.mjs`, `facebookPrototype` selects the Stage
  build. Add Meta login 19.1.0, disable auto-init, app events, ad ID collection
  and [Capacitor bridge logging](https://capacitorjs.com/docs/config) before sync.
  Remove Custom Tabs, exclude preferences from backup and check the merged manifest.
- `PokerFacebookPlugin.signIn` uses [native only](https://github.com/meta/facebook-android-sdk/blob/sdk-version-19.1.0/facebook-common/src/main/java/com/facebook/login/LoginBehavior.kt)
  and clears SDK state. Keep the public test app Client token in separate local
  settings. Never supply an App Secret. See [SDK data collection](https://developers.facebook.com/docs/app-events/getting-started-app-events-android/).
- `FacebookAuth0.exchange` follows the [Auth0 Android guide](https://auth0.com/docs/quickstart/native/android-facebook-login).
  Use the SDK for session info and the matching profile. Send the session info
  and limited profile via the [native social token exchange](https://auth0.com/docs/api/authentication/token-exchange-for-native-social/token-exchange-native-social)
  with scope `openid`. No Auth0 refresh token, email or client-supplied account linking.
  Auth0 receives the Facebook user ID and available first and last names.
- `mobile/poker/runtime.js` accepts only the native Auth0 result. Use
  [signInWithIdToken](https://supabase.com/docs/reference/javascript/auth-signinwithidtoken)
  against the [shared custom provider](https://supabase.com/docs/guides/auth/custom-oauth-providers)
  with Android as an additional client ID. Supabase verifies the signature,
  issues the player session and handles refresh. Preserve sign-out and identity guards.
- Verify on device with the test Meta app, its new APK signing hash and Auth0
  Native Facebook enabled. Check cancellation, two consecutive sign-ins with a
  sign-out between them, the same Stage profile and persistence after restart.
  FB01 means app unavailable, FB02 SDK, FB03 incomplete bridge result, FB04
  inconsistent login, FB05 Supabase, FB06 session info, FB07 profile, FB08 Auth0
  exchange, FB09 unexpected ID token. Record only codes and outcomes. Actual
  Graph API support, Auth0 grant and account continuity require device evidence.

### Stage WWW and Android account continuity (#1669)

- Constitution Check. Extend only the Facebook route in
  `js/auth/supabaseClient.js` and the provider-boundary tests in
  `tests/account-auth.contract.test.mjs`. No new switches, libraries, server
  changes or UI test suite. Keep the native SDK path and existing WWW callback.
- Restrict WWW to the exact #1669 Preview origin and Stage project. Keep the
  built-in Facebook visibility check. Use [Supabase OAuth](https://supabase.com/docs/reference/javascript/auth-signinwithoauth)
  with the APK's custom OIDC provider, only `openid` and the fixed
  [Auth0 connection](https://auth0.com/docs/api/authentication/authorization-code-flow/authorize-application)
  `facebook`. Validate provider, scope, connection and account return before
  navigation. Never retry with the legacy provider.
- The Auth0 WWW client must allow the Stage Supabase callback and the same
  Facebook connection as Android. Preserve the subject. Compare UUIDs across
  sign-ins, refresh, sign-out and restart with synthetic identities, then
  verify the tester's result with aggregate counts only. No account linking.
