# Feature Specification: Scheduled Sit & Go tournaments

**Feature Branch**: `797-sit-and-go` | **Created**: 2026-12-17 | **Status**: Approved by the OWNER 2026-12-17 (all product questions: recommended answers)
**Input**: Issue #797 and the OWNER decisions of 2026-10-24 (6-max Sit & Go, bots fill missing seats after about a minute, real people first) and 2026-12-17 (tournaments start on a fixed cycle every few minutes and are announced in the lobby and Arcade Hub so they catch attention).

## Why
Players open the app but rarely start playing (GA4, 2026-12-16). Cash tables have no start, no end and no goal. A short tournament that starts at a known time gives a reason to play **now**, a clear goal (win) and a natural end with a result. Bots fill the table, so it works even with a single human.

## User Scenarios & Testing *(mandatory)*

### User Story 1 — See the next tournament and register (Priority: P1)
In the Poker lobby (web and Android) a highlighted **Sit & Go** card shows the next start with a live countdown, the entry fee, the prize pool and how many players are registered. The Arcade Hub home page shows the same next tournament as a strip or tile with a countdown and a link to the lobby. The player taps **Register**; the entry fee is taken from their CH once.

**Independent Test**: on Stage, a smoke account registers, sees "Registered · starts in 02:10", and the CH balance drops by exactly the entry fee once, even after a double tap or reconnect.

**Acceptance Scenarios**:
1. **Given** a tournament opens for registration, **Then** the card shows the countdown, entry, prize pool and registered count, updated live.
2. **Given** I registered, **When** I unregister before the start, **Then** I get the entry fee back once.
3. **Given** my balance is below the entry fee, or I am a guest, **Then** Register is disabled with the reason (sign in / not enough CH).
4. **Given** the tournament is full with people, **Then** I can register for the next one (or a parallel table opens, Q9).

### User Story 2 — The tournament starts and plays to the end (Priority: P1)
At the start time every registered player is taken to the tournament table. Missing seats are filled by bots. Everyone starts with the same tournament stack; blinds rise every few minutes; a player who loses all tournament chips is out and sees their place. The last player standing wins.

**Acceptance Scenarios**:
1. **Given** 2 people registered, **When** the start time comes, **Then** the table starts with 2 people and 4 bots.
2. **Given** nobody registered, **Then** no tournament runs (no bots-only tournament) and the next one is scheduled.
3. Blinds rise on schedule and the current level and time to the next level are visible at the table.
4. **Given** I am knocked out, **Then** I see "You finished 4th" and can go back to the lobby or register for the next one.
5. **Given** I lose connection or close the app, **Then** my seat stays, I am still dealt in and pay the blinds, and I check or fold automatically when my time runs out; I can come back and continue while I still have chips.

### User Story 3 — Prizes (Priority: P1)
When the tournament ends, the top places receive CH from the prize pool, once, and see a result screen ("2nd place · +210 CH", "Next tournament in 07:40"). Bots can win; what happens to a bot's prize follows Q3.

**Acceptance Scenarios**:
1. Prizes are paid exactly once per tournament even after a server restart or reconnect; the total paid never exceeds the pool.
2. My CH history shows the entry fee and the prize as separate lines.

### User Story 3b — Clear tournament information at the table (Priority: P1)
The table shows a tournament bar: level, current blinds, time to the next level and the next blinds; players left, average stack and the prize table on tap. When a new level starts (always between hands) a banner shows "Blinds up: 60/120" and the dealer says "Blinds are going up". With 3 players left (one away from the prizes) a banner shows "One more out and you're in the money"; at heads-up the dealer says "Final two"; at the end "We have a winner". A busted player sees "You finished 4th" with "Next tournament in 06:20 · Register".

