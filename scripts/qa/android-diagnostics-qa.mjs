import { execFileSync, spawn } from 'node:child_process';
import { appendFileSync, closeSync, existsSync, mkdirSync, openSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  EXPECTED_ALL_CHECK_IDS,
  EXPECTED_ALL_TEST_C_CHECK_IDS,
  EXPECTED_CONSOLE_CHECK_IDS,
  EXPECTED_CONSOLE_C_CHECK_IDS,
  EXPECTED_TEST_A_CHECK_IDS,
  EXPECTED_TEST_B_CHECK_IDS,
  EXPECTED_TEST_C_CHECK_IDS,
  assertNoCrashlyticsReports,
  assertPendingOfflineReports,
  buildRunAsShellCommand,
  computeUidNetstatsDelta,
  evaluateConsoleEvents,
  evaluateOverallStatus,
  evaluateTestANetworkChecks,
  evaluateTestBNetworkChecks,
  evaluateTestCConsoleEvents,
  evaluateTestCNetworkChecks,
  evaluateTestCPostLogcat,
  evaluateTestCPreLogcat,
  extractHostsFromCaptureText,
  filterCrashWindowLogcatLines,
  filterDiagnosticLogcatLines,
  filterSdkLifecycleLogcatLines,
  finalizePhaseChecks,
  findUiNodeByLabel,
  computePcapClockOffset,
  formatStepSummaryMarkdown,
  formatTestCStepSummaryMarkdown,
  inspectMergedManifestForFirebaseInit,
  isCrashlyticsDataPath,
  isCrashlyticsPendingReportFilePath,
  matchForbiddenPreConsentPaths,
  parseAndValidateRunAsAppDataListing,
  parseAppFilesListing,
  parseAppUidFromPackageDumpsys,
  parseDefaultRouteDev,
  parseForegroundPackageResumed,
  parsePcapIoStatSummary,
  parseUiAutomatorNodes,
  parseUidNetstatsBytes,
  redactFileListing,
  selectMainProcessPid,
  signServiceAccountJwt,
  summarizeAppDataCategories,
  verifyCrashWindowLogcat,
} from './android-diagnostics-helpers.mjs';

const PACKAGE_ID = 'pl.kcswh.arcadepoker.stage';
const ACTIVITY_NAME = `${PACKAGE_ID}/.MainActivity`;
const CDP_PORT = 9222;
const SELFTEST_LABEL = 'Diagnostics self-test';
const CRASHLYTICS_PROJECT_NUMBER = '418869484819';
const CRASHLYTICS_STAGE_APP_ID = '1:418869484819:android:45844b9992950df63ccee6';
const CRASHLYTICS_BASE_URL = `https://firebasecrashlytics.googleapis.com/v1alpha/projects/${CRASHLYTICS_PROJECT_NUMBER}/apps/${CRASHLYTICS_STAGE_APP_ID}`;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function logInfo(msg) {
  process.stdout.write(`[qa] ${msg}\n`);
}

function runCmd(bin, args, options = {}) {
  return execFileSync(bin, args, {
    encoding: options.encoding ?? 'utf8',
    maxBuffer: 32 * 1024 * 1024,
    timeout: options.timeoutMs ?? 60_000,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

function runCmdAllowFail(bin, args, options = {}) {
  try {
    return {
      ok: true,
      stdout: runCmd(bin, args, options),
      stderr: '',
    };
  } catch (err) {
    return {
      ok: false,
      stdout: err.stdout ? String(err.stdout) : '',
      stderr: err.stderr ? String(err.stderr) : err.message,
    };
  }
}

function adb(args, options = {}) {
  return runCmd('adb', args, options);
}

function adbAllowFail(args, options = {}) {
  return runCmdAllowFail('adb', args, options);
}

function findApkPath(apkDir, expectedSha) {
  const exact = path.join(apkDir, `arcade-poker-stage-${expectedSha}.apk`);
  if (existsSync(exact)) return exact;
  const entries = readdirSync(apkDir).filter((name) => /^arcade-poker-stage-.*\.apk$/.test(name));
  if (entries.length === 1) return path.join(apkDir, entries[0]);
  throw new Error(`Expected APK arcade-poker-stage-${expectedSha}.apk not found in ${apkDir}`);
}

function listAppFilesViaRunAs() {
  const lsRes = adbAllowFail(['shell', 'run-as', PACKAGE_ID, 'ls', '-R', 'files']);
  const lsListing = lsRes.ok ? parseAppFilesListing(lsRes.stdout, 'files') : [];

  const findRes = adbAllowFail(['shell', 'run-as', PACKAGE_ID, 'find', 'files', '-type', 'f']);
  const filePaths = findRes.ok
    ? findRes.stdout.split(/\r?\n/).map((s) => s.trim()).filter(Boolean).sort()
    : lsListing;

  return {
    lsListing,
    filePaths,
  };
}

function listFullAppDataDirViaRunAs() {
  const idRes = adbAllowFail(['shell', buildRunAsShellCommand(PACKAGE_ID, 'id')], { timeoutMs: 10_000 });
  if (!idRes.ok) {
    throw new Error(`run-as unavailable for ${PACKAGE_ID}: ${(idRes.stderr || idRes.stdout).trim()}`);
  }
  const cmd = buildRunAsShellCommand(PACKAGE_ID, 'cd . && find .');
  const res = adbAllowFail(['shell', cmd], { timeoutMs: 25_000 });
  const parsed = parseAndValidateRunAsAppDataListing({
    ok: res.ok,
    stdout: res.stdout,
    stderr: res.stderr,
  });
  if (!parsed.ok) {
    throw new Error(
      `run-as app data listing failed (${parsed.reason}): paths=${parsed.paths.length}, stderr="${String(res.stderr || '').trim().slice(0, 200)}"`,
    );
  }
  return parsed.paths;
}

function findSdkBinary(toolName) {
  const pathCheck = runCmdAllowFail('which', [toolName], { timeoutMs: 5_000 });
  if (pathCheck.ok && pathCheck.stdout.trim()) {
    return pathCheck.stdout.trim().split(/\r?\n/)[0];
  }
  const sdkRoots = [
    process.env.ANDROID_HOME,
    process.env.ANDROID_SDK_ROOT,
    '/usr/local/lib/android/sdk',
  ].filter(Boolean);
  for (const sdkRoot of sdkRoots) {
    if (!existsSync(sdkRoot)) continue;
    if (toolName === 'aapt2') {
      const btDir = path.join(sdkRoot, 'build-tools');
      if (existsSync(btDir)) {
        const versions = readdirSync(btDir).sort((a, b) => b.localeCompare(a, undefined, { numeric: true }));
        for (const ver of versions) {
          const candidate = path.join(btDir, ver, 'aapt2');
          if (existsSync(candidate)) return candidate;
        }
      }
    } else if (toolName === 'apkanalyzer') {
      const cmdDir = path.join(sdkRoot, 'cmdline-tools');
      if (existsSync(cmdDir)) {
        const versions = readdirSync(cmdDir).sort((a, b) => b.localeCompare(a, undefined, { numeric: true }));
        for (const ver of versions) {
          const candidate = path.join(cmdDir, ver, 'bin', 'apkanalyzer');
          if (existsSync(candidate)) return candidate;
        }
      }
      const legacy = path.join(sdkRoot, 'tools', 'bin', 'apkanalyzer');
      if (existsSync(legacy)) return legacy;
    }
  }
  return '';
}

function dumpApkMergedManifest(apkPath) {
  const aapt2Bin = findSdkBinary('aapt2');
  if (aapt2Bin) {
    let res = runCmdAllowFail(aapt2Bin, ['dump', 'xmltree', '--file', 'AndroidManifest.xml', apkPath], { timeoutMs: 30_000 });
    if (!res.ok || !res.stdout.trim()) {
      res = runCmdAllowFail(aapt2Bin, ['dump', 'xmltree', apkPath, '--file', 'AndroidManifest.xml'], { timeoutMs: 30_000 });
    }
    if (res.ok && res.stdout.trim()) {
      return { tool: 'aapt2', text: res.stdout };
    }
  }
  const apkAnalyzerBin = findSdkBinary('apkanalyzer');
  if (apkAnalyzerBin) {
    const res = runCmdAllowFail(apkanalyzerBin, ['manifest', 'print', apkPath], { timeoutMs: 30_000 });
    if (res.ok && res.stdout.trim()) {
      return { tool: 'apkanalyzer', text: res.stdout };
    }
  }
  throw new Error('Unable to dump merged AndroidManifest.xml via aapt2 or apkanalyzer');
}

function readCrashlyticsFilesMap(filePaths) {
  const filesMap = Object.create(null);
  for (const relPath of filePaths) {
    if (!isCrashlyticsDataPath(relPath)) continue;
    const catRes = adbAllowFail(['exec-out', 'run-as', PACKAGE_ID, 'cat', relPath], { timeoutMs: 15_000 });
    if (catRes.ok) {
      filesMap[relPath] = catRes.stdout;
    }
  }
  return filesMap;
}

function findWebViewDevToolsSocket() {
  const res = adbAllowFail(['shell', 'cat', '/proc/net/unix'], { timeoutMs: 10_000 });
  if (!res.ok) return null;
  const pidRes = adbAllowFail(['shell', 'pidof', PACKAGE_ID], { timeoutMs: 5_000 });
  const pid = pidRes.ok ? pidRes.stdout.trim().split(/\s+/)[0] : '';

  const sockets = [];
  for (const match of res.stdout.matchAll(/@(webview_devtools_remote(?:_\d+)?)/g)) {
    if (!sockets.includes(match[1])) sockets.push(match[1]);
  }
  if (!sockets.length) return null;
  if (pid) {
    const exact = sockets.find((s) => s === `webview_devtools_remote_${pid}`);
    if (exact) return exact;
  }
  return sockets[0];
}

function startBackgroundLogcat(logcatPath) {
  adbAllowFail(['logcat', '-b', 'main', '-b', 'system', '-b', 'crash', '-b', 'events', '-c'], { timeoutMs: 10_000 });
  const fd = openSync(logcatPath, 'w');
  const child = spawn('adb', ['logcat', '-b', 'main', '-b', 'system', '-b', 'crash', '-b', 'events', '-v', 'time'], {
    stdio: ['ignore', fd, fd],
    detached: false,
  });
  child.on('error', () => {
    // Best-effort diagnostic logcat capture.
  });
  return {
    stop() {
      try {
        if (!child.killed) child.kill('SIGTERM');
      } catch {
        // Ignore kill error.
      }
      try {
        closeSync(fd);
      } catch {
        // Ignore close error.
      }
    },
  };
}

function collectCandidateEmulatorLogFiles() {
  const candidates = [];
  const tryScanDir = (dirPath, matcher) => {
    try {
      if (!existsSync(dirPath)) return;
      for (const entry of readdirSync(dirPath, { withFileTypes: true })) {
        const full = path.join(dirPath, entry.name);
        if (entry.isFile() && matcher.test(entry.name)) {
          candidates.push(full);
        } else if (entry.isDirectory() && matcher.test(entry.name)) {
          tryScanDir(full, /\.(log|txt)$|emu-crash|stderr|stdout/i);
        }
      }
    } catch {
      // Ignore unreadable directories.
    }
  };

  tryScanDir('/tmp', /^(?:android-|emu-|emulator).*$/i);
  tryScanDir(path.join(os.homedir(), '.android', 'avd'), /\.(?:avd|log)$/i);
  if (process.env.RUNNER_TEMP) {
    tryScanDir(process.env.RUNNER_TEMP, /emulator.*\.(?:log|txt)$/i);
  }
  return candidates.sort((a, b) => {
    try {
      return statSync(b).mtimeMs - statSync(a).mtimeMs;
    } catch {
      return 0;
    }
  }).slice(0, 5);
}

function printEmulatorFailureDiagnostics({ phase, reason, logcatPath }) {
  const emit = (title, body) => {
    process.stderr.write(`\n[qa-diag] === ${title} ===\n${String(body || '(empty)').trimEnd()}\n`);
  };

  emit('Failure Context', `phase=${phase}\nreason=${reason}`);

  const adbDevices = runCmdAllowFail('adb', ['devices', '-l'], { timeoutMs: 10_000 });
  emit('adb devices -l', adbDevices.stdout || adbDevices.stderr);

  const pgrepQemu = runCmdAllowFail('pgrep', ['-a', 'qemu'], { timeoutMs: 10_000 });
  const pgrepEmu = runCmdAllowFail('pgrep', ['-a', 'emulator'], { timeoutMs: 10_000 });
  emit('pgrep qemu/emulator', [pgrepQemu.stdout, pgrepEmu.stdout].filter(Boolean).join('\n') || '(no matching qemu/emulator processes)');

  const freeMem = runCmdAllowFail('free', ['-m'], { timeoutMs: 10_000 });
  emit('free -m', freeMem.stdout || freeMem.stderr);

  let dmesgRes = runCmdAllowFail('sudo', ['-n', 'dmesg'], { timeoutMs: 10_000 });
  if (!dmesgRes.ok) {
    dmesgRes = runCmdAllowFail('dmesg', [], { timeoutMs: 10_000 });
  }
  const dmesgTail = String(dmesgRes.stdout || dmesgRes.stderr || '')
    .split(/\r?\n/)
    .slice(-40)
    .join('\n');
  emit('dmesg | tail -n 40', dmesgTail);

  const emuLogs = collectCandidateEmulatorLogFiles();
  if (emuLogs.length > 0) {
    for (const logFile of emuLogs) {
      try {
        const tail = readFileSync(logFile, 'utf8').split(/\r?\n/).slice(-40).join('\n');
        emit(`emulator log tail (${path.basename(logFile)})`, tail);
      } catch {
        // Ignore unreadable log file.
      }
    }
  } else {
    emit('emulator log tail', '(no emulator log files found)');
  }

  const androidRunnerDir = '/tmp/android-runner';
  if (existsSync(androidRunnerDir)) {
    try {
      const entries = readdirSync(androidRunnerDir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
      const lines = entries.map((entry) => {
        const full = path.join(androidRunnerDir, entry.name);
        let size = '?';
        try {
          size = String(statSync(full).size);
        } catch {
          // Ignore stat errors.
        }
        return `${entry.isDirectory() ? 'dir ' : 'file'} ${size.padStart(10, ' ')} ${entry.name}`;
      });
      emit('/tmp/android-runner/ listing', lines.join('\n') || '(empty)');

      const crashEntries = entries
        .filter((e) => /^emu-crash/i.test(e.name))
        .map((e) => path.join(androidRunnerDir, e.name));
      for (const crashEntry of crashEntries) {
        const lsCrash = runCmdAllowFail('ls', ['-la', crashEntry], { timeoutMs: 10_000 });
        emit(`ls -la ${crashEntry}`, lsCrash.stdout || lsCrash.stderr);
      }
    } catch (err) {
      emit('/tmp/android-runner/ listing', `(error: ${err.message})`);
    }
  } else {
    emit('/tmp/android-runner/ listing', '(directory not present)');
  }

  if (logcatPath && existsSync(logcatPath)) {
    try {
      const filtered = filterDiagnosticLogcatLines(readFileSync(logcatPath, 'utf8'), 80);
      emit('filtered logcat (FATAL|AndroidRuntime|lowmemorykiller|lmkd|Watchdog|qemu|crash, max 80)', filtered.join('\n') || '(no matching lines)');
    } catch (err) {
      emit('filtered logcat', `(unable to read logcat: ${err.message})`);
    }
  }
}

function assertEmulatorAlive(phaseLabel) {
  const res = adbAllowFail(['get-state'], { timeoutMs: 10_000 });
  const state = res.stdout.trim();
  if (!res.ok || state !== 'device') {
    throw new Error(`adb get-state failed before ${phaseLabel}: state="${state}" stderr="${res.stderr.trim()}"`);
  }
}

class CdpSession {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.nextId = 1;
    this.pending = new Map();
    this.ws = null;
  }

  async connect() {
    await new Promise((resolve, reject) => {
      const ws = new WebSocket(this.wsUrl);
      this.ws = ws;
      const timer = setTimeout(() => {
        ws.close();
        reject(new Error('CDP WebSocket connect timeout'));
      }, 10_000);

      ws.addEventListener('open', () => {
        clearTimeout(timer);
        resolve();
      });
      ws.addEventListener('error', (event) => {
        clearTimeout(timer);
        reject(new Error(`CDP WebSocket error: ${event?.message || 'unknown'}`));
      });
      ws.addEventListener('close', () => {
        for (const { reject: rej, timer: t } of this.pending.values()) {
          clearTimeout(t);
          rej(new Error('CDP WebSocket closed'));
        }
        this.pending.clear();
      });
      ws.addEventListener('message', (event) => {
        let msg;
        try {
          msg = JSON.parse(String(event.data));
        } catch {
          return;
        }
        if (msg.id && this.pending.has(msg.id)) {
          const entry = this.pending.get(msg.id);
          this.pending.delete(msg.id);
          clearTimeout(entry.timer);
          if (msg.error) {
            entry.reject(new Error(`CDP ${msg.error.message || 'error'}`));
          } else {
            entry.resolve(msg.result);
          }
        }
      });
    });
  }

  send(method, params = {}) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      return Promise.reject(new Error('CDP WebSocket not open'));
    }
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error(`CDP ${method} timed out`));
      }, 10_000);
      this.pending.set(id, { resolve, reject, timer });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async evaluate(expression) {
    const res = await this.send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (res?.exceptionDetails) {
      throw new Error(`CDP evaluation exception: ${res.exceptionDetails.text || 'error'}`);
    }
    return res?.result?.value;
  }

  close() {
    if (this.ws) {
      try {
        this.ws.close();
      } catch {
        // Ignore close errors.
      }
    }
  }
}

