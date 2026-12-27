# Tasks: Facebook photo (#1646)

- [x] T001 Server import, proof, download, status, table photo + tests.
- [x] T002 Switch `facebook_photo`: migration, allowlists, manifest, runbook.
- [x] T003 Client: classification, panel, offer dialog, i18n, SRI + tests.
- [x] T004 Coordinator check and independent review.
- [x] T005 Stage migration, Preview, OWNER test (2026-12-22: import, sharp photo, withdrawal, copy deleted).
- [x] T006 Privacy a15 for the original feature (#1662).
- [x] T007 Original WWW release and switch on 2026-12-22, recorded in [#1646](https://github.com/krzysztofcal/arcadePlatform/issues/1646#issuecomment-7970063602).

## Auth0 extension

- [x] T008 Extend tests/profile-google-photo.behavior.test.mjs and tests/app-api-contract.test.mjs for the additive contract and consent boundaries.
- [x] T009 Validate the Auth0 identity and request a picture in netlify/functions/_shared/profile-google-photo.mjs.
- [x] T010 Offer the authenticated choice in js/profile-google-photo.js on WWW and APK, update account.html SRI.
- [x] T011 Run the focused regression and packaging suites.

Independent review, Preview, APK and device acceptance are recorded separately on #1672.

## Manual re-import

- [x] T012 Reopen the dialog from Profile and verify that one explicit
  confirmation imports once. Opening and cancelling send no import.
- [x] T013 Share the dialog with Google. Check WWW and native proofs, consent
  upgrades, separate provider decisions and cancellation without importing.
