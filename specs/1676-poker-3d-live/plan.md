# Implementation plan: 3D view of the live poker table

[Spec](spec.md) · base facts checked on `main` at `fc37c682` and prototype `5a1aa05b`, 2026-12-27.

## Summary

The live table page keeps doing everything it does today. The 3D scene becomes a second way to draw it. `poker/poker-v2.js` stays the owner of connection, account, chips and commands and hands a read-only view to the scene. A new adapter turns the difference between two views into the events that the prototype already plays (`hand`, `blind`, `deal`, `action`, `street`, `showdown`, `award`, …).

**Decided by the OWNER on 2026-12-27:** website first, no Android for now. The way in is a new tile "Poker 3D" in the poker lobby. It opens the same games on the same server with the same account and CH; it starts with games against bots. GO given for stage 1 (accepted the same day), stage 2 and stage 3 (Deploy Preview only, games with bots).

Stages 1–3 need no server change, no SQL and no merge. They run in a Draft PR on its Deploy Preview, which uses the Stage database and the Preview game server.

## Why not a separate 3D page

| Option | Decision |
|---|---|
| **View on the live table page** | **Chosen.** Join, rebuy, leave, reconnect, blocking and tournaments are already solved and tested there. The normal table is always present as the fallback. |
| Own page with its own client | Rejected. It would copy the recovery of paid joins and rebuys, which is the most delicate part of the client (`updatePaidSeat`, `requestRebuy`, `sendLeaveIntent`). |
| 3D page in an iframe | Rejected. Two pages to keep in step, no gain in safety, because the scene gets no commands anyway. |

The prototype HUD (`src/hud6.js`) is not used at the live table. The controls, menu, history, settings and panels of the live page stay and are placed over the 3D picture. `hud6.js` stays in the prototype.

## The lobby tile

"Poker 3D" (marked BETA) is a second door to the existing modes, not a mode of its own.

- **Choice on the tile:** the buy-in and PLAY. **Decided by the OWNER on 2026-12-28:** online only, no separate mode against bots, because bots join an online table by themselves when there are no real players. PLAY calls the same `poker-quick-seat` as the tile Poker Online (`quickSeat` in `poker/poker.js`) and opens the same `table-v2.html` with `view=3d`.
- **No normal table first (OWNER, 2026-12-28):** when the table opens in 3D by itself, a cover with "Preparing the 3D table…" stays until the scene is ready. It gives way to the normal table after 25 s, or when 8 s of the first own turn are left, so that a slow phone does not lose the turn; a button on it goes to the normal view at once. Watchers, guests and people without access get the normal table without waiting.
- **The hall gets ready while the page connects (OWNER, 2026-12-28: "it loads too long"):** the scene starts when the cover appears; hall, croupier, own body and the files of four likely players do not wait for the seat. Files under `assets/` carry `?v=` and stay in the phone. The croupier deals one card to everybody, then the second (about 0.27 s for a card).
- **First the files, then the seat:** the 3D files are downloaded before `poker-quick-seat` is called, with progress and a "normal view" way out. So nobody loses time of their turn, or a buy-in, to a download. This replaces "load after sitting down" for players who come through the tile.
- **One table, two views:** the view is a choice of each browser. Others at the table see their own. The menu of the table changes it between two hands; coming back to a running game keeps the last view of this device.
- **Bots first** was the order of building (stage 3); since 2026-12-28 the tile has no mode against bots. A Single Player table can still be switched to 3D from its table menu.
- **Hidden** when signed out, in the installed Android app, without WebGL2, and wherever the runtime switch `poker_table_3d` is off.
- **Sit & Go** is entered in 3D from the existing tournament card, without another tile. **Offline** in 3D comes last, if at all: the files would have to be kept on the device.

## What the server already sends

Every move, also of a bot, is saved and broadcast on its own (`onBotStepPersisted` → `broadcastStateSnapshots`), so the scene can show the moves one by one.

