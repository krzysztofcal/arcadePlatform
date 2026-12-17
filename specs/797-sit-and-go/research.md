# Research: Scheduled Sit & Go (#797)

Technical decisions are made here by the agent; the OWNER decides only the product questions in spec.md. Checked on `main` (2026-12-17).

## What exists and is reused
- **One authoritative engine** in the WS server (`ws-server/poker/engine/poker-engine.mjs`, reducer, settlement). Blinds are read from the table state per hand (`stakes.sb/bb`), so a blind level change is a state update between hands.
- **Hand settlement on WS moves only table stacks**; CH moves through the ledger only at buy-in (`TABLE_BUY_IN` → ESCROW `POKER_TABLE:<id>`) and cash-out (`TABLE_CASH_OUT`), see `ws-server/poker/persistence/chips-ledger.mjs`. Tournament chips can live in the same stacks while CH sits in a tournament escrow.
- **Bots**: continuous bot tables (`ws-server/poker/runtime/continuous-bot-table-*.mjs`) create managed tables, seat bots funded from `POKER_BOT_BANKROLL` (`20260810100000_poker_bot_bankroll.sql`, hourly refill) and drive them with the accepted autoplay adapter.
- **Absence handling today** (cash tables): missed turns lead to `pendingAutoSitOut` → `sitOutByUserId`, and inactivity ejection; the engine **excludes sat-out members from the next hand** (`poker-engine.mjs:97`). This must not apply to tournaments (R4).
- **Lobby**: WS `lobby_snapshot`; the Modes tab has Sit & Go art (`poker/assets/lobby/sitgo-v2.webp`, Coming soon tile from #1069).
- **Notifications** (#802) are client-side, built from server data.
- **Missions/achievements** record a settled hand through `private.poker_record_settled_hand` (#1580).
- **Release gate**: `infra/vps/ws-restart-gate.mjs` (presence keys `humanSeatsOpen`, `closedWithEscrow`) and the new-hands hold (`ws-server/poker/runtime/new-hands-hold.mjs`).

## R1 — Data model
- `public.poker_tournaments(id, slot_at, table_index, kind='SIT_AND_GO', registration_opens_at, state, rules jsonb, table_id, result jsonb, created_at, started_at, finished_at, cancel_reason, unique(kind, slot_at, table_index), unique(id, kind, slot_at))`; the second unique key backs the composite foreign key from entries. Each row is one independent 6-seat Sit & Go with its own escrow `POKER_TOURNAMENT:<id>`; parallel tables of one slot (Q9) are sibling rows with `table_index` 0, 1, 2…
- `rules` is an **immutable snapshot** taken when the row is created: entry, seats, starting stack, blind schedule, prize split, time limit. Registration display, funding, play, payout and recovery read only this snapshot; changing settings affects later slots only.
- `public.poker_tournament_entries(id, tournament_id, participant_id uuid, user_id uuid null references auth.users on delete set null, bot_id, is_bot, attempt int, state ('ACTIVE','REFUNDED'), entry_tx_key, refund_tx_key, seat_no, start_stack, place, eliminated_hand_id, prize_ch, prize_tx_key, account_deleted bool)`.
  - `participant_id` is a stable anonymous id kept after account deletion, so results and payouts remain reproducible without personal data.
  - Entries also store `slot_at` and `kind`, tied to the tournament by a composite foreign key `(tournament_id, kind, slot_at) → poker_tournaments(id, kind, slot_at)`, so a unique partial index `(kind, slot_at, user_id) where state='ACTIVE'` holds across sibling tables and two devices cannot register twice for one slot.
- `private.tournament_settings(singleton, enabled=false, cycle_minutes, registration_minutes, start_grace_seconds, rules_template jsonb)`.
- `poker_tables.lifecycle_kind` gains `'TOURNAMENT'`.
- RLS on, `service_role` only.

## R2 — Locking and time
- All operations on one slot take `pg_advisory_xact_lock(hashtextextended('tournament-slot:' || kind || ':' || extract(epoch from slot_at)::bigint, 0))` (a bigint key from the kind and the slot time as Unix seconds, independent of the session time zone) and then the row lock of the tournament(s) involved: register, unregister, start, cancel, deletion hook, drain. After all locks are held, the operation reads `clock_timestamp()` once into a local variable and uses it against `registration_opens_at` and `slot_at` (not `statement_timestamp()`, which would be the time before waiting for the lock):
  - register/unregister only while `registration_opens_at ≤ now < slot_at` and state `REGISTERING`;
  - start only when `now ≥ slot_at`.
  So a scheduler that runs a few seconds late cannot let anyone register after the start, and unregister and start cannot interleave.

## R3 — Registration and money
- Netlify function `poker-tournaments`: `GET` (public summary of the next slot; with a JWT also the caller's own registration and current tournament), `POST register|unregister`. Request idempotency key from the client per attempt; per-user rate limit.
- **Request keys**: every register/unregister carries a client request key stored in `poker_tournament_requests(user_id, request_key, operation, entry_id, result, created_at, primary key(user_id, request_key))`, written in the same transaction. A repeated key returns the stored result and never starts a new attempt; unregister names the entry id it cancels, so an old unregister cannot cancel a newer registration.
- **Register** (inside R2 locks): the persisted new-hands hold must be off (registration is refused during `hold` and `drain`, also for slots opened earlier); caller active, not `RESTRICTED`, balance ≥ entry, no `ACTIVE` entry in this slot, not seated in a running tournament (Q12). Picks the first sibling tournament of the slot with a free seat, creating the next `table_index` row (with the same rules snapshot) if all are full. Posts ledger `TOURNAMENT_ENTRY` USER → ESCROW `POKER_TOURNAMENT:<id>` with key `tournament-entry:<id>:<participant>:<attempt>`; inserts the entry. Repeating the same request returns the same result.
- **Unregister**: `TOURNAMENT_REFUND` with key `tournament-refund:<id>:<participant>:<attempt>`; entry `REFUNDED`. Registering again before the start (Q11) creates `attempt+1` with a new entry fee.
- New ledger tx types `TOURNAMENT_ENTRY`, `TOURNAMENT_REFUND`, `TOURNAMENT_PRIZE`, used only with a `POKER_TOURNAMENT:` escrow.
- **Guard in the shared ledger layer**: `TABLE_BUY_IN` / `TABLE_CASH_OUT` are refused in the same SQL transaction when the table's `lifecycle_kind = 'TOURNAMENT'` (checked in the ledger write itself, not only in the leave adapter), so close, recovery, deletion and leave paths can never convert tournament chips to CH.

## R4 — Absence, sit-out and timeouts at tournament tables
- Invariant: **every participant with chips is dealt in, posts blinds and acts**. For `TOURNAMENT` tables the missed-turn policy never creates `pendingAutoSitOut`/`sitOutByUserId` and never ejects; an absent player's turn ends with the existing turn timeout auto-action (check if possible, otherwise fold). Leave from the UI is ignored for seating (the player can only return).
- Tests cover one absent person and all people absent (bots keep playing, the tournament still ends).

## R5 — Start as one transaction
- At `slot_at`, inside the R2 locks and one DB transaction per sibling tournament:
  1. no `ACTIVE` people → `CANCELLED` (nothing to refund);
  2. if `POKER_BOT_BANKROLL` cannot fund the missing bot entries → `CANCELLED` with refunds to all people in the same transaction;
  3. otherwise post bot `TOURNAMENT_ENTRY` transactions (system source, keys `tournament-entry:<id>:bot:<seat>`), write seats and `start_stack`, create the `poker_tables` row and initial state (level 1, stacks = starting stack), set `RUNNING`.
- Only after commit does WS materialize the table from the DB (as continuous bot tables do) and notify players. A crash after commit is recovered by materializing every `RUNNING` tournament without a live table; nothing is posted twice because all keys are deterministic.
- **Overdue slots**: on every sweep (and at WS start) every non-terminal slot is checked: `REGISTERING` with `now > slot_at + start_grace_seconds` (default 120 s) → `CANCELLED (missed_start)` with refunds; `SCHEDULED` overdue → `CANCELLED`. Disabling the switch: no new slots; open `REGISTERING` slots are cancelled with refunds; `RUNNING` ones finish.

## R6 — Eliminations inside the hand's write
- The WS state writer already persists each settled hand in one transaction. For `TOURNAMENT` tables the same transaction also writes eliminations: every entry whose stack went from > 0 to 0 in this hand gets `eliminated_hand_id` and `place`, computed from the pre-hand stacks held in the same writer (larger pre-hand stack = better place; equal pre-hand stacks share the places). No eliminations are ever computed later from stacks alone.

## R7 — Ending, time limit and payout
- **Time limit**: checked only between hands. After the limit no new hand starts; the final standing is by chip count after the last completed hand; equal stacks share. So a tournament ends at most one hand after the limit.
- **Finish between hands**: the scheduler lives in the WS process, and every table already serializes its commands (hand start, actions, materialize) on one per-table command queue. The limit check that decides whether to start the next hand and the `RUNNING` → `FINISHING` transition run as commands on that same queue, so they cannot interleave. The DB update is conditional on `state = 'RUNNING'` and on the persisted table state version showing no hand in progress; the result comes from the last persisted stacks and earlier eliminations. After a WS restart the table is restored first and the same command runs, so a limit that passed during the restart still ends the tournament.
- **Finish**: in the transaction that persists the final hand (one player left, or the limit reached), the tournament becomes `FINISHING` with an immutable `result` (place and prize per entry, including shared-place splits).
- **Payout** (separate transaction, retried by the sweep until done): one `TOURNAMENT_PRIZE` per paid entry with key `tournament-prize:<id>:<participant>`; escrow must end at exactly 0, asserted in the same transaction; state `FINISHED`. Shared places: the combined prizes of the shared places are split by integer division; the whole remainder (whatever its size) goes to the participant with the lowest seat number among them, so the sum always equals the combined prizes.
- **Close**: after `FINISHED` the sweep closes the table idempotently (also after a crash).
- Prize of a deleted account and the remainder rules follow Q13.

## R8 — Release gate and maintenance
- The new-hands hold must let running tournaments finish: `TOURNAMENT` tables are exempt from the hold for new hands **while their tournament is `RUNNING`**. While the hold is in `hold` or `drain`, the scheduler opens no registration and starts no slot (checked under the slot lock against the persisted hold state); entering `drain` also cancels every `REGISTERING` slot with refunds. Scheduling resumes when the hold is removed after the release (`resume`).
- The gate gets a third presence key `tournamentsUnsettled` (count of `RUNNING`, `FINISHING` and tables not yet closed). `prepare` waits for it like other transient work and **STOPs** the release with `tournaments_running` if it is not 0 within its window. The OWNER retries later; the time limit bounds the wait to about 45 minutes. This is a change to `infra/vps/ws-restart-gate.mjs`, reviewed as part of PR A.
- WS crash during play: tables restore from persisted state like cash tables; the sweep resumes `RUNNING` / `FINISHING` / close from the DB.

## R9 — Account deletion and moderation
- The deletion worker calls a tournament hook under the slot locks: `REGISTERING` → refund and mark the entry refunded; `RUNNING` → `account_deleted=true` (the seat keeps playing by timeout auto-actions until it busts; no prize, Q13); `FINISHING` before payout → the entry is marked `account_deleted` under the slot lock, and the payout transaction (which takes the same lock) pays that participant's immutable prize to `POKER_BOT_BANKROLL` instead (Q13), so the escrow still reaches 0 and places do not change; `FINISHED` → nothing to move. `user_id` is then set null by the FK; `participant_id` keeps results reproducible. A deleted account cannot register again (the account guard refuses first).
- Restricted access class cannot register (bots present).

## R10 — Live state to clients
- WS `lobby_snapshot` gains an additive `tournaments` field (next slot, `slot_at` as server time, registered count, entry, pool, my registration). Old clients ignore it.
- At start, registered people get `tournament_started {tableId}` on their connections; others see "Return to table" on the lobby card.
- Arcade Hub (`index.html`): public summary from `GET poker-tournaments` (15 s cache, no personal data) plus, when signed in, the authenticated `GET` for the caller's own status, so a registered player sees "Your tournament starts in 1:00" on any device.

## R11 — Missions and achievements
- Tournament hands go through `poker_record_settled_hand` with `tournament: true`; facts based on CH amounts (big pot, net results) are skipped for them (Q7).

## R12 — Metrics (SC-003)
- Read-only SQL on Production, aggregates only: per day, unique people who played ≥ 1 tournament hand ÷ unique people who played ≥ 1 hand anywhere; and, for people whose first tournament falls in the first 7 days of the 14-day window (so each has a full 7 days of observation), the share who play a second one within 7 days. Registrations without a played hand are counted separately. No ids leave the database; nothing goes to GA4.

## R13 — Stage QA and money gates
- PR A and B are tested with fundamental tests locally (PGlite/disposable Postgres) without Stage money. **Stage QA that registers, plays and pays tournaments with smoke accounts moves CH and needs a separate OWNER GO** before the first funded step; non-financial checks (lobby card, countdown, Hub strip) can run first.

## Size estimate and phases
About 6–8 agent days:
1. **Engine and money** (≈3 days): migration, scheduler, registration API, tournament mode (blinds, no sit-out, eliminations in the hand write, time limit), payout, ledger guard, release-gate key, tests including crashes and double requests.
2. **Lobby, Hub and announcements** (≈2 days).
3. **Stage QA** (≈1–2 days, funded part after OWNER GO).
Each phase is a separate PR; the switch stays off until the OWNER enables it.
