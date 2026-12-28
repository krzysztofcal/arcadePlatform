# Arcade Poker screenshot selection

**28 December 2026 · Review only.** Replace the English set from [Stage build 44583175517](https://github.com/krzysztofcal/arcadePlatform/actions/runs/44583175517), captured on 20 November on a Galaxy S24 and Galaxy Tab S11. Keep the originals for comparison. Confirm the actual live assets separately in Play Console.

## What changed

| November files | Finding and next capture |
| --- | --- |
| Phone 04 and 07, tablet 04 | Five destinations are visible. Both [serving builds](closed-testing.md) have [four](../../js/core/sidebar-model.js#L37). Capture Play, Tournaments, Rewards and Profile in the new lobby. Include the offline buy-in and the separate local balance. |
| Phone 01, 02 and 05, tablet 01 and 02 | Guest games against bots. Avoid describing these as human multiplayer. The old toolbar lacks the [hand history button](../../poker/table-v2.html#L339). Retake the decision and showdown views. |
| Phone 03 and 06, tablet 03 | Replace the offline gameplay views with the [current toolbar](../../poker/offline/play.html#L292). Keep the offline balance legible. |
| Phone 08 | Retake the built-in hand rankings with the updated controls. Distinguish the guide from the history of played hands. |

All 12 originals were RGB PNGs. Phone originals measured 1080 × 1920. At 1600 × 2844 the tablet set was close to 9:16. Prefer an exact ratio for the next export.

The packaged HTML in Alpha 34, Internal 36 and [Stage d558d24b](https://github.com/krzysztofcal/arcadePlatform/actions/runs/52337376513) contains the history control in both modes. The Stage app uses a different backend and billing configuration. A local check rendered the web assets from Internal 36 with external requests blocked in Chromium at phone and tablet sizes, in English and Polish. It covered the lobby, the 1,000-chip selection and offline play with the clock set outside the holiday event. The browser lacked the Android sign-in bridge. Keep these previews out of Play Console.

## Proposed sequence and localized alt text

Use this as a shot list. Match the text to the actual captured state, including available actions and language. The first three slots show gameplay. For tablets, keep at least four distinct tablet captures.

| Slot | English | Polish |
| --- | --- | --- |
| 1 · Decision | Texas Hold'em table with your cards, the pot and the available moves | Stół do Texas Hold’em z Twoimi kartami, pulą i dostępnymi ruchami |
| 2 · Showdown | The winning hand and the pot after the river | Zwycięski układ i pula po ostatniej karcie wspólnej |
| 3 · Offline | Poker Offline against bots with a separate balance of Offline Chips | Gra offline z botami i osobnym saldem żetonów offline |
| 4 · Lobby | Play screen with Poker Online, Single Player and Poker Offline | Ekran Graj z opcjami Poker Online, Gra solo i Poker Offline |
| 5 · Guest | Private practice table against bots using temporary chips | Prywatny stół gościa z botami i tymczasowymi żetonami |
| 6 · Reference | Poker hand rankings with examples of each combination | Lista układów pokerowych z przykładami |
| 7 · Buy-in | Choosing 1,000 chips for a game of Poker Offline | Wybór 1000 żetonów na grę offline |

## Acceptance checks

1. Record the source run, package, device, OS, locale, date and screen for each real capture. Keep build files, account data and session identifiers private. Avoid real player names, photos, notifications, loading states and seasonal overlays that obscure controls.
2. Use the actual Android app. Wait for navigation, cards and controls to settle. Check small-screen readability and the correct language. Never paint over the UI or invent game states.
3. Follow [Google Play's preview asset guidance](https://support.google.com/googleplay/android-developer/answer/9866151?hl=en). Aim for 1080 × 1920 phone and 1440 × 2560 tablet, JPEG or 24-bit RGB PNG without alpha, under 8 MB each. Use two to eight phone images. For game recommendations, aim for at least three 9:16 gameplay shots at 1080 × 1920 or higher. Check each locale in the Console preview before requesting approval.
