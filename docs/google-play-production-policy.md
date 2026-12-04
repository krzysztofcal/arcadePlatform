# Google Play Production policy writes

Agents use the `arcade-code-agent[bot]` identity to dispatch **Google Play Production Policy Write** from `main`. Every run requires the repository OWNER's approval in the protected environment. The run summary shows the exact file, its SHA-256 and the selected answers before approval. The target is `pl.kcswh.arcadepoker` (Production).

The only operation is **Data safety**. It submits one committed CSV, in Play Console export format, through [`applications.dataSafety`](https://developers.google.com/android-publisher/api-ref/rest/v3/applications/dataSafety). Google provides no read method, so verify the result in Play Console (App content → Data safety → export). The privacy policy URL and other App content declarations have no API and stay manual in Play Console. The read-only Production MCP (#1420) is unchanged.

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

## Dispatch

1. Commit the CSV under `docs/play-store-listing/data-safety-YYYY-MM-DD[-suffix].csv` on `main`. Start from the latest Play Console export and change only the reviewed rows.
2. Dispatch from `main` through the approved App launcher, with the request
   `{"operation":"data-safety","csvPath":"<path>","csvSha256":"<sha256 of the file>"}`.
3. The OWNER reviews the summary (file, hash, selected answers) and approves `google-play-production-policy`.
4. After `PRODUCTION_DATA_SAFETY_SUBMITTED`, the OWNER exports the Data safety CSV from Play Console and compares it. Google may review the change before it shows on the store listing.

GitHub reruns cannot write. If the result is ambiguous, check Play Console before preparing a new request.
