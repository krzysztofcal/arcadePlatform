# Google Play Stage writes

Agents use the existing `arcade-code-agent[bot]` identity to dispatch **Google Play Stage Write** from `main`. The protected job requires the repository OWNER's approval for each request. The workflow summary shows the exact request and its digest. All operations target `pl.kcswh.arcadepoker.stage`. The existing MCP remains read-only.

## One-time OWNER setup

Create service account `play-console-stage-writer` in `arcade-hub-stage-1100` with no project IAM roles. In Play Console **Users and permissions**, grant **View app information (read-only)**, **Manage store presence** and **Release apps to testing tracks** only for Arcade Poker Stage. Keep account-wide permissions empty. Google bundles catalog writes into Manage store presence and testing releases into a testing-track permission. The workflow independently restricts writes to the approved product or Internal track. Store one JSON service-account key solely as the environment secret `PLAY_STAGE_WRITER_JSON`.

Configure `google-play-stage-write` with sole required reviewer `krzysztofcal`, admin bypass disabled, self-review allowed to match the shared protection check, and exactly one custom deployment branch policy for `main`. Only the GitHub App can dispatch this workflow, so approval is separate from dispatch. The workflow rejects configuration drift. The existing `android-stage-signing` environment remains the signature gate.

## Dispatch

Keep Algeria, Iran, South Korea, Libya, Qatar, Syria and Yemen excluded on every track. Do not appeal without a Korean GRAC rating.

Build a request using the fields below and dispatch from `main` through the approved App launcher. Put no secrets in the request or run summary.

| Operation | Exact fields besides `operation` |
| --- | --- |
| `create` | `sku`, `title`, `description`, `region`, `price`, `regionsVersion` (one Polish listing and one regional Buy option in Draft) |
| `price` | `sku`, `region`, `from`, `to`, `snapshot` (one region, same currency) |
| `activate` | `sku`, `snapshot` (one Draft Buy option) |
| `publish` | `runId`, `artifactId`, `artifactDigest`, `aabSha256`, `versionCode`, `snapshot` |

Before creation, use the separately OWNER-approved `{"operation":"diagnose"}` request below. Copy the validated `regionsVersion` string from the successful conversion result (YYYY/MM) into the create request. Confirm it in the approval summary. Creation requires an explicit missing product response and one identified sibling. Only a sibling's explicit 404 NOT_FOUND permits checking the other sibling. A changed conversion version stops the operation before mutation and requires fresh review.

For price and activation, compute the snapshot of the complete current product using `node scripts/ops/play-stage-write.mjs snapshot /oneTimeProducts/supporter_bronze` on the VPS. For release use `snapshot /tracks/internal/releases`. The local command uses the existing read-only Stage principal and does not print credentials. Google Money represents amounts as `currencyCode`, string `units`, and integer `nanos`. The historical Bronze test price is superseded. Only `supporter_bronze`, `supporter_silver` and `supporter_gold` are eligible. Their resulting Polish prices must be PLN 9.99, 19.99 and 29.99 respectively. Creation requires PL only and a confirmed sibling product. Price edits retain currency and coverage. Use the exact single-product raw snapshot for price or activation, never the phone digest. See [catalog limits](play-catalog.md) for exclusions and verification. After propagation verify the formatted price from the app installed through Play with a Polish Play profile.

The source of a publication is a successful attempt-1 `android-poc.yml` workflow on `main` with a successful protected signing job. Use the signed artifact ID, its GitHub SHA-256 digest and the signed receipt's AAB SHA-256. The workflow verifies artifact provenance, binary manifest, bundle signature and version. It accepts an empty Internal track or one published release with one older version. The approved operation supersedes that version with the new one. The readback reports acceptance when the approved version appears on Internal. Availability on a tester's phone can lag the API. Build only for an actual Stage release.

Coordinate a window without simultaneous Console catalog edits. If the readback fails or the response is ambiguous, inspect the provider state before preparing a new request. GitHub reruns cannot execute a write.

[Product batch API](https://developers.google.com/android-publisher/api-ref/rest/v3/monetization.onetimeproducts/batchUpdate) · [Purchase option activation](https://developers.google.com/android-publisher/api-ref/rest/v3/monetization.onetimeproducts.purchaseOptions/batchUpdateStates) · [Play tracks](https://developers.google.com/android-publisher/tracks) · [Play permissions](https://support.google.com/googleplay/android-developer/answer/10019561)

If a Bronze price run returns `publisher_http_403` before writing, dispatch
`{"operation":"diagnose"}` through the same OWNER-approved environment. It
runs only the fixed Bronze GET and the non-mutating Google price conversion
calculation, with a sanitized result per phase. It does not update the catalog.
