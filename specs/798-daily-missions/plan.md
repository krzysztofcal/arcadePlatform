# Implementation Plan: Poker Daily Missions

**Branch**: `798-daily-missions` | **Date**: 2026-12-16 | **Spec**: [spec.md](spec.md)

**OWNER decisions (2026-12-16)**: all spec defaults accepted:
- 3 missions per day, 50–150 CH each, plus 100 CH for all three (daily total ≤ 400 CH);
- manual Claim;
- registered players only;
- reset at 00:00 UTC;
- single-player hands vs bots count;
- CH only, no cosmetics.

## Summary

The server counts mission progress inside the existing, idempotent hand settlement audit write, in the same transaction. A Netlify function reads today's missions and pays completed ones through the existing chips ledger. The lobby Bonus tab shows a missions card that uses the shared reward animation. Everything is behind a server switch that is off by default.

## Technical Context

- **Server game**: WS (`ws-server/`) is authoritative. `maybeWriteSettlementAudit` in `ws-server/poker/persistence/persisted-state-writer.mjs` inserts one `HAND_SETTLED` row per (table, hand) with `on conflict … do nothing returning id`. Only a fresh insert proceeds, so hooking progress after a successful insert, in the same `tx`, gives exactly-once counting across retries, reconnects and WS restarts.
- **Settlement data available there**: `auditMeta.participants[]` holds `{userId, seatNo, folded, startingStack, endingStack, contribution, payout}`, together with `winners`, `potsAwarded` and the table stakes/buy-in from the persisted state.
- **Payments** (changed during implementation): `netlify/functions/poker-missions.mjs` posts directly through the chips ledger's `postTransaction`. It uses `tx_type = 'POKER_MISSION_REWARD'` with full ledger replay, USER +amount and GENESIS −amount, and idempotency key `poker-mission:<user>:<day>:<slot|all>`. The claim is recorded on the mission row or in `poker_mission_all_claims`. The deferred quota guard still requires a campaign receipt for every new `PROMO_BONUS`. Apply the enum migration before enabling the updated payout function.
- **Client**: lobby Bonus tab (`poker/index.html`, `poker/poker.js`), shared presentation (#1557), `ArcadeRewardFx` with `amount` and `sound` (#1522), i18n in `js/i18n.js`, analytics allowlist in `js/poker-events.js`.
- **Constraints**:
  - JSP-compatible ES5 IIFE, CSS one line per selector, `klog` only, no native dialogs;
  - additive API and WS changes (`AGENTS.md` → Installed app compatibility);
  - Supabase egress rules: reads are bounded to one user and one day, with no history scans;
  - fundamental tests only.
- **Implementation**: Claude Code does all implementation and review (agy and Codex are unavailable, OWNER 2026-12-16).
- **Research**: done during planning; see [research.md](research.md) (R1–R11). Voluntary actions use `poker_actions.meta.source = 'human'`, which also excludes timeouts and bots. Big blind comes from `poker_tables.stakes`. Guests never reach the counter, with a defensive chips-account check. Showdown means `reason = 'computed'`. The hook point and savepoint pattern are already in the codebase. No new DB roles are needed.

## Constitution Check

- Server authoritative; clients never report progress. ✅
- Money moves only through the chips ledger with idempotency keys. ✅
- Migrations are forward-only, Stage via DB Stage Apply PR, and Production equivalents need OWNER GO. ✅
- WS deploy, WWW publish and APK each through their approved workflows with OWNER GO. ✅
- No popups; PL/EN; additive contracts; fundamental tests only. ✅
- High-risk areas touched: WS settlement persistence and the chips ledger. Races here are at least P2 (REVIEW.md §3), so the mission write must not be able to fail the settlement. See the design: a failure must not block a hand.

## Design

### Data model

- `private.poker_mission_catalog(code text pk, kind text check in ('hands_played','hands_won','showdowns','big_pot'), difficulty text check in ('easy','medium','hard'), target int, reward int check 1..1000, enabled bool)`, seeded with about 10 entries (each kind at 2–3 difficulties; rewards easy 50, medium 100, hard 150).
- `private.poker_mission_settings(singleton bool pk, enabled bool default false, all_bonus int default 100, daily_cap int default 400)`.
- `public.poker_mission_days(user_id uuid, day date, slot smallint 1..3, code text, kind text, target int, reward int, progress int default 0, completed_at timestamptz, primary key(user_id, day, slot))`. It holds the assignment and progress; the reward is fixed at issue time. Retention: rows older than 30 days are deleted by the same sweep (payment history stays in the ledger).
- `public.poker_mission_hands(user_id uuid, table_id uuid, hand_id text, day date, primary key(user_id, table_id, hand_id))`. It is an idempotency guard; retention ≤ 2 days, swept with existing cleanup or a cheap `delete … where day < current_date - 1`.
- RLS on; `revoke all` from `public, anon, authenticated`; grants to `service_role` only, following the `private.profile_terms_policy` pattern. WS and Netlify use the same `SUPABASE_DB_URL` connection (research R8).
- Account deletion: delete rows by `user_id`, following the existing deletion pattern; paid ledger rows stay.

### Assignment (deterministic, lazy)

`private.poker_mission_assign(user_id, day)` (SQL, `security definer`, `search_path=''`) inserts the 3 rows for (user, day) if they are missing (`on conflict do nothing`, so concurrent callers are safe). It picks one easy, one medium and one hard entry with 3 distinct kinds, using a stable hash of `user_id || day`. It runs both from the read API and on the first counted hand, so progress never waits for a lobby visit.

### Counting (WS)

After `maybeWriteSettlementAudit` inserts the row, and only if the settings say enabled:

- for each participant with ≥ 1 accepted action with `meta.source = 'human'` in this hand (one indexed query, research R1) who owns a user chips account (R4):
  - insert `poker_mission_hands` (on conflict do nothing);
  - if it was inserted, assign today's missions and increment matching rows with one `update … set progress = least(target, progress + delta), completed_at = coalesce(completed_at, case when progress + delta >= target then now() end)`.
- Kinds:
  - `hands_played` +1;
  - `hands_won` +1 if `payout > 0` and the player is in `winners`;
  - `showdowns` +1 if the hand reached showdown and the player did not fold;
  - `big_pot` +1 if `payout - contribution >= K × big blind`.
- Cost on the hot path: one settings read per settled hand (cached in WS memory for 60 s), then 2–3 small single-user statements per counted participant. No progression or history reads.
- Failure isolation: the mission update runs in a savepoint. On any error it rolls back to the savepoint, logs `ws_mission_progress_failed` with `klog`, and lets the settlement commit. Missions are best-effort; settlement is not.
- No new WS frame in v1. The client refreshes missions when the Bonus tab opens, the lobby regains focus, or the player returns from a table. This avoids any compatibility risk for installed APKs.

### API (Netlify `netlify/functions/poker-missions.mjs`)

- `GET`: verify the JWT (registered user) and that the feature is enabled. It assigns today's missions if missing and returns `{enabled, day, resetsAt, missions:[{slot, kind, target, progress, reward, completedAt, claimed}], allBonus:{reward, claimable, claimed}}`.
- `POST {slot}` accepts 1, 2, 3 or `"all"`. It locks the relevant mission rows for today (UTC), checks eligibility and the daily cap, then records the ledger payment and mission receipt in one transaction. It returns `{claimed, amount, account:{balance}}` (the same shape the reward animation uses). Errors: `mission_not_complete`, `mission_expired`, `already_claimed`, `missions_disabled`.
- CORS, rate limit (existing pattern), `cache-control: no-store`, fail-closed for payments.

### Client

- Lobby Bonus tab: a "Today's missions / Misje dnia" card with 3 rows (text, bar, reward, Claim) plus the "All three" row and a reset countdown.
- Claim uses `ArcadeRewardFx.start(button, {amount, sound: 'bonus_coins'})`, then confirm/cancel.
- The Bonus tab dot also lights for claimable missions.
- Guests see a sign-in prompt.
- Texts in `js/i18n.js` (shared dictionary). Allowlist `poker_mission_complete` and `poker_mission_claim` (no params).
- Android packages the shared UI and allows the same two event names in `PokerAnalyticsPlugin.java`.

### Rollout

1. PR A (server) shipped to WS Preview after Stage applied `20261216150000_poker_daily_missions.sql`. For the payout fix the OWNER must separately dispatch DB Stage Apply PR from `main` for the approved open PR SHA and hash of `20261216160000_poker_mission_reward.sql`. Verify the apply receipt before testing the updated claim on the matching Deploy Preview.
2. PR B (client): lobby card, i18n, analytics. Deploy Preview against Stage, screenshots at 390×844 and 1280×800.
3. Production: migration equivalent (GO), WS deploy (GO), WWW Candidate/Publish (GO), switch on (GO), then the next APK.

## Project Structure

```text
specs/798-daily-missions/{spec.md, plan.md, tasks.md}
supabase/migrations/20261216150000_poker_daily_missions.sql
supabase/migrations/20261216160000_poker_mission_reward.sql
supabase/production-migrations/manifest.json   (forward_only entry)
ws-server/poker/persistence/persisted-state-writer.mjs   (hook after settlement audit)
ws-server/poker/persistence/mission-progress.mjs         (new, pure delta calc + SQL)
netlify/functions/poker-missions.mjs                      (new)
netlify/functions/_shared/chips-ledger.mjs               (mission reward type and full replay)
poker/index.html, poker/poker.js, poker/poker.css, js/i18n.js, js/poker-events.js
tests/poker-missions.behavior.test.mjs (PGlite), ws-server/poker/persistence/mission-progress.behavior.test.mjs,
tests/app-api-contract.test.mjs (new fields), tests/poker-ui.behavior.test.mjs (claim sequencing and account isolation)
```

## Complexity Tracking

| Item | Why needed | Simpler alternative rejected because |
|---|---|---|
| `poker_mission_hands` guard table | exactly-once per (user, hand) even if a mission update is retried separately | relying only on the `HAND_SETTLED` insert is enough while the hook stays inside that tx; the guard also protects the savepoint retry and future pushes. It is tiny, with 2-day retention |
| Savepoint around the mission update | settlement must never fail because of missions | the same tx without a savepoint would abort the settlement on a mission error |
