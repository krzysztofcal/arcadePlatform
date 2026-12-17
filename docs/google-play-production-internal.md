# Google Play Production Internal and Alpha

The workflow uploads an already signed Production Billing AAB for `pl.kcswh.arcadepoker` to Internal testing by default or explicitly to closed testing (Alpha). The GitHub App dispatches from `main`; the OWNER approves the exact artifact and version transition in `google-play-production-internal`. The package is fixed and only these two testing tracks are allowed. Public release, catalog, listing and sales actions have separate procedures.

## One workflow: Android Release (#1560)

The usual path is a single dispatch of `.github/workflows/android-release-aab.yml` with `track` = `internal` or `alpha` and `previousVersionCode` (the sole live code on that track; `0` only for a first Alpha). The run builds, signs, and builds the exact request from its own signed artifact in `play-preflight`. The preflight summary shows that request. `play-publish` then waits for the OWNER approval of `google-play-production-internal` and runs the same `prepare`/`operate` checks as below. `track: none` stops after signing.

Signing no longer needs its own approval. `android-signing` must stay main-only without admin bypass; a required reviewer is optional, and the OWNER may remove it. The workflow below remains for uploading a bundle that an earlier run signed.

## One-time OWNER setup

1. Use the existing OWNER-only VPS root SSH and gcloud route from Termux. In `arcade-hub-stage-1100`, create `play-console-prod-internal` with no project IAM roles. In Play Console, grant only **View app information (read-only)** and **Release apps to testing tracks** for Arcade Poker (`pl.kcswh.arcadepoker`). Leave account-wide grants empty.
2. In GitHub, create `google-play-production-internal` with sole required reviewer `krzysztofcal`, self-review allowed, admin bypass disabled and exactly one custom deployment branch policy for `main`. The job checks this configuration before requesting approval and before writing.
3. Create one key for the pinned service account via the same OWNER-only route. Upload it to the environment secret `PLAY_PRODUCTION_INTERNAL_JSON` using the OWNER's Termux `gh` session, passing key JSON via stdin. Remove the temporary key file when the secret write succeeds. Stage, Billing Publisher and the Data Safety writer keep their existing separate credentials.

Create the account from Termux over the existing OWNER-only SSH route:

```bash
ssh -o StrictHostKeyChecking=yes -o ForwardAgent=no -o ClearAllForwardings=yes root@91.98.174.191 '/usr/bin/env -i HOME=/root PATH=/usr/bin:/bin CLOUDSDK_CONFIG=/root/.config/gcloud /root/google-cloud-sdk/bin/gcloud --project=arcade-hub-stage-1100 iam service-accounts create play-console-prod-internal --display-name="Arcade Poker Internal release"'
```

From Termux after the account, Play grant and environment exist, this streams the new key directly into the environment secret. If secret storage fails, inspect the service account's key inventory and dispose of the unused key before retrying.

```bash
( set -o pipefail; ssh -o StrictHostKeyChecking=yes -o ForwardAgent=no -o ClearAllForwardings=yes root@91.98.174.191 'set -eu; umask 077; k=$(mktemp); trap '\''unlink "$k"'\'' EXIT; /usr/bin/env -i HOME=/root PATH=/usr/bin:/bin CLOUDSDK_CONFIG=/root/.config/gcloud /root/google-cloud-sdk/bin/gcloud --project=arcade-hub-stage-1100 iam service-accounts keys create "$k" --iam-account=play-console-prod-internal@arcade-hub-stage-1100.iam.gserviceaccount.com 1>&2; cat "$k"' | gh secret set PLAY_PRODUCTION_INTERNAL_JSON -R krzysztofcal/arcadePlatform --env google-play-production-internal )
```

## First Internal release

Dispatch once via the approved App launcher after separate authorization. The approved JSON for the signed VC5 artifact expires with that artifact on December 18, 2026 at 12:22 UTC.

```json
{"runId":48779926004,"artifactId":16520469953,"artifactDigest":"b3dd31e6af3bca29c676356cd520d829c090501be7dafbf83351f11e9ef2dbfd","aabSha256":"51ac7a518151154f7539a2e5dd04b332a13a284ab9a814c34f74ab5ca28369f1","sourceSha":"bc5cd4d09a53e839585cd433d1258955bc961a4d","previousVersionCode":4,"versionName":"1.0.4","versionCode":5}
```

The OWNER reviews the summary and approves the environment. Avoid simultaneous Play Console release edits. Before loading the writer key, the job verifies approved signing provenance, the archive and bundle digests, the pinned upload certificate and the signed bundle's actual Production Billing configuration. It checks the expected published Internal baseline and rechecks the full live snapshot before commit. Success requires an exact published readback. After an ambiguous result, inspect Internal using the existing read-only Play MCP or Play Console before requesting another attempt. Workflow reruns cannot publish.

## Closed testing (Alpha)

Use the same App dispatch on main, workflow file, protected environment and testing-track writer.
Each Alpha release requires its own OWNER approval. No new key or public-release permission is needed.
Check Play Console for unrelated pending edits before approval. Avoid simultaneous Console edits.

1. Set workflow input `track` to `alpha`. Include `"track":"alpha"` in the exact signed artifact request as well.
   Use numeric `previousVersionCode: 0` only for an empty Alpha, otherwise use the sole published Alpha code.
   This is independent of the Internal version. Supply a fresh signed bundle with an unused version code.
   Promotion of an already uploaded bundle is outside this workflow.
2. Check the ALPHA heading, previous code, version, source, artifact and hashes in the preflight summary
   before approving `google-play-production-internal`. Internal requests keep the original JSON without a track field.
3. The workflow verifies the signed Production Billing bundle, checks Alpha and uploads once.
   For a first release it requires exactly one empty Alpha in the [edit track list](https://developers.google.com/android-publisher/api-ref/rest/v3/edits.tracks/list)
   before and after upload, then compares the validated staged track before commit. Play invalidates
   [concurrent edits](https://developers.google.com/android-publisher/edits). Replacements retain the
   published release snapshot check. Both require a separate release history read after commit. It does not change countries, testers or billing.
4. Read the [release lifecycle](https://developers.google.com/android-publisher/api-ref/rest/v3/applications.tracks.releases)
   in the summary. Only `PUBLISHED` confirms publication. `IN_REVIEW` needs Google review and
   `APPROVED_NOT_PUBLISHED` needs manual publication. Confirm tester access before recruiting.
   For an ambiguous result, failed commit or unconfirmed readback, inspect Alpha and Publishing overview
   before taking further action. Never automatically repeat a commit or upload.
   Right after the commit Play may still return the previous track, so the job re-reads Alpha up to
   six times, 5 s apart, before reporting `mutation_readback_mismatch`. Only reads repeat.

## Excluded markets

On 14 Dec 2026 Google Play classified Arcade Poker (`pl.kcswh.arcadepoker`) as an app that simulates gambling and removed it from
**Algeria, Iran, South Korea, Libya, Qatar, Syria and Yemen**. The app stays approved everywhere else.

- Keep these seven countries excluded in country/region targeting on every track (Internal, Alpha, Beta, Production), then send the
  change for review from Publishing overview. The release workflow above does not change countries; the OWNER does it in Play Console.
- Do not appeal unless the OWNER has a rating from the Korean GRAC.
- Testers in these countries cannot install the app; Play shows "not found". Tell them so instead of debugging their account.
- Agents must remind the OWNER of this list whenever they prepare a Play change that touches distribution (see `AGENTS.md`).