### User Story 4 — Attention: announcements (Priority: P2)
About a minute before the start, players in the Poker lobby or the Arcade Hub see an in-app notice ("Sit & Go starts in 1:00 · Register"), and registered players see "Your tournament starts in 1:00". These live in the in-app notifications (#802) as a **Tournaments** category that can be muted. No push or e-mail in V1.

### Edge Cases
- Server maintenance: no new tournament starts while a WS release is being prepared; running tournaments finish first (bounded duration, see research).
- A player registered on two devices or tabs: one registration, one seat.
- Account deletion while registered: refund before start; during play the player is removed like a disconnected player and gets no prize.
- An older APK sees the Sit & Go card as before (Coming soon) and cannot register.
- Restricted access class (bot quarantine): cannot register, because tournaments include bots.

## Requirements *(mandatory)*
- **FR-001**: Tournaments are created by the server on a fixed cycle (Q1); registration opens a few minutes before each start (Q2) and closes at the start. No late registration, rebuy or re-entry in V1.
- **FR-002**: Only signed-in, active accounts with enough CH and a non-restricted access class can register. Registration and unregistration are idempotent; the entry fee moves from the player's CH into the tournament's prize pool through the CH ledger, never as a direct balance change.
- **FR-003**: A tournament table has 6 seats. At the start, seats are filled by registered people first and bots for the rest; a tournament with no people does not run. Bots are full participants until they bust; they are never replaced by people.
- **FR-004**: Tournament chips are separate from CH: hands move only tournament chips; nobody can cash out in the middle. CH moves only on registration, refund and final prizes.
- **FR-005**: Blinds rise on a fixed schedule with gentle steps (about 25–50% per level, never doubling) (Q4, plan.md). No ante in V1 (the engine has none; see plan.md). The duration is bounded: after the time limit no new hand starts, the hand in progress is finished, and the final order is by chip count (equal stacks share).
- **FR-006**: Final standing is by order of elimination (several players busting in one hand are ordered by their chip count at the start of that hand, larger first; equal stacks share the places and split their prizes evenly). Prizes per Q3, paid once.
- **FR-007**: Absent players keep their seat, are dealt in and pay blinds, and act by the normal turn timeout (check or fold); they are never sat out or removed during a tournament.
- **FR-008a**: The table shows the tournament bar, level-change banner, money-bubble banner, result screen and dealer lines from User Story 3b; dealer lines are generated with the existing Kokoro voice pipeline (`mobile/poker/audio/build-dealer-voice.mjs`).
- **FR-008**: The lobby card, the Arcade Hub strip and the table show the live state; announcements go through the #802 notifications as a mutable **Tournaments** category.
- **FR-009**: Tournament hands count for missions and achievements per Q7.
- **FR-010**: PL/EN; JSP-compatible ES5, one CSS line per selector, `klog`, app dialogs; additive API and WS frames; reuse the existing Sit & Go artwork (`poker/assets/lobby/sitgo-v2.webp`).
- **FR-011**: Off by default behind a server switch; Stage first, then Production with OWNER GO.

## Key Entities
- **Tournament**: id, scheduled start, entry fee, seats, state (scheduled → registering → running → finished / cancelled), table.
- **Registration**: tournament, player (person or bot), entry paid, refund, finishing place, prize.
- **Blind schedule**: levels with small/big blind and duration.
- **Prize pool**: sum of entries; payouts by place.

## Success Criteria
- **SC-001**: On Stage, 0 double charges, double refunds or double prizes across double taps, reconnects and a WS restart; the CH ledger stays balanced for every tournament.
- **SC-002**: A tournament with at least one person always ends within the time limit plus one hand, with a winner (or shared first place at the limit).
- **SC-003**: 14 days after Production enable: (a) daily share of players who played at least one tournament hand among all players who played any hand; (b) among players whose first tournament was in the first 7 days of the period, the share who played another one within 7 days. Aggregates only.

## OWNER product questions — recommended answers (all approved 2026-12-17)
1. **How often**: every 10 minutes, all day. Alternative: every 15 or 30 minutes, or only in evening hours.
2. **Registration**: opens as soon as the next Classic edition is published and closes at its start. Withdrawing before the start refunds the full entry.
3. **Entry and prizes**: entry **100 CH** (the lowest tier, so almost everyone can play); pool = 6 × entry = 600 CH; **1st 65% (390 CH), 2nd 35% (210 CH)**. A bot's entry comes from the existing bot bankroll and a bot's prize goes back to it. Alternative: a free tournament (freeroll) funded by the house with a smaller prize, or a guaranteed pool.
4. **Speed**: starting stack 1,500 tournament chips, blinds start at 10/20 and rise every 3 minutes with gentle steps (no ante in V1); a typical tournament takes about 20–30 minutes (measured hand time on Production ≈ 41 s), with a hard limit of 40 minutes.
5. **Leaving during the tournament**: the seat stays and the player is auto-folded until they come back or bust; leaving never returns the entry.
6. **Bots**: play like the bots at cash tables; they are not labelled differently in tournaments. Alternative: a stronger "tournament" bot style later.
7. **Missions and achievements**: tournament hands count like normal hands for missions (hands played, wins) and for achievements, except those based on CH amounts (big pot, net win), which use only cash tables.
8. **Announcements**: lobby card with countdown, a strip in Arcade Hub, and an in-app notice 1 minute before the start for players in the lobby or Hub; registered players get "Your tournament starts in 1:00". Push notifications later.
9. **More than 6 people**: a second (third…) table of the same tournament starts in parallel as its own independent Sit & Go, so nobody waits; each table has its own pool and prizes.
10. **Name**: "Sit & Go" in both languages, with the short line "Turniej co 10 minut" / "Tournament every 10 minutes".
11. **Changing your mind**: a player who unregisters before the start may register again for the same tournament (paying the entry again).
12. **Playing several things at once**: one tournament at a time — you can register for the next tournament only after your current one ended for you (you busted or it finished). Being at a cash table is allowed; at the start of your tournament the app asks you to leave the cash table (normal Leave) or you are auto-folded at the tournament until you come over.
13. **Prize of a deleted account**: if a player deletes their account during a tournament, their prize is not paid and goes to the house (bot bankroll); other players' places and prizes do not change.

## Bot funding at start (Classic, Special and calendar events)

Check every entrant's access before requesting funds, without locking wallets. Reserve the bot funds first so a cash table closing with the same player can finish paying them. While holding the bankroll, try to lock the entire roster without waiting and check access again before seating bots. A busy wallet rolls back the whole start, including any provisional refill, and defers it to a later sweep within the normal grace period. Restricted or unknown access at either check cancels that table and refunds its players without retaining any refill or bot entries.

Each eligible table with at least one person and a vacant seat makes one demand against the existing NORMAL 500 bankroll. The demand covers all vacant seats at the published tournament price. The cash policy determines the refill threshold, amount and hourly allowance. Each start can use at most one refill. The scheduler first reserves the applicable control, tier policy, GENESIS and bankroll rows in the SQL function's order without waiting. Contention defers the whole start to a later sweep. If the locked active balance still falls short, release funding locks before cancelling that table and refunding its players once. A failed start rolls back the refill and all bot entries together. Empty and all-human tables require no bot funding.

The scheduler reserves every affected human wallet before the first bot entry, refund or prize. Refunds cover everyone in the cancellation transaction, including parallel tables during a release hold. Payout reserves only human recipients of positive prizes and reserves the bot bankroll last if the house receives a prize. Human credits take the account lifecycle locks first when deletion is enabled. A busy reservation aborts the transaction without posting any credits. A later sweep retries the pending cancellation or payout. Prize order and amounts stay unchanged.

The persisted release pause stays in effect until the scheduler finishes maintenance cancellations and refunds. If the host removes its hold or WS restarts while a wallet is busy, the scheduler retries those cancellations before clearing the pause. Unopened calendar editions remain scheduled.

## Competitive check (2026-12-17)
- 3-minute levels match the current turbo standard (PokerStars, 2026: turbo 3 min, regular 6 min, smaller increases per level).
- 65/35 for 6-max is common (some rooms 70/30).
- 75 big blinds at the start is a classic turbo; hyper-turbos use ~25 BB and 2-minute levels.
- Random prize multipliers (Spin & Go style) are deliberately excluded: Google Play already classifies the app as simulated gambling.

## C1–C4 — OWNER scope after Stage review

These decisions supersede older presentation notes. Keep the menu, all table tools and betting controls reachable. The compact header expands to show prizes and the blind schedule. Warn in the last 15 seconds of a level. Preserve the cash layout.
Registration has two explicitly priced actions. Only register-and-join opens the table waiting room immediately. Entering again is free. Returning to the lobby retains the seat until explicit withdrawal or start. Display reserved players and spinning empty seats around the real dealer scene. No cards, cash commands or bot seats before start.
Show registered players the last ten seconds with a pulse, ticks and a start cue. Keep cash actions accessible. Celebrate confirmed awards with coins, a podium and a breakdown of prize, entry and net. Handle ties, spectators, early busts, reduced motion and muted audio. Replay opens the next offer without charging. Additional cycles and themes belong to #1610 and #1609.

## T014 — cash seats and tournament notices

- A seated player choosing “Leave and go” waits for the server to accept Leave or report the cash seat gone. Keep the destination and block cash re-entry across repeated disconnects. After a lost reply, check the full seat snapshot and retry automatically at most once with the same request ID. If still seated after another lost reply, offer a manual retry or let the player stay (including dismissal). A failed runtime reload or detach after a committed Leave includes `leaveCommitted: true` in the command result and permits navigation. A rejected Leave before commit keeps the player at the cash table. The current hand may still need settlement before the wallet updates.
- Poker Online resume and quick seating exclude tournament tables, including the seats of eliminated players. A separate cash seat remains resumable.
- Waiting rooms show the countdown and occupancy without chip stacks. During play, keep five-second dealer announcements clear of the tool buttons and hide the banner between announcements.
