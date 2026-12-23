# Sign in with Facebook on WWW and Android (#1646)

**Issue**: #1646 · **Date**: 2026-12-22 · **Builds on**: #1645 (`specs/1645-github-login/`)

## Summary
Optional "Continue with Facebook" on the Account sign-in screen on WWW and in the Google Play app, next to Google and GitHub. It uses
Supabase Auth's Facebook provider and the shared browser OAuth helper from #1647. The Facebook photo offer is stage 2
and has its own spec.

## OWNER decisions
- D1 The same verified email as an existing account opens that account (Supabase automatic linking).
- D2 Stage 2 offers the Facebook photo as an avatar, with consent, like Google (#1277).
- D3 Terms/Privacy operator details are revisited once the login works, before it reaches players.

## Technical decisions
- On/off is the Supabase Facebook provider setting, read from the public `/auth/v1/settings` (AGENTS.md excludes
  authentication from runtime feature switches). A disabled provider rejects sign-ins server-side and hides the button.
- "Allow users without an email" stays off: a Facebook account without an email cannot sign in this way.
- **Android uses the native Auth Tab, never a plain browser tab** (OWNER, 2026-12-22). GitHub sign-in in the Google Play
  build 1.0.21 (22) did not return to the app (#1651), although automated tests and the Stage channel passed. Facebook
  uses the shared #1651 transport in Google Play. Stage keeps its existing callback and hides Facebook.
- One Meta app serves Stage and Production, with both Supabase callbacks as valid OAuth redirect URIs.

## Functional requirements
- FR-001 `isFacebookEnabled()` and `signInWithFacebook()` in `js/auth/supabaseClient.js`, through `startBrowserOAuth`
  with provider `facebook`, scopes `public_profile email`, the cached settings and the exact `redirect_to` check.
- FR-002 The Play app requires both Auth Tab and the enabled Supabase Facebook provider. Without the Auth Tab bridge
  the APK hides Facebook and rejects sign-in before any request. Preserve the single active attempt, PKCE flow ID,
  exact HTTPS callback, browser consent, safe diagnostics and retry after cancellation from #1651.
- FR-003 A Facebook button below GitHub (PL/EN, accessible, hidden until enabled). All OAuth buttons lock together.
  Errors use the existing generic pattern. The failure text also suggests another method, because an account without
  an email is rejected by the provider step.
- FR-004 No Facebook name, photo or email reaches the public profile or poker identity.
- FR-005 Google, GitHub, email/password and recovery behave as before. Older APKs simply show no button.

## Success criteria
- SC-001 Stage WWW: the OWNER signs in twice and lands on the same account; provider off hides the button.
- SC-003 Android stage: extend the #1651 Auth Tab to `facebook`, then a sign-in on a device with the build **signed by
  Google Play (Internal)**, also with Firefox as the default browser. Stage APK alone is not acceptance.
- SC-002 Before Production: Meta app published, Privacy version naming Facebook live, OWNER GO.

## Out of scope
Photo import, Facebook SDK, account unlinking, Production configuration and publishing.

## Native Auth0 experiment, Stage debug APK only (2026-12-23)

The earlier Stage prototype (#1663) failed with FB03 on repeat login when Meta
omitted its ID token. On the dedicated test branch a signed-out player with the
Facebook app should reach the same **test** profile twice without a browser or
another sign-in method. The tester configures the public Meta Client token on
the device once. Ask for public profile only. Never accept a raw Facebook access
token as an ID token. A missing app, cancellation, invalid result or service
failure must leave the player signed out with another attempt possible.

The Stage Meta test app and the Auth0 connection use a separate identity.
A new test profile is possible. No lookup by name, email or photo, implicit
transfer of a legacy account or migration of balances. Play builds, the database
schema and Production remain unchanged.

## Stage cross-client test (#1669)

On the #1669 WWW Preview alias, a signed-out tester choosing Facebook must reach
the same Stage Supabase user as the test APK for the same Auth0 Facebook identity.
Both orders must work without an email address. A different identity stays separate.
Only the dedicated alias is enrolled. Other sites and immutable deploy URLs keep
the standard login. Use the same Meta test app and tenant for both Auth0 clients.
This does not migrate a legacy Facebook profile or link accounts by email.
