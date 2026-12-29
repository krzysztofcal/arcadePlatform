# AGENTS.md — AI Agent Guidelines & Operations

## 🎯 Purpose
Defines how agents (Codex / AI / Antigravity / Claude Code) should operate in the Arcade Platform repo.

Before starting any task in this repository, you MUST read and comply with:
1. This file (`AGENTS.md`) — primary source of detailed development, runtime, logging, and deployment rules.
2. `skills.md` — codebase architecture and directory mapping.
3. `.specify/memory/constitution.md` — binding project constitution and safety gates.

This is a real-time gaming platform (poker + arcade), not a typical CRUD app.

---

## 🔒 Deployment & Administrative Authority

> **Binding Operational Principle**:
> Wszystkie wdrożenia i operacje administracyjne Arcade Hub muszą korzystać wyłącznie z zatwierdzonych dla danego komponentu procedur. Dostęp agenta do GitHub nie stanowi autoryzacji do deploymentu Production. Każde wymagane OWNER GO pozostaje obowiązkowe. Zabronione jest obchodzenie procedur przez agentów przez ręczne SSH, sudo, root, bezpośredni restart, publikację lub alternatywne skrypty (co nie wyklucza istniejącej awaryjnej procedury odzyskiwania przez OWNERA — C7 w `docs/ws-production-restart-gate.md`).

- **Agent GitHub access is NOT authorization for Production deployment.**
- Every required **OWNER GO** remains strictly mandatory.
- Never bypass procedures via manual SSH, sudo, root, direct service restart, Netlify publish, or ad-hoc scripts (does not preclude OWNER emergency recovery C7).

