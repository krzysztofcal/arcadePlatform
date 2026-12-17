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
Cycle: `cycle_minutes=10`, `registration_minutes=5`, `start_grace_seconds=120`. The last level repeats if ever reached.

## Contract (shared by PR A server and PR B client; additive)

### HTTP `/.netlify/functions/poker-tournaments`
- `GET` (no auth) → `{ enabled, serverTime, next: { slotAt, registrationOpensAt, state, entryCh, seats, prizePoolCh, prizes: [ {place, ch} ], registered } | null }` (15 s cache, no personal data).
- `GET` with JWT → the same plus `me: { registeredSlotAt|null, entryId|null, activeTournament: { id, tableId, state } | null }` (no cache).
- `POST {action:"register", requestKey}` → `{ ok, entryId, slotAt, tournamentId }`; errors `tournament_closed`, `tournament_on_hold`, `insufficient_funds`, `access_restricted`, `already_registered`, `already_playing`, `not_enabled`.
- `POST {action:"unregister", requestKey, entryId}` → `{ ok, refunded: true }`; errors `tournament_closed`, `entry_not_found`.

### WS (version "1.0" frames)
- `lobby_snapshot.payload.tournaments` (optional): same shape as `GET.next` plus `me` for the connection's user.
- `tournament_started {tournamentId, tableId}` to registered people at start.
- Table state snapshot gains optional `tournament: { tournamentId, level, levelEndsAt, blinds:{sb,bb}, nextBlinds:{sb,bb}|null, playersLeft, averageStack, prizes:[{place,ch}], bubble:boolean, finished:boolean, myPlace:number|null }`.
- `tournament_event {tournamentId, kind: "blinds_up"|"bubble"|"heads_up"|"eliminated"|"finished", level?, blinds?, userId?, place?, prizeCh?}` broadcast to the table (client shows banners and plays dealer lines).

## Phases and PRs
- **PR A1 — data and money** (Claude): migration (tables, tx types, settings, lifecycle kind), SQL helpers for register/unregister/cancel/start/payout under the slot lock, ledger guard for `TOURNAMENT` tables, pure domain module (`shared/poker-domain/tournament.mjs`: rules validation, level at time, places from pre-hand stacks, prize allocation with ties). Tests on PGlite / pure.
- **PR A2 — runtime** (Claude): WS scheduler sweep, start materialization, tournament table mode (levels between hands, no sit-out/ejection), eliminations in the hand write, finish/payout/close recovery, drain/hold handling, `tournamentsUnsettled` gate key, WS frames, Netlify function. Tests incl. restart and double requests.
- **PR B — client** (Codex in parallel against this contract): lobby card, Arcade Hub strip, table tournament bar and banners, result screen, notifications category, dealer lines (Kokoro), PL/EN.
- **Stage QA**: non-financial checks first; funded runs only after a separate OWNER GO.
- **Production**: migration equivalent, WS release, WWW release, enable — each with OWNER GO.
