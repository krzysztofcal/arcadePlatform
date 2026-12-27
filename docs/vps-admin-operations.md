# VPS admin operations (root on demand, #1159)

Root work on the VPS is requested, approved and executed through one GitHub Actions workflow. Nobody gets a
standing root shell: the agent account `copilot` keeps its existing narrow root rules and, after separately
approved preparation, only the fixed non-root GitHub signer rule described below; the executor
account `arcade-admin` may run only the fixed catalog of one root helper.

| Role | Who | Mechanism |
|---|---|---|
| Requester | agent (release agent App, `vars.WS_RELEASE_AGENT`) or owner | `workflow_dispatch` of `VPS Admin Operation` on `main` |
| Approver | owner | required reviewer of the `vps-admin` environment (prevent self-review, `main` only, no admin bypass) |
| Executor | `arcade-admin` on the VPS | SSH key only in the `vps-admin` environment secrets; `sudo -n /usr/local/sbin/arcade-vps-admin <operation> <runId>` |

This reuses the T004 release pattern (`ws-server-deploy.yml` job `deploy`, `ws-production`, `arcade-release`,
`infra/vps/ws-restart-gate.mjs`); it is not a second approval system.

## Catalog

| Operation | Effect |
|---|---|
| `poker-production-pause` | [Production continuous tables](#production-continuous-tables). Request graceful retirement from enabled/2 to disabled/0. |
| `poker-production-resume-two` | [Production continuous tables](#production-continuous-tables). Request enabled/2 from disabled/0 with no open managed tables. Normal bot funding applies. |
| `ws-production-auth0-deletion` | [Stage the WS Production Auth0 credential](#production-auth0-account-deletion) from a one-use local OWNER input. No reload or restart. |
| `volume-workdir-prepare` | Verifies the fixed writable EXT4 `/dev/sdb` mount and Hetzner by-id identity, then creates only `/mnt/HC_Volume_107462648/copilot-work` as `copilot:copilot 0750`. Correct existing directory is a no-op; symlinks or conflicting ownership/modes block without repair. No mount/fstab/format/service/data changes. |
| `ledger-dispatchers-status` | Read-only: user, state, timer state and pending `daemon-reload` of both ledger dispatchers |
| `npm-cache-1240-check` | Read-only check of three fixed public npm archive blobs: owner, size, age, SHA-512, root device and process references. No move or deletion. |
| `npm-cache-1240-cleanup` | One-time eviction of exactly those three verified archive cache copies through existing protected custody. No installed package/session data or wildcard cleanup. See #1240 below. |
| `ledger-dispatchers-pause` | Stops both dispatcher timers, then waits until no dispatcher runs. One 5-minute deadline covers both dispatchers and every `systemctl` call, and a state read after it is a timeout even if idle; on timeout it reports `timeout_timers_left_stopped` with each service state and leaves the timers stopped for the owner's decision (no automatic resume) |
| `ledger-dispatchers-resume` | Refuses while any of the two services or two timers needs `daemon-reload`; otherwise starts both timers and checks they are active |
| `systemd-daemon-reload` | `systemctl daemon-reload` |
| `copilot-secret-snapshots-quarantine` | Moves the fixed list of `copilot` files that hold credentials or their recovery copies (`HOST.quarantine.files` in `infra/vps/vps-admin.mjs`; nothing else in the home) into `/var/lib/arcade-admin/quarantine/<runId>/` (`root:root 0700`) with `rename(2)`, so `copilot` can no longer read them. The home and every parent directory are opened with `O_NOFOLLOW`, each relative to the previous descriptor, and the move goes through these descriptors, so a symlink or rename in `copilot`'s tree cannot redirect it. Before the first move every file must exist as a single-link regular file of `copilot` in `copilot` directories, no process may refer to it (cwd, root, executable, descriptor or memory mapping, by device and inode), existing quarantine directories must already be `root:root 0700` (never changed) and the run directory must be new. `MANIFEST` records each file's identity, then `moving <i>` before and `moved <i>` after its rename (both directories and the file itself fsynced in between) and ends with `complete <n>` only for full custody. The result is `custody=complete`, otherwise `ADMIN_FAILED <step> custody=none|partial|uncertain|moved_but_open moved=<k>/<n> manifest=<path>`. A missing file blocks (`file_<i>_missing`), also after an earlier run. Output carries only counts and paths, never file contents |
| `ledger-production-dispatcher-install` | Installs `infra/vps/production-retention/arcade-chips-ledger-production-dispatch.sh` from `main` as `/usr/local/bin/arcade-chips-ledger-production-dispatch.sh` (`root:root 0755`). Before any change the helper reads this run from the GitHub API and blocks unless it is the in-progress `VPS Admin Operation` `workflow_dispatch` on `main` (`run_not_main_vps_admin_dispatch`) and `main` still points at the run's commit (`main_advanced`). A failed `systemctl stop` of either timer is reported for each timer; the other one is still stopped. It then pauses both timers as `ledger-dispatchers-pause` does, downloads the script at that exact commit, checks it is a bash script of at most 64 KiB whose git object id equals the one the contents API reports for that path and commit (`content_mismatch` keeps the old script), and replaces the old one with `rename(2)`. The result and the journal record `commit=<sha> sha256=<new> previous=<old>`, also for a failure during the install, which reads the destination back and reports `replaced=yes|no|unknown`. The timers stay stopped, also after a failure (`…timers_left_stopped`); `ledger-dispatchers-resume` is the separate next request. A script-only change needs no `systemd-daemon-reload`; the result shows `reload:<yes/no>` |
| `ws-restart-gate-install` | Installs `infra/vps/ws-restart-gate.mjs` from `main` as `/usr/local/sbin/arcade-ws-restart-gate` (`root:root 0755`). Verifies the run is an in-progress `VPS Admin Operation` `workflow_dispatch` on `main` (`run_not_main_vps_admin_dispatch`) and `main` still points at the run's commit (`main_advanced`). Validates syntax with `node --check` on a `.mjs` temporary file, validates required modes and git blob SHA (`content_mismatch` keeps old helper), and replaces atomically with `rename(2)`. Runs a post-install gate check (accepting safe or blocked, refusing `gate_error`), attempts atomic recovery from previous bytes on verification failure, never restarts WS Production, and records the commit and SHA-256 in the journal |
| `stage-deletion-window-activate` | Prepares protected ON configuration for WS Preview through the pinned #1117 helper. |
| `stage-deletion-window-restore` | Restores the exact saved OFF configuration through the same helper. |
| `github-app-token-update` | Code-only update of the **existing** `/usr/local/sbin/arcade-github-app-token` from `infra/vps/github-app-token.py` at this approved run's exact current-main SHA. Requires trusted ancestors and root:root 0755 single-link target, verifies Git blob and Python AST syntax without execution, rechecks main and destination preimage, fsyncs and atomically renames, then verifies installed hash/owner/mode. No key access, signer execution, token issuance, account/sudo/client/App-setting/service change or automatic retry/rollback. Receipt includes commit, previous/new SHA-256 and observed replacement state on failure. |
| `google-cloud-cli-install` | Installs only the official Google APT `google-cloud-cli` package under the separately approved operation. Uses the pinned Google key, a temporary isolated package source and a one-package install plan. Verifies the package and CLI version. No credentials, persistent APT source, service restarts, upgrades or IAM changes. See #1466. |
| `www-ws-read-prepare` | Creates only a disabled dedicated WWW SSH reader, root-owned empty authorization and fixed wrapper; verifies SSH policy and existing metadata read/no-write access. No key, sudo rule or service/configuration change. |
| `www-ws-read-key-sync` | Atomically syncs only its owned authorization slot from the fixed reviewed current-main public-key asset; empty asset revokes access. Enrollment requires complete verified preparation; empty-asset revocation accepts known interrupted key transitions and does not require WS/SSH/wrapper health. No free key/path/command input. |
| `github-app-token-prepare` | Prepare only the fixed non-root signer account, protected empty key directory, executable and narrow run-as policy. No key read/copy, token mint, client switch or service operation. Partial failure requires protected-manifest inspection. |
| `github-app-key-quarantine` | After OWNER accepts new gh/Git behavior: verify the replacement signer through metadata-only info output (one scoped token is minted and discarded), then reuse the existing descriptor-based quarantine for only `.arcade-code-agent/app.pem`. Does not rotate/revoke the key or invalidate existing tokens. |
| `ws-preview-isolation-provision` | Full read-only preflight, then hard-kick/stop only Preview, verify empty cgroup, backup and isolate deploy/runtime identities; leaves Preview stopped. Occupied tables do not block Stage. No receipt or settlement guarantee. |
| `ws-preview-isolation-rollback` | Requires stopped Preview and protected manifest; revokes new key and restores original files, leaving Preview stopped. No automatic retry/start. |
| `ws-preview-play-support-projection-env` | Writes only `/etc/arcadeplatform/ws-preview-play-support.dsn` (`root:arcade-preview` `0640`, atomic rename) from the `vps-admin` secret `PLAY_SUPPORT_WS_PREVIEW_DB_URL` passed over stdin, verifies exact `arcade_ws_runtime` pooler DSN shape and restricted read-only PostgreSQL privileges via `/usr/bin/psql`, runs `/usr/local/sbin/arcade-ws-preview-env-preflight` unchanged before and after writing (leaving `.env.preview` untouched), restarts only `ws-server-preview.service` and verifies `/healthz`. A failed restart or health check restores previous bytes (or removes a newly created file) and restarts once more (`ADMIN_FAILED … preview_unhealthy_dsn_restored_health_ok|_health_failed|_restore_failed`). Never touches Production. Requires trusted OWNER reinstall via `infra/vps/stage-vps-admin.sh` before use. |
| `ws-preview-agent-key-install` | Purpose: authorize the dedicated `ws-preview-agent` SSH public key for `arcade-preview-deploy` with the same `restrict,command="..."` forced command as the OWNER key. Preconditions: isolation already provisioned, `/var/lib/arcade-preview-deploy/.ssh/authorized_keys` root-owned containing only the exact expected OWNER key line (or both exact lines for idempotent re-run), unchanged `sshd`/sudo policy, and a valid distinct Ed25519 key in `infra/vps/ws-preview-agent.pub` (refuses when empty). Backs up previous `authorized_keys`, records digests in `/var/lib/arcade-admin/ws-preview-isolation/agent-key-manifest.json`, and atomically writes the two-line `authorized_keys` without stopping, starting or restarting any service. Rollback: `ws-preview-agent-key-revoke` (or `ws-preview-isolation-rollback` while Preview is stopped). |
| `ws-preview-agent-key-revoke` | Purpose: independently revoke the `ws-preview-agent` SSH public key while keeping the OWNER `ws-preview` key intact. Preconditions: isolation already provisioned, OWNER key baseline verified, and `authorized_keys` matching either the recorded two-line digest or already owner-only (idempotent; fails closed on any unexpected line). Atomically restores `authorized_keys` to the exact OWNER key line, verifies read-back bytes, and records a revocation receipt in `agent-key-manifest.json` without touching any service. Rollback: separate `ws-preview-agent-key-install` with a reviewed public key in `infra/vps/ws-preview-agent.pub`. |

See [Preview activation/recovery](../specs/1159-ci-cd-release-safety/ws-preview-access-implementation.md). After an attempted stop or partial mutation, FAILED requires inspecting protected manifest/unit state; never infer unchanged state from a failed request.

Every operation uses fixed absolute commands with fixed arguments and no shell. There is no free command, file
path, package name or unit name input. The dispatcher install uses `curl` to `api.github.com` and
`raw.githubusercontent.com` for this repository, with URLs built from the validated run id and commit.
The one-key quarantine also invokes the non-root signer proof, which requests one scoped token from
the fixed `api.github.com` installation endpoint and discards it without printing it.

### Quarantine limits and recovery

`custody=complete` means every listed file is in the quarantine, `copilot` has no path to it and no process shows a
reference to it in `/proc`. It cannot prove that `copilot` kept no copy or hidden reference (for example a
descriptor queued on a Unix socket): an account that could read a file may have copied it. Treat the contents as
exposed; rotating the credentials stays required.

Recovery means the owner reads a quarantined file as root where it is: `/var/lib/arcade-admin/quarantine/<runId>/`.
Never move a file back into `/home/copilot` as root: that tree belongs to `copilot`, and a root write there can be
redirected by a symlink or replace another file. Returning a file to `copilot` would be a separate reviewed
operation.

For a run without `complete <n>`, check every `file <i>` line of `MANIFEST`, not only the `moved` lines: the file is
either `<i>-<name>` in the run directory or still at its source, identified by the recorded `dev`, `ino` and
`size`. A `moving <i>` line without `moved <i>` means that file's move is uncertain until this check. Do not request
the operation again before the remaining files are resolved; a moved file is missing at its source, so a new
request blocks with `file_<i>_missing` until the list is changed by a reviewed PR. There is no restore operation.

## Request

1. Dispatch `VPS Admin Operation` from `main` with `operation`, `reason` and `confirmation` exactly
   `RUN <operation>`. The reason is one plain line of 10–200 letters, digits, spaces or `.,:;()/+=_-`, so it
   cannot add lines, markdown or HTML to the summary.
2. The unprivileged job `request` ("1. Review request: <operation>"; no environment, no secret) checks the
   inputs and writes the approval summary: the operation's reviewed description from
   `infra/vps/vps-admin-approval.mjs` (changes, risk and downtime, side effects, way back, read-only or not),
   target, `main` revision, requester, triggering actor and, labelled as free text, the reason. A catalog
   operation without exactly one description fails this job, so nothing can be approved without one. It finishes
   before the approval request.
3. The owner reads that summary in the pending run (see [Before you approve](#before-you-approve)) and approves
   the `vps-admin` environment for the job `operate` ("2. Run on the VPS after approval: <operation>"). Before
   that approval no job has a VPS secret. A re-run needs a new approval.
4. `operate` connects as `arcade-admin` (the step fails for any other account) and runs the helper once.

`ADMIN_OK <operation> <details>` is success. `ADMIN_BLOCKED <operation> <reason>` (for example `busy`,
`unexpected_arguments`, `unverifiable_<unit>_<property>`, `audit_unavailable`, `…_still_running`) and
`ADMIN_FAILED <operation> <step>` fail the job. A systemd read that fails or returns an undocumented value blocks
the operation; a status is never reported from unverified data. Nothing is retried automatically; the owner
decides the next step.

### Before you approve

GitHub's `Review deployments` dialog shows only the environment and a comment field; it cannot show a custom
description. The run page shows it instead, so read it there before opening the dialog:

1. Open the run from the link or from Actions → `VPS Admin Operation`. The run title is
   `VPS Admin: <operation> (requested by <actor>)`.
2. Stay on the `Summary` tab. The annotation at the top says `Read-only` or `Changes the VPS` with the title of the
   operation; scroll below the job graph to `Approve only if expected: <operation>`.
3. Check operation, revision, requester, changes, risk, side effects and the way back. The reason is the
   requester's free text; the reviewed description is what the helper does.
4. Only then use `Review deployments` → `vps-admin` → `Approve and deploy`; otherwise `Reject`.

The same applies to `WS Server Deploy` (job `Review WS Production release request`, environment `ws-production`).

## Audit

- GitHub: the run (requester, triggering actor, reason, result) and the environment deployment history (approver,
  time).
- VPS: the journal entries tagged `arcade-vps-admin` (`journalctl -t arcade-vps-admin`) before and after each
  request: operation, run id, sudo caller, result and detail. Blocked requests are recorded too.
- No operation starts without a recorded start entry (`ADMIN_BLOCKED … audit_unavailable`). If the end entry
  cannot be written, the result is `ADMIN_FAILED <operation> audit_end_after_<outcome>`, never success; the
  operation is not repeated.
- Requests are serialized by the workflow concurrency group `vps-admin` and by `flock(1)` on
  `/run/arcade-vps-admin.lock`. The kernel releases the lock when the helper exits or dies, so there is no stale
  lock to clean up; a second request while one runs is `busy`.

## Production continuous tables

Use these two commands only for the normal **two-table** Production profile.
They reuse the Admin panel's WS `set_desired_state` operation. They do not change
stakes, bot counts, tournaments, service state or deployment holds. WS owns all
settlement, retirement and funding. No new account or secret is required.

1. After merge and separate OWNER approval, use the [trusted installation procedure](#activation-owner-each-step-a-separate-go)
   for the catalog, sudoers and `poker-production.py` from the same reviewed main.
   Check the installed files against that revision. Use the existing environment and key.
   Never run bootstrap on the live host. Installation does not issue a poker request.
2. Before pausing, record the enabled/2 profile and the open managed table IDs privately.
   Check active seats and escrow. Before resuming, verify the prior pause, closures,
   zero escrow, enabled tier 100 and funding readiness per [poker deployment](poker-deployment.md).
   Stop on drift. Avoid concurrent Admin edits and deployments. WS accepts an absolute
   target, so a simultaneous panel edit could overwrite the requested setting.
3. Obtain separate OWNER GO per action. [Request](#request) exactly one operation from
   current main via the App. Confirm the run summary and OWNER approval in `vps-admin`.
   No reruns. The helper verifies the run, approval, main, deployment lock, Production
   preflight, local WS process, profile and hold status. Human or unknown participation
   blocks the initial request. Anyone arriving later is protected by WS retirement rules.
4. `ADMIN_OK` confirms **profile readback only**. Wait for WS to converge.
   For pause, verify disabled/0, zero open managed tables, each recorded table closed
   and its escrow zero before repeating release preflight. For resume, verify enabled/2,
   two healthy open tables at 100 CH and 1/2, normal funding, hands and balanced escrow.
   If a hand or player remains, wait. Never force a leave or repair state directly.
5. On refusal, failure, timeout or lost receipt, stop and inspect the profile, tables,
   escrow and audit before any new decision. An uncertain POST can have taken effect.
   The one-use marker in `/var/lib/arcade-admin/poker-production-<runId>` records intent
   before POST. Never remove it to replay a request. The opposite action requires a
   fresh approval and verified prerequisites.

WS records `vps-admin-<runId>` and the catalog audit UUID
`336b4933-0ea6-5b35-ad95-6a30654d56d9` (UUIDv5 URL namespace for this repository's
workflow URL ending in `/actions/workflows/vps-admin-operation.yml#poker-production`).
Use the GitHub run and VPS journal to identify the requester and approver.
No human identity is supplied to WS. The token travels only over the verified loopback connection to WS.

## Production Auth0 account deletion

Only the **dedicated** Account Deletion machine-to-machine application belongs
here. This is a separate credential for the existing WS worker. It can delete
users across the tenant. Keep it off GitHub (including Actions secrets), Netlify,
Stage, Android, chat, logs, screenshots and command lines. No new service,
database migration, paid plan or account deletion is part of this operation.

### Before approval

1. Complete [Stage retirement and the Production checklist](facebook-auth0.md).
   Confirm the two Supabase projects are isolated. In Auth0 check the dedicated
   M2M app, **Client Secret (Post)** and exactly **delete:users** under Management
   API client access. This is an OWNER check. The installer validates the format
   of the pair offline and cannot check its grant, validity or pricing.
2. After merge and separate GO follow [Activation](#activation-owner-each-step-a-separate-go)
   using the trusted root-owned copy of reviewed main. Reinstall the catalog once
   with `infra/vps/stage-vps-admin.sh`. Compare the installed helper, Python assets
   and sudoers with the reviewed revision. No agent SSH or staging from an agent tree.
   Check systemd 247+, distinct Production and isolated Preview service accounts,
   and no conflicting credential, issuer, retirement or legacy M2M variables in the
   unit and its environment files. Inspect names only. Check the WS release queue
   and avoid concurrent maintenance. Stop on any drift.
3. After separate GO the App requests a new `ws-production-auth0-deletion` on
   current main. Review the exact pending run, SHA, requester and operation.
   The numeric **run ID** binds the input to this request. Do not approve yet.
4. Only the OWNER supplies this input in the trusted VPS root terminal used for
   installation, with recording disabled. Run the following in that terminal.
   Enter each value separately after its prompt. All three inputs after the run
   ID are hidden. Use the displayed tenant domain only after confirming Stage
   retirement. Then use the dedicated M2M Client ID and Client Secret. Clear
   the clipboard. Stop on any unexpected prompt or echo.

```bash
(
  set -eu
  read -rp 'Pending VPS Admin run ID: ' run
  /usr/bin/python3 -I -B /usr/local/libexec/arcade-vps-admin/ws-production-auth0.py deposit "$run"
)
```

5. Expect `input_staged_only`. This creates only a per-run root-only
   `/run/arcade-auth0-<runId>.pending` file, lost on reboot. No service reads it.
   Approve only that pending run in `vps-admin`. The catalog rechecks the exact
   first attempt, matching OWNER approval and current main, takes the deployment
   lock, checks service identities, and runs the existing Production preflight
   (DB identity and Redis PING). It records intent at
   `/var/lib/arcade-admin/auth0-<runId>` before consuming the input.
6. Expect `ADMIN_OK ws-production-auth0-deletion production auth0_staged restart=no reload=no`.
   The two-line source `/etc/arcadeplatform/ws-production-auth0.credential`
   (root:root 0600) is installed atomically before
   `/etc/systemd/system/ws-server.service.d/70-auth0-deletion.conf` (root:root 0644).
   The drop-in contains only the [LoadCredential](https://www.freedesktop.org/software/systemd/man/latest/systemd.exec.html#LoadCredential=)
   mapping and two public tenant settings. The existing WS environment and its
   deletion manifest stay intact. The pair is available to the WS service UID
   and root on the next start with this configuration. Any restart, including
   automatic recovery after a crash, can load newly staged values once the unit
   has been reloaded. Missing source can prevent startup.

### Activation and recovery

- For first installation schedule a separately approved `systemd-daemon-reload`
  only after checking for unrelated pending unit changes. Confirm the expected
  drop-in is loaded and no further reload is pending. Release the compatible
  current main through **WS Server Deploy** with separate approval. Do not
  restart manually. Verify the running release, worker, project and SQL read
  permissions per [Facebook runbook](facebook-auth0.md). Check credential file
  presence and metadata only. Configuration success does not prove a token
  exchange or deletion. Keep login off until the separate release checks pass.
- On interruption, rejection or ambiguous output stop. Inspect only file
  metadata, the non-secret drop-in and the journal for this run. Never replay a
  run or clear its receipt. A failed operation may have installed the source
  alone or both files. After confirming the run has ended the OWNER can discard
  its exact leftover pending input under separate authorization. Never use a glob.
- Before first activation, with no affected identities or requests, use a
  separately authorized OWNER recovery to remove only the verified managed
  drop-in, then reload through the approved operation and verify the reference
  is gone before retiring its source. If only the source was written, verify
  there is no reference before retiring it. Preserve all unrelated files.
- Once in use, retain the worker and credential even if login is disabled.
  For rotation or recovery use a fresh request and a valid pair for the same
  M2M client, followed by a separately approved WS release. A running process
  keeps its previous systemd credential copy until restart. A changed client
  ID, missing half or modified drop-in requires separate reviewed recovery.
  No copy of the old secret is retained by the helper. The WS environment
  backup excludes this file. Plan to re-provision it from Auth0 during recovery.

## Adding an operation

A reviewed PR adds the operation to `OPERATIONS` in `infra/vps/vps-admin.mjs`, to the workflow choice list and to
`infra/vps/arcade-admin.sudoers` (the guard test keeps the three identical), with a fundamental test, and its
approval description to `APPROVAL` in `infra/vps/vps-admin-approval.mjs` in catalog order (facts of the helper code;
no backticks, pipes, angle brackets or line breaks). It becomes
available on the VPS only after the helper and sudoers file are reinstalled with `infra/vps/stage-vps-admin.sh`.

## Activation (owner, each step a separate GO)

1. Create the `vps-admin` environment: required reviewer owner, prevent self-review, deployment branches `main`
   only, no admin bypass, no secrets yet. Verify it read-only.
2. Merge the PR.
3. Run `infra/vps/stage-vps-admin.sh` as root from the merged `main`: it creates `arcade-admin`, or refuses an
   existing one that is not a system account, belongs to any other group, has other group members, another home
   or shell, or a home, `.ssh` or `authorized_keys` not owned by it or group/other writable. It installs the helper
   and `/etc/sudoers.d/arcade-admin`, and refuses unless `sudo -l -U arcade-admin` exits 0, has exactly one
   "may run" section and lists only `(root) NOPASSWD:` helper operations (an error or unknown format is a STOP), and verifies the read-only status operation and that `copilot` cannot run the helper.
4. Generate a new ed25519 key, put its public part in `/home/arcade-admin/.ssh/authorized_keys`
   (`arcade-admin:arcade-admin 0600`), and add `VPS_ADMIN_HOST`, `VPS_ADMIN_USER=arcade-admin` and
   `VPS_ADMIN_SSH_KEY` as `vps-admin` environment secrets.
5. First request: `ledger-dispatchers-status`, approved by the owner; check the run summary and the journal.

With prevent self-review, a run dispatched by the owner cannot be approved by the same owner. Agent requests need
the release agent App (`vars.WS_RELEASE_AGENT`, T004 activation step 5), which comes only after the owner token has
left `copilot` (T004-3); until then the agent cannot request an operation that it could also approve.

## GitHub App key isolation

See [security audit and OWNER cutover/recovery](../specs/1159-ci-cd-release-safety/github-app-key-isolation.md).
The new catalog entries do not take effect until a separately authorized trusted OWNER reinstall.
The fixed non-root signer run-as rule is not a root shell or admin-catalog permission for copilot.
Do not use the legacy mixed-snapshot quarantine to retire only the App key: it requires every old
snapshot and can block after earlier moves. The dedicated operation reuses that implementation with
one fixed target. Neither operation is authorized by merge or this documentation.


## #1240: one-time public npm archive cache eviction

The earlier report-only proposal is deferred. There is no minimum reclaim
threshold. This operation reserves all ledger evidence, secrets, backups,
Production state, agent installations/sessions and test directories.

The entire deletion allowlist is `NPM_CACHE_1240` in `vps-admin.mjs`: three
public `@anthropic-ai/claude-code-linux-x64` tarball versions, 2.1.318, 2.1.319
and 2.1.322. Each SHA-512 and size was compared to the public npm registry
version document. The digest gives the exact path below
`/home/copilot/.npm/_cacache/content-v2/sha512/` as first two hex characters,
next two, remaining 124. No directory traversal, cache index, installed package,
metadata response, `.npmrc`, `_npx` tree or new path is eligible. The constants
are public package metadata; live allocated-byte measurements stay outside Git.
See [npm cache design](https://docs.npmjs.com/cli/v11/commands/npm-cache/):
cache misses may be refetched, and cache data is not a persistent store.
Offline reinstall may require downloading the verified package again.

`npm-cache-1240-check` reports candidate file allocations without creating
custody directories. Both modes check all three regular, single-link copilot
files, size/digest, root device, age (48 hours to one year), pinned parent
ownership/no symlinks and visible process cwd/root/exe/fd/mmap references.
Missing targets or an incomplete process scan fail closed. A 120-second
validation deadline is checked during hashing and before deletion; the existing
synchronous process scan/custody calls may overrun that deadline, after which
no deletion starts. The workflow retains its outer timeout.

Cleanup repeats checks, reuses `quarantineSnapshots` to rename into a fresh
root-only run directory under `/var/lib/arcade-admin/npm-cache-1240`, then
rechecks all original inodes, hashes and process use before deleting anything.
Only regular files in that protected directory are unlinked, avoiding unlink
races in copilot-writable cache paths. Streaming hashes use a 1 MiB buffer.
There is no second data copy and no new helper/dependency/scheduler.
The normal admin lock and audit remain mandatory. Custody and deletion markers
are fsynced in `MANIFEST`; any failure requires inspecting this manifest and
remaining files. Never auto-retry or infer an unchanged cache after failure.
Do not restore into copilot-owned paths as root. Deleted tarballs have no local
rollback; any later fetch uses normal non-root package tooling and integrity.

The reported `deleted_allocated_bytes` sums the unlinked files' allocated
blocks; it is not a measurement of root headroom gained. Concurrent writes,
unknown references or incomplete execution can change actual recovery. Compare
`df -B1 /` and `df -i /` before/after, then verify WS Production/Preview, Caddy,
dispatcher timers, and the unchanged current/verified rollback release.

### Publication and separate OWNER GO

The agent does not expand App/signer permissions. OWNER publishes the companion
workflow choice update together with the reviewed catalog change; catalog,
workflow, sudoers and approval descriptions must match before installation.
The agent supplies a reviewed patch, not an alternative dispatch or credential.
A merge does not authorize staging, checking or deletion.

After review/publication, a separate OWNER GO covers trusted installation from
the reviewed merged main through `stage-vps-admin.sh` (including its existing
support files). Verify installed source equality. Then request the check via
the App wrapper and approve that distinct run in `vps-admin`:

`GH_CONFIG_DIR=/home/copilot/.arcade-code-agent/gh /home/copilot/.arcade-code-agent/bin/gh workflow run vps-admin-operation.yml --ref main -f operation=npm-cache-1240-check -f 'confirmation=RUN npm-cache-1240-check' -f 'reason=Issue 1240 verify three fixed public npm cache archives'`

Read the successful check, current service/release baseline and expected
allocation. Only a separate OWNER approval may authorize the cleanup request:

`GH_CONFIG_DIR=/home/copilot/.arcade-code-agent/gh /home/copilot/.arcade-code-agent/bin/gh workflow run vps-admin-operation.yml --ref main -f operation=npm-cache-1240-cleanup -f 'confirmation=RUN npm-cache-1240-cleanup' -f 'reason=Issue 1240 evict three verified public npm cache archives'`

Neither command is executed while preparing the patch. No broad test/build or
prevention rollout is part of this incident. Focused fundamental validation:
`TMPDIR=/dev/shm node --test --test-name-pattern='VPS admin' ws-tests/infra-vps-workflow.guard.test.mjs`.

## Volume work directory preparation

OWNER confirmed a 50 GB EXT4 volume `/dev/sdb`, mounted at
`/mnt/HC_Volume_107462648`, with its existing fstab entry and
`/dev/disk/by-id/scsi-0HC_Volume_107462648` pointing to `/dev/sdb`.
The empty mount directory is `root:root 0755`; the operation preserves it.
The helper rechecks mount/device identity and root-owned non-writable ancestors
before creating the single child through pinned directory descriptors.
It does not migrate checkouts, caches, credentials or other data.

This PR only adds the catalog entry. It does not install or run the helper.
Before approval, OWNER must separately arrange the reviewed helper and sudoers
installation through the approved maintenance procedure and verify installed
bytes against the reviewed source. The workflow uses the installed helper;
merging this entry alone does not update it. A later explicit request uses
`operation=volume-workdir-prepare` and `confirmation=RUN volume-workdir-prepare`,
with its own `vps-admin` OWNER approval. This task authorizes neither step.

A failure is never retried automatically. Inspect any partial directory before
requesting recovery; there is no recursive chown/chmod, repair or deletion path.

## Codex CLI bubblewrap AppArmor repair (preparation only)

The three fixed catalog operations below implement the Ubuntu 24.04 profile path
recommended by [OpenAI](https://learn.chatgpt.com/docs/sandboxing#prerequisites).
They preserve `kernel.apparmor_restrict_unprivileged_userns=1`, existing Codex
configuration and services. No operation installs packages, enables networking,
changes `sandbox_mode`, restarts a service, signals an agent or runs a CLI smoke.

| Operation | Effect and separate approval |
|---|---|
| `codex-bwrap-apparmor-check` | Read-only kernel policy/attachment/hash, source and process inspection. Reports conflicts, unknown or incomplete policy as BLOCKED. Only the standard admin lock/audit writes occur. |
| `codex-bwrap-apparmor-install` | Repeats the check, verifies the trusted staged profile and offline compilation, uses parser ADD from protected custody, verifies loaded policy, then publishes only an absent policy file, never replace. Keeps protected evidence. Requires its own OWNER approval. |
| `codex-bwrap-apparmor-rollback` | Only a complete, unchanged own install with no active dependents may return to the recorded absent baseline. Retains the file in custody and removes only the two owned kernel profiles. Requires its own OWNER approval. |

### Pinned source and installation scope

`infra/vps/bwrap-userns-restrict` is an unmodified profile extracted from Ubuntu
`noble-updates/main`, package `apparmor-profiles`, version
`4.0.1really4.0.1-0ubuntu0.24.04.9`. The package SHA-256 is
`90b02aa006eea7702cd4e851343e469e41365dda42145a3cb035de1d6c773b8c`;
the profile SHA-256 is
`11d39094f044f0cda0febb3ad517b830301da6b2ce929664af09ee9e4dd264f9`.
The download URL and upstream copyright/license accompany the asset in
`infra/vps/bwrap-userns-restrict.LICENSE`. Preparation verified the existing Ubuntu InRelease signature with the distro
archive keyring, its SHA-256 for the local Packages index, the package record and
.deb digest, and the extracted member bytes; the signed snapshot is dated
2026-11-13. No apt update or package installation was used. This is provenance
for the pinned version, not a claim of current repository freshness. It also
compiled the profile with AppArmor
4.0.1 using `-Q -K` without loading it. Trusted OWNER preparation must verify
Ubuntu signed repository metadata and the package/profile digests before staging
from the reviewed merged source; the root helper never trusts a file in an
agent-writable checkout or a caller-provided download/path.

OWNER staging installs only two new inert support files under
`/usr/local/libexec/arcade-vps-admin/`: `codex-bwrap-apparmor.py` and the pinned
profile, both `root:root 0644`. It refuses non-root-owned, writable or symlinked source paths/ancestors (including
the running stager, even when it is outside the selected checkout) before
any account/file change, verifies the profile digest and compares installed support bytes. It does not copy the profile into
`/etc/apparmor.d` or load it. No new package dependency is installed; the host
must already have `/usr/sbin/apparmor_parser` and bubblewrap. Existing staging
and sudoers verification remain mandatory. Use an OWNER-controlled trusted
checkout, never run the root stager against a copilot-owned working tree.

### Conflict and dependency gates

The check requires Ubuntu 24.04, active AppArmor, restriction value 1, an
unconfined caller in PID 1's user/mount/PID namespaces, AppArmor namespace level
zero without stacking, and complete access to:

- the kernel's `policy/profiles` tree, including child profiles, `name`, `attach`,
  `mode` and SHA-256, with an exact match to the flat kernel `profiles` list;
- the `policy/namespaces` directory; any nested policy namespace blocks;
- root-owned, non-writable, non-symlink AppArmor source paths and includes;
- all visible process/thread AppArmor labels, executable names and identities.

Another profile name `bwrap` or `unpriv_bwrap`, or any attachment that can match
`/usr/bin/bwrap`, blocks install. Brace patterns are expanded; glob/class
matching deliberately overapproximates and may produce a safe false positive.
Unknown attachments, unsupported syntax, missing hashes, unreadable processes,
source mentions of dormant vendor bubblewrap policy or local overrides block.
No other vendor's profile is disabled, removed or replaced. This avoids the
attachment collision described in [Codex #38715](https://github.com/openai/codex/issues/38715).

Existing `/etc/apparmor.d/bwrap-userns-restrict`, state directory, local includes,
disable/complain overrides or inspection races block instead of being repaired.
The install's state parent and target must be on the same filesystem. Kernel
introspection unsupported by the host is a STOP, not an invitation to weaken
inspection or turn off AppArmor.

Active `bwrap` processes or threads using either owned profile block mutation.
No process is stopped. OWNER must arrange a quiet launch window: the admin lock
serializes catalog operations but cannot prevent independent sandbox launches
or root policy edits. Pre/post checks reduce this race; they do not eliminate
it. The new profile affects future `/usr/bin/bwrap` users beyond Codex and its
child capability restrictions can affect nested sandbox consumers.

### Installation evidence and rollback limits

The one-shot state directory is
`/var/lib/arcade-admin/codex-bwrap-apparmor` (`root:root 0700`). An append-only,
fsynced `manifest.jsonl` records the absent baseline, source/kernel snapshots,
publication/loading phases, target inode/hash and verified post-install policy
hashes. The target is `root:root 0644`. Atomic no-clobber publication uses a
hardlink to the protected profile copy; both links are retained, so the expected
link count is two. Parser `-a -K -I /etc/apparmor.d` loads the protected custody copy before
publication and verifies both profiles without replacing an existing one. Only
then is the persistent file linked into `/etc/apparmor.d`. A failed ADD leaves no
persistent policy file for a later boot/reload to activate. No automatic retry,
recovery or broad AppArmor reload occurs. Post-mutation verification reads policy,
source and identity; it does not reject success because a new process started.
Process dependency gates remain mandatory immediately before mutation. Every
live thread is inspected even if its group leader is a zombie; only individual
dead threads and confirmed exited tasks are skipped.

A failed load may have changed only part of the kernel policy. FAILED never
means unchanged. Any manifest without a complete successful install blocks the
rollback operation and needs OWNER inspection and a separately reviewed recovery
path. The helper does not guess whether a concurrently present profile is ours.

Rollback rechecks the exact target/protected-copy identity, source baseline,
kernel policy hashes and all process dependencies. Even an unrelated policy or
source update after install blocks rollback. Drift or incomplete inspection
means STOP. It moves only its verified target into `retired-profile` custody,
then removes its two kernel profiles using the retained source. It keeps all
bytes and phase evidence. Failure during rollback leaves explicit incomplete
state and is not retried. A completed rollback restores the original missing
profile and the original sandbox limitation; it does not make Codex work.
The retained state deliberately blocks automatic reinstallation.

### Partial installation: OWNER recovery decision procedure

This is a recovery runbook, not a fourth operation and not permission to run
root commands. A failed parser ADD can leave zero, one or both new profiles in
memory. The normal rollback intentionally accepts **only** the complete
five-event successful-install manifest. Do not edit that manifest, invent an
`installed` event, rerun install, invoke parser REMOVE on the whole source, or
infer ownership from profile names or the absence of the `/etc` file.

The existing synthetic guard covers each failed-ADD outcome: no new profile,
only `bwrap`, and both profiles. In all three cases it verifies the durable
`prepared, loading` prefix, original baseline, pinned custody bytes and link
count one; the persistent target is absent. An attempted normal rollback must
return `manifest_incomplete`, leave the kernel snapshot and manifest byte-for-byte
unchanged, retain custody, and never call parser REMOVE. These are synthetic
proofs of refusal and evidence retention, not a real kernel recovery test.

**Immediate response:** treat ADMIN_FAILED, a timeout or a missing audit end as
potential partial mutation. Preserve the workflow/run SHA, stdout, journal time
range and the complete root-only state directory. Report STOP for further new
sandbox launches using this repair; do not terminate existing work, reload
AppArmor, reboot, change sysctl or delete/move custody. Do not repeat the failed
operation. Installation never creates an automatic recovery timer/hook.

Before any recovery GO, the coordinator prepares the following read-only
incident record through the approved protected administrative path. OWNER
approves that access; OWNER is not asked to write diagnostic/recovery code or
interpret missing evidence. This PR does not authorize a free-form root shell,
SSH session, `cat` command or arbitrary path through the catalog. The current
`check` may itself report the new profile-name conflict; that is expected and is
not a complete recovery evidence export.

| Required evidence | Acceptance condition before a recovery decision |
|---|---|
| Run/source identity | Exact approved install run, commit, installed helper/stager/support hashes, parser version, start/end journal entries and parser outcome. A timeout never proves no load. |
| Protected custody | Root-owned non-writable ancestors, state directory mode 0700, original manifest bytes and SHA-256, every complete event in order, and any truncated tail retained verbatim. No rewritten or synthesized events. |
| Baseline | The `prepared` event proves both owned names were absent, foreign kernel profile hashes/attachments/modes, source digest and profile source SHA-256. Missing or inconsistent baseline means STOP. |
| Source and persistence | Pinned staged asset and custody `profile` bytes match the reviewed SHA-256; capture inode/device/link count/mode/owner of custody, target and any retired file. Read local includes and disable/complain overrides. Missing/extra/changed paths are drift, not cleanup candidates. |
| Current kernel policy | Full tree/flat-list agreement in the root policy namespace, attachment/mode/hash for every profile, children and namespace visibility. Compare foreign policy with the recorded baseline; an unknown attachment/hash or unrelated change blocks mutation. |
| Ownership of remaining new policy | Compare current policy with a durable verified `loaded`/`installed` snapshot if one exists, plus audit chronology and exact source. A kernel profile hash is **not** the source-file SHA-256. When failure happened at `loading`, this helper has no verified per-profile post-load hashes: names plus source hash alone cannot establish custody of the live policy. |
| Dependencies and policy settings | Complete process and live-thread labels/executables, including live threads of zombie leaders; no dependent task or bwrap launcher. Confirm restriction still 1 and unchanged security settings. No stop/kill is allowed to satisfy this condition. |

The incident record must classify the last durable phase before choosing a path:

| Last evidence | Safe next step |
|---|---|
| No manifest, truncated/unreadable baseline, unknown policy or drift | Preserve everything; no standard rollback or removal. Obtain complete read-only evidence or leave recovery blocked. |
| `prepared` without `loading` | Still inspect the kernel; absence of the marker alone does not prove no external change. If baseline is unchanged, report that observation and retain one-shot state. It does not authorize deleting state or reinstalling. |
| `loading` after failed ADD | Target should be absent; zero/one/both profiles may exist. Keep them untouched. Establish exact provenance before considering any mutation. Never REMOVE both names merely because the source contains them. |
| `loaded` or `publishing`, without complete `installed` | Verified post-load hashes may exist. Compare them with the live kernel and inspect whether the target link exists. Normal rollback still refuses; no manual manifest completion or promotion to success. |
| Complete `installed` | Use the existing rollback only if all its current hash/identity/source/dependency gates pass; its separate approval remains required. |
| `retiring`/`removing` without `rolled_back` | Preserve all links and phase evidence. Inspect what remains before any subsequent request; never retry the normal rollback. |

If complete evidence proves a specific recovery is safe, the coordinator prepares
an **incident-specific closed catalog change** through the existing VPS Admin
mechanism: fixed names, fixed expected kernel hashes and source/manifest/file
identities, no path/hash/command input, complete foreign-policy/dependency gates,
no overwrites and retained custody. The proposed diff, read-only preflight,
fundamental fixture results and explicit before/after outcome are supplied for
review before OWNER approves anything. Its publication/staging and its later
execution each need separate OWNER GO. If custody of even one remaining profile
cannot be proven, no removal operation is prepared from assumptions.

This per-incident preparation is deliberately separate from this PR: there is
currently no real failed install or live recovery snapshot to pin. A reusable
arbitrary root recovery interface would weaken the closed catalog. Before
approving the initial install, OWNER must accept this STOP-and-preserve route,
including that a failure may remain blocked while the coordinator prepares the
necessary read-only inspection and narrowly pinned recovery stage. No automatic
or immediate rollback of an incomplete install is promised.

### Trusted catalog staging: compatibility and executor procedure

The root-owned-source requirement is a deliberate breaking change to staging:
`stage-vps-admin.sh` now rejects a checkout under `/home/copilot` or the agent's
Volume workspace, even if its contents match Git. It also rejects a copilot-owned
copy of the running stager when `ARCADEPLATFORM_REPO_ROOT` points elsewhere.
Do not weaken this check, chown an existing agent tree or execute an agent copy
as root to reach the check.

After merge and a **separate staging GO**, the trusted maintenance executor uses
this prepared sequence. The coordinator supplies exact commit/path/checksum
values after merge; OWNER approves the ready request rather than manually editing
code or running tests:

1. Pin the reviewed **merged main commit**, confirm its source tree contains the
   companion workflow choices and the formal review decision, and obtain a fresh
   minimal source checkout from the fixed GitHub repository at that commit into
   a new private path such as `/root/arcade-admin-source/<merged-sha>`. Obtain it
   independently of the copilot working tree. The root source-acquisition step
   is part of the separately authorized maintenance preparation, not an agent
   action or an invented catalog command. No package install or build is needed.
2. Verify root:root ownership and no group/other writes for **every** ancestor,
   the checkout, `infra`, `infra/vps`, its preview service directory, the running
   stager and each source inode listed in the stager's `PY_TRUST` preflight.
   Reject symlinks and existing conflicting paths. Use a root-owned, clean
   checkout with the expected commit; do not copy mutable Git/config/hooks from
   HOME, preserve agent ownership into it or relax permissions on agent data.
3. Verify every staged source blob/digest against that exact approved commit and
   the pinned Ubuntu profile digest. The coordinator's checksum list is a
   comparison aid, not an independent trust anchor. The profile provenance can
   be verified through Ubuntu's signed InRelease → Packages → package SHA-256 →
   extracted member chain; the preparation evidence retains that chain on Volume.
4. Invoke the stager **from the same verified root-controlled snapshot**, with
   `ARCADEPLATFORM_REPO_ROOT` set to that exact checkout. It stages the helper,
   sudoers and fixed support files as already documented, verifies sudoers and
   runs only the existing read-only dispatcher status check. This GO does not
   authorize an AppArmor check/install/rollback, package upgrade or service action.
5. Compare installed bytes, owner/mode and the restricted `arcade-admin` sudoers
   listing with the approved source; retain the staging receipt. The two new
   support files are inert data under `/usr/local/libexec/arcade-vps-admin`, never
   `/etc/apparmor.d`. If staging fails after any change, inspect its partial state;
   do not retry automatically or treat failure as proof of unchanged state.
6. Only then request the three catalog operations individually, with their own
   OWNER approval and the required quiet launch window for mutations. Read-only
   check is not an installation receipt; successful installation is not smoke.

No new self-update/root-source-fetch endpoint is added to the catalog. The
existing trusted OWNER maintenance/staging boundary stays in place. This PR and
its local tests execute none of the above privileged steps.

### Publication and OWNER GO order

1. Review this PR and its independent Claude Code review; OWNER decides merge.
   Merge alone performs no VPS catalog installation or AppArmor activation.
2. Separate OWNER GO: trusted installation of the merged catalog/support files
   and sudoers via `infra/vps/stage-vps-admin.sh`. Verify installed bytes and the
   existing restricted `arcade-admin` contract. No AppArmor operation is run by
   staging, and no workflow is dispatched as part of this PR.
3. Separate `VPS Admin Operation` dispatch from `main` for
   `codex-bwrap-apparmor-check`, confirmation
   `RUN codex-bwrap-apparmor-check`, with its own `vps-admin` approval. Inspect
   the successful evidence; BLOCKED/FAILED stops this sequence.
4. Separate OWNER GO and `vps-admin` approval for
   `codex-bwrap-apparmor-install`, confirmation
   `RUN codex-bwrap-apparmor-install`, in the quiet window. Installation repeats
   every check; a previous successful check does not authorize a stale mutation.
5. Only a further explicit GO permits the previously blocked non-root Codex CLI
   smoke, using its retained Volume checkout/runtime and the sandbox. Neither
   successful profile installation nor synthetic tests prove that smoke passes.
6. If needed, rollback is an alternative later request, not a mandatory step:
   `codex-bwrap-apparmor-rollback`, confirmation
   `RUN codex-bwrap-apparmor-rollback`, with separate OWNER approval and all gates.

Fundamental verification (synthetic files and mocked parser only, no root):
`node --test --test-name-pattern='VPS admin' ws-tests/infra-vps-workflow.guard.test.mjs`.
The guard suite verifies catalog/workflow/sudoers parity and exercises policy
conflicts, incomplete inspection, pinned data, no-clobber publication, drift,
process dependencies, partial load and rollback. Preserve the incident's Volume
smoke artifacts and preparation package; this change authorizes no cleanup.

If the App cannot publish workflow changes, do not expand its permissions or use
OWNER credentials. Keep the PR Draft and blocked. OWNER must publish the three
choices below immediately after `volume-workdir-prepare` in the existing workflow
before merge; catalog-parity checks must stay failing until that companion change
is present. A Draft containing only the publishable files is not a complete or
merge-ready catalog update.

```yaml
          - codex-bwrap-apparmor-check
          - codex-bwrap-apparmor-install
          - codex-bwrap-apparmor-rollback
```

## GitHub App signer code updates (#1254 / #1255)

This operation extends the existing OWNER-approved `VPS Admin Operation` path, using the
`ws-restart-gate-install` exact-main/Git-blob/atomic-install pattern. It has no path, URL, command, permission or key
input: only the normal numeric run ID. The dispatch request summary links the exact run SHA's signer code and
installer; the existing requester checks, required `vps-admin` approval, catalog flock and journal remain in place.
Only `arcade-admin` gains the single fixed catalog command; `copilot` gains no sudo rule or root capability.

The updater never executes the downloaded or installed Python file. It invokes distribution Python only for
`ast.parse` of the temporary public source file (`-I -B`, no import of the signer, no bytecode output). Final verification
reads only executable bytes and metadata. It neither accesses `/var/lib/arcade-github-app/app.pem` nor invokes
`--info`, OpenSSL, runuser or any token issuance. Private-key custody, signer account, fixed run-as policy, installed
client wrappers and GitHub installation settings are unchanged. Only the approved signer code changes; its reviewed
permission allowlist affects subsequent token requests when the existing client later invokes the signer.

The target must already be a regular root:root 0755 single-link executable under real root-owned, non-group/other
writable ancestors. Missing files, symlinks, hardlinks, unsafe modes, drift, non-main/finished/wrong workflow runs,
main advancement, invalid/mismatched source or syntax errors fail closed before replacement. A temporary path is
created exclusively in the same protected directory: an existing path blocks and is never deleted. Before atomic
rename, main and the old destination inode/content/mode are checked again. The new file and directory are fsynced;
read-back hash/owner/mode must match. No automatic repair, cancellation or retry is attempted.

Failure after replacement can leave new code installed. The journal and result report `replaced=yes|no|different|unknown`
with available commit and SHA-256 evidence. `ADMIN_FAILED` is not proof of no change. Inspect actual bytes/custody and
journal before another OWNER decision. Recovery is reviewed roll-forward/previous-code-on-main followed by a new
approved operation; never rerun create-only `github-app-token-prepare` or alter/delete/reimport the private key.

### Separate activation steps (not performed by this implementation)

1. OWNER review and merge the catalog PR, including the workflow choice, approval description and sudoers entry.
   The workflow source/permission change in PR #1255 is separate: merge it before requesting an update intended to
   enable `workflows: write`. This catalog change does not alter the signer's permission allowlist itself.
2. Separate trusted-maintenance GO: stage the reviewed **merged main** catalog/sudoers/support using the existing
   `stage-vps-admin.sh` trusted root-owned source procedure above. Its preflight also validates ownership of the
   workflow/approval source and requires the new operation in helper, approval, sudoers and workflow together.
   Staging still does **not** update/execute the signer, mint tokens or change the private key. Agent-owned checkouts
   cannot be staged as root; no agent root/sudo/SSH bypass is authorized by this PR.
3. Separate OWNER approval: dispatch `VPS Admin Operation` from main with `operation=github-app-token-update`,
   confirmation `RUN github-app-token-update` and a specific reason. Approve the reviewed run SHA in `vps-admin`.
   Main must remain at that SHA until replacement; an advance blocks. The installed catalog must already include
   the operation; never dispatch an unavailable operation or broaden sudo to compensate.
4. Verify its journal/receipt and installed public-code hash. A separately authorized normal client metadata probe
   may subsequently mint a token through the existing fixed non-root mechanism; it is **not part of this updater**.
   Only after the installed #1255 permission change is proven may the unchanged WWW branch be pushed for its Draft PR.

No merge, staging, privileged operation, signer/key installation, workflow dispatch or Production operation is
performed while implementing/testing/reviewing this catalog PR. Tests use unprivileged synthetic files and mocked
GitHub metadata; real syntax validation parses only synthetic public code. Existing operations keep their behavior.

Bootstrap constraint: the complete catalog PR itself touches `.github/workflows/vps-admin-operation.yml`; the
currently downscoped bot token can reject its push. That rejection is STOP, not permission to omit the workflow,
use OWNER credentials, execute a local root patch or expand token scope ad hoc. Retain the reviewed complete patch
for the OWNER-approved bootstrap/publication route; creating this operation does not itself install it.


## Dedicated WWW evidence reader (#1254)

The two closed operations use `infra/vps/www-ws-read.py` and the existing catalog lock, run ID,
main-SHA, audit and `vps-admin` OWNER approval gates. They never use the Preview deploy identity,
`arcade-admin` or `arcade-release` as a WWW reader. This PR's fixed `infra/vps/www-ws-read-owner.pub`
is empty: merging/staging alone enables no SSH access. There is no private-key generation/import code.

`www-ws-read-prepare` creates the locked system account/group `arcade-www-read`, no supplementary
or deployment groups and no sudo privileges. Its `/bin/sh` is required for sshd to start the forced
command, not authorization for a shell session: root owns the home, both supported authorized-keys
slots and `/usr/local/sbin/arcade-www-read`; the slots initially contain no keys. The executable
accepts only byte-exact `SSH_ORIGINAL_COMMAND == VPS_READ` from `scripts/www-production-release.mjs`,
no arguments and the dedicated non-root uid/group. It interprets that one request without a shell:
resolves the fixed current release, reads only bounded release metadata/deployed timestamp and runs
fixed `systemctl show ws-server.service` for `ActiveState` and `ExecMainStartTimestamp`. Output
whitelists only releaseSha/environment/deployRef, release path, timestamp and those two properties.
It does not read environments, logs, application files, credentials or arbitrary paths.

Enrollment always generates `restrict,no-agent-forwarding,no-port-forwarding,no-X11-forwarding,no-pty,no-user-rc`
plus the fixed forced command. No other key options are accepted as input. Preparation checks root-owned
SSH config and recursively included files, and effective `sshd -T` policy without changing/reloading it.
Configuration parsing and `sshd -T` describe the default on-disk configuration, not proof of the running daemon configuration. Before activation OWNER must separately verify that the running daemon uses this default configuration without `-f`/`-o` overrides and that it matches reviewed disk state; this PR neither reloads SSH nor claims live acceptance. Any `Match` is deliberately unsupported (even for another account), ambiguous Include, alternate key file,
AuthorizedKeysCommand, certificate trust/principals, existing ForceCommand, unsafe AcceptEnv, password/
interactive/hostbased/GSSAPI/Kerberos authentication, enabled tunnels, disabled StrictModes/pubkey/PAM or unknown policy blocks.
Only default `.ssh/authorized_keys .ssh/authorized_keys2` is accepted; the second slot must remain empty.
OWNER must resolve any incompatibility through a separate reviewed, approved change; never relax this
preflight or edit SSH config as an activation shortcut.

Existing WS permissions must already allow the new unprivileged user to read the two metadata files
and service properties while denying write to WS root/releases/current, the release parent and metadata.
Preparation checks this after creating the still-disabled identity. It never grants ACLs, joins a release
group or changes WS ownership/modes. Missing read access causes a partial preparation STOP requiring
protected-state inspection; it is not a reason to expand Production permissions automatically.

### Later activation, each step requires separate GO OWNER

1. After merge, verify exact current main, reviewed code and trusted **OWNER-controlled root:root**
   checkout. Through the approved catalog staging procedure, stage the helper, sudoers and inert
   support assets together (`stage-vps-admin.sh`). Never run root staging from the agent checkout.
   Staging does not create the WWW account, install the wrapper or activate a key. On a new OVH host,
   reviewed bootstrap stages the same assets; provider addresses/host keys are not in this implementation.
2. Request `VPS Admin Operation` on main, operation `www-ws-read-prepare`, confirmation
   `RUN www-ws-read-prepare`, with a bounded reason. OWNER inspects source/installed catalog and approves
   `vps-admin`. Require `ADMIN_OK` and a complete protected manifest at
   `/var/lib/arcade-admin/www-ws-read/manifest.json`; verify empty root-owned authorization, isolated account,
   no sudo, wrapper hash and effective SSH policy. No SSH/service restart or reload is needed.
3. In a separately authorized enrollment, OWNER obtains a dedicated Ed25519 key pair **off VPS**.
   Private half stays outside repository, VPS and logs. Review only the public half/fingerprint in a small
   PR replacing the fixed `infra/vps/www-ws-read-owner.pub` (one `ssh-ed25519 BASE64 [comment]` line, no
   options). Merge is OWNER-only. Never supply a key, filename or command through workflow inputs.
4. After separate GO, stage trusted current-main assets again, verify the public fingerprint and installed
   wrapper code, then request/approve `www-ws-read-key-sync`, confirmation `RUN www-ws-read-key-sync`.
   The module validates run/current-main SHA and Git blob integrity of staged code and public-key asset;
   it verifies known preimage, atomically renames/fsyncs authorization and verifies resulting bytes/state.
   Root:root file/parent ownership, modes and single-link rules reuse `SecureFiles`.
5. Separately configure the WWW Environment secrets per [WWW SOP](www-production-release.md), with an
   independently verified SSH host-key pin, subject only to its [one-time Hetzner provenance exception](www-production-release.md#one-time-hetzner-host-key-provenance-exception-1254)
   after explicit OWNER approval. That exception permits one-time establishment of the specified Hetzner pin; its residual provenance
   risk persists in later uses until independent verification or normal replacement. Its approval/use
   record in issue #1254 is mandatory. Strict checking, exact pinning and all other gates remain mandatory; it
   does not apply to OVH or another host. Verify exact-command success and denied shell/PTY/forwarding
   through an explicitly authorized read-only acceptance. This is not authorization for a release.

Successful repeats verify state and no-op. A protected transition phase is written before any creation
or key replacement; interrupted/failed transitions block preparation/enrollment requests, with only the narrow revocation exception below. `ADMIN_FAILED` does not mean
unchanged state: OWNER must inspect protected manifest/account/authorization through approved maintenance.
There is no automatic retry, repair, account deletion or rollback. Revocation/rotation is a separate reviewed
public-asset PR and approved key-sync; an empty asset disables only this owned slot. An interrupted key transition may be revoked after inspection and a **fresh OWNER approval**, using only its known old/pending slot hashes. Empty-asset revocation verifies approved current-main code/dependency/asset, protected manifest, root-owned slot and known preimage; it bypasses WS/SSH/account/wrapper-health checks and verifies the resulting empty slot. It never resumes failed enrollment or repairs other state. Unknown authorization, incomplete preparation or missing protected state still blocks. Revoking this slot does not attest that unrelated SSH configuration is safe. Do not restore deployment/OWNER keys as a fallback.

Updating installed wrapper code is intentionally outside these two actions: a staged-code mismatch with
an existing wrapper blocks preparation/enrollment, but never blocks approved revocation of the known slot. Any future code upgrade needs a separately reviewed approved procedure.
No existing SSH identities, WS workflows/runtime, financial behavior or manual WWW release path changes.
The only new installed authority after enrollment is this fixed evidence read. In the original implementation PR, provisioning and first SSH acceptance remained pending;
that implementation alone did not remove the activation blocker. Consult the WWW SOP and current OWNER
evidence/approval record for activation status.

## Stage account deletion window (#1385)

Use the existing `vps-admin-operation.yml` from `main`. The catalog from #1387 must already be installed through the OWNER-only root-owned installer above. The coordinator checks Stage admission is OFF and prepares the receipt and reason before dispatch. For restore, also confirm that all previously accepted requests are terminal. If the catalog or admission state is uncertain, stop before dispatch.

Dispatch `stage-deletion-window-activate` or `stage-deletion-window-restore` once via the GitHub App, with `confirmation=RUN <operation>` and the exact test window in the reason. Send the run link for the OWNER's `vps-admin` approval. Verify the same run's `ADMIN_OK` and configuration result. If the result is uncertain, stop and hand the run to the OWNER for protected-state inspection under #1117 before any new request. Both operations change only the protected Preview configuration and window record. Follow #1117 for separately authorized WS Preview deploy, database admission and the test itself.

## WS Preview play-support projection env (#1285)

`ws-preview-play-support-projection-env` writes only `/etc/arcadeplatform/ws-preview-play-support.dsn` (`root:arcade-preview` `0640`, leaving `/opt/arcade-ws-preview/.env.preview` byte-for-byte untouched) from the `vps-admin` environment secret `PLAY_SUPPORT_WS_PREVIEW_DB_URL` (passed only on the helper's stdin for this operation), verifies the exact `arcade_ws_runtime.krydukthwdvccggbyjfw` pooler DSN and read-only restricted PostgreSQL privileges via `/usr/bin/psql`, runs `/usr/local/sbin/arcade-ws-preview-env-preflight` before and after writing, and restarts only `ws-server-preview.service` with local `/healthz` verification. If the restart or health check fails, it restores the previous file bytes (or removes the file if none existed), restarts once more and reports `preview_unhealthy_dsn_restored_health_ok`, `…_health_failed` or `…_restore_failed`. If WS Preview stays unhealthy after the restore, the existing `WS Preview Deploy` of the current main SHA is the recovery path (WS Preview accepts hard restarts); a `…_restore_failed` result needs OWNER inspection of `/etc/arcadeplatform/ws-preview-play-support.dsn` before any retry.

Before this operation can be dispatched or approved, the new catalog entry and sudoers line require the documented trusted OWNER reinstall from merged `main` via `infra/vps/stage-vps-admin.sh`, and `PLAY_SUPPORT_WS_PREVIEW_DB_URL` must be configured in the `vps-admin` GitHub Environment secrets.


## OWNER-only Google Cloud CLI (#1466)

After OWNER merges the catalog change, stage the trusted root-owned checkout with
`infra/vps/stage-vps-admin.sh`. Request `google-cloud-cli-install` from current main with
`RUN google-cloud-cli-install` and wait for OWNER approval of the fresh `vps-admin` run.
If installation does not complete, inspect the package state before requesting anything further.

Installation does not authorize login. Before authentication, the OWNER must record successful
verification of the root SSH route and the effective privilege paths from `copilot` and
`arcade-admin`, including service hooks, executable paths and protected configuration. Verify
that `copilot` cannot traverse the root-only configuration path or read a harmless fixture.
Google CLI credentials are for the OWNER alone under `/root/.config/gcloud/`, with a private
Termux session and no agent-held key or forwarded agent. Use only the approved Stage window
and the exact project, subscription and immutable deployment checks in the
[OWNER procedure](https://github.com/krzysztofcal/arcadePlatform/issues/1466#issuecomment-7552501119).
Keep Cloud Shell for VC8 until installation, isolation and the OWNER status comparison pass.

## WS Preview agent-lane SSH key

1. OWNER generates a dedicated Ed25519 key pair off-VPS (e.g. on Termux) and stores only the private key in the `ws-preview-agent` GitHub Environment secret `WS_PREVIEW_SSH_KEY` (never in the repository, VPS or logs).
2. Commit only the single `ssh-ed25519 ...` public key line to `infra/vps/ws-preview-agent.pub` via a reviewed PR; until populated, `ws-preview-agent-key-install` fails closed.
3. After merge, stage the reviewed `main` catalog, sudoers and `ws-preview-agent.pub` asset on the VPS via the trusted root-owned `infra/vps/stage-vps-admin.sh` procedure.
4. Dispatch `VPS Admin Operation` from `main` with `operation=ws-preview-agent-key-install`, `confirmation=RUN ws-preview-agent-key-install` and a bounded reason, then approve `vps-admin`. Neither install nor revoke stops, starts or restarts any service.
5. To revoke the agent key independently without affecting `ws-preview`, dispatch and approve `ws-preview-agent-key-revoke` (`RUN ws-preview-agent-key-revoke`). `ws-preview-isolation-rollback` also removes the agent key line together with the OWNER key line when rolling back Preview isolation.