async function listCdpTargets() {
  const response = await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`);
  if (!response.ok) {
    throw new Error(`CDP /json/list returned ${response.status}`);
  }
  return response.json();
}

function pickWebViewTarget(targets) {
  const pages = (Array.isArray(targets) ? targets : []).filter((t) => t && t.type === 'page' && t.webSocketDebuggerUrl);
  return pages.find((t) => typeof t.url === 'string' && t.url.startsWith('https://localhost')) || pages[0] || null;
}

async function waitForWebViewDevToolsSocket(maxWaitSec = 20) {
  for (let i = 0; i < maxWaitSec; i += 1) {
    const socket = findWebViewDevToolsSocket();
    if (socket) return socket;
    await sleep(1000);
  }
  return null;
}

async function withWebViewCdpSession(socketName, fn) {
  adbAllowFail(['forward', '--remove', `tcp:${CDP_PORT}`]);
  adb(['forward', `tcp:${CDP_PORT}`, `localabstract:${socketName}`]);
  let activeSession = null;
  try {
    let targets = null;
    for (let i = 0; i < 10; i += 1) {
      try {
        targets = await listCdpTargets();
        if (pickWebViewTarget(targets)) break;
      } catch {
        // Wait for DevTools HTTP endpoint to accept connections.
      }
      await sleep(1000);
    }

    const target = pickWebViewTarget(targets);
    if (!target) {
      throw new Error('No WebView page target exposed via CDP');
    }

    activeSession = new CdpSession(target.webSocketDebuggerUrl);
    await activeSession.connect();

    const ensureOnAccountPage = async () => {
      const pathNow = await activeSession.evaluate('window.location.pathname');
      if (pathNow === '/account.html') return;
      logInfo(`CDP navigating from ${pathNow} to /account.html`);
      await activeSession.evaluate("window.location.assign('/account.html')");
      activeSession.close();
      await sleep(2500);

      let reconnected = false;
      for (let i = 0; i < 10; i += 1) {
        try {
          const refreshed = await listCdpTargets();
          const nextTarget = pickWebViewTarget(refreshed);
          if (nextTarget) {
            activeSession = new CdpSession(nextTarget.webSocketDebuggerUrl);
            await activeSession.connect();
            reconnected = true;
            break;
          }
        } catch {
          // Retry target attach after navigation.
        }
        await sleep(1000);
      }
      if (!reconnected) {
        throw new Error('Failed to reattach CDP after navigating to /account.html');
      }
    };

    return await fn({
      getSession: () => activeSession,
      ensureOnAccountPage,
    });
  } finally {
    if (activeSession) activeSession.close();
    adbAllowFail(['forward', '--remove', `tcp:${CDP_PORT}`]);
  }
}

async function triggerSelfTestViaCdp(socketName) {
  return withWebViewCdpSession(socketName, async ({ getSession, ensureOnAccountPage }) => {
    await ensureOnAccountPage();
    const session = getSession();
    let clicked = false;
    for (let i = 0; i < 15; i += 1) {
      const result = await session.evaluate(`(() => {
        if (window.location.pathname !== '/account.html') {
          return { ready: false, reason: 'path:' + window.location.pathname };
        }
        const buttons = Array.from(document.querySelectorAll('button'));
        const btn = buttons.find((b) => (b.textContent || '').trim() === '${SELFTEST_LABEL}');
        if (!btn) {
          return { ready: false, reason: 'button_missing', readyState: document.readyState };
        }
        btn.click();
        return { ready: true, path: window.location.pathname };
      })()`);
      if (result && result.ready) {
        clicked = true;
        break;
      }
      await sleep(1000);
    }
    if (!clicked) {
      throw new Error(`Button "${SELFTEST_LABEL}" not found on /account.html via CDP`);
    }
    // Allow the self-test click and scheduled 0ms/250ms error handlers to settle before closing CDP.
    await sleep(1500);
  });
}

async function callPokerDiagnosticsQaViaCdp(methodName, argObj = undefined) {
  const socketName = await waitForWebViewDevToolsSocket(20);
  if (!socketName) {
    throw new Error(`WebView DevTools socket not exposed for PokerDiagnosticsQa.${methodName}()`);
  }
  return withWebViewCdpSession(socketName, async ({ getSession, ensureOnAccountPage }) => {
    await ensureOnAccountPage();
    const session = getSession();
    const argJson = argObj === undefined ? '' : JSON.stringify(argObj);
    let ready = false;
    for (let i = 0; i < 15; i += 1) {
      const probe = await session.evaluate(
        `Boolean(window.PokerDiagnosticsQa && typeof window.PokerDiagnosticsQa[${JSON.stringify(methodName)}] === 'function')`,
      );
      if (probe === true) {
        ready = true;
        break;
      }
      await sleep(1000);
    }
    if (!ready) {
      throw new Error(`window.PokerDiagnosticsQa.${methodName} not available via CDP`);
    }
    const expr = argObj === undefined
      ? `window.PokerDiagnosticsQa[${JSON.stringify(methodName)}]()`
      : `window.PokerDiagnosticsQa[${JSON.stringify(methodName)}](${argJson})`;
    return session.evaluate(expr);
  });
}

async function dumpUiNodes() {
  const dumpPath = '/sdcard/qa_window_dump.xml';
  let lastErr = null;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      adb(['shell', 'uiautomator', 'dump', '--compressed', dumpPath], { timeoutMs: 25_000 });
      const xml = adb(['exec-out', 'cat', dumpPath], { timeoutMs: 15_000 });
      adbAllowFail(['shell', 'rm', '-f', dumpPath]);
      return parseUiAutomatorNodes(xml);
    } catch (err) {
      lastErr = err;
      logInfo(`uiautomator dump attempt ${attempt}/3 failed: ${err.message}`);
      if (attempt < 3) {
        adbAllowFail(['wait-for-device'], { timeoutMs: 15_000 });
        await sleep(1000);
      }
    }
  }
  throw lastErr;
}

function getScreenSize() {
  const res = adbAllowFail(['shell', 'wm', 'size']);
  const match = res.stdout.match(/(\d+)x(\d+)/);
  if (!match) return { width: 1080, height: 1920 };
  return { width: Number(match[1]), height: Number(match[2]) };
}

async function triggerSelfTestViaUiAutomator() {
  let nodes = [];
  let selfTestNode = null;

  for (let i = 0; i < 12; i += 1) {
    nodes = await dumpUiNodes();
    selfTestNode = findUiNodeByLabel(nodes, SELFTEST_LABEL);
    if (selfTestNode) break;
    const profileNode = findUiNodeByLabel(nodes, 'Profile') || findUiNodeByLabel(nodes, 'Account');
    if (profileNode) {
      logInfo(`uiautomator tapping Profile at (${profileNode.centerX}, ${profileNode.centerY})`);
      adb(['shell', 'input', 'tap', String(profileNode.centerX), String(profileNode.centerY)]);
      await sleep(3000);
      break;
    }
    await sleep(1500);
  }

  if (!selfTestNode) {
    const { width, height } = getScreenSize();
    const x = Math.floor(width / 2);
    const yStart = Math.floor(height * 0.78);
    const yEnd = Math.floor(height * 0.25);

    for (let attempt = 0; attempt < 8; attempt += 1) {
      nodes = await dumpUiNodes();
      selfTestNode = findUiNodeByLabel(nodes, SELFTEST_LABEL);
      if (selfTestNode) break;
      adb(['shell', 'input', 'swipe', String(x), String(yStart), String(x), String(yEnd), '300']);
      await sleep(1200);
    }
  }

  if (!selfTestNode) {
    throw new Error(`Button "${SELFTEST_LABEL}" not found via uiautomator fallback`);
  }

  logInfo(`uiautomator tapping "${SELFTEST_LABEL}" at (${selfTestNode.centerX}, ${selfTestNode.centerY})`);
  adb(['shell', 'input', 'tap', String(selfTestNode.centerX), String(selfTestNode.centerY)]);
}

async function triggerSelfTest() {
  const socketName = findWebViewDevToolsSocket();
  if (socketName) {
    logInfo(`Found WebView DevTools socket ${socketName}; using CDP`);
    await triggerSelfTestViaCdp(socketName);
    return { method: 'cdp', socketName };
  }

  logInfo('No webview_devtools_remote socket exposed; falling back to uiautomator');
  await triggerSelfTestViaUiAutomator();
  return { method: 'uiautomator', socketName: null };
}

// `svc data disable` does not govern the emulator's eth0, which comes back within seconds (run 46658184686
// uploaded reports inside the "offline" window). Offline is therefore enforced with root iptables/ip6tables
// rules that drop all non-loopback egress, keeping only adbd's TCP port in case adb uses the network transport.
const OFFLINE_RULES = [
  ['-I', 'OUTPUT', '1', '!', '-o', 'lo', '-j', 'DROP'],
  ['-I', 'OUTPUT', '1', '-p', 'tcp', '--sport', '5555', '-j', 'ACCEPT'],
];
const OFFLINE_RULES_REMOVE = [
  ['-D', 'OUTPUT', '-p', 'tcp', '--sport', '5555', '-j', 'ACCEPT'],
  ['-D', 'OUTPUT', '!', '-o', 'lo', '-j', 'DROP'],
];

async function ensureAdbRoot() {
  adbAllowFail(['root'], { timeoutMs: 20_000 });
  for (let i = 0; i < 15; i += 1) {
    await sleep(2000);
    adbAllowFail(['wait-for-device'], { timeoutMs: 30_000 });
    const id = adbAllowFail(['shell', 'id', '-u'], { timeoutMs: 5_000 });
    if (id.ok && String(id.stdout).trim() === '0') return true;
  }
  return false;
}

function emitPcapMarker(state, label) {
  // A DNS query with a unique name at a known host epoch, used to calibrate the capture clock.
  const ms = Date.now();
  const name = `qa-marker-${label}-${ms}.example.com`;
  adbAllowFail(['shell', 'ping', '-c', '1', '-W', '1', name], { timeoutMs: 5_000 });
  if (!Array.isArray(state.pcapMarkers)) state.pcapMarkers = [];
  state.pcapMarkers.push({ name, hostEpoch: ms / 1000 });
}

function setEmulatorNetwork(enabled) {
  // Always keep Wi-Fi disabled so traffic stays on eth0/radio (captured by QEMU -tcpdump, never netsim).
  adbAllowFail(['shell', 'svc', 'wifi', 'disable']);
  if (enabled) {
    for (const bin of ['iptables', 'ip6tables']) {
      for (const rule of OFFLINE_RULES_REMOVE) adbAllowFail(['shell', bin, '-w', ...rule]);
    }
    adbAllowFail(['shell', 'svc', 'data', 'enable']);
    return;
  }
  adbAllowFail(['shell', 'svc', 'data', 'disable']);
  for (const bin of ['iptables', 'ip6tables']) {
    for (const rule of OFFLINE_RULES) {
      const res = adbAllowFail(['shell', bin, '-w', ...rule]);
      if (!res.ok) throw new Error(`Offline enforcement failed: ${bin} ${rule.join(' ')}: ${(res.stderr || res.stdout).trim().slice(0, 200)}`);
    }
  }
}

function probeDefaultRouteDev() {
  const res = adbAllowFail(['shell', 'ip', 'route', 'get', '8.8.8.8'], { timeoutMs: 5_000 });
  const raw = String(res.stdout || res.stderr || '').trim().split(/\r?\n/)[0] || '';
  return {
    dev: res.ok ? parseDefaultRouteDev(res.stdout) : '',
    raw,
  };
}

function printEmulatorNetworkDiagnostics(label) {
  const res = adbAllowFail(
    ['shell', 'ip -brief addr; echo "---ROUTES---"; ip route; echo "---ROUTE-8.8.8.8---"; ip route get 8.8.8.8 2>&1 || true; echo "---PROPS---"; getprop | grep -iE "dns|net\\."'],
    { timeoutMs: 10_000 },
  );
  const lines = String(res.stdout || res.stderr || '')
    .split(/\r?\n/)
    .map((l) => l.trimEnd())
    .filter(Boolean)
    .slice(0, 60);
  process.stdout.write(`\n[qa-net] === ${label} (ok=${res.ok}) ===\n${lines.join('\n') || '(empty)'}\n`);
}

function checkEmulatorEth0Connectivity() {
  const route = probeDefaultRouteDev();
  const routeOk = Boolean(route.dev && route.dev !== 'wlan0');

  const dnsCheck = adbAllowFail(['shell', 'ping', '-c', '1', '-W', '3', 'connectivitycheck.gstatic.com'], { timeoutMs: 6_000 });
  const dnsResolved = /PING\s+\S+\s+\([0-9a-f.:]+\)/i.test(dnsCheck.stdout || '');
  const dnsOk = Boolean(dnsCheck.ok || dnsResolved);

  const httpCmd = 'if command -v curl >/dev/null 2>&1; then curl -fsSI --max-time 5 http://connectivitycheck.gstatic.com/generate_204; '
    + 'elif command -v nc >/dev/null 2>&1; then printf "HEAD /generate_204 HTTP/1.0\\r\\nHost: connectivitycheck.gstatic.com\\r\\nConnection: close\\r\\n\\r\\n" | nc -w 5 connectivitycheck.gstatic.com 80; '
    + 'elif command -v toybox >/dev/null 2>&1; then printf "HEAD /generate_204 HTTP/1.0\\r\\nHost: connectivitycheck.gstatic.com\\r\\nConnection: close\\r\\n\\r\\n" | toybox nc -w 5 connectivitycheck.gstatic.com 80; fi';
  const httpRes = adbAllowFail(['shell', httpCmd], { timeoutMs: 10_000 });
  const httpStatusLine = (String(httpRes.stdout || '').match(/HTTP\/\d\.\d\s+\d{3}[^\r\n]*/i) || [''])[0];
  const httpOk = /^HTTP\/\d\.\d\s+[23]\d\d/i.test(httpStatusLine);

  const ready = Boolean(routeOk && dnsOk && httpOk);
  return {
    ready,
    routeDev: route.dev || 'none',
    routeOk,
    dnsOk,
    httpOk,
    method: ready ? `eth0:${route.dev}+dns+http(${httpStatusLine})` : 'none',
    details: `routeDev=${route.dev || 'none'} dnsOk=${dnsOk} httpOk=${httpOk}("${httpStatusLine || (httpRes.stderr || httpRes.stdout).trim().split(/\r?\n/)[0] || ''}")`,
  };
}

async function ensureEmulatorEth0InternetReady(phaseLabel, maxWaitSec = 90) {
  printEmulatorNetworkDiagnostics(`${phaseLabel} start (before eth0 setup)`);

  // Force Wi-Fi off and mobile data on so traffic goes through eth0 (captured by -tcpdump, never netsim wlan0).
  adbAllowFail(['shell', 'svc', 'wifi', 'disable']);
  adbAllowFail(['shell', 'svc', 'data', 'enable']);

  const initial = checkEmulatorEth0Connectivity();
  if (initial.ready) {
    logInfo(`${phaseLabel}: eth0 internet ready immediately (${initial.method})`);
    printEmulatorNetworkDiagnostics(`${phaseLabel} eth0 ready`);
    return initial;
  }

  logInfo(`${phaseLabel}: waiting up to ${maxWaitSec}s for eth0 DNS + HTTP readiness (${initial.details})...`);
  for (let waited = 5; waited <= maxWaitSec; waited += 5) {
    await waitForAppSettle(5);
    // Keep wifi disabled in case system restored it right after boot
    adbAllowFail(['shell', 'svc', 'wifi', 'disable']);
    const probe = checkEmulatorEth0Connectivity();
    if (probe.ready) {
      logInfo(`${phaseLabel}: eth0 internet ready after ${waited}s (${probe.method})`);
      printEmulatorNetworkDiagnostics(`${phaseLabel} after eth0 ready`);
      return probe;
    }
    if (waited % 15 === 0) {
      logInfo(`${phaseLabel}: still waiting for eth0 internet (${waited}s/${maxWaitSec}s): ${probe.details}`);
    }
  }

  const last = checkEmulatorEth0Connectivity();
  logInfo(`${phaseLabel}: warning - eth0 internet still not verified after ${maxWaitSec}s (${last.details})`);
  printEmulatorNetworkDiagnostics(`${phaseLabel} after eth0 wait timeout`);
  return last;
}

function isEmulatorOffline() {
  // With iptables DROP the route stays, so offline means: DNS does not resolve AND the HTTP probe fails.
  const probe = checkEmulatorEth0Connectivity();
  return { offline: !probe.dnsOk && !probe.httpOk, details: probe.details };
}

async function waitForEmulatorNetworkDown(phaseLabel, maxWaitSec = 30) {
  let last = null;
  for (let waited = 0; waited <= maxWaitSec; waited += 2) {
    if (waited > 0) await waitForAppSettle(2);
    last = isEmulatorOffline();
    if (last.offline) {
      logInfo(`${phaseLabel}: emulator network confirmed down (DNS + HTTP fail) after ${waited}s`);
      return { down: true, waitedSec: waited };
    }
  }
  throw new Error(`${phaseLabel}: emulator DNS/HTTP still up ${maxWaitSec}s after offline enforcement (${last?.details || ''})`);
}

function resolveAppUid() {
  const runAsId = adbAllowFail(['shell', 'run-as', PACKAGE_ID, 'id', '-u'], { timeoutMs: 5_000 });
  if (runAsId.ok) {
    const parsed = parseAppUidFromPackageDumpsys(runAsId.stdout);
    if (parsed) return parsed;
  }
  const pkgDump = adbAllowFail(['shell', 'dumpsys', 'package', PACKAGE_ID], { timeoutMs: 10_000 });
  if (pkgDump.ok) {
    const parsed = parseAppUidFromPackageDumpsys(pkgDump.stdout);
    if (parsed) return parsed;
  }
  return '';
}

function captureAppUidNetstats(uid) {
  if (!uid) {
    return { available: false, source: 'none', uid: '', rxBytes: 0, txBytes: 0, matchedEntries: 0 };
  }
  const uidDumpRes = adbAllowFail(['shell', 'dumpsys', 'netstats', '--uid'], { timeoutMs: 15_000 });
  if (uidDumpRes.ok && uidDumpRes.stdout) {
    const parsedUidDump = parseUidNetstatsBytes({ dumpsysOutput: uidDumpRes.stdout, uid });
    if (parsedUidDump.available) {
      return { ...parsedUidDump, source: 'dumpsys_netstats_uid' };
    }
  }
  const dumpsysRes = adbAllowFail(['shell', 'dumpsys', 'netstats', 'detail'], { timeoutMs: 15_000 });
  const xtRes = adbAllowFail(['shell', 'cat', '/proc/net/xt_qtaguid/stats'], { timeoutMs: 5_000 });
  return parseUidNetstatsBytes({
    dumpsysOutput: dumpsysRes.ok ? dumpsysRes.stdout : '',
    xtQtaguidOutput: xtRes.ok ? xtRes.stdout : '',
    uid,
  });
}

async function waitForAppSettle(seconds) {
  await sleep(seconds * 1000);
}

function installFreshApk(apkPath) {
  adbAllowFail(['uninstall', PACKAGE_ID]);
  adb(['install', '-r', apkPath], { timeoutMs: 120_000 });
}

function coldStartApp() {
  adb(['shell', 'am', 'start', '-W', '-n', ACTIVITY_NAME], { timeoutMs: 60_000 });
}

function getAppPid() {
  const res = adbAllowFail(['shell', 'pidof', PACKAGE_ID], { timeoutMs: 10_000 });
  if (!res.ok) return '';
  return res.stdout.trim().split(/\s+/).filter(Boolean)[0] || '';
}

function resolveMainAppPid() {
  const res = adbAllowFail(['shell', 'pidof', PACKAGE_ID], { timeoutMs: 10_000 });
  if (!res.ok || !res.stdout.trim()) return '';
  const pids = res.stdout.trim().split(/\s+/).filter((t) => /^[0-9]+$/.test(t));
  const cmdlinesByPid = Object.create(null);
  for (const pid of pids) {
    let cmdRes = adbAllowFail(['exec-out', 'cat', `/proc/${pid}/cmdline`], { timeoutMs: 5_000 });
    if (!cmdRes.ok || !cmdRes.stdout) {
      cmdRes = adbAllowFail(['exec-out', 'run-as', PACKAGE_ID, 'cat', `/proc/${pid}/cmdline`], { timeoutMs: 5_000 });
    }
    if (cmdRes.ok && cmdRes.stdout) {
      cmdlinesByPid[pid] = cmdRes.stdout;
    }
  }
  return selectMainProcessPid(res.stdout, cmdlinesByPid, PACKAGE_ID);
}

function getAppForegroundState() {
  const res = adbAllowFail(['shell', 'dumpsys', 'activity', 'activities'], { timeoutMs: 15_000 });
  if (!res.ok) return { inForeground: false, matchedLines: [] };
  return parseForegroundPackageResumed(res.stdout, PACKAGE_ID);
}

function readLogcatLineCount(logcatPath) {
  if (!logcatPath || !existsSync(logcatPath)) return 0;
  try {
    return readFileSync(logcatPath, 'utf8').split(/\r?\n/).length;
  } catch {
    return 0;
  }
}

function printCrashWindowEvidence({ phaseLabel, logcatPath, startLine, pid = '' }) {
  let crashWindowRaw = '';
  process.stdout.write(`\n[qa-crash] === ${phaseLabel} crash-window logcat (max 60) ===\n`);
  if (logcatPath && existsSync(logcatPath)) {
    try {
      const lines = readFileSync(logcatPath, 'utf8').split(/\r?\n/).slice(Math.max(0, startLine - 1));
      crashWindowRaw = lines.join('\n');
      const matched = filterCrashWindowLogcatLines(crashWindowRaw, 60);
      process.stdout.write(`${matched.length ? matched.join('\n') : '(no matching crash-window logcat lines)'}\n`);
    } catch (err) {
      process.stdout.write(`(unable to read crash-window logcat: ${err.message})\n`);
    }
  } else {
    process.stdout.write('(logcat file missing)\n');
  }

  const crashlyticsFilesRes = adbAllowFail(['shell', 'run-as', PACKAGE_ID, 'find', 'files/.crashlytics.v3', '-type', 'f'], { timeoutMs: 15_000 });
  const fileNames = crashlyticsFilesRes.ok
    ? redactFileListing(crashlyticsFilesRes.stdout.split(/\r?\n/).map((s) => s.trim()).filter(Boolean))
    : [];
  process.stdout.write(`[qa-crash] === ${phaseLabel} files/.crashlytics.v3 before relaunch (${fileNames.length}) ===\n`);
  process.stdout.write(`${fileNames.length ? fileNames.join('\n') : `(none; ok=${crashlyticsFilesRes.ok})`}\n`);

  return verifyCrashWindowLogcat(crashWindowRaw, PACKAGE_ID, { pid });
}

function printSdkLifecycleLogcatWindow({ label, logcatPath, startLine, endLine, appPids = [] }) {
  process.stdout.write(`\n[qa-sdk] === ${label} Firebase SDK logcat (max 60, redacted, appPids=${appPids.join(',') || 'unknown'}) ===\n`);
  if (!logcatPath || !existsSync(logcatPath)) {
    process.stdout.write('(logcat file missing)\n');
    return;
  }
  try {
    const allLines = readFileSync(logcatPath, 'utf8').split(/\r?\n/);
    const from = Math.max(0, (startLine || 1) - 1);
    const to = typeof endLine === 'number' && endLine >= from ? endLine : allLines.length;
    const windowRaw = allLines.slice(from, to).join('\n');
    const matched = filterSdkLifecycleLogcatLines(windowRaw, 60, { appPids });
    process.stdout.write(`${matched.length ? matched.join('\n') : '(no matching FirebaseInstallations/Crashlytics/Sessions logcat lines)'}\n`);
  } catch (err) {
    process.stdout.write(`(unable to read SDK logcat window: ${err.message})\n`);
  }
}

async function triggerAndVerifyAppCrash({ phaseLabel, logcatPath, allowForceStopAfterAmCrash = false }) {
  let pidBefore = '';
  try {
    pidBefore = resolveMainAppPid();
  } catch {
    pidBefore = '';
  }
  let fg = getAppForegroundState();
  if (!pidBefore || !fg.inForeground) {
    logInfo(`${phaseLabel}: app not alive/foreground before crash (pid=${pidBefore || 'none'}, fg=${fg.inForeground}); bringing to foreground`);
    coldStartApp();
    await waitForAppSettle(2);
    pidBefore = resolveMainAppPid();
    fg = getAppForegroundState();
  }
  if (!pidBefore) {
    throw new Error(`${phaseLabel}: main app process PID not found before am crash`);
  }
  logInfo(`${phaseLabel}: pre-crash state mainPid=${pidBefore}, foreground=${fg.inForeground}`);

  const startLine = readLogcatLineCount(logcatPath);
  const pidCrash = adbAllowFail(['shell', 'am', 'crash', pidBefore], { timeoutMs: 20_000 });
  logInfo(`${phaseLabel}: am crash ${pidBefore} ok=${pidCrash.ok} out="${(pidCrash.stdout || pidCrash.stderr).trim()}"`);

  let pidAfter = pidBefore;
  for (let attempt = 0; attempt < 20; attempt += 1) {
    await waitForAppSettle(1);
    pidAfter = getAppPid();
    if (!pidAfter || pidAfter !== pidBefore) {
      break;
    }
  }
  const logcatCheck = printCrashWindowEvidence({ phaseLabel, logcatPath, startLine, pid: pidBefore });

  if (!logcatCheck.hasJavaFatalProcess || logcatCheck.hasNativeCrash) {
    throw new Error(
      `${phaseLabel}: expected Java FATAL EXCEPTION for ${PACKAGE_ID} without Native crash (javaFatal=${logcatCheck.hasJavaFatalProcess}, nativeCrash=${logcatCheck.hasNativeCrash}, sandboxedLines=${logcatCheck.sandboxedProcessLines.length})`,
    );
  }

  let crashCompletion = 'pid_exit';
  if (pidAfter && pidAfter === pidBefore) {
    if (!allowForceStopAfterAmCrash) {
      throw new Error(`${phaseLabel}: main app PID ${pidBefore} unchanged after am crash (waited 20s)`);
    }
    if (!logcatCheck.hasJavaFatalForPid || !logcatCheck.hasAmCrashForPid) {
      throw new Error(
        `${phaseLabel}: main app PID ${pidBefore} unchanged after am crash (waited 20s; javaFatalForPid=${logcatCheck.hasJavaFatalForPid}, amCrashForPid=${logcatCheck.hasAmCrashForPid})`,
      );
    }
    logInfo(`${phaseLabel}: PID ${pidBefore} still alive after 20s with FATAL EXCEPTION + am_crash; forcing am force-stop ${PACKAGE_ID}`);
    adb(['shell', 'am', 'force-stop', PACKAGE_ID], { timeoutMs: 15_000 });
    await waitForAppSettle(1);
    pidAfter = getAppPid();
    if (pidAfter && pidAfter === pidBefore) {
      throw new Error(`${phaseLabel}: main app PID ${pidBefore} still alive after am force-stop`);
    }
    crashCompletion = 'am_crash+force_stop';
  }

  const completionSuffix = allowForceStopAfterAmCrash ? `, crashCompletion=${crashCompletion}` : '';
  return `alive=true, foreground=${fg.inForeground}, pidBefore=${pidBefore}, pidAfter=${pidAfter || 'gone'}, method=am_crash_pid, javaFatal=${logcatCheck.hasJavaFatalProcess}, nativeCrash=${logcatCheck.hasNativeCrash}${completionSuffix}`;
}

function forceStopAndStartApp() {
  adbAllowFail(['shell', 'am', 'force-stop', PACKAGE_ID]);
  coldStartApp();
}

function runTshark(pcapPath) {
  if (!existsSync(pcapPath)) {
    throw new Error(`Packet capture file missing: ${pcapPath}`);
  }
  return runCmd(
    'tshark',
    [
      '-r', pcapPath,
      '-Y', 'dns.qry.name || tls.handshake.extensions_server_name || http.host',
      '-T', 'fields',
      '-e', 'frame.time_epoch',
      '-e', 'dns.qry.name',
      '-e', 'tls.handshake.extensions_server_name',
      '-e', 'http.host',
    ],
    { timeoutMs: 60_000 },
  );
}

function inspectPcapStats(label, pcapPath) {
  if (!pcapPath || !existsSync(pcapPath)) {
    process.stdout.write(`\n[qa-pcap] === ${label} pcap missing (${pcapPath || 'unset'}) ===\n`);
    return { exists: false, fileBytes: 0, frames: null, bytes: null };
  }
  let fileBytes = 0;
  try {
    fileBytes = statSync(pcapPath).size;
  } catch {
    fileBytes = 0;
  }
  const ioStat = runCmdAllowFail('tshark', ['-r', pcapPath, '-q', '-z', 'io,stat,0'], { timeoutMs: 30_000 });
  const parsed = parsePcapIoStatSummary(ioStat.stdout);
  const capinfos = runCmdAllowFail('capinfos', ['-M', '-c', '-d', '-u', pcapPath], { timeoutMs: 15_000 });
  process.stdout.write(
    `\n[qa-pcap] === ${label} pcap stats: path=${pcapPath} sizeBytes=${fileBytes} frames=${parsed.frames ?? 'unknown'} ioBytes=${parsed.bytes ?? 'unknown'} ===\n`,
  );
  if (ioStat.stdout || ioStat.stderr) {
    process.stdout.write(`${(ioStat.stdout || ioStat.stderr).trim()}\n`);
  }
  if (capinfos.ok && capinfos.stdout.trim()) {
    process.stdout.write(`${capinfos.stdout.trim()}\n`);
  }
  return { exists: true, fileBytes, frames: parsed.frames, bytes: parsed.bytes };
}

async function cmdTestA() {
  const outDir = process.env.QA_OUT_DIR;
  const apkDir = process.env.APK_DIR;
  const offPr = process.env.OFF_PR || '1308';
  const offSha = process.env.OFF_SHA;
  if (!outDir || !apkDir || !offSha) throw new Error('QA_OUT_DIR, APK_DIR, OFF_SHA are required');
  mkdirSync(outDir, { recursive: true });

  const logcatPath = path.join(process.env.RUNNER_TEMP || os.tmpdir(), 'qa-logcat-a.txt');
  const logcatHandle = startBackgroundLogcat(logcatPath);

  const checks = [];
  let winAStart = Date.now() / 1000;
  let winALogStart = readLogcatLineCount(logcatPath) + 1;
  let winALogEnd = null;
  let winAPrinted = false;
  let winAAppPid = '';
  let winDLogStart = null;
  let winDLogEnd = null;
  let winDPrinted = false;
  const winDAppPids = [];
  let appUid = '';
  let uidNetstatsBefore = null;
  let uidNetstatsCapturedAfter = false;
  const state = {
    offPr,
    offSha,
    executionCompleted: false,
    failedPhase: null,
    testStartEpoch: winAStart,
    windows: {
      a_install_cold_start: [winAStart, null],
      b_selftest_before_crash: [null, null],
      c_crash_to_relaunch: [null, null],
      d_relaunch_wait: [null, null],
    },
    routeDevByWindow: {
      a_install_cold_start: '',
      b_selftest_before_crash: '',
      c_crash_to_relaunch: '',
      d_relaunch_wait: '',
    },
    observedAppPids: {
      winA: null,
      winD: [],
    },
    uidNetstats: null,
    filesListing: [],
    checks,
  };

  let currentPhase = 'test-a:init';
  try {
    currentPhase = 'test-a:network-preflight';
    assertEmulatorAlive(currentPhase);
    await ensureEmulatorEth0InternetReady('Test A', 90);
    emitPcapMarker(state, 'a-start');

    winAStart = Date.now() / 1000;
    winALogStart = readLogcatLineCount(logcatPath) + 1;
    state.testStartEpoch = winAStart;
    state.windows.a_install_cold_start[0] = winAStart;

    currentPhase = 'test-a:install';
    assertEmulatorAlive(currentPhase);
    const apkPath = findApkPath(apkDir, offSha);
    installFreshApk(apkPath);
    appUid = resolveAppUid();
    uidNetstatsBefore = captureAppUidNetstats(appUid);
    logInfo(`Test A resolved appUid=${appUid || 'unknown'} baseline netstats=${JSON.stringify(uidNetstatsBefore)}`);

    currentPhase = 'test-a:cold-start';
    assertEmulatorAlive(currentPhase);
    adbAllowFail(['shell', 'setprop', 'log.tag.FirebaseCrashlytics', 'DEBUG'], { timeoutMs: 10_000 });
    adbAllowFail(['shell', 'setprop', 'log.tag.FirebaseInstallations', 'DEBUG'], { timeoutMs: 10_000 });
    coldStartApp();
    await waitForAppSettle(3);
    state.routeDevByWindow.a_install_cold_start = probeDefaultRouteDev().dev || 'none';
    winAAppPid = resolveMainAppPid() || getAppPid();
    state.observedAppPids.winA = winAAppPid || null;
    checks.push({ id: 'a_install_launch', phase: 'Test A', name: 'Install & cold start (collection OFF)', status: 'PASS', details: `PR #${offPr} (${offSha.slice(0, 8)}, pid=${winAAppPid || 'unknown'}, route=${state.routeDevByWindow.a_install_cold_start})` });

    const winBStart = Date.now() / 1000;
    state.windows.a_install_cold_start[1] = winBStart;
    state.windows.b_selftest_before_crash[0] = winBStart;
    winALogEnd = readLogcatLineCount(logcatPath);
    printSdkLifecycleLogcatWindow({
      label: 'Test A window (a) install+cold-start',
      logcatPath,
      startLine: winALogStart,
      endLine: winALogEnd,
      appPids: winAAppPid ? [winAAppPid] : [],
    });
    winAPrinted = true;

    currentPhase = 'test-a:selftest';
    assertEmulatorAlive(currentPhase);
    const triggerInfo = await triggerSelfTest();
    state.routeDevByWindow.b_selftest_before_crash = probeDefaultRouteDev().dev || 'none';
    checks.push({ id: 'a_selftest_trigger', phase: 'Test A', name: 'Trigger Diagnostics self-test button', status: 'PASS', details: `Triggered via ${triggerInfo.method}` });

    await waitForAppSettle(6);
    const winCStart = Date.now() / 1000;
    state.windows.b_selftest_before_crash[1] = winCStart;
    state.windows.c_crash_to_relaunch[0] = winCStart;

    currentPhase = 'test-a:crash-relaunch';
    assertEmulatorAlive(currentPhase);
    const crashDetails = await triggerAndVerifyAppCrash({ phaseLabel: 'Test A', logcatPath });
    state.routeDevByWindow.c_crash_to_relaunch = probeDefaultRouteDev().dev || 'none';
    assertEmulatorAlive('test-a:relaunch');

    const winDStart = Date.now() / 1000;
    state.windows.c_crash_to_relaunch[1] = winDStart;
    state.windows.d_relaunch_wait[0] = winDStart;
    winDLogStart = readLogcatLineCount(logcatPath) + 1;

    coldStartApp();
    const relaunchPidInitial = resolveMainAppPid() || getAppPid();
    if (relaunchPidInitial) winDAppPids.push(relaunchPidInitial);
    const winDRouteInitial = probeDefaultRouteDev().dev || 'none';
    logInfo('Test A waiting ~90s after relaunch...');
    await waitForAppSettle(90);
    assertEmulatorAlive('test-a:post-wait');
    emitPcapMarker(state, 'a-end');
    const winDRoutePost = probeDefaultRouteDev().dev || 'none';
    state.routeDevByWindow.d_relaunch_wait = (winDRouteInitial === 'wlan0' || winDRoutePost === 'wlan0')
      ? 'wlan0'
      : (winDRoutePost !== 'none' ? winDRoutePost : winDRouteInitial);
    const relaunchPidPost = resolveMainAppPid() || getAppPid();
    if (relaunchPidPost && !winDAppPids.includes(relaunchPidPost)) winDAppPids.push(relaunchPidPost);
    state.observedAppPids.winD = [...winDAppPids];

    const winDEnd = Date.now() / 1000;
    state.windows.d_relaunch_wait[1] = winDEnd;
    winDLogEnd = readLogcatLineCount(logcatPath);
    printSdkLifecycleLogcatWindow({
      label: 'Test A window (d) relaunch+90s-wait',
      logcatPath,
      startLine: winDLogStart,
      endLine: winDLogEnd,
      appPids: winDAppPids,
    });
    winDPrinted = true;

    checks.push({ id: 'a_crash_relaunch', phase: 'Test A', name: 'am crash + relaunch + 90s wait', status: 'PASS', details: `${crashDetails}; completed 90s wait` });

    const uidNetstatsAfter = captureAppUidNetstats(appUid);
    state.uidNetstats = computeUidNetstatsDelta(uidNetstatsBefore, uidNetstatsAfter);
    uidNetstatsCapturedAfter = true;
    process.stdout.write(`\n[qa-net] === Test A per-UID netstats (uid=${appUid || 'unknown'}) ===\n${JSON.stringify(state.uidNetstats)}\n`);

    currentPhase = 'test-a:inspect-files';
    assertEmulatorAlive(currentPhase);
    const { lsListing, filePaths } = listAppFilesViaRunAs();
    state.filesListing = redactFileListing(lsListing);
    const reportCheck = assertNoCrashlyticsReports(filePaths);
    checks.push({
      id: 'a_no_report_files',
      phase: 'Test A',
      name: 'No Crashlytics report/event files on disk',
      status: reportCheck.ok ? 'PASS' : 'FAIL',
      details: reportCheck.ok
        ? `0 report/event files across ${state.filesListing.length} listed entries`
        : `Unexpected report paths: ${redactFileListing(reportCheck.foundReportPaths).join(', ')}`,
    });

    state.executionCompleted = true;
  } catch (err) {
    state.executionCompleted = false;
    state.failedPhase = currentPhase;
    logcatHandle.stop();
    printEmulatorFailureDiagnostics({ phase: currentPhase, reason: err.message, logcatPath });
    checks.push({
      id: 'a_emulator_error',
      phase: 'Test A',
      name: 'Test A emulator execution',
      status: 'FAIL',
      details: `${currentPhase}: ${err.message}`,
    });
    process.exitCode = 1;
  } finally {
    logcatHandle.stop();
    if (!uidNetstatsCapturedAfter && appUid) {
      const uidNetstatsAfter = captureAppUidNetstats(appUid);
      state.uidNetstats = computeUidNetstatsDelta(uidNetstatsBefore, uidNetstatsAfter);
      process.stdout.write(`\n[qa-net] === Test A per-UID netstats (partial/finally, uid=${appUid}) ===\n${JSON.stringify(state.uidNetstats)}\n`);
    }
    if (!winAPrinted) {
      printSdkLifecycleLogcatWindow({
        label: 'Test A window (a) install+cold-start',
        logcatPath,
        startLine: winALogStart,
        endLine: winALogEnd,
        appPids: winAAppPid ? [winAAppPid] : [],
      });
    }
    if (winDLogStart !== null && !winDPrinted) {
      printSdkLifecycleLogcatWindow({
        label: 'Test A window (d) relaunch+90s-wait',
        logcatPath,
        startLine: winDLogStart,
        endLine: winDLogEnd,
        appPids: winDAppPids,
      });
    }
    writeFileSync(path.join(outDir, 'test-a-emulator.json'), JSON.stringify(state, null, 2));
  }
}

