import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";

// Run the file directly so a wall timeout also stops a stuck WASM call.
const command = [
  process.execPath, "--liftoff-only", "--max-old-space-size=192",
  ...process.argv.slice(2), "tests/poker-tournaments.behavior.test.mjs",
];
const seconds = 300;

// V8's heap cap excludes PGlite's WebAssembly memory. On local systemd hosts
// use a single named scope per user, so overlapping worktrees cannot stack runs.
// If the scope cannot start, fail instead of rerunning outside the limits.
if (process.platform === "linux" && !process.env.GITHUB_ACTIONS && existsSync("/run/systemd/system")) {
  command.unshift(
    "systemd-run", "--user", "--scope", "--quiet", "--collect", "--unit=arcade-tournament-tests",
    "-p", "MemoryHigh=760M", "-p", "MemoryMax=800M", "-p", "MemorySwapMax=0",
    "-p", "CPUQuota=75%", "-p", `RuntimeMaxSec=${seconds}s`, "-p", "TimeoutStopSec=5s", "--",
  );
}

const [exe, ...args] = command;
const result = spawnSync(exe, args, { stdio: "inherit", timeout: seconds * 1000, killSignal: "SIGKILL" });
if (result.error) throw result.error;
if (result.signal) console.error(`Tournament tests stopped by ${result.signal}`);
process.exitCode = result.status ?? 1;
