# Research: Poker Achievements (#803)

Done during planning (Spec Kit Phase 0) on 2026-12-16 against `main` at `3fe4a0a4`+.

## R1. Where to detect events
- **Decision**: the same hook as missions — right after a fresh `HAND_SETTLED` insert in `maybeWriteSettlementAudit` (`ws-server/poker/persistence/persisted-state-writer.mjs`), in its **own savepoint**, called after `recordMissionProgress`. A separate module `achievement-progress.mjs` keeps missions (Codex-owned, #798) untouched and isolates failures.
- **Evidence**: `HAND_SETTLED` insert is idempotent per (table, hand) (`on conflict … do nothing returning id`); missions research R1/R7 (`specs/798-daily-missions/research.md`).
- **Cost**: one extra indexed query for human participants (duplicate of the missions query) is accepted to keep the modules independent; ~4–6 small statements per counted human.

## R2. Who counts
- **Decision**: identical to missions: users with an accepted action `meta.source = 'human'` in the hand (excludes timeouts and bots), owning an active `USER` chips account (excludes guests; guest tables never write audits).
- **Evidence**: missions research R1, R2, R4.

## R3. Hand ranks at showdown
- **Decision**: use `state.showdown.handsByUserId[userId]` (persisted in the settled state passed to `maybeWriteSettlementAudit`): `category` numeric from `ws-server/poker/shared/settlement/poker-eval.mjs` (`STRAIGHT_FLUSH = 9`, …), `best5`, `ranks`. Royal Flush = category STRAIGHT_FLUSH with top rank Ace (14) in `ranks`/`best5`.
- **Evidence**: `poker-payout.mjs:123-131` builds `handsByUserId` from `computeShowdown`; `:174-175` sets `showdown.handsByUserId`; `server.mjs:591` and `handlers/reaction.mjs:231` already read it.
- Only winners of a computed showdown (`showdown.reason = 'computed'`, user in `winners`, payout > contribution) can unlock rank achievements.

## R4. Win with 7-2
- **Decision**: read the player's own hole cards server-side from `public.poker_hole_cards (table_id, hand_id, user_id)` in the same transaction; unlock if the ranks are {7, 2} and the player won (any win: showdown or others folded). Nothing is exposed.
- **Evidence**: `persisted-state-writer.mjs:601-605` writes hole cards per hand before settlement; unique `(table_id, hand_id, user_id)` (`20260117100000_poker_hole_cards.sql`). `holeCardsByUserId` is stripped from persisted state (`:47`), so the table is the server-side source.

## R5. Win / pot facts
- **Decision**: reuse the missions definitions: win = not folded, payout > contribution, in `winners` or sole survivor when `all_folded`; big pot = payout − contribution ≥ 50 × big blind (`poker_tables.stakes.bb`).
- **Evidence**: `ws-server/poker/persistence/mission-progress.mjs` `missionHandFacts`, `bigBlindFromStakes`.

## R6. Bankroll milestones
- **Decision**: evaluate on the achievements **read** (`GET poker-achievements`) from the authoritative `chips_accounts.balance` (one row) and unlock idempotently (5,000 / 10,000 CH). Also evaluated at hand settlement is unnecessary (stacks at the table are not balance until leaving).
- **Trade-off**: a milestone reached and lost before the next Account visit is not recorded; acceptable for v1 (documented).

## R7. Storage and privacy
- **Decision**: `private.poker_achievement_catalog`, `private.poker_achievement_settings` (enabled=false), `public.poker_player_stats`, `public.poker_player_achievements` (unique user+code; table/hand ref stored, never returned publicly), `public.poker_achievement_hands` (guard, 2-day trim). RLS on, `service_role` only, FKs to `auth.users` with cascade (account deletion), same pattern as missions (missions research R8).

## R8. Public profile
- **Evidence**: `netlify/functions/profile-public.mjs` returns a public projection (`publicProfile`) to signed-in viewers; badges already exist for supporters. Achievements are not sensitive; the projection will add `achievements: [{code, unlockedAt}]` for **unlocked non-hidden-or-earned** items only, and `achievementsCount`. Additive.

## R9. Client surface
- Account (`account.html`, `js/account-page.js`) and public profile (`profile.html`/`js/public-profile-page.js`) on WWW and Android (packaged). No table UI in v1. Icons: emoji/inline SVG from a fixed client map keyed by `code` (no new assets needed).

## R10. No backfill
- **Decision**: start at 0. `poker_actions`/hole cards are retained only for days (`action-history-cleanup.mjs`), so a backfill would be partial and misleading.
