# Feature Specification: Sign in with GitHub (#1645)

**Issue**: #1645 (split from #1116) · **Date**: 2026-12-21

## Summary
Optional "Sign in with GitHub" on the Account sign-in screen (WWW, Stage APK, Production APK), next to Google and
email/password. Uses Supabase Auth's built-in GitHub provider and the existing browser OAuth flow (PKCE, same
callback validation and `account.html` return as Google's browser path).

## OWNER decisions (2026-12-21)
- D1 Account linking: a first GitHub sign-in with the same **verified** email as an existing account signs into
  that same account (Supabase automatic identity linking, as Google today). Profile, XP, CH and poker are unchanged.
- D2 Scope: GitHub only; Facebook is #1646.
- D3 (2026-12-23) **WWW only.** GitHub has no native Android sign-in, so the APK neither shows the button nor starts
  the flow. This replaces the APK parts below.

## Technical decisions (agent)
- **Runtime on/off = the Supabase GitHub provider setting**, not a `feature_switches` row (AGENTS.md excludes
  authentication from runtime switches). The provider rejects sign-ins server-side when disabled, and the client shows
  the button only when the public `/auth/v1/settings` reports `external.github === true`. Production stays disabled
  until an OWNER GO; Stage is enabled (client id and secret set by the OWNER on 2026-12-21).
- No new env flag, SDK or backend. "Allow users without an email" stays off.
- APK: GitHub uses the browser flow on both channels (Stage `arcadepoker-stage://auth/callback`, Production
  `https://play.kcswh.pl/app/auth/callback`, both already allowed). The Production APK keeps native Google unchanged.

## Functional requirements
- FR-001 `js/auth/supabaseClient.js`: `isGithubEnabled()` reads the cached public auth settings; `signInWithGithub()`
  mirrors the Google browser path (settings check, `signInWithOAuth({provider:'github', options:{redirectTo,
  scopes:'read:user user:email', skipBrowserRedirect:true}})`, strict authorize-URL validation, `MobilePoker.openOAuth`
  in the APK, generic `github_unavailable` / `github_failed` errors, no raw provider errors or URLs).
- FR-002 `mobile/poker/runtime.js` `openOAuth` accepts provider `github` with the same exact checks as `google`.
- FR-003 `account.html` + `js/account-page.js`: a GitHub button (PL/EN, accessible, GitHub mark) under the Google
  button, hidden unless enabled; busy/disabled state and the existing cancel/failure messages; no new dialogs.
- FR-004 No provider email, name or avatar reaches the public profile or poker identity (existing rule).
- FR-005 Google sign-in, email/password and password recovery behave exactly as before.
- FR-006 Installed-app compatibility: additive only; older APKs simply show no GitHub button.

## Success criteria
- SC-001 Stage WWW: new account via GitHub; repeat sign-in → same UUID; same verified email as an existing account →
  that account (D1); cancel on GitHub → back with the existing cancel message; provider disabled → no button.
- SC-002 Stage APK (OWNER device): sign-in returns to the app and shows the account.
- SC-003 Privacy Policy names GitHub as a sign-in data source before Production is enabled (OWNER publishes).

## Out of scope
Facebook (#1646), avatar import from GitHub, account unlinking UI, Production enablement (separate OWNER GO).
