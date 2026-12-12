# PR Risk Gate

Low-risk (`T0`) documentation PRs from `arcade-code-agent[bot]` can merge without OWNER approval once review-record metadata and scope checks pass, while `T1`/`T2` PRs require `@krzysztofcal` code-owner review.

Sources: `scripts/ops/pr-risk-tier.mjs`, `.github/CODEOWNERS`, `.github/workflows/pr-risk-gate.yml`.

## Tiers

- **T0:** Top-level unowned docs (`docs/antigravity-evaluation.md`, `docs/*-plan.md`, `docs/*-audit.md`) without operational/financial/security keywords (`prod`, `release`, `deploy`, `restart`, `recovery`, `disaster`, `runbook`, `vps`, `ledger`, `migration`, `secret`, `billing`, `security`, `csp`, `guard`, `chips`, `escrow`), `<=20` files, `<=800` changed lines, non-truncated.
- **T1:** Everything else (including odd/empty paths and downgraded T0-only PRs).
- **T2:** High-risk paths (`ws-server/`, `ws-tests/`, `shared/`, `poker/`, `mobile/`, `supabase/`, `netlify/`, `netlify.toml`, `_headers`, `infra/`, `.github/`, `.claude/`, `.specify/`, `.agents/`, `scripts/`, `package*.json`, `AGENTS.md`, `CLAUDE.md`, `REVIEW.md`, `skills.md`, `.gitattributes`, `.gitmodules`, `guard.config.json`, `docs/ops/`, top-level `docs/` with operational words, `specs/1159-*`, `specs/1229-*`, or `chips`/`ledger`/`billing`/`escrow`/`migration`/`secret`).

## How the gate works

`.github/workflows/pr-risk-gate.yml` runs on `pull_request` (`persist-credentials: false`), re-fetches the PR (failing if `head.sha` or `base.sha` drifted), fetches `.github/CODEOWNERS` from the base commit via the GitHub API (`?ref=<base.sha>`), and upserts one `<!-- pr-risk-gate -->` comment (`OWNER review required by CODEOWNERS: yes/no`). Running PR-head code is acceptable because any PR modifying gate code touches owned `scripts/` or `.github/` paths and requires OWNER code-owner review (GitHub evaluates `CODEOWNERS` from the base branch; the gate does too). Fork PRs with a read-only token cannot post comments (HTTP 403 is logged to stderr/step summary), while the check still runs and enforces its verdict.

- **Real ownership:** Ownership uses the current `filename` only (matching GitHub CODEOWNERS). A path is surely owned only when the last matching rule has owners under both case-sensitive and case-insensitive matching. Missing/empty CODEOWNERS, case disagreements, or renames out of an owned path (`split the PR or the OWNER merges via bypass`) fail closed in `enforce` mode.
- **Modes:** `shadow` (default) always concludes `success` and reports what `enforce` would do. `enforce` succeeds only when at least one file is surely owned OR the PR is T0-eligible (`T0`, non-draft, base `main`, author `arcade-code-agent[bot]`, no file surely owned, valid review record for exact `head.sha` with `p0=0, p1=0, p2=0`).
- **Review record (last block wins):** `<!-- pr-risk-review\nhead: <40-hex>\nreviewer: <1-200 chars>\np0: 0\np1: 0\np2: 0\n-->`. Note: the gate validates review-record **metadata** only; it cannot prove an independent review ran.
- **Agent rule:** `AGENTS.md` → *PR risk tiers and T0 auto-merge* holds the switch `PR_T0_AUTOMERGE_ENABLED` (default `false`). Agents never enable auto-merge while it is `false` or `PR_RISK_GATE_MODE` is not `enforce`.

## OWNER activation (Termux)

Until step 4, `required_approving_review_count: 1` still requires approval on all PRs. Compare `GET` before and after every `PUT`:

