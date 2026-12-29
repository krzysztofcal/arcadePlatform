# Feature Specification: Poker Friends

**Feature Branch**: `801-friends` | **Created**: 2026-12-17 | **Status**: Draft (OWNER product decisions at the end)
**Input**: Issue #801: friend requests, friends list, online / at-table status, quick table invite, joining or watching a friend's table where the access rules allow it, removing and blocking. Privacy first: never reveal where a player sits without their consent.

## Why
Playing with people you know is the strongest reason to come back. Today players meet only by chance at a table or on the leaderboard. Friends give a stable circle: see who is playing now, join them, invite them.

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Add a friend (Priority: P1)
A signed-in player opens another player's public profile or player card at the table (or types an exact handle, Q2) and taps **Add friend**. The other player sees the request in the lobby notifications and in the Friends view and can accept or decline.

**Independent Test**: on Stage, account A sends a request to B; B accepts; both see each other on their lists.

**Acceptance Scenarios**:
1. **Given** A and B are not friends, **When** A sends a request, **Then** B sees one pending request from A and A sees it under *Sent*.
2. **Given** B already has a pending request to A, **When** A sends one to B, **Then** they become friends at once.
3. **Given** B declines, **Then** the request disappears from both lists without telling A it was declined, and A cannot send B a new request for the cool-down period (Q3). Cancelling a sent request does not reset the cool-down or the daily limit.
4. **Given** either player blocked the other, **Then** neither can send or accept a request, an existing friendship ends, and pending requests and invites between them disappear.
5. **Given** a guest, an account being deleted, or a target account hidden by moderation, **Then** the request is refused with a neutral message.

### User Story 2 — Friends list with status (Priority: P1)
The lobby (web and Android) has a **Friends** view: requests first, then online friends, then offline. For each friend: avatar, name and status: *Offline*, *Online*, or *At a table · 1/2* when the friend shares their table (Q1).

**Acceptance Scenarios**:
1. **Given** a friend sits at a table and shares it, **Then** I see *At a table · stakes* and **Join** (I can take a free seat by the normal rules), **Watch** (I can only watch), or no action (neither is allowed).
2. **Given** a friend does not share their table, **Then** I see only *Online*.
3. *Online* means the friend has the signed-in poker lobby or a table open; watching a table counts as *Online*; a friend whose app lost connection becomes *Offline* within about a minute.
4. **Given** my lobby is open, **Then** a friend's change appears within 5 s of the server noticing it; after my own reconnect I see the full current state within 10 s.

### User Story 3 — Join or watch a friend's table (Priority: P1)
**Join** / **Watch** opens the table with the normal rules: tiers, free seats, access classes, slow and quarantine tables are unchanged. Single-player tables (vs bots) are never shown or reachable through friends. If I am seated at another table, I am asked to leave it first with the normal Leave (Q9).

### User Story 4 — Invite a friend to my table (Priority: P2)
At a multiplayer table I can invite an online friend. The friend gets an in-app invite (toast and an entry in notifications) with **Join** / **Watch** and **Dismiss**. Invites expire after a few minutes, disappear at once if I leave the table, remove the friend or one of us blocks the other, and are checked again by the server when accepted. No push or e-mail in V1.

### User Story 5 — Manage friends and privacy (Priority: P2)
Remove a friend (silent), block (existing UGC block), cancel a sent request, and switch **Show my table to friends** on or off at any time (Friends view and Account). Turning it off hides my table from friends within seconds.

### Edge Cases
- Account deletion removes all friendships, requests and settings; friends see the player disappear.
- Moderation hide (`public_profile_blocked`) on an existing friend: see Q7.
- Restricted / slow access classes: the list works; actions follow the existing access rules.
- An older APK does not show Friends; such a player appears *Online* to friends but cannot receive invites (the invite button is disabled for them, without explaining why).
- Several tabs or devices: *Online* while any connection is open, *Offline* after the last one closes.

