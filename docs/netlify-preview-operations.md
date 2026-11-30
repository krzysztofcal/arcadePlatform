# Netlify Preview operations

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
4. On `REBUILD_UNCONFIRMED`, correlate its HTTP status, request ID and alias readback with Netlify deploy history. Use read-only inspection to determine whether a build started before considering another dispatch. Keep the branch frozen until the outcome is known. After the test, restore the prior override and rebuild using the current deploy ID.

For sensitive requests, the OWNER dispatches personally with `confirmation` set to `<operation> <pr> <sha> <rule> <expected-or-restore-value-or-previousDeployId> OWNER_VERIFIED_FREEZE_NO_BYPASS`. Use `absent` for JSON `null`. An agent rebuild is refused if a sensitive branch override is active. Account deletion remains subject to its separate database intake and VPS approval gates.

The verified API proof is [run 46436818614](https://github.com/krzysztofcal/arcadePlatform/actions/runs/46436818614). HTTP 201 created a new Preview for the same frozen #1388 SHA with Production unchanged. The production workflow uses the deployment-specific retry endpoint and has no proof-specific operation or run reservation.

For #1384, first inspect the current Preview and restore only confirmed erroneous legacy alias values through the existing OWNER-scoped operation. Then use branch-local sensitive requests, rebuild and verify the endpoint. Use the existing approved VPS catalog and WS Preview approvals separately. Keep database intake OFF until the dedicated deletion test is authorized.
