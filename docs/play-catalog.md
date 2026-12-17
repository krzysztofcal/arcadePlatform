# Google Play catalog review (#1483)

Run the **read-only** snapshot first on the OWNER device. Neither credentials nor raw responses belong in Git, chat, logs or CI. The three historical [drafts](https://github.com/krzysztofcal/arcadePlatform/issues/1285#issuecomment-7626241763) and [activation](https://github.com/krzysztofcal/arcadePlatform/issues/1285#issuecomment-7636762959) establish Production identifiers, the 174-region count at creation and gross Polish price expectations. The [Stage design](../specs/1285-play-support/spec.md) confirms the same Polish prices. The declared titles and descriptions are comparison proposals. No exact historic description, locale variant or full territory list was available. Never infer availability from a count, publish proposed text or treat a matching price as proof of distribution.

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

The digest binds the reviewed data. It cannot authenticate approval. Require a recorded OWNER decision and a window free of simultaneous Console changes. A target match means do not repeat. Any other drift, error, timeout or unknown result blocks the operation. For Stage use only [the existing writer](google-play-stage-write.md) with its own complete raw provider snapshot digest and protected approval. It supports a Polish draft, a single price and activation. For Production retain the OWNER-operated temporary OAuth process, subject to separate explicit approval and confirmed custody. Do not reuse Stage credentials. Snapshot, plan, check and verify remain read-only. Their digests cannot authorize Production writes.

After the operator action or an uncertain result run a fresh read before any retry.

```sh
python -B play-catalog.py "$target" verify --before before.json --after after.json --approval "$approval"
unset approval target
```

Only matches_target_do_not_repeat passes verification. A source match after an ambiguous response is not permission to resend. Resolve any propagation delay or unexpected provider default and replan against a new snapshot. Never automatically undo a live purchase option. Leave sales, orders, releases and entitlements to their respective controls.

## Authority and current limits

**Live work is blocked pending separate OWNER GO, confirmed credential custody and permissions.** Stage uses the existing protected [Stage writer](google-play-stage-write.md), its Stage-only identity, main-only App dispatch, first attempt, matching request digest and OWNER Environment approval. The Production path is solely for the OWNER on the trusted phone. Neither the app-specific Play permissions nor the existing temporary OAuth flow have been verified here. Stop if unavailable. No credential acquisition, new grant, live rehearsal, purchase, distribution change or sales activation is authorized by this change.

## Production on the OWNER phone only

Use the trusted private Termux session with Python, nano and authenticated gh. Never use a recorded session, redirected terminal, shared clipboard or untrusted copy of the tooling. Use a short-lived OWNER token only in the hidden prompt. Confirm [app access and OAuth setup](https://developers.google.com/android-publisher/getting_started) independently. Follow [Google's user data policy](https://developers.google.com/terms/api-services-user-data-policy). Digests identify content. They do not prove OWNER identity.

1. Agree on an exclusive window covering all three products. Stop all competing edits through readback. Confirm the exact approved main revision, app package and separate authorization for reads. Check every listing, territory, currency and gross price in Console. Verify merchandising unchecked for every option and record the date in UTC. App targeting, purchase option availability and backend sales are independent. Keep Algeria, Iran, South Korea, Libya, Qatar, Syria and Yemen excluded on every track. Do not appeal without a Korean GRAC rating.
2. Run the following in a fresh shell. Select exactly one product and phase at the prompts. For creation, enter an existing approved sibling as the territory reference. Its region codes, currencies and version must match exactly. The script starts with empty listings. Enter every exact locale, title and description in nano, for example use the structure `"pl-PL": ["<title>", "<description>"]` plus the actual English locale and any other translations. Never copy proposed text implicitly. Review the entire region map. Use pairs such as `["AVAILABLE", "PLN 9.990000000"]` with nine digits after the decimal point. Enter the verified UTC date as `checkedOn` in YYYY-MM-DD format.
3. Review the printed private offer, changes and hashes. Compare the entire expected result against Console. Stop on any unknown setting or mismatch. An empty response to either approval prompt aborts. Only proceed with separate explicit OWNER GO for that package, phase, SKU and full digest. Enter the earlier digest, then repeat the exact confirmation requested by the program. Do not paste a token at either approval prompt.

```sh
(
  set -eu
  umask 077
  work=$(mktemp -d)
  trap 'rm -f "$work/play-catalog.py" "$work/play-catalog.json" "$work/before.json" "$work/offer.json" "$work/after.json" && rmdir "$work"' EXIT
  cd "$work"
  repo=krzysztofcal/arcadePlatform
  rev=$(gh api "repos/$repo/commits/main" --jq .sha)
  printf 'Type reviewed main SHA to match %s\n' "$rev"
  read -r reviewed
  test "$reviewed" = "$rev"
  for ext in py json; do
    gh api -H 'Accept: application/vnd.github.raw' "repos/$repo/contents/scripts/ops/play-catalog.$ext?ref=$rev" > "play-catalog.$ext"
  done
  python -B play-catalog.py production snapshot >before.json
  python -c '
import json
catalog = json.load(open("before.json"))
sku = input("Full approved SKU> ")
phase = input("create, pricing or activate> ")
key = input("Existing reference SKU> ") if phase == "create" else sku
item = catalog["products"][key]
offer = dict(schema=1, environment="production", package=catalog["package"],
             sku=sku, option="buy", phase=phase, checkedOn="", listings={},
             regionsVersion=item["regionsVersion"], regions=item["regions"])
with open("offer.json", "x") as out:
    json.dump(offer, out, indent=2)
'
  nano -I -L offer.json
  python -B play-catalog.py production owner-review --offer offer.json
  printf 'Only after exact OWNER GO, type the reviewed digest or Enter to abort\n'
  read -r approval
  test -n "$approval" || exit 0
  python -B play-catalog.py production owner-apply --offer offer.json --approval "$approval"
  unset approval
  python -B play-catalog.py production snapshot >after.json
  cat after.json
)
```

- **create** uses one [PATCH](https://developers.google.com/android-publisher/api-ref/rest/v3/monetization.onetimeproducts/patch) with `allowMissing=true` to create a DRAFT. This can overwrite a concurrent creation. If exclusive access or explicit absence cannot be verified, stop and refer creation to the OWNER in Console. Never activate in the same step.
- **pricing** uses that PATCH with `allowMissing=false` and only `purchaseOptions` in the update mask. Edit existing prices or availability only. Keep the same regions and currencies. Restricted markets may only be left unchanged or disabled. Automatic expansion to new territories, missing prices and unsupported option fields block execution.
- **activate** sends one [activation](https://developers.google.com/android-publisher/api-ref/rest/v3/monetization.onetimeproducts.purchaseOptions/batchUpdateStates) for an unchanged DRAFT. Buying may become possible immediately. Obtain a fresh decision after independently checking draft readback. The historical 174-region check is an additional guard for these products. Stop for policy review if coverage has changed.

After any attempt compare all three products, translations, option states, region sets, gross prices and merchandising independently in Console. Retain only the reviewed revision, UTC date, sanitized identifiers, digests and outcome. The tool reads up to three complete snapshots with waits of two and five seconds. Only `matches_target_do_not_repeat` confirms the expected API state. A source-only result, drift, timeout, interruption or unexpected provider default requires manual reconciliation. Do not repeat, delete or automatically undo. Use a fresh separate decision and new diff for any correction. Reverting the tooling leaves Play unchanged. A formatted checkout price still needs separate authorized [device verification](https://developer.android.com/google/play/billing/test).

### Creation with excluded markets
The [Google availability rules](https://developers.google.com/android-publisher/api-ref/rest/v3/monetization.onetimeproducts#availability) permit NO_LONGER_AVAILABLE only after prior availability. A new draft cannot use that transition. If exact reference coverage would require a restricted market, stop and request a separate coverage policy review. Do not truncate the reference, temporarily enable a region or bypass the guard through Console. Keep Algeria, Iran, South Korea, Libya, Qatar, Syria and Yemen excluded on every track. No appeal without a Korean GRAC rating.
