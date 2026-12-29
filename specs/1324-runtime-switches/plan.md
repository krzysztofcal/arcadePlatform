# Implementation Plan: Runtime feature switches (#1324)

**Spec**: [spec.md](spec.md) · Prior analysis: `docs/1324-runtime-switches-plan.md` (pilot #1589).

## Constraints
JSP-compatible browser JS (no client change expected), `klog`, one-line CSS selectors, fundamental tests only,
additive migrations (Stage via DB Stage Apply PR, Production equivalent with OWNER GO), Supabase egress rules,
Approved Procedures Only (new procedure documented in AGENTS.md).

## Design

### Migration `supabase/migrations/20261221150000_runtime_switches_v2.sql`
- Replace the `name` check on `private.feature_switches` with the 4-name allowlist.
- Insert `play_sales`, `xp_leaderboard`, `public_profiles` with `enabled = true` + initial history rows
  (`on conflict do nothing`).
- `grant select(name, enabled) ... to service_role` already exists; keep `set_feature_switch` owner-only.
- Production manifest entry `needs-production-equivalent`.

### Reader `netlify/functions/_shared/feature-switches.mjs`
- `createFeatureSwitches(sql, now)` → `isEnabled(name)`; allowlist constant `FEATURE_SWITCH_NAMES`; one query
  `select name, enabled from private.feature_switches` (bounded: allowlisted names only), 30 s TTL, coalesced misses,
  fail closed. Keep `createPhotoSwitch`/`tablePhotosEnabled` as thin compatible wrappers (existing tests).
- Call sites (env ceiling first, then switch, injectable for tests):
  - `poker-table-photo.mjs` unchanged behaviour via wrapper;
  - `profile-public.mjs` after `publicProfilesEnabled(env, event)` → 404 `not_found` when the switch is off;
  - XP leaderboard handler(s) using `leaderboardEnabled` → same disabled response as today;
  - `play-support-stage-client.mjs`: Production sales gate and `canCheckout` AND `isEnabled('play_sales')`;
    Stage sales gate likewise. `SALES_DISABLED` outcome unchanged.

### Workflow `.github/workflows/feature-switch.yml` + `scripts/ops/feature-switch.mjs`
- Validate job (no secrets): inputs, allowlist, reason, confirmation phrase, actor ∈ {OWNER, App}, `github.ref == main`.
- Apply job: `environment: feature-switch-${{ inputs.target }}`, secret `FEATURE_SWITCH_DB_URL`; script runs one
  transaction: `select ... for update`, verify revision/value, `private.set_feature_switch`, read back row and the
  history row, commit; prints JSON + `$GITHUB_STEP_SUMMARY`. Uses the existing `postgres` dependency. Lock/statement
  timeouts like `stage-db-migrate.mjs`. No retry.

### Docs
`docs/runtime-feature-switches.md` (runbook, OWNER setup, Termux one-liners), AGENTS.md (approved pathway +
new-feature rule), skills.md map, update `docs/1324-runtime-switches-plan.md` status.

## Tests (fundamental)
- Reader: allowlist, TTL, coalescing, fail closed on error/missing/malformed, single query for many names.
- Endpoints: switch off → disabled response for profiles, leaderboard, sales (Stage + Production paths); switch on →
  unchanged behaviour; env ceiling off always wins.
- Script: input/confirmation validation, stale revision/no change refusal (PGlite with the real migrations),
  history row written, readback mismatch → rollback.
- Workflow contract test (main only, environment name, no secrets in validate job), actionlint.

## Rollout
PR → Codex review (≤3 rounds) → merge (OWNER) → OWNER one-time environment setup → DB Stage Apply → Stage switch
flip test on public profiles (off → verify 404 within 30 s → on) → Production migration equivalent (GO) →
WWW release (GO) → Production flips only on OWNER request.