| Scene event | Source in the view |
|---|---|
| `hand`, button | new `handId`, `dealerSeatNo` |
| who is dealt in | keys of `betThisRoundByUserId` (every dealt-in player stays in it, also with 0), without seats that are `WAITING_NEXT_HAND` or `OUT_OF_CHIPS`; the same rule as `getOpponentHeldCardCount` |
| `blind` | `committedByUserId` in the first view of the hand |
| `deal` | `private.holeCards` for the player, card backs for the others |
| `turn` | `turn.userId`, `startedAt`, `deadlineAt` |
| `action` with chips | the player's stack before and after (at the last move of a hand without the payout and the uncalled return). `committedByUserId` is empty in the server's views, and the amounts per round go back to 0 when a round closes |
| `action` check or fold | the player on turn acted without new chips: `turn.userId`, `turn.startedAt` or the phase changed in the same hand. `FOLDED` in the seat status decides. This includes heads-up, where the big blind checks and is first again on the flop, and the last move of a hand, after which nobody is on turn |
| `street` | board grew by 3, 1 or 1 cards, or by several streets at once after an all-in |
| `showdown` | `showdown.revealedShowdownParticipants`; hand names from `evaluateViewerBestHand` |
| `refund`, `award` | `showdown.potsAwarded`, `handSettlement.payouts` and `uncalledReturn`, through the existing `buildSettlementPresentation` of the page, which already checks them against each other |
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

At today's pace the scene would fall roughly 15 to 25 seconds behind in a hand that goes to the showdown. So the scene gets a live pace: blinds together with the dealing, cards dealt in one sweep, the camera flight cut, reveal and payout overlapping, walking beside the game. Playing the recorded hand movements simply faster is limited to about 1.3×, otherwise hands look unnatural again; the rest comes from overlapping and leaving things out. Longer pauses on the server are not proposed, because they would slow the table down for everybody.

Catching up, in this order: skip idle gestures and camera moves, then shorten movements, then jump.

## Files

| Area | Files |
|---|---|
| Hand-over point (seam) | `poker/poker-v2.js`: one optional observer, called after `render()` in `processSnapshotFrame`, in `handleTableReaction`, `handleTableGift` and `applyTableGiftState` after the blocking and settings checks, and on `reconnecting`, `resync`, `failed`, `closed`. It receives copies. Without an observer nothing changes. |
| Offline copy | `scripts/build-poker-offline-poc.mjs` generates `poker/offline/*` from the same file. Regenerate; the offline page gets no observer. |
| Adapter | new `poker/table3d/src/live-feed.mjs`: pure functions, no DOM, no three.js |
| Scene | move `prototypes/3d-poker-real/src` and the needed assets to `poker/table3d/`, without `table.js`, `visits.js`, `hud6.js`. One IIFE bundle like today, `klog` instead of `console`. |
| Loader | new `poker/table3d/loader.js`: checks device and view, loads the bundle, returns to 2D on any error |
| Lobby tile | `poker/index.html`, `poker/poker.js`, `poker/poker.css` |
| Page | `poker/table-v2.html` (canvas, loader), `poker/poker-v2.css` (one line per selector), `js/i18n.js` (PL and EN) |

The existing security headers for `/poker/*` allow all of this; no change to `_headers` is planned. Android packs only referenced files, so the app would get the seam but not the scene; the loader also stops when `MOBILE_POKER_CONFIG` exists.

## Stages

Each stage ends with something the OWNER can see. Implementation by Antigravity where it is logic or page code, 3D by Claude Code, independent review of every stage.

### Stage 1 · Live pace in the prototype
- [x] A `live` pace with the targets above: `src/live.js` on top of `director.js`, `?tempo=live` in the prototype. `src/pace.js` keeps the times of the server, so the prototype shows how far the picture is behind.
- [x] Catch-up order (no looks at the cards, then movements that are not drawn) and `jump()` to a full state.
- **Accept:** measured lengths meet the targets; the OWNER says on the phone that the movements still look natural. If they do not, stop here and rethink before anything is connected.
- **Measured 2026-12-27** (game time, software rendering, one run with 65 bot moves): median 0 s late, 95% at most 0.8 s, two moves more than 2 s; three other runs 0.3 to 1.4 s for 95%. New hand with blinds and dealing 3.6 s for five and 4.1 s for six players, actions 1.2 to 1.7 s, flop 1.8 s, showdown and payout 5 to 6 s, all-in before the flop about 8 s. The chips moved by hands equalled the engine after every hand. Still over the target: dealing, and the end of a hand, after which the first move of the next hand can be 3 to 4 s late. **Accepted by the OWNER on 2026-12-27** ("Tempo jest ok").

