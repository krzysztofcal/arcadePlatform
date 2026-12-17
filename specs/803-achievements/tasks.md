# Tasks: Poker Achievements (#803)

**Input**: [spec.md](spec.md), [research.md](research.md), [plan.md](plan.md). Implementation by Claude Code; every PR reviewed by Codex (`codex-review`) plus Claude self-review; fundamental tests only. Each Stage/Production step needs its OWNER GO.

## Phase 1: Research
- [x] T001 Done in planning — [research.md](research.md) R1–R10.

## Phase 2: Server (PR A)
- [x] T002 Migration: settings (off), catalog (15, with server texts for hidden entries), stats, achievements, hand guard, `poker_achievement_record_hand`; RLS/`service_role`; FK cascade; production manifest entry; `check-db-migrations`.
- [x] T003 [P] Pure `achievementHandFacts` with unit tests: showdown win per category; Royal (10-A suited) vs Straight Flush incl. the A-2-3-4-5 wheel; high-card win; split pot with net zero still a showdown win; side-pot win with a negative net still a won pot; folded/lost/returned-bet cases; big pot from a single pot share incl. split pot, side pot and invalid big blind (0).
- [x] T004 `recordAchievementProgress` + hook after `recordMissionProgress`; log policy class (ERROR); savepoint; back-off only on missing schema (42P01/42883).
- [x] T005 PGlite behavior test on the real migration: counters once per hand (replay ignored), unlock once (Royal also unlocks Straight Flush), unlocked_at equals the hand's settledAt when written later (settledAt ≠ SQL time), hands with only timeout/bot actions ignored, a manual fold counts as played, guests ignored, achievement error never fails the transaction and does not pause later hands, disabled = no-op.
- [x] T006 `poker-achievements` GET/POST + bankroll milestones on read (incl. threshold crossed then lost before read); `profile-public` additive fields (list and count both exclude `kind = 'bankroll'`; test a profile with both private and public unlocks; unlocked hidden items carry `icon`); endpoint tests (auth, strict body, hidden locked items are anonymous, seen only for listed codes, no table/hand refs public).
- [x] T007 [P] Extend `tests/app-api-contract.test.mjs`.
- [ ] T008 Codex review + self-review; PR A; OWNER GO → DB Stage Apply → WS Preview → enable on Stage → wait 60 s → non-financial API/UI QA → **STOP** for a separate OWNER GO before any gameplay smoke (JOIN/buy-in) → measure p95 settlement disabled vs enabled (SC-002), waiting 60 s after each switch change before sampling; stop on exceed.

## Phase 3: Client (PR B)
- [x] T009 `js/achievements.js` shared renderer; PL/EN texts. Icons, names and descriptions come from the API in the request language (hidden ones only after unlock), so the client needs no catalog map.
- [x] T010 Account card (count, grid, New marks, seen POST); public-profile strip.
- [x] T011 Manual verification and screenshots 390×844 and 1280×800 on Stage preview (no new UI rendering tests, REVIEW.md §5; server/contract tests cover behaviour). Done 2026-12-16 on Deploy Preview 1586 (Stage, switch already on), account B: Account 3/15, 15 tiles, one seen POST on first view and none on the next; public profile shows 2 (bankroll stays private).
- [x] T012 Codex review (2 rounds, 0 P1/P2); PR B.

## Phase 4: Production rollout (each with OWNER GO)
- [ ] T013 Production migration equivalent; verify off.
- [ ] T014 WS Production deploy.
- [ ] T015 WWW Candidate + Publish.
- [ ] T016 Enable; wait 60 s; Production smoke only with an OWNER-authorized account and scope (reading achievements; gameplay only with explicit GO).
- [ ] T017 Next Android Release (track=alpha); excluded-markets reminder.
- [ ] T018 After 14 days: GA4 check vs SC-003; short report.

## Dependencies
T002 → T004/T005/T006; T003 → T004; PR A before PR B end-to-end; Phase 4 after Stage QA of A+B. Coordinate with Codex if #798 rollout touches `persisted-state-writer.mjs` at the same time.
