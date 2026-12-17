# Night implementation handoff · 17 December 2026

**Implementation GO received 17 December 2026 at 16:52 UTC.** Baseline main 8ed52b77. This PR covers only the named scope. Each row has an independent scope, review budget and future PR. Before starting each one, read the current issue, latest main, applicable project rules, this file and the linked package. Check parallel changes, notably #797 and #801. Preserve other work. Reference these plans from implementation PRs even if the planning branch is still separate.

| Order | Scope | Smallest reviewable outcome | Live dependency |
|---|---|---|---|
| 4 | [#1595](1595-referrals/plan.md) | Disabled invitation, qualification and two-sided grant, web and Android | Stage migration, separately authorized funded checks and policy decision |

## Execution rules

- After evening GO, use separate isolated implementations, fundamental checks and ordinary PR previews. Coordinate overlapping shared files. Recheck history before reserving a migration timestamp or manifest entry. Skip a blocked path and continue independent work. #1070 and #1073 are out of scope.
- OWNER granted tests and Stage migrations for the night. Only #1595 expects schema work. Use DB Stage Apply PR from main. First inspect the open PR head and exact files. Bind pr, sourceSha, historyCount, historySha256 and the ordered file/SHA-256 list. Stop on unrelated pending migrations, stale SHA, changed baseline or unexpected target. Prepare the separate OWNER dispatch and approval on the exact migration under [the operator checklist](../docs/ai-agent-db-migration-checklist.md). Follow scripts/stage-db-migrate.mjs for the exact confirmation and protected stage-db-apply owner approval (stage-automation is the inspect environment). If pending, report the run and continue offline. After success verify history, checksums, grants and disabled defaults. Reinspect before retry. Never bypass protection or rerun an ambiguous write blindly.
- Stage permission excludes financial play, JOIN, real ledger grants, modifying existing users, feature activation, WS restart and Play writes. No merge, secrets, permission changes, Production operations or publication. Explicit separate authorization remains necessary. The first three tasks require no DB migration.
- Enforce AGENTS.md and REVIEW.md. The OWNER exception permits **at most ten independent review attempts per night task**, including failed and backup attempts across fixes, PR splits and sessions. Log exact revisions, reviewers, counts and dispositions outside the diff. Stop early at zero P0/P1/P2 on the final diff. Two consecutive blockers with the same architectural cause require a pause and owner decision. Stop unresolved work at the cap and report it. No self-review substitution.
- Handoff per issue includes PR, reviewed SHA, CI and evidence, preview or limitation, pending approvals, remaining device checks and rollback. Distinguish offline coverage, Stage proof and provider acceptance. No implied acceptance from a green CI result.

Assumptions to surface before rollout include landing disclosure review, a 14-day referral window, UTC quota behavior and abuse controls. Decisions about paid CH and cosmetics remain deferred.
