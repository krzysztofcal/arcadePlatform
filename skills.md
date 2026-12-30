# skills.md

## 🎯 Purpose
This file maps key parts of the Arcade Platform codebase.

Agents MUST use this to locate logic quickly.

---

## Antigravity delegation (Codex and Claude Code)

Use the single `ANTIGRAVITY_DELEGATION` switch and bounded-work rules in
[AGENTS.md](AGENTS.md). When the switch is enabled, there is no call-count limit.
Log every attempt, including failures, in
[docs/antigravity-evaluation.md](docs/antigravity-evaluation.md) (in read-only tasks, report it to the OWNER instead); distinguish
verified quality, elapsed time, coordinator overhead and measured/estimated token
savings. Reporting batches are not limits. Do not create a second switch here.

---

## Browser tests and standalone Playwright scripts

All agents share one local browser queue. Keep non-browser work concurrent.
Use `npm run test:e2e -- <focused spec>` or wrap each standalone process with
`python3 -I scripts/playwright-job.py node <script>`. Keep the one-worker default.
Run full coverage on GitHub-hosted runners. Never kill other jobs or override
VPS limits. Follow [shared browser job rules](docs/playwright-jobs.md).

## 🕹️ Portal / Arcade Core

### Files
- `/portal/portal.js`
- `/css/portal.css`

### Responsibilities
- Layout (topbar, XP, navigation)
- Game container
- Global UI consistency

---

## 🎮 XP System

### Backend
- `/netlify/functions/xp.mjs`

### Frontend
- `/js/xp.js`

### Shared
- `/netlify/functions/_shared/xp-ledger.mjs`

### Notes
- Ledger-based system
- Idempotent XP grants
- Daily limits enforced server-side

---

## 🃏 Poker (CRITICAL DOMAIN)

### Frontend
- `/poker/poker.js`
- `/poker/poker-realtime.js`
- `/poker/poker.css`
- Online 3D tables use separate switches `poker_table_3d` (web) and `poker_table_3d_android` (Android) through `netlify/functions/poker-table3d.mjs`. The loader in `poker/table3d/loader.js` starts the scene built from `poker/table3d/src/` by `poker/table3d/build.mjs`. See `specs/1676-poker-3d-live/`, `docs/poker-3d-assets.md` and the Android checks in `mobile/poker/README.md`.
- Game-like lobby (runtime switch `poker_game_lobby`): `/poker/game-lobby-boot.js` (early switch state), `/poker/game-lobby.js` and `/poker/game-lobby.css` (scene that reads and presses the controls of `poker/index.html`), `netlify/functions/poker-game-lobby.mjs`; plan in `specs/1708-game-lobby/`.
- Invite a player (runtime switch `poker_referrals`): `/js/referrals.js`, `netlify/functions/poker-referrals.mjs`, `poker-referrals-scheduled.mjs`, `_shared/poker-referrals.mjs`; plan in `specs/1595-referrals/`

### Responsibilities
- Table rendering
- Player actions
- WS communication
- UI state

---

### Backend (Netlify)
- `/netlify/functions/poker-*.mjs`

### Shared Engine
- `/netlify/functions/_shared/`
  - `poker-engine.mjs`
  - `poker-reducer.mjs`
  - `poker-autoplay.mjs`
  - `poker-table-lifecycle.mjs`

### Responsibilities
- Game rules
- State transitions
- Bot behavior
- Table lifecycle

---

## 🔌 WebSocket Server (AUTHORITATIVE)

### Entry
- `/ws-server/server.mjs`

### Core
- `/ws-server/poker/runtime/`
- `/ws-server/poker/table/table-manager.mjs`

### Responsibilities
- Real-time state
- Table lifecycle
- Reconnect handling
- Cleanup of inactive sessions

### IMPORTANT
- WS state = source of truth
- DB is secondary

---

## 🔁 Reconnect & Sync

### Files
- `/ws-server/poker/reconnect/`
- `resync.behavior.test.mjs`

### Responsibilities
- Restore player state
- Handle stale sessions
- Ensure UI consistency

---

## 🧪 Testing / Tools (REFERENCE ONLY)

### Tests
- `/tests/poker-*.test.mjs`
- `/ws-server/*.test.mjs`
- `/ws-tests/`

### Tools
- `/tools/poker-e2e-*.mjs`

