# PR Risk Gate

Low-risk (`T0`) documentation PRs from `arcade-code-agent[bot]` can merge without OWNER approval once independent AI review and metadata checks pass, while `T1` and `T2` PRs continue to require `@krzysztofcal` code-owner review.

Source of truth:
- Classifier & gate CLI: `scripts/ops/pr-risk-tier.mjs`
- Code owners: `.github/CODEOWNERS`
- Workflow: `.github/workflows/pr-risk-gate.yml`
- Release train report: `scripts/ops/release-train-report.mjs`

## Risk tiers

| Tier | Scope | Review & merge requirement |
| --- | --- | --- |
| **T0** | Top-level unowned docs only (`docs/antigravity-evaluation.md`, `docs/*-plan.md`, `docs/*-audit.md`), excluding operational/financial/security keywords (`prod`, `release`, `deploy`, `restart`, `recovery`, `disaster`, `runbook`, `vps`, `ledger`, `migration`, `secret`, `billing`, `security`, `csp`, `guard`, `chips`, `escrow`), `<= 20` files, `<= 800` changed lines, non-truncated file list | No CODEOWNERS match. Eligible for auto-merge when non-draft, base `main`, author `arcade-code-agent[bot]`, and a valid `pr-risk-review` record for the current `head.sha` reports `p0=0`, `p1=0`, `p2=0`. |
| **T1** | Standard changes not matching T0 or T2 (e.g. `js/`, `css/`, `portal/`, `tests/`, `specs/` other than `1159-*`/`1229-*`, non-T0 `docs/`, or T0-only PRs downgraded for size/truncation/empty list, or unknown/odd paths) | Owned by `* @krzysztofcal` in `.github/CODEOWNERS`. OWNER approval required (and downgraded T0-only PRs fail the gate in `enforce` mode because CODEOWNERS does not cover their paths). |
| **T2** | High-risk surfaces: `ws-server/`, `ws-tests/`, `shared/`, `poker/`, `mobile/`, `supabase/`, `netlify/`, `netlify.toml`, `_headers`, `infra/`, `.github/`, `.claude/`, `.specify/`, `.agents/`, `scripts/`, `package.json`, `package-lock.json`, `AGENTS.md`, `CLAUDE.md`, `REVIEW.md`, `skills.md`, `.gitattributes`, `.gitmodules`, `guard.config.json`, `docs/ops/`, top-level `docs/` with operational words, `specs/1159-*`, `specs/1229-*`, or any path containing `chips`, `ledger`, `billing`, `escrow`, `migration`, `secret` (case-insensitive) | Owned by `@krzysztofcal` in `.github/CODEOWNERS`. OWNER approval required. |

Note: Both `filename` and `previous_filename` (for renames) are classified; PR tier is the maximum file tier.

## How the gate works

The workflow `.github/workflows/pr-risk-gate.yml` runs on `pull_request_target` (checking out only the base `main` branch with `persist-credentials: false`, never PR head code) and executes `node scripts/ops/pr-risk-tier.mjs gate`. It re-fetches the PR from GitHub REST API, paginates PR files (up to 3,000, setting `truncated: true` if capped), reads `.github/CODEOWNERS` from the base checkout, evaluates the gate, and creates or updates one `<!-- pr-risk-gate -->` summary comment authored by `github-actions[bot]` (showing `OWNER review required by CODEOWNERS: yes/no`).

### Real CODEOWNERS ownership check

