#!/usr/bin/env node
const { spawnSync } = require('node:child_process');
const { existsSync, readFileSync } = require('node:fs');
const path = require('node:path');

function resolvePlaywrightCli() {
  const candidates = ['@playwright/test', 'playwright'];
  for (const pkg of candidates) {
    try {
      const pkgPath = require.resolve(`${pkg}/package.json`);
      return {
        packageName: pkg,
        cliPath: path.join(path.dirname(pkgPath), 'cli.js'),
      };
    } catch (err) {
      if (err && err.code !== 'MODULE_NOT_FOUND') {
        throw err;
      }
    }
  }
  return null;
}

// Keep browser preparation and its skip marker in the same slot as the tests.
require('./playwright-guard.cjs').enter();
const args = process.argv.slice(2);
if (args[0] === '--prepare') {
  args.shift();
  const prep = spawnSync(process.execPath, [path.join(__dirname, 'prepare-playwright.js')], { stdio: 'inherit' });
  if (prep.status !== 0) process.exit(prep.status ?? 1);
}
const resolvedCli = resolvePlaywrightCli();
if (!resolvedCli) {
  console.warn('⚠️  Playwright tests skipped: no Playwright package is installed.');
  console.warn('    Install @playwright/test (or playwright) to enable the smoke suite.');
  process.exit(0);
}

const { cliPath } = resolvedCli;
const skipFile = path.resolve(__dirname, '../.cache/skip-playwright-tests');

if (process.env.CI_NO_E2E === '1') {
  console.warn('ℹ️  Playwright tests skipped: CI_NO_E2E=1');
  process.exit(0);
}

if (existsSync(skipFile)) {
  const message = readFileSync(skipFile, 'utf8').trim();
  console.warn('⚠️  Playwright tests skipped:');
  if (message) {
    console.warn(`    ${message}`);
  }
  console.warn('    Install a Chromium-based browser or allow Playwright downloads to enable the suite.');
  process.exit(0);
}

// Isolated harness only; live artifacts never opt into the volatile test store.
const childEnv = { ...process.env, XP_TEST_MODE: '1' };

if (!childEnv.XP_DAILY_SECRET) {
  childEnv.XP_DAILY_SECRET = 'test-secret-for-sessions-32chars!';
}

if (!childEnv.XP_DEBUG) {
  childEnv.XP_DEBUG = '1';
}

const result = spawnSync(process.execPath, [cliPath, 'test', ...args], {
  stdio: 'inherit',
  env: childEnv,
});

process.exit(result.status ?? 1);
