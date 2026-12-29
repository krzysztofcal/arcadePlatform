# 3D view of the live poker table

**Issue** [#1676](https://github.com/krzysztofcal/arcadePlatform/issues/1676) · **Prototype** Draft PR [#1673](https://github.com/krzysztofcal/arcadePlatform/pull/1673) · **Created** 2026-12-27 · **Status** plan accepted 2026-12-27, stage 1 accepted, stage 2 built, stage 3 (tile and games with bots, Deploy Preview only) approved and built · [Plan](plan.md)

The OWNER asked on 2026-12-27 for a plan to connect the 3D table to the real game, on Stage only. Issue #1676 still describes an offline mode with Offline Chips and lists online opponents as out of scope. This spec changes that direction. Later the same day the OWNER decided: website first, no Android for now, a tile "Poker 3D" in the lobby, games against bots first.

## User stories

**US0 · A way in (P1).** A signed-in player finds the tile "Poker 3D" in the lobby, chooses a buy-in and sits at an online table in 3D (bots fill it when there are not enough people), without seeing the normal table first.
*Independent test:* on a Deploy Preview the tile opens an online table in 3D; signed out, or without WebGL2, there is no tile and the lobby is as before.

**US1 · Play a real hand in 3D (P1).** A signed-in Stage player sits at a table, first against bots, later with people, and sees the same hand in 3D: same cards, bets, pot and winners as in the normal view.
*Independent test:* two browsers at one Stage table, one in each view. After every hand both show the same stacks, board and winners.

**US2 · Never lose a turn or chips because of the picture (P1).** When the 3D view is slow, fails to load or crashes, the normal table keeps working and the player can still act.
*Independent test:* block the 3D files, then lose the graphics context in the middle of the player's own turn. The normal table is usable at once and no command is sent twice.

**US3 · Come back after a break (P1).** After a lost connection or a hidden tab the picture shows the current state at once. It does not replay what was missed.

**US4 · The people at the table (P2).** Name plates show the real name, photo and supporter badge. Reactions and gifts are played by the figures. Blocking and reporting work as in the normal view.

**US5 · Sit & Go in 3D (P3).** Blind levels, eliminations and the final places are visible.

## Requirements

- **FR-001** The server stays the only authority. The 3D scene receives a read-only copy of what the page already shows and has no access to the socket, tokens, account or commands.
- **FR-002** Every command (join, act, rebuy, leave, gift, reaction, report, block) goes through the existing controls of `poker/poker-v2.js`.
- **FR-003** The scene never receives cards that the server has not sent to this player. Faces, gaze and pace never depend on hidden cards.
- **FR-004** When it is the player's turn, the controls appear as soon as the server says so, whatever the scene is doing.
- **FR-005** The picture never stays more than 2 seconds behind an ordinary move. When it is more than 4 seconds behind, it jumps to the current state.
- **FR-006** A result (cards, winner, amounts) is not announced in text before the figures have shown it, for at most 2.5 seconds.
- **FR-007** Any failure of the 3D view returns to the normal table without a reload and without sending a command.
- **FR-008** Table colour and hall follow the table, like today (`resolveTableThemeId`): the same for everybody at that table, nobody chooses them.
- **FR-009** The 3D view is off for installed Android apps, for tournament tables until US5, and everywhere on Production until a separate GO.

## Success criteria

- **SC-1** In 2,000 hands of the real engine sent through the real snapshot code, the final chips, board, folded players and winners in the scene equal the snapshot in every hand.
- **SC-2** In 20 consecutive hands on Stage the picture is at most 2 s behind in 95% of the moves, and no turn of the player is lost to the picture.
- **SC-3** Ten forced breaks (connection, hidden tab, lost graphics context) end in the correct state without a double command.
- **SC-4** Ten minutes on the OWNER phone without an unpleasantly hot device. This is judged by the OWNER; heat was the main complaint in both earlier phone tests.

## Out of scope

Changes to the WS server, SQL, ledger or escrow; Production; Android; choosing one's own figure; bots that leave although they still have chips. The last two need their own spec, because they change the server.