function cmdVerifyA() {
  const outDir = process.env.QA_OUT_DIR;
  const pcapPath = process.env.PCAP_PATH;
  if (!outDir || !pcapPath) throw new Error('QA_OUT_DIR and PCAP_PATH are required');

  const emuPath = path.join(outDir, 'test-a-emulator.json');
  const emu = existsSync(emuPath)
    ? JSON.parse(readFileSync(emuPath, 'utf8'))
    : {
        offPr: process.env.OFF_PR || '1308',
        offSha: process.env.OFF_SHA || '',
        executionCompleted: false,
        testStartEpoch: 0,
        filesListing: [],
        checks: [{ id: 'a_missing_state', phase: 'Test A', name: 'Test A emulator state', status: 'FAIL', details: 'test-a-emulator.json missing' }],
      };

  const executionCompleted = emu.executionCompleted === true;
  let hostSummary = { hostCounts: {}, diagnosticsHosts: {}, totalEvents: 0 };
  let diagnosticsHostsByWindow = {};
  let internetHostsByWindow = {};

  inspectPcapStats('Test A', pcapPath);

  if (existsSync(pcapPath)) {
    try {
      const tsharkText = runTshark(pcapPath);
      const clockA = computePcapClockOffset(tsharkText, emu.pcapMarkers || []);
      const offA = clockA.offsetSec;
      logInfo(`Test A capture clock offset ${offA}s (markers found ${clockA.found}/${clockA.total})`);
      const unfilteredHostSummary = extractHostsFromCaptureText(tsharkText);
      hostSummary = extractHostsFromCaptureText(tsharkText, { minEpoch: emu.testStartEpoch + offA });
      logInfo(`Test A capture hosts: unfiltered=${JSON.stringify(unfilteredHostSummary.hostCounts)}, postStart=${JSON.stringify(hostSummary.hostCounts)}`);
      const hostSummaryByWindow = {};
      for (const [winKey, range] of Object.entries(emu.windows || {})) {
        if (!Array.isArray(range) || typeof range[0] !== 'number') continue;
        hostSummaryByWindow[winKey] = extractHostsFromCaptureText(tsharkText, {
          minEpoch: range[0] + offA,
          ...(typeof range[1] === 'number' ? { maxEpoch: range[1] + offA } : {}),
        });
      }
      const netEval = evaluateTestANetworkChecks({
        hostSummary,
        hostSummaryByWindow,
        routeDevByWindow: emu.routeDevByWindow || {},
        executionCompleted,
      });
      diagnosticsHostsByWindow = netEval.diagnosticsHostsByWindow;
      internetHostsByWindow = netEval.internetHostsByWindow;
      emu.checks.push(...netEval.checks);
    } catch (err) {
      emu.checks.push({
        id: 'a_network_verified',
        phase: 'Test A',
        name: 'Test A internet control (non-diagnostics host in windows a & d)',
        status: executionCompleted ? 'FAIL' : 'NOT_RUN',
        details: err.message,
      });
      emu.checks.push({
        id: 'a_no_diagnostics_network',
        phase: 'Test A',
        name: 'No Crashlytics/Installations DNS or TLS SNI',
        status: 'NOT_RUN',
        details: `NOT_RUN: pcap analysis error (${err.message})`,
      });
    }
  } else if (executionCompleted) {
    emu.checks.push({
      id: 'a_network_verified',
      phase: 'Test A',
      name: 'Test A internet control (non-diagnostics host in windows a & d)',
      status: 'FAIL',
      details: `Packet capture file missing: ${pcapPath}`,
    });
    emu.checks.push({
      id: 'a_no_diagnostics_network',
      phase: 'Test A',
      name: 'No Crashlytics/Installations DNS or TLS SNI',
      status: 'NOT_RUN',
      details: `NOT_RUN: packet capture file missing (${pcapPath})`,
    });
  }

  const finalizedChecks = finalizePhaseChecks({
    existingChecks: emu.checks,
    executionCompleted,
    expectedIds: EXPECTED_TEST_A_CHECK_IDS,
    incompleteReason: `Not run because Test A emulator execution did not complete${emu.failedPhase ? ` (failed at ${emu.failedPhase})` : ''}`,
  });

  const result = {
    ...emu,
    executionCompleted,
    checks: finalizedChecks,
    networkHostCounts: hostSummary.hostCounts,
    matchedDiagnosticsHosts: hostSummary.diagnosticsHosts,
    diagnosticsHostsByWindow,
    internetHostsByWindow,
  };
  writeFileSync(path.join(outDir, 'test-a-result.json'), JSON.stringify(result, null, 2));
}