### Stage 2 · Adapter
- [x] `poker/table3d/src/live-feed.mjs`: view → events, or `sync` when views are missing, out of order, or marked `initial`.
- [x] One deterministic test (`tests/poker-3d-live-feed.test.mjs`, 12 s): 2,000 hands of the real engine through `projectRoomCoreSnapshot` and `buildStateSnapshotPayload`, then `buildSettlementPresentation` through the existing test hook of `poker-v2.js`. With heads-up hands, skipped, repeated and late frames, side pots, splits, refunds, busts, joins and leaves. It checks SC-1 and that no hidden card ever reaches an event.
- **Accept:** the test passes in CI.
- **Result 2026-12-27:** 2,000 hands with 12,792 moves; every move was recognised, chips, board, folded players and payouts equal the snapshot after every view, and nothing was replaced by a jump except the first view. In a second run with skipped, repeated and late views the scene equals every accepted view.
- **Found in the real server:** the board is completed to five cards also when everybody folded; these `street` events carry `extra: true`, and the scene leaves them out (stage 3). A street closed as soon as the bets were equal, so the big blind got no move of its own after calls only; since #1690 it has one, and the adapter shows it like any other move.
- A player who leaves in the middle of a hand while somebody else is on turn first arrived as a jump; since stage 4 they give up their cards and walk out. One rare jump remains (1 of 2,000 test hands): somebody raises, leaves, and the server returns to them what nobody called.

### Stage 3 · The tile and the first real hand on Stage, against bots
- [x] Observer in `poker-v2.js`, loader, live controls over the canvas, plates that follow the heads.
- [x] Results wait for the figures (FR-006): the observer runs in the same task as `render()`, so before anything is painted it can put one class on the table. CSS then hides the result texts until the scene reports the reveal, or for 2.5 s at most. The game state, controls, rebuy and prepared moves are not delayed.
- [x] The tile in `poker/index.html`, `poker/poker.js` and `poker/poker.css` as described above, on Deploy Previews only and with bots only.
- [x] The normal table runs from the start and stays the fallback. Whoever changes to 3D from the menu of the table gets the files in the background and the new view with the next hand. Watching without a seat stays in 2D.
- [x] Button "3D view / normal view" in the table menu, shown only on Deploy Previews (`isThemePreviewBuild()`), Single Player tables, seated players.
- [x] Fallback for missing WebGL2, slow loading (the lobby stops when no file arrives for 30 s; at the table the normal view stays in use and 3D may take up to 90 s), errors and a lost graphics context. Pause while the page is hidden.
- [x] Existing client, reconnect, join and rebuy tests stay unchanged and pass.
- **Accept:** SC-2, SC-3, FR-004 and FR-007, checked with a Stage account at a Single Player table, whose final chips are compared with the normal view after every hand; then the OWNER plays.
- **Built 2026-12-27:** `poker/table3d/loader.js` (`window.PokerTable3D`, page side), `src/live-table.js` (queue of movements, jump, late guests), `src/stage.js` (scene, camera, light; shared with the prototype), `src/plates.js`, `src/table3d.js`. `node poker/table3d/build.mjs` writes `scene.js` and `files.json`. `tests/poker-3d-live-table.test.mjs` plays real engine hands through the queue, `tests/poker-3d-view-page.test.mjs` covers the page.
- **Weight now:** 19 MB for the room, the croupier, the own body and the scene, and 3.4 to 4.4 MB for each guest, so about 38 MB the first time for a full table. Making it lighter is stage 6.
- **Two forms of a view:** the server answers a subscription or a join with `table_state`, which has no bets, folds or last moves. The page passes only full views (`stateSnapshot`, `statePatch`) to the scene and asks for one when none follows within 0.4 s.
- **Checked on the Deploy Preview on 2026-12-27** with a Stage test account at Single Player tables: the tile opens a game; 5 hands in two measuring runs without drawing, 145 comparisons of the plates with the view of the server without a difference; the action buttons were there in the same moment as the view that gave the turn. After 6 s without a network the table came back with a fresh view and the right chips; after a hidden page too; a lost graphics context put the normal table back at once with the cards in place. The test machine has no graphics card, so SC-2 (20 hands, 95% within 2 s) is still open: there the picture was 2.8 to 3.1 s behind in the worst 5% of the time. It has to be measured on a real phone.
- **Independent review (Codex, 3 rounds, page and scene apart):** 11, 5 and 5 findings, all accepted and fixed. The fixes of round 3 have not been reviewed again; they belong to the review of the next stage.
- The turn clock of the 3D buttons is corrected to the clock of the server; the normal view is unchanged.

