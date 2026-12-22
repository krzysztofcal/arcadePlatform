# Implementation Plan: Facebook photo (#1646)

## Server
- `netlify/functions/_shared/profile-google-photo.mjs`: keep the file and exports. Make the import provider-aware:
  subject lookup by provider, `verifyFacebookProof`, Facebook URL allowlist, bounded manual redirects for Facebook
  only (Google keeps `redirect: "error"`). Error codes `facebook_identity_required`, `facebook_proof_invalid`,
  `facebook_unavailable`, `facebook_photo_unavailable`. Graph version is one constant, `v25.0`.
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
