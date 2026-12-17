# #1483 implementation handoff · 17 December 2026

Baseline main 8ed52b77. [Owner-operated one-product changes](1483-play-catalog-write/plan.md) and offline tests only. Separate exact Play approval and permissions are required for live work.

## Execution rules

- Use an isolated implementation, fundamental checks and a separate PR. No DB migration, changes to shared Stage data, financial play, JOIN, ledger grants, modifying existing users, feature activation, WS restart or Play writes. No merge, secrets, permission changes, Production operations or publication. Explicit separate authorization remains necessary.
- Enforce AGENTS.md and REVIEW.md. The OWNER exception permits **at most ten independent review attempts per night task**, including failed and backup attempts across fixes, PR splits and sessions. Log exact revisions, reviewers, counts and dispositions outside the diff. Stop early at zero P0/P1/P2 on the final diff. Two consecutive blockers with the same architectural cause require a pause and owner decision. Stop unresolved work at the cap and report it. No self-review substitution.
- Handoff per issue includes PR, reviewed SHA, CI and evidence, preview or limitation, pending approvals, remaining device checks and rollback. Distinguish offline coverage, Stage proof and provider acceptance. No implied acceptance from a green CI result.
