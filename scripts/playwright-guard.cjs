// Shared by the repo runner, the default Playwright config and standalone tools.
const fs = require('node:fs');
const path = require('node:path');
const hosted = process.env.GITHUB_ACTIONS === 'true' && process.env.RUNNER_ENVIRONMENT === 'github-hosted';
const localSystemd = !hosted && process.platform === 'linux' && fs.existsSync('/run/systemd/system');

function needsSlot() {
  if (!localSystemd) return false;
  const uid = process.getuid();
  const group = `0::/user.slice/user-${uid}.slice/user@${uid}.service/app.slice/arcade-playwright.service`;
  return fs.readFileSync('/proc/self/cgroup', 'utf8').trim() !== group;
}

function enter() {
  if (!needsSlot()) return;
  if (typeof process.execve !== 'function') {
    throw Error('Use Node 22.15+ or start the job with python3 -I scripts/playwright-job.py');
  }
  // Replace rather than spawn so signals, stdin, exit codes and queue ownership
  // follow the caller. Only enter at a known entry point, before doing any work.
  const python = '/usr/bin/python3';
  process.execve(python, [python, '-I', '-B', path.join(__dirname, 'playwright-job.py'),
    process.execPath, ...process.execArgv, ...process.argv.slice(1)]);
}

function isCli(file) {
  return /\/(?:@playwright\/test|playwright(?:-core)?)\/cli\.js$/.test(file);
}

function checkConfig() {
  if (!needsSlot()) return;
  if (!isCli(fs.realpathSync(process.argv[1]))) {
    throw Error('Launch custom Playwright runners via python3 -I scripts/playwright-job.py COMMAND ...');
  }
  enter();
}

module.exports = { hosted, enter, needsSlot, checkConfig, isCli };