## Requirements *(mandatory)*
- **FR-001**: Only signed-in, active accounts take part; the target of a request must be an active, non-moderated account different from the sender, checked again on accept.
- **FR-002**: A friendship is mutual and needs acceptance; at most one pending request per pair; limits on friends, pending requests, requests per day and a cool-down after a decline (Q3), enforced by the server even under simultaneous actions.
- **FR-003**: A block always wins: it ends the friendship, pending requests and invites, and prevents new ones in both directions, also when block and accept happen at the same moment.
- **FR-004**: Presence (online/offline) is computed by the server from live connections and sent only to current, allowed friends (both accounts active, not moderated, no block). The **table** is sent only while the friend shares it (Q1), or to the invited friend while a valid invite exists (Q6), and never for single-player tables. After removal, block, deletion, moderation or turning sharing off, nothing new is sent, and what the recipient already shows disappears within 90 s at the latest (immediately when the server learns of it).
- **FR-005**: Joining or watching uses the existing table access rules unchanged.
- **FR-006**: Invites are live only, from multiplayer tables only, expire, are rate-limited, are revoked on leave/remove/block, and are validated by the server on accept.
- **FR-007**: Requests and invites appear in the in-app notifications (#802) as a **Friends** category (Q8).
- **FR-008**: No CH, XP or other rewards for friends in V1 (Q5).
- **FR-009**: PL/EN; JSP-compatible ES5, one CSS line per selector, `klog`, app dialogs instead of native popups; additive API and WS frames only.
- **FR-010**: Off by default behind a server switch; Stage first, then Production with OWNER GO.

## Key Entities
- **Friend request**: pair, who sent it, when; decline and request history kept only as long as limits need it.
- **Friendship**: two players, since when.
- **Friend settings**: show my table to friends (yes/no).
- **Presence**: derived live from connections (not stored).
- **Table invite**: from, to, table, expiry (server memory only).

## Success Criteria
- **SC-001**: On Stage: no status is delivered to a non-friend; no table is delivered for a friend who hid it (except to the recipient of a valid invite), for a single-player table, or after remove/block/deletion/moderation; data already shown disappears within 90 s even when the server notification is lost (privacy tests). Known limit: a change committed in the same few milliseconds in which the server sends an update can let that one update through; it is cleared within 90 s.
- **SC-002**: Status changes reach an open friend lobby within 5 s of the server noticing them.
- **SC-003** (30 days after launch): (a) share of players who played at least one hand in the period and have at least one friend; (b) share of seat-takings that started from the Friends view or an invite. Measured from aggregate counts only; no friend, table or relation ids leave the server.

## OWNER product questions — recommended answers
1. **Showing my table**: on first opening Friends, each player chooses once *"Show friends which table I'm at?"* (Yes / No), changeable later. Until they choose, the table is hidden. Alternative: shown by default, or hidden by default without asking.
2. **Finding friends**: from a profile, a player card at the table, or an **exact handle** (`@bright-bolt-630522`). No name search across all players. Alternative: name search.
3. **Limits**: up to 200 friends, 50 pending sent requests, 20 new requests per day; after a decline, no new request to the same player for 7 days; unanswered requests expire after 30 days.
4. **Friend at a higher tier**: Watch only; tiers stay as they are. Alternative: let friends sit at any tier (breaks the tier economy, not recommended).
5. **Rewards**: none in V1, to avoid fake accounts farming chips. Alternative: a small one-off bonus later, with anti-abuse rules.
6. **Invite while my table is hidden**: sending an invite is a one-time consent: the invited friend sees that one table while the invite is valid, even if *Show my table* is off. Turning sharing off later cancels the invite. Alternative: invites only when sharing is on.
7. **Friend hidden by moderation**: the friendship stays but the friend is shown with the default avatar, without status, table or invites (both ways) until moderation is lifted; they can still be removed or blocked. Alternative: remove the friendship.
8. **Notifications**: turning off the *Friends* category mutes request badges and invite toasts; invites and requests stay in the notifications list and the Friends view, so they can still be accepted. Alternative: muted means invites are not received at all.
9. **Invite while playing elsewhere**: the invite shows; **Join** asks to leave the current table first (normal Leave, chips returned as usual). Alternative: invites wait until the player is in the lobby.
10. **Friends on the public profile**: not shown, neither the list nor the number. Alternative: show the number.
