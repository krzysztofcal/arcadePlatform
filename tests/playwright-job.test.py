"""Run explicitly on the Linux agent host. No browser, DB or network required."""
import os
import pathlib
import select
import signal
import subprocess
import sys
import tempfile
import time
import unittest

ROOT = pathlib.Path(__file__).resolve().parents[1]
RUN = [sys.executable, "-I", "-B", str(ROOT / "scripts/playwright-job.py")]
# A browser process can create its own session and ignore TERM.
CHILD = """
import signal, time
signal.signal(signal.SIGTERM, signal.SIG_IGN)
print("ready", flush=True)
time.sleep(60)
"""
JOB = """
import os, subprocess, sys
p = subprocess.Popen([sys.executable, "-c", sys.argv[1]], start_new_session=True)
print(p.pid, flush=True)
sys.exit(int(input()))
"""


class ResourceGuard(unittest.TestCase):
    def start_job(self, root, seconds=30):
        proc = subprocess.Popen([*RUN, sys.executable, "-c", JOB, CHILD], cwd=root,
                                env={**os.environ, "ARCADE_PLAYWRIGHT_TIMEOUT": str(seconds)},
                                stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True)
        self.addCleanup(self.finish, proc)
        return proc

    @staticmethod
    def finish(p):
        if p.poll() is None:
            p.terminate()
            p.wait(timeout=12)
        p.stdin.close()
        p.stdout.close()

    def started(self, p):
        self.assertTrue(select.select([p.stdout], [], [], 25)[0], "no launch")
        pid = int(p.stdout.readline())
        self.assertEqual(p.stdout.readline().strip(), "ready")
        return os.pidfd_open(pid)

    def dead(self, fd):
        try:
            self.assertTrue(select.select([fd], [], [], 10)[0], "detached child survived")
        finally:
            os.close(fd)

    def test_limits(self):
        inspect = """
from pathlib import Path
group = Path('/sys/fs/cgroup' + Path('/proc/self/cgroup').read_text().strip()[3:])
for key in ('memory.max', 'memory.swap.max', 'cpu.max', 'pids.max'):
    print((group / key).read_text().strip())
"""
        for profile, mib in (("default", 1024), ("3d", 1500)):
            env = {**os.environ, "ARCADE_PLAYWRIGHT_PROFILE": profile}
            values = subprocess.check_output([*RUN, sys.executable, "-c", inspect], env=env, text=True)
            maximum, swap, cpu, tasks = values.splitlines()
            self.assertEqual((int(maximum), swap, tasks), (mib * 1024**2, "0", "192"))
            quota, period = map(int, cpu.split())
            self.assertEqual(quota * 100, 65 * period)
        refused = subprocess.run([*RUN, "/usr/bin/true"], env={**env, "ARCADE_PLAYWRIGHT_TIMEOUT": "181"})
        self.assertNotEqual(refused.returncode, 0)

    def test_agent_preload(self):
        preload = ["node", "--require", str(ROOT / "scripts/playwright-preload.cjs")]
        probe = "process.stdout.write(require('fs').readFileSync('/proc/self/cgroup', 'utf8'))"
        def run(*args):
            return subprocess.check_output([*preload, *args], cwd=ROOT, text=True).strip()

        self.assertNotIn("arcade-playwright.service", run("-e", probe))
        self.assertTrue(run("-e", "require('playwright');" + probe).endswith("/arcade-playwright.service"))
        with tempfile.TemporaryDirectory() as d:
            path = pathlib.Path(d) / "snapshot.mjs"
            path.write_text(f"import {str(ROOT / 'node_modules/playwright/index.mjs')!r};\n"
                            "import fs from 'node:fs'; process.stdout.write(fs.readFileSync('/proc/self/cgroup'));")
            self.assertTrue(run(str(path)).endswith("/arcade-playwright.service"))

    def test_lost_parent(self):
        owner = subprocess.Popen([sys.executable, "-c",
                                  "import subprocess, sys, time; subprocess.Popen(sys.argv[1:]); time.sleep(60)",
                                  *RUN, sys.executable, "-c", JOB, CHILD],
                                 stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True)
        self.addCleanup(self.finish, owner)
        child = self.started(owner)
        owner.kill()
        owner.wait(timeout=5)
        self.dead(child)

    def test_queue_and_cleanup(self):
        with tempfile.TemporaryDirectory() as a, tempfile.TemporaryDirectory() as b:
            sentinel = subprocess.Popen([sys.executable, "-c", "import time; time.sleep(150)"], start_new_session=True)
            self.addCleanup(sentinel.wait, 5)
            self.addCleanup(sentinel.terminate)
            first = self.start_job(a)
            child = self.started(first)
            cancelled = self.start_job(b)
            second = self.start_job(b)
            self.assertFalse(select.select([cancelled.stdout, second.stdout], [], [], 0.6)[0])
            cancelled.terminate()
            self.assertNotEqual(cancelled.wait(timeout=5), 0)
            self.assertIsNone(first.poll())
            first.stdin.write("0\n")
            first.stdin.flush()
            self.assertEqual(first.wait(timeout=12), 0)
            self.assertTrue(select.select([child], [], [], 0)[0], "slot released before cleanup")
            replacement = self.started(second)
            self.dead(child)
            second.stdin.write("17\n")
            second.stdin.flush()
            self.assertEqual(second.wait(timeout=12), 17)
            self.dead(replacement)
            for sig in (signal.SIGINT, signal.SIGTERM, signal.SIGKILL, None):
                job = self.start_job(a, 2 if sig is None else 30)
                child = self.started(job)
                if sig:
                    job.send_signal(sig)
                self.assertNotEqual(job.wait(timeout=14), 0)
                self.dead(child)
                self.assertIsNone(sentinel.poll())


if __name__ == "__main__":
    unittest.main()
