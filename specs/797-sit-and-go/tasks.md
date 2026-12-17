# Tasks: Scheduled Sit & Go (#797)

## PR A1 — data and money (Claude)
- [x] T001 Pure domain module `shared/poker-domain/tournament.mjs`: rules validation, level at elapsed time, places from pre-hand stacks (ties share), prize allocation (integer split, remainder to lowest seat), next slot time. Fundamental tests.
- [x] T002 Migration: `poker_tournaments`, `poker_tournament_entries`, `poker_tournament_requests`, `private.tournament_settings` (off, seeded rules), tx types `TOURNAMENT_ENTRY|REFUND|PRIZE`, `lifecycle_kind 'TOURNAMENT'`, RLS/service_role, production manifest entry, `check-db-migrations`.
- [x] T003 Helpers under the slot lock in `netlify/functions/_shared/poker-tournaments.mjs`: ensure slot, register, unregister (request keys), cancel with refunds, payout from the immutable result, summary. PGlite tests with a balance-checking ledger double; strict shapes tested on the real ledger validator. **Start (bot funding, seats, table row) and finish moved to PR A2**, where they are written together with the WS table materialization.
- [x] T004 Ledger guard: tournament tx types only with strict two-entry shapes against a `POKER_TOURNAMENT:` escrow; cash types refused on tournament escrows (Netlify and WS ledgers); tournament tables get no `POKER_TABLE:` escrow. Tests.
- [x] T005 Codex review; PR A1 (#1597, then brought to main).

## PR A2 — runtime (Claude)
- [x] T006 Start transaction: under the slot lock, fund bot entries from `POKER_BOT_BANKROLL`, write seats and start stacks, create the `TOURNAMENT` table (no `POKER_TABLE` escrow) and state, set `RUNNING`; any failure rolls the whole start back; after `start_grace_seconds` without a successful start the slot is cancelled with refunds (each parallel table is started or cancelled on its own with `cancelTournament`; `cancelSlot` only for maintenance and switch-off). WS scheduler sweep (ensure/open/start/cancel overdue, hold/drain aware) and materialization after commit.
- [x] T007 Tournament table mode: level changes between hands, no sit-out/ejection, timeout auto-actions, eliminations written with the settled hand, time limit, finish/payout/close recovery; `tournament` in table snapshots; `tournament_event` frames.
- [x] T008 Netlify `poker-tournaments` exactly per the contract (caching, auth, errors); lobby_snapshot `tournaments`; `tournament_started`; entrant seat recognition on join/resume, refusal of cash join/rebuy with `tournament_table`.
- [x] T009 Release hold: running tournament tables are exempt from the new-hands hold; while the hold is on, registration is paused in `tournament_runtime` and pending slots are cancelled with refunds. **The release gate script is unchanged**: an open tournament table already blocks a release (human seats, and its empty cash escrow vs. chips in play), so a release waits for running tournaments without re-installing the root-owned gate.
- [x] T010 Missions/achievements flag for tournament hands.
- [x] T010a Call `handleTournamentAccountDeletion` (A1: refund while not started, even after the start time; mark `account_deleted` while running/finishing) from the deletion worker before the account row is released; tests for races with start and payout.
- [x] T011 Tests incl. WS restart mid-tournament and payout recovery; Codex review; PR A2.

## PR B — client (Claude, contract in plan.md)
- [x] T012 Per the contract: lobby card (countdown, register/unregister with request keys, errors), Arcade Hub strip (HTTP, refresh every 15 s while visible), cash-table leave dialog at start, table tournament bar, banners and dealer lines per `tournament_event`, result screen from `finished` or `me.lastResult`, notifications category, PL/EN.

- [x] T012a Dealer voice lines (Kokoro): "Blinds are going up", "We are on the bubble", "Final two", "We have a winner" with `mobile/poker/audio/build-dealer-voice.mjs` and the table cue map. Android plays accepted events once. WWW keeps the banner text.

## Rollout (each with OWNER GO)
- [ ] T013 Stage DB apply; WS Preview; non-financial Stage checks.
- [ ] T014 Funded Stage QA (separate OWNER GO).
- [ ] T015 Production migration equivalent; WS release; WWW release; enable.

## Notes from PR A2
- Tournament tables get an **empty** `POKER_TABLE:<id>` escrow (balance 0). Cash buy-in/cash-out stay impossible (both ledgers check the table kind); the escrow exists so account deletion and restart checks treat the table like any other.
- Closing a tournament table clears its chips from the table state and seats (`HAND_DONE`, no hand, `stacks:{}`, seats INACTIVE 0); the result lives in the tournament rows.
- Account deletion: the poker step calls `handleTournamentAccountDeletion`, never calls Leave on a tournament table, and waits up to 60 minutes for it to close.
- The janitor and stale-seat sweeps leave tournament tables to the tournament runtime.

## Notes from PR B
- One shared script `js/poker-sitgo.js` (lobby card, Arcade Hub strip via `js/home-sitgo.js`, table bar, banners, result and start dialogs as native `<dialog>`), styles in `css/poker-sitgo.css`.
- The start dialog on a cash table follows the live `tournament_started` frame; after a reconnect the player finds the tournament through the lobby card or the notice (`me.activeTournament`).
- Tournament tables: no auto-join for spectators, no Leave, no rebuy panel; Leave from a cash table can continue to the tournament table.

## Table experience
- [x] T016 [C1] Compact panel, schedule and responsive tool placement in js/poker-sitgo.js and css/poker-sitgo.css.
- [x] T017 [C2] Reserve seats in netlify/functions/_shared/poker-tournaments.mjs and present both actions and waiting mode in poker/poker-v2.js and js/poker-sitgo.js.
- [x] T018 [C3] Synchronize final countdown and cues in js/poker-sitgo.js.
- [x] T019 [C4] Publish settled placements in ws-server/poker/runtime/tournament-runtime.mjs and render ceremony and podium in js/poker-sitgo.js.
- [ ] T020 Verify responsive views and reconnection on authorized Preview, including device audio and funded cases under separate GO.
