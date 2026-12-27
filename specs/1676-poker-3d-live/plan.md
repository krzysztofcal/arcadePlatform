# Implementation plan: 3D view of the live poker table

[Spec](spec.md) · base facts checked on `main` at `fc37c682` and prototype `5a1aa05b`, 2026-12-27.

## Summary

The live table page keeps doing everything it does today. The 3D scene becomes a second way to draw it. `poker/poker-v2.js` stays the owner of connection, account, chips and commands and hands a read-only view to the scene. A new adapter turns the difference between two views into the events that the prototype already plays (`hand`, `blind`, `deal`, `action`, `street`, `showdown`, `award`, …).

Stages 1–3 need no server change, no SQL and no merge. They run in a Draft PR on its Deploy Preview, which uses the Stage database and the Preview game server.

## Why not a separate 3D page

| Option | Decision |
|---|---|
| **View on the live table page** | **Chosen.** Join, rebuy, leave, reconnect, blocking and tournaments are already solved and tested there. The normal table is always present as the fallback. |
| Own page with its own client | Rejected. It would copy the recovery of paid joins and rebuys, which is the most delicate part of the client (`updatePaidSeat`, `requestRebuy`, `sendLeaveIntent`). |
| 3D page in an iframe | Rejected. Two pages to keep in step, no gain in safety, because the scene gets no commands anyway. |

The prototype HUD (`src/hud6.js`) is not used at the live table. The controls, menu, history, settings and panels of the live page stay and are placed over the 3D picture. `hud6.js` stays in the prototype.

## What the server already sends

Every move, also of a bot, is saved and broadcast on its own (`onBotStepPersisted` → `broadcastStateSnapshots`), so the scene can show the moves one by one.

| Scene event | Source in the view |
|---|---|
| `hand`, button | new `handId`, `dealerSeatNo` |
| who is dealt in | keys of `betThisRoundByUserId` |
| `blind` | `committedByUserId` in the first view of the hand |
| `deal` | `private.holeCards` for the player, card backs for the others |
| `turn` | `turn.userId`, `startedAt`, `deadlineAt` |
| `action` with chips | growth of `committedByUserId` (whole hand; the per-round map is cleared when a round closes) |
| `action` check or fold | the turn moved without new chips; `FOLDED` in the seat status decides |
| `street` | board grew by 3, 1 or 1 cards, or by several streets at once after an all-in |
| `showdown` | `showdown.revealedShowdownParticipants`; hand names from `evaluateViewerBestHand` |
| `refund`, `award` | `state.settlementPresentation`, already checked against the payouts, and `handSettlement.uncalledReturn` |
| `leave`, `join` | seat owner changed, appeared or disappeared |

What it does not send: a list of moves, hand names, a figure for each person. None of these is needed for stages 1–5. If several moves arrive in one view (after a gap), the adapter does not guess: it jumps to the state.

## Main problem: pace

Measured in the prototype on 2026-12-27 (game time, 2 played hands, 60 bot moves; software rendering, so only the length of the movements is meaningful):

| Part of a hand | 3D today | Time the server gives | Target |
|---|---:|---:|---:|
| New hand, blinds, dealing to six | 16.1 s | first bot acts after 2–4 s | 3 s |
| Bet, call, check | 1.8 s | 2–4 s per bot | 1.6 s |
| Flop / turn / river | 7 / 5 / 5 s | none; next bot after 2–4 s | 2 s each |
| Showdown and paying out | 10.0 s | 5 s (`DEFAULT_SETTLED_REVEAL_MS`) | 5 s |
| All-in before the flop: three streets, showdown, payout | 27 s | 5 s | 7 s, finishing during the next deal |
| Somebody leaves / arrives | 7 / 5.3 s | no pause | 2 s, beside the game |

At today's pace the scene would fall about 25 seconds behind in every hand. So the scene gets a live pace: blinds together with the dealing, cards dealt in one sweep, the camera flight cut, reveal and payout overlapping, walking beside the game. Playing the recorded hand movements simply faster is limited to about 1.3×, otherwise hands look unnatural again; the rest comes from overlapping and leaving things out. Longer pauses on the server are not proposed, because they would slow the table down for everybody.

Catching up, in this order: skip idle gestures and camera moves, then shorten movements, then jump.

## Files

| Area | Files |
|---|---|
| Hand-over point (seam) | `poker/poker-v2.js`: one optional observer, called after `render()` in `processSnapshotFrame`, in `handleTableReaction` and `handleTableGift` after the blocking and settings checks, and on `reconnecting`, `resync`, `failed`, `closed`. It receives copies. Without an observer nothing changes. |
| Offline copy | `scripts/build-poker-offline-poc.mjs` generates `poker/offline/*` from the same file. Regenerate; the offline page gets no observer. |
| Adapter | new `poker/table3d/src/live-feed.mjs`: pure functions, no DOM, no three.js |
| Scene | move `prototypes/3d-poker-real/src` and the needed assets to `poker/table3d/`, without `table.js`, `visits.js`, `hud6.js`. One IIFE bundle like today, `klog` instead of `console`. |
| Loader | new `poker/table3d/loader.js`: checks device and view, loads the bundle, returns to 2D on any error |
| Page | `poker/table-v2.html` (canvas, loader), `poker/poker-v2.css` (one line per selector), `js/i18n.js` (PL and EN) |

