# Implementation plan for #1646

## Constitution Check

Extend the shared IIFE and Capacitor Android generator. The Meta login SDK is
needed for a native handoff. Reuse Android HTTPS for the documented Auth0
exchange. Remove the unused Auth Tab transport after #1668. Keep email App Links
and Stage Google browser login. No schema or WS work, no Stage SQL apply. Use
only deterministic boundary tests in existing suites. Check the absence of
Facebook on Preview and Stage, then verify positive login on approved releases. Never include a session, player details or app secrets in
test results. No Production or Play operation in this PR.

## Contracts

1. WWW. In scripts/generate-build-info.js emit AUTH_FACEBOOK_AUTH0_ENABLED for
   Production only with explicit opt-in. Match the project, issuer and
   retirement confirmation using netlify/functions/_shared/facebook-auth0.cjs. The built-in
   Facebook flag in Supabase settings describes a different login. In js/auth/supabaseClient.js use [signInWithOAuth](https://supabase.com/docs/reference/javascript/auth-signinwithoauth)
   for custom:auth0-facebook with connection facebook. Check origin, provider,
   scope and return before navigation. Never turn a photo proof into a login.
   In js/profile-google-photo.js exclude custom Auth0 identities from photo
   proofs. Existing direct Facebook sessions may still present a valid Graph
   token. Keep withdrawal available. Block simultaneous form submissions.
2. Android. In mobile/poker/configure-android.mjs select the environment's
   configuration, generate the SDK resources and plugin, and disable
   [Capacitor bridge logging](https://capacitorjs.com/docs/config). Verify the
   merged manifest in mobile/poker/verify-android-diagnostics.mjs. Pass public
   build inputs only at packaging in .github/workflows/android-release-aab.yml.
   Remove Stage inputs from .github/workflows/android-poc.yml and reject
   Facebook components in the Stage manifest. A Meta Client token is packaged
   in the app even when supplied via a GitHub secret. Never use an App Secret.
3. In mobile/poker/PokerFacebookPlugin.java start [native login only](https://github.com/meta/facebook-android-sdk/blob/sdk-version-19.1.0/facebook-common/src/main/java/com/facebook/login/LoginBehavior.kt)
   after the user acts. Request public_profile only. Disable [automatic events](https://developers.facebook.com/docs/app-events/getting-started-app-events-android/).
   FacebookAuth0.java follows the [Android guide](https://auth0.com/docs/quickstart/native/android-facebook-login).
   Exchange session info and the matching profile ID and available first/last
   names via [native social exchange](https://auth0.com/docs/api/authentication/token-exchange-for-native-social/token-exchange-native-social).
   No email or Auth0 refresh token. Check issuer, audience and subject locally.
4. In mobile/poker/runtime.js guard one attempt, current identity and sign-out.
   Pass only the Auth0 ID token to [Supabase](https://supabase.com/docs/reference/javascript/auth-signinwithidtoken)
   for signature verification and session creation. In js/account-page.js and
   js/i18n.js handle cancellation, fixed diagnostics and missing Facebook.

## Separate operator steps

- Follow the [single-tenant cutover](../../docs/facebook-auth0.md). The
  [Free plan](https://support.auth0.com/center/s/article/Second-Tenant-on-a-Free-Plan)
  supports changing the existing tenant to Production. Retire Stage first.
  Use fresh WWW and Android clients with only the live Facebook connection.
  Enable [native Facebook](https://auth0.com/docs/authenticate/identity-providers/social-identity-providers/facebook-native)
  on Android. Allow the corresponding Supabase callback on WWW and the Auth0
  callback at Meta. Register Play app signing hashes for the live package.
- Set up [custom OIDC](https://supabase.com/docs/guides/auth/custom-oauth-providers)
  with the exact tenant issuer, web client and secret, Android client in
  acceptable_client_ids, openid only, email optional, PKCE on, nonce checks on.
  Do not add email claims or linking rules. Supabase enforces availability.
  The build settings only control display. Disable the old provider at cutover
  to avoid two identities. Older installed clients then lose that sign-in option.
- Supply MOBILE_AUTH0_DOMAIN and MOBILE_AUTH0_CLIENT_ID as [repository variables](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-variables)
  and MOBILE_FACEBOOK_PRODUCTION_CLIENT_TOKEN as a repository secret. Set
  AUTH_FACEBOOK_AUTH0_ENABLED=1 for the Production web build only after approval.
  Production builds and Functions require the issuer specified in the runbook.
  For the former Stage domain, also set AUTH_FACEBOOK_AUTH0_STAGE_RETIRED to
  the exact domain on GitHub (Android) and Netlify (WWW and Functions).
  Withhold activation until privacy review and configuration checks. Validate
  Internal before Alpha under separate GO. For rollback disable custom OIDC
  and remove display inputs in the next builds. Do not silently restore legacy
  login or move player data. Already issued sessions follow Supabase policy.

### Optional photo after authentication

After a verified session the separate [photo plan](../1646-facebook-photo/plan.md)
applies. No extra sign-in scope or native plugin method is required. The server
binds the photo request to the account, provider, issuer and subject.

### Deletion follow-up

Use the [Supabase identity fields](https://github.com/supabase/auth/blob/v2.200.0/internal/models/identity.go)
and existing auth-phase lease. Require [Auth0 deletion](https://auth0.com/docs/api/management/v2/users/delete-users-by-id)
before the Supabase cascade. Verify retry and project isolation with local HTTP
adapters and PostgreSQL fixtures. Review [Google disclosures](https://support.google.com/googleplay/android-developer/answer/10787469?hl=en)
against the prior CSV. Keep real grants, SDK traffic, runtime delivery and
store answers as separate operator checks in the [runbook](../../docs/facebook-auth0.md).

### VPS delivery

Reuse the [approval gate](https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments#required-reviewers),
installer, protected file operations and deployment lock. Require hidden
[terminal input](https://docs.python.org/3/library/getpass.html) on the VPS.
A separate [systemd credential](https://www.freedesktop.org/software/systemd/man/latest/systemd.exec.html#LoadCredential=)
avoids changing the attested
Production environment. The deletion worker reads it only after project and
identity validation. The [operator procedure](../../docs/vps-admin-operations.md#production-auth0-account-deletion)
covers activation, interruption and rotation. No live change follows from merge.
