# #1481 implementation handoff · 17 December 2026

[Production updates](1481-play-promotion/plan.md) · baseline 8ed52b77. OWNER authorized implementation and offline checks. Preserve other work. #1140 first launch, configuration and later approval remain separate gates.

## Execution rules

- No DB changes, JOIN, financial operations, feature activation, WS restart, Play writes, merge, secrets, permission changes, Production operations or publication. Explicit separate authorization remains necessary.
- Enforce AGENTS.md and REVIEW.md. The OWNER exception permits **at most ten independent review attempts per night task**, including failed and backup attempts across fixes, PR splits and sessions. Log exact revisions, reviewers, counts and dispositions outside the diff. Stop early at zero P0/P1/P2 on the final diff. Two consecutive blockers with the same architectural cause require a pause and owner decision. Stop unresolved work at the cap and report it. No self-review substitution.
- Handoff per issue includes PR, reviewed SHA, CI and evidence, preview or limitation, pending approvals, remaining device checks and rollback. Distinguish offline coverage, Stage proof and provider acceptance. No implied acceptance from a green CI result.
