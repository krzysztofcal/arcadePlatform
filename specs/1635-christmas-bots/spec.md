# Feature Specification: Christmas bot characters and achievements (#1635)

**Issue**: #1635 · **Related**: #1549 (Christmas Edition), #803 (achievements, live on Production), #797 (Sit & Go)
**Status**: Draft · **Date**: 2026-12-21 · **Deadline**: live before 2026-12-24, auto-off after 2027-01-06

## Summary
Until the end of 2027-01-06 (Europe/Warsaw), three Christmas characters appear on bot seats at every kind of
poker table: online cash, offline single player and Sit & Go. The characters are **Santa Claus**, **Rudolph the
Red-Nosed Reindeer** and **the Elf, Santa's helper**. A character is a presentation of an existing bot. It plays
with the unchanged bot strategy, but shows its own avatar and says funny Christmas lines. Three cosmetic
achievements reward a signed-in player for playing a settled hand at the same table as each character.

## OWNER decisions (2026-12-21)
- D1 Frequency: "almost always". Most bot tables show at least one character, sometimes two or three, and each
  character appears at most once per table.
- D2 Achievements are cosmetic only: no CH and no ledger writes.
- D3 Unlocked achievements stay forever (limited edition Christmas 2026). After the window, locked ones are not shown.
- D4 Android gets a new APK version. Play upload and publication need a separate OWNER GO.

## User stories
1. **P1** As a player at any bot table, I sometimes see Santa, Rudolph or the Elf in a bot seat, with a festive
   avatar and name, and the same character is shown to everyone at the table.
2. **P1** Characters greet the table and react with funny Christmas lines (PL/EN), e.g. "Ho ho ho!" or
   "Merry Christmas!". They never block play, and they respect the bot reactions setting and reduced motion.
3. **P2** As a signed-in player, I unlock "Played with Santa", "Played with Rudolph" and "Played with the Elf"
   after a settled hand with that character at my table, exactly once each.
4. **P1** After 2027-01-06 23:59:59 Europe/Warsaw the characters, their lines and the locked achievements
   disappear on Production and Stage without any deploy, while unlocked achievements remain.

## Functional requirements
- FR-001 A pure, deterministic character resolver is shared byte-for-byte in logic by the client (ES5) and the WS
  server (ESM). It takes the table id, the bot seats (seatNo, userId) and a time, and returns a map from seat to
  character (`santa`, `rudolph`, `elf`) or nothing. The same inputs always produce the same output on every
  client and on the server.
- FR-002 The window starts 2026-12-01T00:00:00+01:00 and ends before 2027-01-07T00:00:00+01:00 (exclusive), i.e. the whole of 2027-01-06 Europe/Warsaw. Outside it, the
  resolver returns no characters.
- FR-003 Selection is seeded by table id, bot user id and the Europe/Warsaw calendar day, so different tables get
  characters on different days. Each bot independently wants a character with probability 65%. Seats are
  processed in seatNo order, and a character already taken at the table leaves later bots as normal bots.
- FR-004 Character presentation overrides only the bot's display name and avatar. Names: PL "Święty Mikołaj",
  "Rudolf", "Elf Pomocnik"; EN "Santa Claus", "Rudolph", "Elf Helper". Avatars are 256×256 WebP, festive and
  readable at seat size.
- FR-005 Lines: (a) one greeting per character per table in a page session, (b) a Christmas phrase replaces the
  label of a reaction sent by a character bot, and (c) a short line when a character wins a pot, if the client
  already detects the winner. At most one character line per table every 8 s, PL/EN, at least 6 phrases per
  character. Lines are hidden when bot reactions are disabled.
- FR-006 Gameplay, bot strategy, bankroll, ledger, WS protocol and persisted state are unchanged.
- FR-007 Achievements `xmas26_santa`, `xmas26_rudolph` and `xmas26_elf` (kind `christmas_bot`) are cosmetic.
  Each unlocks once when a counted (human) participant's hand settles inside the window with that character
  seated as a hand participant. Bots never receive them. Tournament hands count.
- FR-008 Recording runs inside the existing per-hand progress call (`private.poker_record_settled_hand`), in its
  own subtransaction. A failure never affects settlement, missions or other achievements. The SQL also
  refuses unlocks after the window end.
- FR-009 The achievements API omits locked `christmas_bot` items after the window end, and keeps unlocked ones
  (Account and public profile).
- FR-010 Offline mode shows characters and lines, but records no achievements (offline has no server).
- FR-011 The installed-app compatibility rule applies: changes are additive, and older APKs keep working without characters.

## Success criteria
- SC-001 With 3 bots at a table during the window, at least 80% of tables show a character (by the formula).
- SC-002 The client and server resolvers agree on a shared test vector set.
- SC-003 No change in settlement latency beyond one extra subtransaction (no extra round trip).
- SC-004 With a time after the window, characters, lines and locked items are absent, and unlocked items remain.

## Out of scope
New bot strategies, CH rewards, server-sent chat text, voice lines, any Production step without an OWNER GO.
