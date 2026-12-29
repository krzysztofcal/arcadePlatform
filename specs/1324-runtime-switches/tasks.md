# Tasks: Runtime feature switches (#1324)

Implementation: Antigravity (agy) in `agy/1324-runtime-switches`; coordination, verification, integration: Claude Code;
review: Codex `gpt-6.3-astra` ≤3 rounds.

- [ ] T001 Migration v2 + manifest + `check-db-migrations`.
- [ ] T002 Generic cached reader + compatible photo wrapper + reader tests.
- [ ] T003 Gates: public profiles, XP leaderboard, Play sales (Stage + Production) + endpoint tests.
- [ ] T004 `scripts/ops/feature-switch.mjs` + PGlite tests.
- [ ] T005 `.github/workflows/feature-switch.yml` + contract test + actionlint.
- [ ] T006 Docs: runbook, AGENTS.md pathway + new-feature rule, skills.md, plan status.
- [ ] T007 Coordinator verification, Codex review, Draft PR.
- [ ] T008 After merge: OWNER environment setup, DB Stage Apply, Stage flip test.
- [ ] T009 Production migration equivalent + WWW release (each OWNER GO).
