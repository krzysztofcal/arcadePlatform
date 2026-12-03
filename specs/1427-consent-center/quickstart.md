# Quickstart validation: #1427

Validation guide only. See [contracts/consent-ui.md](contracts/consent-ui.md) and [data-model.md](data-model.md) for the expected behaviour.

## Prerequisites
- The Stage debug APK artifact from the PR's `android-poc` run, installed locally (OWNER) or on the emulator.
- A Deploy Preview of the PR for the website (= Stage).
- Stage test accounts: `~/.config/arcade-smoke/stage-accounts.env`. Never print them.

## Automated
1. The touched unit tests: `node --test tests/mobile-poker-security.test.mjs tests/android-diagnostics-qa.test.mjs tests/profile-google-photo.behavior.test.mjs`. Expected: all pass.
2. Packaging: `node mobile/poker/package-web.mjs` (Stage) and `node mobile/poker/verify-android-diagnostics.mjs`. Expected: pass, with no new script tags.
3. The `Android Diagnostics QA` workflow: `scenarios=core,withdrawal` first, then `all` before ready. Expected: PASS for every scenario (SC-005).

## Manual (screenshots by the coordinator, final acceptance by OWNER on the local APK)

| # | Steps | Expected |
|---|---|---|
| 1 | Fresh install, open the app as a guest | One screen with only the crash row, switch off (US1-1) |
| 2 | Press Back, then cold start | The screen returns; nothing stored (US1-4) |
| 3 | Open the Privacy link, then return | The screen is shown again (US1-5) |
| 4 | Reject all, then cold start, then Account | No screen; the crash row reads Off (US1-2, US2-1) |
| 5 | Reinstall, sign in with Google (no photo decision), open the lobby | Screen with crash and photo rows, both off (US3-1) |
| 6 | Accept all | Crash on; Account opens with the focus at "Confirm with Google" or the notice checkbox; the photo stays Off until the import succeeds (US1-3, US3-2) |
| 7 | Account, then withdraw crash reports in the section | Existing confirmation, restart; the row reads Off (US2-3) |
| 8 | Website Deploy Preview, Account, EN and PL | Photo and analytics rows; "Manage analytics" opens Klaro (US4) |
| 9 | Website, signed out | The photo row reads "Sign in with Google" (US2-4) |