The existing security headers for `/poker/*` allow all of this; no change to `_headers` is planned. Android packs only referenced files, so the app would get the seam but not the scene; the loader also stops when `MOBILE_POKER_CONFIG` exists.

## Stages

Each stage ends with something the OWNER can see. Implementation by Antigravity where it is logic or page code, 3D by Claude Code, independent review of every stage.

### Stage 1 · Live pace in the prototype
- [ ] `director.js`, `person.js`, `film.js`: a `live` pace with the targets above; `?tempo=live` in the prototype.
- [ ] Budget per event and catch-up order; a jump to a full state (`sync` with cards, bets, board, folded players, button).
- **Accept:** measured lengths meet the targets; the OWNER says on the phone that the movements still look natural. If they do not, stop here and rethink before anything is connected.

### Stage 2 · Adapter
- [ ] `live-feed.mjs`: view → events, or `sync` when views are missing, out of order, or marked `initial`.
- [ ] One deterministic test: 2,000 hands of the real engine through `projectRoomCoreSnapshot` and `buildStateSnapshotPayload`, with skipped, repeated and late frames, side pots, splits, refunds, busts, joins and leaves. It checks SC-1 and that no hidden card ever reaches an event.
- **Accept:** the test passes in CI.

### Stage 3 · First real hand on Stage
- [ ] Observer in `poker-v2.js`, loader, live controls over the canvas, plates that follow the heads.
- [ ] The normal table runs from the start. The 3D files load after the player has taken a seat; the view changes between two hands. Watching without a seat stays in 2D.
- [ ] Button "3D view / normal view" in the table menu, shown only on Deploy Previews (`isThemePreviewBuild()`), cash tables, seated players.
- [ ] Fallback for missing WebGL2, slow loading (30 s), errors and a lost graphics context. Pause while the page is hidden.
- [ ] Existing client, reconnect, join and rebuy tests stay unchanged and pass.
- **Accept:** SC-2, SC-3, FR-004 and FR-007, checked with two Stage accounts; then the OWNER plays.

### Stage 4 · People
- [ ] Reactions: 13 of the players and 23 only for bots mapped to gestures. Gifts, including the three newest after coming back.
- [ ] Photos, badges, blocking and reporting on the plates through the existing code. Players joining, leaving, out of chips, waiting for the next hand. Guests without an account.

### Stage 5 · Sit & Go
- [ ] Series colours, blind levels, eliminated players leaving, places.

### Stage 6 · Weight and heat (needed before any release)
- [ ] First download is 30.7 MB (about 20 MB compressed) for four opponents; all files together 49 MB. Goal of #1676: at most 10 MB.
- [ ] Test on a weak and a middle-range Android phone and an iPhone, ten minutes each. Check the monthly transfer against the current Netlify plan before Production; not verified yet.

### Stage 7 · Release, each step with its own GO
- [ ] Runtime switch `poker_table_3d`, off by default, with its row on Stage before merge and on Production before the release (`docs/runtime-feature-switches.md`). Then review, merge by the OWNER, Candidate, Publish.
- [ ] Rights and likeness checks from #1676.

## Who sits in which chair

- Bots have no identity on the server beyond an id. The normal view already gives them a name and picture in the browser. The 3D view gives them one of the nine invented people, with that person's name and portrait, so that the face on the plate is the face at the table. In the other view the same bot has a different name.
- Real players keep their own name, photo and badge. Their body is one of the nine people, chosen from the account id, never guessed from the name. Two seats never share a person. Later they may choose a figure; that needs a field on the server.
- Your own arms are always the same ones today. This belongs to choosing a figure.

## Rotation of bots

Today a bot is replaced only when it has no chips left (`replaceBrokeBotsForNextHand`). The new bot takes the same chair in the next hand. The scene can show this honestly: one person leaves, another one sits down. Nothing changes on the server.

Bots that leave with chips would need a new rule on the server: `leaveAfterHand` is stored and sent, but nothing sets it. Such a change pays out the old bot and funds a new one, so it touches ledger and escrow and gets its own spec and GO.

## Risks

| Risk | Answer |
|---|---|
| Faster movements look unnatural | Stage 1 comes first and the OWNER judges it before anything is connected |
| `poker-v2.js` changes often | The seam is small and optional. It can be merged early on its own if the branch lives long |
| The seam disturbs money paths | Read-only copies, called after all existing work, errors caught; existing tests unchanged |
| Phone gets hot | Stage 6 before any release; normal view one tap away |
| A real player gets an unsuitable body | Shown only on Previews until the OWNER decides about choosing a figure |
| Shared Preview server | The plan needs no deploy there; it uses whatever version of `main` is running |

## Constitution check

- WS stays authoritative; no second path for gameplay writes; fail closed to the normal table.
- One fundamental, deterministic test (stage 2). No UI, CSS or layout suites; presentation is checked on the Preview.
- Local browser checks one at a time through the shared queue.
- No dependency for the live site beyond the already bundled three.js 0.188 (MIT).
- No migration, SQL, WS deploy, merge or Production step in stages 1–6. No player data in logs of the scene.

## OWNER decisions

| Question | Recommended |
|---|---|
| 3D as a view of the normal table, or a separate mode? | View of the normal table |
| Names of bots in 3D | Those of the nine 3D people |
| Body of a real player until figures can be chosen | A fixed one of the nine people, chosen from the account id |
| Rotation of bots | First only real changes (out of chips, players coming and going) |
