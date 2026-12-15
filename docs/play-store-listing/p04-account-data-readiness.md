# P04 — Login, account and data readiness (#1140)

> Historical snapshot. For the current Alpha declaration and automated submission, follow the [Production policy procedure](../google-play-production-policy.md). The manual CSV import steps below are obsolete.

**Status:** working audit, 2026-12-04. It is not a Google or legal approval, and it does not authorize any Play Console or Production change.
**Scope:** `pl.kcswh.arcadepoker` (Production). The Stage app is mentioned only where it differs.
**Method:** read-only checks of LIVE WWW, Production endpoints, `main`, the Play Internal state, and OWNER device evidence from 2026-12-03/04.
**Official source:** Google Play, [app account deletion requirements](https://support.google.com/googleplay/android-developer/answer/13327111), read 2026-12-04 (the page shows no update date). Google's "User data" policy is the governing text.

## Summary

| # | Requirement | Status | Evidence / gap |
|---|---|---|---|
| 1 | Login works inside the packaged app | **PASS** | Production uses native Google sign-in (Credential Manager → `signInWithIdToken`) and email/password. Stage uses browser OAuth. OWNER device PASS on Play Internal Production `1.0.3` (vc 4): sign-in, persistence and automatic Google photo import (#1300, #1307, #1427). |
| 2 | Reviewer access to login-gated features | **PASS** | Play Console → App content → App access is configured with a dedicated reviewer account ("Arcade Poker reviewer account", email/password). The OWNER confirmed it 2026-12-04 and keeps the credentials current; they are not recorded here. Online play, profile and CH need an account; Poker Offline does not. |
| 3 | In-app account deletion path | **PASS** | The in-app path is Account → Danger zone → Delete account (#1117 backend, #1135 UI). It is enabled on Production: `POST /.netlify/functions/account-delete` without auth returns 401, while the disabled state would return 503. OWNER device screenshot of `1.0.3` while signed in, 2026-12-04. |
| 4 | Web deletion resource (usable after uninstall) | **PASS** | `https://play.kcswh.pl/account.html#account-deletion` loads for a guest in PL and EN. It names "Arcade Poker", gives the steps (sign in → Delete account → confirm) and a no-login alternative (`contact@kcswh.pl`). This meets Google's criteria: functional, app name, prominent pathway, request possible without the app. *Optional:* add a link to Privacy `#account-deletion` for the list of what is kept. |
| 5 | Retention disclosure for partial deletion | **PASS** | Privacy a8 (LIVE), section `#account-deletion` (anchor link): the process removes the profile and sign-in identity after game participation and the virtual balance are handled. Logs, backups and integrity records are not promised to be deleted immediately. Settled-history retention (12-month cap, #1157) is described in the retention section. Google allows retention for security, fraud or regulatory reasons if it is disclosed in the privacy policy. *Nit:* the sentence "Request account deletion in Account **when the feature is available**" is outdated now that the feature is live. Change it only with the next legal version; on its own it does not require a new version. |
| 6 | Privacy policy URL | **FIX — OWNER** | Play Console → App content → Privacy policy currently points to the **pinned old version** `https://play.kcswh.pl/legal/privacy.2026-11-12-a3.en.html` (a3, from before crash reports, the consent center and Google photo). Change it to the alias `https://play.kcswh.pl/legal/privacy.en.html`, which always serves the current text (now a8). Terms are `2026-11-26-a3`. The policy is also packaged in the APK. |
| 7 | Data safety form | **FIX — OWNER import** | Console export from 2026-12-04 (last edited 2026-12-02): collected, none shared, encrypted in transit. Account creation: user ID/password and OAuth. Data deletion: account deletion URL `https://play.kcswh.pl/account.html#account-deletion` present; deleting individual data without deleting the account is "No" (correct). Declared types: Name, Email, User IDs, Crash logs, Diagnostics, Other app activity, Device ID. **Missing:** Photos. The Google profile photo is copied and stored after explicit consent and shown as the avatar, and has been live on Production since 2026-12-03 (#1427/#1304). The proposed CSV `docs/play-store-listing/data-safety-2026-12-04-proposed.csv` changes only 5 rows: Photos is collected, not shared, not ephemeral, optional, purpose App functionality. Showing the avatar to other signed-in players follows the user's own consent; Google treats user-initiated disclosure as not "sharing", but this is the OWNER's call. No change is needed for UGC reports or blocks: the report reason is a fixed choice and identities are already covered by User IDs and Other app activity. Billing (#1285) will add Purchase history later. |
| 8 | Consent and permission disclosures | **PASS** | Unified consent screen (#1427): crash reports and Google photo are opt-in, and "Reject all" is as prominent as "Accept all". Android permissions: `INTERNET`, `ACCESS_NETWORK_STATE` only. Billing is only in the Stage Billing build. Website analytics (Klaro) is stripped from the APK. |

## OWNER actions in Play Console (no agent can do these)

1. **App content → Privacy policy:** replace the a3 URL with `https://play.kcswh.pl/legal/privacy.en.html` and save (row 6).
2. **App content → Data safety → Import:** import `docs/play-store-listing/data-safety-2026-12-04-proposed.csv` (only the Photos rows differ from the current export), review the preview and submit (row 7).

## Not P04 (tracked elsewhere)

- Policy classification, territories and age: P01 (next).
- Store assets and closed testing (12 testers × 14 days): P05.
- Billing disclosures: added with #1285.
