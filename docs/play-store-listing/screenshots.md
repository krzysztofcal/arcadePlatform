# Arcade Poker screenshot selection

**29 December 2026 · Private review set for [#1140](https://github.com/krzysztofcal/arcadePlatform/issues/1140).** Twelve December captures replace the November review set. The live listing and its localized previews still need a separate check in Play Console.

## Source and verification

- [Stage APK](https://github.com/krzysztofcal/arcadePlatform/actions/runs/52337376513) at `d558d24b8b4b4d68e40445480e2247083d71763f`, package `pl.kcswh.arcadepoker.stage`, version 0.0.1 (1). APK SHA-256 `153c2da777736217f58feaefec8d6acc6adec694f9ab6bca0966ea78750d0f77`.
- Captured on 28 December 2026 UTC using BrowserStack App Automate on real Android 16 devices. The private ZIP contains the ordered PNGs, a review gallery, checksums and a CSV with source dimensions, capture times and localized alt text.
- The [four lobby tabs](../../js/core/sidebar-model.js#L37) and the [online](../../poker/table-v2.html#L340) and [offline](../../poker/offline/play.html#L292) history controls reflect the updated layout. The hand rankings guide is separate from hand history.
- Online images show guest play against three bots with temporary chips. They provide no evidence of human multiplayer or closed-test participation. Stage uses different backend and billing settings from the [serving builds](closed-testing.md). The web-only 3D view is [excluded from the APK](../../mobile/poker/package-web.mjs#L188).

| Device | UI language | Native portrait | Export | Count |
| --- | --- | --- | --- | ---: |
| Galaxy S24 | English (US) | 1080 × 2340 | 1080 × 1920 | 8 |
| Galaxy Tab S11 | English (UK) | 1600 × 2560 | 1440 × 2560 | 4 |

The exports use proportional scaling and dark padding. Lobby images exclude the Android status and navigation bars. Gameplay retains the full frame. All 12 images are unique 24-bit RGB PNGs without alpha, each under 8 MB.

## Order and localized alt text

The first three images in each sequence show gameplay. Polish descriptions refer to the same English screens. Verify both locales in the store preview. The [approved feature graphic](assets/feature-graphic-proposal-2.png) has its own description.

| Asset | English | Polish |
| --- | --- | --- |
| Feature | A pair of aces above the Arcade Poker title and four stacks of chips in a palace hall. | Para asów nad napisem Arcade Poker i cztery stosy żetonów w pałacowej sali. |
| `phone/01-online-decision.png` | A guest holds a pair of eights against three bots and can fold, call, raise or go all in. | Gość ma parę ósemek i gra z trzema botami. Może spasować, sprawdzić, przebić albo zagrać za wszystko. |
| `phone/02-online-showdown.png` | The guest wins the 32-chip main pot with two pair, eights and fives. The three bots reveal their cards. | Gość wygrywa pulę główną 32 żetonów z dwiema parami, ósemkami i piątkami. Trzy boty odkrywają karty. |
| `phone/03-poker-offline.png` | Poker Offline against bots with a king and an eight, four community cards and a separate Offline Chips balance. | Poker Offline z botami. W ręce król i ósemka, na stole cztery karty wspólne. U góry osobne saldo żetonów offline. |
| `phone/04-lobby.png` | Play screen with Poker Online, Single Player and Poker Offline above the four navigation tabs. | Ekran gry z trybami Poker Online, Single Player i Poker Offline oraz czterema zakładkami na dole. |
| `phone/05-guest-table.png` | A guest plays three bots with temporary chips. The guest holds a nine and a four of diamonds before the flop. | Gość gra z trzema botami tymczasowymi żetonami. Przed flopem ma dziewiątkę i czwórkę karo. |
| `phone/06-offline-showdown.png` | Poker Offline showdown with five community cards, revealed hands and a 48-chip main pot awarded to Leon. | Rozstrzygnięcie rozdania offline. Widać pięć kart wspólnych i ręce graczy. Leon wygrywa pulę główną 48 żetonów. |
| `phone/07-offline-buy-in.png` | Poker Offline with 1,000 chips selected from the separate balance of 5,000 Offline Chips. | Wybór 1000 żetonów na grę w Poker Offline z osobnego salda 5000 żetonów offline. |
| `phone/08-poker-hands.png` | Poker Hands guide above the table, with examples of a royal flush, straight flush, four of a kind and full house. | Przewodnik po układach kart nad stołem. Widać przykłady pokera królewskiego, pokera, karety i fulla. |
| `tablet/01-tablet-online-decision.png` | A tablet shows two pair on the flop at a private guest table against three bots, with Check and Bet available. | Na tablecie gość gra z trzema botami. Ma dwie pary po flopie, może zaczekać albo postawić zakład. |
| `tablet/02-tablet-showdown.png` | A private guest hand ends on the river. The remaining players show their cards and the table displays the main and side pots. | Po ostatniej karcie wspólnej przy prywatnym stole gościa widać odkryte karty oraz pulę główną i boczną. |
| `tablet/03-tablet-poker-offline.png` | Poker Offline against five bots on a tablet. A nine and an eight make a pair of eights on the flop. | Poker Offline na tablecie z pięcioma botami. Dziewiątka i ósemka w ręce dają parę ósemek po flopie. |
| `tablet/04-tablet-lobby.png` | Tablet lobby with guest play, sign-in, Single Player and Poker Offline. Four navigation tabs appear below. | Lobby na tablecie z grą gościa, logowaniem oraz trybami Single Player i Poker Offline. Na dole cztery zakładki. |

## Final check before submission

1. Compare the screenshots with the intended build. Check the holiday decorations, tournament countdown, offline balance, navigation, guest terms and available moves. Recapture outdated scenes in the app. Keep logos, captions and edits out of the gameplay area.
2. Use the PNGs for their respective device types. Check readable text and uncropped controls in each Console preview. Keep the gallery, contact sheet, browser simulations and CSV out of the screenshot slots.
3. Review the [Google Play preview asset guidance](https://support.google.com/googleplay/android-developer/answer/9866151?hl=en) again at submission. The 9:16 gameplay exports meet the portrait size target for game recommendations. Confirm the final uploaded assets and alt text separately.
