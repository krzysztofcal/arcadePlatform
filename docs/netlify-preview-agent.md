# Netlify Preview agent operations (#1385)

Use `netlify-preview-config.yml` on `main` for `playkcswh`. The workflow uses the existing `NETLIFY_AUTH_TOKEN` in the main-only `netlify-preview-agent` Environment. The GitHub App dispatches routine operations. The workflow checks the expected open same-repository PR, exact head SHA, Preview alias and immutable deployment, and Stage identity.

| Request `rule` | Branch-local flag | Dispatch |
| --- | --- | --- |
| `ugc` | `UGC_SAFETY_ENABLED` | GitHub App or OWNER |
| `googlePhoto` | `GOOGLE_PHOTO_IMPORT_ENABLED` | GitHub App or OWNER |
| `tablePhoto` | `POKER_TABLE_PHOTO_ENABLED` | GitHub App or OWNER |
| `deletion` | `ACCOUNT_DELETION_ENABLED` | OWNER for writes and rebuild |
| `tracking` | `ACCOUNT_DELETION_AVATAR_TRACKING_ENABLED` | OWNER for writes and rebuild |
| `marker` | `ACCOUNT_DELETION_AVATAR_TRACKING_MARKER` | OWNER for writes and rebuild |

1. Inspect with `operation: "inspect"`, the numeric `pr`, `expectedHeadSha` and `rule`. Record the old override and returned deploy ID. Apply the existing exact-branch freeze, active and without bypass actors, for any write or rebuild.
2. Set with `operation: "set"` and `expected` equal to the existing baseline string or `null` for absent. Restore with `operation: "restore"` and the original baseline or `null`. The workflow changes one branch value and checks readback. These operations return `CONFIG_SAVED_REBUILD_REQUIRED`.
3. Rebuild by dispatching `operation: "rebuild"` with the same PR, SHA and rule plus `previousDeployId` from inspect. The workflow sends one retry to that deployment, then checks that the Preview alias advanced to a new immutable Stage deploy for the exact SHA, the branch configuration is stable and locked Production still points to the same deployment. For deletion settings it also probes the account deletion endpoint. For the three routine flags, this verifies provider configuration and deployment identity. Verify the feature's actual behavior separately using the applicable Preview test.
4. Use read-only `operation: "verify"` with the original `previousDeployId` to check the new exact deployment and its effective account-deletion endpoint. This probe verifies deletion only; tracking/marker need the #1117 checks.
5. On `REBUILD_UNCONFIRMED`, correlate its HTTP status, request ID and alias readback with Netlify deploy history. Use read-only inspection to determine whether a build started before considering another dispatch. Keep the branch frozen until the outcome is known. After the test, restore the prior override and rebuild using the current deploy ID.

For sensitive requests, the OWNER dispatches personally with `confirmation` set to `<operation> <pr> <sha> <rule> <expected-or-restore-value-or-previousDeployId> OWNER_VERIFIED_FREEZE_NO_BYPASS`. Use `absent` for JSON `null`. An agent rebuild is refused if a sensitive branch override is active. Account deletion remains subject to its separate database intake and VPS approval gates.

The verified API proof is [run 46436818614](https://github.com/krzysztofcal/arcadePlatform/actions/runs/46436818614). HTTP 201 created a new Preview for the same frozen #1388 SHA with Production unchanged. The workflow uses `POST /api/v1/deploys/{deploy_id}/retry` for the verified Preview only.

For #1384, first inspect the current Preview and restore only confirmed erroneous legacy alias values through the existing OWNER-scoped operation. Then use branch-local sensitive requests, rebuild and verify the endpoint. Use the [approved VPS catalog and WS Preview approvals](vps-admin-operations.md#stage-account-deletion-window-1385) separately. Keep database intake OFF until the dedicated deletion test is authorized.

## OWNER-only bootstrap or revocation

Before setup, verify that current main requires OWNER code-owner review for code that can use Environment secrets, including workflow files and their dependencies. Confirm only `.github/workflows/netlify-preview-config.yml` uses `netlify-preview-agent`. The Environment pins the branch, so protection of main is part of the PAT boundary. Create a dedicated expiring token in Netlify with the least permissions available for this account. Netlify may give it broad access. Treat the token accordingly and keep it out of chat, files, command arguments, and logs.

In Termux use OWNER's authenticated `gh` and an interactive shell without shell tracing. These commands create the Environment only if it does not exist. If an existing Environment has unexpected policy or if the secret already exists, stop and inspect instead of replacing it. No token is needed to inspect the public branch policy.

```bash
(
  set -euo pipefail
  set +x
  repo=krzysztofcal/arcadePlatform
  endpoint="repos/$repo/environments/netlify-preview-agent"
  test "$(gh api user --jq .login)" = krzysztofcal
  if ! gh api "$endpoint" >/dev/null 2>&1; then
    env_names=$(gh api --paginate "repos/$repo/environments?per_page=100" --jq '.environments[].name')
    if grep -Fxq netlify-preview-agent <<<"$env_names"; then exit 1; fi
    gh api -X PUT "$endpoint" --input - >/dev/null <<'JSON'
{"can_admins_bypass":false,"deployment_branch_policy":{"protected_branches":false,"custom_branch_policies":true}}
JSON
    gh api -X POST "$endpoint/deployment-branch-policies" -f name=main -f type=branch >/dev/null
  fi
  gh api "$endpoint" | jq -e '
    .can_admins_bypass == false and
    .deployment_branch_policy.custom_branch_policies == true and
    .deployment_branch_policy.protected_branches == false and
    ([.protection_rules[].type] == ["branch_policy"])' >/dev/null
  gh api "$endpoint/deployment-branch-policies" | jq -e '
    .total_count == 1 and ([.branch_policies[] | [.type,.name]] == [["branch","main"]])' >/dev/null
  existing=$(gh api --paginate "$endpoint/secrets?per_page=100" --jq '.secrets[].name')
  if [ -n "$existing" ]; then printf 'STOP — Environment already contains a secret.\n'; exit 1; fi
  gh secret set NETLIFY_AUTH_TOKEN --env netlify-preview-agent --repo "$repo"
)
```

On already configured environments, use the two policy checks and verify the names through `gh secret list --env netlify-preview-agent --repo krzysztofcal/arcadePlatform`. Token rotation or revocation requires OWNER action. To revoke access, remove the Environment secret and revoke the dedicated token in Netlify. No active operations automatically retry.
