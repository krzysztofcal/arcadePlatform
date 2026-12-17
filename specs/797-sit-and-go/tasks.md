# Tasks: Scheduled Sit & Go (#797)

## PR A1 — data and money (Claude)
- [ ] T001 Pure domain module `shared/poker-domain/tournament.mjs`: rules validation, level at elapsed time, places from pre-hand stacks (ties share), prize allocation (integer split, remainder to lowest seat), next slot time. Fundamental tests.
- [ ] T002 Migration: `poker_tournaments`, `poker_tournament_entries`, `poker_tournament_requests`, `private.tournament_settings` (off, seeded rules), tx types `TOURNAMENT_ENTRY|REFUND|PRIZE`, `lifecycle_kind 'TOURNAMENT'`, RLS/service_role, production manifest entry, `check-db-migrations`.
- [ ] T003 SQL/JS helpers under the slot lock: ensure slot, register, unregister (request keys), cancel with refunds, start (bot funding, seats, table row), finish result, payout, close marker. Tests on PGlite including double requests and concurrent register/unregister/start.
- [ ] T004 Ledger guard: refuse `TABLE_BUY_IN`/`TABLE_CASH_OUT` for `TOURNAMENT` tables in the shared ledger write. Test.
- [ ] T005 Codex review; PR A1.

## PR A2 — runtime (Claude)
- [ ] T006 WS scheduler sweep (ensure/open/start/cancel overdue, hold/drain aware) and materialization after start.
- [ ] T007 Tournament table mode: level changes between hands, no sit-out/ejection, timeout auto-actions, eliminations written with the settled hand, time limit, finish/payout/close recovery; `tournament` in table snapshots; `tournament_event` frames.
- [ ] T008 Netlify `poker-tournaments` (GET public/me, POST register/unregister); lobby_snapshot `tournaments`; `tournament_started`.
- [ ] T009 Release gate key `tournamentsUnsettled`; hold exemption for running tournaments; drain cancels registrations.
- [ ] T010 Missions/achievements flag for tournament hands.
- [ ] T011 Tests incl. WS restart mid-tournament and payout recovery; Codex review; PR A2.

## PR B — client (Codex, parallel, contract in plan.md)
- [ ] T012 Lobby card with countdown/register/unregister; Arcade Hub strip; table tournament bar, banners, result screen; notifications category; dealer lines; PL/EN.

## Rollout (each with OWNER GO)
- [ ] T013 Stage DB apply; WS Preview; non-financial Stage checks.
- [ ] T014 Funded Stage QA (separate OWNER GO).
- [ ] T015 Production migration equivalent; WS release; WWW release; enable.
