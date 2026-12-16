# Tasks: Poker Daily Missions (#798)

**Input**: [spec.md](spec.md), [plan.md](plan.md). OWNER accepted all spec defaults (2026-12-16).

**Tests**: fundamental only. Server counting and payment get behavior tests (PGlite and pure functions); the UI gets one render/claim behavior test plus screenshots; no layout snapshot tests.

Format: `[ID] [P?] [Story] Description` — `[P]` = can run in parallel (different files, no dependency).

**Implementation**: Claude Code implements and self-reviews everything (agy and Codex unavailable, OWNER 2026-12-16), one PR per phase group (A server, B client). Every Stage/Production step needs its OWNER GO.

## Phase 1: Research (blocking)

- [ ] T001 Confirm in code and write the findings into plan.md "Unknowns":
  - (a) how a timeout auto-fold differs from a voluntary action in accepted-action audits and reducer state;
  - (b) how bots are identified at settlement;
  - (c) where the big blind sits in `persistedState` at settlement;
  - (d) how guests are identified there;
  - (e) the WS DB role name for grants.

## Phase 2: Foundational (server, PR A)

- [ ] T002 Migration `supabase/migrations/<ts>_poker_daily_missions.sql`:
  - catalog, settings (enabled=false), `poker_mission_days`, `poker_mission_hands`;
  - RLS and grants; `private.poker_mission_assign(user_id, day)`;
  - catalog seed of about 10 entries across 4 kinds and 3 difficulties (easy 50, medium 100, hard 150);
  - grants for the WS role (plan.md); retention sweep for rows older than 30 days;
  - `poker-mission` campaign row (type `poker_mission`, status active);
  - account-deletion cleanup hook.
- [ ] T003 [P] Register the migration in `supabase/production-migrations/manifest.json` (`forward_only`, `needs-production-equivalent`); run `node scripts/check-db-migrations.mjs`.
- [ ] T004 [P] Pure module `ws-server/poker/persistence/mission-progress.mjs`: `missionDeltas({participant, auditMeta, bigBlind, voluntary})`, which returns per-kind deltas and is unit-tested for each kind, plus folded, bot, guest, timeout, split-pot and zero-payout cases.
- [ ] T005 WS hook in `persisted-state-writer.mjs` after a fresh `HAND_SETTLED` insert:
  - read settings; savepoint;
  - per human voluntary participant: guard insert, assign, then update;
  - on error, roll back to the savepoint, log `klog('ws_mission_progress_failed')`, and continue.
- [ ] T006 Behavior test (PGlite + real migration): a settled hand increments once, and a replayed settlement does not. A mission error leaves the settlement committed. Bots, guests and timeouts do not count. Two tables settling for the same user both count. Day boundary uses the UTC settlement time. Assignment always gives easy/medium/hard with distinct kinds.
- [ ] T007 `netlify/functions/_shared/bonus-campaigns.mjs`: support `poker_mission` with slot claim periods (`<day>:<slot>`, `<day>:all`) and idempotency key `poker-mission:<user>:<day>:<slot>`.
- [ ] T008 `netlify/functions/poker-missions.mjs`: GET (assign and read) and POST claim (locks the day row, checks complete, unclaimed and today, pays, returns the balance); CORS, rate limit, no-store; errors as in plan.md.
- [ ] T009 Behavior test (PGlite): claim pays exactly once under 2 concurrent requests; incomplete, expired, disabled and guest are refused; `all` only after 3 claims; the daily total never exceeds 400 CH.
- [ ] T010 [P] Extend `tests/app-api-contract.test.mjs` with the `poker-missions` response fields (no new WS frame in v1).
- [ ] T011 Gate PR A: tests, Claude self-review against REVIEW.md (state in the PR that no independent AI reviewer was available), egress note in the PR. Then OWNER GO: DB Stage Apply, WS Preview deploy, enable the switch on Stage only, and Stage QA with smoke account B (non-financial: play hands at a free/low tier, claim the mission reward; mission CH is a bonus, not a purchase).

## Phase 3: User Story 1+2 — see and claim (client, PR B) 🎯 MVP

- [ ] T012 [US1] `poker/index.html` + `poker/poker.js`: missions card in the Bonus tab (3 rows + all-three + reset countdown), loaded on Bonus-tab open, lobby focus and return from a table; guest sign-in prompt; hidden when `enabled=false`.
- [ ] T013 [US2] Claim button: `ArcadeRewardFx.start(button,{amount,sound:'bonus_coins'})`, then confirm with the server balance or cancel on refusal; disable while in flight; no popups.
- [ ] T014 [P] [US1] `js/i18n.js` PL/EN texts for 4 kinds, Claim/Claimed, the all-three row and the countdown (shared dictionary).
- [ ] T015 [P] [US1] `poker/poker.css` one-line-per-selector styles using the shared lobby card look (#1557).
- [ ] T016 [P] `js/poker-events.js`: allowlist `poker_mission_complete`, `poker_mission_claim`; `PokerAnalyticsPlugin.java` EVENTS list too (no params).
- [ ] T017 Behavior test in `tests/poker-ui.behavior.test.mjs`: renders 3 missions from a fixture, claim confirms with the balance, refusal cancels, disabled hides.
- [ ] T018 Screenshots on Deploy Preview (Stage, account B) at 390×844 and 1280×800 (PL), Bonus tab with missions in progress and claimable.

## Phase 4: User Story 3 — discovery (P2)

- [ ] T019 [US3] Bonus tab dot when a mission or all-three is claimable; "Missions 1/3" hint on the Modes tab.

## Phase 5: Production rollout

- [ ] T020 Production migration equivalent (OWNER GO), then verify the switch is still off.
- [ ] T021 WS Production deploy of the merged main (OWNER GO).
- [ ] T022 WWW Candidate and Publish (OWNER GO).
- [ ] T023 Enable missions in Production (OWNER GO) and smoke with an OWNER test account.
- [ ] T024 Next Android Release (`track=alpha`) to ship the client in the APK; remind about the excluded markets.
- [ ] T025 After 14 days: GA4 check against SC-003/SC-004 and a short report to the OWNER.

## Dependencies

- T001 → T002/T004/T005; T002 → T005, T006, T008, T009; T007 → T008.
- PR A (T002–T011) before PR B can be tested end-to-end. PR B can be built in parallel against a fixture (T012–T017).
- Production (Phase 5) only after Stage QA of A+B.
