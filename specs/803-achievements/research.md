# Research: Poker Achievements (#803)

Done during planning (Spec Kit Phase 0) on 2026-12-16 against `main` at `3fe4a0a4`+.

## R1. Where to detect events
- **Decision**: the same hook as missions — right after a fresh `HAND_SETTLED` insert in `maybeWriteSettlementAudit` (`ws-server/poker/persistence/persisted-state-writer.mjs`), in its **own savepoint**, called after `recordMissionProgress`. A separate module `achievement-progress.mjs` keeps missions (Codex-owned, #798) untouched and isolates failures.
- **Evidence**: `HAND_SETTLED` insert is idempotent per (table, hand) (`on conflict … do nothing returning id`); missions research R1/R7 (`specs/798-daily-missions/research.md`).
- **Cost**: one extra indexed query for human participants plus one stakes read per hand, and per counted human one chips-account check and one SQL function call (no hole-card reads). Measured on Stage before Production (SC-002).
- **Best effort** (review F02): a failed savepoint loses that hand's counting (not replayed). Back-off applies **only** when the schema is missing (`42P01`/`42883`), so a one-off error never pauses other hands. Every failure logs `ws_achievement_progress_failed`; the WS log policy classifies it as ERROR for alerting.

## R2. Who counts
- **Decision**: identical to missions: users with at least one accepted action `meta.source = 'human'` in the hand, any type including a manual FOLD (review F06: a hand with a manual action is a played hand even if a timeout follows; hands with only timeout/bot actions are excluded), owning an active `USER` chips account (excludes guests; guest tables never write audits). Win-based achievements additionally require a win (R5).
- **Evidence**: missions research R1, R2, R4.

## R3. Hand ranks at showdown
- **Decision**: use `state.showdown.handsByUserId[userId]` (persisted in the settled state passed to `maybeWriteSettlementAudit`): numeric `category` from `ws-server/poker/shared/settlement/poker-eval.mjs` (`STRAIGHT_FLUSH = 9`, …) and `best5` (Royal: see the predicate below).
- **Evidence**: `poker-payout.mjs:123-131` builds `handsByUserId` from `computeShowdown`; `:174-175` sets `showdown.handsByUserId`; `server.mjs:591` and `handlers/reaction.mjs:231` already read it.
- Only **showdown wins** (spec FR-000: a won pot with `showdown.reason = 'computed'`, regardless of net) can unlock rank achievements.
- **Royal Flush predicate** (review F03): category STRAIGHT_FLUSH **and** the winning `best5` ranks are exactly {10, J, Q, K, A}. The wheel A-2-3-4-5 suited is a Straight Flush only. A Royal also unlocks Straight Flush. Implementation must confirm the evaluator's rank encoding in `poker-eval.mjs` and test the wheel case.

## R4. Win with 7-2 — rejected
- **Decision**: not in v1. When the opponents fold, the cards are never shown; an unlock (public on the profile, with a date) would reveal the player's private hole cards to others. It also rewards playing a weak hand and enables arranged folds (Codex review F01/F07). No `poker_hole_cards` read is needed at all.

## R5. Win / pot facts
- **Decision**: **won pot** (spec FR-000; round-2 F05) = the player is among the winners of at least one non-return entry in `showdown.potsAwarded` (or the sole survivor when `all_folded`), regardless of the net result; side-pot win with a net loss still counts. **Big pot** (review F04): from `showdown.potsAwarded`, ignoring return entries (`returnUserId`), the player's share of a single pot they won (`floor(amount / winners.length)` plus any odd-chip remainder per the existing allocation) ≥ 50 × big blind; big blind from `poker_tables.stakes.bb` must be > 0, otherwise not evaluated.
- **Evidence**: `ws-server/poker/persistence/mission-progress.mjs` `missionHandFacts`, `bigBlindFromStakes`.

## R6. Bankroll milestones
- **Decision**: evaluate on the achievements **read** (`GET poker-achievements`) from the authoritative active `USER` `chips_accounts.balance` (one row) and unlock idempotently (5,000 / 10,000 CH); unlock time = detection time; owner-only (never in the public projection).
- **Trade-off** (in the spec, review F08): a milestone reached and lost before the next read is not recorded.

## R7. Storage and privacy
- **Decision**: `private.poker_achievement_catalog`, `private.poker_achievement_settings` (enabled=false), `public.poker_player_stats`, `public.poker_player_achievements` (unique user+code; table/hand ref stored, never returned publicly), `public.poker_achievement_hands` (guard, 2-day trim). RLS on, `service_role` only, FKs to `auth.users` with cascade (account deletion), same pattern as missions (missions research R8).

## R8. Public profile
- **Evidence**: `netlify/functions/profile-public.mjs` returns a public projection (`publicProfile`) to signed-in viewers; badges already exist for supporters. The projection adds `achievementsCount` and `achievements: [{code, unlockedAt}]` for **unlocked non-bankroll** items only, plus `icon` for unlocked hidden ones (round-2 F03). **Bankroll achievements are excluded** from the public list and count, because they reveal balance (round-2 F01). All other achievements derive from public settlement facts. Additive.

## R9. Client surface
- Account (`account.html`, `js/account-page.js`) and public profile (`profile.html`/`js/public-profile-page.js`) on WWW and Android (packaged). No table UI in v1. Icons and texts for **non-hidden** achievements come from a client map keyed by `code`; for **hidden** ones the server returns name/description/icon only after unlock (catalog columns `name_en`, `name_pl`, `desc_en`, `desc_pl`, `icon`), so the client bundle never contains hidden conditions (review F05).

## R10. No backfill
- **Decision**: start at 0. `poker_actions`/hole cards are retained only for days (`action-history-cleanup.mjs`), so a backfill would be partial and misleading.

## R11. Unlock time and activation boundary (round 2)
- Unlock time = `state.handSettlement.settledAt` passed to SQL (`p_settled_at`), so a delayed write keeps the event time (F04).
- The enabled flag is cached ≤ 60 s per WS process; after enabling, counting is guaranteed only once every process refreshed. The rollout waits 60 s; hands in the window may be missed (F02, documented in FR-006).
