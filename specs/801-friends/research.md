# Research: Poker Friends (#801)

Technical decisions are made here by the agent (OWNER decides only the product questions in spec.md). Checked on `main` `d4cbe662` (2026-12-17).

## R1 — Storage
- `private.friend_requests(user_low, user_high, requested_by, created_at, expires_at, primary key(user_low,user_high), check(user_low<user_high), check(requested_by in (user_low,user_high)))`: one pending request per unordered pair by construction.
- `private.friendships(user_low, user_high, created_at, primary key(user_low,user_high), check(user_low<user_high))`.
- `private.friend_request_log(sender, target, kind in ('sent','declined'), at)`: what limits need after a request is gone (daily count, cool-down after decline). Rows older than the longest limit window (7 days) are trimmed by the existing scheduled maintenance pattern. Cancelling deletes the request but not the log, so cancel/resend cannot reset limits.
- `private.friend_settings(user_id primary key, share_table boolean, chosen_at, consent_version bigint)`: no row = not chosen = table hidden (Q1). `consent_version` increases every time sharing is turned off; invites record the version they were sent under (R7).
- All with FKs to `auth.users` `on delete cascade`, RLS on, `service_role` only (pattern of `private.user_blocks`, `20261107120000_ugc_reports_blocks.sql`).
- Rejected: one table with a status column (more states, partial unique indexes); columns on `user_profiles` (hot row, wrong owner).

## R2 — Serialization of pair operations (requests, accept, decline, remove, block)
- Account locks first (existing `lockAccountLifecycle` order), then `pg_advisory_xact_lock(hashtextextended('friend-user:'||id,0))` for **both** users in uuid order, then the pair lock `friend-pair:<low>:<high>`. Under the locks the transaction re-reads blocks, account state and moderation of both users, deletes an expired request of the pair, and only then decides. So friend counts of both ends (cap Q3), the sender's pending/daily counts and the pair state are checked atomically, also for an automatic accept of mutual requests.
- The existing block path (`netlify/functions/user-blocks.mjs`) takes the same user and pair locks and, in the same transaction, deletes the friendship and the pending request. An accept and a block on the same pair are therefore ordered: either the block removes the new friendship or the accept sees the block and refuses.
- A request is active only while `expires_at > now()`; lists and limits ignore expired rows, and the pair-locked write path deletes them before deciding, so an expired request never auto-accepts and never blocks a new one.

## R3 — API: one Netlify function `friends`
- `GET` → friends (handle, display name, avatar projection with the existing moderation masking, since), received and sent requests, own `share_table` setting. `POST {action: request|accept|decline|cancel|remove|settings, handle|userId|shareTable}`.
- JWT; caller must be active. Checks per action: **request / accept** need both accounts active, not moderated, different, no block either way (re-checked under the R2 locks); **decline / cancel / remove** only need the caller to be a party of the existing request or friendship, so a player can always drop a relation with a moderated, deleted-in-progress or blocked account; **settings** only the caller.
- Per-user rate limit through the existing Upstash limiter (as `user-blocks.mjs`) in front of the SQL limits.
- After a change that affects visibility (accept, remove, block, settings, deletion), a best-effort notify to WS (R6).
- Contract test in `tests/app-api-contract.test.mjs`; switch from R8.

## R4 — Presence from the WS server
- The signed-in lobby already keeps one authenticated WS connection (`poker/poker.js` lobby client with `lobby_subscribe`), tables have theirs, and the server detects dead connections with its ping/terminate cycle (`ws-server/server.mjs`). The session store knows connections per user (`hasActiveConnection`, `connectionsForUser`), the table manager knows seats.
- **No cached authorization.** Every message about a friend (full state or delta) is built from a fresh indexed DB read done at that moment: current friendships of the relevant user, both sides' active/moderation state (`public_profile_blocked`), blocks, and `share_table`. Online/offline and the table are separate fields: the table is filled only if the friend shares it (or through a valid invite, R7) and the table is multiplayer.
- **Subscription**: `friends_subscribe` (idempotent per connection, released on close) → full state. A new full state can be built at most once per 10 s per account; an earlier request keeps the subscription active (deltas flow) and gets `friends_retry_after {ms}` with no data; the client asks again after that time, so a reconnecting tab has the full state within 10 s (no stale replay).
- **Events**: first connection of a user → online; last connection closed or terminated → offline; seat taken / left → table set / cleared. One DB read per event for that user's current friends; deltas go only to subscribed, currently allowed friends.
- **Expiry and re-authorization**: every state the client holds carries `validUntil` (now + 90 s). The server re-sends a freshly authorized full state to each subscribed connection every 60 s (one indexed query per subscriber per minute). The client clears any friend row, table or invite that was not re-confirmed by its `validUntil`. So even if an invalidation notify (R6) is lost, removed/blocked/moderated friends and hidden tables disappear from the recipient's screen within 90 s, and nothing new is ever sent after the change.
- **Authorization moment and its limit**: WS reads permissions and sends in the same event-loop turn, with no await between them. A permission change that commits in the few milliseconds between that read and the socket write can still let one already prepared message through; it is cleared by the immediate revocation (R6) or at the latest by `validUntil` (90 s). Nothing is prepared or sent from a read older than that turn. Routing every permission change through WS to remove this window would make friends depend on WS availability for plain list edits; the agent accepts this millisecond window and states it in the spec.
- **Immediate revocation** when WS learns of a change (R6 or the periodic read): `friends_removed {userId}` (relation gone: row removed) or a state without the table (sharing off: friend stays, table cleared).
- Single-player tables are never included. Watching is reported as online. A seated player whose connection dropped is offline (their seat rules are unchanged).

