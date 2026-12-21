# Implementation Plan: Christmas bot characters (#1635)

**Spec**: [spec.md](spec.md) · **Date**: 2026-12-21

## Technical context
- The bot name and avatar are assigned client-side in `poker/poker-v2.js` → `assignBotPresentations()`
  (FNV-1a `hashBotPresentationKey`, catalog `BOT_PRESENTATION_ENTRIES`). The offline renderer
  `poker/offline/renderer.generated.js` is generated from it by `scripts/build-poker-offline-poc.mjs`, and Android
  packages both (`mobile/poker/package-web.mjs`). One source change therefore covers online, offline, Sit & Go and APK.
- The server knows only `isBot`, so achievements need a server copy of the resolver.
- Achievements are recorded in `ws-server/poker/persistence/settled-hand-progress.mjs` → `settledHandFacts()` →
  `private.poker_record_settled_hand(jsonb)` (migration `20261216210000`), which calls
  `private.poker_achievement_record_hand` per counted participant in a subtransaction.
- Constraints: JSP/ES5 (no modules in browser), one-line CSS selectors, `klog` only, additive contracts,
  fundamental tests only, Supabase egress (no new reads per hand), and the application dialogs rule.

## Constitution check
Server-authoritative gameplay unchanged ✅ · no ledger writes ✅ · forward-only additive migration, Stage before
Production ✅ · settlement never fails (subtransaction) ✅ · no hole cards ✅ · OWNER GO per Production step ✅.

## Design

### Resolver (two copies, same algorithm, parity test)
- Client: in `poker/poker-v2.js`, add `CHRISTMAS_BOT_*` constants and `resolveChristmasBotCharacters(tableId, botSeats, nowMs)`.
- Server: `ws-server/poker/shared/christmas-bot-characters.mjs` exports the same function plus `CHRISTMAS_BOT_END_MS`.
- Algorithm:
  - Return `{}` if `nowMs` is outside the window.
  - `day = floor((nowMs + 3_600_000) / 86_400_000)`. CET is fixed in the window, so there is no DST.
  - For each bot seat sorted by seatNo, compute `h = fnv1a(tableId + '|' + userId + '|xmas26|' + day)`, the
    same FNV-1a as `hashBotPresentationKey`, unsigned.
  - If `h % 100 < 65`, the bot wants `['santa','rudolph','elf'][floor(h / 100) % 3]`. It gets that character if
    the character is still free at the table; otherwise it stays a normal bot.
- The client passes `Date.now()`. The server passes the hand's `settledAt` (fallback: now).

### Client presentation (`poker/poker-v2.js`, then regenerate the offline renderer)
- In `assignBotPresentations`, run the resolver first. Character seats get
  `{key:'xmas-santa'|..., displayName: localized, avatarPath:'/poker/assets/avatars/bots/xmas-<c>-v1.webp', christmas:'<c>'}`
  and do not consume regular catalog keys. Other bots keep the existing mapping.
- Re-resolve on each seat normalization. Crossing the window end hides characters on the next snapshot.
- Lines: a small phrase table (PL/EN, ≥6 per character) via `I18N` keys in `js/i18n.js` (`xmasBot.<c>.<n>`).
  Phrases are chosen with a deterministic counter.
  - Greeting: the first time a character seat is seen for a (tableId, userId), reuse the existing reaction-bubble
    rendering with a synthetic local bubble.
  - Reaction: when `senderIsBot` and the seat has `christmas`, render the persona emoji plus a phrase instead of the label.
  - Win line: only if an existing settled/winner hook is available.
  - Throttle to one line per table every 8 s. Skip lines when `socialPreferences.botReactionsEnabled` is false.
  - No new dialogs, and reduced motion is respected through the existing bubble classes.