### Official Approved Pathways
- **WS Production Deploy**: `.github/workflows/ws-server-deploy.yml` (exact SHA, GitHub App dispatch, OWNER approval in `ws-production`).
- **WWW Production Release**: `Create WWW Candidate` by OWNER or, after T007 activation, `arcade-code-agent[bot]` only following explicit OWNER conversation GO; `Publish WWW Production` stays OWNER-only with `www-production` approval. See [WWW release SOP](docs/www-production-release.md). Both reuse `scripts/www-production-release.mjs`; the existing OWNER manual procedure remains until validated cutover.
- **VPS Admin Operations**: `.github/workflows/vps-admin-operation.yml` (helper catalog, OWNER approval in `vps-admin`).
- **DB Stage Migrations**: `.github/workflows/db-stage-apply-pr.yml` (wymaga jawnego `workflow_dispatch` z `main`, operacja `apply` uruchamiana przez OWNERA dla dokładnego zatwierdzonego `sourceSha` i zestawu migracji w środowisku `stage-automation`).
- **Runtime Feature Switches**: `.github/workflows/feature-switch.yml` (`workflow_dispatch` from `main`, allowlisted switches only, OWNER approval in `feature-switch-stage` or `feature-switch-production`). See [runtime feature switches runbook](docs/runtime-feature-switches.md).
- **Release Record**: [registry procedure](docs/release-records.md). Publication requires direct OWNER dispatch, the verified OWNER WWW chain or an App WS request approved by the OWNER on that specific record run. Recording never deploys.
- **Android / Google Play**: Separate publishing track with independent review and signing.
  - **Android Release (#1560)**: `.github/workflows/android-release-aab.yml` builds, signs and, with input `track` = `internal` or `alpha` plus `previousVersionCode`, uploads this run's signed bundle after one OWNER approval of `google-play-production-internal`. The request is built from the run itself. The agent dispatches only after OWNER GO and reports the run with the Termux approval one-liner. `track: none` builds and signs only. `.github/workflows/google-play-production-internal.yml` stays available to upload an already signed bundle from an earlier run.
  - **Excluded markets (mandatory reminder):** Google Play classifies Arcade Poker as simulated gambling (Play notice of 14 Dec 2026). Whenever you prepare or ask the OWNER for any Play change touching distribution (new track or release, country/region targeting, production rollout, store listing, pricing, appeals), remind the OWNER to keep **Algeria, Iran, South Korea, Libya, Qatar, Syria and Yemen** excluded on every track and not to appeal without a Korean GRAC rating. Details: [docs/google-play-production-internal.md](docs/google-play-production-internal.md#excluded-markets).

### OWNER device for manual steps
- The OWNER performs OWNER-only manual steps (Netlify discard/publish scripts, `gh`, Supabase CLI) from an **Android phone in Termux**, not a desktop. `netlify`, `supabase`, `gh` and `git` are already logged in there; Node may need `pkg install nodejs`. Mobile GitHub UI covers workflow dispatch and Environment approval.
- Write OWNER instructions as copy-paste Termux commands: fetch single scripts from `main` with `gh api -H "Accept: application/vnd.github.raw" "repos/krzysztofcal/arcadePlatform/contents/<path>?ref=main"` instead of a full clone; read credentials from the logged-in CLI config without echoing them; end by unsetting variables and removing temporary files.

---

## 🔀 GitHub PR Merge Policy (Always Binding)

- **NEVER merge a pull request yourself.**
- You may create PRs, run checks, and prepare them for review/merge.
- Only merge if the user explicitly commands you to merge in that specific task.
- **Exception — T0 auto-merge (OWNER decision 2026-12-12):** enabling GitHub auto-merge on an eligible T0 PR as *PR risk tiers and T0 auto-merge* below allows is the only merge an agent may start without a per-task OWNER command.

### PR risk tiers and T0 auto-merge

**PR_T0_AUTOMERGE_ENABLED: true** (OWNER decision 2026-12-15: docs, tests and frontend lanes; effective only while `PR_RISK_GATE_MODE` is `enforce`)

- Every PR to `main` gets a `PR Risk Gate` comment with its tier ([runbook](docs/pr-risk-gate.md)). T1 and T2 keep the OWNER code-owner review.
- T0 lanes ([runbook](docs/pr-risk-gate.md)): **docs** (agent log, `docs/*-plan.md`/`*-audit.md`, non-operational and non-legal `specs/**/*.md`), **tests** (newly added `tests/**` files and pure `run(...)` additions to `scripts/test-all.mjs`) and **frontend** (`css/`, non-sensitive `js/`, raster images in `assets/`/`img/`, at most 10 files / 300 lines, content-checked). Everything else, including AGENTS.md, CLAUDE.md, skills.md, runbooks, workflows, server code, money, auth, consent and legal paths, stays T1/T2.
- Before every WWW Candidate handoff, the agent runs `scripts/ops/release-train-report.mjs` for the release range and reports its "Merged through the T0 lanes" section to the OWNER, so lane merges are reviewed before Publish.
- While the switch above is `true` and the repository variable `PR_RISK_GATE_MODE` is `enforce`, the coordinating agent may enable auto-merge (`ghx pr merge <n> --auto --squash`) as `arcade-code-agent[bot]` only when the current gate comment for the exact head SHA says T0 and auto-merge eligible. The PR body must hold a `pr-risk-review` record for that head with zero P0/P1/P2 from the independent review this file requires; any later push needs a new record.
- Never for T1/T2, never with admin bypass, a direct merge call or OWNER credentials, and never in a PR that also changes the gate, CODEOWNERS or rulesets. A red or missing gate is a STOP. Only the OWNER changes the switch.

### Agent GitHub identity (#1229)

- Claude Code, Codex and Antigravity act on GitHub only as the GitHub App `arcade-code-agent[bot]` (#1159): `git push` through the global credential helper, `gh` through `~/.arcade-code-agent/bin/gh` (`ghx`) with `GH_CONFIG_DIR=/home/copilot/.arcade-code-agent/gh`. Never use the OWNER's `gh` login, OWNER GitHub connectors (claude.ai / ChatGPT) or any other OWNER credential; if the App token is unavailable, stop and report — there is no fallback. This routing is not credential isolation: agents share the OWNER's Unix user, so OWNER logins on the VPS stay technically reachable (see `specs/1229-agent-github-identity/`); never use or work around them.
- Agents may implement, test, commit, push feature branches and open or update PRs as the App. Push to `main` and force push are forbidden.
- Merging into `main` requires the code owner `@krzysztofcal`: an OWNER approval of an agent PR (a new push dismisses it), or the `pull_request`-only bypass of the user `krzysztofcal` for OWNER PRs. Agents never approve, bypass or merge on the OWNER's behalf. Activation of this rule and OWNER credential changes follow `specs/1229-agent-github-identity/`.

### Netlify Deploy Preview

- PRs with no needed WWW testing MUST by default have `[skip netlify]` in the PR title from creation.
- Build a Deploy Preview when actual WWW, UI or Netlify function testing is needed; relevant required validation uses exact PR HEAD.
- Never skip required browser verification just to save a build.
- **Preview feature flags (OWNER standing GO, scoped by #1385):** the main-only Netlify Preview Configuration workflow is the required path for agent Preview configuration and rebuild. The coordinating agent proactively dispatches allowlisted non-sensitive `inspect`, `set`, `restore`, `rebuild` and read-only `verify` operations as the GitHub App without per-run OWNER approval. Follow the [Netlify Preview agent runbook](docs/netlify-preview-agent.md) for exact branch/SHA, freeze and readback. No direct Netlify API, CLI, MCP, PAT access or dashboard edits by agents for these operations.
- Sensitive writes and rebuilds require a personal OWNER dispatch. Production, secrets and permission changes retain their OWNER gates. Shared Stage data writes, JOIN, ledger mutations and sensitive feature activation still require their own GO.

---

## 🧠 Core Rules (CRITICAL)

### Antigravity delegation (Codex and Claude Code)

ANTIGRAVITY_DELEGATION: enabled

- The switch above is the single project switch for both Codex and Claude Code. Set it to `disabled` to stop new Antigravity tasks; an explicit user instruction to disable delegation takes effect immediately. Cancel active tasks through the available task/process control when safe; if interruption could leave a partial mutation, let that task finish without further dispatch. Inspect any edits before continuing.
- OWNER re-enabled Antigravity for both Codex and Claude Code on 2026-11-06, with **no limit on the number of uses while the switch is enabled**. This supersedes the earlier instruction to stop after five attempts. Reporting intervals and per-attempt timeouts are not usage caps; unlimited use does not authorize scope expansion, permission bypasses or retry loops. A later OWNER stop or switch to `disabled` takes effect immediately.
- When enabled, use Antigravity as the preferred worker for simple, bounded tasks when delegation is likely to save total tokens: targeted file searches, concise evidence summaries, documentation edits, mechanical changes with precise acceptance criteria, and running an existing deterministic check. Do trivial one-step work directly when delegation costs more than it saves.
- The coordinating Codex or Claude Code agent retains planning, architecture, security and financial decisions, complex debugging, final review, verification and communication with OWNER. Do not delegate secrets, deployment authority, SQL/data/flag mutations, restarts, merges or legal approval. Existing task-specific GO and project safety gates still apply.
- For any delegated task that reads, edits or runs anything in a checkout, use the existing `agy-implement.sh --worktree <selected task worktree>` (see Task workspace lifecycle); if it cannot provide the needed narrow permissions, do the work directly. The direct `agy` CLI in non-interactive print mode (`agy --print '<bounded task>' --print-timeout 120s`) is only for text-only tasks with no tool use and no checkout access. Check local CLI help before relying on options. Do not use `--dangerously-skip-permissions`, blanket tool approval, install infrastructure or change credentials to enable delegation.
- OWNER authorizes narrow, task-scoped permissions for delegated work within the coordinator's authorized scope. Prefer ephemeral `--settings` over persistent permission changes. Verified read example: `--settings '{"permissions":{"allow":["command(cat AGENTS.md)"]}}'`. Grant only the specific required commands/files; this is not authorization for root, secrets, external mutations or actions requiring separate GO. Never inherit the coordinator's entire permission set automatically.
- Headless CLI tool permissions may be denied even when the process exits successfully. Check the actual response, not just its exit code. For text-only tasks, supply the relevant non-sensitive excerpt directly and request no tool use. If narrow authorized session permissions cannot support the task, use the direct-work fallback below rather than broadening access.
- Give only the necessary context: task, exact files, allowed actions, acceptance criteria, and a short requested result (changed files, evidence/check result, blockers). Default to read-only; explicitly constrain any edits. Do not forward the entire conversation or sensitive account data. Avoid overlapping writers in the shared workspace.
- Require workers to follow `AGENTS.md` and `skills.md`, avoid recursive delegation, and return concise evidence instead of full file dumps. Verify returned claims and inspect every diff before accepting work. A worker's self-review is not an independent review; use a separate reviewer invocation when independent review is required.
- On unavailability, authentication failure, timeout, or an unusable result, stop that attempt and continue the task directly. Report the fallback briefly; do not retry in a loop or repeatedly ask OWNER to repair the integration. If results are unreliable, recommend disabling the switch. Never present another model/tool as Antigravity.
- Antigravity **reviews** (review-only invocations, e.g. the `agy-review` tool) use the model `gemini-4-hydrogen-high` (Gemini 4 Hydrogen High) when it is available (OWNER preference, 2026-11-28). If it is unavailable, report that and use the tool's default instead of silently switching. Implementation tasks keep their own default model.
- This switch is an instruction policy, not an automatic runtime kill switch. Agents must read it before dispatching; disabling it does not itself terminate an already running process.
- Monitor each delegation in [the Antigravity evaluation log](docs/antigravity-evaluation.md), including failed attempts, when the task allows repository writes; in a read-only task, give the same attempt data to the OWNER in the report instead. Record a short task description, coordinator, externally timed CLI wall time, worker-reported time when supplied, accepted/rejected/partial result with verified reasons, first-pass acceptance, rework and coordinator preparation/verification overhead. Record whether the call was on the critical path and any measured added task delay; do not equate worker elapsed time with total task delay. Mark each value measured, estimated (with basis) or unknown. Keep logs concise and free of secrets, private account data and full prompts/responses. Measure future calls with a timer; mark unavailable historical measurements as unknown.
- Record token usage separately for coordinator and worker only when actual usage is available; otherwise write `unknown`, never zero. Label CLI-reported usage and any cache/reasoning breakdown; do not add reasoning tokens again when they are already included in output/total. Include known retry/rework/review overhead when evaluating net efficiency; missing coordinator usage means net savings remain unmeasured. Any estimate of direct execution cost or tokens saved must be explicitly labeled as an estimate with its basis. Delegation alone does not prove savings: account for prompt preparation, result reading, review, retries and rework. Do not claim measured net savings without a comparable baseline and usage evidence.
- After the first attempt in each task, give OWNER a brief preliminary assessment: verified usefulness, measured elapsed time when available, coordinator overhead, and directional token savings estimate with its basis and uncertainty (or unknown if there is no defensible basis). Do not wait for five attempts to report the first result.
- After each five new attempts (a reporting window, never a usage cap), or when OWNER asks, summarize correctness, usable-result rate, rework, task completion delay (including whether calls were on the critical path), and observed usage versus estimated savings. Compare similar tasks where evidence exists; do not run duplicate paid work just to construct a benchmark. Recommend keeping, narrowing or disabling delegation based on evidence. Report repeated failures or material delays promptly; monitoring itself must remain lightweight.


1. **Live GitHub repository is the primary source of truth**
   - Treat the live GitHub repository as authoritative for current code.
   - Use the current checkout and branch to inspect the change under review,
     and verify current behavior against the live repository when needed.
   - `arcadePlatform-repomix*.txt` is only a historical/offline snapshot and
     fallback for context when the live repository is unavailable.
   - If the live repository and a snapshot disagree, the live repository wins.

2. **Keep solutions simple**
   - No over-engineering
   - No unnecessary abstractions

3. **Do not blindly generate new code**
   - Prefer modifying existing files
   - Follow existing patterns

4. **JSP compatibility required**
   - No browser modules/imports
   - Use global JS or IIFE

5. **Logging**
   - NEVER use `console.log`
   - ALWAYS use `klog(...)`

6. **New user-facing features**
   - Every new user-facing feature ships behind a runtime switch, default off on Production. See [Runtime feature switches](#runtime-feature-switches-mandatory-1324).

---

## Task workspace lifecycle

- Reuse the task's existing isolated checkout across reviews and follow-ups; do not create another worktree for each round.
- **New VPS tasks (Codex, Claude Code and Antigravity):** every NEW checkout/worktree must be a direct child of the host's verified workspace root: `/mnt/HC_Volume_107462648/copilot-work` on current Hetzner, or `/mnt/agent-work/copilot-work` after separate OWNER-approved filesystem provisioning per `docs/agent-work-directories.md`. Before creation, run `node scripts/ops/agent-workdir-preflight.mjs <unique-task-name>` from a trusted current checkout and use its successful stdout as the explicit Git destination. Any nonzero exit means STOP; never fall back to `/home/copilot/work`, `/tmp`, `.worktrees`, `.claude/worktrees` or another root-disk path. Recheck immediately before each creation; the preflight never creates a directory or mounts a volume.
- Before heavy agent launches/builds/tests, use the reviewed current `agent-workdir-preflight.mjs --check` for advisory capacity reporting. Root emits WARN at 85%, CRITICAL at 90% or below 4 GiB free; Volume below 4 GiB emits CRITICAL. Missing capacity metrics emit WARN. Capacity never blocks allocation or continued work. Fail closed only on unsafe/unverifiable destinations for new workspace writes, without root fallback; do not interrupt existing tasks, sessions, builds or services. Prefer task-scoped TMPDIR/cache and explicit verified-filesystem artifact outputs per `docs/agent-work-directories.md`; do not redirect HOME or session/config stores.
- Reuse an existing task checkout at its original location, including legacy root-disk paths; do not move or recreate it to comply with the new-task rule. If that checkout is unavailable, STOP and report it. Verified-filesystem placement applies to new allocation; the pre-heavy `--check` still applies to legacy task resumes.
- Keep using native Git (`git worktree add` / `git clone`) with an explicit checked destination. Use a native agent worktree tool only if it can select and honor that destination; otherwise use Git directly. Do not invoke an automatic default worktree/clone mode that allocates outside the verified workspace root before reading these instructions. For Antigravity delegation, pass the already selected task worktree to the existing `agy-implement.sh --worktree`; installed path/hash pins must be reviewed for the host and do not override this repository rule. See [agent work directories](docs/agent-work-directories.md) for the inventory, commands and launcher limitations.
- This is a checkout placement policy, not migration or cleanup authorization. Do not move/delete existing checkouts, sessions, caches, credentials, Git common directories or Production data; do not change global HOME/TMPDIR, agent settings, services or GitHub identity to implement it.
- At task handoff, identify any retained worktree and why it is still needed. Once the work is merged, propose its cleanup through the approved procedure after checking tracked, untracked and ignored files and process/dependency use. Preserve branches and shared Git history. Missing evidence or approval means retain it; age alone never authorizes removal.
- Tests must clean only their own newly allocated synthetic fixtures when the test process finishes, including assertion failure. Do not apply test cleanup to operational ledger evidence, existing temporary directories, sessions, secrets or backups. Forced termination can leave fixtures behind; it does not authorize a periodic prefix-wide purge.

---

## Independent AI review (MANDATORY)

**INDEPENDENT_AI_REVIEW_ENABLED: true**

- All agents (Codex, Claude Code and Antigravity) must follow [REVIEW.md §8](REVIEW.md#8-baseline-guarantees-and-repeated-findings). Supply the reviewer with the relevant behaviour on current `main` and prior findings. If the same architectural cause blocks two consecutive rounds, pause before another fix or review and ask the OWNER to decide.
- This applies to repository changes and plans requiring independent review, including documentation, configuration and follow-up fixes. The default reviewer is the installed Antigravity CLI (`agy --model gemini-4-hydrogen-high`). Use the exact model ID for every default invocation. Another model or CLI is a backup when the default is unavailable, unsuitable for independence, or explicitly overridden by the OWNER. Record the fallback and reason. An unavailable default or a switch does not authorize skipping review or restarting the review budget.
- Choose the reviewer from the actual authors of the diff, regardless of Git committer or PR creator. No agent may independently review its own work. If Antigravity authored or contributed to the diff, use an independent backup such as Claude Code or Codex, provided it did not contribute. If no independent reviewer is available, stop and ask the OWNER to choose the path.
- Give the reviewer the task requirements, applicable repository instructions including `REVIEW.md`, exact base and head SHAs, full diff and relevant context. Review is read-only: no edits, commits, messages, deployments, database/environment operations or secret access. Use a fresh restricted non-interactive invocation. Never substitute self-review or green CI.
- Limit each task or PR handoff to **three review rounds**, including failed invocations and invocations with a backup reviewer. Do not reset the count after fixes, new commits, context changes or a new session. Stop earlier when the independent review reports **zero P0/P1/P2** on the final diff. P3 alone does not block handoff.
- Verify every finding against the code and requirements. Fix valid findings, run appropriate existing or fundamental checks, and record dispositions. Provide the updated full diff and previous findings for later rounds. Any later repository change requires exact-diff review within the same round budget.
- Report the PR as **not ready** if there is no independent review finding zero P0/P1/P2 on the final diff within the limit. Do not start a fourth round. A disputed P0/P1/P2 blocks readiness unless withdrawn in a later eligible review or explicitly accepted by the OWNER. Review does not replace CI, runtime verification or approval gates and does not authorize merge.
- Before each invocation, record the next round in the PR description or a durable report outside the committed diff. Afterward record the outcome, exact base/head SHAs, CLI and model, version if available, round count, severity totals, dispositions and any unreviewed changes. Restore that count when resuming. Omit secrets and private data from review inputs and evidence.
- **Owner-controlled override:** an explicit OWNER instruction may change the reviewer, accept a stated exception, or disable this gate for a task or until re-enabled. Only the OWNER may set the flag above to `false`. Follow current `main` unless an explicit OWNER instruction takes precedence. Report the override and its scope. A task-only override expires at handoff.

---

## Supabase egress (MANDATORY)

- For SQL/Supabase, scheduled scripts, polling and retry changes, avoid unbounded reads of growing tables/history. Use scoped filters, narrow projections, pagination/bounds or server-side validation/aggregation; justify exceptions and preserve fail-closed, archival/recovery and financial checks.
- Check returned rows, bytes per row/response, calls per run and runs per day, including future data growth. Estimate daily egress as response bytes × calls/day (or rows × bytes/row × calls/day); use server-side counts/size aggregates or bounded samples rather than downloading history to measure it.
- Inspect loops, retries and cron for repeated heavy reads; safely reuse results only while preserving required freshness, locks and validation.
- For changes that may materially increase transfer, include a short egress assessment in the PR: baseline, expected rows/response size/call frequency, estimated daily transfer and uncertainty. Distinguish serialization/wire estimates from measured billed egress and identify the service, especially Shared Pooler versus Storage, where evidence permits.
- Green CI does not prove low transfer cost. Lessons: [#735](https://github.com/krzysztofcal/arcadePlatform/issues/735) and [#1183](https://github.com/krzysztofcal/arcadePlatform/issues/1183) had different causes; [#1184](https://github.com/krzysztofcal/arcadePlatform/pull/1184) fixes the repeated Stage history reads.

---

## Official documentation first (mandatory)

Applies to Codex, Claude Code and Antigravity, including coordinators before they delegate.

- Before planning, delegating or implementing work with an external SDK, API, service or CI tool, read its official documentation for the features in use: setup, API reference, data collection/privacy and the recommended way to test it.
- In the plan and PR description, link the official pages behind key assumptions. Mark anything not confirmed by documentation or a test as unverified.
- When a test shows behaviour the documentation does not describe, record it in the relevant spec, README or PR so later agents do not rediscover it. Lesson: [#1306](https://github.com/krzysztofcal/arcadePlatform/issues/1306) / [#1400](https://github.com/krzysztofcal/arcadePlatform/pull/1400) spent several CI rounds on Crashlytics behaviour partly covered by its docs (reports cached while collection is off, `deleteUnsentReports()`, NDK for native crashes).

---

## Application dialogs (mandatory)

All application-owned confirmations, alerts, prompts and popups MUST use custom, accessible UI components consistent with Arcade Hub's design system. Do not use `window.alert()`, `window.confirm()` or `window.prompt()` for application UX. Reuse existing dialog components before creating new ones. Native browser/OS security and permission prompts are exempt.

This applies to new and modified code. It does not require a wholesale rewrite of historical dialogs.

## Installed app compatibility (mandatory, #1554)

Testers and players update the Android app whenever they want, or never. Google Play does not force updates, and the OWNER does not want forced updates. Every Netlify function, WS message and database read that an installed app uses therefore stays backward compatible:

- Server changes are additive. Existing fields, messages, error codes and their meaning stay as they are.
- A breaking fix adds a new field or endpoint next to the old one. The old path is removed only when logs or GA4 show that its usage is negligible.
- `tests/app-api-contract.test.mjs` pins the fields installed apps read. Never weaken it to make a change pass; extend it when the app starts reading a new field.
- Legal documents stay bundled per APK. An app without the active Terms version opens exactly that version from `apiOrigin` (`js/profile-onboarding.js`).
- The emergency version gate (`private.app_compat_policy.min_supported_version_code`, `netlify/functions/app-compat.mjs`) stays `NULL`. Only the OWNER sets it, after a GO, in an emergency such as a security bug that forces removal of an old path. It is never a routine update mechanism. The app fails open when offline or on any error.

---

## Runtime feature switches (mandatory, #1324)

Applies to Codex, Claude Code and Antigravity. The mechanism, workflow and OWNER commands are in [the runbook](docs/runtime-feature-switches.md). The code is mapped in `skills.md`.

**When to use one.** Every new user-facing feature, and any existing one the OWNER wants to toggle without a release, sits behind a runtime switch. Never use a switch for:
- financial fences, ledger or escrow logic, CH amounts,
- authentication, the WS mint, account deletion, moderation or UGC safety,
- emergency revocation.

These keep their dedicated procedures. Game settings with their own table (Sit & Go, missions, achievements) keep their existing settings rows.

**Adding a switch (one PR).**
1. Write a new forward migration that extends the `private.feature_switches` name check and inserts the row with history `on conflict do nothing`. Use `enabled = false` for a new feature. Use `true` only to preserve the current behaviour of an existing one. Add a Production manifest entry.
2. Add the name to `FEATURE_SWITCH_NAMES` in `netlify/functions/_shared/feature-switches.mjs` and to the `switch` choice list in `.github/workflows/feature-switch.yml`.
3. Gate the feature server-side:
   - The environment ceiling comes first, then `featureSwitches.isEnabled('<name>')`.
   - Read the switch after authentication, so anonymous traffic never reaches the database.
   - When the switch is off, give the same response as when the feature is disabled today.
   - Fail closed.
   - Never gate restore, payout, refund or deletion paths.
4. Clients only read that server answer; they never read the switch directly.
5. Add one fundamental test (off, on, ceiling wins) and the runbook table row.

**Rollout order** (readers fail closed):
1. Apply the migration on Stage with DB Stage Apply before merge, because every Deploy Preview uses Stage.
2. Apply the identical Production equivalent after OWNER GO, before the WWW release that ships the code.
3. For a new feature seeded `false`, enable it on Stage first and only later on Production. An existing feature seeded `true` keeps its current state. To make an env-disabled Production feature runtime-switchable, follow the runbook section "Moving an env-disabled Production feature to a runtime switch".

**Flipping a switch.**
- Production flips need an explicit OWNER request or GO in the conversation. Stage flips need the task's Stage GO.
- Read the current row and revision read-only (Supabase MCP for the target).
- Dispatch with `ghx workflow run feature-switch.yml --ref main` and the exact inputs and confirmation `SWITCH <target> <switch> <enabled> <revision>`.
- Give the OWNER the exact run ID and the target, plus the full "Approve pending run (Termux)" block from the runbook. Remind the OWNER to check the `validate` summary and `run-name` first. Never approve a run, rerun it or retry it.
- After approval, first confirm the workflow result: the applied row and its history row. The endpoint may serve the old state from cache for up to 30 s after that confirmed write, so verify the endpoint only after that window.
- If the result says `outcome_unknown…` or `applied_but_report_failed…`, read the state before any further decision.

**Code revert.** A revert removes the database gate. Before publishing it, apply the runbook's STOP rule to every switch that is `false`.

## 🏗️ Architecture Overview

### Frontend
- Plain JS
- JSP-rendered pages
- CSS in `/css/`

### Backend
- Netlify functions (`/netlify/functions`)
- Shared logic in `_shared/`

### Realtime Layer (CRITICAL)
- `ws-server/` is authoritative
- Handles:
  - game state
  - table lifecycle
  - reconnect
- DB is NOT source of truth

### WS Preview Deploy Gate (CRITICAL)

Stage/WS Preview accepts hard-kick deployment restarts, including occupied tables; no manual Leave,
empty-table requirement, Preview presence counters or safe-stop receipt is required. This is not a
chip-settlement guarantee: interrupted hands may need existing Stage recovery and OWNER intervention.
Provisioning completes read-only preflight, stops only Preview and proves its process group empty
before changing files/accounts; rollback requires stopped Preview and never starts it. Production
restart gate, HOLD/DRAIN, escrow/recovery and OWNER approvals remain unchanged. A deployment or DRAIN
change always needs its own GO; health alone does not prove playable status.

- Agents MUST use the approved release/admin paths below; never bypass owner approvals or substitute manual SSH/root/sudo, service restarts, direct release switching or direct publication. Missing approval or a blocked workflow is a STOP; request the owner’s decision. Read-only diagnostics permitted below and by the release procedure do not authorize mutations.
- Netlify deploy previews update the browser app only. The `WS Server Deploy` pull-request check validates the WS package but does **not** deploy it; its deploy job is intentionally skipped on PR events.
- If a PR changes `ws-server/**`, WS runtime dependencies under `shared/**`, or browser/WS protocol behavior, the agent MUST remind the user that `WS Preview Deploy` is required before end-to-end preview verification.
- The agent must never describe the PR preview as fully deployed merely because Netlify, `WS PR Checks`, or `WS Server Deploy` validation is green.
- WS Production is never deployed by a merge or `main` push. `WS Server Deploy` deploys only on a `workflow_dispatch` from `main` by the owner or the release-agent GitHub App (`vars.WS_RELEASE_AGENT`), with `releaseSha` equal to the current `main` HEAD and confirmation `DEPLOY WS PRODUCTION <releaseSha>`, and only after the owner approves the `ws-production` environment (#1159 T004). The agent may prepare and dispatch the run; the approval is the owner's GO and never comes from the agent. The approved job holds, drains and checks humans/escrow itself (`arcade-ws-restart-gate prepare/switching/resume/abort`); no manual root step is part of a normal release, and any STOP after the switch keeps the hold for the owner (C7 in `docs/ws-production-restart-gate.md`). A push touching the WS deploy surface only reports `WS Production NOT deployed`.
- Record only verified releases. Agents may dry-run WWW and WS. For WS only, after explicit OWNER GO for the exact deploy run and a verified dry run, the coordinator may request `publish=true` once via `ghx` on `main` per [Release Record](docs/release-records.md#agent-requested-ws-record). Send the run link to the OWNER for separate `ws-production` approval. Never approve, rerun or substitute a deployment approval. Verify the immutable result. Android attestation remains OWNER-only. Never attach secrets, APKs, AABs or other binaries. Never create, edit or delete a GitHub Release or tag directly.
- VPS administration that needs root never uses a root shell, `sudo` for `copilot` or a new sudoers rule for the agent. The agent requests one operation from the fixed catalog through the `VPS Admin Operation` workflow (`main`, confirmation `RUN <operation>`, a 10-200 character reason); the owner's approval of the `vps-admin` environment is the GO, and only then does the run reach the VPS account `arcade-admin`, which may run only `/usr/local/sbin/arcade-vps-admin <operation> <runId>`. An operation that is not in the catalog is added by a reviewed PR first (`docs/vps-admin-operations.md`); a failed operation is never retried automatically. For Stage account deletion, the coordinator prepares and dispatches the [catalogued window operations](docs/vps-admin-operations.md#stage-account-deletion-window-1385) after the required preflight, then hands the exact run to the OWNER for approval. WS restart and DB admission are separate gates.
- The fixed GitHub App signer is a non-root exception for credential issuance only: `copilot` may invoke `/usr/local/sbin/arcade-github-app-token` with no arguments or `--info` only as `arcade-github-token`. This grants no root, shell, admin-catalog access or caller-selected scope; all root administration still follows the rule above.
- WWW Production (`playkcswh`) is never built or published by a merge: `netlify.toml` `ignore` skips `main` Git builds, auto publishing is locked, and only the approved Candidate workflow (OWNER, or the separately activated T007 App path after explicit conversation GO) may create an on-demand build-hook candidate; publication stays OWNER-only through `scripts/www-production-release.mjs` and the protected Publish workflow (exact current-main SHA, active WS release proven by the VPS `current` release and GitHub deploy history; no rollback mode before T004; an unpublished candidate must be discarded with permalink 404 proof). Never unlock auto publishing, use Stop builds, remove the `ignore` or run `netlify deploy --prod` for this site without explicit OWNER GO. See `specs/1159-ci-cd-release-safety/pr5-www-production-publish.md`.
- Before dispatching `WS Preview Deploy`, the agent MUST receive explicit OWNER GO in the conversation for the exact application SHA. The agent uses only existing `ghx` as `arcade-code-agent[bot]` after separate OWNER activation of `WS_PREVIEW_AGENT_DEPLOY_ENABLED=true` and with `WS_RELEASE_AGENT=arcade-code-agent[bot]`. Activation and dispatch require independently verified `ws-preview` protection (sole reviewer `krzysztofcal`, self-review allowed, admin bypass disabled, only branch `main`). Dispatch once with `--ref main`, `-f ref=<full SHA>` and `-f xpRedisVersion=3`. Never rerun or fall back to OWNER credentials. Correlate the run by both actors, attempt 1 and the exact application SHA. Report RUN ID and URL when `deploy` is waiting for OWNER approval in GitHub, together with a ready Termux one-liner the OWNER can paste to approve exactly that run (`R=krzysztofcal/arcadePlatform; RID=<run id>; ENV=$(gh api repos/$R/actions/runs/$RID/pending_deployments -q '.[0].environment.id') && gh api -X POST repos/$R/actions/runs/$RID/pending_deployments -F "environment_ids[]=$ENV" -f state=approved -f comment="OWNER ws-preview <short sha>"`). The agent never approves. Exception (OWNER decision 2026-12-15): while `WS_PREVIEW_AGENT_AUTO_MAIN_ENABLED=true`, a SHA that is already on `main` deploys through environment `ws-preview-agent` without OWNER approval; the workflow verifies the ancestry itself. Explicit OWNER GO in the conversation is still required before every dispatch. After OWNER approval, verify deploy/health success and report the outcome. See `docs/poker-deployment.md`.
- Codex does not have to run a full authenticated browser smoke for every PR. The user may perform it manually; agent smoke is optional unless explicitly requested or needed to diagnose the issue. If user verification is pending, report `implementation ready, awaiting manual runtime verification` and do not call the PR merge-ready.
- A successful exact-SHA deploy plus confirmed smoke remains valid across later docs/spec/test/comment-only commits after a diff proves no runtime/deployable artifact or environment configuration changed. Any runtime/deployable/configuration change requires a new exact-SHA deploy and relevant smoke.
- The preview WS host is shared. Do not make every PR auto-deploy to `ws-preview.kcswh.pl`; concurrent PRs would overwrite each other's runtime. Keep deployment explicit unless preview infrastructure becomes isolated per PR.

### WS Runtime Logs
- For preview incidents, agents may inspect:
  - `journalctl -u ws-server-preview -f`
  - `journalctl -u ws-server-preview.service`
- For production WS incidents, agents may inspect:
  - `journalctl -u ws-server.service`
- When debugging a specific poker table, filter by `tableId` and correlate `ws_state_persist_*`, `ws_settled_rollover_*`, `ws_bot_autoplay_*`, `ws_table_janitor_*`, and cleanup logs with `poker_state`, `poker_actions`, `poker_seats`, and `poker_tables`.

### Explicit Stage migrations
- PR creation, Draft/Ready and synchronize never authorize or execute shared Stage SQL. Keep ordinary DB Migration Check read-only/local.
- Only an explicitly authorized main-definition DB Stage Apply PR dispatch may apply the exact approved source SHA/file/hash set. Executor comes from trusted main; source PR supplies only approved SQL data, never runner code.
- Inspect must not create metadata/backfill hashes. DDL/version/hash receipts commit atomically; wrong identity/history, additional pending, locks or missing confirmation fail closed. No automatic retry or schema rollback.
- Applied migrations are immutable. Stage apply, Production equivalents and feature activation require separate explicit scope; a green PR is not proof of applied schema.

---

## 🧩 Agent Roles

### Architect
- Decide correct layer:
  - UI vs Netlify vs WS
- Ensure consistency with WS runtime

### Implementer
- Modify existing code
- Keep changes minimal

### Debugger
- Trace flow:
  UI → WS → runtime → shared logic
- Look for:
  - state mismatch
  - stale UI
  - race conditions

### Reviewer
- Validate:
  - simplicity
  - no regressions
  - consistency with patterns
- Every AI review (Claude Code, Codex, Antigravity) follows [REVIEW.md](REVIEW.md): the five finding questions, impact-based severity, accepted OWNER trade-offs, and proportional fixes. Review tooling passes `REVIEW.md` to the reviewer with the material under review.

---

## 🧪 Testing Policy (IMPORTANT)

### Shared VPS browser jobs (all agents)

Codex, Claude Code, Antigravity and other agents can work concurrently. Only local Playwright jobs queue. Use `npm run test:e2e -- <focused spec>` with the one-worker default. Send broad runs to the GitHub-hosted Playwright jobs in Tests or Playwright Matrix, keeping all specs and browsers.

Run each standalone probe, screenshot or custom config through `python3 -I scripts/playwright-job.py node <script>` from the reviewed checkout. Queue individual browser invocations, never a parallel fan-out inside one slot. Keep `browser.close()` in `finally`. Never bypass a failed guard, change the VPS limits, remove the lock or kill browsers by name, user, process group or port. See [shared browser job rules](docs/playwright-jobs.md) for CLI coverage, the agent preload, cancellation and verification.

On the shared VPS, run the PGlite tournament suite with `npm run test:poker-tournaments` (optionally `-- --test-name-pattern="..."`). Keep `tests/poker-tournaments.behavior.test.mjs` out of raw Node test batches so the per-user memory, CPU and time limits apply. The normal `npm test` command uses this runner too.

Only fundamental, deterministic tests for critical logic are required.

### Optional real-device validation

- BrowserStack is a targeted diagnostic/verification tool for browser- or device-specific behavior; see [the real-device workflow](docs/browserstack-real-device-testing.md).
- It does not replace fundamental tests or the exact-SHA WS Preview Deploy gate, and is not a universal PR requirement.
- Do not create broad UI/CSS/layout suites because BrowserStack is available. Prefer temporary ad-hoc tooling outside the repo unless the current spec explicitly requires maintained automation.

### ✅ When to write tests
- Poker engine logic (reducers, state transitions)
- WebSocket runtime behavior
- Table lifecycle (create / close / cleanup)
- Reconnect / resync logic
- Backend business rules

### ❌ When NOT to write tests
- UI rendering
- CSS / layout
- Simple glue code
- JSP views

### Rules
- Before `$speckit-implement`, Constitution Check must inspect planned test tasks and correct any prohibited requirements in spec/plan/tasks. TDD/test-first and generated Spec Kit tasks cannot override fundamental-tests-only policy; verify UI presentation through existing preview/E2E/manual preview where appropriate.
- Prefer extending existing test files
- Keep tests deterministic
- Focus on edge cases and failure scenarios
- Do NOT introduce heavy test frameworks
- Do NOT add broad, speculative, UI, CSS, layout, JSP-view, or simple-glue
  test suites

---

## 📦 Speckit Mode (for plans)

When writing a plan:
- Use file paths
- Use function names
- Be concise
- DO NOT include git commands
- DO NOT write full code unless trivial
- `$speckit-implement` MUST NOT create or modify generic ignore files,
  tooling/configuration files, dependencies, or perform setup cleanup unless
  the current specification, plan, and tasks explicitly require that exact
  change

---

## ⚠️ High-Risk Areas

Extra caution required:

- WebSocket reconnect
- Poker state transitions
- Table lifecycle
- UI ↔ WS sync
- Global CSS

---

## 🚫 Anti-Patterns

- Rewriting working code
- Adding frameworks
- Creating duplicate logic paths
- Treating DB as source of truth for poker
- Using console.log

---

## ✅ Definition of Done

Task is complete when:

- Works with existing architecture
- No regressions
- WS state and UI are consistent
- Critical paths are covered with tests
- Code is simple and readable
- For WS-affecting work, deploy the exact latest runtime-affecting SHA with `WS Preview Deploy`; full authenticated smoke may be performed by the user, and pending user verification must be reported explicitly. Deploy Preview → WS Preview calls remain the required manual scenario before calling the PR merge-ready; green CI does not prove configuration/integration.
- Docs/spec/test/comment-only commits after a verified runtime SHA do not require another WS deploy or smoke when a diff proves no runtime/deployable artifact or environment configuration changed. Runtime/deployable/configuration changes require a new exact-SHA deploy and relevant scenario. Stage smoke may be user-run and should not be broad or redundant unless requested or needed for diagnosis. Production requires separate explicit authorization.
- Never mark a PR READY/merge-ready with missing required runtime evidence or a failing manual smoke.

### WWW release automation (#1254)

- Implementation/merge never authorizes activation, a build hook, candidate creation or publication. First activation/run needs separate OWNER GO.
- Candidate admits only matching OWNER or `arcade-code-agent[bot]` actor/triggering_actor, exact current main and attempt 1. OWNER uses protected `www-candidate`; the disabled-by-default T007 agent path uses separately audited `www-candidate-agent`, main only, after explicit activation/risk GO. Never reuse deployment SSH keys. `www-production` stays OWNER-only and requires actual OWNER approval; never remove its protection.
- Failed/cancelled/abandoned/stale candidates use only the existing guarded discard with API + permalink 404 proof. Unknown hook outcomes, interrupted runners or uncertain restore mean explicit STOP and owner reconciliation; never guess, retry restore or delete published candidates.
- Automatic Release Record is restricted to the successful approved `www-publish.yml` chain, with verified LIVE receipt. Agents may dispatch Candidate only under the T007 operating procedure below. They must never dispatch WWW Publish or use a generic reusable-workflow bypass. Direct WWW record publication remains OWNER-only.

### Agent Candidate operating rule (T007 / #1268)

Codex, Claude Code and Antigravity may request Candidate only after explicit OWNER GO in the current conversation
and separate activation of the audited main-only agent Environment. No automatic Candidate on merge/CI. Use only
existing `ghx` as `arcade-code-agent[bot]`; no OWNER credential fallback or local Netlify token/hook call.
Read current main, the published deploy commit/lock, active Candidate/Publish runs and existing eligible candidates first;
if exact main is already LIVE, report that fact and STOP unless OWNER explicitly requested a rebuild; queue conflicts or an
existing unpublished candidate mean STOP for verified reuse/reconciliation, never silently build a duplicate.
Dispatch `www-candidate.yml --ref main -f sha=<exact-current-main>` once, wait boundedly for completion and verify
run identity/SHA/attempt, authentic unexpired artifact, `candidate_ready`, matching `dry_run_pass` and
`candidate_static_verified`, Netlify target/commit/unpublished/lock and WS evidence before returning its immutable
permalink plus concise PASS evidence. Recheck current main and current Netlify metadata at handoff; drift means STOP.
Missing/failed/ambiguous evidence means STOP without guessed URLs or reruns; inspect guarded-discard + 404 receipts.
Never approve an Environment, dispatch Publish, restore/publish Netlify, or expand credential permissions. Chat GO is
an operating rule, not cryptographic authorization from GitHub. Audit limitations/activation GO are in the WWW SOP.
