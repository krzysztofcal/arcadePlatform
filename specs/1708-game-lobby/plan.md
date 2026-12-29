# Game-like poker lobby (#1708)

## Decision
OWNER, 2026-12-29: the approved prototype with the neon room goes into the product, behind a switch. The current lobby can always come back.

## Approach
- A scene layer over the current lobby. `poker/poker.js`, the tournament client and the offline bundle stay the only owners of state. The scene reads their controls and presses them, so guests, resume, offline play, errors and analytics keep one code path.
- All styles are scoped under `html.game-lobby-on`. Without the class nothing changes.
- `GET poker-game-lobby` is public because guests see the lobby too. It answers from the shared 30 s switch cache and fails closed. A Deploy Preview always answers enabled.
- The browser keeps the last confirmed answer, so the right lobby is painted first and works offline in the Android package.

## Order of release
1. Preview accepted by the OWNER.
2. Migration `20261229160000` on Stage, then merge.
3. The same migration on Production, WS deploy (shared switch list changed), Candidate, Publish.
4. Feature Switch `poker_game_lobby` on Production after OWNER GO. Rollback: switch off.
5. New Android build with the same files.

## Not included
Shorter analytics consent dialog, lobby sounds on the web, any change of the table view.
