# PR Risk Gate

Low-risk (`T0`) PRs from `arcade-code-agent[bot]` in approved T0 lanes can merge without OWNER approval once review-record metadata, patch/content checks, and scope limits pass, while `T1`/`T2` PRs require `@krzysztofcal` code-owner review (or explicit `@krzysztofcal` approval on the exact PR `head.sha` for unowned paths).

Sources: `scripts/ops/pr-risk-tier.mjs`, `.github/CODEOWNERS`, `.github/workflows/pr-risk-gate.yml`.

## Tiers & T0 Lanes

Overall T0 limits: `<=20` files, `<=800` changed lines, non-truncated, valid paths only.

- **T0 (`docs` lane):**
  - Top-level unowned docs (`docs/antigravity-evaluation.md`, `docs/*-plan.md`, `docs/*-audit.md`) without operational/financial/security keywords (`prod`, `release`, `deploy`, `restart`, `recovery`, `disaster`, `runbook`, `vps`, `ledger`, `migration`, `secret`, `billing`, `security`, `csp`, `guard`, `chips`, `escrow`).
  - `specs/**/*.md` whose lower-cased path contains none of those operational keywords and none of `operation`, `activation`, `incident`, `legal`, `privacy`, `terms`, `consent` (`specs/1159-*`, `specs/1229-*`, and T2 keywords stay `T2`).
- **T0 (`tests` lane):**
  - `tests/**` files with GitHub file status `added` only and no `previous_filename` (`modified`/`removed`/`renamed` → `T1`; T2 keywords stay `T2`).
  - `scripts/test-all.mjs` (exact-file exception checked before the `scripts/` T2 prefix) ONLY when its patch is present, has zero removed lines, and every added line matches `run("node", ["tests/<path>.test.mjs"], "<slug>");` or `run("node", ["--test", "tests/<path>.test.mjs"], "<slug>");` (`<path>` chars `[A-Za-z0-9._/-]` without odd path syntax, `<slug>` `[a-z0-9-]`). Missing patch → `T1`.