### Stage 4 · Online with people
GO by the OWNER on 2026-12-27 ("Tak, rób etap 4, grę online z ludźmi"), with two additions: the best hand of the player is shown in 3D too, and a reaction is shown even when the camera does not look at the player who reacts.
- [x] Best hand of the player: name and five cards over the own plate, from the same evaluation as the normal view (`bestHand` of the seam).
- [x] Reactions as bubbles at the plate; when the player is outside the picture, the bubble stands at that edge with the name and an arrow.
- [x] "Online" on the tile and 3D at the normal cash tables.
- [x] Reactions: 13 of the players and 23 only for bots mapped to gestures. Gifts, including the three newest after coming back.
- [x] Photos, badges, blocking and reporting on the plates through the existing code. Players joining, leaving, out of chips, waiting for the next hand.
- [x] Players without an account stay in the normal view, because the release switch must not be read for anonymous visitors.
- **Accept (met on 2026-12-28, except that no real report was sent):** US1 with two browsers at one table, one in each view. With two Stage accounts: a reaction, a gift, a block and a report give the same result as in the normal view; gifts are back after a reconnect; somebody joins and leaves during a hand without delaying it.
- **Built 2026-12-27:** `social()` and `pick()` in the seam; `src/live-table.js` starts reactions and gifts beside the game and never waits for them; `src/plates.js` draws the hint, the bubbles, photos, badges and notes; `src/foyer.js` fetches the figure of a real player. Until stage 4 the hint, the bubbles and the gifts were missing in 3D because the 3D view covers the part of the page that draws them, and the seam did not pass them on.
- **Figures of real players** follow a hash of the account id, never the name.
- **Independent review (Codex, page and scene apart):** 9 findings in round 1, all accepted and fixed, among them one that hid the clock of the player on turn after somebody else had left or joined. Round 2 had two: one fixed, one rejected (a movement that has already begun ends by itself when the receiver gets up; the gift disappears). Round 3 looked at the last small changes and had no findings.
- **Checked on the Deploy Preview on 2026-12-27** with Stage test account B at a normal cash table (1,000 CH) with bots: the "Online" tile takes a seat and opens in 3D; the hint, the own reaction, reactions of others also from players outside the picture, a tap on a plate that opens the gift shop with this player, a gift, the gift still there after a broken connection, leaving. The plates equalled the server whenever the scene had caught up (3 comparisons, 1 hand). The check found a bubble that hung over the left edge, because it was measured before the first picture; fixed.
- **Two people at one table, checked on the Deploy Preview on 2026-12-28** with Stage accounts A (3D, switched on from the table menu) and B (normal view) at a 500 CH table with bots; the OWNER approved 1,000 CH for account A, booked once as `ADMIN_ADJUST` against the treasury. A reaction of B stood at their plate, and at the edge with the name after the camera had turned away. A gift of B went from hand to hand, and it was still there after a broken connection. A tap on the plate of B opened the shop with B chosen. The report dialog opened over 3D and was cancelled (no report was sent). While B was blocked, neither their reaction nor the giving of their gift was shown; after unblocking reactions came again. B left in the middle of a hand: the scene showed it without a jump and without delay. 22 comparisons of the plates with the server, no difference.
- **Found there and fixed:** a gift of a blocked player came back to the table with the next view of the server, because that view names no sender; the page now remembers the sender from the live message. This also applies to the normal view. Gifts from before the page was opened still have no sender.
- A seat is released after two missed turns, as in the normal view. After the opening cover (see "The lobby tile") the normal table stays playable while the scene still loads, so a slow phone does not lose the seat as long as the player acts.

