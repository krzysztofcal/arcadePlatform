# Research: Poker Daily Missions (#798)

Done during planning (Spec Kit Phase 0) on 2026-12-16, against `main` at `d842d80f`. Each item records the decision, the evidence in code and the alternatives considered.

## R1. Voluntary action vs timeout auto-fold vs bot action

- **Decision**: a participant counts for a hand only if `public.poker_actions` holds at least one accepted action (`FOLD`, `CHECK`, `CALL`, `BET`, `RAISE`, `ALL_IN`) by that user in that hand with `meta->>'source' = 'human'`.
- **Evidence**: every accepted action is audited by `maybeWriteAcceptedActionAudit` (`ws-server/poker/persistence/persisted-state-writer.mjs`) with `meta.source`:
  - `human` from `handlers/act.mjs:126`;
  - `timeout` from `handlers/turn-timeout.mjs:49` (request IDs `timeout:<table>:<hand>:…`);
  - `bot_autoplay` from `runtime/accepted-bot-autoplay-adapter.mjs:887`.
- **Query cost**: one statement per settled hand, using the existing index `poker_actions_table_id_hand_id_created_at_idx (table_id, hand_id, created_at)`:
  `select distinct user_id from public.poker_actions where table_id=$1 and hand_id=$2 and action_type in (…) and meta->>'source'='human'`.
  It scans only that hand's rows (tens of rows).
- **Alternatives rejected**:
  - A new in-memory flag in reducer state: it changes the authoritative game state shape and is lost on restart.
  - Counting every participant: it would reward AFK and timeout farming.

## R2. Bots

- **Decision**: no separate bot check is needed. Bot actions are audited with `source = 'bot_autoplay'`, so R1 already excludes bots. As defence in depth, the counter also requires that the user owns a regular chips account (R4).
- **Evidence**: `accepted-bot-autoplay-adapter.mjs:886-887`; bot-safety actions use `bot-timeout-safety:` request IDs (`server.mjs:4033`).

## R3. Big blind for the "big pot" mission

- **Decision**: read `public.poker_tables.stakes->>'bb'` for the settled table, one row by primary key, in the same transaction. `buy_in` is on the same row if ever needed.
- **Evidence**: `supabase/migrations/20260116120000_poker_tables.sql` (`stakes jsonb`), `20260808130000_poker_table_buy_in.sql`, and `table-manager.mjs:220-223` (`stakes.sb`/`stakes.bb`).
- **Alternative rejected**: reading stakes from `persistedState`, because the shape differs across state versions.

## R4. Guests

- **Decision**: guests can never reach the counter. A defensive check is still added: count only users with an active personal chips account (`public.chips_accounts` where `user_id = $1 and account_type = 'USER'`, one indexed lookup per counted participant).
- **Evidence**: guest tables use IDs `guest_table_*` with `economyMode = 'none'` (`table-manager.mjs:1398-1401`, `server.mjs:1683`). `public.poker_actions.table_id` is a `uuid` referencing `poker_tables`, so guest tables never write `HAND_SETTLED` audits.
- **Verified**: user accounts use `account_type = 'USER'` with `user_id` set (`supabase/migrations/20251219000000_chips_schema.sql:86,103`).

## R5. Showdown

- **Decision**: a hand reached showdown when the settled state has `showdown.reason = 'computed'`; `all_folded` does not count. A participant gets a showdown only if they did not fold (`participants[].folded === false`).
- **Evidence**: `shared/settlement/poker-payout.mjs:171` (`computed`) and `poker-materialize-showdown.mjs:236` (`all_folded`). `buildSettlementAuditMeta` already copies `reason`, `winners`, `payoutByUserId` and `participants` with `folded`, `contribution` and `payout`.

## R6. Win and big pot

- **Decision**:
  - `hands_won`: user is in `showdown.winners`, or is the sole non-folded player when `reason = 'all_folded'`, and `payout > 0`. Returned uncalled bets alone do not count; this is checked against `potsAwarded` in tests.
  - `big_pot`: `payout - contribution >= K × bb`.
- **Evidence**: the `participants[]` fields listed in R5; `potsAwarded` is in the audit meta.

## R7. Where to hook and how to isolate failures