### Rule
- Only fundamental, deterministic tests for critical logic
- Prefer extending existing test files
- No broad or speculative test suites
- No UI rendering, CSS/layout, JSP-view, or simple-glue test suites
- Use existing tests for understanding behavior

---

## Real-device browser validation

- See [BrowserStack real-device testing](docs/browserstack-real-device-testing.md) for the proven physical-mobile workflow, MCP limitations, security and quota guidance.
- BrowserStack Automate + Selenium/WebDriver is the available path for automated real-device mobile browser verification; Live supports manual validation.
- Use it for targeted optional diagnostics, preserving the fundamental-tests-only policy and the exact-SHA WS Preview Deploy gate.

---

## ✉️ Supabase Auth / Email Testing (MANDATORY)

### Files
- `/js/auth/supabaseClient.js`
- `/js/account-page.js`
- `/tests/account-auth.contract.test.mjs`

### Rules
- CI/unit/fundamental tests must mock email delivery or use isolated local fixtures; never send real transactional emails by default.
- Real Stage Auth email E2E requires an explicit, narrowly scoped test approval and a verified, operator-controlled receiving inbox (or an approved mail-testing sink); do not run it automatically on every PR.
- Never invent recipients under `kcswh.pl` or other real domains without confirming the exact mailbox/alias or a functioning catch-all. Reserved domains (e.g. `example.invalid`) are only for tests that cannot trigger real delivery.
- Test signup, recovery, magic link and reauthentication without delivery whenever delivery itself is not the behavior under test. Bound real sends and retries to the provider quota and cooldown.
- Treat `mail.send` as an attempt, not proof of delivery; distinguish provider rate limits (HTTP 429) and invalid-address rejection (HTTP 400) from confirmed delivery bounces.
- On bounce warnings, inspect project identity, Auth logs, sending recipients and provider delivery metrics before changing SMTP/production settings; if bounce details are unavailable, mark the root cause unconfirmed.
- Keep credentials, OTPs, confirmation URLs and private recipient details out of source control and logs.

---

## 🔐 Security / CSP

### Files
- `netlify.toml`
- CSP headers inside functions

### Rules
- Any new script must be CSP-compliant
- If needed → update CSP whitelist

---

## 🎨 CSS System

### Files
- `/css/*.css`

### Rules
- One-line per selector
- No line breaks inside declarations
- Avoid global regressions

---

## 🪵 Logging

### System
- `klog(...)`

### Rule
- NEVER use console.log
- Logs must be copyable from UI/about page

---

## 🚀 Deployment / Runtime

### Environment
- VPS (Ubuntu)
- systemd services:
  - `ws-server.service`
  - `ws-server-preview.service`

### Logs
- `journalctl`
- Production WS logs:
  - `journalctl -u ws-server.service`
- Preview WS logs:
  - `journalctl -u ws-server-preview.service`
- For live debugging, add `-f`; for recent bounded output, add `--no-pager -n 200`.

### Rule
- Follow the mandatory release, Root on Demand and Supabase egress rules in [AGENTS.md](AGENTS.md); use [VPS Admin Operation](docs/vps-admin-operations.md) for catalogued root operations with owner approval.
- No Docker assumptions unless explicitly present
- When investigating WS preview or production behavior, check the relevant journald service before inferring from code alone.

### Installed Android app compatibility (#1554)
- Rule: [AGENTS.md](AGENTS.md) → Installed app compatibility (additive-only server changes).
- Contract test: `tests/app-api-contract.test.mjs`.
- Dormant emergency gate: `netlify/functions/app-compat.mjs`, table `private.app_compat_policy` (`min_supported_version_code` stays NULL), client `mobile/poker/runtime.js` (`checkAppCompat`), screen CSS in `mobile/poker/mobile.css`.
- Terms fallback: `mobile/legal.js` (generated by `mobile/poker/package-web.mjs`) lists bundled Terms versions; `js/profile-onboarding.js` `termsHref`.

---

## Agent checkout placement on the VPS

- Shared policy: `AGENTS.md`, Task workspace lifecycle (Codex, Claude Code, Antigravity).
- Read-only new-path check: `scripts/ops/agent-workdir-preflight.mjs <unique-task-name>`.
- Inventory and native Git/launcher usage: `docs/agent-work-directories.md`.
- Reuse active task checkouts; allocate new ones only on the verified workspace filesystem (Hetzner defaults or the OWNER-provisioned UUID mount described in `docs/agent-work-directories.md`). Missing/invalid configuration or mount means STOP, never a root-disk fallback.

