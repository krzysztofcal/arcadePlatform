# Arcade Poker public updates · #1481

Disabled pending separate OWNER authorization. #1140 owns Production access and the first public release through Play Console. Until there is exactly one fully serving public version, use offline rehearsal only. Never open an edit to probe eligibility. Alpha and signing alone do not qualify.

## Preserve evidence within seven days

Use the single-run [Android Release](../.github/workflows/android-release-aab.yml) path with billing and Internal selected. Its successful play-publish job verifies the signed artifact digest, certificate, receipt, manifest and packaged Production configuration, then checks Internal serving. Before expiry, compare the preflight request and signed receipt in that run, verify the Internal track and test the exact installed version on the owner's phone. Preserve the two JSON objects verbatim with dated device acceptance. Never commit archives, keys, logs or device identifiers.

Open a separate evidence PR against main from a non-owner account. Add only `docs/play-release-evidence/<versionCode>.json` with these keys.

| Key | Value |
|---|---|
| build | Internal preflight request object from Android Release including artifact ID, digest, AAB hash, source SHA, run ID and versions. No track key inside build. |
| receipt | The complete signed-release-receipt.json object from the same run |
| track | `internal` |
| acceptedBy | `krzysztofcal` |
| deviceAcceptedAt | Actual UTC timestamp after successful publication and owner device acceptance, e.g. `2026-12-16T12:00:00Z` |

From a trusted checkout, the coordinator computes the canonical evidence digest with the following command, replacing 25 with the candidate code.

```sh
node --input-type=module -e 'import {digest} from "./scripts/ops/play-stage-write.mjs"; import {readFileSync} from "node:fs"; process.stdout.write(digest(JSON.parse(readFileSync(process.argv[1])))+"\n")' docs/play-release-evidence/25.json
```

On the phone, check the exact PR head, digest, package, signed receipt, run summaries and acceptance. Approve that revision with the exact review body `ACCEPT INTERNAL <digest>`. The OWNER merges before seven days from the start of sign-aab. Preserve the merge SHA. The latest owner review on that head must remain approved. Missing run, approvals, review history or evidence blocks promotion even after expiry. This relies on the owner's attestation of the archived evidence. GitHub run success alone cannot establish which device was tested. Play must also return the exact signed bundle hash during the approved edit.

## Offline rehearsal

Use `node --test tests/play-production-promote.test.mjs tests/play-production-internal.test.mjs tests/play-alpha.test.mjs`. The promotion fixtures use deterministic synthetic responses. They require no credentials and perform no network calls. The request and evidence in [the test](../tests/play-production-promote.test.mjs) are fictitious. Never dispatch a rehearsal to the workflow.

## Activation requires a separate OWNER decision

- Review [Play API access](https://developers.google.com/android-publisher/getting_started) and the bundled permissions. Provision a separate identity `play-console-prod-promote@arcade-hub-stage-1100.iam.gserviceaccount.com` only for `pl.kcswh.arcadepoker` and minimum Production release rights. This proposed identity and access are unverified. Keep all existing identities unchanged.
- Create [protected environment](https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments) `google-play-production-promote` separately. Require only user krzysztofcal as reviewer, no admin bypass, custom branch policy for main only, no tags. The shared policy check expects self-review allowed. Only the App may dispatch. Scope `PLAY_PROMOTE_JSON` to that environment alone. Withhold this secret to keep the writer disabled. Verify GitHub read access for contents, runs, approvals, environments, branch policies and PR reviews. If any metadata is inaccessible, stop.
- Require explicit conversation GO for the exact request before the App dispatch. This human step is outside GitHub. Separately require protected approval of the exact pending run. The owner checks that Production access and #1140 first launch are complete and the public baseline is fully serving. Pause all changes including Console, policy, catalog, testing and other release work. Ensure no open edits for this writer. Check Publishing overview for unrelated drafts, holds, pending or in-review changes. Maintain the freeze through reconciliation. GitHub concurrency cannot exclude other operators.

## Subsequent updates from a phone

**Keep Algeria, Iran, South Korea, Libya, Qatar, Syria and Yemen excluded on every track. Do not appeal without a Korean GRAC rating.** Check [the exclusions](google-play-production-internal.md#excluded-markets) in Play Console before GO and again before approval. Confirm the exact ordered codes in `excludedOnEveryTrack` only after checking every track. The workflow checks Production country availability before staging and again before commit. Stop on any discrepancy.

The coordinator prepares one compact JSON request using the exact keys below. For UTC times use whole seconds with Z. Replace every synthetic value. The country list must be sorted, unique and complete from the current Console distribution. Custom targeting, rest of world and ambiguous coverage stop this path. Use single-line plain text notes up to 500 characters per language.

```json
{"operation":"promote_full_update","workflowSha":"<current main SHA>","evidenceSha":"<merged evidence SHA>","evidencePr":80,"evidenceDigest":"<canonical SHA-256>","versionCode":25,"publicCode":23,"countries":["GB","PL"],"excludedOnEveryTrack":["DZ","IR","KR","LY","QA","SY","YE"],"notes":{"pl-PL":"Poprawki","en-US":"Fixes"},"checkedAt":"2026-12-17T09:55:00Z","expiresAt":"2026-12-17T10:20:00Z","access":true,"launch1140":true,"cleanOverview":true,"exclusive":true}
```

After GO, only arcade-code-agent[bot] may dispatch Google Play Production update on main once. In GitHub Actions open the run summary. Check the owner confirmations, public and Internal versions, countries, full distribution, both notes, hashes and deadline within 30 minutes of the Console check. Approve the pending deployment with the exact displayed comment `PROMOTE <run ID> <digest>`. Reject changed details, missed deadlines or an interrupted freeze. Never approve a rerun.

## Recovery and verification

- Blocked means no edit attempted. Uncommitted means an edit may exist. Let it expire. Never remove another operator's edit. For a [review conflict](https://developers.google.com/android-publisher/api-ref/rest/v3/edits/commit), wait and inspect. Never cancel pending reviews.
- After timeout, failed run, ambiguous result or missing summary, freeze further attempts. Read Production and Publishing overview on the phone and reconcile the exact version, submission time, rollout and countries. Do not retry a write. Escalate unresolved state. A new request always requires fresh GO and approval.
- Submitted and in review require follow-up. If rejected, resolve the reported issue. If approved awaiting publication, leave managed publication to a separate OWNER decision. If superseded, stop. A [published release](https://developers.google.com/android-publisher/api-ref/rest/v3/applications.tracks.releases) may be partial or halted.
- Only record serving after the exact active Production artifact matches and the owner confirms completed 100% rollout in the intended countries, with an eligible device installation outside testing tracks. Record UTC time, version, run ID, digest and country fingerprint. If halted, leave halted. For a faulty full release check provider recovery eligibility manually and prepare a corrected, tested higher version. Installed clients cannot be assumed to roll back.
