# Tasks: Poker Daily Missions (#798)

**Input**: [spec.md](spec.md), [plan.md](plan.md). OWNER accepted all spec defaults (2026-12-16).

**Tests**: fundamental only. Server counting and payment get behavior tests (PGlite and pure functions); claim sequencing and account isolation get behavior tests, with presentation verified on Preview; no layout snapshot tests.

Format: `[ID] [P?] [Story] Description` — `[P]` = can run in parallel (different files, no dependency).

**Implementation**: Claude Code implements and self-reviews everything (agy and Codex unavailable, OWNER 2026-12-16), one PR per phase group (A server, B client). Every Stage/Production step needs its OWNER GO.

## Phase 1: Research

- [x] T001 Done during planning: [research.md](research.md) R1–R11 (voluntary actions via `meta.source`, bots, guests, big blind, showdown, hook point, grants, day boundary, refresh, hot-path cost).

## Phase 2: Foundational (server, PR A)

- [x] T002 Migration `supabase/migrations/20261216150000_poker_daily_missions.sql`:
  - catalog, settings (enabled=false), `poker_mission_days`, `poker_mission_hands`;
  - RLS and grants; `private.poker_mission_assign(user_id, day)`;
  - catalog seed of about 10 entries across 4 kinds and 3 difficulties (easy 50, medium 100, hard 150);
  - RLS and `service_role` grants as in research R8; retention sweep for rows older than 30 days;
  - `poker_mission_all_claims` for the completion bonus;
  - account-deletion cleanup hook.
- [x] T003 [P] Register the migration in `supabase/production-migrations/manifest.json` (`forward_only`, `needs-production-equivalent`); run `node scripts/check-db-migrations.mjs`.
- [x] T004 [P] Pure module `ws-server/poker/persistence/mission-progress.mjs`: `missionDeltas({participant, auditMeta, bigBlind, voluntary})`, which returns per-kind deltas and is unit-tested for each kind, plus folded, bot, guest, timeout, split-pot and zero-payout cases.
- [x] T005 WS hook in `persisted-state-writer.mjs` after a fresh `HAND_SETTLED` insert:
  - read settings; savepoint;
  - per human voluntary participant: guard insert, assign, then update;
  - on error, roll back to the savepoint, log `klog('ws_mission_progress_failed')`, and continue.
- [x] T006 Behavior test (PGlite + real migration): a settled hand increments once, and a replayed settlement does not. A mission error leaves the settlement committed. Bots, guests and timeouts do not count. Two tables settling for the same user both count. Day boundary uses the UTC settlement time. Assignment always gives easy/medium/hard with distinct kinds.
- [x] T007 Superseded: payments go directly through `postTransaction` in `poker-missions.mjs` (plan.md → Payments); `bonus-campaigns.mjs` unchanged.
- [x] T008 `netlify/functions/poker-missions.mjs`: GET (assign and read) and POST claim (locks the day row, checks complete, unclaimed and today, pays, returns the balance); CORS, rate limit, no-store; errors as in plan.md.
- [x] T009 Behavior test (PGlite): claim pays exactly once under 2 concurrent requests; incomplete, expired, disabled and guest are refused; `all` only after 3 claims; the daily total never exceeds 400 CH.
- [x] T010 [P] Extend `tests/app-api-contract.test.mjs` with the `poker-missions` response fields (no new WS frame in v1).
- [x] T011a Stage applied `20261216150000_poker_daily_missions.sql`. WS Preview deployed and counting verified. The first claim rolled back at the campaign quota guard.
- [x] T011b Add `POKER_MISSION_REWARD` and test concurrent claims, rollback and replay snapshots against disposable PostgreSQL.
- [x] T011c Separate OWNER step before payout verification. Inspect the open PR and confirm the only pending migration is `20261216160000_poker_mission_reward.sql`. OWNER approved run 49798376596. Inspection 49799419465 verified 155 migrations and no pending files.
- [x] T011d With separate OWNER GO, claim a completed mission on the matching Stage Deploy Preview. Verified one 100 CH credit and a balanced receipt on #1567.

## Phase 3: User Story 1+2 — see and claim (client, PR B) 🎯 MVP

- [x] T012 [US1] `poker/index.html` + `poker/poker.js`: missions card in the Bonus tab (3 rows + all-three + reset countdown), loaded on Bonus-tab open, lobby focus and return from a table; guest sign-in prompt; hidden when `enabled=false`.
- [x] T013 [US2] Claim button: `ArcadeRewardFx.start(button,{amount,sound:'bonus_coins'})`, then confirm with the server balance or cancel on refusal; disable while in flight; no popups.
- [x] T014 [P] [US1] `js/i18n.js` PL/EN texts for 4 kinds, Claim/Claimed, the all-three row and the countdown (shared dictionary).
- [x] T015 [P] [US1] `poker/poker.css` one-line-per-selector styles using the shared lobby card look (#1557).
- [x] T016 [P] `js/poker-events.js`: allowlist `poker_mission_complete`, `poker_mission_claim`; `PokerAnalyticsPlugin.java` EVENTS list too (no params).
- [x] T017 Behavior test in `tests/poker-ui.behavior.test.mjs`: check duplicate submissions, confirmed payout, refusal and account changes during a claim.
- [ ] T018 Screenshots on Deploy Preview (Stage, account B) at 390×844 and 1280×800 (PL), Bonus tab with missions in progress and claimable. Verify progress bars, disabled state, guest prompt, translations and discovery in the browser.

## Phase 4: User Story 3 — discovery (P2)

- [x] T019 [US3] Bonus tab dot when a mission or all-three is claimable; "Missions 1/3" hint on the Modes tab.

## Phase 5: Production rollout

- [ ] T020 Production equivalents for both migrations (OWNER GO), then verify the switch is still off.
- [ ] T021 WS Production deploy of the merged main (OWNER GO).
- [ ] T022 WWW Candidate and Publish (OWNER GO).
- [ ] T023 Enable missions in Production (OWNER GO) and smoke with an OWNER test account.
- [ ] T024 Next Android Release (`track=alpha`) to ship the client in the APK; remind about the excluded markets.
- [ ] T025 After 14 days: GA4 check against SC-003/SC-004 and a short report to the OWNER.

## Dependencies

- T002 → T005, T006, T008, T009; T007 → T008.
- PR A (T002–T011d) before PR B can be tested end-to-end. PR B can be built in parallel against a fixture (T012–T017).
- Production (Phase 5) only after Stage QA of A+B.