- **T0 (`frontend` lane):**
  - `css/**/*.css`.
  - `js/**/*.js` excluding `js/auth/`, `js/chips/`, `js/vendor/`, `js/xp/`, `js/core/`, and any file whose lower-cased subpath contains: `consent`, `klaro`, `analytics`, `auth`, `supabase`, `xp`, `profile`, `privacy`, `ugc`, `billing`, `chips`, `ledger`, `admin`, `recorder`, `secure`, `gate`, `policy`, `security`, `csp`.
  - Raster images under `assets/**` and `img/**` with extensions `png`, `webp`, `jpg`, `jpeg`, `gif` (no `svg`).
  - **Content checks:** A diff patch is required for `css`/`js` files (missing patch → `T1`), and any patch present on a frontend-lane file is checked on added lines; any added line containing `://`, protocol-relative `//` in strings or `url(...)` (`/["'`(]\s*\/\/[^\s\/]/`), `eval` (`/\beval\b/`), any `Function` identifier (`/\bFunction\b/`), `new Function`, `import`/`export` at line start or after `;`, `{`, `}` or `*/` (`/(?:^|[;{}]|\*\/)\s*(?:import|export)\b/`), `setTimeout`/`setInterval` (also `?.`) with string arguments, `javascript:`/`vbscript:` URIs, active `data:` URIs (`text/`, `image/svg+xml`, `application/`), `document.write`, `document.cookie`, `innerHTML`, `insertAdjacentHTML`, `outerHTML`, `srcdoc` (case-insensitive), `console.log`, `import(`, or `<script` (case-insensitive) downgrades the file to `T1` (normal `// comment` lines remain allowed). (Binary raster images have no text patch on GitHub; if a patch is present, it is also checked.)
  - **Lane limits:** At most `10` frontend files and `300` frontend changed lines in total; otherwise `T1`.
- **T1:** Everything else (including odd/empty paths, excluded paths, failed patch/content checks, and oversized T0 PRs).
- **T2:** High-risk paths (`ws-server/`, `ws-tests/`, `shared/`, `poker/`, `mobile/`, `supabase/`, `netlify/`, `netlify.toml`, `_headers`, `infra/`, `.github/`, `.claude/`, `.specify/`, `.agents/`, `scripts/` except valid `scripts/test-all.mjs` additions, `package*.json`, `AGENTS.md`, `CLAUDE.md`, `REVIEW.md`, `skills.md`, `.gitattributes`, `.gitmodules`, `guard.config.json`, `docs/ops/`, top-level `docs/` with operational words, `specs/1159-*`, `specs/1229-*`, or `chips`/`ledger`/`billing`/`escrow`/`migration`/`secret`).

## CODEOWNERS structure

`.github/CODEOWNERS` follows the **unown then re-own** pattern (GitHub evaluates top-to-bottom; last matching line wins) and is kept in sync with `T0_CODEOWNERS_UNOWNED` / `T0_CODEOWNERS_REOWNED` in `scripts/ops/pr-risk-tier.mjs`:
- Default `* @krzysztofcal`.
- Unowned lane roots: `/docs/antigravity-evaluation.md`, `/docs/*-plan.md`, `/docs/*-audit.md`, `/specs/`, `/tests/`, `/scripts/test-all.mjs`, `/css/`, `/js/`, `/assets/`, `/img/`.
- Re-owned exclusions (`@krzysztofcal`): `/docs/*<keyword>*`, `/specs/1159-*/`, `/specs/1229-*/`, `/specs/**/*<keyword>*` and `/specs/**/*<keyword>*/`, `/js/auth/`, `/js/chips/`, `/js/vendor/`, `/js/xp/`, `/js/core/`, `/js/**/*<keyword>*` and `/js/**/*<keyword>*/`, and `*.svg`.
- Any unowned path that classifies non-T0 (for example, `modified` `tests/**`, disallowed `scripts/test-all.mjs` edits, failed frontend content checks, or `js/games.json`) fails closed in `enforce` mode unless the OWNER approves the exact `head.sha`.

## How the gate works

`.github/workflows/pr-risk-gate.yml` runs on `pull_request` (targeting `main`) and `pull_request_review` (`submitted`, `dismissed`, guarded by `if: github.event.pull_request.base.ref == 'main'`, so an OWNER approval or dismissal re-evaluates the gate) with `persist-credentials: false`, re-fetches the PR (failing if `head.sha` or `base.sha` drifted), fetches `.github/CODEOWNERS` from the base commit via the GitHub API (`?ref=<base.sha>`), and upserts one `<!-- pr-risk-gate -->` comment (`OWNER review required by CODEOWNERS: yes/no`, matched T0 lanes, and whether OWNER approval was used). Running PR-head code is acceptable because any PR modifying gate code touches owned `scripts/` or `.github/` paths and requires OWNER code-owner review (GitHub evaluates `CODEOWNERS` from the base branch; the gate does too). Fork PRs with a read-only token cannot post comments (HTTP 403 is logged to stderr/step summary), while the check still runs and enforces its verdict.

- **Real ownership:** Ownership uses the current `filename` only (matching GitHub CODEOWNERS). A path is surely owned only when the last matching rule has owners under both case-sensitive and case-insensitive matching. Missing/empty CODEOWNERS, case disagreements, or renames out of an owned path (`split the PR or the OWNER merges via bypass`) fail closed in `enforce` mode (unless OWNER approved the exact `head.sha`).
- **Modes & OWNER-approval path:** `shadow` (default) always concludes `success` and reports what `enforce` would do. `enforce` succeeds only when:
  1. At least one file is surely owned by CODEOWNERS (`ownerReviewRequired`), OR
  2. The PR is T0-eligible (`T0`, non-draft, base `main`, author `arcade-code-agent[bot]`, no file surely owned, valid review record for exact `head.sha` with `p0=0, p1=0, p2=0`), OR
  3. The PR has valid CODEOWNERS, at least one file, no CODEOWNERS-owned files, is not T0-eligible, and the OWNER (`krzysztofcal`) has a latest substantive review that is `APPROVED` with `commit_id === head.sha` (fetched from `/pulls/{n}/reviews`).
- **Review record (last block wins):** `<!-- pr-risk-review\nhead: <40-hex>\nreviewer: <1-200 chars>\np0: 0\np1: 0\np2: 0\n-->`. Note: the gate validates review-record **metadata** only; it cannot prove an independent review ran.
- **Agent rule:** `AGENTS.md` → *PR risk tiers and T0 auto-merge* holds the `PR_T0_AUTOMERGE_ENABLED` switch (currently `true` when activated; `false` before step 5). Enabling auto-merge also requires repository variable `PR_RISK_GATE_MODE=enforce`; agents never enable auto-merge while `PR_T0_AUTOMERGE_ENABLED` is `false` or `PR_RISK_GATE_MODE` is not `enforce`.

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

Local git only, with no network calls. For each first-parent commit, the report shows the PR, its tier and its CI areas. It also shows whether a WS Production deploy is needed, which `supabase/migrations/` files changed, which T2 changes need checking, which commits merged through the T0 lanes (with lane names, so the OWNER can review them before Publish), and whether there are WWW changes.
