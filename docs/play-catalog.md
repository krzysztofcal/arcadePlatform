# Google Play catalog review (#1483)

Run this **read-only** check on the OWNER device. Neither credentials nor raw responses belong in Git, chat, logs or CI. The three historical [drafts](https://github.com/krzysztofcal/arcadePlatform/issues/1285#issuecomment-7626241763) and [activation](https://github.com/krzysztofcal/arcadePlatform/issues/1285#issuecomment-7636762959) establish Production identifiers, the 174-region count at creation and gross Polish price expectations. The [Stage design](../specs/1285-play-support/spec.md) confirms the same Polish prices. The declared titles and descriptions are comparison proposals. No exact historic description, locale variant or full territory list was available. Never infer availability from a count, publish proposed text or treat a matching price as proof of distribution.

[Publisher GET](https://developers.google.com/android-publisher/api-ref/rest/v3/monetization.onetimeproducts/get) requires the androidpublisher OAuth scope and Play access to the selected app. Use only a separately authorized short-lived OWNER token in a hidden terminal prompt. Stop on missing permission. No new service account, token scope, CI secret, Console grant or MCP write permission. The [resource](https://developers.google.com/android-publisher/api-ref/rest/v3/monetization.onetimeproducts) describes prices per option, distinct from app distribution and backend sales. Verify [merchandising](https://github.com/krzysztofcal/arcadePlatform/issues/1285#issuecomment-7636602748) unchecked manually for every product and option after changes. Keep Algeria, Iran, South Korea, Libya, Qatar, Syria and Yemen excluded on every track. Do not appeal without Korean GRAC.

## Termux snapshot after merge

Use one approved package per private working directory. The example uses Stage. Use production only with the separately approved Production scope. Both files must come from the same reviewed revision.

```sh
(
  set -eu
  umask 077
  work=$(mktemp -d)
  trap 'rm -f "$work/play-catalog.py" "$work/play-catalog.json" "$work/before.json" "$work/after.json" && rmdir "$work"' EXIT
  cd "$work"
  repo=krzysztofcal/arcadePlatform
  rev=$(gh api "repos/$repo/commits/main" --jq .sha)
  for ext in py json; do
    gh api -H 'Accept: application/vnd.github.raw' "repos/$repo/contents/scripts/ops/play-catalog.$ext?ref=$rev" > "play-catalog.$ext"
  done
  python -B play-catalog.py stage snapshot >before.json
  cat before.json
)
```

Only sanitized prices, availability, IDs and hashes are printed. Empty differences mean the limited declared comparisons matched. Record the SHA, package and sanitized result for review. Review every territory against the approved per-package snapshot. First capture requires manual review. Resolve every unknown before any write. Provider price configs do not prove the price displayed at checkout.

## Separate change windows

Use the following sequence inside the private subshell before cleanup. Set target to the approved environment. Review the complete before and after files, including all regions and prices. Preserve all unrelated fields. A new SKU here means a missing member of the three allowed products only. Build its expected DRAFT from reviewed provider fields and the expected metadata fingerprint. If these cannot be established, stop. A single option state transition may only activate a DRAFT. Plan a region or price edit separately. Listing edits require separate review and are unsupported. No operation enables sales.

```sh
target=stage
cp before.json after.json
# Edit after.json locally for one approved change, then review the complete diff.
python -B play-catalog.py "$target" plan --before before.json --after after.json
# Pause for independent OWNER approval of package, phase, SKU, both snapshots and printed digest.
read -r approval
python -B play-catalog.py "$target" check --before before.json --after after.json --approval "$approval"
# STOP here. Only matches_source_review_only permits considering the separately guarded operation.
```

The digest binds the reviewed data. It cannot authenticate approval. Require a recorded OWNER decision and a window free of simultaneous Console changes. A target match means do not repeat. Any other drift, error, timeout or unknown result blocks the operation. For Stage use only [the existing writer](google-play-stage-write.md) with its own complete raw provider snapshot digest and protected approval. It supports a Polish draft, a single price and activation. For Production retain the OWNER-operated temporary OAuth process, subject to separate explicit approval and confirmed custody. Do not reuse Stage credentials. The new tool never issues [product updates](https://developers.google.com/android-publisher/api-ref/rest/v3/monetization.onetimeproducts/batchUpdate) or [activations](https://developers.google.com/android-publisher/api-ref/rest/v3/monetization.onetimeproducts.purchaseOptions/batchUpdateStates).

After the operator action or an uncertain result run a fresh read before any retry.

```sh
python -B play-catalog.py "$target" verify --before before.json --after after.json --approval "$approval"
unset approval target
```

Only matches_target_do_not_repeat passes verification. A source match after an ambiguous response is not permission to resend. Resolve any propagation delay or unexpected provider default and replan against a new snapshot. Never automatically undo a live purchase option. Leave sales, orders, releases and entitlements to their respective controls.