```bash
# 1. Switch gate mode to enforce
gh variable set PR_RISK_GATE_MODE --body enforce -R krzysztofcal/arcadePlatform

# 2. Add PR Risk Gate required check (integration_id 15368) to ruleset 12958021
gh api repos/krzysztofcal/arcadePlatform/rulesets/12958021 | jq -S . > /tmp/rs12958021.json
jq '{name,target,enforcement,bypass_actors,conditions,rules:[.rules[]|if .type=="required_status_checks" then .parameters.required_status_checks=((.parameters.required_status_checks//[])+[{context:"PR Risk Gate",integration_id:15368}]|unique_by(.context)) else . end]}|del(.rules[].parameters|nulls)' /tmp/rs12958021.json \
  | gh api -X PUT repos/krzysztofcal/arcadePlatform/rulesets/12958021 --input -
gh api repos/krzysztofcal/arcadePlatform/rulesets/12958021 | jq -S . | diff -u /tmp/rs12958021.json - || true
rm -f /tmp/rs12958021.json

# 3. Enable auto-merge
gh api -X PATCH repos/krzysztofcal/arcadePlatform -F allow_auto_merge=true

# 4. Only after steps 1-3, lower ruleset 27014940 approvals 1 -> 0 (keep require_code_owner_review: true)
gh api repos/krzysztofcal/arcadePlatform/rulesets/27014940 | jq -S . > /tmp/rs27014940.json
jq '{name,target,enforcement,bypass_actors,conditions,rules:[.rules[]|if .type=="pull_request" then .parameters.required_approving_review_count=0|.parameters.require_code_owner_review=true else . end]}|del(.rules[].parameters|nulls)' /tmp/rs27014940.json \
  | gh api -X PUT repos/krzysztofcal/arcadePlatform/rulesets/27014940 --input -
gh api repos/krzysztofcal/arcadePlatform/rulesets/27014940 | jq -S . | diff -u /tmp/rs27014940.json - || true
rm -f /tmp/rs27014940.json

# 5. OWNER merges a PR changing PR_T0_AUTOMERGE_ENABLED in AGENTS.md from false to true
```

### Rollback (reverse order; restore approvals to 1 first)

```bash
gh api repos/krzysztofcal/arcadePlatform/rulesets/27014940 | jq -S . > /tmp/rs27014940.json
jq '{name,target,enforcement,bypass_actors,conditions,rules:[.rules[]|if .type=="pull_request" then .parameters.required_approving_review_count=1 else . end]}|del(.rules[].parameters|nulls)' /tmp/rs27014940.json \
  | gh api -X PUT repos/krzysztofcal/arcadePlatform/rulesets/27014940 --input -
gh api repos/krzysztofcal/arcadePlatform/rulesets/27014940 | jq -S . | diff -u /tmp/rs27014940.json - || true
rm -f /tmp/rs27014940.json
gh api -X PATCH repos/krzysztofcal/arcadePlatform -F allow_auto_merge=false
gh api repos/krzysztofcal/arcadePlatform/rulesets/12958021 | jq -S . > /tmp/rs12958021.json
jq '{name,target,enforcement,bypass_actors,conditions,rules:[.rules[]|if .type=="required_status_checks" then .parameters.required_status_checks=[.parameters.required_status_checks[]|select(.context!="PR Risk Gate")] else . end]}|del(.rules[].parameters|nulls)' /tmp/rs12958021.json \
  | gh api -X PUT repos/krzysztofcal/arcadePlatform/rulesets/12958021 --input -
gh api repos/krzysztofcal/arcadePlatform/rulesets/12958021 | jq -S . | diff -u /tmp/rs12958021.json - || true
rm -f /tmp/rs12958021.json
gh variable set PR_RISK_GATE_MODE --body shadow -R krzysztofcal/arcadePlatform
```

## Release-train report

`node scripts/ops/release-train-report.mjs --from <latest release-* tag> [--to origin/main] [--out report.md]`

Local git only, with no network calls. For each first-parent commit, the report shows the PR, its tier and its CI areas. It also shows whether a WS Production deploy is needed, which `supabase/migrations/` files changed, which T2 changes need checking, and whether there are WWW changes.
