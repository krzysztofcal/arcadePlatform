#!/usr/bin/env python3
"""Serialize one local browser job across worktrees and contain its entire tree."""
import fcntl
import json
import os
from pathlib import Path
import select
import signal
import socket
import subprocess
import sys
import time

UNIT = "arcade-playwright.service"
PROFILES = {"default": (1024, 900), "3d": (1500, 180)}
UID = os.getuid()
GROUP = f"/user.slice/user-{UID}.slice/user@{UID}.service/app.slice/{UNIT}"


def in_job():
    return Path("/proc/self/cgroup").read_text().strip() == "0::" + GROUP


def populated():
    # A timeout may unload the unit while its last processes are still exiting.
    # Do not let a successor reuse a live cgroup during that interval.
    try:
        events = Path("/sys/fs/cgroup" + GROUP, "cgroup.events").read_text()
    except FileNotFoundError:
        return False
    return "populated 0" not in events.splitlines()


def supervise():
    # systemd passes the private socket as stdin. Its peer belongs only to the
    # waiting launcher. EOF also works when the launcher is killed with SIGKILL.
    with socket.socket(fileno=0) as control:
        size, fds, _, _ = socket.recv_fds(control, 4, 1, socket.MSG_WAITALL)
        if len(fds) != 1 or len(size) != 4:
            return 1
        length = int.from_bytes(size, "big")
        body = control.recv(length, socket.MSG_WAITALL)
        if len(body) != length or select.select([control], [], [], 0)[0]:
            return 1
        argv, env = json.loads(body)
        # Exiting the service main process also stops detached descendants.
        job = subprocess.Popen(argv, env=env, stdin=fds[0])
        os.close(fds[0])
        child = os.pidfd_open(job.pid)
        ready = select.select([control, child], [], [])[0]
        if child not in ready:
            return 1
        status = job.wait()
        return status if status >= 0 else 128 - status


def run(argv):
    if not argv:
        sys.exit("Usage: python3 scripts/playwright-job.py COMMAND [ARG...]")
    if in_job():
        os.execvp(argv[0], argv)
    profile = os.environ.get("ARCADE_PLAYWRIGHT_PROFILE", "default")
    if profile not in PROFILES:
        sys.exit("ARCADE_PLAYWRIGHT_PROFILE must be default or 3d")
    memory, limit = PROFILES[profile]
    seconds = int(os.environ.get("ARCADE_PLAYWRIGHT_TIMEOUT", limit))
    if not 1 <= seconds <= limit:
        sys.exit(f"ARCADE_PLAYWRIGHT_TIMEOUT must be 1..{limit} seconds")
    runtime = Path(f"/run/user/{UID}")
    if UID == 0 or runtime.stat().st_uid != UID or runtime.stat().st_mode & 0o077:
        sys.exit("A private systemd user runtime directory is required")
    # Keep one stable inode. Never unlink the file or send signals by PID/name.
    lock = os.open(runtime / "arcade-playwright.lock", os.O_CREAT | os.O_RDWR | os.O_NOFOLLOW, 0o600)
    parent = os.pidfd_open(os.getppid())
    print("Playwright: waiting for the local browser slot", file=sys.stderr)
    while True:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
            break
        except BlockingIOError:
            if select.select([parent], [], [], 0.2)[0]:
                return 1

    # An interrupted launcher can release flock before its service drains.
    # A fixed, collected unit is a second atomic exclusion boundary.
    for _ in range(60):
        state = subprocess.check_output(
            ["/usr/bin/systemctl", "--user", "show", UNIT, "-p", "LoadState", "--value"], text=True)
        if state.strip() == "not-found" and not populated():
            break
        time.sleep(0.2)
    else:
        sys.exit("Previous Playwright unit has not drained; refusing to run")

    if select.select([parent], [], [], 0)[0]:
        return 1
    # The test handles normal browser.close() before returning. Only leftovers
    # or an aborted/timed out job need forced termination. This unit is transient.
    cmd = [
        "/usr/bin/systemd-run", "--user", "--pipe", "--wait", "--collect", "--quiet",
        "--same-dir", "--service-type=exec", "--expand-environment=no", "--slice=app.slice", "--unit=" + UNIT,
        "-p", "KillMode=control-group", "-p", "KillSignal=SIGKILL", "-p", "TimeoutStopSec=3s", "-p", f"RuntimeMaxSec={seconds}s",
        "-p", "OOMPolicy=kill", "-p", f"MemoryMax={memory}M", "-p", "MemorySwapMax=0",
        "-p", "CPUQuota=65%", "-p", "Nice=15", "-p", "TasksMax=192",
        "--", "/usr/bin/python3", "-I", "-B", str(Path(__file__).resolve()), "--supervise",
    ]
    # No command arguments or environment secrets in unit metadata or files.
    # Preserve stdin, including piped snapshot instructions, on a separate FD.
    body = json.dumps([argv, dict(os.environ)]).encode()
    local, remote = socket.socketpair()
    with local, remote:
        client = subprocess.Popen(cmd, stdin=remote)
        remote.close()
        socket.send_fds(local, [len(body).to_bytes(4, "big")], [0])
        local.sendall(body)
        done = os.pidfd_open(client.pid)
        if done not in select.select([done, parent], [], [])[0]:
            return 1
        return client.wait()


if __name__ == "__main__":
    if sys.argv[1:] == ["--supervise"]:
        if not in_job():
            sys.exit("Unexpected Playwright cgroup")
        sys.exit(supervise())
    signal.signal(signal.SIGINT, signal.SIG_DFL)
    sys.exit(run(sys.argv[1:]))