async function cmdTestB() {
  const outDir = process.env.QA_OUT_DIR;
  const apkDir = process.env.APK_DIR;
  const onPr = process.env.ON_PR || '1373';
  const onSha = process.env.ON_SHA;
  if (!outDir || !apkDir || !onSha) throw new Error('QA_OUT_DIR, APK_DIR, ON_SHA are required');
  mkdirSync(outDir, { recursive: true });

  // adb root restarts adbd, which would end an already running background logcat (run 46660061502 lost the
  // crash-window lines). Switch to root first, then start logcat.
  const adbRootOk = await ensureAdbRoot();
  const logcatPath = path.join(process.env.RUNNER_TEMP || os.tmpdir(), 'qa-logcat-b.txt');
  const logcatHandle = startBackgroundLogcat(logcatPath);

  const checks = [];
  const state = {
    onPr,
    onSha,
    testBStartEpoch: Date.now() / 1000,
    executionCompleted: false,
    failedPhase: null,
    offlineStartEpoch: null,
    offlineEndEpoch: null,
    onlineStartEpoch: null,
    onlineEndEpoch: null,
    routeDevByWindow: {
      cold_start: '',
      offline: '',
      online: '',
    },
    offlineFilesListing: [],
    preRelaunchFilesListing: [],
    onlineFilesListing: [],
    allowlistedKeys: {},
    detectedEvents: { hasFatal: false, nonFatals: [] },
    checks,
  };

  let currentPhase = 'test-b:init';
  try {
    currentPhase = 'test-b:network-preflight';
    assertEmulatorAlive(currentPhase);
    await ensureEmulatorEth0InternetReady('Test B', 90);
    emitPcapMarker(state, 'b-start');
    state.testBStartEpoch = Date.now() / 1000;

    currentPhase = 'test-b:install';
    assertEmulatorAlive(currentPhase);
    const apkPath = findApkPath(apkDir, onSha);
    installFreshApk(apkPath);

    currentPhase = 'test-b:cold-start';
    assertEmulatorAlive(currentPhase);
    adbAllowFail(['shell', 'setprop', 'log.tag.FirebaseCrashlytics', 'DEBUG'], { timeoutMs: 10_000 });
    adbAllowFail(['shell', 'setprop', 'log.tag.FirebaseInstallations', 'DEBUG'], { timeoutMs: 10_000 });
    coldStartApp();
    // Wait ~10s after online cold start so Firebase startup transport traffic completes before disabling data.
    await waitForAppSettle(12);
    state.routeDevByWindow.cold_start = probeDefaultRouteDev().dev || 'none';
    checks.push({ id: 'b_install_cold_start', phase: 'Test B', name: 'Install & cold start (collection ON)', status: 'PASS', details: `PR #${onPr} (${onSha.slice(0, 8)}, route=${state.routeDevByWindow.cold_start})` });

    currentPhase = 'test-b:adb-root';
    if (!adbRootOk) throw new Error('adb root unavailable; cannot enforce a deterministic offline phase');

    currentPhase = 'test-b:offline-disable';
    assertEmulatorAlive(currentPhase);
    emitPcapMarker(state, 'b-pre-offline');
    setEmulatorNetwork(false);
    await waitForEmulatorNetworkDown('Test B', 30);
    state.routeDevByWindow.offline = probeDefaultRouteDev().dev || 'none';
    state.offlineStartEpoch = Date.now() / 1000;

    currentPhase = 'test-b:selftest';
    assertEmulatorAlive(currentPhase);
    const triggerInfo = await triggerSelfTest();
    await waitForAppSettle(6);

    currentPhase = 'test-b:offline-crash-relaunch';
    assertEmulatorAlive(currentPhase);
    const crashDetails = await triggerAndVerifyAppCrash({ phaseLabel: 'Test B', logcatPath });

    // Capture pre-relaunch snapshot before Crashlytics finalizes/moves open-sessions on relaunch.
    const preRelaunchListing = listAppFilesViaRunAs();
    state.preRelaunchFilesListing = redactFileListing(preRelaunchListing.lsListing);
    const preRelaunchFilesMap = readCrashlyticsFilesMap(preRelaunchListing.filePaths);

    assertEmulatorAlive('test-b:offline-relaunch');
    coldStartApp();
    await waitForAppSettle(15);

    checks.push({
      id: 'b_offline_selftest_crash',
      phase: 'Test B',
      name: 'Offline self-test, am crash, and offline relaunch',
      status: 'PASS',
      details: `Triggered via ${triggerInfo.method}; ${crashDetails}`,
    });

    currentPhase = 'test-b:inspect-offline-files';
    assertEmulatorAlive(currentPhase);
    const offlineListing = listAppFilesViaRunAs();
    state.offlineFilesListing = redactFileListing(offlineListing.lsListing);
    const postRelaunchFilesMap = readCrashlyticsFilesMap(offlineListing.filePaths);
    const combinedFilesMap = { ...preRelaunchFilesMap, ...postRelaunchFilesMap };
    const reportAudit = assertPendingOfflineReports({ filesMap: combinedFilesMap, expectedSha: onSha });

    state.allowlistedKeys = reportAudit.keyValidation.allowlistedKeys;
    state.detectedEvents = {
      hasFatal: reportAudit.hasFatal,
      nonFatals: reportAudit.detectedNonFatals,
    };

    const hasInspectedEventFiles = reportAudit.pendingReportFiles.length > 0;

    checks.push({
      id: 'b_offline_pending_reports',
      phase: 'Test B',
      name: 'Pending Crashlytics reports stored while offline',
      status: 'INFO',
      details: reportAudit.pendingFilesOk
        ? `${reportAudit.pendingReportFiles.length} pending report/event file(s) found`
        : 'No pending Crashlytics report/event files found on disk (authoritative check is Crashlytics console)',
    });

    checks.push({
      id: 'b_offline_custom_keys_allowlist',
      phase: 'Test B',
      name: 'On-device custom keys allowlist, channel=stage, exact source_sha',
      status: hasInspectedEventFiles ? (reportAudit.keyValidation.ok ? 'PASS' : 'FAIL') : 'INFO',
      details: !hasInspectedEventFiles
        ? 'No on-device event files inspected; deferred to Crashlytics console check'
        : (reportAudit.keyValidation.ok
            ? `Keys verified: ${Object.keys(reportAudit.keyValidation.allowlistedKeys).join(', ')}`
            : `disallowed=[${reportAudit.keyValidation.disallowedKeys.join(', ')}], channelOk=${reportAudit.keyValidation.channelOk}, shaOk=${reportAudit.keyValidation.shaOk}`),
    });

    checks.push({
      id: 'b_offline_no_pii',
      phase: 'Test B',
      name: 'On-device no email, JWT, URL, or self-test message text in reports',
      status: hasInspectedEventFiles ? (reportAudit.piiOk ? 'PASS' : 'FAIL') : 'INFO',
      details: !hasInspectedEventFiles
        ? 'No on-device event files inspected; deferred to Crashlytics console check'
        : (reportAudit.piiOk
            ? `Inspected ${reportAudit.inspectedFilesCount} Crashlytics file(s); 0 PII findings`
            : `Findings: ${reportAudit.piiFindings.map((f) => f.kind).join(', ')}`),
    });

    checks.push({
      id: 'b_offline_expected_codes',
      phase: 'Test B',
      name: 'On-device fatal + 3 non-fatal codes snapshot',
      status: 'INFO',
      details: `fatal=${reportAudit.hasFatal}, detected=[${reportAudit.detectedNonFatals.join(', ')}] (authoritative check is Crashlytics console)`,
    });

    currentPhase = 'test-b:offline-maintained';
    assertEmulatorAlive(currentPhase);
    const offlineEndProbe = isEmulatorOffline();
    state.offlineMaintained = offlineEndProbe.offline;
    checks.push({
      id: 'b_offline_maintained',
      phase: 'Test B',
      name: 'Offline phase maintained until going online',
      status: offlineEndProbe.offline ? 'PASS' : 'FAIL',
      details: offlineEndProbe.offline
        ? `DNS + HTTP still failing at end of offline phase (${offlineEndProbe.details})`
        : `offline_not_maintained: connectivity returned during the offline phase (${offlineEndProbe.details})`,
    });

    currentPhase = 'test-b:online-enable';
    assertEmulatorAlive(currentPhase);
    const boundaryEpoch = Date.now() / 1000;
    state.offlineEndEpoch = boundaryEpoch;
    state.onlineStartEpoch = boundaryEpoch;
    setEmulatorNetwork(true);
    for (let waited = 3; waited <= 30; waited += 3) {
      await waitForAppSettle(3);
      if (checkEmulatorEth0Connectivity().ready) {
        logInfo(`Test B online eth0 connectivity ready after ${waited}s`);
        emitPcapMarker(state, 'b-online');
        break;
      }
    }
    const onlineRoutePre = probeDefaultRouteDev().dev || 'none';
    assertEmulatorAlive('test-b:online-relaunch');
    forceStopAndStartApp();

    currentPhase = 'test-b:online-drain-poll';
    let drained = false;
    let latestOnline = listAppFilesViaRunAs();
    for (let elapsed = 0; elapsed < 180; elapsed += 10) {
      await waitForAppSettle(10);
      assertEmulatorAlive(`test-b:online-drain@${elapsed}s`);
      latestOnline = listAppFilesViaRunAs();
      const remaining = latestOnline.filePaths.filter(isCrashlyticsPendingReportFilePath);
      if (elapsed >= 10 && remaining.length === 0) {
        drained = true;
        await waitForAppSettle(10);
        break;
      }
    }
    const onlineRoutePost = probeDefaultRouteDev().dev || 'none';
    state.routeDevByWindow.online = (onlineRoutePre === 'wlan0' || onlineRoutePost === 'wlan0')
      ? 'wlan0'
      : (onlineRoutePost !== 'none' ? onlineRoutePost : onlineRoutePre);
    state.onlineFilesListing = redactFileListing(latestOnline.lsListing);
    state.onlineEndEpoch = Date.now() / 1000;

    const remainingPending = latestOnline.filePaths.filter(isCrashlyticsPendingReportFilePath);
    checks.push({
      id: 'b_online_reports_drained',
      phase: 'Test B',
      name: 'Pending report files drained after online relaunch',
      status: drained && remainingPending.length === 0 ? 'PASS' : 'FAIL',
      details: remainingPending.length === 0
        ? 'Pending Crashlytics report files drained within ~3 min'
        : `Remaining pending files: ${redactFileListing(remainingPending).join(', ')}`,
    });

    state.executionCompleted = true;
  } catch (err) {
    state.executionCompleted = false;
    state.failedPhase = currentPhase;
    logcatHandle.stop();
    printEmulatorFailureDiagnostics({ phase: currentPhase, reason: err.message, logcatPath });
    checks.push({
      id: 'b_emulator_error',
      phase: 'Test B',
      name: 'Test B emulator execution',
      status: 'FAIL',
      details: `${currentPhase}: ${err.message}`,
    });
    process.exitCode = 1;
  } finally {
    logcatHandle.stop();
    if (!state.onlineEndEpoch) state.onlineEndEpoch = Date.now() / 1000;
    writeFileSync(path.join(outDir, 'test-b-emulator.json'), JSON.stringify(state, null, 2));
  }
}

