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

## Account choice on sign-in

- [x] T014 Extend the switch allowlist, private answer lifecycle, migration
  manifest, authenticated photo endpoint and runbook.
- [x] T015 Bind the shared prompt to the successful social login. Preserve
  existing grants, refusals, revision guards, manual retry and withdrawal.
- [x] T016 Bundle Privacy a17 in both languages and preserve earlier snapshots.
- [x] T017 Verify the switch, provider isolation, first-answer behavior,
  deletion cascade, older API shape, packaging and local narrow-screen flow.
- [x] T019 Apply the authorized [Stage migration](https://github.com/krzysztofcal/arcadePlatform/actions/runs/52164073388),
  [check the migration history](https://github.com/krzysztofcal/arcadePlatform/actions/runs/52164509441)
  and [enable the switch on Stage](https://github.com/krzysztofcal/arcadePlatform/actions/runs/52168305092)
  after #1689. Preview and APK Stage matched at `187a904f`.

Record the following acceptance checks on [PR #1688](https://github.com/krzysztofcal/arcadePlatform/pull/1688)
so recording the result does not change the reviewed commit.

- T018 Record independent review, CI and the matching Preview and APK for
  the final PR head. Confirm the login and photo code matches the device test.
- T019 device check (SC-005). Use a Google account with its original Arcade
  avatar, no prior photo choice and no pending consent. In a private browser,
  close the guest privacy dialog with ×. Choosing either accept or reject
  there already answers the photo question. Sign in, complete any Terms
  dialog and choose **Keep my avatar** in the photo dialog. Sign in to the
  Stage APK with the same Google account. Verify the same player handle and
  avatar, no repeated prompt and no save warning. A restored session alone
  does not test sign-in. Never reset a player's answer to repeat this check.