- **Decision**: call the counter right after a fresh insert in `maybeWriteSettlementAudit` (when `returning id` gives a row; `alreadyApplied` skips it). The counter runs inside `tx.savepoint(...)`; on error it logs with `klog('ws_mission_progress_failed')` and the settlement continues.
- **Evidence**:
  - insert with `on conflict (table_id, hand_id) … do nothing returning id` (lines ~505-540);
  - the two call sites at lines ~1132 and ~1231;
  - the savepoint pattern is already used in `persistence/chips-ledger.mjs:437-438` (`sqlTx.savepoint(...)`).

## R8. Database role and grants

- **Decision**: follow the existing `private.profile_terms_policy` pattern: RLS on, `revoke all` from `public, anon, authenticated`, `grant … to service_role`. The WS server and Netlify both connect with `SUPABASE_DB_URL` (`ws-server/poker/persistence/sql-admin.mjs:5`, `netlify/functions/_shared/supabase-admin.mjs`). The WS already reads `private.profile_terms_policy` for Terms checks, so no new role or grant scheme is needed.

## R9. Day boundary

- **Decision**: the counter uses the database `now()` at settlement, as a UTC date. The claim uses the same UTC date and `buildClaimPeriodKey('daily')` semantics (`bonus-campaigns.mjs:50-59`, UTC `YYYY-MM-DD`).

## R10. Client refresh without a new WS frame

- **Decision**: no new WS frame in v1. The lobby already re-reads data on Bonus-tab open and on returning from a table. The WS client (`poker/poker-ws-client.js:354-389`) dispatches only known frame types, so adding a frame later is possible but not needed now.

## R11. Hot-path cost per settled hand

- **Decision**: when missions are disabled, one cached settings read (60 s in WS memory) and nothing else. When enabled, per hand:
  - 1 voluntary-actions query (R1);
  - 1 stakes read (R3);
  - per counted human: 1 chips-account check (R4), 1 guard insert, the assignment (no-op after the first time) and 1 update.

  Humans per hand are typically 1–2, so the extra work is about 6–8 small indexed statements inside an already open transaction.

## R12. Table progression limits (OWNER question 2026-12-16)

- **Rules today** (`shared/poker-domain/poker-progression.mjs`):
  - a tier unlocks at buy-in + 10% bankroll (100 CH unlocks at 100);
  - multiplayer offers only the **two highest** unlocked and enabled tiers;
  - single-player offers **every** unlocked tier up to 1,000 CH;
  - the OWNER can disable tiers through the tier policy;
  - the separate access class (`NORMAL`/`SLOW`/`RESTRICTED`, bot-access policy) can limit some players to slow or restricted play.
- **Impact on the plan**:
  1. **Missions must not depend on tier or table type.** The v1 kinds already meet this: hands played/won/showdowns, and the big pot relative to the table's big blind. "Play at your highest tier" was dropped earlier.
  2. **Every mission stays completable** for any player with ≥ 100 CH through single-player tables (persisted like other tables: `poker_tables.is_single_player`, uuid IDs, `HAND_SETTLED` audits). Single-player hands count (OWNER default 6).
  3. **A player below 100 CH cannot play**, so their missions cannot progress. This is accepted: the daily bonus refills them, and no mission is designed around losing.
  4. **Rewards move the bankroll**, so +400 CH/day at most can unlock a higher tier. That makes the lowest multiplayer tier "view only" when a new top tier unlocks, exactly as with the daily bonus or any win. Missions add no new rule; the amounts stay small against the tier steps (100 → 500 → 1,000 → 5,000).
  5. **Fixed rewards are worth more at low tiers** (50 CH = half a 100 CH buy-in, 5% of a 1,000 CH buy-in). This is accepted for v1 because it helps new and low-bankroll players most. Tier-scaled rewards would be a later decision based on data.
  6. **Restricted or slow access classes** do not change counting: if the player can play a hand, it counts; if not, nothing is counted.
- **Live tier policy (read 2026-12-16, `public.poker_bot_tier_policy`, Production and Stage identical)**: only **100, 500 and 1,000 CH** are enabled; 5,000 through 10,000,000 are disabled. So 1,000 CH is the highest playable buy-in for everyone:
  - a multiplayer player with ≥ 1,100 CH sees 500 and 1,000, and 100 becomes view only;
  - single-player offers 100/500/1,000.

  Mission rewards can therefore only move a player between these three tiers. Higher "unlocks" show progress (for example "5,000 CH · requires 5,500") but are not playable until the OWNER enables them.
- **Decision**: no change to the design. The spec gains edge cases 3 and 4.
