# Implementation Plan: Scheduled Sit & Go (#797)

Spec: [spec.md](spec.md) (approved 2026-12-17). Technical decisions: [research.md](research.md).

## Constitution check
JSP-compatible ES5 in the browser, `klog` only, one CSS line per selector, app dialogs, additive API/WS, fundamental tests only, Stage before Production, every Production/Stage DB and deploy step with OWNER GO, funded Stage QA with a separate GO. ✅

## Default rules snapshot (seeded in `tournament_settings.rules_template`)
```json
{
  "entryCh": 100,
  "seats": 6,
  "startingStack": 1500,
  "prizeSplitBps": [6500, 3500],
  "levelSeconds": 180,
  "timeLimitSeconds": 2400,
  "levels": [
    {"sb":10,"bb":20},  {"sb":15,"bb":30},  {"sb":20,"bb":40},  {"sb":30,"bb":60},
    {"sb":40,"bb":80},  {"sb":60,"bb":120}, {"sb":80,"bb":160}, {"sb":100,"bb":200},
    {"sb":150,"bb":300},{"sb":200,"bb":400},{"sb":300,"bb":600},{"sb":400,"bb":800},
    {"sb":600,"bb":1200},{"sb":800,"bb":1600},{"sb":1000,"bb":2000}
  ]
}
```
No ante in V1: the engine has no ante today (`normalizeHandStakes` in `ws-server/poker/engine/poker-engine.mjs` reads only `sb`/`bb`), and adding one would change pot logic for cash tables too. The late levels rise a little faster instead.
Classic uses `cycle_minutes=10` and `start_grace_seconds=120`. From stage A, the scheduler opens regular editions at creation. Its first unpaused sweep also opens any future scheduled Classic or Special edition in place, preserving its start and rules. The legacy `registration_minutes` and `special_registration_minutes` columns remain for compatibility with older schedulers. Calendar events still use their own windows. The last level repeats if ever reached.

## Contract (shared by PR A server and PR B client; additive)

