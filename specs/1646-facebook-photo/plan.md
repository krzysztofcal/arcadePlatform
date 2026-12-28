# Implementation Plan: Facebook photo (#1646)

## Server
- `netlify/functions/_shared/profile-google-photo.mjs`: keep the file and exports. Make the import provider-aware:
  subject lookup by provider, `verifyFacebookProof`, Facebook URL allowlist, bounded manual redirects for Facebook
  only (Google keeps `redirect: "error"`). Error codes `facebook_identity_required`, `facebook_proof_invalid`,
  `facebook_unavailable`, `facebook_photo_unavailable`. Direct Facebook uses Graph `v25.0`.
- `FACEBOOK_PHOTO_NOTICE_VERSION = "2026-12-22-f1"`; `photoProvider` derives from the stored notice version.
- `netlify/functions/profile-google-photo.mjs`: read the switch only after authentication, for status and for a Facebook import.
- `netlify/functions/poker-table-photo.mjs`: `notice_version = any(...)` with g4 and f1.
- Switch `facebook_photo`: `feature-switches.mjs`, `feature-switch.yml`, every other allowlist copy, new forward
  migration extending the name check and inserting `false` with history, production manifest entry, runbook row.

## Client (ES5, no modules)
- `js/profile-google-photo.js`: token classification, provider-aware request, panel texts by provider, one-time offer dialog.
- Account panel and privacy row name the right provider. If both identities are linked and there is no copy, the
  panel offers the provider of the current token, otherwise Google.
- The offer follows the existing accessible dialog pattern (`accountDeletionDialog`): focus trap, Escape, focus return.
  The decision "no thanks" is remembered per account in localStorage.
- PL/EN texts in `js/i18n.js`. Update the SRI hash of the script in `account.html`.

## Tests (fundamental)
Facebook proof match, mismatch, silhouette, redirect to a foreign host; switch off and ceiling; token classification both ways; table photo
accepts f1; Google unchanged; offer shown once, declined, not in the APK, not over a dialog.

## Rollout
Stage migration (OWNER approval) → Deploy Preview with the Google photo flag on → OWNER test → Privacy a15 → Production
migration → WWW release → Meta testing notes → switch on.

## Auth0 extension and Constitution Check (#1672)

- Extend netlify/functions/_shared/profile-google-photo.mjs. googlePhotoStatus
  and both importChecks use the same validated identity rule. Read only the
  bound user's rows through auth.identities, scoped by provider. Expose a
  boolean to the client. Keep the existing rate limiter, switch, ownership,
  deletion, moderation and consent checks. No new DB or WS work.
- Support Auth0 imports only on a Production build with the Production
  project and approved EU issuer. See the [retirement procedure](../../docs/facebook-auth0.md).
  Stage retains withdrawal, with no new Auth0 imports. Never use an Auth0
  token as Facebook proof.
- Use [Supabase identity fields](https://supabase.com/docs/guides/auth/identities),
  [Auth0 subjects](https://auth0.com/docs/manage-users/user-accounts/identify-users)
  and [Meta User Picture](https://developers.facebook.com/docs/graph-api/reference/user/picture).
  Fetch v27.0 picture metadata only after consent. Use the existing bounded
  download and WebP normalization. Require an explicit non-silhouette result.
  Meta documents silhouettes in [Development](https://developers.facebook.com/docs/resp-plat-initiatives/app-review/introduction).
  The Stage spike on 2026-12-23 returned a real 720 px JPEG for one test
  identity without a token. Other accounts may get no usable image.
- Extend js/profile-google-photo.js in the existing IIFE, with explicit
  consent in the shared dialog or panel. Update account.html integrity.
  Extend the photo behaviour and installed app contract tests for consent,
  binding, provider isolation and withdrawal. No new UI test suite. Verify
  absence on Preview and Stage. Exercise the positive flow with local
  fixtures and repeat on the authorized Production clients after activation.
- Respect the existing separate release and privacy gates. To stop new
  imports use the existing facebook_photo switch. Withdrawal remains available.

## Manual re-import after a previous choice

- Reuse the Facebook offer dialog, notice f1, progress indicator and single
  submission guard. The profile button opens it on demand, independently of
  the saved answer. Check eligibility on open and on confirmation. Keep
  account binding, the Google panel and the privacy toggles intact.
- Use the [modal focus pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/).
  Keep a single affirmative action inside the dialog. Verify cancellation,
  re-entry and duplicate submissions with fixtures on WWW and mobile.
- Bind each dialog to its provider, notice and consent revision. Keep Google
  g2 and g4 scope distinct, preserve the revision check for consent upgrades,
  and use the existing reconnect flow when proof expires. Preserve the
  optional pre-login choices and the existing Facebook-only automatic offer.

## Account choice on sign-in (2026-12-27)

- Use a page-local hint from the completed social return or Android exchange.
  [Supabase auth events](https://supabase.com/docs/reference/javascript/auth-onauthstatechange)
  can repeat. The hint carries no credentials and authorizes nothing.
  The existing status, session, notice, provider proof and server checks apply.
- Add optional `signInOffer.google` and `signInOffer.facebook` to authenticated
  GET, `dismiss-offer` for the verified owner and `signInOffer: true` on
  first-offer imports. Older clients omit these. The database switch is
  subordinate to the import ceiling and the Facebook switch. No change to
  login, manual import, account deletion, withdrawal, WS, purchases or chips.
- Store only account ID and provider in a private RLS table until account
  deletion by FK cascade. A unique key and [ON CONFLICT](https://www.postgresql.org/docs/current/sql-insert.html)
  settle simultaneous attempts. Record the first attempt under the account
  lock before network work. Only a successful import stores photo consent.
  Explicit manual retry remains available even after a failed download.
- Egress estimate for Supabase Postgres. Add three scalar flags to one existing
  status row, two indexed probes and no extra GET. At 1,000 reads per day
  budget 150 KB/day for extra column metadata and values. At 100 first answers
  budget another 200 KB/day at 2 KB per small transaction. The common switch
  cache adds one row per refresh. These are assumptions, not billing measurements.
  No polling, history scans, new image downloads on refusal or recurring imports.
- Privacy a17 in English and Polish describes suppression separately from consent.
  The proposed legitimate interest is respecting the response on other devices.
  Only a minimal marker is needed, with no new recipients or use for profiling.
  Review the balance and wording with the owner before release. See
  [GDPR Articles 5–7 and 21](https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng),
  [EDPB consent guidelines](https://www.edpb.europa.eu/our-work-tools/our-documents/guidelines/guidelines-052020-consent-under-regulation-2016679_en)
  and [Google user data policy](https://developers.google.com/terms/api-services-user-data-policy)
  consulted 2026-12-27. No new scopes, SDKs or providers. Terms unchanged.
- Constitution check. Extend only the existing deterministic contract and
  behavior suites. Inspect the reused dialog in a narrow browser manually.
  No live data or real provider calls in local tests. Stage SQL requires
  exact-source approval before merge. The main-only workflow can enable the
  new switch after its allowlist reaches main. Verify Stage first. Publishing
  and Production migration and activation each need separate approval.
