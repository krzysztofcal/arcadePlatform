# Google Play Production policy writes

Agents use the `arcade-code-agent[bot]` identity to dispatch **Google Play Production Policy Write** from `main`. Every run requires the repository OWNER's approval in the protected environment. The run summary shows the exact file, its SHA-256 and the selected answers before approval. The target is `pl.kcswh.arcadepoker` (Production).

The only operation is **Data safety**. It submits one committed CSV, in Play Console export format, through [`applications.dataSafety`](https://developers.google.com/android-publisher/api-ref/rest/v3/applications/dataSafety). The [API reference](https://developers.google.com/android-publisher/api-ref/rest) exposes only POST for this declaration. A successful response confirms submission. Only the Console can confirm the saved answers. The privacy policy URL and other App content declarations have no API and stay manual in Play Console. The read-only Production MCP (#1420) is unchanged.

## One-time OWNER setup

1. In Google Cloud project `arcade-hub-stage-1100`, create the service account `play-console-production-policy` with **no project IAM roles**. Create one JSON key.
2. In Play Console → **Users and permissions**, invite `play-console-production-policy@arcade-hub-stage-1100.iam.gserviceaccount.com` with **app-level** access to Arcade Poker only:
   - **View app information (read-only)**;
   - **Manage policy declarations**, which covers App content, including Data safety.

   Leave account-wide permissions empty. Grant no release, store-presence, financial or user-management permissions.
3. In GitHub → Settings → Environments, create `google-play-production-policy` with:
   - required reviewer `krzysztofcal` only, self-review allowed (matching the shared protection check);
   - admin bypass disabled;
   - deployment branches limited to exactly one custom branch policy, `main`.

   Add the key as the environment secret `PLAY_PRODUCTION_POLICY_WRITER_JSON`, then delete the local key file.

The workflow rejects any drift from this environment configuration and any service-account identity other than the one above.

## Alpha with optional Firebase Analytics (#1511)

The form covers the package across tracks. Submit before rolling out analytics to Alpha. Stage has a separate package. Leave DZ, IR, KR, LY, QA, SY and YE excluded across tracks. Do not appeal without a Korean GRAC rating.

The stable [English](https://play.kcswh.pl/legal/privacy.en.html) and [Polish](https://play.kcswh.pl/legal/privacy.pl.html) pages serve a12 for this release. The Android package includes both. If the Console still points at a dated copy, set the stable English URL once. Do not edit historical policies.

The OWNER identified `data-safety-2026-12-11-billing-final.csv` as the last filed baseline. The generated `data-safety-2026-12-15-analytics.csv` changes twelve answers.

- Collect app interactions and approximate location for analytics after opt-in. Both are optional and retained beyond the request. [Play includes IP-derived location](https://support.google.com/googleplay/android-developer/answer/10787469?hl=en).
- Add analytics to Other actions. Play includes gameplay here. For example, the client reports running out of chips and starting a replay hand. This category remains required for core game operations. Analytics itself remains optional.
- Add analytics to purchase history collection for [automatic Play purchases](https://support.google.com/analytics/answer/9234069?hl=en). Preserve the billing disclosures.
- Device IDs and diagnostics already cover optional analytics. Keep encryption in transit. No added sharing purpose for Google acting as processor under a12. On 2026-12-15 the Analytics Admin API returned Google signals disabled and technical support as the only enabled account data sharing option. Reassess if data sharing, ad features or processing roles change.

## Facebook and Auth0 · 24 December baseline

The [submission](https://github.com/krzysztofcal/arcadePlatform/actions/runs/51688278508) used the [Auth0 CSV](play-store-listing/data-safety-2026-12-24-auth0.csv). The subsequent Console export matched all 782 answers by machine ID. This file supersedes the December 15 analytics baseline.

- Login attempts and outcomes add account management and security to app interactions. Authentication logs may retain approximate location inferred from IP, so approximate location also includes security. Optional analytics remains selected for both.
- Players can withdraw an imported photo or [request data deletion](https://play.kcswh.pl/legal/privacy.en.html#account-deletion) independently of [deleting the account](https://play.kcswh.pl/account.html#account-deletion). The CSV records this option and the instructions URL. Check the [deletion flow](facebook-auth0.md#usuwanie-konta-przed-włączeniem-dostawcy) against [Google's requirements](https://support.google.com/googleplay/android-developer/answer/13327111?hl=en).
- Players can skip Facebook. The public profile scope permits name and photo URL access. Avatar import requires a separate choice. Existing disclosures cover name, identifiers, photos and email from other sign-in methods.
- The sharing answers assume Auth0 processes data on the developer's behalf and the transfer to Meta falls within the user's expected sign-in action. Check contracts, actual [Meta SDK traffic](https://developers.facebook.com/docs/app-events/getting-started-app-events-android/) before and after login, device identifiers, opt-out behavior and recipient purposes across active builds. Disabled automatic events and advertising ID collection alone cannot establish those assumptions. Reassess the declaration if processing changes.

## Referrals · 31 December proposal

The [referral CSV](play-store-listing/data-safety-2026-12-31-referrals.csv) changes two collection purposes for **Email address** in `pl.kcswh.arcadepoker`. The form covers the package across tracks. [Google's guidance](https://support.google.com/googleplay/android-developer/answer/10787469?hl=en) calls for all applicable purposes.

- **App functionality** covers [attaching an invitation to the intended account](../js/referrals.js#L228-L245) so eligible players can earn rewards.
- **Fraud prevention, security, and compliance** covers [rejecting a different account's claim](../netlify/functions/_shared/poker-referrals.mjs#L103-L136). The server receives the email and stores a digest tied to the invitation ticket for the later check.

Keep **Account management** for registration and sign-in. Email stays optional, collected, non-ephemeral and unshared. All other answers remain unchanged. The [privacy notice](../legal/privacy.en.html#L107-L110) already describes the use. Merging this proposal does not submit it.

## Agent procedure

1. Reuse the last confirmed submission unless someone changed answers in the Console or the form changed. If uncertain, compare a fresh export with `python3 scripts/ops/play-data-safety.py --compare-base /path/to/export.csv` before dispatch. Stop on differences, including blank versus false. For the next change, update the baseline path and hash, new dated destination and reviewed answer changes in `scripts/ops/play-data-safety.py`. Preserve historical files. Run `python3 scripts/ops/play-data-safety.py --generate` once for a new target. PR CI checks the configured target byte for byte against the generator. The writer also supports other reviewed dated files.
2. After merge use a clean checkout of current main. The agent generates the request and dispatches once through the approved App launcher.

```sh
request=$(python3 scripts/ops/play-data-safety.py --request) &&
  ghx workflow run google-play-production-policy.yml --ref main -f request="$request"
```

3. The agent includes the changes printed by `python3 scripts/ops/play-data-safety.py` in the PR, including false answers. The OWNER reviews these changes, the selected answers and digest and approves `google-play-production-policy`. The agent records the run URL, file hash and `PRODUCTION_DATA_SAFETY_SUBMITTED` result. Never infer publication or Google review status from the receipt. GitHub reruns cannot write.
4. For this Alpha handoff compare the Console export as requested. The OWNER can attach the original file directly. The agent runs `python3 scripts/ops/play-data-safety.py --compare /path/to/export.csv`. This checks all machine IDs and responses including blank and false, ignoring row order and translated labels. No manual copying or re-import. For later submissions request an export if there is drift, an ambiguous result or a need for independent verification. Resolve discrepancies before another write.