---

## ⚡ How to Navigate the Code

When solving a problem:

1. Start from feature (UI / poker / XP)
2. Find entry point (JS or function)
3. Trace flow:
   - UI → WS → runtime → shared logic
4. Verify against the live GitHub repository; use a repo snapshot only as a
   historical/offline fallback
5. Implement minimal fix

---

## 🧹 YAGNI / Removing unused code (MANDATORY)

- Start with existing working mechanisms (especially Stage counterparts); justify and explicitly review any new Production-specific infrastructure or identity.
- When replacing a mechanism, remove the unused code paths, configuration, scripts, tests, documentation and deployment artifacts in the same change. Do not keep unused fallback or compatibility code "just in case".
- Check actual references and runtime/CI usage before deletion; preserve required financial/security guards, immutable migrations and audit/recovery evidence.
- Prefer one supported operational path, minimal dependencies and only fundamental tests for functionality that remains. Document breaking impacts and any cleanup requiring separate operator approval.

---

## ❗ Common Pitfalls

- Using DB instead of WS state
- Breaking global CSS
- Missing reconnect edge cases
- Not re-binding UI after DOM updates

## WWW release tooling

- `scripts/www-production-release.mjs`: existing validation, exact-main/WS rechecks, locked publication and guarded discard.
- `scripts/www-release-actions.mjs`: Candidate OWNER/App authorization and OWNER-only publication, Environment/approval/provenance checks, hook correlation, static LIVE verification.
- `.github/workflows/www-candidate.yml`, `www-publish.yml`: two-phase release; T007 permits explicitly requested App Candidate after separate activation, never agent publication or CI/merge-triggered creation.
- `.github/workflows/release-record.yml`, `scripts/release-manifest.mjs` support direct OWNER records, the approved WWW chain and [OWNER-approved App requests for WS records](docs/release-records.md#agent-requested-ws-record).
- Configuration, activation and retained manual path: [WWW release SOP](docs/www-production-release.md).

- T007 Candidate agents: follow `AGENTS.md` Agent Candidate operating rule, including queue/deduplication checks, wait, receipts and immutable-link handoff; audit/activation remains separate.

## Application dialogs

Follow the mandatory application-dialog rule in `AGENTS.md` for new and modified code. Reuse the accessible `accountDeletionDialog` pattern in `account.html`, `confirmAccountDeletion()` in `js/account-page.js`, and the shared `.account-delete-dialog` styles in `css/profile-account.css`. Native Android Back handling for open HTML dialogs lives in `mobile/poker/runtime.js`. Do not rewrite historical dialogs outside the task scope.

## User data requests

- Requests from public authorities for user data (OWNER only): [procedure](docs/authority-data-requests.md).

## Preview operations (#1385)

- Netlify flag inspection, change, restore, rebuild and readback: [Netlify Preview agent runbook](docs/netlify-preview-agent.md).
- Stage account deletion window preparation and restore: [VPS Admin Runbook](docs/vps-admin-operations.md#stage-account-deletion-window-1385).
- Authorization and coordinator/worker roles are defined in [AGENTS.md](AGENTS.md).

## Runtime feature switches (#1324)

- Cached allowlisted reader (`createFeatureSwitches`, `featureSwitches`, `createPhotoSwitch`, `tablePhotosEnabled`): `netlify/functions/_shared/feature-switches.mjs`.
- Gated endpoints: `netlify/functions/poker-table-photo.mjs`, `netlify/functions/profile-public.mjs`, `netlify/functions/xp-leaderboard.mjs`, `netlify/functions/xp-leaderboard-me.mjs`, `netlify/functions/_shared/play-support-stage-client.mjs`.
- Atomic CLI & workflow: `scripts/ops/feature-switch.mjs`, `.github/workflows/feature-switch.yml`.
- Migrations: `supabase/migrations/20261217010000_runtime_switches.sql`, `supabase/migrations/20261221150000_runtime_switches_v2.sql`.
- Runbook & OWNER setup: [docs/runtime-feature-switches.md](docs/runtime-feature-switches.md).
- Adding a switch touches exactly these places:
  - a new forward migration (name check + row + history) and its manifest entry,
  - `FEATURE_SWITCH_NAMES`,
  - the workflow `switch` options,
  - the server gate after authentication,
  - one test,
  - the runbook table.

  Rules: `AGENTS.md` → Runtime feature switches.
