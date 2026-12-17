# Feature Specification: Poker Daily Missions

**Feature Branch**: `798-daily-missions`

**Created**: 2026-12-16

**Status**: Approved defaults (OWNER 2026-12-16); plan and tasks ready

**Input**: Issue #798 — "Add daily missions that give players a reason to come back regularly. Missions come from a controlled catalog, reset daily and offer small rewards. They must not encourage deliberately bad play or result manipulation."

## Why now

Testers install and open the app but rarely play (GA4, 14–16 Dec 2026: 6 Production users, 1 guest start). Before the public Google Play launch (#1140), the game needs a short-term goal beyond growing a bankroll. Daily missions are the smallest feature that gives one, and they reuse what already exists: the server-authoritative WS game, the chips ledger, the bonus claim path and the shared reward animation (`ArcadeRewardFx`).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - See today's missions and progress (Priority: P1)

A signed-in player opens the Poker lobby (web or Android) and sees "Today's missions" with three missions. Each mission shows a short text, progress (for example 2/5) and its reward, plus the time left until the daily reset.

**Why this priority**: Without visible goals nothing else matters. This slice also proves that the server counts progress correctly.

**Independent Test**: Play hands on Stage with a test account and watch the progress rise after each settled hand, without reloading the page.

**Acceptance Scenarios**:

1. **Given** a signed-in player with no progress today, **When** they open the lobby Bonus tab, **Then** they see 3 missions with 0/N progress, rewards and the reset countdown.
2. **Given** a player who completes a hand that counts, **When** the hand settles, **Then** the matching missions show the new progress the next time the lobby Bonus tab is opened or the lobby regains focus (no new WS frame in v1).
3. **Given** the daily reset passes (00:00 UTC, the same reset as the daily bonus), **When** the player opens the lobby, **Then** they see a new set of missions with 0 progress; yesterday's unclaimed rewards are gone.
4. **Given** a guest, **When** they open the Bonus tab, **Then** they see a sign-in prompt instead of missions (guests have no chips account).

---

### User Story 2 - Claim a completed mission (Priority: P1)

When a mission is complete, the player taps "Claim" and receives the CH reward with the same flying-chips animation, cash register sound and instant top-bar count-up as other bonuses (#1522).

**Why this priority**: The reward closes the loop and creates the habit.

**Independent Test**: Complete a mission on Stage and claim it; the ledger shows exactly one mission transaction and the balance rises once, even after double taps or retries.

**Acceptance Scenarios**:

1. **Given** a completed, unclaimed mission, **When** the player taps Claim, **Then** the reward is credited exactly once (idempotent per user, day and mission) and the mission shows "Claimed".
2. **Given** a mission that is not complete, **When** a client sends a claim anyway, **Then** the server refuses with `mission_not_complete` and nothing is credited.
3. **Given** all three missions claimed, **When** the player claims the third, **Then** a small "all missions" bonus is credited once (optional, see Open questions).
4. **Given** the daily reset passed between completion and claim, **When** the player claims, **Then** the server refuses (`mission_expired`). Completion does not carry over.

---

### User Story 3 - A visible reason to come back (Priority: P2)

The Bonus tab dot (already used for the daily bonus) also lights up when a mission can be claimed, and the lobby shows a compact "Missions 1/3" hint on the Modes tab.

**Why this priority**: It improves discovery but is not needed for the core loop.

**Acceptance Scenarios**:

1. **Given** a claimable mission, **When** the player is on another lobby tab, **Then** the Bonus tab shows the dot.
2. **Given** no claimable missions, **Then** no dot is shown for missions.

---

### User Story 4 - OWNER controls the catalog and rewards (Priority: P3)

The OWNER can turn missions on or off and adjust rewards without a code release. This uses the existing admin bonus campaign screen or a database setting, with no new admin UI in v1.

**Acceptance Scenarios**:

1. **Given** missions are disabled, **Then** the lobby hides the missions card and the server stops counting and paying.
2. **Given** the OWNER changes a reward amount, **Then** the next day's missions use the new amount; today's missions keep the amount they were issued with.

### Edge Cases

- A player at two tables at once: every settled hand counts once for that player, whichever table it was played at.
- Reconnect or WS restart in the middle of a hand: progress is written only when the hand settles, idempotently per (user, hand), so replays never double-count.
- A hand that settles just after the daily reset counts toward the new day; the server time at settlement decides.
- Account deletion: mission progress and claims are removed with the account. Paid rewards stay in the ledger like other bonuses (existing deletion rules).
- Sitting out, away or a hand folded by timeout (no voluntary action): it does not count, which prevents AFK farming.
- Bot-only opponents (single-player mode): hands count. The player's own chips are at risk and rewards are small, so farming is not worth it. This is revisited if data shows abuse.
- Table progression (research R12): missions never depend on a tier or table type and are always completable on single-player tables. A player below 100 CH cannot play until the daily bonus refills them. Rewards (≤ 400 CH/day) can unlock a higher tier like any other bonus, which makes the lowest multiplayer tier view-only.
- Old APKs (≤ 1.0.17) do not show missions. Progress still counts server-side and can be claimed on the web or a newer APK (additive API, `AGENTS.md` → Installed app compatibility).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST assign each registered player 3 missions per day from a server-side catalog: one easy, one medium and one hard, each of a different type. The choice is deterministic per (user, day), so every device shows the same missions.
- **FR-002**: Missions MUST reset daily at 00:00 UTC, the same boundary as the existing daily bonus claim period.
- **FR-003**: Progress MUST be counted only by the server (WS, which is authoritative) when a hand settles. It MUST be idempotent per (user, table, hand), and clients MUST NOT be able to report progress.
- **FR-004**: The v1 catalog MUST contain only mission types that reward normal play:
  - play N hands (dealt in, with at least one voluntary action);
  - win N hands (any share of a pot at settlement);
  - reach showdown N times;
  - win one pot of at least K× the big blind.
  ("Play at your highest tier" was dropped in review: it needs a progression read per player on the hot settlement path and nudges toward higher stakes.)
- **FR-005**: The catalog MUST NOT contain missions that reward losing, folding, going all-in, busting or any specific betting action, nor any mission that needs another player's cooperation (anti-collusion).
- **FR-006**: Claims MUST go through the existing chips ledger and bonus claim mechanics: a dedicated transaction type or campaign, an idempotency key per (user, day, mission), and the server-side completion check before payment.
- **FR-007**: Rewards MUST be small and capped: easy 50, medium 100 and hard 150 CH, plus 100 CH for all three, so the maximum is exactly 400 CH per day. Amounts are configuration; the claim checks the daily cap.
- **FR-008**: The feature MUST be off by default behind a server switch, on Stage first, then Production with OWNER GO.
- **FR-009**: The lobby UI (web and Android) MUST use the shared presentation (#1557), the shared reward animation and sound (#1522) and no popups. It MUST meet the JSP/ES5, CSS one-line-per-selector and `klog` rules and support PL/EN.
- **FR-010**: Analytics MAY add the parameter-free events `poker_mission_complete` and `poker_mission_claim` to the existing allowlist (`js/poker-events.js`). No parameters are added.
- **FR-011**: All API and WS changes MUST be additive (`tests/app-api-contract.test.mjs` extended with the new fields).

### Key Entities

- **Mission catalog entry**: type, target N (or K), reward CH, weight and enabled flag. It is server configuration and versioned.
- **Daily mission assignment**: user, day key, 3 catalog entries with their targets and rewards fixed at issue time.
- **Mission progress**: user, day key, mission, count, completed-at. It is updated only by WS at hand settlement, with an idempotency record per (user, hand).
- **Mission claim**: user, day key, mission, ledger transaction, claimed-at. Unique per (user, day, mission).

## Success Criteria *(mandatory)*

- **SC-001**: Correctness: in Stage tests, 100% of counted hands match the settled-hand audit (`HAND_SETTLED`), with zero double counts across reconnects and WS restarts.
- **SC-002**: Ledger: zero duplicate mission payments under concurrent claims (idempotency test).
- **SC-003**: Engagement, Production, 14 days after enable: at least 30% of players who play ≥ 1 hand claim ≥ 1 mission, and the share of players returning the next day rises versus the 14 days before (GA4).
- **SC-004**: No measurable change in fold/all-in rates attributable to missions (no bad-play incentive).

## Scope and phases (proposal)

1. **Spec and plan**: this document, then `plan.md`/`tasks.md` after the OWNER decisions.
2. **Server**:
   - migrations for mission data and the dedicated ledger transaction type,
   - WS counter at hand settlement;
   - Netlify `poker-missions` read and claim function;
   - contract tests.
   - Stage already has `20261216150000_poker_daily_missions.sql`. Before payout verification, the OWNER must separately dispatch DB Stage Apply PR from `main` for `20261216160000_poker_mission_reward.sql` at the approved PR SHA and hash.
3. **Client**: lobby Bonus tab card, claim with `ArcadeRewardFx`, PL/EN, web and Android.
4. **Rollout**: Stage QA, then Production migration (GO), WS deploy (GO), WWW Candidate/Publish (GO), switch on (GO), and APK in the next release.

Estimate: about 2–3 days of agent work (server 1.5, client 1, tests and rollout 0.5). Claude Code implements and self-reviews (agy and Codex unavailable, OWNER 2026-12-16).

## Open questions (OWNER)

Defaults that apply unless the OWNER decides otherwise:

1. **Reward size**: 50–150 CH per mission depending on difficulty, plus 100 CH for all three (daily total ≤ 400 CH). For comparison, the daily bonus is up to 4 days of streak rewards.
2. **Number of missions**: 3 per day.
3. **Claim**: manual "Claim" button (a reason to open the lobby) rather than automatic payment.
4. **Guests**: not eligible (no chips account), shown a sign-in prompt.
5. **Reset**: 00:00 UTC (01:00 Warsaw), the same as the daily bonus.
6. **Single-player tables vs bots**: hands count (see Edge Cases).
7. **Cosmetic rewards** (issue mentions them): out of v1; CH only.