### General
- **Times**: every time is an ISO 8601 UTC string with milliseconds (`2026-12-17T10:10:00.000Z`). Internal `...Ms` values never leave the server.
- **Clock**: the client keeps `offset = serverTime − local receive time` from the latest HTTP response with `serverTime`, or from the `ts` of the latest WS frame (every frame carries `ts`, server ISO time). Countdowns use local time + offset. HTTP responses from the public cache can be up to 15 s old, so the WS `ts` wins whenever a WS connection is open.
- **Authority and freshness**: tournament data is fresher when its own `serverTime` is newer (the time it was read, not the frame's `ts`). The client keeps the newest by `serverTime` from either the lobby WS (`lobby_snapshot.payload.tournaments`) or HTTP (Arcade Hub, first paint, the GET after a POST), and ignores an older one. A lobby frame without `tournaments` (or a signed-in one that could not read `me`) means "no change": the client keeps its last good view.
- **Text**: the server sends codes and numbers only; all PL/EN text and the Kokoro dealer lines are owned by the client (PR B).

### Summary object (HTTP `GET` and WS `tournaments`)
```
{ enabled: boolean,
  serverTime: string,
  next: null | {
    slotAt, registrationOpensAt,           // start time and when registration opens
    registrationOpen: boolean,             // the Register button may be enabled (state, window and release pause checked)
    paused: boolean,                       // registration paused for maintenance (show "back soon")
    entryCh, seatsPerTable,                // per table
    prizePoolPerTableCh, prizes: [{place, ch}],   // per table (each parallel table is its own Sit & Go)
    registeredTotal,                       // people registered for this start, across all tables (can exceed seatsPerTable)
    tables, levelSeconds, startingStack },
  me?: {                                   // only for a verified caller (JWT on HTTP; the socket's user on WS)
    registeredSlotAt: string|null, entryId: string|null, // Classic only, both null for other kinds
    registration: null | { kind, slotAt, entryId }, // own pending entry for any kind, including Classic
    activeTournament: null | { id, tableId|null, state },   // tableId is null only for a moment during the start
    lastResult: null | { tournamentId, place, sharedPlaces, prizeCh|null, settled: boolean, finishedAt|null } } }
```
- HTTP and WS keep `next` and the flat registration fields Classic-only. Older clients compare timestamps alone before offering a refund. Updated clients use `me.registration` and match both kind and slot, falling back to the flat fields for older servers.
- `next = null` means no upcoming start (switched off, paused before a slot exists, or between cycles); `me` can still contain a running tournament.
- `registeredTotal >= seatsPerTable` never means "full": the server opens a parallel table. The client never disables Register for that reason.
- Balance for "not enough CH" comes from the existing chips balance in the topbar (`ChipsClient`); the server error `insufficient_funds` is the final word.
- WS: the field is absent only when the server has no tournaments support. When switched off it is `{enabled:false, next:null, me}` so a player in a running tournament still gets `me.activeTournament`.

### HTTP `/.netlify/functions/poker-tournaments`
- `GET` without `Authorization` → summary without `me`; `cache-control: public, max-age=15`; no cookies; `vary: Authorization`.
- `GET` with a valid JWT → summary with `me`; `cache-control: private, no-store`. An invalid or expired JWT → `401 {error:"unauthorized"}` (never the public variant).
- `POST` (JWT required, user id only from the verified token):
  - `{action:"register", slotAt, requestKey}` → `200 {ok:true, entryId, tournamentId, slotAt}`.
  - `{action:"unregister", entryId, requestKey}` → `200 {ok:true, refunded:true, entryId}`.
  - `requestKey`: `[A-Za-z0-9_-]{8,128}`, a **new random key for every user decision**; the same key only for automatic retries of that one request (network error, 5xx). A repeated key returns the stored result; reusing it for another operation or entry → `request_key_reused`.
- Errors: `{error: code}` with status:

| Code | Status | Client action |
|---|---|---|
| `unauthorized` | 401 | sign in again; no retry |
| `invalid_request`, `request_key_reused` | 400 | refresh state; new key on the next user action |
| `access_restricted` | 403 | show the restriction text |
| `not_enabled`, `entry_not_found` | 404 | refresh state |
| `tournament_closed`, `tournament_on_hold`, `already_registered`, `already_playing`, `insufficient_funds` | 409 | show the matching text, refresh state |
| `rate_limited` | 429 | wait and allow a new user action |
| `tournament_busy`, `unavailable` | 503 | retry the same request once with the same key, then show "try again" |
| anything else | any | show a generic error and refresh state |

### WS frames (envelope `{version:"1.0", type, ts, payload}`)
- `lobby_snapshot.payload.tournaments`: the summary object, `me` for the socket's user.
- `tournament_started {tournamentId, tableId}`: sent to registered people at start; on reconnect the client uses `me.activeTournament` instead (no replay).
- **Joining the tournament table**: the client opens the table page with `tableId` like any table; the server recognizes the entrant (seat created at start, no buy-in) and restores the seat. Cash `join`/`rebuy` on a tournament table are refused with `tournament_table`. A spectator who is not an entrant can watch.
- **Leaving a cash table for the tournament** (Q12): when `tournament_started` arrives (or `me.activeTournament` appears) while the player sits at a cash table, the client shows an app dialog "Your tournament has started — leave this table?" On Yes it runs the normal Leave and then opens the tournament table; on No it stays (the tournament seat is auto-folded until they come).
- The first `table_state` after subscription or reload and each full `stateSnapshot` include the same per-viewer `tournament` field on tournament tables only. The client can display blinds and hide cash controls before the next action.
```
{ tournamentId, state: "RUNNING"|"FINISHING"|"FINISHED",
  level, blinds:{sb,bb},                     // blinds of the current or next hand
  nextBlinds: {sb,bb}|null, levelEndsAt: string|null,   // null when no further level starts before the time limit
  timeLimitAt: string,
  playersLeft, paidPlaces,
  averageStack,                              // floor(total chips in play / playersLeft), recomputed after each settled hand
  prizes: [{place, ch}],
  bubble: boolean,                           // state: playersLeft === paidPlaces + 1
  myPlace: number|null, mySharedPlaces: number|null, myPrizeCh: number|null }   // per recipient; null for spectators
```
  When the countdown reaches 0 the client keeps showing the old blinds until the next snapshot (the level changes only at the next hand).
- `tournament_event {tournamentId, eventId, kind, ...}` broadcast to the table after a hand is settled; `eventId` is unique per tournament, the client plays each `eventId` once and ignores events older than the snapshot it already applied. Events are not replayed on reconnect (the snapshot carries the state).

| kind | Required fields | When |
|---|---|---|
| `blinds_up` | `level, blinds` | the first hand of a new level starts |
| `bubble` | `playersLeft` | after a hand, `playersLeft === paidPlaces + 1` is reached for the first time |
| `heads_up` | — | after a hand, exactly 2 players are left for the first time |
| `eliminated` | `participants:[{userId|null, seatNo, place, sharedPlaces}]` | one event per hand with all players busted in it (no event for skipped states, e.g. 4 → 2 emits `eliminated` and `heads_up`, never `bubble`) |
| `finished` | `results:[{seatNo, place, sharedPlaces, prizeCh}]` | the result is stored (prizes final even before payout settles) |

- After `finished` (or later from `me.lastResult`) the client shows the result screen; `prizeCh` is the server's amount (shared places already split).

## Phases and PRs
- **PR A1 — data and money** (Claude, #1597): migration, register/unregister/cancel/payout/summary under the slot lock, ledger guards, pure domain module. Tests on PGlite / pure.
- **PR A2 — runtime** (Claude): start transaction (bot funding, seats, table, RUNNING) with rollback and cancel-with-refunds after `start_grace_seconds`; WS scheduler; entrant seat recognition on join/resume (no buy-in) and refusal of cash join/rebuy; tournament table mode (levels between hands, no sit-out/ejection); eliminations in the hand write; finish/payout/close recovery; release hold writes `tournament_runtime` and drains; `tournamentsUnsettled` gate key; account-deletion hook; WS frames and Netlify function exactly as in the contract. Tests incl. restart, double requests and deletion races.
- **PR B — client** (Codex in parallel against this contract): lobby card, Arcade Hub strip, table tournament bar and banners, result screen, notifications category, dealer lines (Kokoro), PL/EN.
- **Stage QA**: non-financial checks first; funded runs only after a separate OWNER GO.
- **Production**: migration equivalent, WS release, WWW release, enable — each with OWNER GO.

## C1–C4 contract and Constitution Check

- WS tournament-runtime.mjs supplies blind levels and confirmed seat awards in the table view. poker-v2.js owns layout and audio. js/poker-sitgo.js renders views using css/poker-sitgo.css and js/i18n.js.
- Reserve the lowest free seat_no in netlify/functions/_shared/poker-tournaments.mjs under the existing slot lock. Keep the active-seat unique index. At start reserve existing seats first, fill gaps with older entries then bots. Only registered viewers receive their own table roster in me. Use existing table-v2.html in waiting mode without connecting to a cash table. Only server confirmation opens live play.
- The server clock, slot, result and CH ledger remain authoritative. UI never creates a transaction on navigation or animation. No migration. Check fundamental behavior with node --test on tournament, live and audio suites and inspect responsive views manually. WS Preview, funded smoke and Production remain separate gates.
