# Runtime Feature Switches (#1324)

Runtime feature switches allow the OWNER to enable or disable selected user-facing features on Stage or Production within ~30 s without a WWW Candidate or Publish.

## Allowlist and semantics

Allowlisted switches in `private.feature_switches`:

| Switch | Env ceiling | Endpoint / module | Disabled response |
| --- | --- | --- | --- |
| `poker_table_photos` | `POKER_TABLE_PHOTO_ENABLED=1` & `googlePhotoEnabled` | `netlify/functions/poker-table-photo.mjs` | `200 { photos: { <id>: null } }` |
| `play_sales` | `PLAY_SUPPORT_STAGE_SALES_ENABLED=1` / `PLAY_SUPPORT_PRODUCTION_SALES_ENABLED=1` & Redis stop | `netlify/functions/_shared/play-support-stage-client.mjs` | `403 { outcome: "SALES_DISABLED" }` (`403` empty for Stage `begin`) |
| `xp_leaderboard` | `XP_LEADERBOARD_ENABLED` / preview context | `netlify/functions/xp-leaderboard.mjs`, `xp-leaderboard-me.mjs` | `404 { error: "not_found" }` |
| `public_profiles` | `PUBLIC_PROFILES_ENABLED` / preview context | `netlify/functions/profile-public.mjs` | `404 { error: "not_found" }` |
| `facebook_photo` | `GOOGLE_PHOTO_IMPORT_ENABLED=1` & `UGC_SAFETY_ENABLED=1` (`googlePhotoEnabled`) | `netlify/functions/profile-google-photo.mjs` | `404 { error: "not_found" }` (no offer / Facebook import disabled) |
| `photo_signin_offer` | `googlePhotoEnabled` and, for Facebook, `facebook_photo` | `netlify/functions/profile-google-photo.mjs` | Previous device-local Facebook prompt and manual Google import. No account prompt writes. Switching off preserves saved answers and never affects withdrawal. |
| `poker_table_3d` | None: the switch alone decides (OWNER decision 2026-12-28, #1676) | `netlify/functions/poker-table3d.mjs` (ships with the 3D view, #1676) | `200 { enabled: false }` (normal poker table, no 3D tile) |
| `poker_table_3d_android` | Independent of web, initially disabled. Signed-in Android players only. | `netlify/functions/poker-table3d.mjs?platform=android` | `200 { androidEnabled: false }`. The app uses 2D for a missing field, including answers from older servers. |
| `poker_referrals` | None: the switch alone decides new invitations (#1595). Awards are `private.referral_settings.grants`, not a switch. | `netlify/functions/poker-referrals.mjs` | `200 { enabled: false }`, `403 { error: "not_enabled" }` for new tickets and binding. Players with a history see it as paused. Stored hands and awards of accepted invitations continue. |
| `poker_rescue` | `CHIPS_ENABLED=1` | `netlify/functions/poker-rescue.mjs` | GET hides the offer. POST refuses new claims. Completed credits and the UTC counter stay intact. |
| `poker_game_lobby` | None: the switch alone decides (#1708). A Deploy Preview always answers enabled. | `netlify/functions/poker-game-lobby.mjs` | `200 { enabled: false }` (previous lobby) |

Rules:
- **Env ceiling first, then switch**: effective state is `env_ceiling AND db_switch` (and for Production `play_sales`, `AND redis_sales_stop`). A `true` DB row never enables a feature that an environment ceiling or Redis stop denies. `poker_table_3d` has no ceiling, so its effective state is the DB switch.
- **Fail closed**: missing row, DB timeout/error, malformed value, or non-allowlisted switch name evaluates to `false`.
- **Cache**: `netlify/functions/_shared/feature-switches.mjs` (`createFeatureSwitches`) reads all allowlisted rows in one bounded query per function instance every 30 s and coalesces concurrent misses.
- **Restore unchanged**: `play_sales` gates checkout/status only; `action: "restore"` and `play-support-verify` for already purchased items remain active.
- **No retry**: `.github/workflows/feature-switch.yml` and `scripts/ops/feature-switch.mjs` run one atomic transaction (`select ... for update`, `private.set_feature_switch`, readback of row + `private.feature_switch_history`) and fail closed on stale revision, no-op, or readback mismatch.

## Rollout order (mandatory)

Readers fail closed, so code that reads a switch must never run against a database without its row:

1. Apply `20261221150000_runtime_switches_v2.sql` on **Stage before merging** this code (every Deploy Preview
   uses Stage). Otherwise Preview leaderboard, public profiles and Stage sales answer as disabled.
2. Apply the Production equivalent **before** the WWW Candidate/Publish that ships this code. Otherwise Production
   XP leaderboard and Play sales turn off until the migration lands.
3. Only then create the Environments below and use the workflow.

**Status 2026-12-21:** `20261221150000_runtime_switches_v2.sql` is applied on Stage (DB Stage Apply) and on Production (identical SQL after OWNER GO, recorded as `runtime_switches_v2`). Both Environments are set up, and the Stage flip test passed (revisions 1→2→3). A later WWW release may ship the reader code.

## Reading the current state and revision

The workflow needs the current `expected_revision`. Read it with
`select name, enabled, revision, changed_at from private.feature_switches order by name;` (agents: Supabase
read-only MCP for the target; OWNER: Supabase SQL editor), or take `after.revision` from the previous run summary.
A wrong revision is harmless: the run stops with `stale_revision` and changes nothing.

## OWNER one-time Environment setup (Termux)

Run once from Termux as `krzysztofcal` (no shell tracing). Use the **IPv4 Supabase Pooler** connection string for the database owner role (`postgres`) as `FEATURE_SWITCH_DB_URL` because `.github/workflows/feature-switch.yml` runs on `ubuntu-latest`.

Use the **Session pooler** string (port 5432) from Supabase → Connect for each project. `main` stays protected by the
existing ruleset (changes to the workflow and script need a reviewed PR).

```bash
(
  set -euo pipefail
  set +x
  repo=krzysztofcal/arcadePlatform
  test "$(gh api user --jq .login)" = krzysztofcal
  owner_id=$(gh api users/krzysztofcal --jq .id)
  for target in stage production; do
    env_name="feature-switch-$target"
    endpoint="repos/$repo/environments/$env_name"
    # Create only on a confirmed 404; any other read error stops the setup before any write.
    if out=$(gh api "$endpoint" 2>&1); then
      echo "$env_name exists: verifying without changes"
    elif grep -q 'HTTP 404' <<<"$out"; then
      gh api -X PUT "$endpoint" --input - >/dev/null <<JSON
{"can_admins_bypass":false,"prevent_self_review":false,"reviewers":[{"type":"User","id":$owner_id}],"deployment_branch_policy":{"protected_branches":false,"custom_branch_policies":true}}
JSON
      gh api -X POST "$endpoint/deployment-branch-policies" -f name=main -f type=branch >/dev/null
    else
      echo "Cannot read $env_name; stopping without changes"; exit 1
    fi
    gh api "$endpoint" | jq -e '
      .can_admins_bypass == false and
      .deployment_branch_policy.custom_branch_policies == true and
      .deployment_branch_policy.protected_branches == false and
      ([.protection_rules[] | select(.type == "required_reviewers") | .reviewers[].reviewer.login] == ["krzysztofcal"]) and
      ([.protection_rules[] | select(.type == "required_reviewers") | .prevent_self_review] == [false])' >/dev/null || {
      echo "$env_name protection differs (needs: only reviewer krzysztofcal, self-review allowed, no admin bypass); fix it in Settings, then rerun"; exit 1; }
    gh api "$endpoint/deployment-branch-policies" | jq -e '
      .total_count == 1 and ([.branch_policies[] | [.type,.name]] == [["branch","main"]])' >/dev/null
    existing=$(gh api --paginate "$endpoint/secrets?per_page=100" --jq '.secrets[].name')
    if [ -n "$existing" ]; then
      # Rerunnable: a target finished earlier is verified above and kept as is; its secret is never overwritten.
      printf 'Environment %s already has secret(s): %s (kept, skipping)\n' "$env_name" "$existing"
      continue
    fi
    printf 'Paste FEATURE_SWITCH_DB_URL for %s (input hidden):\n' "$env_name"
    IFS= read -rs db_url
    printf '%s' "$db_url" | gh secret set FEATURE_SWITCH_DB_URL --env "$env_name" --repo "$repo"
    unset db_url
  done
)
```

## Termux dispatch and approval

Both `krzysztofcal` and `arcade-code-agent[bot]` may dispatch `feature-switch.yml` from `main`. Only `krzysztofcal` can approve `feature-switch-stage` or `feature-switch-production`. Before any SQL, the apply step re-checks through the GitHub API that the Environment is protected exactly as below (single reviewer `krzysztofcal`, branch `main` only, no admin bypass) and that `krzysztofcal` approved this run; otherwise it stops with `environment_protection_required`, `environment_branch_required` or `owner_approval_required`.

### Dispatch (Termux)

```bash
R=krzysztofcal/arcadePlatform
T=stage S=public_profiles E=false REV=1 WHY="Verify Stage toggle for 1324"
gh workflow run feature-switch.yml --repo "$R" --ref main \
  -f target="$T" -f switch="$S" -f enabled="$E" -f expected_revision="$REV" \
  -f reason="$WHY" -f confirmation="SWITCH $T $S $E $REV"
```

### Approve pending run (Termux)

Inspect the `validate` job summary and `run-name` first, then approve the exact run ID (`RID`):

```bash
(
  set -euo pipefail
  R=krzysztofcal/arcadePlatform
  read -r -p 'Run ID to approve: ' RID
  [[ "$RID" =~ ^[1-9][0-9]*$ ]] || { echo 'Not a run ID'; exit 1; }
  read -r -p 'Target (stage or production): ' T
  [[ "$T" == stage || "$T" == production ]] || { echo 'Unknown target'; exit 1; }
  # Only a Feature Switch run from main, waiting on exactly one Environment for this target, is approved.
  RUN=$(gh api "repos/$R/actions/runs/$RID" -q '[.path, .head_branch, .event, .status] | join(" ")')
  [[ "$RUN" == ".github/workflows/feature-switch.yml main workflow_dispatch waiting" ]] || { echo "Not a waiting Feature Switch run from main: $RUN"; exit 1; }
  PENDING=$(gh api "repos/$R/actions/runs/$RID/pending_deployments" -q '[.[] | .environment.name] | join(",")')
  [[ "$PENDING" == "feature-switch-$T" ]] || { echo "Unexpected pending environments: $PENDING"; exit 1; }
  ENV=$(gh api "repos/$R/actions/runs/$RID/pending_deployments" -q '.[0].environment.id')
  [[ "$ENV" =~ ^[1-9][0-9]*$ ]] || { echo 'No pending approval for this run'; exit 1; }
  gh api -X POST "repos/$R/actions/runs/$RID/pending_deployments" \
    -F "environment_ids[]=$ENV" -f state=approved -f comment="OWNER feature-switch approve $RID"
)
```

## Moving an env-disabled Production feature to a runtime switch

The migration seeds `play_sales`, `xp_leaderboard`, and `public_profiles` as `enabled = true` so Production env ceilings keep today's behaviour unchanged at deploy time. To turn an env-disabled Production feature into a runtime-controlled feature without exposing it prematurely:

1. Ensure the feature is gated by an allowlisted switch and the v2 migration is applied on Production.
2. Dispatch `Feature Switch` (`target=production`, `enabled=false`, `expected_revision=1`) and approve it so the DB switch is `false` before the env ceiling changes.
3. Raise the Production env ceiling (for example `PUBLIC_PROFILES_ENABLED=1`) in a normal WWW Candidate/Publish release. Because the DB switch is already `false`, behaviour stays unchanged on release.
4. Enable or disable the feature at runtime with `Feature Switch` (`enabled=true` / `enabled=false` using the new `expected_revision`).

## Outcomes of a run

- `Nothing was changed`: a refusal (stale revision, no change, approval or protection missing, wrong project). Fix the input and dispatch a new run.
- `The switch WAS changed; only the report failed`: read the state before anything else.
- `The outcome is UNKNOWN`: the connection or COMMIT answer was lost. Read the current revision and history before deciding. Never retry blindly.
- A Stage run refuses a Production database URL, and the other way round (`db_url_project_mismatch`), before connecting.

## Rollback

- **Runtime rollback (~30 s, no release)**: dispatch `Feature Switch` for the same `target` and `switch` with the opposite `enabled` value, the incremented `expected_revision` printed by the previous run's summary/JSON, and confirmation `SWITCH <target> <switch> <enabled> <expected_revision>`, then approve in GitHub.
- **Emergency ceiling rollback**: disable the Netlify env ceiling variable via a release. For Production `play_sales` only, the Redis emergency stop key is an alternative; Stage has none.
- **STOP before a code revert**: a revert removes the DB gate. First list every switch that is `false` on the target. For each one, make sure the feature is already off through the mechanism that remains after the revert, then verify that state in the approved WWW release procedure. Only then publish the revert. The remaining mechanism is:
  - on Stage, always the Netlify env ceiling (`PLAY_SUPPORT_STAGE_SALES_ENABLED=0` for `play_sales`), because Stage has no Redis stop;
  - on Production, the env ceiling in the same release, or for `play_sales` alternatively the Redis emergency stop.
- **Code rollback**: never edit applied migrations (`20261217010000_runtime_switches.sql` / `20261221150000_runtime_switches_v2.sql`). Merge a reviewed forward code revert and publish via the approved WWW Candidate/Publish workflows.
