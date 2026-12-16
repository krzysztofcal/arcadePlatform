# Implementation Plan: Poker Achievements

**Branch**: `803-achievements` | **Date**: 2026-12-16 | **Spec**: [spec.md](spec.md) | **Research**: [research.md](research.md)

## Summary
Server-authoritative achievements counted in an isolated savepoint after the idempotent `HAND_SETTLED` insert (like missions), plus lazy bankroll milestones on read; an API for Account/public profile; Account and public-profile UI on WWW and Android. Off by default.

## Technical Context
- WS settlement hook (research R1–R5), Netlify read API, Supabase migration (Stage via DB Stage Apply PR, Production equivalent with OWNER GO).
- Constraints: JSP/ES5, one CSS line per selector, `klog`, additive API, fundamental tests, Supabase egress rules, Codex review on every PR (agy unavailable).
- Implementation: Claude Code; review: Codex (`codex-review`) + Claude self-review.

## Constitution Check
Server authoritative ✅ · no ledger writes (cosmetic rewards) ✅ · migrations forward-only, Stage before Production ✅ · settlement never fails (savepoint) ✅ · hole cards never exposed ✅ · additive contracts ✅ · OWNER GO per environment step ✅.

## Design

### Migration `supabase/migrations/<ts>_poker_achievements.sql`
- `private.poker_achievement_settings(singleton, enabled=false)`.
- `private.poker_achievement_catalog(code pk, kind check in ('wins','showdown_wins','hands_played','rank_win','royal_flush','high_card_win','big_pot','bankroll'), threshold int, hidden bool, enabled bool, name_en, name_pl, desc_en, desc_pl, icon)` seeded with the 15 entries of the spec (rank_win threshold = category number; royal_flush its own predicate; bankroll threshold = CH; texts filled at least for hidden entries).
- `public.poker_player_stats(user_id pk → auth.users cascade, hands_played, hands_won, showdown_wins, updated_at)`.
- `public.poker_player_achievements(user_id → auth.users cascade, code, unlocked_at, seen_at, table_id, hand_id, primary key(user_id, code))`.
- `public.poker_achievement_hands(user_id, table_id, hand_id, day, pk(user_id, table_id, hand_id))`, 2-day per-user trim.
- `private.poker_achievement_record_hand(p_user, p_table, p_hand, p_settled_at timestamptz, p_won, p_showdown_win, p_category, p_royal, p_high_card_win, p_best_pot_share, p_big_blind)` → enabled check, guard insert, counters upsert, unlock inserts `on conflict do nothing` for every satisfied catalog entry (big pot only when `p_big_blind > 0`); returns number of new unlocks.
- RLS on, `revoke` from `public, anon, authenticated`, `service_role` only.

### WS module `ws-server/poker/persistence/achievement-progress.mjs`
- Pure `achievementHandFacts({participant, auditMeta, showdownHands, bigBlind})` → `{won, showdownWin, category, royal, highCardWin, bestPotShare}` (no hole-card input).
- `recordAchievementProgress({tx, tableId, auditMeta, state, klog})`: passes `state.handSettlement.settledAt` as `p_settled_at` (= unlocked_at); savepoint; cached enabled flag (60 s); back-off only on missing schema (`42P01`/`42883`); human participants (R2); stakes (R5); per human: chips-account check and the SQL function. Log class `ws_achievement_progress_failed` (ERROR) added to the WS log policy.
- Called in `maybeWriteSettlementAudit` right after `recordMissionProgress`.

### API `netlify/functions/poker-achievements.mjs`
- `GET` (JWT): enabled flag; evaluate bankroll milestones from the active USER balance (idempotent insert); return `{enabled, total, unlocked, items, stats:{handsPlayed, handsWon}}`. Non-hidden items: `{code, kind, threshold, unlocked, unlockedAt, isNew}`. Hidden locked items: anonymous `{hidden:true, unlocked:false}` (no code). Hidden unlocked items: `{code, unlockedAt, isNew, name, description, icon}` from the catalog in the request language.
- `POST {seen: [codes]}`: set `seen_at` only for the listed codes of the caller where `seen_at is null` (codes shown by the last GET; review F09).
- `profile-public`: add `achievements` (unlocked items with `kind <> 'bankroll'` only: code, date, and `icon` for hidden ones; no table/hand refs) and `achievementsCount` computed from the same filtered list, only when enabled. The client map and translations contain only non-hidden achievements.
- CORS, `no-store`, fail-closed `503`, strict bodies.

### Client
- `js/achievements.js` (shared, ES5 IIFE): fixed `code → {icon, i18n keys}` map, render grid into a container.
- Account: "Achievements / Osiągnięcia" card (count, grid, "New" marks; POST seen after render).
- Public profile: strip with count + unlocked icons.
- `js/i18n.js` PL/EN names and descriptions; packaged for Android via the existing page bundling.

### Rollout
PR A server (migration, WS, API, tests) → Stage apply + WS Preview + enable on Stage → **wait 60 s after every switch change** → non-financial API/UI QA with smoke account B → **STOP**: a gameplay smoke (JOIN, buy-in, playing hands) needs a separate OWNER GO per the Stage test-account rules → settlement timing check vs SC-002 → PR B client → Production migration equivalent (GO) → WS deploy (GO) → WWW Candidate/Publish (GO) → enable (GO) → next APK.

## Project Structure
```text
specs/803-achievements/{spec,research,plan,tasks}.md
supabase/migrations/<ts>_poker_achievements.sql (+ production manifest entry)
ws-server/poker/persistence/achievement-progress.mjs (+ hook in persisted-state-writer.mjs, log policy)
netlify/functions/poker-achievements.mjs, netlify/functions/profile-public.mjs (additive)
js/achievements.js, js/account-page.js, account.html, js/public-profile-page.js, profile page html, css, js/i18n.js
tests/poker-achievements.behavior.test.mjs (PGlite), tests/app-api-contract.test.mjs
```

## Complexity Tracking
| Item | Why | Simpler alternative rejected |
|---|---|---|
| Separate module/savepoint from missions | missions are Codex-owned and live; isolate failures and ownership | merging into mission-progress would couple two features and their rollouts |
| Lifetime stats table | thresholds (10/100/1000 hands, wins) need counts | recounting from `poker_actions` is impossible (days of retention) and costly |
