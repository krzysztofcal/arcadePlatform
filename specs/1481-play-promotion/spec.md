# #1481 · Publish a previously tested Android update
17 December 2026 · Product decisions 3.1–3.3

## User stories and acceptance
1. **US1 · P1 · Review a release.** The owner sees the exact accepted build, current public version, distribution scope, evidence of testing and PL/EN release notes from a phone. An unverified build or unavailable public access gives a specific stop reason.
2. **US2 · P1 · Decide and verify.** Only after explicit authorization for the request and a protected owner approval may a future update go to all eligible users in existing markets. Google review, a hold for publication and actual availability remain distinguishable.

## Requirements
- FR1. Use the same signed bundle accepted on Internal under the Production package. No rebuild or upload, no substitution of a newer build or automatic promotion of Alpha.
- FR2. First public launch stays in #1140. Before eligibility, provide a rehearsal and checklist. Do not start a public edit to test access.
- FR3. Each subsequent update targets 100% in existing eligible territories. No new markets, gradual rollout, forced publication, automatic rollback or commercial changes.
- FR4. Do not submit unrelated pending changes. After an uncertain response, verify first and stop if there is doubt. Keep a mobile recovery procedure.

## Success and limits
A clean synthetic update uses one existing version and one commit. Wrong version, pending reviews, insufficient authority and first launch cannot publish. No real Play operations during implementation. Live proof remains a later release gate.