- Assets: `poker/assets/avatars/bots/xmas-santa-v1.webp`, `xmas-rudolph-v1.webp`, `xmas-elf-v1.webp`
  (256×256, ≤40 KB each), with SVG sources in `poker/assets/seasonal/`. Rasterize them once with the
  preinstalled Playwright Chromium (canvas `toDataURL('image/webp')`). No new dependencies.
- Run `node scripts/build-poker-offline-poc.mjs` and commit the regenerated `poker/offline/*.generated.js`.

### Server facts (`ws-server/poker/persistence/settled-hand-progress.mjs`)
- In `settledHandFacts`, compute the characters once per hand from the bot seats in `state.seats`
  (`isBot === true`) that are hand participants, using `settledAt`.
- Add `achievement.christmas: ['santa', ...]` (sorted, unique) to each non-bot participant's fact. Bots get `[]`.
- No extra query.

### Migration `supabase/migrations/20261221120000_poker_christmas_bot_achievements.sql`
- Extend the catalog `kind` check with `christmas_bot`. Insert 3 rows (`xmas26_santa` threshold 1,
  `xmas26_rudolph` 2, `xmas26_elf` 3; hidden false, enabled true, public true; PL/EN names and descriptions;
  icons 🎅 🦌 🧝) with `on conflict do nothing`.
- New `private.poker_achievement_unlock_christmas(p_user uuid, p_table uuid, p_hand text, p_at timestamptz, p_chars text[])` returns int:
  - Return 0 if settings are disabled or `p_at > '2027-01-06 22:59:59+00'`.
  - Insert matching enabled catalog codes into `public.poker_player_achievements` with `on conflict do nothing`,
    using `unlocked_at = p_at` (same as `record_hand`), `table_id` and `hand_id`.
  - Return the number inserted.
  - `security definer`, `search_path` pinned, revoked from public/anon/authenticated, `service_role` only.
- `create or replace private.poker_record_settled_hand` = the current body plus, inside the per-participant
  achievement block, a call guarded by `to_regprocedure` that runs only when `fact->'achievement'->'christmas'`
  is a non-empty array. Add the count to `v_achievement`. Errors go into `v_errors` as `christmas:<sqlstate>`.
- Add an entry in `supabase/production-migrations/manifest.json` (`needs-production-equivalent`), and
  pass `check-db-migrations`.

### API (`netlify/functions/_shared/poker-achievements.mjs`)
- Drop locked `christmas_bot` rows when `now > end`. Unlocked rows are always returned. The client renders
  name and icon from the API, so it needs no client catalog change unless the existing grid requires one (check).

## Tests (fundamental)
- `tests/poker-christmas-bot-characters.test.mjs`:
  - Shared vectors give identical results from the server module and the client function, extracted by
    loading `poker/poker-v2.js` in a vm sandbox like the existing presentation tests.
  - Results before and after the window boundaries.
  - Uniqueness per table and determinism.
  - With 3 bots, about 80% or more of sampled tables have a character.
- Extend `tests/poker-achievements.behavior.test.mjs` (PGlite, real migrations):
  - Christmas unlocks exactly once.
  - Nothing unlocks after the window or when the setting is disabled.
  - Bots and guests are never unlocked.
  - An error does not break missions or other achievements.
  - Locked items are filtered after the end, and unlocked ones are kept.
- Extend the `settledHandFacts` unit test.

## Rollout
1. PR (Draft): Codex review, max 3 rounds to 0×P0/P1/P2.
2. Stage (OWNER GO given 2026-12-21): DB Stage Apply, WS Preview of the PR head, Deploy Preview (= Stage).
   Then QA: web 1280/390, PL/EN, online + offline + Sit & Go, Stage APK artifact, and an achievement unlocked
   on Stage with a smoke account.
3. Production (each step needs a separate OWNER GO): migration equivalent, WS deploy, WWW Candidate/Publish,
   Android Release, plus the Play excluded-markets reminder.
4. 2027-01-07: verify that characters and locked items are gone. Code removal is optional later (a dormant time gate is harmless).