async function exchangeGoogleAccessToken(serviceAccount) {
  const tokenUri = serviceAccount.token_uri || 'https://oauth2.googleapis.com/token';
  const assertion = signServiceAccountJwt({
    clientEmail: serviceAccount.client_email,
    privateKey: serviceAccount.private_key,
    tokenUri,
    scope: 'https://www.googleapis.com/auth/cloud-platform',
  });
  const body = new URLSearchParams({
    grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
    assertion,
  });
  const response = await fetch(tokenUri, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  });
  if (!response.ok) {
    throw new Error(`OAuth token exchange failed with HTTP ${response.status}`);
  }
  const json = await response.json();
  if (!json?.access_token) {
    throw new Error('OAuth token response missing access_token');
  }
  return json.access_token;
}

async function crashlyticsApiGet(url, accessToken) {
  const response = await fetch(url, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: 'application/json',
    },
  });
  if (!response.ok) {
    throw new Error(`Crashlytics API HTTP ${response.status}`);
  }
  return response.json();
}

async function fetchConsoleEventsForWindow({ accessToken, startTimeIso, endTimeIso }) {
  const topIssuesUrl = new URL(`${CRASHLYTICS_BASE_URL}/reports/topIssues`);
  topIssuesUrl.searchParams.set('filter.interval.start_time', startTimeIso);
  topIssuesUrl.searchParams.set('filter.interval.end_time', endTimeIso);
  topIssuesUrl.searchParams.set('page_size', '50');

  const topIssues = await crashlyticsApiGet(topIssuesUrl.toString(), accessToken);
  const groups = Array.isArray(topIssues?.groups) ? topIssues.groups : [];
  const issuesById = new Map();
  const allEvents = [];

  for (const group of groups) {
    const issue = group?.issue;
    if (!issue?.id) continue;
    issuesById.set(issue.id, issue);

    let pageToken = '';
    for (let page = 0; page < 5; page += 1) {
      const eventsUrl = new URL(`${CRASHLYTICS_BASE_URL}/events`);
      eventsUrl.searchParams.set('filter.issue.id', issue.id);
      eventsUrl.searchParams.set('filter.interval.start_time', startTimeIso);
      eventsUrl.searchParams.set('filter.interval.end_time', endTimeIso);
      eventsUrl.searchParams.set('page_size', '50');
      if (pageToken) eventsUrl.searchParams.set('page_token', pageToken);

      const eventsPayload = await crashlyticsApiGet(eventsUrl.toString(), accessToken);
      const events = Array.isArray(eventsPayload?.events) ? eventsPayload.events : [];
      for (const ev of events) {
        allEvents.push({
          ...ev,
          issueId: issue.id,
          issue: { ...issue, ...(ev.issue || {}) },
        });
      }
      pageToken = eventsPayload?.nextPageToken || '';
      if (!pageToken) break;
    }
  }

  return { issuesById, allEvents };
}

async function pollCrashlyticsConsole({
  expectedIds,
  startTimeIso,
  incompleteCheckId,
  incompleteCheckPhase,
  emptyPayload,
  writeOut,
  evaluate,
  isReady,
  logLabel,
}) {
  const rawKey = process.env.FIREBASE_CRASHLYTICS_RO_KEY;
  if (!rawKey || !rawKey.trim()) {
    const checks = finalizePhaseChecks({
      existingChecks: [],
      executionCompleted: false,
      expectedIds,
      incompleteReason: 'FIREBASE_CRASHLYTICS_RO_KEY secret is missing',
    });
    writeOut({ ...emptyPayload, consoleCompleted: false, checks });
    process.exitCode = 1;
    return null;
  }

  let serviceAccount;
  try {
    serviceAccount = JSON.parse(rawKey);
  } catch {
    const checks = finalizePhaseChecks({
      existingChecks: [],
      executionCompleted: false,
      expectedIds,
      incompleteReason: 'FIREBASE_CRASHLYTICS_RO_KEY is not valid JSON',
    });
    writeOut({ ...emptyPayload, consoleCompleted: false, checks });
    process.exitCode = 1;
    return null;
  }

  const deadlineMs = Date.now() + 8 * 60 * 1000;
  let evaluation = evaluate([], new Map());

  try {
    const accessToken = await exchangeGoogleAccessToken(serviceAccount);
    serviceAccount = null;

    let poll = 0;
    while (true) {
      poll += 1;
      const endTimeIso = new Date().toISOString();
      const { issuesById, allEvents } = await fetchConsoleEventsForWindow({
        accessToken,
        startTimeIso,
        endTimeIso,
      });
      evaluation = evaluate(allEvents, issuesById);
      logInfo(logLabel(poll, issuesById.size, evaluation));

      if (isReady(evaluation) || Date.now() >= deadlineMs) {
        break;
      }
      await sleep(15_000);
    }
  } catch (err) {
    const checks = finalizePhaseChecks({
      existingChecks: [{
        id: incompleteCheckId,
        phase: incompleteCheckPhase,
        name: 'Crashlytics console API query',
        status: 'FAIL',
        details: err.message,
      }],
      executionCompleted: false,
      expectedIds,
      incompleteReason: `Console verification error: ${err.message}`,
    });
    writeOut({ ...emptyPayload, consoleCompleted: false, checks });
    process.exitCode = 1;
    return null;
  }

  return evaluation;
}

