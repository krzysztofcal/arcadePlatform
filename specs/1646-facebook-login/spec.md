# Facebook sign-in for Arcade Hub and Arcade Poker (#1646)

## Decision and scope

The owner chose the native Facebook app for Android and Auth0 for both clients.
In #1669 two native logins, one private Firefox login and a later Android refresh
used a single Stage UUID. The owner reports no existing Facebook players and
excluded account analysis, linking and migration. A legacy Facebook identity
can create a separate profile on first use of Auth0. Never infer ownership from
email, name, picture or a client-supplied player ID. Never transfer CH or XP.

## User stories and acceptance

- US1. A signed-out visitor opens Account and selects Facebook on WWW. Supabase
  redirects to the Facebook connection at Auth0 and back to the same site's
  account page. The only requested OIDC scope is openid. An existing session
  (including a legacy photo confirmation) cannot start a second sign-in.
- US2. On Android a new player taps Facebook, confirms in the Facebook app if
  needed and returns signed in. No setup dialog, browser, Chrome prompt or prior
  Arcade login. Absence of the Facebook app gives actionable PL/EN text. A
  cancellation or failure permits retry. No provider data in diagnostics.
- US3. Both orders of login for the same Auth0 Facebook subject yield one
  Supabase UUID. Different subjects remain separate. Sign-out invalidates pending
  results. Refresh and restart preserve ownership. Google, GitHub (WWW only),
  email links and recovery retain their existing paths.
- US4. Android builds use a pinned Meta SDK with platform-specific configuration
  and no automatic events, advertising ID collection or SDK startup. A missing
  configuration hides the method. Malformed or partial input stops packaging.
  Reserve one Free tenant exclusively for Production. Preview and Stage
  must omit the method and Stage APKs must omit the SDK even after the
  tenant changes role. Production activation requires separate configuration.
  Neither client uses the old Facebook provider as a fallback.
- US5. Reassign the former test domain only after retiring Stage trust,
  sessions at Auth0, test clients and the test connection. Require explicit
  operator confirmation bound to this domain. Use fresh Production clients,
  the live Meta app and only Production Supabase. Test flows locally with
  synthetic responses. Stage users retain access to photo withdrawal.

## Boundaries

Supabase remains the session and user authority. The sign-in transport needs no server API, WS, database
migration, runtime feature switch, automatic photo import, account conversion,
live configuration or publication. Keep the existing photo withdrawal path.
Before release, review the privacy notice and Play Data safety for Meta SDK and
Auth0. Require owner approval of that work and each release separately.

## Separate avatar choice

The owner added the optional Facebook photo on both clients to #1672. See
[Facebook photo](../1646-facebook-photo/spec.md) for the additive photo API
and its existing switch. Sign-in remains independent of this choice. No tenant
credentials, photo URLs or Graph tokens pass through the native bridge.

## Account deletion and privacy follow-up

The existing WS deletion worker must remove the exact linked Auth0 profile after
local cleanup and before the Supabase identity disappears. Verify the lease,
UUID, single provider binding and issuer. Retry uncertain outcomes without repeating
settlement. Never target Auth0 from Stage or infer a link from an email or photo.
Keep withdrawal of an imported photo independent. Test locally with synthetic
providers, including an early 404, a lost response and restart. No database
migration or live deletion is part of this PR. Review the [a16 notice](../../legal/privacy.en.html)
and [offline Data safety changes](../../docs/google-play-production-policy.md#facebook-i-auth0)
before activation. Each deployment and store submission needs separate approval.

### VPS delivery of the deletion credential

Only an approved first-attempt VPS Admin request on current main may promote
the OWNER's local input. Bind the input to its run ID. Keep the M2M pair off
GitHub and out of environment variables, arguments and logs. Preserve the WS
manifest and Stage isolation. Configuration alone must never reload or restart
WS, activate Facebook, or contact Auth0. The worker must stop before any Auth0
request when the credential is missing, malformed or ambiguous.
