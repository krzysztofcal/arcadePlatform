# Tasks: Poker Achievements (#803)

**Input**: [spec.md](spec.md), [research.md](research.md), [plan.md](plan.md). Implementation by Claude Code; every PR reviewed by Codex (`codex-review`) plus Claude self-review; fundamental tests only. Each Stage/Production step needs its OWNER GO.

## Phase 1: Research
- [x] T001 Done in planning — [research.md](research.md) R1–R10.

## Phase 2: Server (PR A)
- [ ] T002 Migration: settings (off), catalog (16), stats, achievements, hand guard, `poker_achievement_record_hand`; RLS/`service_role`; FK cascade; production manifest entry; `check-db-migrations`.
- [ ] T003 [P] Pure `achievementHandFacts` with unit tests: showdown win per category, Royal vs Straight Flush, high-card win, 7-2 win (showdown and all-folded), folded/lost/returned-bet cases, big pot ≥ 50 BB.
- [ ] T004 `recordAchievementProgress` + hook after `recordMissionProgress`; log policy class; savepoint + 60 s back-off.
- [ ] T005 PGlite behavior test on the real migration: counters once per hand (replay ignored), unlock once, bots/timeouts/guests ignored, achievement error never fails the transaction, disabled = no-op.
- [ ] T006 `poker-achievements` GET/POST + bankroll milestones on read; `profile-public` additive fields; endpoint tests (auth, strict body, hidden items never leak names/conditions, no table/hand refs public).
- [ ] T007 [P] Extend `tests/app-api-contract.test.mjs`.
- [ ] T008 Codex review + self-review; PR A; OWNER GO → DB Stage Apply → WS Preview → enable on Stage → Stage QA.

## Phase 3: Client (PR B)
- [ ] T009 `js/achievements.js` shared renderer + icon map; PL/EN texts.
- [ ] T010 Account card (count, grid, New marks, seen POST); public-profile strip.
- [ ] T011 Behavior test (render from fixture, hidden items masked, seen call once); screenshots 390×844 and 1280×800 on Stage preview.
- [ ] T012 Codex review; PR B.

## Phase 4: Production rollout (each with OWNER GO)
- [ ] T013 Production migration equivalent; verify off.
- [ ] T014 WS Production deploy.
- [ ] T015 WWW Candidate + Publish.
- [ ] T016 Enable; smoke with an OWNER test account.
- [ ] T017 Next Android Release (track=alpha); excluded-markets reminder.
- [ ] T018 After 14 days: GA4 check vs SC-003; short report.

## Dependencies
T002 → T004/T005/T006; T003 → T004; PR A before PR B end-to-end; Phase 4 after Stage QA of A+B. Coordinate with Codex if #798 rollout touches `persisted-state-writer.mjs` at the same time.