async function cmdVerifyConsole() {
  const outDir = process.env.QA_OUT_DIR;
  const onSha = process.env.ON_SHA;
  if (!outDir || !onSha) throw new Error('QA_OUT_DIR and ON_SHA are required');
  mkdirSync(outDir, { recursive: true });

  const bPath = path.join(outDir, 'test-b-emulator.json');
  const resB = existsSync(bPath) ? JSON.parse(readFileSync(bPath, 'utf8')) : null;
  const writeConsoleOut = (payload) => {
    writeFileSync(path.join(outDir, 'test-b-console.json'), JSON.stringify(payload, null, 2));
  };
  const emptyPayload = {
    matchedEventCount: 0,
    fatalCount: 0,
    nonFatalCodes: [],
    allowlistedKeys: {},
    issueSummaries: [],
  };

  if (!resB || resB.executionCompleted !== true) {
    const checks = finalizePhaseChecks({
      existingChecks: [],
      executionCompleted: false,
      expectedIds: EXPECTED_CONSOLE_CHECK_IDS,
      incompleteReason: 'Test B emulator execution did not complete',
    });
    writeConsoleOut({ consoleCompleted: false, checks, ...emptyPayload });
    process.exitCode = 1;
    return;
  }

  const testBStartMs = Math.floor((resB.testBStartEpoch || Date.now() / 1000) * 1000);
  const startTimeIso = new Date(testBStartMs).toISOString();
  const evaluation = await pollCrashlyticsConsole({
    expectedIds: EXPECTED_CONSOLE_CHECK_IDS,
    startTimeIso,
    incompleteCheckId: 'console_api_error',
    incompleteCheckPhase: 'Console',
    emptyPayload,
    writeOut: writeConsoleOut,
    evaluate: (allEvents, issuesById) => evaluateConsoleEvents({
      events: allEvents,
      issuesById,
      testBStartMs,
      expectedSha: onSha,
    }),
    isReady: (ev) => ev.fatalOk && ev.nonFatalsOk,
    logLabel: (poll, issuesCount, ev) => `Console poll #${poll}: issues=${issuesCount}, matchedEvents=${ev.matchedEventCount}, fatal=${ev.fatalCount}, nonFatals=[${ev.nonFatalCodes.join(', ')}]`,
  });
  if (!evaluation) return;

  const checks = [
    {
      id: 'console_fatal',
      phase: 'Console',
      name: 'Crashlytics console has FATAL CrashedByAdbException',
      status: evaluation.fatalOk ? 'PASS' : 'FAIL',
      details: evaluation.fatalOk
        ? `fatalCount=${evaluation.fatalCount} (CrashedByAdbException)`
        : `fatalCount=${evaluation.fatalCount} (expected >= 1 CrashedByAdbException FATAL)`,
    },
    {
      id: 'console_nonfatals',
      phase: 'Console',
      name: 'Crashlytics console has 3 expected non-fatal codes',
      status: evaluation.nonFatalsOk ? 'PASS' : 'FAIL',
      details: evaluation.nonFatalsOk
        ? `nonFatals=${evaluation.nonFatalCodes.join(', ')}`
        : `detected=[${evaluation.nonFatalCodes.join(', ')}], missing=[${evaluation.missingNonFatals.join(', ')}]`,
    },
    {
      id: 'console_keys_allowlist',
      phase: 'Console',
      name: 'Crashlytics console customKeys allowlist and channel=stage',
      status: evaluation.keyValidation.ok ? 'PASS' : 'FAIL',
      details: evaluation.keyValidation.ok
        ? `Keys verified across ${evaluation.matchedEventCount} event(s): ${Object.keys(evaluation.keyValidation.allowlistedKeys).join(', ')}`
        : `matchedEvents=${evaluation.matchedEventCount}, disallowed=[${evaluation.keyValidation.disallowedKeys.join(', ')}], channelOk=${evaluation.keyValidation.channelOk}, shaOk=${evaluation.keyValidation.shaOk}`,
    },
    {
      id: 'console_no_pii',
      phase: 'Console',
      name: 'Crashlytics console events contain no PII',
      status: evaluation.piiOk ? 'PASS' : 'FAIL',
      details: evaluation.piiOk
        ? `Scanned ${evaluation.matchedEventCount} event(s); 0 PII findings`
        : `matchedEvents=${evaluation.matchedEventCount}, findings=[${evaluation.piiFindings.map((f) => `${f.path}:${f.kind}`).join(', ')}]`,
    },
  ];

  writeConsoleOut({
    consoleCompleted: true,
    checks,
    matchedEventCount: evaluation.matchedEventCount,
    fatalCount: evaluation.fatalCount,
    nonFatalCodes: evaluation.nonFatalCodes,
    allowlistedKeys: evaluation.keyValidation.allowlistedKeys,
    issueSummaries: evaluation.issueSummaries,
  });

  if (checks.some((c) => c.status !== 'PASS')) {
    process.exitCode = 1;
  }
}

function cmdVerifyBAndReport() {
  const outDir = process.env.QA_OUT_DIR;
  const pcapPath = process.env.PCAP_PATH;
  const summaryFile = process.env.GITHUB_STEP_SUMMARY;
  if (!outDir) throw new Error('QA_OUT_DIR is required');
  mkdirSync(outDir, { recursive: true });

  const aPath = path.join(outDir, 'test-a-result.json');
  const bPath = path.join(outDir, 'test-b-emulator.json');
  const cPath = path.join(outDir, 'test-b-console.json');

  const resA = existsSync(aPath)
    ? JSON.parse(readFileSync(aPath, 'utf8'))
    : {
        offPr: process.env.OFF_PR || '1308',
        offSha: process.env.OFF_SHA || '',
        executionCompleted: false,
        filesListing: [],
        networkHostCounts: {},
        matchedDiagnosticsHosts: {},
        checks: finalizePhaseChecks({
          existingChecks: [{ id: 'a_missing_result', phase: 'Test A', name: 'Test A result', status: 'FAIL', details: 'test-a-result.json missing' }],
          executionCompleted: false,
          expectedIds: EXPECTED_TEST_A_CHECK_IDS,
          incompleteReason: 'Test A result file missing',
        }),
      };

  const resB = existsSync(bPath)
    ? JSON.parse(readFileSync(bPath, 'utf8'))
    : {
        onPr: process.env.ON_PR || '1373',
        onSha: process.env.ON_SHA || '',
        executionCompleted: false,
        offlineFilesListing: [],
        onlineFilesListing: [],
        allowlistedKeys: {},
        detectedEvents: {},
        checks: [{ id: 'b_missing_result', phase: 'Test B', name: 'Test B result', status: 'FAIL', details: 'test-b-emulator.json missing' }],
      };

  const bCompleted = resB.executionCompleted === true;
  let offlineNet = { hostCounts: {}, diagnosticsHosts: {}, totalEvents: 0 };
  let onlineNet = { hostCounts: {}, diagnosticsHosts: {}, totalEvents: 0 };
  let onlineInternetHosts = {};

  if (pcapPath) {
    inspectPcapStats('Test B', pcapPath);
  }

  if (pcapPath && existsSync(pcapPath)) {
    try {
      const tsharkText = runTshark(pcapPath);
      const clockB = computePcapClockOffset(tsharkText, resB.pcapMarkers || []);
      const offB = clockB.offsetSec;
      logInfo(`Test B capture clock offset ${offB}s (markers found ${clockB.found}/${clockB.total})`);
      const offlineEnd = typeof resB.offlineEndEpoch === 'number' ? resB.offlineEndEpoch : resB.onlineStartEpoch;
      const hasOfflineRange = typeof resB.offlineStartEpoch === 'number' && typeof offlineEnd === 'number';
      if (hasOfflineRange) {
        offlineNet = extractHostsFromCaptureText(tsharkText, {
          minEpoch: resB.offlineStartEpoch + offB,
          maxEpoch: offlineEnd + offB,
        });
      }

      const hasOnlineRange = typeof resB.onlineStartEpoch === 'number';
      if (hasOnlineRange) {
        onlineNet = extractHostsFromCaptureText(tsharkText, {
          minEpoch: resB.onlineStartEpoch + offB,
          maxEpoch: (resB.onlineEndEpoch || Date.now() / 1000) + 5 + offB,
        });
      }

      const netBEval = evaluateTestBNetworkChecks({
        offlineNet,
        onlineNet,
        routeDevByWindow: resB.routeDevByWindow || {},
        hasOfflineRange,
        hasOnlineRange,
        executionCompleted: bCompleted,
        offlineMaintained: resB.offlineMaintained !== false,
      });
      onlineInternetHosts = netBEval.onlineInternetHosts;
      resB.checks.push(...netBEval.checks);
    } catch (err) {
      resB.checks.push({
        id: 'b_pcap_error',
        phase: 'Test B',
        name: 'Analyze Test B pcap',
        status: bCompleted ? 'FAIL' : 'NOT_RUN',
        details: err.message,
      });
    }
  } else if (bCompleted) {
    resB.checks.push({
      id: 'b_pcap_missing',
      phase: 'Test B',
      name: 'Test B pcap present',
      status: 'FAIL',
      details: `Missing pcap: ${pcapPath || '(unset)'}`,
    });
  }

  const finalizedBChecks = finalizePhaseChecks({
    existingChecks: resB.checks,
    executionCompleted: bCompleted,
    expectedIds: EXPECTED_TEST_B_CHECK_IDS,
    incompleteReason: `Not run because Test B emulator execution did not complete${resB.failedPhase ? ` (failed at ${resB.failedPhase})` : ''}`,
  });

  const resConsole = existsSync(cPath)
    ? JSON.parse(readFileSync(cPath, 'utf8'))
    : {
        consoleCompleted: false,
        matchedEventCount: 0,
        fatalCount: 0,
        nonFatalCodes: [],
        allowlistedKeys: {},
        issueSummaries: [],
        checks: finalizePhaseChecks({
          existingChecks: [],
          executionCompleted: false,
          expectedIds: EXPECTED_CONSOLE_CHECK_IDS,
          incompleteReason: 'Crashlytics console verification step did not run',
        }),
      };

  const finalizedConsoleChecks = finalizePhaseChecks({
    existingChecks: resConsole.checks || [],
    executionCompleted: resConsole.consoleCompleted === true,
    expectedIds: EXPECTED_CONSOLE_CHECK_IDS,
    incompleteReason: 'Crashlytics console verification did not complete',
  });

  const allChecks = [...(resA.checks || []), ...finalizedBChecks, ...finalizedConsoleChecks];
  const overallStatus = evaluateOverallStatus(allChecks, EXPECTED_ALL_CHECK_IDS);
  const summary = {
    generatedAt: new Date().toISOString(),
    offPr: resA.offPr || process.env.OFF_PR || '1308',
    offSha: resA.offSha || process.env.OFF_SHA || '',
    offRunId: process.env.OFF_RUN_ID || '',
    onPr: resB.onPr || process.env.ON_PR || '1373',
    onSha: resB.onSha || process.env.ON_SHA || '',
    onRunId: process.env.ON_RUN_ID || '',
    overallStatus,
    checks: allChecks,
    testA: {
      filesListing: redactFileListing(resA.filesListing || []),
      networkHostCounts: resA.networkHostCounts || {},
      matchedDiagnosticsHosts: resA.matchedDiagnosticsHosts || {},
      diagnosticsHostsByWindow: resA.diagnosticsHostsByWindow || {},
      internetHostsByWindow: resA.internetHostsByWindow || {},
      routeDevByWindow: resA.routeDevByWindow || {},
      uidNetstats: resA.uidNetstats || null,
    },
    testB: {
      preRelaunchFilesListing: redactFileListing(resB.preRelaunchFilesListing || []),
      offlineFilesListing: redactFileListing(resB.offlineFilesListing || []),
      onlineFilesListing: redactFileListing(resB.onlineFilesListing || []),
      allowlistedKeys: resB.allowlistedKeys || {},
      detectedEvents: resB.detectedEvents || {},
      offlineNetworkHostCounts: offlineNet.hostCounts,
      offlineDiagnosticsHosts: offlineNet.diagnosticsHosts,
      onlineNetworkHostCounts: onlineNet.hostCounts,
      onlineDiagnosticsHosts: onlineNet.diagnosticsHosts,
      onlineInternetHosts,
      routeDevByWindow: resB.routeDevByWindow || {},
    },
    console: {
      matchedEventCount: resConsole.matchedEventCount ?? 0,
      fatalCount: resConsole.fatalCount ?? 0,
      nonFatalCodes: resConsole.nonFatalCodes || [],
      allowlistedKeys: resConsole.allowlistedKeys || {},
      issueSummaries: resConsole.issueSummaries || [],
    },
  };

  const md = formatStepSummaryMarkdown(summary);
  writeFileSync(path.join(outDir, 'summary.json'), JSON.stringify(summary, null, 2));
  writeFileSync(path.join(outDir, 'summary.md'), md);

  if (summaryFile) {
    appendFileSync(summaryFile, `${md}\n`, 'utf8');
  }
  process.stdout.write(`${md}\n`);

  if (summary.overallStatus !== 'PASS') {
    process.exitCode = 1;
  }
}

function readLogcatWindow(logcatPath, startLine, endLine) {
  if (!logcatPath || !existsSync(logcatPath)) return '';
  try {
    const allLines = readFileSync(logcatPath, 'utf8').split(/\r?\n/);
    const from = Math.max(0, (startLine || 1) - 1);
    const to = typeof endLine === 'number' && endLine >= from ? endLine : allLines.length;
    return allLines.slice(from, to).join('\n');
  } catch {
    return '';
  }
}

function measureEmulatorClockOffsetMs() {
  const hostBefore = Date.now();
  const res = adbAllowFail(['shell', 'date', '+%s'], { timeoutMs: 5_000 });
  const hostAfter = Date.now();
  if (!res.ok) return 0;
  const sec = Number(String(res.stdout || '').trim());
  if (!Number.isFinite(sec)) return 0;
  const hostMidSec = (hostBefore + hostAfter) / 2000;
  return Math.round((sec - hostMidSec) * 1000);
}

