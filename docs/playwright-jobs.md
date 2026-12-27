# Shared VPS Playwright jobs

## Why the queue covers standalone Node scripts

On 26 December 2026 at 21:10:33 UTC a screenshot batch launched three separate
Playwright Chromium jobs with software rendering. The agent session and the user
systemd journal agree on the start time and fan-out. Each scope allowed 1,800 MiB
and 65% CPU. Together they could request 5,400 MiB and 195% CPU under a shared
2,700 MiB and 150% CPU ceiling. Other work included Node tests. The earlier
single-browser reconnect probe had already finished.

The 110-second launcher timeout did not bound the lifetime of those scopes.
All three ended at 21:34:13. Host sysstat sampled one-minute load rising from
3.89 at 21:10 to 34.96 at 21:20, swap usage rising from 782,392 to 2,122,664 KiB,
and 74.45% system CPU in the interval ending at 21:30. This supports resource
contention from the concurrent launches. The evidence cannot assign individual
memory peaks, prove an OOM kill during that period or establish why each browser
remained alive. The existing WS Production unit remained active.

## Run a job

Use the [workspace preflight](agent-work-directories.md) before heavy work.
For one small spec on the shared Linux host, run the following from the checkout.

```bash
PLAYWRIGHT_BROWSER=chromium npm run test:e2e -- tests/e2e-ui.spec.ts
```

The npm entry point and the optional Playwright step of `npm test` queue
preparation and execution together. The default `playwright.config.ts` also
routes direct `npx playwright test` calls through the guard. Use the local
one-worker default. A browser job may still use several contexts or processes.
Do not fan out independent jobs under one wrapper.

Wrap **each** standalone Node invocation, including a renderer using
`require('playwright')`, with the same tooling. For example, from a current
checkout with the script path in `PROBE` and input file in `SCENE`, run

```bash
python3 -I scripts/playwright-job.py node "$PROBE" < "$SCENE"
```

For one focused software-rendered 3D snapshot, set
`ARCADE_PLAYWRIGHT_PROFILE=3d` on that invocation. A single observed 3D
probe peaked near 1.2 GiB. This profile permits up to 1,500 MiB for at most
180 seconds in the same queue with the same CPU, task and zero-swap caps.
Keep ordinary browser tests on the default profile.

Use the same wrapper for piped source, custom CLI configs, Python or other
launchers. Keep the process in the foreground and await
[`browser.close()`](https://playwright.dev/docs/api/class-browser#browser-close)
in a finally block. Keep agent sessions, unrelated tests and Production processes
outside the wrapper. Set `ARCADE_PLAYWRIGHT_TIMEOUT` to an integer from 1 to 900 (180 for 3D)
to shorten the run budget. Queue wait is separate. Cancel your invocation with
Ctrl+C. Never remove the lock, stop a unit by name, or issue browser-wide kills.

Use the existing GitHub-hosted [Tests Chromium job](../.github/workflows/tests.yml)
and [Playwright Matrix](../.github/workflows/playwright-matrix.yml) for full
coverage, long runs and multiple browsers. The [hosted runner environment](https://docs.github.com/en/actions/reference/workflows-and-actions/variables)
keeps the previous [Playwright worker policy](https://playwright.dev/docs/test-parallel)
and all existing test selection. A local `CI=1` alone does not bypass the guard.

## How isolation works

The common agent UID owns a stable [flock](https://docs.python.org/3/library/fcntl.html#fcntl.flock)
in its private `/run/user/<uid>` directory across all checkouts. Waiters
automatically compete for the free slot. There is no global agent lock.
A single named [transient user service](https://man7.org/linux/man-pages/man1/systemd-run.1.html)
is a second interlock while the preceding job drains, even if the launcher dies.
The launcher checks that the [cgroup has drained](https://docs.kernel.org/admin-guide/cgroup-v2.html#un-populated-notification)
before reuse. An unavailable manager or occupied unit fails closed. It passes job
data over a private socket, with [stdin transferred separately](https://docs.python.org/3/library/socket.html#socket.send_fds).
The service supervisor watches the child via [pidfd](https://docs.python.org/3/library/os.html#os.pidfd_open)
and the launcher via socket EOF. [Control-group cleanup](https://man7.org/linux/man-pages/man5/systemd.kill.5.html)
forcibly removes leftovers on exit, interruption or timeout, including detached
browser children. No PID lists, command matching or stale lock deletion are needed.

The transient job alone has [resource limits](https://man7.org/linux/man-pages/man5/systemd.resource-control.5.html)
of 65% CPU, nice 15, 1 GiB maximum, zero swap, 192 tasks and 15 minutes by default.
It uses [OOMPolicy=kill](https://man7.org/linux/man-pages/man5/systemd.service.5.html)
to stop an over-budget job together. A trial 768 MiB soft limit triggered over
48,000 high events in one minute with a single renderer and zero swap. The job
uses the hard cap alone to avoid that reclaim loop.
Existing parent and Production limits stay unchanged. These values
leave headroom for other agents and bound an individual failure. They cannot
guarantee available memory if other jobs exhaust the parent. Use hosted CI if a
suite exceeds the budget. The VPS uses systemd 255, Python 3.12 and Node 22.23.
Use the explicit Python wrapper if [Node execve](https://nodejs.org/api/process.html#processexecvefile-args-env)
is unavailable. Other platforms without systemd keep the local worker default
but have no Linux containment guarantee.

## Agent shell integration and boundary

The tracked entry points work in updated checkouts. An arbitrary external
script cannot be intercepted by a repo config alone. For an agent's browser
tool subprocesses, a reviewed copy of `scripts/playwright-preload.cjs` and
its sibling guard and launcher can be used from a trusted checkout. For a
single invocation on Node 22.15+ use

```bash
NODE_OPTIONS="--require=$PWD/scripts/playwright-preload.cjs ${NODE_OPTIONS:-}" node "$PROBE"
```

[Node module hooks](https://nodejs.org/api/module.html#moduleregisterhooksoptions)
detect direct Playwright imports in the entry file and queue the script
before execution. Indirect imports reaching the standard Playwright Core
entry without a slot fail with guidance to use the wrapper. Detection is
best effort for custom loaders, bundled code and indirect imports. Always
use the explicit launcher in those cases. A tool dropping `NODE_OPTIONS`
or launching another runtime needs its own wrapper. This is cooperative
tooling for the shared agent account, not a host security boundary.

Keep the preload scoped to agent tool environments. Do not set global Node
options or modify existing sessions, agent installations or Production.
A persistent launcher rollout requires independent verification and separate
owner approval. Pin the reviewed version outside mutable branches, verify one
fresh session per launcher, and remove only that launcher's preload to roll back.

## Verify

Run `python3 -I -B tests/playwright-job.test.py` on an idle browser slot with
repo dependencies installed. The test uses disposable child processes, two
working directories and an unrelated sentinel. It covers waiting cancellation,
parent loss, exit codes, ignored TERM, interrupts, hard kill, expiry and preload
routing. Then run one focused spec and check that
`systemctl --user show -p LoadState --value arcade-playwright.service` returns
`not-found` when the queue drains. If it stays occupied, inspect the user
journal and report the failure. Do not start a parallel fallback.