Rather than assuming every `T1`/`T2` path is owned, `evaluateGate` parses `.github/CODEOWNERS` from the base checkout and checks both `filename` and `previous_filename`:
- A path is **surely owned** only when the last matching `CODEOWNERS` rule has owners under **both** case-sensitive and case-insensitive matching.
- `OWNER review required by CODEOWNERS` is `yes` when `.github/CODEOWNERS` is non-empty and at least one changed file is surely owned (so GitHub's ruleset will enforce `@krzysztofcal` review).
- `T0` auto-merge eligibility requires `.github/CODEOWNERS` to be valid, every file to classify as `T0`, and no file to be surely owned.
- Missing, unreadable, or empty `.github/CODEOWNERS` fails closed (`failure` in `enforce` mode).
- Case-variant paths where classifier and `CODEOWNERS` disagree (for example `docs/Foo-PROD-plan.md` or `docs/foo-Plan.md`) are not surely owned and are not `T0`, so they fail closed in `enforce` mode.

### Modes: `shadow` vs `enforce`

- **`shadow` (default):** Always concludes `success` while logging in the decision packet what `enforce` would decide.
- **`enforce`:**
  - Concludes `success` when at least one changed file is surely owned in `.github/CODEOWNERS` (`OWNER code-owner review required (enforced by GitHub ruleset)`), OR when `t0AutoMergeEligible` is `true`.
  - Concludes `failure` otherwise (missing/empty `CODEOWNERS`, unowned non-`T0` / case-variant paths, downgraded `T0` PRs with `>20` files / `>800` lines / empty / truncated, or `T0` PRs missing a valid current-HEAD review record).

### Review record format (AND with CODEOWNERS)

To satisfy `T0` auto-merge eligibility, the PR description (`body`) must contain a review record block (the **last** block in the body wins):

```markdown
<!-- pr-risk-review
head: <40-hex-sha>
reviewer: <1-200 char reviewer identifier>
p0: 0
p1: 0
p2: 0
-->
```

`p0`, `p1`, and `p2` must be non-negative integers equal to `0`, and `head` must match the current PR `head.sha`. Note that the gate validates the **review-record metadata** only — it cannot cryptographically prove that an independent AI review actually ran. Both requirements apply together (`AND`): `.github/CODEOWNERS` enforces `@krzysztofcal` approval on every owned non-T0 path, while `PR Risk Gate` verifies that unowned T0 PRs stay within T0 scope and carry clean current-HEAD review-record metadata.

### What agents may do with T0

- `PR_T0_AUTOMERGE_ENABLED` and the agent auto-merge rule are **not yet present in `AGENTS.md`**: the OWNER must add them (agents are not allowed to edit their own merge rules). Until then, agents must never enable auto-merge.
- Once `PR_T0_AUTOMERGE_ENABLED: true` is added by the OWNER, agents (`arcade-code-agent[bot]`) may enable auto-merge (squash) on a PR **only** when `PR Risk Gate` reports `t0AutoMergeEligible` (`T0`, non-draft, base `main`, author `arcade-code-agent[bot]`, valid current-HEAD review record with `p0=0, p1=0, p2=0`).
- Agents must never merge `T1`/`T2` PRs or bypass OWNER approval.

## Release-train report

Run locally against Git history (no network calls):

```bash
node scripts/ops/release-train-report.mjs --from release-20261203-47135517007
```

Options:
- `--from <git-ref>` (required, typically the latest `release-*` tag)
- `--to <git-ref>` (optional, default `origin/main`)
- `--out <file.md>` (optional, writes Markdown to a file instead of stdout)

The report classifies each first-parent commit in `from..to` by risk tier and CI impact (`scripts/ci-impact.mjs`), and summarizes whether WS Production deploy (`deploy_ws`) is needed, which `supabase/migrations/` files changed, which T2 changes need review, and whether WWW changes (`web`) occurred.

## OWNER activation (Termux)

Note: Until step 4 is applied, nothing becomes easier to merge (`required_approving_review_count: 1` still requires one approval on every PR). Before and after each `PUT`, inspect and compare the `GET` ruleset output to verify only the intended field changed. Run these steps in Termux using your logged-in `gh` CLI:

1. Switch the workflow mode variable to `enforce`:

```bash
gh variable set PR_RISK_GATE_MODE --body enforce -R krzysztofcal/arcadePlatform
```

2. Update ruleset `12958021` ("main is protected"): add required status check context `PR Risk Gate` (`integration_id: 15368`) next to `actionlint` (compare `GET` output before and after `PUT`):

```bash
gh api repos/krzysztofcal/arcadePlatform/rulesets/12958021 | jq -S . > /tmp/rs12958021-before.json
jq '{name, target, enforcement, bypass_actors, conditions, rules: [.rules[] | if .type == "required_status_checks" then .parameters.required_status_checks = ((.parameters.required_status_checks // []) + [{context: "PR Risk Gate", integration_id: 15368}] | unique_by(.context)) else . end]} | del(.rules[].parameters | nulls)' /tmp/rs12958021-before.json \
  | gh api -X PUT repos/krzysztofcal/arcadePlatform/rulesets/12958021 --input -
gh api repos/krzysztofcal/arcadePlatform/rulesets/12958021 | jq -S . | diff -u /tmp/rs12958021-before.json - || true
rm -f /tmp/rs12958021-before.json
```

3. Enable repository auto-merge:

```bash
gh api -X PATCH repos/krzysztofcal/arcadePlatform -F allow_auto_merge=true
```

4. Only after steps 1–3 are verified, update ruleset `27014940` ("main requires OWNER code owner review"): set `required_approving_review_count` from `1` to `0` while keeping `require_code_owner_review: true` (compare `GET` output before and after `PUT`):

```bash
gh api repos/krzysztofcal/arcadePlatform/rulesets/27014940 | jq -S . > /tmp/rs27014940-before.json
jq '{name, target, enforcement, bypass_actors, conditions, rules: [.rules[] | if .type == "pull_request" then .parameters.required_approving_review_count = 0 | .parameters.require_code_owner_review = true else . end]} | del(.rules[].parameters | nulls)' /tmp/rs27014940-before.json \
  | gh api -X PUT repos/krzysztofcal/arcadePlatform/rulesets/27014940 --input -
gh api repos/krzysztofcal/arcadePlatform/rulesets/27014940 | jq -S . | diff -u /tmp/rs27014940-before.json - || true
rm -f /tmp/rs27014940-before.json
```

5. OWNER-only `AGENTS.md` switch: `PR_T0_AUTOMERGE_ENABLED` and the agent auto-merge rule are not in `AGENTS.md` yet (agents are not allowed to edit their own merge rules). The OWNER adds and merges `PR_T0_AUTOMERGE_ENABLED: true` and the T0 auto-merge rule to `AGENTS.md`; until then, agents never enable auto-merge.

### Rollback

Reverse in strict reverse order — restore `required_approving_review_count: 1` **first** (compare `GET` output before and after each `PUT`):

```bash
gh api repos/krzysztofcal/arcadePlatform/rulesets/27014940 | jq -S . > /tmp/rs27014940-before.json
jq '{name, target, enforcement, bypass_actors, conditions, rules: [.rules[] | if .type == "pull_request" then .parameters.required_approving_review_count = 1 else . end]} | del(.rules[].parameters | nulls)' /tmp/rs27014940-before.json \
  | gh api -X PUT repos/krzysztofcal/arcadePlatform/rulesets/27014940 --input -
gh api repos/krzysztofcal/arcadePlatform/rulesets/27014940 | jq -S . | diff -u /tmp/rs27014940-before.json - || true
rm -f /tmp/rs27014940-before.json
gh api -X PATCH repos/krzysztofcal/arcadePlatform -F allow_auto_merge=false
gh api repos/krzysztofcal/arcadePlatform/rulesets/12958021 | jq -S . > /tmp/rs12958021-before.json
jq '{name, target, enforcement, bypass_actors, conditions, rules: [.rules[] | if .type == "required_status_checks" then .parameters.required_status_checks = [.parameters.required_status_checks[] | select(.context != "PR Risk Gate")] else . end]} | del(.rules[].parameters | nulls)' /tmp/rs12958021-before.json \
  | gh api -X PUT repos/krzysztofcal/arcadePlatform/rulesets/12958021 --input -
gh api repos/krzysztofcal/arcadePlatform/rulesets/12958021 | jq -S . | diff -u /tmp/rs12958021-before.json - || true
rm -f /tmp/rs12958021-before.json
gh variable set PR_RISK_GATE_MODE --body shadow -R krzysztofcal/arcadePlatform
```

Also revert `PR_T0_AUTOMERGE_ENABLED` to `false` in `AGENTS.md`.