### Stage 5 · Sit & Go
GO by the OWNER on 2026-12-28 ("Tak, rób etap 5, turnieje Sit & Go w 3D"). Deploy Previews only, like everything before stage 7.
- [x] Entry: a "3D" switch on the existing tournament card. It is the same remembered choice as in the table menu, so a tournament opens in the view that the player used last. While the player waits for the start, the files are downloaded. The waiting room stays in the normal view.
- [x] A seated player, also after going out, may use 3D at a tournament table of at most 6 seats. Somebody who only watches stays in the normal view.
- [x] Series colours: the seam gives the 3D table the theme of the series.
- [x] Blind levels, bubble, heads-up, time and places: the existing tournament bar, announcements and result dialog stay over the 3D picture. In 3D an announcement names the player instead of "#seat", because there are no seat numbers.
- [x] Eliminated players: the server keeps their seat with no chips until the end. The 3D feed treats them as gone when the next hand starts, so they get up and leave. The last one stays for the ceremony, and the player keeps their own place to watch from.
- [x] Ceremony: medals and prizes stand at the name plates (`data-seat-no`).
- **Accept (met on 2026-12-28):** one full Stage tournament in 3D ends with the same places and blind levels as the normal view of a second player.
- **Built 2026-12-28:** `js/poker-sitgo.js` (switch, download while waiting, medals, names), `poker/table3d/loader.js` (one shared download, place of the tournament tools), the series theme in the seam, `src/live-feed.mjs` (busted players leave), seat numbers in `src/plates.js`. Tests: 40 whole tournaments through the feed, 3 through the scene queue, and the page tests.
- **Independent review (Codex, page and scene apart):** the scene had no findings. The page had 3 in round 1, all fixed (two were about gifts of blocked players and also concern the normal view), and 2 in round 2: one fixed, one rejected, because the server never names the sender of a gift in a table view. Round 3 had no findings.
- **Checked on the Deploy Preview on 2026-12-28** in two real Stage tournaments (entry 100 CH, 6 seats) with accounts A (3D) and B (normal view) at the same table. Both ended with the same levels, announcements, places and prizes in the two views, and the table opened in 3D by itself after the switch on the card. The plates equalled the server in all 268 and 126 comparisons, without an error or a jump. In the first one A came back to the table in 3D during level 1, after a mistake in the test script, and it reached level 3; in the second one A was in 3D from the first hand, and it ended in level 1. The check ran without drawing, because the test machine has no graphics card.
- **Not seen on Stage:** a busted player getting up while the others play on, and staying to watch after going out, because both tournaments ended with one common all-in. The first is covered by the tests with whole tournaments and by pictures of a local tournament. Pace and heat on a real phone are still open.

### Stage 6 · Weight and heat (needed before any release)
GO by the OWNER on 2026-12-28 ("Tak, rób etap 6, mniejsze pliki i mniej grzania"). Deploy Previews only.
- [x] First download for a full table: 8.4 MB by the sizes of the files, about 7.8 MB over the network (before: about 38 MB). Room, croupier, own body and scene 3.7 MB, each guest 0.8 to 1.1 MB. The test `poker-3d-packed-models` keeps it below 10 MB.
- [x] Monthly transfer compared with the plan (below).
- [ ] Heat on real phones: SC-4 is judged by the OWNER.
- **Accept:** first download at most 10 MB, or an exception from the OWNER; SC-4 on a weak and a middle-range Android phone and an iPhone; the transfer fits the plan with a reserve.
- **Packed models** (`poker/table3d/pack`, `src/unpack.js`): the host does not compress models and the page may not run WebAssembly, so there is an own format read by plain JavaScript and the unpacking built into the browser. A browser without it (`DecompressionStream`, about before 2023) keeps the normal table. All one-time work on the figures is done while packing, not on the phone.
- **Work per picture, before and after:** triangles from the chair of the player 416,000 and 251,000, with the whole crowd in the shadow 852,000 and 331,000; movement of all people about 15 to 20 ms and 3 to 5 ms on the test machine, with the same places of all bones to the sixth digit; 1.5 instead of 1.75 pixels per point (27% fewer pixels); 20 instead of 30 pictures a second whenever nothing moves, not only on the own turn.
- **Transfer:** the Personal plan has 1,000 credits a month, 20 per GB and 2 per 10,000 requests (Netlify documentation, read on 2026-12-28). A first opening costs about 0.17 credits, a later one almost nothing, because the browser keeps the files and only asks whether they have changed. 1,000 first openings a month are about 170 credits. Analytics counted 6 views of poker pages in the last 28 days (only visitors who allowed it), so there is a large reserve.

