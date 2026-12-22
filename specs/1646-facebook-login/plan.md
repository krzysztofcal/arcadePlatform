# Implementation Plan: Sign in with Facebook (#1646)

## Constitution Check

Extend the existing auth bridge and Supabase provider setting. No new data store, feature flag or server changes.
Only deterministic provider and callback tests belong in the repository. Check presentation on a device.

## Stage native experiment

- In `mobile/poker/configure-android.mjs`, add the `facebook-login:19.1.0` dependency, public Android
  client configuration, manifest exclusions and `PokerFacebookPlugin.java` registration only in the
  prototype debug APK. Check the merged manifest via `mobile/poker/verify-android-diagnostics.mjs`.
- Use [Meta Android login](https://developers.facebook.com/docs/facebook-login/android/),
  [NATIVE_ONLY](https://github.com/meta/facebook-android-sdk/blob/sdk-version-19.1.0/facebook-common/src/main/java/com/facebook/login/LoginBehavior.kt),
  [event controls](https://developers.facebook.com/docs/app-events/getting-started-app-events-android/)
  and [Capacitor results](https://capacitorjs.com/docs/plugins/android). The SDK may fetch a profile
  and cache credentials before its success callback. Clear SDK login state after use. Never log credentials.
- Route `signInWithFacebook` in `js/auth/supabaseClient.js` through the Stage bridge in `mobile/poker/runtime.js`.
  [Supabase](https://supabase.com/docs/reference/javascript/auth-signinwithidtoken) verifies the ID token and
  owns the session. Show bounded errors in `js/account-page.js`. [Meta #1416](https://github.com/meta/facebook-android-sdk/issues/1416)
  documents missing repeat credentials. The [access token grant](https://github.com/supabase/auth/pull/2609) is unconfirmed.
- Run `node --test tests/{account-auth.contract,mobile-poker-security,mobile-poker-channel}.test.mjs`
  with local resource bounds. Check the APK and Preview binding, then test on Android with the signing
  key hash from the exact APK, the Stage package, MainActivity and SSO registered with Meta.

### Device check

1. In Meta's Android settings, add the debug APK's key hash (Base64 of the SHA-1 certificate digest)
   for `pl.kcswh.arcadepoker.stage` and `pl.kcswh.arcadepoker.stage.MainActivity`. Keep existing hashes.
2. With the Facebook app installed and enabled, choose Facebook in the Stage profile. The native
   `facebook-stage-setup.xml` dialog accepts only the public Client token from Meta's advanced settings.
   Never enter an App Secret. The prototype stores the client setting in private Android preferences
   excluded from backup. No repository variable is required.
3. Cancel once, then sign in and check the existing Stage profile. Repeat after logout and restart.
   No browser should open. Report only the error label if blocked. FB01 indicates a missing or disabled
   app, FB02 an SDK failure, FB03 no ID token, FB04 mismatched claims and FB05 an unsuccessful session.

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