async function cmdTestC() {
  const outDir = process.env.QA_OUT_DIR;
  const apkDir = process.env.APK_DIR;
  const gatePr = process.env.GATE_PR || '0';
  const gateSha = process.env.GATE_SHA;
  if (!outDir || !apkDir || !gateSha) throw new Error('QA_OUT_DIR, APK_DIR, GATE_SHA are required');
  mkdirSync(outDir, { recursive: true });

  const logcatPath = path.join(process.env.RUNNER_TEMP || os.tmpdir(), 'qa-logcat-c.txt');
  const logcatHandle = startBackgroundLogcat(logcatPath);

  const checks = [];
  const state = {
    gatePr,
    gateSha,
    executionCompleted: false,
    failedPhase: null,
    emulatorClockOffsetMs: 0,
    staticManifest: {
      tool: '',
      hasFirebaseInitProvider: null,
      crashlyticsCollectionEnabled: null,
    },
    testCStartEpoch: Date.now() / 1000,
    preStartEpoch: null,
    preCrashEpoch: null,
    preCrashTimestampIso: '',
    preEndEpoch: null,
    consentStartEpoch: null,
    consentGrantedTimestampIso: '',
    postStartEpoch: null,
    postEndEpoch: null,
    preWindows: {
      pre_install_cold_start: [null, null],
      pre_selftest_before_crash: [null, null],
      pre_crash_to_relaunch: [null, null],
      pre_relaunch_wait: [null, null],
    },
    routeDevByWindow: {
      pre_install_cold_start: '',
      pre_selftest_before_crash: '',
      pre_crash_to_relaunch: '',
      pre_relaunch_wait: '',
      post_consent_to_upload: '',
    },
    observedAppPids: {
      pre: [],
      post: [],
      postRelaunch: [],
    },
    preFileCategories: { totalRedactedEntries: 0, rootCounts: {}, redactedEntries: [] },
    preForbiddenFileCategories: {},
    postMatchedFileCategories: {},
    postMatchedFileCount: 0,
    postDrainFileCategories: { totalRedactedEntries: 0, rootCounts: {}, redactedEntries: [] },
    pcapMarkers: [],
    checks,
  };

  let preLogStart = null;
  let preLogEnd = null;
  let preLogPrinted = false;
  let postRelaunchLogStart = null;
  let postRelaunchLogEnd = null;
  let postLogPrinted = false;
  let currentPhase = 'test-c:init';

  try {
    currentPhase = 'test-c:static-manifest';
    const apkPath = findApkPath(apkDir, gateSha);
    const dumped = dumpApkMergedManifest(apkPath);
    const manifestCheck = inspectMergedManifestForFirebaseInit(dumped.text);
    state.staticManifest = {
      tool: dumped.tool,
      hasFirebaseInitProvider: manifestCheck.hasFirebaseInitProvider,
      crashlyticsCollectionEnabled: manifestCheck.crashlyticsCollectionEnabled,
    };
    checks.push({
      id: 'c_static_no_firebase_init_provider',
      phase: 'Test C Static',
      name: 'Merged manifest has no FirebaseInitProvider',
      status: manifestCheck.ok ? 'PASS' : 'FAIL',
      details: manifestCheck.ok
        ? `tool=${dumped.tool}, FirebaseInitProvider absent, firebase_crashlytics_collection_enabled=${manifestCheck.crashlyticsCollectionEnabled ?? 'unset'}`
        : `tool=${dumped.tool}, reason=${manifestCheck.reason}, matches=[${manifestCheck.providerMatches.join('; ').slice(0, 200)}]`,
    });
    if (!manifestCheck.ok) {
      throw new Error(`Static manifest check failed: ${manifestCheck.reason}`);
    }

    currentPhase = 'test-c:network-preflight';
    assertEmulatorAlive(currentPhase);
    const hideDialogsRes = adbAllowFail(['shell', 'settings', 'put', 'global', 'hide_error_dialogs', '1'], { timeoutMs: 10_000 });
    logInfo(`Test C settings put global hide_error_dialogs 1 ok=${hideDialogsRes.ok}${hideDialogsRes.stderr ? ` err=${hideDialogsRes.stderr.trim()}` : ''}`);
    await ensureEmulatorEth0InternetReady('Test C', 90);
    state.emulatorClockOffsetMs = measureEmulatorClockOffsetMs();
    logInfo(`Test C emulator clock offset: ${state.emulatorClockOffsetMs}ms`);
    emitPcapMarker(state, 'c-start');

    const preWinAStart = Date.now() / 1000;
    state.testCStartEpoch = preWinAStart;
    state.preStartEpoch = preWinAStart;
    state.preWindows.pre_install_cold_start[0] = preWinAStart;
    preLogStart = readLogcatLineCount(logcatPath) + 1;

    currentPhase = 'test-c:pre-install';
    assertEmulatorAlive(currentPhase);
    installFreshApk(apkPath);

    currentPhase = 'test-c:pre-cold-start';
    assertEmulatorAlive(currentPhase);
    adbAllowFail(['shell', 'setprop', 'log.tag.FirebaseCrashlytics', 'DEBUG'], { timeoutMs: 10_000 });
    adbAllowFail(['shell', 'setprop', 'log.tag.FirebaseInstallations', 'DEBUG'], { timeoutMs: 10_000 });
    adbAllowFail(['shell', 'setprop', 'log.tag.FirebaseSessions', 'DEBUG'], { timeoutMs: 10_000 });
    adbAllowFail(['shell', 'setprop', 'log.tag.PokerDiagnostics', 'DEBUG'], { timeoutMs: 10_000 });
    coldStartApp();
    await waitForAppSettle(5);
    state.routeDevByWindow.pre_install_cold_start = probeDefaultRouteDev().dev || 'none';
    const prePid1 = resolveMainAppPid() || getAppPid();
    if (prePid1) state.observedAppPids.pre.push(prePid1);

    currentPhase = 'test-c:pre-get-consent';
    const preConsent = await callPokerDiagnosticsQaViaCdp('getConsent');
    const preConsentOk = Boolean(
      preConsent
      && preConsent.granted === false
      && preConsent.firebaseInitialized === false,
    );
    checks.push({
      id: 'c_pre_install_consent_false',
      phase: 'Test C PRE',
      name: 'PRE install, cold start & getConsent()=false',
      status: preConsentOk ? 'PASS' : 'FAIL',
      details: `PR #${gatePr} (${gateSha.slice(0, 8)}, pid=${prePid1 || 'unknown'}, route=${state.routeDevByWindow.pre_install_cold_start}, getConsent=${JSON.stringify(preConsent)})`,
    });
    if (!preConsentOk) {
      throw new Error(`Expected getConsent()={granted:false,firebaseInitialized:false}, got ${JSON.stringify(preConsent)}`);
    }

    const preWinBStart = Date.now() / 1000;
    state.preWindows.pre_install_cold_start[1] = preWinBStart;
    state.preWindows.pre_selftest_before_crash[0] = preWinBStart;

    currentPhase = 'test-c:pre-selftest';
    assertEmulatorAlive(currentPhase);
    const preTriggerInfo = await triggerSelfTest();
    state.routeDevByWindow.pre_selftest_before_crash = probeDefaultRouteDev().dev || 'none';
    await waitForAppSettle(6);

    const preWinCStart = Date.now() / 1000;
    state.preWindows.pre_selftest_before_crash[1] = preWinCStart;
    state.preWindows.pre_crash_to_relaunch[0] = preWinCStart;
    state.preCrashEpoch = preWinCStart;
    state.preCrashTimestampIso = new Date(Math.floor(preWinCStart * 1000)).toISOString();

    currentPhase = 'test-c:pre-crash-relaunch';
    assertEmulatorAlive(currentPhase);
    const preCrashDetails = await triggerAndVerifyAppCrash({
      phaseLabel: 'Test C PRE',
      logcatPath,
      allowForceStopAfterAmCrash: true,
    });
    state.routeDevByWindow.pre_crash_to_relaunch = probeDefaultRouteDev().dev || 'none';
    assertEmulatorAlive('test-c:pre-relaunch');

    const preWinDStart = Date.now() / 1000;
    state.preWindows.pre_crash_to_relaunch[1] = preWinDStart;
    state.preWindows.pre_relaunch_wait[0] = preWinDStart;

    coldStartApp();
    const prePid2Initial = resolveMainAppPid() || getAppPid();
    if (prePid2Initial && !state.observedAppPids.pre.includes(prePid2Initial)) {
      state.observedAppPids.pre.push(prePid2Initial);
    }
    const preWinDRouteInitial = probeDefaultRouteDev().dev || 'none';
    logInfo('Test C PRE waiting ~90s after relaunch...');
    await waitForAppSettle(90);
    assertEmulatorAlive('test-c:pre-post-wait');
    emitPcapMarker(state, 'c-pre-end');
    const preWinDRoutePost = probeDefaultRouteDev().dev || 'none';
    state.routeDevByWindow.pre_relaunch_wait = (preWinDRouteInitial === 'wlan0' || preWinDRoutePost === 'wlan0')
      ? 'wlan0'
      : (preWinDRoutePost !== 'none' ? preWinDRoutePost : preWinDRouteInitial);
    const prePid2Post = resolveMainAppPid() || getAppPid();
    if (prePid2Post && !state.observedAppPids.pre.includes(prePid2Post)) {
      state.observedAppPids.pre.push(prePid2Post);
    }

    const preEnd = Date.now() / 1000;
    state.preWindows.pre_relaunch_wait[1] = preEnd;
    state.preEndEpoch = preEnd;
    preLogEnd = readLogcatLineCount(logcatPath);

    checks.push({
      id: 'c_pre_selftest_crash_relaunch',
      phase: 'Test C PRE',
      name: 'PRE self-test, am crash, relaunch & 90s observe',
      status: 'PASS',
      details: `Triggered via ${preTriggerInfo.method}; ${preCrashDetails}; crashAt=${state.preCrashTimestampIso}; completed 90s wait`,
    });

    currentPhase = 'test-c:pre-inspect-files';
    assertEmulatorAlive(currentPhase);
    const preAllDataPaths = listFullAppDataDirViaRunAs();
    state.preFileCategories = summarizeAppDataCategories(preAllDataPaths);
    const preForbidden = matchForbiddenPreConsentPaths(preAllDataPaths);
    state.preForbiddenFileCategories = preForbidden.categoryCounts;
    checks.push({
      id: 'c_pre_no_forbidden_files',
      phase: 'Test C PRE',
      name: 'PRE app data dir has zero Firebase/Crashlytics files',
      status: preForbidden.ok ? 'PASS' : 'FAIL',
      details: preForbidden.ok
        ? `0 forbidden files across ${preAllDataPaths.length} entries (roots=${JSON.stringify(state.preFileCategories.rootCounts)})`
        : `Forbidden categories=${JSON.stringify(preForbidden.categoryCounts)}, paths=${preForbidden.redactedMatchedPaths.slice(0, 10).join(', ')}`,
    });

    currentPhase = 'test-c:pre-inspect-logcat';
    const preLogText = readLogcatWindow(logcatPath, preLogStart, preLogEnd);
    const preLogEval = evaluateTestCPreLogcat(preLogText, state.observedAppPids.pre);
    printSdkLifecycleLogcatWindow({
      label: 'Test C PRE full window',
      logcatPath,
      startLine: preLogStart,
      endLine: preLogEnd,
      appPids: state.observedAppPids.pre,
    });
    preLogPrinted = true;
    checks.push({
      id: 'c_pre_logcat_skipped',
      phase: 'Test C PRE',
      name: 'PRE logcat consent=false firebase=skipped & no Firebase init',
      status: preLogEval.ok ? 'PASS' : 'FAIL',
      details: preLogEval.ok
        ? `consent=false firebase=skipped matched (${preLogEval.skippedLines.length} line(s)); 0 FirebaseApp/FirebaseCrashlytics init lines for pids [${state.observedAppPids.pre.join(',')}]`
        : `reason=${preLogEval.reason}, hasSkipped=${preLogEval.hasConsentSkipped}, forbiddenLines=${preLogEval.forbiddenInitLines.length}, pids=[${state.observedAppPids.pre.join(',')}]`,
    });

    currentPhase = 'test-c:post-preflight';
    assertEmulatorAlive(currentPhase);
    await ensureEmulatorEth0InternetReady('Test C POST', 30);
    emitPcapMarker(state, 'c-post-start');

    const consentStart = Date.now() / 1000;
    state.consentStartEpoch = consentStart;
    state.postStartEpoch = consentStart;
    state.consentGrantedTimestampIso = new Date(Math.floor(consentStart * 1000)).toISOString();

    currentPhase = 'test-c:post-set-consent';
    const postConsent = await callPokerDiagnosticsQaViaCdp('setConsent', { granted: true });
    const postConsentOk = Boolean(
      postConsent
      && postConsent.granted === true
      && postConsent.firebaseInitialized === true,
    );
    checks.push({
      id: 'c_post_set_consent_true',
      phase: 'Test C POST',
      name: 'POST setConsent({granted:true}) resolves initialized=true',
      status: postConsentOk ? 'PASS' : 'FAIL',
      details: `setConsent(${JSON.stringify({ granted: true })}) -> ${JSON.stringify(postConsent)}`,
    });
    if (!postConsentOk) {
      throw new Error(`Expected setConsent({granted:true})={granted:true,firebaseInitialized:true}, got ${JSON.stringify(postConsent)}`);
    }

    const postPidInitial = resolveMainAppPid() || getAppPid();
    if (postPidInitial) state.observedAppPids.post.push(postPidInitial);
    await waitForAppSettle(5);

    currentPhase = 'test-c:post-inspect-files';
    let postFilePaths = listFullAppDataDirViaRunAs();
    let postFileMatch = matchForbiddenPreConsentPaths(postFilePaths);

    currentPhase = 'test-c:post-selftest';
    assertEmulatorAlive(currentPhase);
    const postTriggerInfo = await triggerSelfTest();
    await waitForAppSettle(6);

    if (postFileMatch.ok) {
      postFilePaths = listFullAppDataDirViaRunAs();
      postFileMatch = matchForbiddenPreConsentPaths(postFilePaths);
    }
    state.postMatchedFileCategories = postFileMatch.categoryCounts;
    state.postMatchedFileCount = postFileMatch.redactedMatchedPaths.length;
    checks.push({
      id: 'c_post_files_present',
      phase: 'Test C POST',
      name: 'POST app data dir finds Firebase/Crashlytics files',
      status: !postFileMatch.ok ? 'PASS' : 'FAIL',
      details: !postFileMatch.ok
        ? `Positive file control matched ${postFileMatch.redactedMatchedPaths.length} redacted path(s): categories=${JSON.stringify(postFileMatch.categoryCounts)}`
        : `Positive file control failed: 0 Firebase/Crashlytics files found across ${postFilePaths.length} entries`,
    });

    currentPhase = 'test-c:post-crash-relaunch';
    assertEmulatorAlive(currentPhase);
    const postCrashDetails = await triggerAndVerifyAppCrash({
      phaseLabel: 'Test C POST',
      logcatPath,
      allowForceStopAfterAmCrash: true,
    });
    assertEmulatorAlive('test-c:post-relaunch');
    postRelaunchLogStart = readLogcatLineCount(logcatPath) + 1;

    coldStartApp();
    const postRelaunchPidInitial = resolveMainAppPid() || getAppPid();
    if (postRelaunchPidInitial) {
      state.observedAppPids.postRelaunch.push(postRelaunchPidInitial);
      if (!state.observedAppPids.post.includes(postRelaunchPidInitial)) {
        state.observedAppPids.post.push(postRelaunchPidInitial);
      }
    }
    const postRoutePre = probeDefaultRouteDev().dev || 'none';

    currentPhase = 'test-c:post-upload-wait';
    let latestPostPaths = listFullAppDataDirViaRunAs();
    for (let elapsed = 0; elapsed < 180; elapsed += 10) {
      await waitForAppSettle(10);
      assertEmulatorAlive(`test-c:post-upload@${elapsed}s`);
      latestPostPaths = listFullAppDataDirViaRunAs();
      const remaining = latestPostPaths.filter(isCrashlyticsPendingReportFilePath);
      if (elapsed >= 20 && remaining.length === 0) {
        await waitForAppSettle(10);
        break;
      }
    }
    const postRoutePost = probeDefaultRouteDev().dev || 'none';
    state.routeDevByWindow.post_consent_to_upload = (postRoutePre === 'wlan0' || postRoutePost === 'wlan0')
      ? 'wlan0'
      : (postRoutePost !== 'none' ? postRoutePost : postRoutePre);
    emitPcapMarker(state, 'c-post-end');

    const postRelaunchPidPost = resolveMainAppPid() || getAppPid();
    if (postRelaunchPidPost && !state.observedAppPids.postRelaunch.includes(postRelaunchPidPost)) {
      state.observedAppPids.postRelaunch.push(postRelaunchPidPost);
      if (!state.observedAppPids.post.includes(postRelaunchPidPost)) {
        state.observedAppPids.post.push(postRelaunchPidPost);
      }
    }
    state.postDrainFileCategories = summarizeAppDataCategories(latestPostPaths);
    state.postEndEpoch = Date.now() / 1000;
    postRelaunchLogEnd = readLogcatLineCount(logcatPath);

    const remainingPendingPost = latestPostPaths.filter(isCrashlyticsPendingReportFilePath);
    checks.push({
      id: 'c_post_selftest_crash_relaunch',
      phase: 'Test C POST',
      name: 'POST self-test, am crash, relaunch & upload wait',
      status: remainingPendingPost.length === 0 ? 'PASS' : 'FAIL',
      details: remainingPendingPost.length === 0
        ? `Triggered via ${postTriggerInfo.method}; ${postCrashDetails}; pending files drained`
        : `Triggered via ${postTriggerInfo.method}; ${postCrashDetails}; remaining pending=[${redactFileListing(remainingPendingPost).join(', ')}]`,
    });

    currentPhase = 'test-c:post-inspect-logcat';
    const postRelaunchLogText = readLogcatWindow(logcatPath, postRelaunchLogStart, postRelaunchLogEnd);
    const postLogEval = evaluateTestCPostLogcat(postRelaunchLogText, state.observedAppPids.postRelaunch);
    printSdkLifecycleLogcatWindow({
      label: 'Test C POST relaunch window',
      logcatPath,
      startLine: postRelaunchLogStart,
      endLine: postRelaunchLogEnd,
      appPids: state.observedAppPids.postRelaunch,
    });
    postLogPrinted = true;
    checks.push({
      id: 'c_post_logcat_initialized',
      phase: 'Test C POST',
      name: 'POST relaunch logcat consent=true firebase=initialized',
      status: postLogEval.ok ? 'PASS' : 'FAIL',
      details: postLogEval.ok
        ? `consent=true firebase=initialized matched (${postLogEval.initializedLines.length} line(s)) for relaunch pids [${state.observedAppPids.postRelaunch.join(',')}]`
        : `reason=${postLogEval.reason} for relaunch pids [${state.observedAppPids.postRelaunch.join(',')}]`,
    });

    state.executionCompleted = true;
  } catch (err) {
    state.executionCompleted = false;
    state.failedPhase = currentPhase;
    logcatHandle.stop();
    if (currentPhase !== 'test-c:static-manifest') {
      printEmulatorFailureDiagnostics({ phase: currentPhase, reason: err.message, logcatPath });
    }
    checks.push({
      id: 'c_emulator_error',
      phase: 'Test C',
      name: 'Test C execution',
      status: 'FAIL',
      details: `${currentPhase}: ${err.message}`,
    });
    process.exitCode = 1;
  } finally {
    logcatHandle.stop();
    if (preLogStart !== null && !preLogPrinted) {
      printSdkLifecycleLogcatWindow({
        label: 'Test C PRE partial window',
        logcatPath,
        startLine: preLogStart,
        endLine: preLogEnd,
        appPids: state.observedAppPids.pre,
      });
    }
    if (postRelaunchLogStart !== null && !postLogPrinted) {
      printSdkLifecycleLogcatWindow({
        label: 'Test C POST relaunch partial window',
        logcatPath,
        startLine: postRelaunchLogStart,
        endLine: postRelaunchLogEnd,
        appPids: state.observedAppPids.postRelaunch,
      });
    }
    if (!state.postEndEpoch) state.postEndEpoch = Date.now() / 1000;
    writeFileSync(path.join(outDir, 'test-c-emulator.json'), JSON.stringify(state, null, 2));
  }
}

