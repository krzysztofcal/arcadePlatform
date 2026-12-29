# Release records (GitHub Releases, #1159)

A GitHub Release records which WWW, WS and Android versions run together. It is a record only: creating it deploys
nothing, restarts nothing, migrates nothing and publishes nothing to Netlify or Google Play. Deployments stay with
their own owner-approved paths (WS: `WS Server Deploy` with the `ws-production` approval; WWW:
`scripts/www-production-release.mjs`; Android: Google Play's own gates).

## Record

Each record changes one component and carries the other two from the previous record:

| Component | Evidence checked by `Release Record` |
|---|---|
| `www` | `https://play.kcswh.pl/js/build-info.js` names the given Netlify deploy id, context `production`, branch `main`; the record takes its commit |
| `ws` | the given run is a successful `WS Server Deploy` dispatch on `main` with a successful `deploy` job, its `ws-release-receipt` names the same commit, run, `ws-production` and the SHA-256 of the archive uploaded to the VPS, and GitHub shows this run is still the latest deploy (`latestWsDeploy()`: the newest `deploy` job on `main` succeeded and belongs to this run, so a later deploy of the same commit also stops the record; no dispatch unfinished). Recorded as `evidence: latest-github-deploy` |
| `android` | attested by the owner only (never by the release agent) until M1 builds the signed AAB: commit, versionName, versionCode, AAB SHA-256, Play track |

1. After a component is released and verified through its own path, dispatch `Release Record` from `main` with
   `component`, its inputs and `confirmation` exactly `RECORD <component> RELEASE`. `publish` defaults to false: the
   run only shows the manifest in its summary. The owner or the release agent may run this dry run (`android`:
   owner only).
2. The owner reviews the manifest and dispatches again with `publish=true`. For WS the owner may instead ask the
   agent to request the record and approve it in GitHub as described below. The release is tagged
   `release-<UTC date>-<run number>` at the changed component's commit (which must be on `main`); an existing tag
   is never reused.

The release has one asset, `release-manifest.json` (schema 1): `tag`, `recordedAt`, `recordedBy`, `changed`,
`previous` and `components.www|ws|android`, each `null` until first recorded, otherwise its commit, evidence
references and `releasedIn` (the record where it last changed).

## Agent-requested WS record

The OWNER can delegate filling in the form and keep the final decision in GitHub. No new environment,
credentials or configuration changes are required. The request covers one completed Production WS deployment.

1. The coordinator verifies the WS receipt, current server, latest successful deployment and dry-run manifest.
   Check for an existing record or pending request first. Keep other releases and merges out of the approval window.
2. After explicit OWNER GO for that deployment, use the existing App once. Substitute its numeric WS Server Deploy
   run ID for `WS_RUN_ID`. A dry run or WWW run has a different ID.

   ```sh
   ghx workflow run release-record.yml --repo krzysztofcal/arcadePlatform --ref main \
     -f component=ws -f confirmation='RECORD ws RELEASE' -f publish=true -f ws_run_id="$WS_RUN_ID"
   ```

3. Send the exact Release Record run link, WS deployment ID and SHA to the OWNER. In **Release Record**, check
   **Approve WS record <ID>** and the summary, then select **Review deployments → ws-production → Approve and deploy**.
   The job only records the approval. Reject a mismatch. The App must never approve.
4. The workflow verifies the OWNER's review on this run, checks the main revision and collects fresh WS evidence
   after approval. The deployed SHA may be an ancestor of the workflow revision. Verify the immutable release,
   tag target, asset digest, WS run ID, WS archive digest and unchanged WWW/Android entries.

Only `arcade-code-agent[bot]` configured as `WS_RELEASE_AGENT` can request this path on attempt 1.
The existing `ws-production` policy must allow only branch `main`, require only `krzysztofcal` and prevent
self-review and admin bypass. GitHub [keeps required reviewers with deployment creation disabled](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/control-deployments#using-environments-without-deployments).
The isolated job has no checkout, actions, token permissions or secret references. Environment secrets remain
in scope for this job, so keep its single fixed step. The writer has no environment.

If GitHub omits [review history](https://docs.github.com/en/rest/actions/workflow-runs#get-the-review-history-for-a-workflow-run)
or a check fails, stop and inspect the run, current release and tag. Never rerun or retry automatically.
If publication did not occur, the direct OWNER procedure remains available. The first live request after merge
requires separate GO and verification of GitHub review history for this approval-only job.

## Provenance of a record

Enable **Immutable Releases** (Settings → General → Releases) before the first publication: GitHub then locks a
published record's asset and tag. The publish job fails if the new release is not immutable. The release is created
with `GITHUB_TOKEN`, so GitHub shows `github-actions[bot]` as its author; the owner's publication is proven by the
run. Before reusing the previous record, `Release Record` checks that it is immutable, created and uploaded by
`github-actions[bot]` with only `release-manifest.json`, and checks the original attempt of `recordedBy.runId`.
Direct records require matching dispatcher identities on `main`, a successful `publish` job and the run number
in the tag. For App requests it also checks the WS component, matching deployment ID in the approval job,
successful approval and record jobs, and actual OWNER review of that run. Direct creation by the App is rejected.
The approved WWW chain uses the parent run ID as described below.

## What a WS entry does and does not prove

`Release Record` does not read the VPS (no SSH or secret). A WS entry therefore states the **last confirmed
deployment**: the latest successful `deploy` job on GitHub when the record was made. It does not prove which
release the VPS is running at that moment; that runtime check is the VPS `current` release read by
`scripts/www-production-release.mjs` (SSH) before a WWW release. The release notes say so. WWW entries are
runtime-checked against the live `build-info.js`.

## What is never attached

Secrets, environment files, Stage or debug APKs, the signed AAB, WWW bundles, test identities or player data. WWW is
identified by its immutable Netlify deploy id, WS by the archive SHA-256 (the archive stays on the VPS), Android by
the AAB SHA-256 (the AAB stays with Google Play).

## Safety

- `Release Record` runs only from `main` for the owner or the release agent (`vars.WS_RELEASE_AGENT`), with the same
  identity on dispatch and re-run. The `record` job is read-only (`contents: read`, `actions: read`, no persisted git
  credentials). Only the `publish` job has `contents: write`. The workflow uses no SSH, Netlify or Play credentials.
- A tag or release created with `GITHUB_TOKEN` starts no workflow, and no workflow triggers on tags or releases;
  every `push` trigger is limited to `main` (guarded by `tests/www-production-release.test.mjs`).

## Approved WWW publication chain (#1254; T007 Candidate first test PASS)

After a verified OWNER or T007 App Candidate followed by the OWNER-only Publish action in [the WWW SOP](www-production-release.md), successful static LIVE verification
calls this same workflow for WWW only. The reusable path requires the exact `www-publish.yml@refs/heads/main` caller,
OWNER actor and triggering actor, first attempt, actual `www-production` OWNER approval, successful publication job
and immutable `www-publication-1` receipt. It grants no agent/app or arbitrary workflow publication capability and
inherits no secrets. The direct OWNER dispatch remains available, including reconciliation if a record fails after
Production publication.

Chained tags are `release-<UTC date>-<workflow run ID>`; direct records retain the run-number suffix. Schema stays 1:
WWW evidence adds `publicationRunId`, `candidateRunId`, `environment`. Later records verify the immutable asset,
original successful owner run/record job and approval history. They read **attempt 1**, not mutable latest-attempt
metadata; a skipped unauthorized rerun cannot invalidate a recorded release. Expired operational artifacts do not
invalidate immutable records. Chained records permanently retain the origin references; the first chain check uses
the unexpired publication artifact. Existing direct records remain valid.

Publication (`publish=true`) is allowed only on attempt 1 for both direct and chained records. A failed direct
publication must be a **new dispatch**, not “Re-run failed jobs”; inspect whether the tag/release already exists
before dispatching. This intentionally changes direct rerun behaviour so every immutable record has stable
first-attempt provenance. Before activation, verify the latest existing record has a successful attempt-1 publish;
a historical later-attempt record requires OWNER reconciliation rather than deleting or editing an immutable record.
Read-only check on 2026-11-15: latest `release-20261115-13`, run `43692925552`, attempt 1 publish succeeded.

Successful OWNER chain: Candidate [43873170221](https://github.com/krzysztofcal/arcadePlatform/actions/runs/43873170221),
Publish/LIVE/Record [43875913487](https://github.com/krzysztofcal/arcadePlatform/actions/runs/43875913487), immutable
[release-20261116-43875913487](https://github.com/krzysztofcal/arcadePlatform/releases/tag/release-20261116-43875913487).
T007 expands Candidate provenance only; existing OWNER candidates/records remain valid. `www-publish.yml`,
`www-production`, LIVE verification and chained Record authority remain OWNER-only and unchanged. No agent may
publish a record merely because its Candidate was accepted. T007 was separately activated and its first automatic Candidate
[43912583845](https://github.com/krzysztofcal/arcadePlatform/actions/runs/43912583845) completed SUCCESS on
2026-11-16: SHA `bef79893293c7adb08465db7adcbb7a4a1f8ce5c`, actor/triggering actor
`arcade-code-agent[bot]`, attempt 1; `candidate_ready`, `dry_run_pass` and `candidate_static_verified` evidence passed.
This test created no Production publication or Release Record; it does not prove current Candidate eligibility.
See [the WWW SOP](www-production-release.md) for activation/audit history and retained risk acceptance.
Every later Candidate needs explicit OWNER GO; Publish and Record publication retain their existing OWNER gates.
