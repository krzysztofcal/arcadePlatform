# Quickstart validation: #1427

See [contracts/consent-ui.md](contracts/consent-ui.md) and [data-model.md](data-model.md) for the expected behaviour.

## Prerequisites
- The Stage debug APK artifact from the PR's `android-poc` run, installed locally (OWNER) or on the emulator.
- A Deploy Preview (= Stage) for the website.
- Stage test accounts from `~/.config/arcade-smoke/stage-accounts.env`. Never print them.

## Automated
1. `node --test tests/profile-google-photo.behavior.test.mjs tests/mobile-poker-security.test.mjs tests/android-diagnostics-qa.test.mjs`. Expected: all pass.
2. `node mobile/poker/package-web.mjs` (Stage) and `node mobile/poker/verify-android-diagnostics.mjs`. Expected: pass.
3. `Android Diagnostics QA` with `scenarios=core,withdrawal` first, then `all`. Expected: every scenario passes (SC-006).

## Manual (screenshots by the coordinator; final acceptance by OWNER on the local Stage APK)

| # | Steps | Expected |
|---|---|---|
| 1 | Fresh install, open the app as a guest | One screen: crash and photo rows, both off (US1-1) |
| 2 | Press Back, cold start; then open the Privacy link and return | The screen returns each time; nothing stored (US1-4, US1-5) |
| 3 | Accept all (scroll not needed) | Both on; the screen is gone; Account shows crash On and photo "On after Google sign-in" (US1-3, US2-4) |
| 4 | Sign in with Google (Stage: browser OAuth) | The photo becomes the avatar with no extra step; the row shows On (US3-1, SC-002) |
| 5 | Account: "Stop using" the photo, then withdraw crash reports | Each takes ≤ 2 taps; the rows show Off or Deletion pending (US2-3, SC-004) |
| 6 | Reinstall, Reject all, sign in with Google | No photo imported (US3-2) |
| 7 | Sign out, Accept all as a guest, sign in with account A, sign out, sign in with account B | Only A gets the photo (US3-6) |
| 8 | Existing installation (crash decided earlier, no completion flag) | The screen is shown once, with the crash switch showing the stored choice (US1-7) |
| 9 | Deploy Preview, Account, EN and PL, signed in and signed out | Photo and analytics rows; "Manage analytics" opens Klaro (US4) |

The Production-only native ID-token path is covered by the server tests and checked end-to-end on the Production internal track after OWNER GO (research R14).
