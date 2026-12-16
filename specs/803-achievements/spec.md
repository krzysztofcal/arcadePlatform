# Feature Specification: Poker Achievements

**Feature Branch**: `803-achievements` | **Created**: 2026-12-16 | **Status**: Draft (OWNER decisions at the end)

**Input**: Issue #803 — "A persistent system of achievements for unusual and important poker events (first win, first Royal Flush, win with high card, win with 7-2, bankroll milestones, number of hands, high stakes…). Stored on the profile with name, description, icon and unlock date. Some can be hidden until earned. Rewards, if any, are cosmetic or small and never affect fairness."

## Why

Daily missions (#798) give a reason to play today. Achievements give a long-term record of progress, a profile to show off and small surprises ("won with 7-2"). Both use the same server-authoritative settlement hook, so achievements reuse proven infrastructure.

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Unlock achievements by playing (Priority: P1)
A registered player plays; when a hand settles and an achievement condition is met, it is unlocked once, permanently, with its date. Recording is **best effort** like missions: if the isolated achievement write fails, that hand is not counted (logged and alerted), the settlement is never affected.

**Independent Test**: on Stage, win a hand at showdown and see "First win" unlocked once; replays and reconnects never unlock twice.

**Acceptance Scenarios**:
1. **Given** a player who never won, **When** they win their first pot (FR-000), **Then** "First win" is unlocked with the hand's settlement time.
2. **Given** an already unlocked achievement, **When** the condition happens again, **Then** nothing changes (unique per player and achievement).
3. **Given** a hand in which the player made **no manual action** (only timeout auto-actions), **Then** it does not count. A hand with at least one manual action (including a manual fold, or a later timeout) counts as played; only wins unlock win-based achievements.
4. **Given** a guest, **Then** nothing is recorded.

### User Story 2 — See achievements on my Account (Priority: P1)
The Account page shows an "Achievements" grid: unlocked ones with icon, name, description and date; locked ones greyed with how to unlock; hidden ones as "???" until unlocked. Newly unlocked ones carry a "New" mark until viewed.

**Acceptance Scenarios**:
1. **Given** 3 unlocked of 15, **When** I open Account, **Then** I see "3/15", the 3 with dates first, then locked ones.
2. **Given** a hidden achievement not yet earned, **Then** its name and condition are not shown.

### User Story 3 — Show achievements on the public profile (Priority: P2)
Other signed-in players see the count and the unlocked icons on my public profile. Hidden, locked achievements are never revealed. **Bankroll achievements are private** (owner-only): they would reveal the player's balance (round-2 review F01).

### Edge Cases
- History: counters start at launch; no backfill from older hands (action history is retained only for days).
- Account deletion removes achievements and counters (FK cascade).
- Disabled feature: nothing is counted, the UI section is hidden; already unlocked ones are kept for later.
- Old APKs ignore the new API; achievements still unlock server-side.
- Bot-only tables and single-player tables count like in missions (the player's own chips are at risk).

## Requirements *(mandatory)*

- **FR-000 (definitions)**: a **won pot** = the player received a share of a contested pot at settlement (return entries for uncalled bets excluded), regardless of the net result of the whole hand; a **showdown win** = a won pot with `showdown.reason = 'computed'`; **unlock time** = the hand's `handSettlement.settledAt` (bankroll: time of detection).
- **FR-001**: Unlocks MUST be decided only by the server at hand settlement (WS) or, for bankroll milestones, by the server from the authoritative chips balance. Clients never report progress.
- **FR-002**: Each achievement unlocks at most once per player (unique key), with the unlock time and, where applicable, the table/hand reference (not shown publicly).
- **FR-003**: v1 catalog (15), only events that reward normal play — never folding, losing, busting or collusion:
  - **Wins**: first win; first win at showdown; 10 wins; 100 wins.
  - **Hands played**: 10, 100, 1,000 (voluntary actions only).
  - **Hand ranks won at showdown**: Full House, Four of a Kind, Straight Flush (any, including royal), **Royal Flush** (hidden; exactly 10-J-Q-K-A suited in the winning best five; A-2-3-4-5 suited is a Straight Flush, not Royal).
  - **Surprise**: win at showdown with High Card (hidden; only cards already shown at showdown are involved).
  - **Pots**: receive at least 50 big blinds from a single contested pot (the player's share of that pot; returned uncalled bets excluded; valid big blind > 0 required).
  - **Bankroll**: an active USER account balance of at least 5,000 / 10,000 CH **observed when the player opens achievements** (unlock time = time of detection; a threshold crossed and lost before the next read is not recorded).
  - Count: 15 achievements. "Win with 7-2" was rejected in review: when others fold it would reveal unshown hole cards via the public profile, and it rewards playing a weak hand or arranged folds.
- **FR-004**: Unrevealed hole cards are never used or exposed: every achievement is derived only from settlement facts and cards shown at showdown. Hidden achievements are returned as anonymous locked slots; their names, descriptions and icons come from the server only after unlock (not shipped in the client).
- **FR-005**: v1 rewards are **cosmetic only** (the achievement itself, its icon, profile display); no CH (see Open questions).
- **FR-006**: Off by default behind a server switch; Stage first, then Production with OWNER GO. **Activation boundary**: counting starts once every WS process has refreshed the cached switch (≤ 60 s after enabling); hands in that window may not count. The rollout waits 60 s before any check or measurement.
- **FR-007**: UI on WWW and Android: Account section and public-profile strip; PL/EN; JSP/ES5, one CSS line per selector, `klog`, no popups. Optional unlock toast is out of v1 (no new WS frame).
- **FR-008**: Additive API only (`tests/app-api-contract.test.mjs` extended).
- **FR-009**: Settlement must never fail because of achievements (savepoint, back-off), exactly as missions.

## Key Entities
- **Achievement catalog**: code, kind, threshold, hidden flag, icon key, enabled.
- **Player stats**: user, hands_played, hands_won, showdown_wins (lifetime counters since launch).
- **Player achievement**: user, code, unlocked_at, seen_at, table/hand reference (private).
- **Hand guard**: user, table, hand (idempotency, short retention).

## Success Criteria
- **SC-001**: 0 double unlocks and 0 counter double counts across replays/reconnects in Stage tests.
- **SC-002**: On Stage, p95 settlement duration with achievements enabled ≤ disabled + 20 ms for a 6-seat table with humans and bots; otherwise stop before Production.
- **SC-003**: 14 days after enable: ≥ 50% of players who played ≥ 10 hands have ≥ 2 achievements; next-day return rises vs baseline (GA4).

## Open questions (OWNER) — proposed defaults
1. **Rewards**: cosmetic only in v1 (no CH). Alternative: small one-off CH for a few (e.g. Royal Flush +500 CH).
2. **Public profile**: show unlocked achievements to other signed-in players (count + icons). Alternative: owner-only.
3. **Catalog**: the 15 above; hidden: Royal Flush, High Card win. (7-2 rejected, see FR-003.)
4. **History**: no backfill; everyone starts at 0 at launch.
5. **Live toast at the table**: not in v1 (would need an additive WS frame); "New" mark in Account instead.