## R5 — Join / Watch
- The client decides the button from the current lobby snapshot for that table (seat count, `buyIn`, `slowOnly`, `lifecycleKind`) with the existing `classifyLobbyTableAccess`, so a table that just filled shows **Watch** without any friend event. If neither join nor view is allowed, no action is shown. The table page and WS join keep the final server-side checks.
- Being seated elsewhere: the client uses the existing Leave flow with an app dialog before navigating (Q9).

## R6 — Notify WS about relation changes
- Existing pattern `netlify/functions/_shared/poker-ws-runtime-notify.mjs` (`POKER_WS_INTERNAL_BASE_URL`, token) with a new internal route `/internal/friends/changed {userIds}`: WS drops cached friend ids for those users, re-evaluates, and sends `friends_removed` or refreshed state. Account deletion already goes through WS account handling; it triggers the same invalidation.
- A lost notify only delays the immediate revocation; R4's fresh reads and 90 s expiry still bound what the recipient keeps, and nothing new is sent after the change. Moderation changes (admin path) are picked up by the periodic re-authorization.

## R7 — Table invites
- `friend_invite_send {toUserId}` from a seated player at a multiplayer table. Server checks (fresh DB read): switch on, both active and not moderated, friendship, no block either way, recipient has a subscribed connection, rate limit 1 per pair per 2 min and 10 per sender per 10 min.
- Invite = server memory `{inviteId, from, to, tableId, expiresAt (5 min)}`; `friend_invite` goes only to the recipient's connections. If the recipient muted the *Friends* notifications category, the client shows no toast but keeps the invite in the notifications list (Q8).
- **Accept** = `friend_invite_accept {inviteId}`: the server first requires that the authenticated user is `invite.to`, then re-checks expiry, both accounts (active, not moderated), friendship, blocks and that the sender is still seated at that table; on any failure it refuses without revealing the table.
- **Revocation** (`friend_invite_revoked`): the sender leaves the table, removes the friend, blocks, turns sharing off, an account is deleted or moderated, or it expires. The periodic re-authorization (R4) also re-validates open invites and the client drops an invite not re-confirmed within 90 s.
- An invite is a one-time consent to show that one table to that one friend while the invite is valid (Q6). The invite stores the sender's `consent_version` at send time; re-authorization, any message using the invite and accept require it to be unchanged, so turning sharing off (even if the notify is lost, and even if sharing is turned on again) ends the invite.

## R8 — Switch and rollout
- `private.friends_settings_global(singleton, enabled=false)` read by the API per request and by WS with a 60 s cache (pattern of missions/achievements). Additive migration; Stage via DB Stage Apply PR, Production equivalent with OWNER GO; WS release; WWW release; enable; next APK.

## R9 — Client
- Friends tab in the shared lobby (`poker/index.html`, `poker/poker.js`, beside Modes/Tables/Progression/Bonus), **Add friend** on the public profile (`profile.html`, `js/public-profile-page.js`) and table player card (`poker/poker-v2.js`), the share setting also in Account, a *Friends* category in the #802 notifications. ES5, `klog`, PL/EN in `js/i18n.js`, the app dialog pattern from `skills.md`. SRI pins updated where scripts change.

## R10 — Metrics (SC-003)
- Server-side aggregate counts only: number of active players (≥1 hand in 30 days) with ≥1 friendship (SQL on Stage/Production read-only), and seat-takings tagged with an origin flag `friends|invite` carried by the client into the join request and counted by WS as a daily aggregate (existing aggregate daily poker activity reporting, #1511). No ids in GA4.

## R11 — Abuse and safety
- Collusion: friends can sit together like any two players today; V1 adds no transfer path. The UGC "cheating" report stays the remedy; detection is out of scope.
- Spam: R1 log + R2 locks + R3 limiter; invites rate-limited (R7); blocks end everything.

## Size estimate
About 3 agent days: migration + API + WS presence/invites + lobby/profile/table/Account UI + tests, then Stage QA with smoke accounts A and B. Two PRs: **A** server (migration, API, WS, tests), **B** client.
