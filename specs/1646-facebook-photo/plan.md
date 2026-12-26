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
