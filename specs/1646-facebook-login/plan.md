# Implementation Plan: Sign in with Facebook, stage 1 (#1646)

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
