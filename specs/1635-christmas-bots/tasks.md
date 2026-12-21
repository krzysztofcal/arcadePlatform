# Tasks: Christmas bot characters (#1635)

**Input**: [spec.md](spec.md), [plan.md](plan.md). Implementation: Antigravity (agy) in its own `agy/*` worktree;
coordination, verification and integration: Claude Code. Review: Codex `gpt-6.3-astra`, max 3 rounds.

## Phase 1: Shared resolver
- [ ] T001 `ws-server/poker/shared/christmas-bot-characters.mjs`: resolver + window constants (plan § Resolver).
- [ ] T002 Client copy in `poker/poker-v2.js`; parity, window, uniqueness and frequency tests in `tests/poker-christmas-bot-characters.test.mjs`.

## Phase 2: Client presentation
- [ ] T003 Character avatars: 3 SVG sources + 3 WebP 256×256 (`poker/assets/avatars/bots/xmas-*-v1.webp`).
- [ ] T004 `assignBotPresentations` override (names PL/EN, avatar, `christmas` field).
- [ ] T005 Lines: i18n PL/EN phrases, greeting, reaction replacement, optional win line, 8 s throttle, bot reactions setting.
- [ ] T006 Regenerate the offline renderer (`scripts/build-poker-offline-poc.mjs`); check the Android packaging list covers the new assets.

## Phase 3: Achievements
- [ ] T007 `settledHandFacts` adds `achievement.christmas` (server resolver at settledAt); unit test.
- [ ] T008 Migration + production manifest entry; `check-db-migrations`.
- [ ] T009 API filter for locked `christmas_bot` items after the end; PGlite behavior tests.

## Phase 4: Verification and review
- [ ] T010 Coordinator: diff review, test rerun, screenshots (online/offline/Sit & Go, 1280/390, PL/EN).
- [ ] T011 Codex review rounds (≤3) → 0×P0/P1/P2; Draft PR.
- [ ] T012 Stage: DB Stage Apply, WS Preview, Deploy Preview QA, achievement unlock with a Stage smoke account, Stage APK.

## Phase 5: Production (separate OWNER GO for each)
- [ ] T013 Production migration equivalent.
- [ ] T014 WS Production deploy.
- [ ] T015 WWW Candidate + Publish.
- [ ] T016 Android Release (alpha/closed), excluded-markets reminder.
- [ ] T017 2027-01-07 check: characters and locked items gone, unlocked kept.
