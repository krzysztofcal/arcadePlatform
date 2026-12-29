# Feature Specification: Runtime feature switches (#1324)

**Issue**: #1324 · **Builds on**: pilot #1589 (`private.feature_switches`, `poker_table_photos`) · **Date**: 2026-12-21

## Summary
Release once, then turn selected features on or off in Production and Stage without a WWW Candidate/Publish.
The OWNER approves every change in GitHub; each change is read back and recorded in an audit history.

## OWNER decisions (2026-12-21)
- D1 Runtime-switchable now: **poker table photos** (existing pilot), **Play sales**, **XP leaderboard**, **public profiles**.
- D2 **Every new user-facing feature ships behind a runtime switch by default** (repository rule).
- D3 Out of scope: financial fences (CH, ledger, retention, table fence, bot refill), account deletion, auth/WS mint,
  game settings that already have their own tables (Sit & Go, missions, achievements) — they keep their procedures.

## User stories
1. **P1** As the OWNER, I flip an allowlisted switch on Stage or Production from Termux with one command plus one
   GitHub approval, and see the value before and after.
2. **P1** As a player, the feature appears or disappears within ~30 s of the change, with no release.
3. **P1** As the OWNER, a release can still hard-disable a feature (environment variable ceiling), and a database
   problem never turns a feature on.
4. **P2** As an agent, I can request a switch change (dispatch) but never approve it.

## Functional requirements
- FR-001 Effective state = environment ceiling (unchanged current rules per feature) **AND** database switch.
  Missing row, read error, timeout or malformed value = off for that feature (fail closed).
- FR-002 Switch names (fixed allowlist): `poker_table_photos`, `play_sales`, `xp_leaderboard`, `public_profiles`.
- FR-003 The migration inserts the new rows as `enabled = true` so nothing changes at install time in any
  environment (the environment ceiling keeps today's behaviour); history gets an initial row per switch.
- FR-004 One shared cached reader serves all switches: one SQL read of all rows per function instance per 30 s,
  concurrent misses coalesced; no request input selects a switch name.
- FR-005 `play_sales` only narrows: sales require env ceiling AND the existing Redis emergency stop AND the switch.
  It never enables sales the existing gates deny. Restore/status behaviour for already purchased items is unchanged.
- FR-006 Workflow "Feature Switch" (`workflow_dispatch`, main only): inputs target (`stage`|`production`),
  switch (choice), enabled (`true`|`false`), expected revision, reason (10–200 chars), confirmation phrase
  `SWITCH <target> <switch> <enabled> <expectedRevision>`. A protected job in environment `feature-switch-<target>`
  (OWNER required reviewer, main only, no admin bypass) reads the row, calls `private.set_feature_switch`, reads
  back value + revision + history in the same transaction, and writes a run summary. Stale revision / no change /
  unknown switch = fail, no retry.
- FR-007 Dispatch allowed for the OWNER and the pinned App `arcade-code-agent[bot]`; approval is always the OWNER's.
- FR-008 Docs: runbook with the Termux one-liners (dispatch + approve), the one-time OWNER environment setup, how to
  make an env-disabled Production feature runtime-switchable (set switch off first, then raise the env ceiling in a
  normal release), and the AGENTS.md rule for new features (D2). `skills.md` maps the helper and workflow.

## Success criteria
- SC-001 After a successful run the endpoint reflects the new value within 30 s, without a deploy.
- SC-002 No behaviour change at migration or code deploy time in Stage or Production.
- SC-003 At most one extra SQL read per function instance per 30 s for all switches together.

## Out of scope
Changing any env ceiling value, Netlify settings, or flipping Production switches (separate OWNER GO via the workflow).
