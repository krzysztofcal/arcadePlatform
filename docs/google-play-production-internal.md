# Google Play Production Internal

The workflow uploads an already signed Production Billing AAB for `pl.kcswh.arcadepoker` to Internal testing. The GitHub App dispatches from `main`; the OWNER approves the exact artifact and version transition in `google-play-production-internal`. Package and track are fixed. Public release, catalog, listing and sales actions have separate procedures.

## One-time OWNER setup

1. Use the existing OWNER-only VPS root SSH and gcloud route from Termux. In `arcade-hub-stage-1100`, create `play-console-production-internal` with no project IAM roles. In Play Console, grant only **View app information (read-only)** and **Release apps to testing tracks** for Arcade Poker (`pl.kcswh.arcadepoker`). Leave account-wide grants empty.
2. In GitHub, create `google-play-production-internal` with sole required reviewer `krzysztofcal`, self-review allowed, admin bypass disabled and exactly one custom deployment branch policy for `main`. The job checks this configuration before requesting approval and before writing.
3. Create one key for the pinned service account via the same OWNER-only route. Upload it to the environment secret `PLAY_PRODUCTION_INTERNAL_JSON` using the OWNER's Termux `gh` session, passing key JSON via stdin. Remove the temporary key file when the secret write succeeds. Stage, Billing Publisher and the Data Safety writer keep their existing separate credentials.

Create the account from Termux over the existing OWNER-only SSH route:

```bash
ssh -o StrictHostKeyChecking=yes -o ForwardAgent=no -o ClearAllForwardings=yes root@91.98.174.191 '/usr/bin/env -i HOME=/root PATH=/usr/bin:/bin CLOUDSDK_CONFIG=/root/.config/gcloud /root/google-cloud-sdk/bin/gcloud --project=arcade-hub-stage-1100 iam service-accounts create play-console-production-internal --display-name="Arcade Poker Internal release"'
```

From Termux after the account, Play grant and environment exist, this streams the new key directly into the environment secret. If secret storage fails, inspect the service account's key inventory and dispose of the unused key before retrying.

```bash
( set -o pipefail; ssh -o StrictHostKeyChecking=yes -o ForwardAgent=no -o ClearAllForwardings=yes root@91.98.174.191 'set -eu; umask 077; k=$(mktemp); trap '\''unlink "$k"'\'' EXIT; /usr/bin/env -i HOME=/root PATH=/usr/bin:/bin CLOUDSDK_CONFIG=/root/.config/gcloud /root/google-cloud-sdk/bin/gcloud --project=arcade-hub-stage-1100 iam service-accounts keys create "$k" --iam-account=play-console-production-internal@arcade-hub-stage-1100.iam.gserviceaccount.com 1>&2; cat "$k"' | gh secret set PLAY_PRODUCTION_INTERNAL_JSON -R krzysztofcal/arcadePlatform --env google-play-production-internal )
```

## First release

Dispatch once via the approved App launcher after separate authorization. The approved JSON for the signed VC5 artifact expires with that artifact on December 18, 2026 at 12:22 UTC.

```json
{"runId":48779926004,"artifactId":16520469953,"artifactDigest":"b3dd31e6af3bca29c676356cd520d829c090501be7dafbf83351f11e9ef2dbfd","aabSha256":"51ac7a518151154f7539a2e5dd04b332a13a284ab9a814c34f74ab5ca28369f1","sourceSha":"bc5cd4d09a53e839585cd433d1258955bc961a4d","previousVersionCode":4,"versionName":"1.0.4","versionCode":5}
```

The OWNER reviews the summary and approves the environment. Avoid simultaneous Play Console release edits. Before loading the writer key, the job verifies approved signing provenance, the archive and bundle digests, the pinned upload certificate and the signed bundle's actual Production Billing configuration. It checks the expected published Internal baseline and rechecks the full live snapshot before commit. Success requires an exact published readback. After an ambiguous result, inspect Internal using the existing read-only Play MCP or Play Console before requesting another attempt. Workflow reruns cannot publish.