async function cmdVerifyConsoleC() {
  const outDir = process.env.QA_OUT_DIR;
  const gateSha = process.env.GATE_SHA;
  if (!outDir || !gateSha) throw new Error('QA_OUT_DIR and GATE_SHA are required');
  mkdirSync(outDir, { recursive: true });

  const cEmuPath = path.join(outDir, 'test-c-emulator.json');
  const resC = existsSync(cEmuPath) ? JSON.parse(readFileSync(cEmuPath, 'utf8')) : null;
  const writeConsoleOut = (payload) => {
    writeFileSync(path.join(outDir, 'test-c-console.json'), JSON.stringify(payload, null, 2));
  };
  const emptyPayload = {
    preEventCount: 0,
    postEventCount: 0,
    postFatalCount: 0,
    selftestHandledCount: 0,
    nonFatalCodes: [],
    allowlistedKeys: {},
    issueSummaries: [],
  };

  if (!resC || resC.executionCompleted !== true) {
    const checks = finalizePhaseChecks({
      existingChecks: [],
      executionCompleted: false,
      expectedIds: EXPECTED_CONSOLE_C_CHECK_IDS,
      incompleteReason: 'Test C emulator execution did not complete',
    });
    writeConsoleOut({ consoleCompleted: false, checks, ...emptyPayload });
    process.exitCode = 1;
    return;
  }

  const clockOffsetMs = Number(resC.emulatorClockOffsetMs || 0);
  const testCStartMs = Math.floor((resC.testCStartEpoch || Date.now() / 1000) * 1000) + clockOffsetMs - 5000;
  const consentGrantedMs = Math.floor((resC.consentStartEpoch || Date.now() / 1000) * 1000) + clockOffsetMs - 2000;
  const startTimeIso = new Date(testCStartMs).toISOString();

  const evaluation = await pollCrashlyticsConsole({
    expectedIds: EXPECTED_CONSOLE_C_CHECK_IDS,
    startTimeIso,
    incompleteCheckId: 'console_c_api_error',
    incompleteCheckPhase: 'Console C',
    emptyPayload,
    writeOut: writeConsoleOut,
    evaluate: (allEvents, issuesById) => evaluateTestCConsoleEvents({
      events: allEvents,
      issuesById,
      testCStartMs,
      consentGrantedMs,
      expectedSha: gateSha,
    }),
    isReady: (ev) => ev.postFatalOk && ev.selftestNonFatalOk,
    logLabel: (poll, issuesCount, ev) => `Console C poll #${poll}: issues=${issuesCount}, preEvents=${ev.preEventCount}, postEvents=${ev.postEventCount}, postFatal=${ev.postFatalCount}, selftestHandled=${ev.selftestHandledCount}`,
  });
  if (!evaluation) return;

  const checks = [
    {
      id: 'console_c_zero_pre_events',
      phase: 'Console C',
      name: 'Crashlytics console has ZERO events from PRE window',
      status: evaluation.zeroPreEventsOk ? 'PASS' : 'FAIL',
      details: evaluation.zeroPreEventsOk
        ? `0 PRE-window events before ${new Date(consentGrantedMs).toISOString()}`
        : `Unexpected PRE-window events (${evaluation.preEventCount}): ${JSON.stringify(evaluation.preEventSummaries)}`,
    },
    {
      id: 'console_c_fatal',
      phase: 'Console C',
      name: 'Crashlytics console has exactly 1 POST FATAL CrashedByAdbException',
      status: evaluation.postFatalOk ? 'PASS' : 'FAIL',
      details: evaluation.postFatalOk
        ? `postFatalCount=1 (CrashedByAdbException) after consent`
        : `postFatalCount=${evaluation.postFatalCount}, crashedByAdbFatalCount=${evaluation.crashedByAdbFatalCount} (expected 1)`,
    },
    {
      id: 'console_c_nonfatal',
      phase: 'Console C',
      name: 'Crashlytics console has 1 POST NON_FATAL selftest:handled',
      status: evaluation.selftestNonFatalOk ? 'PASS' : 'FAIL',
      details: evaluation.selftestNonFatalOk
        ? `selftestHandledCount=1 (codes=[${evaluation.nonFatalCodes.join(', ')}])`
        : `selftestHandledCount=${evaluation.selftestHandledCount}, unexpectedNonFatals=${evaluation.unexpectedPostNonFatalCount}, codes=[${evaluation.nonFatalCodes.join(', ')}]`,
    },
    {
      id: 'console_c_keys_allowlist',
      phase: 'Console C',
      name: 'Crashlytics console customKeys allowlist, channel=stage & source_sha',
      status: evaluation.keyValidation.ok ? 'PASS' : 'FAIL',
      details: evaluation.keyValidation.ok
        ? `Keys verified across ${evaluation.postEventCount} POST event(s): ${Object.keys(evaluation.keyValidation.allowlistedKeys).join(', ')}`
        : `postEvents=${evaluation.postEventCount}, disallowed=[${evaluation.keyValidation.disallowedKeys.join(', ')}], channelOk=${evaluation.keyValidation.channelOk}, shaOk=${evaluation.keyValidation.shaOk}`,
    },
    {
      id: 'console_c_no_pii',
      phase: 'Console C',
      name: 'Crashlytics console events contain no PII',
      status: evaluation.piiOk ? 'PASS' : 'FAIL',
      details: evaluation.piiOk
        ? `Scanned ${evaluation.postEventCount} POST event(s); 0 PII findings`
        : `postEvents=${evaluation.postEventCount}, findings=[${evaluation.piiFindings.map((f) => `${f.path}:${f.kind}`).join(', ')}]`,
    },
  ];

  writeConsoleOut({
    consoleCompleted: true,
    checks,
    preEventCount: evaluation.preEventCount,
    postEventCount: evaluation.postEventCount,
    postFatalCount: evaluation.postFatalCount,
    selftestHandledCount: evaluation.selftestHandledCount,
    nonFatalCodes: evaluation.nonFatalCodes,
    allowlistedKeys: evaluation.keyValidation.allowlistedKeys,
    issueSummaries: evaluation.issueSummaries,
  });

  if (checks.some((c) => c.status !== 'PASS')) {
    process.exitCode = 1;
  }
}

function cmdVerifyCAndReport() {
  const outDir = process.env.QA_OUT_DIR;
  const pcapPath = process.env.PCAP_PATH;
  const summaryFile = process.env.GITHUB_STEP_SUMMARY;
  if (!outDir) throw new Error('QA_OUT_DIR is required');
  mkdirSync(outDir, { recursive: true });

  const cEmuPath = path.join(outDir, 'test-c-emulator.json');
  const cConsolePath = path.join(outDir, 'test-c-console.json');

  const resC = existsSync(cEmuPath)
    ? JSON.parse(readFileSync(cEmuPath, 'utf8'))
    : {
        gatePr: process.env.GATE_PR || '0',
        gateSha: process.env.GATE_SHA || '',
        executionCompleted: false,
        staticManifest: { tool: '', hasFirebaseInitProvider: null, crashlyticsCollectionEnabled: null },
        preFileCategories: { totalRedactedEntries: 0, rootCounts: {} },
        preForbiddenFileCategories: {},
        postMatchedFileCategories: {},
        postMatchedFileCount: 0,
        postDrainFileCategories: { totalRedactedEntries: 0, rootCounts: {} },
        routeDevByWindow: {},
        checks: [{ id: 'c_missing_result', phase: 'Test C', name: 'Test C result', status: 'FAIL', details: 'test-c-emulator.json missing' }],
      };

  const cCompleted = resC.executionCompleted === true;
  let preHostSummary = { hostCounts: {}, diagnosticsHosts: {}, diagnosticsConnectionHosts: {}, totalEvents: 0 };
  let postHostSummary = { hostCounts: {}, diagnosticsHosts: {}, diagnosticsConnectionHosts: {}, totalEvents: 0 };
  let preDiagnosticsHostsByWindow = {};
  let preInternetHostsByWindow = {};
  let postInternetHosts = {};

  if (pcapPath) {
    inspectPcapStats('Test C', pcapPath);
  }

  if (pcapPath && existsSync(pcapPath)) {
    try {
      const tsharkText = runTshark(pcapPath);
      const clockC = computePcapClockOffset(tsharkText, resC.pcapMarkers || []);
      const offC = clockC.offsetSec;
      logInfo(`Test C capture clock offset ${offC}s (markers found ${clockC.found}/${clockC.total})`);

      if (typeof resC.preStartEpoch === 'number' && typeof resC.preEndEpoch === 'number') {
        preHostSummary = extractHostsFromCaptureText(tsharkText, {
          minEpoch: resC.preStartEpoch + offC,
          maxEpoch: resC.preEndEpoch + offC,
        });
      }
      const preHostSummaryByWindow = {};
      for (const [winKey, range] of Object.entries(resC.preWindows || {})) {
        if (!Array.isArray(range) || typeof range[0] !== 'number') continue;
        preHostSummaryByWindow[winKey] = extractHostsFromCaptureText(tsharkText, {
          minEpoch: range[0] + offC,
          ...(typeof range[1] === 'number' ? { maxEpoch: range[1] + offC } : {}),
        });
      }
      if (typeof resC.postStartEpoch === 'number') {
        postHostSummary = extractHostsFromCaptureText(tsharkText, {
          minEpoch: resC.postStartEpoch + offC,
          maxEpoch: (resC.postEndEpoch || Date.now() / 1000) + 5 + offC,
        });
      }

      const netCEval = evaluateTestCNetworkChecks({
        preHostSummary,
        preHostSummaryByWindow,
        postHostSummary,
        routeDevByWindow: resC.routeDevByWindow || {},
        executionCompleted: cCompleted,
      });
      preDiagnosticsHostsByWindow = netCEval.preDiagnosticsHostsByWindow;
      preInternetHostsByWindow = netCEval.preInternetHostsByWindow;
      postInternetHosts = netCEval.postInternetHosts;
      resC.checks.push(...netCEval.checks);
    } catch (err) {
      resC.checks.push({
        id: 'c_pcap_error',
        phase: 'Test C',
        name: 'Analyze Test C pcap',
        status: cCompleted ? 'FAIL' : 'NOT_RUN',
        details: err.message,
      });
    }
  } else if (cCompleted) {
    resC.checks.push({
      id: 'c_pcap_missing',
      phase: 'Test C',
      name: 'Test C pcap present',
      status: 'FAIL',
      details: `Missing pcap: ${pcapPath || '(unset)'}`,
    });
  }

  const finalizedCChecks = finalizePhaseChecks({
    existingChecks: resC.checks,
    executionCompleted: cCompleted,
    expectedIds: EXPECTED_TEST_C_CHECK_IDS,
    incompleteReason: `Not run because Test C execution did not complete${resC.failedPhase ? ` (failed at ${resC.failedPhase})` : ''}`,
  });

  const resConsoleC = existsSync(cConsolePath)
    ? JSON.parse(readFileSync(cConsolePath, 'utf8'))
    : {
        consoleCompleted: false,
        preEventCount: 0,
        postEventCount: 0,
        postFatalCount: 0,
        selftestHandledCount: 0,
        nonFatalCodes: [],
        allowlistedKeys: {},
        issueSummaries: [],
        checks: finalizePhaseChecks({
          existingChecks: [],
          executionCompleted: false,
          expectedIds: EXPECTED_CONSOLE_C_CHECK_IDS,
          incompleteReason: 'Crashlytics console verification step did not run',
        }),
      };

  const finalizedConsoleCChecks = finalizePhaseChecks({
    existingChecks: resConsoleC.checks || [],
    executionCompleted: resConsoleC.consoleCompleted === true,
    expectedIds: EXPECTED_CONSOLE_C_CHECK_IDS,
    incompleteReason: 'Crashlytics console-C verification did not complete',
  });

  const allChecks = [...finalizedCChecks, ...finalizedConsoleCChecks];
  const overallStatus = evaluateOverallStatus(allChecks, EXPECTED_ALL_TEST_C_CHECK_IDS);

  const summary = {
    generatedAt: new Date().toISOString(),
    gatePr: resC.gatePr || process.env.GATE_PR || '0',
    gateSha: resC.gateSha || process.env.GATE_SHA || '',
    gateRunId: process.env.GATE_RUN_ID || '',
    overallStatus,
    checks: allChecks,
    staticManifest: resC.staticManifest || {},
    pre: {
      crashTimestampIso: resC.preCrashTimestampIso || '',
      fileCategories: resC.preFileCategories || { totalRedactedEntries: 0, rootCounts: {} },
      forbiddenFileCategories: resC.preForbiddenFileCategories || {},
      networkHostCounts: preHostSummary.hostCounts,
      diagnosticsHosts: preHostSummary.diagnosticsHosts,
      diagnosticsHostsByWindow: preDiagnosticsHostsByWindow,
      internetHostsByWindow: preInternetHostsByWindow,
      routeDevByWindow: resC.routeDevByWindow || {},
    },
    post: {
      consentGrantedTimestampIso: resC.consentGrantedTimestampIso || '',
      matchedFileCategories: resC.postMatchedFileCategories || {},
      matchedFileCount: resC.postMatchedFileCount ?? 0,
      drainFileCategories: resC.postDrainFileCategories || { totalRedactedEntries: 0, rootCounts: {} },
      networkHostCounts: postHostSummary.hostCounts,
      diagnosticsHosts: postHostSummary.diagnosticsHosts,
      diagnosticsConnectionHosts: postHostSummary.diagnosticsConnectionHosts,
      internetHosts: postInternetHosts,
    },
    console: {
      preEventCount: resConsoleC.preEventCount ?? 0,
      postEventCount: resConsoleC.postEventCount ?? 0,
      postFatalCount: resConsoleC.postFatalCount ?? 0,
      selftestHandledCount: resConsoleC.selftestHandledCount ?? 0,
      nonFatalCodes: resConsoleC.nonFatalCodes || [],
      allowlistedKeys: resConsoleC.allowlistedKeys || {},
      issueSummaries: resConsoleC.issueSummaries || [],
    },
  };

  const md = formatTestCStepSummaryMarkdown(summary);
  writeFileSync(path.join(outDir, 'summary.json'), JSON.stringify(summary, null, 2));
  writeFileSync(path.join(outDir, 'summary.md'), md);

  if (summaryFile) {
    appendFileSync(summaryFile, `${md}\n`, 'utf8');
  }
  process.stdout.write(`${md}\n`);

  if (summary.overallStatus !== 'PASS') {
    process.exitCode = 1;
  }
}

async function main() {
  const mode = process.argv[2];
  if (mode === 'test-a') {
    await cmdTestA();
    return;
  }
  if (mode === 'verify-a') {
    cmdVerifyA();
    return;
  }
  if (mode === 'test-b') {
    await cmdTestB();
    return;
  }
  if (mode === 'verify-console') {
    await cmdVerifyConsole();
    return;
  }
  if (mode === 'verify-b') {
    cmdVerifyBAndReport();
    return;
  }
  if (mode === 'test-c') {
    await cmdTestC();
    return;
  }
  if (mode === 'verify-console-c') {
    await cmdVerifyConsoleC();
    return;
  }
  if (mode === 'verify-c') {
    cmdVerifyCAndReport();
    return;
  }
  throw new Error(`Unknown mode: ${mode}`);
}

main().catch((err) => {
  process.stderr.write(`android-diagnostics-qa failed: ${err.message}\n`);
  process.exit(1);
});