- **Checked on 2026-12-28:** pictures of faces and of the whole table side by side with the old version; the real page with the real security header and recorded hands of the server, with a gift and a reaction. That check found a fault that kept the 3D view from opening (the own body has no head any more, the check for people outside the picture asked for it); fixed. No new game on Stage was played for this stage, because the data from the server and the plates did not change.
- **Independent review (Codex, packing and scene apart):** 4 findings in round 1: two accepted and fixed (a missing hair file now stops the packing; on 90 Hz screens the quiet table would have been 10% slow), two rejected (sizes that the packer refuses). Round 2 of the scene had no findings.

### Stage 7 · Release, each step with its own GO

- **Look, 2026-12-28 (OWNER: "zrób próbę światła i kadru", then "Tak" for all halls):** every hall has a light of its own (`lightOf` in `src/rooms.js`): lamps, colour from behind, mirror image of the hall in skin, leather and brass, a view that is only slightly out of focus, darker corners (`src/mood.js`). It is worked out once when the hall is loaded; no new files to download, the same number of triangles. The seat is closer to the people. Heat and pace on a real phone are still to be checked.
- [x] (PR #1692) Runtime switch `poker_table_3d`, off by default, as `AGENTS.md` asks: forward migration for `private.feature_switches` with its Production manifest entry, the name in `FEATURE_SWITCH_NAMES` and in `.github/workflows/feature-switch.yml`, the runbook row, and one test (off, on, environment ceiling wins).
- [x] A small authenticated endpoint (`netlify/functions/poker-table3d.mjs`) reads the switch and fails closed (no environment variable: OWNER decision 2026-12-28). Its answer replaces `isThemePreviewBuild()`; the browser never reads the switch itself.
- [ ] Order: migration on Stage before merge, on Production before the release; merge by the OWNER; Candidate; Publish; then the switch, Stage first.
- [x] Rights record: `docs/poker-3d-assets.md`. The check for a chance likeness is left to the OWNER.
- [x] The release does not contain `prototypes/`, because Netlify publishes the whole repository. The recipes stay in Draft PR #1673.
- [x] Christmas (OWNER, 2026-12-28): everybody with a head wears a Santa hat; the bot Santa is always the figure `bruno`, with a long white beard and glasses. `src/festive.js` makes all of it in code. The scene asks the page (`season()`, the same window as the Christmas bots, server time) when a table opens, for every newcomer and before every hand; when the season is over, the hats come off by themselves. Bruno has a smaller head and larger hands and body.
- **Accept:** with the switch off Production behaves exactly as before; with it on, the OWNER plays a hand; switching off brings everybody back to the normal view at the next opening of a table.

## Who sits in which chair

- Bots have no identity on the server beyond an id. The normal view already gives them a name and picture in the browser. The 3D view gives them one of the nine invented people, with that person's name and portrait, so that the face on the plate is the face at the table. In the other view the same bot has a different name.
- Real players keep their own name, photo and badge. Their body is one of the nine people, chosen from the account id, never guessed from the name. Two seats never share a person. Later they may choose a figure; that needs a field on the server.
- Your own arms are always the same ones today. This belongs to choosing a figure.

How it works since stage 4: the page offers the scene one more read-only tool, `social()`, which the scene asks about 7 times a second: bubbles that the normal view shows now, the last accepted reactions and gifts with a growing number, visible gifts per player, open "nice hand" offers. All filters (blocks, switched-off bubbles, bots) stay in the page. A tap on a plate is handed to the page (`pick`), which sends the "nice hand" or opens the existing gift shop. A real player gets a figure by a hash of the account id; if that person already sits at the table, the next free one. If another figure was waiting at the door, the right one is fetched while the player is already in the game.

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
| 3D as a view of the normal table, or a separate mode? | **Decided:** own tile in the lobby, which opens the normal games in the 3D view |
| Android | **Decided:** not now, website only |
| Names of bots in 3D | Those of the nine 3D people |
| Body of a real player until figures can be chosen | A fixed one of the nine people, chosen from the account id |
| Rotation of bots | First only real changes (out of chips, players coming and going) |
