# P04 — Login, account and data readiness (#1140)

**Status:** working audit, 2026-12-04. It is not a Google or legal approval, and it does not authorize any Play Console or Production change.
**Scope:** `pl.kcswh.arcadepoker` (Production). The Stage app is mentioned only where it differs.
**Method:** read-only checks of LIVE WWW, Production endpoints, `main`, the Play Internal state, and OWNER device evidence from 2026-12-03/04.
**Official source:** Google Play, [app account deletion requirements](https://support.google.com/googleplay/android-developer/answer/13327111), read 2026-12-04 (the page shows no update date). Google's "User data" policy is the governing text.

## Summary

| # | Requirement | Status | Evidence / gap |
|---|---|---|---|
| 1 | Login works inside the packaged app | **PASS** | Production uses native Google sign-in (Credential Manager → `signInWithIdToken`) and email/password. Stage uses browser OAuth. OWNER device PASS on Play Internal Production `1.0.3` (vc 4): sign-in, persistence and automatic Google photo import (#1300, #1307, #1427). |
| 2 | Reviewer access to login-gated features | **OPEN — OWNER** | Online play, profile and CH need an account; Poker Offline does not. In Play Console → App content → **App access**, enter a dedicated Production test account (email/password) and short instructions. Use an account with no financial or personal data. |
| 3 | In-app account deletion path | **PASS** (one device spot check left) | The in-app path is Account → Delete account (#1117 backend, #1135 UI). It is enabled on Production: `POST /.netlify/functions/account-delete` without auth returns 401, while the disabled state would return 503 (`account_deletion_unavailable`). OWNER: confirm once that the button is visible in `1.0.3` while signed in. |
| 4 | Web deletion resource (usable after uninstall) | **PASS** | `https://play.kcswh.pl/account.html#account-deletion` loads for a guest in PL and EN. It names "Arcade Poker", gives the steps (sign in → Delete account → confirm) and a no-login alternative (`contact@kcswh.pl`). This meets Google's criteria: functional, app name, prominent pathway, request possible without the app. *Optional:* add a link to Privacy `#account-deletion` for the list of what is kept. |
| 5 | Retention disclosure for partial deletion | **PASS** | Privacy a8 (LIVE), section `#account-deletion` (anchor link): the process removes the profile and sign-in identity after game participation and the virtual balance are handled. Logs, backups and integrity records are not promised to be deleted immediately. Settled-history retention (12-month cap, #1157) is described in the retention section. Google allows retention for security, fraud or regulatory reasons if it is disclosed in the privacy policy. *Nit:* the sentence "Request account deletion in Account **when the feature is available**" is outdated now that the feature is live. Change it only with the next legal version; on its own it does not require a new version. |
| 6 | Privacy policy URL | **PASS** (Console entry: OWNER to confirm) | `https://play.kcswh.pl/legal/privacy.en.html` (PL alias `privacy.pl.html`) serves version `2026-12-03-a8`. Terms are `2026-11-26-a3`. The policy is also packaged in the APK. |
| 7 | Data safety form | **OPEN — needs reconciliation** | Submitted 2026-12-03 (CSV, #1306) with crash logs, diagnostics and device IDs: optional, not shared. Since then the following are **live on Production** and must be checked in the form: Google profile photo import (with consent, shown to other signed-in users and at Poker tables, #1427/#1304), UGC reports and blocks (#1310), 16 avatars (no data impact), and the **Data deletion** answers with the web URL from row 4. Billing (#1285) will add purchase history later. The repo draft (`specs/1140-ugc-safety/google-play-data-safety-draft.md`, 2026-11-16) is outdated. |
| 8 | Consent and permission disclosures | **PASS** | Unified consent screen (#1427): crash reports and Google photo are opt-in, and "Reject all" is as prominent as "Accept all". Android permissions: `INTERNET`, `ACCESS_NETWORK_STATE` only. Billing is only in the Stage Billing build. Website analytics (Klaro) is stripped from the APK. |

## OWNER actions in Play Console (no agent can do these)

1. **App access:** add the reviewer test account and instructions (row 2).
2. **Data safety → export the current CSV** and share it. The export contains no secrets. I will compare it with the live features (row 7) and prepare a corrected CSV for you to import. Nothing is submitted without your review.
3. **Data safety → Data deletion:** check that it says account deletion is available, with the URL `https://play.kcswh.pl/account.html#account-deletion`.
4. **Store settings → Privacy policy URL:** check that it is `https://play.kcswh.pl/legal/privacy.en.html`.
5. **Device:** confirm the Delete account button in `1.0.3` (row 3).

## Not P04 (tracked elsewhere)

- Policy classification, territories and age: P01 (next).
- Store assets and closed testing (12 testers × 14 days): P05.
- Billing disclosures: added with #1285.
