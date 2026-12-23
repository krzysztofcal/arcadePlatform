# Native Facebook re-login through Firebase, 23 December 2026

**Decision.** Stop the direct implementation before connecting any real Facebook
account to Firebase or shipping another APK. With Supabase Auth v2.200.0 the
tested route cannot return the refreshable Supabase session that Arcade needs.
Matching a Facebook subject alone cannot log in a player.

## Evidence

| Check | Observation | Boundary |
| --- | --- | --- |
| [#1663](https://github.com/krzysztofcal/arcadePlatform/pull/1663), `6407aded` | OWNER saw native Facebook consent, the expected Stage profile, then FB03 on re-login | The Android success callback had no AuthenticationToken. Presence of an access token on that phone remains unverified. |
| Stage health and public settings | v2.200.0, Facebook enabled | Read only. No Firebase integration was configured by the experiment. |
| Local [Auth v2.200.0](https://github.com/supabase/auth/releases/tag/v2.200.0), PostgreSQL 17 | Same registration API, Google discovery 201, Firebase discovery 400 | Public discovery endpoints with synthetic provider configuration. No Google or Firebase user sign-in here. |
| Local grants | An access token alone in the Facebook ID-token grant returned 400 `id_token required`. RFC 8693 returned 400 `unsupported_grant_type`. | Tests request shape without real credentials. [Upstream proposal](https://github.com/supabase/auth/pull/2609). |
| Firebase Auth emulator, firebase-tools 16.0.1 | One synthetic subject matched a predefined reference across five repeat sign-ins. A second subject did not match. | Unsigned fixtures, no actual provider verification. The supplied Facebook subject was known in advance. No proof of a real cross-service match. |
| auth-js 2.118.0 | Unregistered `custom:firebase` produced 400 without a session | This check alone says nothing about a configured provider. Registration above is the blocker. |
| Local password control | SDK client recreation with retained storage, refresh, five sign-in/logout cycles, user WS mint and verification succeeded. Final counts were one Auth user and zero sessions and refresh tokens. | No real APK restart, poker profile creation or live WS in the local lab. |
| Stage password control | Existing #1663 Preview, sign-in, client recreation, refresh and `getUser()` preserved the same UUID. WS mint 200 and WS Preview `authOk` agreed on it. Closed socket and signed out the test session. | Existing Stage fixture, no Facebook login, table, JOIN, CH operation or restart. |

## Why the integration stops here

[Firebase Android](https://firebase.google.com/docs/auth/android/facebook-login) can
accept a Facebook access token and creates a Firebase account on first login.
[Supabase third-party authentication](https://supabase.com/docs/guides/auth/third-party/firebase-auth)
allows data APIs to trust Firebase-issued tokens. The existing app instead uses
a Supabase Auth session, including sign-out and refresh, and its own WS mint.

The [custom OIDC route](https://supabase.com/docs/guides/auth/custom-oauth-providers)
requires discovery. Firebase's [demo issuer metadata](https://securetoken.google.com/demo-arcade-fb-spike/.well-known/openid-configuration)
lacks both `authorization_endpoint` and `token_endpoint`. The unmodified
[registration handler](https://github.com/supabase/auth/blob/v2.200.0/internal/api/custom_oauth_admin.go)
rejected it before a signed token could be submitted. No client-side account selection,
email-only linking, administrative sign-in or stored old session can count as a fix.

Re-evaluate if the upstream grants or supported issuers change. A separate identity
broker would add a trust boundary requiring design review, explicit enrollment and
lifecycle controls. This experiment neither enables one nor decides that it is needed.
A real Firebase trial would also require an isolated project, [privacy review](https://firebase.google.com/support/privacy)
and account deletion planning. The diagnostics project stays separate.
