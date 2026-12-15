import { execFileSync, spawn } from 'node:child_process';
import { appendFileSync, closeSync, existsSync, mkdirSync, openSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import {
  DATATRANSPORT_COMPONENT_NAMES,
  EXPECTED_ALL_CHECK_IDS,
  EXPECTED_ALL_T014_CORE_CHECK_IDS,
  EXPECTED_ALL_T014_D9_CHECK_IDS,
  EXPECTED_ALL_T014_WITHDRAWAL_A_CHECK_IDS,
  EXPECTED_ALL_T014_WITHDRAWAL_B_CHECK_IDS,
  EXPECTED_ALL_TEST_C_CHECK_IDS,
  EXPECTED_CONSOLE_CHECK_IDS,
  EXPECTED_CONSOLE_C_CHECK_IDS,
  EXPECTED_T014_CORE_CHECK_IDS,
  EXPECTED_T014_CORE_CONSOLE_CHECK_IDS,
  EXPECTED_T014_D7_CHECK_IDS,
  EXPECTED_T014_D7_GATED_CHECK_IDS,
  EXPECTED_T014_D8_CHECK_IDS,
  EXPECTED_T014_D9_CHECK_IDS,
  EXPECTED_T014_D9_CONSOLE_CHECK_IDS,
  EXPECTED_T014_WITHDRAWAL_A_CHECK_IDS,
  EXPECTED_T014_WITHDRAWAL_A_CONSOLE_CHECK_IDS,
  EXPECTED_T014_WITHDRAWAL_B_CHECK_IDS,
  EXPECTED_T014_WITHDRAWAL_B_CONSOLE_CHECK_IDS,
  EXPECTED_TEST_A_CHECK_IDS,
  EXPECTED_TEST_B_CHECK_IDS,
  EXPECTED_TEST_C_CHECK_IDS,
  areComponentsDisabledInRuntime,
  assertNoCrashlyticsReports,
  assertPendingOfflineReports,
  buildRunAsShellCommand,
  bumpConsentVersionInSource,
  checkPackagedBundleForStageQaHook,
  computeUidNetstatsDelta,
  detectD7OldBuildMode,
  evaluateBmgrResult,
  evaluateConsoleEvents,
  evaluateD15InFlightWindow,
  evaluateOverallStatus,
  evaluateQaRunSummary,
  evaluateT014ConsoleWindow,
  evaluateTestANetworkChecks,
  evaluateTestBNetworkChecks,
  evaluateTestCConsoleEvents,
  evaluateTestCNetworkChecks,
  evaluateTestCPostLogcat,
  evaluateTestCPreLogcat,
  evaluateWindowZeroDiagnosticsNetwork,
  extractDumpsysComponentStates,
  extractHostsFromCaptureText,
  filterCrashWindowLogcatLines,
  filterDiagnosticLogcatLines,
  filterSdkLifecycleLogcatLines,
  finalizePhaseChecks,
  findPokerDiagnosticsConsentSkippedInWindow,
  findUiNodeByLabel,
  computePcapClockOffset,
  formatQaScenarioOverviewMarkdown,
  formatStepSummaryMarkdown,
  formatT014SummaryMarkdown,
  formatTestCStepSummaryMarkdown,
  getNonDiagnosticsInternetHosts,
  hasAppLogcatLines,
  hasConnectedEmulatorDevice,
  inspectMergedManifestForFirebaseInit,
  inspectT014MergedManifest,
  isCrashlyticsDataPath,
  isCrashlyticsPendingReportFilePath,
  isEmulatorBootedState,
  isPidRunningInPidof,
  isPngBuffer,
  isValidQaRunMarker,
  matchForbiddenPreConsentPaths,
  parseAndValidateRunAsAppDataListing,
  parseApksignerCertSha256,
  parseAppFilesListing,
  parseAppUidFromPackageDumpsys,
  parseBmgrTransports,
  parseCutoffTimestampFromLogcat,
  parseDefaultRouteDev,
  parseDumpsysPackageComponents,
  parseFidDeleteFromLogcat,
  parseForegroundPackageResumed,
  parseJobSchedulerJobs,
  parsePcapIoStatSummary,
  parseProcessDiedTimestampFromLogcat,
  parseQaScenarios,
  parseUiAutomatorNodes,
  parseUidNetstatsBytes,
  pickWebViewDevToolsSocket,
  redactFileListing,
  resolveEmulatorIncompleteReason,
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

let monitorEmulatorLoss = false;

class EmulatorLostError extends Error {
  constructor(message) {
    super(message);
    this.name = 'EmulatorLostError';
    this.code = 'EMULATOR_LOST';
    this.reason = 'emulator_lost';
  }
}

function isEmulatorPresentInAdbDevices() {
  const res = runCmdAllowFail('adb', ['devices'], { timeoutMs: 8_000 });
  return {
    present: Boolean(res.ok && hasConnectedEmulatorDevice(res.stdout)),
    stdout: res.stdout,
    stderr: res.stderr,
  };
}

function throwIfEmulatorLostInScenario(contextLabel, errMessage = '') {
  if (!monitorEmulatorLoss) return;
  const dev = isEmulatorPresentInAdbDevices();
  if (!dev.present) {
    throw new EmulatorLostError(`emulator_lost (${contextLabel}): ${String(errMessage || 'adb devices empty/offline').trim().slice(0, 200)}`);
  }
}

function adb(args, options = {}) {
  try {
    return runCmd('adb', args, options);
  } catch (err) {
    if (args[0] !== 'devices') {
      throwIfEmulatorLostInScenario(`adb ${args.slice(0, 3).join(' ')}`, err.message);
    }
    throw err;
  }
}

function adbAllowFail(args, options = {}) {
  const res = runCmdAllowFail('adb', args, options);
  if (
    !res.ok
    && args[0] !== 'devices'
    && monitorEmulatorLoss
    && /ETIMEDOUT|no devices\/emulators found|device '.*' not found|closed|offline/i.test(res.stderr || '')
  ) {
    throwIfEmulatorLostInScenario(`adb ${args.slice(0, 3).join(' ')}`, res.stderr);
  }
  return res;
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

function listFullAppDataDirViaRunAs(pkgName = PACKAGE_ID) {
  const idRes = adbAllowFail(['shell', buildRunAsShellCommand(pkgName, 'id')], { timeoutMs: 10_000 });
  if (!idRes.ok) {
    throw new Error(`run-as unavailable for ${pkgName}: ${(idRes.stderr || idRes.stdout).trim()}`);
  }
  const cmd = buildRunAsShellCommand(pkgName, 'cd . && find .');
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
    if (toolName === 'aapt2' || toolName === 'apksigner') {
      const btDir = path.join(sdkRoot, 'build-tools');
      if (existsSync(btDir)) {
        const versions = readdirSync(btDir).sort((a, b) => b.localeCompare(a, undefined, { numeric: true }));
        for (const ver of versions) {
          const candidate = path.join(btDir, ver, toolName);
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

function findWebViewDevToolsSocket(pkgName = PACKAGE_ID, options = {}) {
  const { targetPid = '', requirePidMatch = false } = options;
  const res = adbAllowFail(['shell', 'cat', '/proc/net/unix'], { timeoutMs: 10_000 });
  if (!res.ok) return null;
  let pid = String(targetPid || '').trim();
  if (!pid) {
    const pidRes = adbAllowFail(['shell', 'pidof', pkgName], { timeoutMs: 5_000 });
    pid = pidRes.ok ? pidRes.stdout.trim().split(/\s+/)[0] : '';
  }
  return pickWebViewDevToolsSocket(res.stdout, pid, { requirePidMatch });
}

function startBackgroundLogcat(logcatPath) {
  let fd = null;
  let child = null;
  let exited = false;
  let stopped = false;

  const spawnReader = (clearBuffer) => {
    adbAllowFail(['wait-for-device'], { timeoutMs: 20_000 });
    if (clearBuffer) {
      adbAllowFail(['logcat', '-b', 'main', '-b', 'system', '-b', 'crash', '-b', 'events', '-c'], { timeoutMs: 10_000 });
    }
    fd = openSync(logcatPath, clearBuffer ? 'w' : 'a');
    exited = false;
    const args = ['logcat', '-b', 'main', '-b', 'system', '-b', 'crash', '-b', 'events', '-v', 'time'];
    if (!clearBuffer) args.push('-T', '1');
    const proc = spawn('adb', args, {
      stdio: ['ignore', fd, fd],
      detached: false,
    });
    child = proc;
    proc.on('error', () => {
      if (child === proc) exited = true;
    });
    proc.on('exit', () => {
      if (child === proc) exited = true;
    });
  };

  const closeCurrent = () => {
    if (child) {
      try {
        if (!child.killed) child.kill('SIGTERM');
      } catch {
        // Ignore kill error.
      }
      child = null;
    }
    if (fd !== null) {
      try {
        closeSync(fd);
      } catch {
        // Ignore close error.
      }
      fd = null;
    }
  };

  const getSize = () => {
    try {
      return statSync(logcatPath).size;
    } catch {
      return 0;
    }
  };

  const probeGrowth = async (tag) => {
    const before = getSize();
    adbAllowFail(['shell', 'log', '-t', 'PokerDiagnosticsQA', tag], { timeoutMs: 5_000 });
    for (let i = 0; i < 10; i += 1) {
      await sleep(250);
      if (getSize() > before && !exited) return true;
    }
    return false;
  };

  spawnReader(true);

  return {
    async ensureRunning(label = 'phase') {
      if (stopped) return;
      if (!exited && child && child.exitCode === null && child.signalCode === null) {
        if (await probeGrowth(`probe:${label}`)) return;
      }
      logInfo(`Logcat capture inactive at ${label} (exited=${exited}); restarting adb logcat...`);
      closeCurrent();
      spawnReader(false);
      if (!(await probeGrowth(`probe:${label}:restarted`))) {
        throw new Error(`Logcat capture dead and failed to restart at ${label}`);
      }
    },
    stop() {
      stopped = true;
      closeCurrent();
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
  const dev = isEmulatorPresentInAdbDevices();
  if (!dev.present) {
    throw new EmulatorLostError(`emulator_lost before ${phaseLabel}: adb devices returned no ready emulator`);
  }
  const res = adbAllowFail(['get-state'], { timeoutMs: 10_000 });
  const state = res.stdout.trim();
  if (!res.ok || state !== 'device') {
    if (!isEmulatorPresentInAdbDevices().present) {
      throw new EmulatorLostError(`emulator_lost before ${phaseLabel}: adb devices empty after get-state`);
    }
    throw new Error(`adb get-state failed before ${phaseLabel}: state="${state}" stderr="${res.stderr.trim()}"`);
  }
}

function handleEmulatorRunFailure({
  err,
  state,
  currentPhase,
  logcatPath,
  logcatHandle = null,
  checks,
  errorCheckId,
  errorPhase,
  errorName,
  skipAdbDiagOnStatic = false,
}) {
  monitorEmulatorLoss = false;
  state.executionCompleted = false;
  state.failedPhase = currentPhase;
  const lost = err instanceof EmulatorLostError || err?.code === 'EMULATOR_LOST' || !isEmulatorPresentInAdbDevices().present;
  if (lost) {
    state.failureReason = 'emulator_lost';
  }
  if (logcatHandle) logcatHandle.stop();
  const diagReason = lost ? `emulator_lost (${err.message})` : err.message;
  if (!skipAdbDiagOnStatic) {
    printEmulatorFailureDiagnostics({ phase: currentPhase, reason: diagReason, logcatPath });
  }
  checks.push({
    id: errorCheckId,
    phase: errorPhase,
    name: errorName,
    status: 'FAIL',
    details: `${lost ? 'emulator_lost: ' : ''}${currentPhase}: ${err.message}`,
  });
  process.exitCode = 1;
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

async function waitForWebViewDevToolsSocket(maxWaitSec = 20, pkgName = PACKAGE_ID, options = {}) {
  for (let i = 0; i < maxWaitSec; i += 1) {
    const socket = findWebViewDevToolsSocket(pkgName, options);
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

    const ensureOnPath = async (targetPath) => {
      const pathNow = await activeSession.evaluate('window.location.pathname');
      if (pathNow === targetPath) return;
      logInfo(`CDP navigating from ${pathNow} to ${targetPath}`);
      await activeSession.evaluate(`window.location.assign(${JSON.stringify(targetPath)})`);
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
        throw new Error(`Failed to reattach CDP after navigating to ${targetPath}`);
      }
    };
    const ensureOnAccountPage = () => ensureOnPath('/account.html');

    return await fn({
      getSession: () => activeSession,
      ensureOnAccountPage,
      ensureOnPath,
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

async function callPokerDiagnosticsQaViaCdp(methodName, argObj = undefined, options = {}) {
  const pkgName = options.pkgName || PACKAGE_ID;
  const navigateTo = options.navigateTo === undefined ? '/account.html' : options.navigateTo;
  const socketName = await waitForWebViewDevToolsSocket(20, pkgName);
  if (!socketName) {
    throw new Error(`WebView DevTools socket not exposed for PokerDiagnosticsQa.${methodName}()`);
  }
  return withWebViewCdpSession(socketName, async ({ getSession, ensureOnPath }) => {
    if (navigateTo) await ensureOnPath(navigateTo);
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
    try {
      return await session.evaluate(expr);
    } catch (err) {
      if (options.allowError) {
        return { error: err.message };
      }
      throw err;
    }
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

function probeEmulatorBootState() {
  const stateRes = adbAllowFail(['get-state'], { timeoutMs: 10_000 });
  const adbState = stateRes.ok ? stateRes.stdout.trim() : (stateRes.stderr || stateRes.stdout).trim();
  const bootCompletedRes = stateRes.ok && adbState === 'device'
    ? adbAllowFail(['shell', 'getprop', 'sys.boot_completed'], { timeoutMs: 10_000 })
    : { ok: false, stdout: '' };
  const bootAnimRes = stateRes.ok && adbState === 'device'
    ? adbAllowFail(['shell', 'getprop', 'init.svc.bootanim'], { timeoutMs: 10_000 })
    : { ok: false, stdout: '' };
  return isEmulatorBootedState({
    adbState: stateRes.ok ? adbState : `err:${adbState}`,
    bootCompleted: bootCompletedRes.ok ? bootCompletedRes.stdout : '',
    bootAnim: bootAnimRes.ok ? bootAnimRes.stdout : '',
  });
}

async function waitUntilEmulatorBooted(maxWaitSec = 45) {
  adbAllowFail(['wait-for-device'], { timeoutMs: 20_000 });
  let latest = probeEmulatorBootState();
  if (latest.ready) return latest;
  for (let waited = 3; waited <= maxWaitSec; waited += 3) {
    await waitForAppSettle(3);
    latest = probeEmulatorBootState();
    if (latest.ready) return latest;
  }
  return latest;
}

async function ensureEmulatorReadyBeforeScenarios(phaseLabel, options = {}) {
  const {
    bootWaitSec = 45,
    retryBootWaitSec = 45,
    eth0WaitSec = 90,
    retryEth0WaitSec = 60,
  } = options;

  let boot = probeEmulatorBootState();
  if (!boot.ready) {
    logInfo(`[qa-preflight] ${phaseLabel}: emulator dead/booting (${boot.details}); waiting up to ${bootWaitSec}s...`);
    boot = await waitUntilEmulatorBooted(bootWaitSec);
  }
  if (!boot.ready) {
    logInfo(`[qa-preflight] ${phaseLabel}: emulator still not ready after first wait (${boot.details}); retrying bounded readiness wait (${retryBootWaitSec}s)...`);
    adbAllowFail(['reconnect', 'offline'], { timeoutMs: 10_000 });
    await sleep(3000);
    boot = await waitUntilEmulatorBooted(retryBootWaitSec);
  }
  if (!boot.ready) {
    throw new Error(`Emulator dead/booting before ${phaseLabel} after readiness retry: ${boot.details}`);
  }

  await syncEmulatorClockIfStale(phaseLabel);
  adbAllowFail(['shell', 'settings', 'put', 'global', 'hide_error_dialogs', '1'], { timeoutMs: 10_000 });

  let net = await ensureEmulatorEth0InternetReady(phaseLabel, eth0WaitSec);
  if (!net.ready || !net.routeOk) {
    logInfo(`[qa-preflight] ${phaseLabel}: eth0 route/connectivity not ready (${net.details}); retrying readiness wait once (${retryEth0WaitSec}s)...`);
    // Seen on hosted runners: the image boots with the virtio Wi-Fi route (wlan0) and the radio interface eth0 DOWN.
    // Waiting alone never brings eth0 up; restart the radio via an airplane-mode cycle, then re-enable mobile data.
    adbAllowFail(['shell', 'svc', 'wifi', 'disable'], { timeoutMs: 10_000 });
    adbAllowFail(['shell', 'cmd', 'connectivity', 'airplane-mode', 'enable'], { timeoutMs: 10_000 });
    await sleep(4000);
    adbAllowFail(['shell', 'cmd', 'connectivity', 'airplane-mode', 'disable'], { timeoutMs: 10_000 });
    await sleep(2000);
    adbAllowFail(['shell', 'svc', 'wifi', 'disable'], { timeoutMs: 10_000 });
    adbAllowFail(['shell', 'svc', 'data', 'enable'], { timeoutMs: 10_000 });
    const ethUp = adbAllowFail(['shell', 'ip', 'link', 'show', 'eth0'], { timeoutMs: 10_000 });
    logInfo(`[qa-preflight] ${phaseLabel}: after radio cycle: ${(ethUp.stdout || '').trim().split('\n')[0] || 'eth0 state unknown'}`);
    net = await ensureEmulatorEth0InternetReady(`${phaseLabel} (eth0 retry)`, retryEth0WaitSec);
  }
  if (!net.routeOk) {
    throw new Error(`${phaseLabel}: emulator has no eth0 default route after readiness retry (${net.details})`);
  }
  monitorEmulatorLoss = true;
  return net;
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

function installFreshApk(apkPath, pkgName = PACKAGE_ID) {
  // Right after an `am crash` scenario the package manager / ActivityManager can stall one adb call
  // (seen as spawnSync adb ETIMEDOUT at the start of the next scenario). Stop the app first, then retry once.
  adbAllowFail(['shell', 'am', 'force-stop', pkgName], { timeoutMs: 20_000 });
  adbAllowFail(['uninstall', pkgName], { timeoutMs: 60_000 });
  try {
    adb(['install', '-r', apkPath], { timeoutMs: 120_000 });
  } catch (err) {
    logInfo(`installFreshApk: first install attempt failed (${String(err?.message || err).slice(0, 160)}); retrying once`);
    adbAllowFail(['wait-for-device'], { timeoutMs: 60_000 });
    adbAllowFail(['uninstall', pkgName], { timeoutMs: 60_000 });
    adb(['install', '-r', apkPath], { timeoutMs: 180_000 });
  }
}

function coldStartApp(activityName = ACTIVITY_NAME) {
  try {
    adb(['shell', 'am', 'start', '-W', '-n', activityName], { timeoutMs: 60_000 });
  } catch (err) {
    // `am start -W` can wait forever for a "fully drawn" report after a crash; start without waiting instead.
    logInfo(`coldStartApp: am start -W failed (${String(err?.message || err).slice(0, 160)}); retrying without -W`);
    adb(['shell', 'am', 'start', '-n', activityName], { timeoutMs: 30_000 });
  }
}

function getAllAppPids(pkgName = PACKAGE_ID) {
  const res = adbAllowFail(['shell', 'pidof', pkgName], { timeoutMs: 10_000 });
  if (!res.ok || !res.stdout.trim()) return [];
  return res.stdout.trim().split(/\s+/).filter((t) => /^[0-9]+$/.test(t));
}

function getAppPid(pkgName = PACKAGE_ID) {
  return getAllAppPids(pkgName)[0] || '';
}

function resolveMainAppPid(pkgName = PACKAGE_ID) {
  const res = adbAllowFail(['shell', 'pidof', pkgName], { timeoutMs: 10_000 });
  if (!res.ok || !res.stdout.trim()) return '';
  const pids = res.stdout.trim().split(/\s+/).filter((t) => /^[0-9]+$/.test(t));
  const cmdlinesByPid = Object.create(null);
  for (const pid of pids) {
    let cmdRes = adbAllowFail(['exec-out', 'cat', `/proc/${pid}/cmdline`], { timeoutMs: 5_000 });
    if (!cmdRes.ok || !cmdRes.stdout) {
      cmdRes = adbAllowFail(['exec-out', 'run-as', pkgName, 'cat', `/proc/${pid}/cmdline`], { timeoutMs: 5_000 });
    }
    if (cmdRes.ok && cmdRes.stdout) {
      cmdlinesByPid[pid] = cmdRes.stdout;
    }
  }
  return selectMainProcessPid(res.stdout, cmdlinesByPid, pkgName);
}

function getAppForegroundState(pkgName = PACKAGE_ID) {
  const res = adbAllowFail(['shell', 'dumpsys', 'activity', 'activities'], { timeoutMs: 15_000 });
  if (!res.ok) return { inForeground: false, matchedLines: [] };
  return parseForegroundPackageResumed(res.stdout, pkgName);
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

async function triggerAndVerifyAppCrash({ phaseLabel, logcatPath, logcatHandle = null, allowForceStopAfterAmCrash = false }) {
  if (logcatHandle && typeof logcatHandle.ensureRunning === 'function') {
    await logcatHandle.ensureRunning(`${phaseLabel}:pre-crash`);
  }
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
    await ensureEmulatorReadyBeforeScenarios('Test A');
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
    handleEmulatorRunFailure({
      err,
      state,
      currentPhase,
      logcatPath,
      logcatHandle,
      checks,
      errorCheckId: 'a_emulator_error',
      errorPhase: 'Test A',
      errorName: 'Test A emulator execution',
    });
  } finally {
    monitorEmulatorLoss = false;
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
    incompleteReason: resolveEmulatorIncompleteReason(
      emu,
      `Not run because Test A emulator execution did not complete${emu.failedPhase ? ` (failed at ${emu.failedPhase})` : ''}`,
    ),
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
    await ensureEmulatorReadyBeforeScenarios('Test B');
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
    handleEmulatorRunFailure({
      err,
      state,
      currentPhase,
      logcatPath,
      logcatHandle,
      checks,
      errorCheckId: 'b_emulator_error',
      errorPhase: 'Test B',
      errorName: 'Test B emulator execution',
    });
  } finally {
    monitorEmulatorLoss = false;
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
  maxWaitMs = 8 * 60 * 1000,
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

  const deadlineMs = Date.now() + maxWaitMs;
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
    incompleteReason: resolveEmulatorIncompleteReason(
      resB,
      `Not run because Test B emulator execution did not complete${resB.failedPhase ? ` (failed at ${resB.failedPhase})` : ''}`,
    ),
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
    scenarioSelection: resolveOptionalScenarioSelection(),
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
    await ensureEmulatorReadyBeforeScenarios('Test C');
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
    handleEmulatorRunFailure({
      err,
      state,
      currentPhase,
      logcatPath,
      logcatHandle,
      checks,
      errorCheckId: 'c_emulator_error',
      errorPhase: 'Test C',
      errorName: 'Test C execution',
      skipAdbDiagOnStatic: currentPhase === 'test-c:static-manifest',
    });
  } finally {
    monitorEmulatorLoss = false;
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
    incompleteReason: resolveEmulatorIncompleteReason(
      resC,
      `Not run because Test C execution did not complete${resC.failedPhase ? ` (failed at ${resC.failedPhase})` : ''}`,
    ),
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
    scenarioSelection: resolveOptionalScenarioSelection(),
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

function setDiagnosticsLogProps() {
  for (const tag of ['FirebaseCrashlytics', 'FirebaseInstallations', 'FirebaseSessions', 'PokerDiagnostics']) {
    adbAllowFail(['shell', 'setprop', `log.tag.${tag}`, 'DEBUG'], { timeoutMs: 10_000 });
  }
}

function probeDeviceClockInfo() {
  const hostBefore = Date.now();
  const secRes = adbAllowFail(['shell', 'date', '+%s'], { timeoutMs: 5_000 });
  const hostAfter = Date.now();
  const tzRes = adbAllowFail(['shell', 'date', '+%z'], { timeoutMs: 5_000 });
  let offsetMs = 0;
  if (secRes.ok) {
    const sec = Number(String(secRes.stdout || '').trim());
    if (Number.isFinite(sec)) {
      offsetMs = Math.round((sec - (hostBefore + hostAfter) / 2000) * 1000);
    }
  }
  let tzOffsetMs = 0;
  const tzMatch = String(tzRes.stdout || '').trim().match(/^([+-])(\d{2})(\d{2})$/);
  if (tzMatch) {
    const sign = tzMatch[1] === '-' ? -1 : 1;
    tzOffsetMs = sign * (Number(tzMatch[2]) * 60 + Number(tzMatch[3])) * 60 * 1000;
  }
  const now = new Date();
  return {
    offsetMs,
    tzOffsetMs,
    year: now.getUTCFullYear(),
    refMonth: now.getUTCMonth() + 1,
  };
}

function collectTextFilesMap(rootDir) {
  const out = Object.create(null);
  const walk = (dirPath) => {
    for (const entry of readdirSync(dirPath, { withFileTypes: true })) {
      if (entry.name === 'node_modules' || entry.name === 'android' || entry.name === '.git') continue;
      const full = path.join(dirPath, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (entry.isFile() && /\.(?:js|mjs|cjs|java|xml|json|html)$/i.test(entry.name)) {
        const rel = path.relative(rootDir, full).replace(/\\/g, '/');
        out[rel] = readFileSync(full, 'utf8');
      }
    }
  };
  walk(rootDir);
  return out;
}

function probePositiveInternetControl() {
  const conn = checkEmulatorEth0Connectivity();
  return conn.routeDev || 'none';
}

async function runOnlineNoDiagWindow(state, winKey, durationSec = 20) {
  const start = Date.now() / 1000;
  const initialRoute = probePositiveInternetControl();
  await waitForAppSettle(durationSec);
  const endRoute = probePositiveInternetControl();
  const routeDev = (initialRoute === 'wlan0' || endRoute === 'wlan0')
    ? 'wlan0'
    : (endRoute !== 'none' ? endRoute : initialRoute);
  state.windows[winKey] = [start, Date.now() / 1000];
  state.routeDevByWindow[winKey] = routeDev;
  return state.windows[winKey];
}

async function inspectPromptViaCdp(maxWaitSec = 10) {
  const socketName = await waitForWebViewDevToolsSocket(15);
  if (!socketName) throw new Error('WebView DevTools socket not exposed for prompt check');
  return withWebViewCdpSession(socketName, async ({ getSession }) => {
    const session = getSession();
    const expr = `(() => {
      const visible = (el) => {
        if (!el || el.hidden) return false;
        const st = window.getComputedStyle(el);
        if (!st || st.display === 'none' || st.visibility === 'hidden' || st.opacity === '0') return false;
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
      };
      const btns = Array.from(document.querySelectorAll('button')).filter(visible);
      const acceptAll = document.getElementById('consentAcceptAll');
      const rejectAll = document.getElementById('consentRejectAll');
      const saveBtn = document.getElementById('consentSave');
      const hasNew = visible(acceptAll) && visible(rejectAll) && visible(saveBtn);
      const legacyAgree = btns.find((b) => /^(?:i agree|zgadzam się)$/i.test((b.textContent || '').trim()));
      const legacyDecline = btns.find((b) => /^(?:no,?\\s*thanks|nie,?\\s*dziękuję)$/i.test((b.textContent || '').trim()));
      const crashSwitch = document.getElementById('consentCrash');
      return {
        path: window.location.pathname,
        agreeFound: hasNew || Boolean(legacyAgree),
        declineFound: hasNew || Boolean(legacyDecline),
        saveFound: visible(saveBtn),
        legacy: Boolean(!hasNew && legacyAgree && legacyDecline),
        crashChecked: crashSwitch ? Boolean(crashSwitch.checked) : null,
        visible: hasNew || Boolean(legacyAgree && legacyDecline),
      };
    })()`;
    let last = { visible: false };
    for (let i = 0; i < maxWaitSec; i += 1) {
      last = await session.evaluate(expr);
      if (last?.visible) return last;
      await sleep(1000);
    }
    return last;
  });
}

async function clickPromptChoiceViaCdp(choice) {
  const socketName = await waitForWebViewDevToolsSocket(15);
  if (!socketName) throw new Error(`WebView DevTools socket not exposed for prompt choice=${choice}`);
  return withWebViewCdpSession(socketName, async ({ getSession }) => {
    const session = getSession();
    const preferredId = choice === 'agree' ? 'consentAcceptAll' : 'consentRejectAll';
    const pattern = choice === 'agree'
      ? '^(?:accept all|akceptuj wszystko|i agree|zgadzam się)$'
      : '^(?:reject all|odrzuć wszystko|no,?\\s*thanks|nie,?\\s*dziękuję)$';
    for (let i = 0; i < 15; i += 1) {
      const res = await session.evaluate(`(() => {
        const visible = (el) => {
          if (!el || el.hidden) return false;
          const st = window.getComputedStyle(el);
          if (!st || st.display === 'none' || st.visibility === 'hidden') return false;
          const r = el.getBoundingClientRect();
          return r.width > 0 && r.height > 0;
        };
        const re = new RegExp(${JSON.stringify(pattern)}, 'i');
        const byId = document.getElementById(${JSON.stringify(preferredId)});
        const btn = (visible(byId) ? byId : null) || Array.from(document.querySelectorAll('button')).find((b) => visible(b) && re.test((b.textContent || '').trim()));
        if (!btn) return { clicked: false };
        btn.click();
        return { clicked: true, label: (btn.textContent || '').trim(), path: window.location.pathname };
      })()`);
      if (res?.clicked) {
        await sleep(1500);
        return res;
      }
      await sleep(1000);
    }
    throw new Error(`Consent prompt button for choice="${choice}" not found via CDP`);
  });
}

async function driveAccountToggleViaCdp(options = {}) {
  const {
    targetGranted = null,
    readOnly = false,
    preOpenConfirmOnly = false,
    confirmOpenNow = false,
    onAfterConfirmClick = null,
  } = options;
  const socketName = await waitForWebViewDevToolsSocket(15);
  if (!socketName) throw new Error('WebView DevTools socket not exposed for Account toggle');
  return withWebViewCdpSession(socketName, async ({ getSession, ensureOnPath }) => {
    if (!confirmOpenNow) {
      await ensureOnPath('/account.html');
    }
    const session = getSession();

    const readSectionExpr = `(() => {
      const root = document.getElementById('privacyRowCrash') || document.getElementById('privacyCenter') || document.getElementById('accountMore') || document.body;
      const headings = Array.from(root.querySelectorAll('h2,h3,h4,legend,label,span,div,p,section'));
      const container = document.getElementById('diagnosticsConsentSetting')
        || headings.find((el) => /crash reports|raporty o awariach/i.test(el.textContent || '') && el.querySelector('button, input[type="checkbox"], [role="switch"]'))
        || root.querySelector('[data-diagnostics-consent], #diagnosticsConsentSection')
        || root;
      const ctrl = container.querySelector('input[type="checkbox"], [role="switch"], button');
      const visible = Boolean(ctrl && !ctrl.hidden && window.getComputedStyle(ctrl).display !== 'none');
      const isChecked = ctrl ? (ctrl.type === 'checkbox' ? Boolean(ctrl.checked) : (ctrl.getAttribute('aria-checked') === 'true' || /turn off|wyłącz/i.test(ctrl.textContent || ''))) : null;
      return {
        found: Boolean(ctrl),
        visible,
        isChecked,
        sectionText: (container.textContent || '').trim().slice(0, 400),
      };
    })()`;

    if (readOnly) {
      for (let i = 0; i < 10; i += 1) {
        const info = await session.evaluate(readSectionExpr);
        if (info?.found) return info;
        await sleep(1000);
      }
      return session.evaluate(readSectionExpr);
    }

    if (!confirmOpenNow) {
      let toggled = false;
      for (let i = 0; i < 12; i += 1) {
        const res = await session.evaluate(`(() => {
          const root = document.getElementById('privacyRowCrash') || document.getElementById('privacyCenter') || document.getElementById('accountMore') || document.body;
          const container = document.getElementById('diagnosticsConsentSetting')
            || Array.from(root.querySelectorAll('section,div,fieldset')).find(
              (el) => /crash reports|raporty o awariach/i.test(el.textContent || '') && el.querySelector('button, input[type="checkbox"], [role="switch"]')
            ) || root.querySelector('[data-diagnostics-consent], #diagnosticsConsentSection');
          if (!container) return { ready: false, reason: 'section_missing' };
          const ctrl = container.querySelector('input[type="checkbox"], [role="switch"], button');
          if (!ctrl) return { ready: false, reason: 'ctrl_missing' };
          const isChecked = ctrl.type === 'checkbox' ? Boolean(ctrl.checked) : (ctrl.getAttribute('aria-checked') === 'true' || /turn off|wyłącz/i.test(ctrl.textContent || ''));
          if (${JSON.stringify(targetGranted)} !== null && isChecked === ${JSON.stringify(Boolean(targetGranted))}) {
            return { ready: true, alreadyDesired: true, isChecked };
          }
          ctrl.click();
          return { ready: true, clicked: true, wasChecked: isChecked };
        })()`);
        if (res?.ready) {
          toggled = true;
          if (res.alreadyDesired || targetGranted === true) {
            await sleep(1500);
            return res;
          }
          break;
        }
        await sleep(1000);
      }
      if (!toggled) {
        throw new Error('Account crash-reports toggle not found via CDP');
      }
      if (preOpenConfirmOnly) {
        await sleep(800);
        return { preOpened: true };
      }
    }

    // Confirm withdrawal in the custom confirmation dialog.
    for (let i = 0; i < 10; i += 1) {
      try {
        const confirmRes = await session.evaluate(`(() => {
          const visible = (el) => {
            if (!el || el.hidden) return false;
            const st = window.getComputedStyle(el);
            if (!st || st.display === 'none' || st.visibility === 'hidden') return false;
            const r = el.getBoundingClientRect();
            return r.width > 0 && r.height > 0;
          };
          const dialogs = Array.from(document.querySelectorAll('dialog[open], [role="dialog"], .account-delete-dialog')).filter(visible);
          const dlg = dialogs[dialogs.length - 1];
          if (!dlg) return { confirmed: false };
          const btns = Array.from(dlg.querySelectorAll('button')).filter(visible);
          const confirmBtn = btns.find((b) => /^(?:turn off|disable|confirm|wyłącz|wyłącz raporty|ok|yes|tak)$/i.test((b.textContent || '').trim()))
            || btns.find((b) => !/^(?:cancel|close|anuluj|zamknij|×|x)$/i.test((b.textContent || '').trim()));
          if (!confirmBtn) return { confirmed: false };
          confirmBtn.click();
          return { confirmed: true, label: (confirmBtn.textContent || '').trim() };
        })()`);
        if (confirmRes?.confirmed) {
          if (typeof onAfterConfirmClick === 'function') {
            try {
              await onAfterConfirmClick(session, confirmRes);
            } catch {
              // Screenshot capture is best-effort only.
            }
          }
          return confirmRes;
        }
      } catch (err) {
        // Process may die/restart immediately upon confirmation (expected for D4a/D4b/D4).
        return { confirmed: true, cdpDisconnected: err.message };
      }
      await sleep(500);
    }
    throw new Error('Account withdrawal confirmation dialog button not found via CDP');
  });
}

function createScreenCaptureSession(outDir) {
  const screensDir = path.join(outDir, 'screens');
  mkdirSync(screensDir, { recursive: true });
  const records = [];
  return {
    screensDir,
    records,
    flush() {
      try {
        writeFileSync(path.join(screensDir, 'screens-manifest.json'), `${JSON.stringify({ screens: records }, null, 2)}\n`);
      } catch {
        // Ignore screenshot manifest write errors.
      }
    },
  };
}

function captureForegroundAppPng(screenSession, { id, phase, label, fileName, pkgName = PACKAGE_ID }) {
  try {
    if (!isEmulatorPresentInAdbDevices().present) {
      screenSession.records.push({ id, phase, label, file: fileName, status: 'missing', reason: 'emulator_lost' });
      return false;
    }
    const fg = getAppForegroundState(pkgName);
    if (!fg.inForeground) {
      logInfo(`[qa-screen] Skipping ${fileName}: app ${pkgName} not in foreground`);
      screenSession.records.push({ id, phase, label, file: fileName, status: 'missing', reason: 'app_not_in_foreground' });
      return false;
    }
    const pngBuf = execFileSync('adb', ['exec-out', 'screencap', '-p'], {
      encoding: null,
      timeoutMs: 20_000,
      maxBuffer: 16 * 1024 * 1024,
    });
    if (!isPngBuffer(pngBuf)) {
      screenSession.records.push({ id, phase, label, file: fileName, status: 'missing', reason: 'invalid_png_header' });
      return false;
    }
    writeFileSync(path.join(screenSession.screensDir, fileName), pngBuf);
    screenSession.records.push({ id, phase, label, file: fileName, status: 'captured', bytes: pngBuf.length });
    logInfo(`[qa-screen] Captured ${fileName} (${pngBuf.length} bytes)`);
    return true;
  } catch (err) {
    screenSession.records.push({ id, phase, label, file: fileName, status: 'missing', reason: String(err.message || 'screencap_failed').slice(0, 160) });
    logInfo(`[qa-screen] Missing ${fileName}: ${err.message}`);
    return false;
  }
}

async function captureFirstLaunchPromptLanguageScreens(screenSession) {
  try {
    const socketName = await waitForWebViewDevToolsSocket(10);
    if (!socketName) {
      for (const lang of ['pl', 'en']) {
        screenSession.records.push({ id: `core_prompt_${lang}`, phase: 'D1', label: `First-launch consent prompt (${lang.toUpperCase()})`, file: `core-prompt-${lang}.png`, status: 'missing', reason: 'cdp_socket_missing' });
      }
      return;
    }
    await withWebViewCdpSession(socketName, async ({ getSession }) => {
      const session = getSession();
      const initial = await session.evaluate(`(() => {
        const lang = (window.I18N && typeof window.I18N.getLang === 'function' && window.I18N.getLang())
          || document.documentElement.lang
          || '';
        return { lang };
      })()`);

      for (const lang of ['pl', 'en']) {
        const prep = await session.evaluate(`(() => {
          if (window.I18N && typeof window.I18N.setLang === 'function') {
            window.I18N.setLang(${JSON.stringify(lang)});
          } else {
            const btn = document.querySelector('.lang-btn[data-lang=' + ${JSON.stringify(lang)} + ']');
            if (btn) btn.click();
          }
          const visible = (el) => {
            if (!el || el.hidden) return false;
            const st = window.getComputedStyle(el);
            if (!st || st.display === 'none' || st.visibility === 'hidden' || st.opacity === '0') return false;
            const r = el.getBoundingClientRect();
            return r.width > 0 && r.height > 0;
          };
          const dlg = [document.getElementById('diagnosticsConsentDialog'), document.getElementById('pokerDiagnosticsConsentDialog'), ...document.querySelectorAll('dialog[open], [role="dialog"]')]
            .find((el) => visible(el) && /(?:accept all|akceptuj wszystko|reject all|odrzuć wszystko|i agree|zgadzam się|no, thanks|nie, dziękuję)/i.test(el.textContent || ''));
          if (dlg && typeof dlg.scrollIntoView === 'function') {
            dlg.scrollIntoView({ behavior: 'instant', block: 'center', inline: 'nearest' });
          }
          const activeLang = (window.I18N && typeof window.I18N.getLang === 'function' && window.I18N.getLang()) || null;
          return { visible: Boolean(dlg), activeLang };
        })()`);
        await sleep(500);
        if (prep?.visible) {
          captureForegroundAppPng(screenSession, {
            id: `core_prompt_${lang}`,
            phase: 'D1',
            label: `First-launch consent prompt (${lang.toUpperCase()}, active=${prep.activeLang || 'unknown'})`,
            fileName: `core-prompt-${lang}.png`,
          });
        } else {
          screenSession.records.push({ id: `core_prompt_${lang}`, phase: 'D1', label: `First-launch consent prompt (${lang.toUpperCase()})`, file: `core-prompt-${lang}.png`, status: 'missing', reason: 'prompt_not_visible' });
        }
      }

      if (initial?.lang === 'pl' || initial?.lang === 'en') {
        await session.evaluate(`(() => {
          if (window.I18N && typeof window.I18N.setLang === 'function') window.I18N.setLang(${JSON.stringify(initial.lang)});
        })()`);
        await sleep(300);
      }
    });
  } catch (err) {
    logInfo(`[qa-screen] Failed PL/EN prompt captures: ${err.message}`);
  }
}

async function captureAccountSectionScreen(screenSession, { id, phase, label, fileName }) {
  try {
    const socketName = await waitForWebViewDevToolsSocket(12);
    if (!socketName) {
      screenSession.records.push({ id, phase, label, file: fileName, status: 'missing', reason: 'cdp_socket_missing' });
      return false;
    }
    let ready = false;
    await withWebViewCdpSession(socketName, async ({ getSession, ensureOnPath }) => {
      await ensureOnPath('/account.html');
      const session = getSession();
      for (let i = 0; i < 8; i += 1) {
        const res = await session.evaluate(`(() => {
          const root = document.getElementById('privacyCenter') || document.getElementById('accountMore') || document.body;
          const container = document.getElementById('diagnosticsConsentSetting')
            || Array.from(root.querySelectorAll('section,div,fieldset')).find(
              (el) => /crash reports|raporty o awariach/i.test(el.textContent || '') && el.querySelector('button, input[type="checkbox"], [role="switch"]')
            ) || root.querySelector('[data-diagnostics-consent], #diagnosticsConsentSection') || root;
          if (!container) return { ok: false };
          container.scrollIntoView({ behavior: 'instant', block: 'center', inline: 'nearest' });
          const r = container.getBoundingClientRect();
          return { ok: r.width > 0 && r.height > 0 };
        })()`);
        if (res?.ok) {
          ready = true;
          break;
        }
        await sleep(500);
      }
    });
    await sleep(400);
    if (!ready) {
      screenSession.records.push({ id, phase, label, file: fileName, status: 'missing', reason: 'account_more_section_missing' });
      return false;
    }
    return captureForegroundAppPng(screenSession, { id, phase, label, fileName });
  } catch (err) {
    screenSession.records.push({ id, phase, label, file: fileName, status: 'missing', reason: String(err.message || 'capture_error').slice(0, 160) });
    return false;
  }
}

// App contract (PR agy/1306-t014-consent): window.PokerDiagnosticsQa.setFault(name) / clearFaults().
// Crash faults are consumed once; fail_* faults stay armed until clearFaults().
const QA_FAULT_NAMES = Object.freeze({
  qaCrashBeforeCutoff: 'crash_before_cutoff',
  qaCrashAfterCutoff: 'crash_after_cutoff',
  qaCrashDuringPrefsWrite: 'crash_during_prefs_write',
  qaFailNextPrefsWrite: 'fail_prefs_write',
  qaFailReconcileWrite: 'fail_reconcile_write',
  qaFailNextCleanup: 'fail_cleanup',
});

async function armQaCrashOrFailureHook(hookName) {
  const fault = QA_FAULT_NAMES[hookName];
  if (!fault) throw new Error(`Unknown QA hook ${hookName}`);
  return callPokerDiagnosticsQaViaCdp('setFault', fault, { navigateTo: null, allowError: true });
}

async function clearQaFaults() {
  return callPokerDiagnosticsQaViaCdp('clearFaults', undefined, { navigateTo: null, allowError: true });
}

async function triggerWithdrawalWithArmedCrashHook(hookName, pidBefore) {
  const hookRes = await armQaCrashOrFailureHook(hookName);
  const pidNow = getAppPid();
  if (!pidNow || pidNow !== pidBefore || (hookRes?.error && /closed|target|socket/i.test(hookRes.error))) {
    return { hookRes, triggeredDirectly: true };
  }
  await driveAccountToggleViaCdp({ targetGranted: false });
  return { hookRes, triggeredDirectly: false };
}

async function waitForProcessDeath(oldPid, maxWaitSec = 20, pkgName = PACKAGE_ID) {
  if (!oldPid) {
    const pidNow = resolveMainAppPidSafe(pkgName);
    return { died: !pidNow, pidAfter: pidNow || '' };
  }
  for (let i = 0; i < maxWaitSec * 2; i += 1) {
    const pidRes = adbAllowFail(['shell', 'pidof', pkgName], { timeoutMs: 10_000 });
    const pidofStdout = pidRes.ok ? pidRes.stdout : '';
    if (!isPidRunningInPidof(pidofStdout, oldPid)) {
      return { died: true, pidAfter: resolveMainAppPidSafe(pkgName) || '' };
    }
    await sleep(500);
  }
  return { died: false, pidAfter: resolveMainAppPidSafe(pkgName) || '' };
}

async function relaunchAfterArmedCrashAndWaitForWebView(oldPid, phaseLabel, options = {}) {
  const {
    maxDeathWaitSec = 20,
    maxSocketWaitSec = 35,
    pkgName = PACKAGE_ID,
  } = options;
  const death = await waitForProcessDeath(oldPid, maxDeathWaitSec, pkgName);
  if (!death.died) {
    logInfo(`${phaseLabel}: expected process death for pid=${oldPid} within ${maxDeathWaitSec}s, but pid still alive (${death.pidAfter || 'unknown'})`);
    return { death, newPid: death.pidAfter || '', socketName: null };
  }

  // Let ActivityManager finish crash teardown before cleanly force-stopping/launching.
  await sleep(1000);
  adbAllowFail(['shell', 'am', 'force-stop', pkgName], { timeoutMs: 15_000 });
  coldStartApp();

  const retryAtSec = Math.floor(maxSocketWaitSec / 2);
  let retried = false;
  for (let sec = 0; sec < maxSocketWaitSec; sec += 1) {
    const newPid = resolveMainAppPidSafe(pkgName);
    const fg = newPid ? getAppForegroundState(pkgName) : { inForeground: false };
    if (newPid && newPid !== oldPid && fg.inForeground) {
      const socketName = findWebViewDevToolsSocket(pkgName, { targetPid: newPid, requirePidMatch: true });
      if (socketName) {
        await waitForAppSettle(2);
        return { death, newPid, socketName };
      }
    }
    if (!retried && sec >= retryAtSec) {
      retried = true;
      logInfo(`${phaseLabel}: retrying coldStartApp after ${sec}s without foreground WebView socket`);
      adbAllowFail(['shell', 'am', 'force-stop', pkgName], { timeoutMs: 15_000 });
      coldStartApp();
    }
    await sleep(1000);
  }

  const finalPid = resolveMainAppPidSafe(pkgName);
  logInfo(`${phaseLabel}: timed out after ${maxSocketWaitSec}s waiting for WebView DevTools socket (pid=${finalPid || 'none'})`);
  return { death, newPid: finalPid || '', socketName: null };
}

async function waitForProcessRestart(oldPid, maxWaitSec = 20) {
  let sawExit = false;
  for (let i = 0; i < maxWaitSec * 2; i += 1) {
    const pidNow = resolveMainAppPidSafe();
    if (!pidNow || pidNow !== oldPid) sawExit = true;
    if (sawExit && pidNow && pidNow !== oldPid) {
      const fg = getAppForegroundState();
      if (fg.inForeground) {
        return { restarted: true, newPid: pidNow };
      }
    }
    await sleep(500);
  }
  return { restarted: false, newPid: resolveMainAppPidSafe() };
}

function resolveMainAppPidSafe(pkgName = PACKAGE_ID) {
  try {
    return resolveMainAppPid(pkgName);
  } catch {
    return getAppPid(pkgName);
  }
}

async function waitForPendingReportsDrain(maxWaitSec = 90) {
  let latestPaths = listFullAppDataDirViaRunAs();
  for (let elapsed = 0; elapsed < maxWaitSec; elapsed += 10) {
    await waitForAppSettle(10);
    assertEmulatorAlive(`drain-wait@${elapsed}s`);
    latestPaths = listFullAppDataDirViaRunAs();
    const remaining = latestPaths.filter(isCrashlyticsPendingReportFilePath);
    if (elapsed >= 20 && remaining.length === 0) {
      await waitForAppSettle(5);
      break;
    }
  }
  return latestPaths.filter(isCrashlyticsPendingReportFilePath);
}

function verifyRuntimeComponentsDisabled(manifestInfo, pkgName = PACKAGE_ID, { includeGate = true } = {}) {
  const manifestTransport = (manifestInfo?.transportComponents || []).filter((c) => DATATRANSPORT_COMPONENT_NAMES.includes(c.name));
  const manifestGates = manifestInfo?.gateComponents || [];
  if (manifestTransport.length === 0 || manifestGates.length === 0) {
    return {
      allDisabled: false,
      enabledUnexpectedly: ['missing_manifest_components'],
      pkgComponents: {},
    };
  }
  const pkgDump = adbAllowFail(['shell', 'dumpsys', 'package', pkgName], { timeoutMs: 15_000 });
  if (!pkgDump.ok) {
    return { allDisabled: false, enabledUnexpectedly: ['dumpsys_package_failed'], pkgComponents: {} };
  }
  const pkgComponents = parseDumpsysPackageComponents(pkgDump.stdout, pkgName);
  // The gate may legitimately stay enabled when an older-version grant is read as `unset` (plan §2/§4.7);
  // callers checking only the transport kill switch pass includeGate=false.
  const targets = [
    ...DATATRANSPORT_COMPONENT_NAMES,
    ...(includeGate ? manifestGates.map((g) => g.name) : []),
  ];
  const manifestList = [
    ...(manifestInfo?.transportComponents || []),
    ...(includeGate ? manifestGates : []),
  ];
  const res = areComponentsDisabledInRuntime(targets, manifestList, pkgComponents);
  return { ...res, pkgComponents };
}

function triggerSystemStartBeforeLobby(pkgName = PACKAGE_ID) {
  const dumpRes = adbAllowFail(['shell', 'dumpsys', 'jobscheduler'], { timeoutMs: 15_000 });
  const jobs = dumpRes.ok ? parseJobSchedulerJobs(dumpRes.stdout, pkgName) : [];
  const jobRunOutputs = [];
  for (const job of jobs) {
    const runRes = adbAllowFail(['shell', 'cmd', 'jobscheduler', 'run', '-f', pkgName, job.jobId], { timeoutMs: 15_000 });
    jobRunOutputs.push({
      jobId: job.jobId,
      service: job.service,
      ok: runRes.ok,
      output: `${runRes.stdout} ${runRes.stderr}`.trim().slice(0, 200),
    });
  }
  const bcastRes = adbAllowFail([
    'shell', 'am', 'broadcast', '-n',
    `${pkgName}/com.google.android.datatransport.runtime.scheduling.jobscheduling.AlarmManagerSchedulerBroadcastReceiver`,
  ], { timeoutMs: 15_000 });
  return {
    jobsFound: jobs,
    jobRunOutputs,
    broadcastOk: bcastRes.ok,
    broadcastOutput: `${bcastRes.stdout} ${bcastRes.stderr}`.trim().slice(0, 200),
  };
}

async function runPostUpgradeSystemTriggerWithEvidence({
  phaseLabel,
  pkgName = PACKAGE_ID,
  manifestInfo,
  logcatPath,
  maxWaitSec = 20,
}) {
  const trackedComponents = [
    ...DATATRANSPORT_COMPONENT_NAMES,
    ...((manifestInfo?.gateComponents || []).map((g) => g.name)),
  ];
  const allPidsBefore = getAllAppPids(pkgName);
  const wasRunningBeforeTrigger = allPidsBefore.length > 0;
  const compBefore = verifyRuntimeComponentsDisabled(manifestInfo, pkgName, { includeGate: false });
  const beforeStates = extractDumpsysComponentStates(compBefore.pkgComponents, trackedComponents).states;

  const trigLogStart = readLogcatLineCount(logcatPath) + 1;
  const sysTrigger = triggerSystemStartBeforeLobby(pkgName);

  const observedNewPidsSet = new Set();
  let diagEval = { foundConsentSkipped: false, consentSkippedPids: [], pidsSeen: [], lines: [] };
  for (let sec = 0; sec <= maxWaitSec; sec += 1) {
    for (const pid of getAllAppPids(pkgName)) {
      if (!allPidsBefore.includes(pid)) observedNewPidsSet.add(pid);
    }
    const trigLogEnd = readLogcatLineCount(logcatPath);
    const trigLogText = readLogcatWindow(logcatPath, trigLogStart, trigLogEnd);
    diagEval = findPokerDiagnosticsConsentSkippedInWindow(trigLogText, [...observedNewPidsSet], allPidsBefore);
    if (diagEval.foundConsentSkipped) {
      // Allow a brief beat after logging for any adjacent PackageManager disable call to settle.
      await sleep(1000);
      break;
    }
    if (sec < maxWaitSec) await sleep(1000);
  }

  let compAfter = verifyRuntimeComponentsDisabled(manifestInfo, pkgName, { includeGate: false });
  if (diagEval.foundConsentSkipped && !compAfter.allDisabled) {
    await sleep(2000);
    compAfter = verifyRuntimeComponentsDisabled(manifestInfo, pkgName, { includeGate: false });
  }
  const finalLogEnd = readLogcatLineCount(logcatPath);
  diagEval = findPokerDiagnosticsConsentSkippedInWindow(
    readLogcatWindow(logcatPath, trigLogStart, finalLogEnd),
    [...observedNewPidsSet],
    allPidsBefore,
  );
  const afterStates = extractDumpsysComponentStates(compAfter.pkgComponents, trackedComponents).states;

  let diagnosis = 'components_disabled_after_trigger';
  if (!compAfter.allDisabled) {
    if (diagEval.foundConsentSkipped && !wasRunningBeforeTrigger) {
      diagnosis = 'app_bug_components_enabled_after_consent_skipped';
    } else if (wasRunningBeforeTrigger) {
      diagnosis = 'app_already_running_before_trigger';
    } else {
      diagnosis = 'no_new_pid_consent_skipped_log_within_timeout';
    }
  }

  const allObservedNewPids = [...new Set([
    ...observedNewPidsSet,
    ...(diagEval.pidsSeen || []).filter((pid) => !allPidsBefore.includes(pid)),
  ])];

  const evidence = {
    diagnosis,
    wasRunningBeforeTrigger,
    allPidsBefore,
    observedNewPids: allObservedNewPids,
    jobsFound: sysTrigger.jobsFound.length,
    jobRunOutputs: sysTrigger.jobRunOutputs,
    broadcastOk: sysTrigger.broadcastOk,
    broadcastOutput: sysTrigger.broadcastOutput,
    beforeStates,
    afterStates,
    enabledUnexpectedlyAfter: compAfter.enabledUnexpectedly,
    foundConsentSkipped: diagEval.foundConsentSkipped,
    consentSkippedPids: diagEval.consentSkippedPids,
    pidsSeenInDiagLog: diagEval.pidsSeen,
    pokerDiagnosticsLines: diagEval.lines,
  };

  process.stdout.write(
    `\n[qa-trigger] === ${phaseLabel} system-trigger evidence ===\n`
    + `diagnosis=${evidence.diagnosis}\n`
    + `wasRunningBefore=${evidence.wasRunningBeforeTrigger}, allPidsBefore=${JSON.stringify(evidence.allPidsBefore)}, observedNewPids=${JSON.stringify(evidence.observedNewPids)}\n`
    + `jobsFound=${evidence.jobsFound}, jobRunOutputs=${JSON.stringify(evidence.jobRunOutputs)}, broadcastOk=${evidence.broadcastOk}\n`
    + `beforeStates=${JSON.stringify(evidence.beforeStates)}\n`
    + `afterStates=${JSON.stringify(evidence.afterStates)}\n`
    + `consentSkippedFound=${evidence.foundConsentSkipped}, consentSkippedPids=${JSON.stringify(evidence.consentSkippedPids)}\n`
    + `PokerDiagnostics lines (${evidence.pokerDiagnosticsLines.length}):\n`
    + `${evidence.pokerDiagnosticsLines.length ? evidence.pokerDiagnosticsLines.join('\n') : '(none)'}\n`,
  );

  return { sysTrigger, compAfter, evidence };
}

function runBmgrBackupAndRestore(apkPath, pkgName = PACKAGE_ID) {
  const enabledRes = adbAllowFail(['shell', 'bmgr', 'enabled'], { timeoutMs: 10_000 });
  if (!enabledRes.ok || /not\s+supported/i.test(`${enabledRes.stdout} ${enabledRes.stderr}`)) {
    return { supported: false, restored: false, reason: `bmgr enabled unavailable: ${(enabledRes.stderr || enabledRes.stdout).trim()}` };
  }
  adbAllowFail(['shell', 'bmgr', 'enable', 'true'], { timeoutMs: 10_000 });
  const transportsRes = adbAllowFail(['shell', 'bmgr', 'list', 'transports'], { timeoutMs: 10_000 });
  const parsedTransports = parseBmgrTransports(transportsRes.stdout);
  if (!parsedTransports.localTransport) {
    return { supported: false, restored: false, reason: `No LocalTransport in bmgr list transports (${parsedTransports.transports.join(', ') || 'none'})` };
  }
  adbAllowFail(['shell', 'bmgr', 'transport', parsedTransports.localTransport], { timeoutMs: 10_000 });
  const backupRes = adbAllowFail(['shell', 'bmgr', 'backupnow', pkgName], { timeoutMs: 30_000 });
  const backupEval = evaluateBmgrResult({ output: backupRes.stdout, stderr: backupRes.stderr, ok: backupRes.ok });
  if (!backupEval.supported) {
    return { supported: false, restored: false, reason: `bmgr backupnow unsupported: ${backupEval.reason}` };
  }
  if (!backupEval.success) {
    return { supported: true, restored: false, reason: `bmgr backupnow failed: ${backupEval.reason}` };
  }

  installFreshApk(apkPath, pkgName);
  let restoreRes = adbAllowFail(['shell', 'bmgr', 'restore', '1', pkgName], { timeoutMs: 30_000 });
  let restoreEval = evaluateBmgrResult({ output: restoreRes.stdout, stderr: restoreRes.stderr, ok: restoreRes.ok });
  if (!restoreEval.success) {
    restoreRes = adbAllowFail(['shell', 'bmgr', 'restore', pkgName], { timeoutMs: 30_000 });
    restoreEval = evaluateBmgrResult({ output: restoreRes.stdout, stderr: restoreRes.stderr, ok: restoreRes.ok });
  }
  if (!restoreEval.supported) {
    return { supported: false, restored: false, reason: `bmgr restore unsupported: ${restoreEval.reason}` };
  }
  return {
    supported: true,
    restored: restoreEval.success,
    transport: parsedTransports.localTransport,
    reason: restoreEval.reason,
  };
}

function analyzePcapWindows(pcapPath, pcapMarkers, windows) {
  const tsharkText = runTshark(pcapPath);
  const clock = computePcapClockOffset(tsharkText, pcapMarkers || []);
  const offsetSec = clock.offsetSec;
  const summaries = {};
  for (const [winKey, range] of Object.entries(windows || {})) {
    if (!Array.isArray(range) || typeof range[0] !== 'number') continue;
    summaries[winKey] = extractHostsFromCaptureText(tsharkText, {
      minEpoch: range[0] + offsetSec,
      ...(typeof range[1] === 'number' ? { maxEpoch: range[1] + offsetSec } : {}),
    });
  }
  return { tsharkText, offsetSec, clock, summaries };
}

function buildSafeWindowReportMap(summaries, routeDevByWindow) {
  const out = {};
  for (const [winKey, summary] of Object.entries(summaries || {})) {
    out[winKey] = {
      routeDev: routeDevByWindow?.[winKey] || 'none',
      diagnosticsHosts: summary?.diagnosticsHosts || {},
      internetHosts: getNonDiagnosticsInternetHosts(summary?.hostCounts || {}),
    };
  }
  return out;
}

function cmdBumpConsentVersion() {
  const mobilePokerDir = process.argv[3];
  const metaOutPath = process.argv[4] || '';
  if (!mobilePokerDir) throw new Error('Usage: bump-consent-version <mobilePokerDir> [metaOutPath]');
  const filesMap = collectTextFilesMap(mobilePokerDir);
  const bumped = bumpConsentVersionInSource(filesMap);
  for (const [relPath, updated] of Object.entries(bumped.updatedFiles)) {
    writeFileSync(path.join(mobilePokerDir, relPath), updated, 'utf8');
  }
  const meta = {
    previousVersion: bumped.previousVersion,
    nextVersion: bumped.nextVersion,
    matchedLocations: bumped.matchedLocations,
  };
  if (metaOutPath) {
    mkdirSync(path.dirname(metaOutPath), { recursive: true });
    writeFileSync(metaOutPath, JSON.stringify(meta, null, 2));
  }
  process.stdout.write(`${JSON.stringify(meta)}\n`);
}

function resolveQaRunMarker(fallback = '') {
  const raw = process.env.QA_RUN_MARKER !== undefined ? process.env.QA_RUN_MARKER : fallback;
  const trimmed = String(raw || '').trim();
  if (!trimmed) return '';
  if (!isValidQaRunMarker(trimmed)) {
    throw new Error(`Invalid QA_RUN_MARKER "${trimmed}": must match [a-z0-9-]{1,40}`);
  }
  return trimmed;
}

async function applyStageQaRunMarkerIfSet(marker) {
  if (!marker) return;
  await callPokerDiagnosticsQaViaCdp('setRunMarker', marker, { navigateTo: null });
}

function cmdVerifyApkPairSignature() {
  const apkA = process.argv[3];
  const apkB = process.argv[4];
  if (!apkA || !apkB) throw new Error('Usage: verify-apk-pair-signature <apkA> <apkB>');
  const apksigner = findSdkBinary('apksigner');
  if (!apksigner) throw new Error('apksigner binary not found');
  const outA = runCmd(apksigner, ['verify', '--verbose', '--print-certs', apkA], { timeoutMs: 30_000 });
  const outB = runCmd(apksigner, ['verify', '--verbose', '--print-certs', apkB], { timeoutMs: 30_000 });
  const shaA = parseApksignerCertSha256(outA);
  const shaB = parseApksignerCertSha256(outB);
  if (!shaA || !shaB || shaA !== shaB) {
    const digestLines = (text) => String(text || '').split(/\r?\n/).filter((l) => /digest|Signer|Verified/i.test(l)).slice(0, 8).join(' | ');
    throw new Error(`APK signing certificate mismatch: shaA=${shaA || 'missing'}, shaB=${shaB || 'missing'}; A: ${digestLines(outA)}; B: ${digestLines(outB)}`);
  }
  process.stdout.write(`Verified matching APK signing certificate SHA-256: ${shaA}\n`);
}

function cmdVerifyD8Static() {
  const apkPath = process.argv[3];
  const wwwDir = process.argv[4];
  if (!apkPath || !wwwDir) throw new Error('Usage: verify-d8-static <apkPath> <wwwDir>');
  const dumped = dumpApkMergedManifest(apkPath);
  const manifest = inspectT014MergedManifest(dumped.text, 'pl.kcswh.arcadepoker');
  // #1306 Gate F: the Production artifact is consent-eligible (the SDK still starts only after consent).
  if (!manifest.ok || manifest.pokerDiagnosticsEnabled !== 'true') {
    throw new Error(`D8 static manifest check failed: ok=${manifest.ok}, pokerDiagnosticsEnabled=${manifest.pokerDiagnosticsEnabled}, hasFirebaseInit=${manifest.hasFirebaseInitProvider}`);
  }
  const bundleFiles = collectTextFilesMap(wwwDir);
  const hookCheck = checkPackagedBundleForStageQaHook(bundleFiles);
  if (!hookCheck.ok) {
    throw new Error(`D8 static bundle check found Stage QA hook symbols: ${JSON.stringify(hookCheck.findings)}`);
  }
  process.stdout.write(`D8 static verification PASS: tool=${dumped.tool}, pkg=${manifest.packageName}, pokerDiagnosticsEnabled=${manifest.pokerDiagnosticsEnabled}, bundleFiles=${Object.keys(bundleFiles).length}\n`);
}

async function cmdTestT014Core() {
  const outDir = process.env.QA_OUT_DIR;
  const apkDir = process.env.APK_DIR;
  const t014Pr = process.env.T014_PR || '0';
  const t014Sha = process.env.T014_SHA;
  const qaRunMarker = resolveQaRunMarker();
  if (!outDir || !apkDir || !t014Sha) throw new Error('QA_OUT_DIR, APK_DIR, T014_SHA are required');
  mkdirSync(outDir, { recursive: true });

  const logcatPath = path.join(process.env.RUNNER_TEMP || os.tmpdir(), 'qa-logcat-t014-core.txt');
  let logcatHandle = null;
  const screenSession = createScreenCaptureSession(outDir);
  const checks = [];
  const state = {
    t014Pr,
    t014Sha,
    qaRunMarker,
    executionCompleted: false,
    failedPhase: null,
    clockInfo: { offsetMs: 0, tzOffsetMs: 0, year: new Date().getUTCFullYear(), refMonth: new Date().getUTCMonth() + 1 },
    staticManifest: null,
    coreStartEpoch: Date.now() / 1000,
    scenarioWindows: {},
    windows: {},
    routeDevByWindow: {},
    pcapMarkers: [],
    checks,
  };

  let currentPhase = 't014-core:init';
  try {
    currentPhase = 't014-core:static-manifest';
    const apkPath = findApkPath(apkDir, t014Sha);
    const dumped = dumpApkMergedManifest(apkPath);
    const manifestInfo = inspectT014MergedManifest(dumped.text, PACKAGE_ID);
    state.staticManifest = {
      tool: dumped.tool,
      packageName: manifestInfo.packageName,
      hasFirebaseInitProvider: manifestInfo.hasFirebaseInitProvider,
      crashlyticsCollectionEnabled: manifestInfo.crashlyticsCollectionEnabled,
      pokerDiagnosticsEnabled: manifestInfo.pokerDiagnosticsEnabled,
      transportDefaultsDisabled: manifestInfo.transportDefaultsDisabled,
    };
    const staticOk = manifestInfo.ok && manifestInfo.pokerDiagnosticsEnabled === 'true' && manifestInfo.transportDefaultsDisabled;
    checks.push({
      id: 't014_core_static_manifest',
      phase: 'T014 Static',
      name: 'Merged manifest has no FirebaseInitProvider, eligibility=true, components disabled',
      status: staticOk ? 'PASS' : 'FAIL',
      details: `tool=${dumped.tool}, firebaseInit=${manifestInfo.hasFirebaseInitProvider}, collection=${manifestInfo.crashlyticsCollectionEnabled}, eligible=${manifestInfo.pokerDiagnosticsEnabled}, transportDisabled=${manifestInfo.transportDefaultsDisabled}`,
    });
    if (!staticOk) throw new Error('Static manifest check failed for T014 Core');

    currentPhase = 't014-core:preflight';
    await ensureEmulatorReadyBeforeScenarios('T014 Core');
    logcatHandle = startBackgroundLogcat(logcatPath);
    await logcatHandle.ensureRunning(currentPhase);
    state.clockInfo = probeDeviceClockInfo();
    emitPcapMarker(state, 't014-core-start');
    state.coreStartEpoch = Date.now() / 1000;

    // D1: Fresh install -> prompt -> No, thanks -> selftest, crash, relaunch
    currentPhase = 't014-core:d1';
    await logcatHandle.ensureRunning(currentPhase);
    const d1Start = Date.now() / 1000;
    const d1LogStart = readLogcatLineCount(logcatPath) + 1;
    installFreshApk(apkPath);
    setDiagnosticsLogProps();
    coldStartApp();
    await waitForAppSettle(4);
    const d1Pid1 = resolveMainAppPidSafe();
    const d1Prompt = await inspectPromptViaCdp(10);
    if (!d1Prompt.visible) throw new Error('D1: expected consent prompt on fresh install');
    await captureFirstLaunchPromptLanguageScreens(screenSession);
    await clickPromptChoiceViaCdp('decline');
    const d1ConsentAfter = await callPokerDiagnosticsQaViaCdp('getConsent', undefined, { navigateTo: null });
    await triggerSelfTest();
    await waitForAppSettle(4);
    await triggerAndVerifyAppCrash({ phaseLabel: 'D1', logcatPath, logcatHandle, allowForceStopAfterAmCrash: true });
    coldStartApp();
    await waitForAppSettle(3);
    const d1Pid2 = resolveMainAppPidSafe();
    const d1RePrompt = await inspectPromptViaCdp(4);
    await runOnlineNoDiagWindow(state, 'd1', 20);
    const d1LogEnd = readLogcatLineCount(logcatPath);
    const d1Files = listFullAppDataDirViaRunAs();
    const d1Forbidden = matchForbiddenPreConsentPaths(d1Files);
    const d1LogEval = evaluateTestCPreLogcat(readLogcatWindow(logcatPath, d1LogStart, d1LogEnd), [d1Pid1, d1Pid2].filter(Boolean));
    const d1End = Date.now() / 1000;
    state.scenarioWindows.d1 = [d1Start, d1End];
    const d1Ok = d1ConsentAfter?.state === 'denied' && d1ConsentAfter?.firebaseInitialized === false && !d1RePrompt.visible && d1Forbidden.ok && d1LogEval.ok;
    checks.push({
      id: 'd1_refusal_no_thanks',
      phase: 'D1',
      name: 'Prompt Reject all -> denied, 0 SDK files, no re-prompt',
      status: d1Ok ? 'PASS' : 'FAIL',
      details: `consent=${JSON.stringify(d1ConsentAfter)}, reprompt=${d1RePrompt.visible}, forbiddenFiles=${d1Forbidden.matchedPaths.length}, logcatOk=${d1LogEval.ok}`,
    });
    // Evidence only: Account #accountMore toggle in OFF state (signed-out guest after D1 decline).
    await captureAccountSectionScreen(screenSession, {
      id: 'core_account_toggle_off',
      phase: 'D1',
      label: 'Account #accountMore crash-reports toggle OFF (guest)',
      fileName: 'core-account-toggle-off.png',
    });

    // D2: Fresh install -> Back without choice -> unset, 0 SDK files, prompt returns
    currentPhase = 't014-core:d2';
    await logcatHandle.ensureRunning(currentPhase);
    const d2Start = Date.now() / 1000;
    const d2LogStart = readLogcatLineCount(logcatPath) + 1;
    installFreshApk(apkPath);
    setDiagnosticsLogProps();
    coldStartApp();
    await waitForAppSettle(4);
    const d2Pid1 = resolveMainAppPidSafe();
    const d2Prompt = await inspectPromptViaCdp(10);
    if (!d2Prompt.visible) throw new Error('D2: expected consent prompt on fresh install');
    adb(['shell', 'input', 'keyevent', '4'], { timeoutMs: 10_000 });
    await waitForAppSettle(2);
    const d2ConsentAfter = await callPokerDiagnosticsQaViaCdp('getConsent', undefined, { navigateTo: null });
    await triggerSelfTest();
    await waitForAppSettle(4);
    await triggerAndVerifyAppCrash({ phaseLabel: 'D2', logcatPath, logcatHandle, allowForceStopAfterAmCrash: true });
    coldStartApp();
    await waitForAppSettle(4);
    const d2Pid2 = resolveMainAppPidSafe();
    const d2PromptReturns = await inspectPromptViaCdp(10);
    await runOnlineNoDiagWindow(state, 'd2', 20);
    const d2LogEnd = readLogcatLineCount(logcatPath);
    const d2Files = listFullAppDataDirViaRunAs();
    const d2Forbidden = matchForbiddenPreConsentPaths(d2Files);
    const d2LogEval = evaluateTestCPreLogcat(readLogcatWindow(logcatPath, d2LogStart, d2LogEnd), [d2Pid1, d2Pid2].filter(Boolean));
    const d2End = Date.now() / 1000;
    state.scenarioWindows.d2 = [d2Start, d2End];
    const d2Ok = d2ConsentAfter?.state === 'unset' && d2ConsentAfter?.firebaseInitialized === false && d2PromptReturns.visible && d2Forbidden.ok && d2LogEval.ok;
    checks.push({
      id: 'd2_back_keeps_unset',
      phase: 'D2',
      name: 'Prompt Back -> unset, 0 SDK files, prompt returns',
      status: d2Ok ? 'PASS' : 'FAIL',
      details: `consent=${JSON.stringify(d2ConsentAfter)}, promptReturns=${d2PromptReturns.visible}, forbiddenFiles=${d2Forbidden.matchedPaths.length}, logcatOk=${d2LogEval.ok}`,
    });

    // D3: Grant via prompt -> selftest, crash, relaunch -> upload
    currentPhase = 't014-core:d3';
    await logcatHandle.ensureRunning(currentPhase);
    const d3Start = Date.now() / 1000;
    installFreshApk(apkPath);
    setDiagnosticsLogProps();
    coldStartApp();
    await waitForAppSettle(4);
    await applyStageQaRunMarkerIfSet(qaRunMarker);
    const d3Prompt = await inspectPromptViaCdp(10);
    if (!d3Prompt.visible) throw new Error('D3: expected consent prompt');
    const d3ConsentEpoch = Date.now() / 1000;
    await clickPromptChoiceViaCdp('agree');
    const d3ConsentAfter = await callPokerDiagnosticsQaViaCdp('getConsent', undefined, { navigateTo: null });
    await triggerSelfTest();
    await waitForAppSettle(4);
    const d3PostFiles = matchForbiddenPreConsentPaths(listFullAppDataDirViaRunAs());
    await triggerAndVerifyAppCrash({ phaseLabel: 'D3', logcatPath, logcatHandle, allowForceStopAfterAmCrash: true });
    coldStartApp();
    const d3Remaining = await waitForPendingReportsDrain(90);
    const d3End = Date.now() / 1000;
    state.scenarioWindows.d3 = [d3Start, d3End, d3ConsentEpoch];
    const d3Ok = d3ConsentAfter?.state === 'granted' && d3ConsentAfter?.firebaseInitialized === true && !d3PostFiles.ok && d3Remaining.length === 0;
    checks.push({
      id: 'd3_grant_and_upload',
      phase: 'D3',
      name: 'Grant via prompt -> selftest, crash, drain',
      status: d3Ok ? 'PASS' : 'FAIL',
      details: `consent=${JSON.stringify(d3ConsentAfter)}, sdkFiles=${d3PostFiles.matchedPaths.length}, remainingPending=${d3Remaining.length}`,
    });

    // D14: Grant twice in a row while Firebase is running (shares D3 install)
    currentPhase = 't014-core:d14';
    await logcatHandle.ensureRunning(currentPhase);
    const d14BeforeFiles = listFullAppDataDirViaRunAs().filter((p) => /PersistedInstallation|crashlytics/i.test(p));
    const d14Call1 = await callPokerDiagnosticsQaViaCdp('setConsent', { granted: true }, { navigateTo: null });
    const d14Call2 = await callPokerDiagnosticsQaViaCdp('setConsent', { granted: true }, { navigateTo: null });
    const d14AfterFiles = listFullAppDataDirViaRunAs().filter((p) => /PersistedInstallation|crashlytics/i.test(p));
    const d14FilesPreserved = d14BeforeFiles.length > 0 && d14BeforeFiles.every((p) => d14AfterFiles.includes(p));
    const d14Ok = d14Call1?.state === 'granted' && d14Call1?.firebaseInitialized === true
      && d14Call2?.state === 'granted' && d14Call2?.firebaseInitialized === true && d14FilesPreserved;
    checks.push({
      id: 'd14_idempotent_grant',
      phase: 'D14',
      name: 'Double grant while running is a no-op with intact SDK files',
      status: d14Ok ? 'PASS' : 'FAIL',
      details: `call1=${JSON.stringify(d14Call1)}, call2=${JSON.stringify(d14Call2)}, filesPreserved=${d14FilesPreserved}`,
    });

    // D12: Kill -> cold start without re-granting -> selftest (shares D3/D14 install)
    currentPhase = 't014-core:d12';
    await logcatHandle.ensureRunning(currentPhase);
    const d12Start = Date.now() / 1000;
    const d12LogStart = readLogcatLineCount(logcatPath) + 1;
    forceStopAndStartApp();
    await waitForAppSettle(4);
    const d12Pid = resolveMainAppPidSafe();
    const d12Prompt = await inspectPromptViaCdp(3);
    const d12Consent = await callPokerDiagnosticsQaViaCdp('getConsent', undefined, { navigateTo: null });
    await triggerSelfTest();
    await waitForAppSettle(4);
    const d12LogEnd = readLogcatLineCount(logcatPath);
    const d12LogEval = evaluateTestCPostLogcat(readLogcatWindow(logcatPath, d12LogStart, d12LogEnd), d12Pid ? [d12Pid] : []);
    // Crashlytics uploads queued non-fatal events at the next online app launch.
    forceStopAndStartApp();
    await waitForAppSettle(4);
    const d12Remaining = await waitForPendingReportsDrain(90);
    const d12End = Date.now() / 1000;
    state.scenarioWindows.d12 = [d12Start, d12End];
    const d12Ok = !d12Prompt.visible && d12Consent?.state === 'granted' && d12Consent?.firebaseInitialized === true && d12LogEval.ok && d12Remaining.length === 0;
    checks.push({
      id: 'd12_cold_start_selftest',
      phase: 'D12',
      name: 'Cold start without re-granting attaches reporter & sends selftest',
      status: d12Ok ? 'PASS' : 'FAIL',
      details: `reprompt=${d12Prompt.visible}, consent=${JSON.stringify(d12Consent)}, logcatOk=${d12LogEval.ok}, remaining=${d12Remaining.length}`,
    });
    // Evidence only: Account #accountMore toggle in ON state (signed-out guest with granted consent).
    await captureAccountSectionScreen(screenSession, {
      id: 'core_account_toggle_on',
      phase: 'D12',
      label: 'Account #accountMore crash-reports toggle ON (guest)',
      fileName: 'core-account-toggle-on.png',
    });

    // D13: Injected cleanup failure -> grant refused -> cleanup retried next start
    currentPhase = 't014-core:d13';
    await logcatHandle.ensureRunning(currentPhase);
    installFreshApk(apkPath);
    setDiagnosticsLogProps();
    coldStartApp();
    await waitForAppSettle(3);
    await applyStageQaRunMarkerIfSet(qaRunMarker);
    await callPokerDiagnosticsQaViaCdp('setConsent', { granted: true }, { navigateTo: null });
    await waitForAppSettle(3);
    const d13PidBefore = resolveMainAppPidSafe();
    await armQaCrashOrFailureHook('qaFailNextCleanup');
    await driveAccountToggleViaCdp({ targetGranted: false });
    await waitForProcessRestart(d13PidBefore, 20);
    await waitForAppSettle(3);
    await armQaCrashOrFailureHook('qaFailNextCleanup');
    const d13GrantAttempt = await callPokerDiagnosticsQaViaCdp('setConsent', { granted: true }, { navigateTo: null, allowError: true });
    const d13ConsentAfterFail = await callPokerDiagnosticsQaViaCdp('getConsent', undefined, { navigateTo: null });
    await clearQaFaults();
    forceStopAndStartApp();
    await waitForAppSettle(4);
    const d13FilesAfterRetry = matchForbiddenPreConsentPaths(listFullAppDataDirViaRunAs());
    const d13Refused = Boolean(d13GrantAttempt?.error) || d13ConsentAfterFail?.firebaseInitialized === false;
    const d13Ok = d13Refused && d13ConsentAfterFail?.firebaseInitialized === false && d13FilesAfterRetry.ok;
    checks.push({
      id: 'd13_cleanup_failure_refuses_grant',
      phase: 'D13',
      name: 'Injected cleanup failure refuses grant and retries next start',
      status: d13Ok ? 'PASS' : 'FAIL',
      details: `grantAttempt=${JSON.stringify(d13GrantAttempt)}, afterFail=${JSON.stringify(d13ConsentAfterFail)}, cleanAfterRetry=${d13FilesAfterRetry.ok}`,
    });

    // D10: Injected prefs write failure on grant, withdrawal & reconcile
    currentPhase = 't014-core:d10';
    await logcatHandle.ensureRunning(currentPhase);
    installFreshApk(apkPath);
    setDiagnosticsLogProps();
    coldStartApp();
    await waitForAppSettle(4);
    await applyStageQaRunMarkerIfSet(qaRunMarker);
    await armQaCrashOrFailureHook('qaFailNextPrefsWrite');
    const d10GrantFail = await callPokerDiagnosticsQaViaCdp('setConsent', { granted: true }, { navigateTo: null, allowError: true });
    const d10AfterGrantFail = await callPokerDiagnosticsQaViaCdp('getConsent', undefined, { navigateTo: null });
    const d10GrantFiles = matchForbiddenPreConsentPaths(listFullAppDataDirViaRunAs());
    await clearQaFaults();
    // Now grant normally, then inject prefs write failure on withdrawal + reconcile
    await callPokerDiagnosticsQaViaCdp('setConsent', { granted: true }, { navigateTo: null });
    await waitForAppSettle(3);
    const d10PidBefore = resolveMainAppPidSafe();
    await armQaCrashOrFailureHook('qaFailNextPrefsWrite');
    await armQaCrashOrFailureHook('qaFailReconcileWrite');
    const d10LogStart = readLogcatLineCount(logcatPath) + 1;
    await driveAccountToggleViaCdp({ targetGranted: false });
    await waitForProcessRestart(d10PidBefore, 20);
    await waitForAppSettle(3);
    const d10AfterWithdraw = await callPokerDiagnosticsQaViaCdp('getConsent', undefined, { navigateTo: null });
    const d10AccountInfo = await driveAccountToggleViaCdp({ readOnly: true });
    const d10WithdrawFiles = matchForbiddenPreConsentPaths(listFullAppDataDirViaRunAs());
    await runOnlineNoDiagWindow(state, 'd10', 20);
    const d10LogEnd = readLogcatLineCount(logcatPath);
    const d10LogText = readLogcatWindow(logcatPath, d10LogStart, d10LogEnd);
    const d10HasLogLines = hasAppLogcatLines(d10LogText, PACKAGE_ID, [d10PidBefore]);
    const d10Cutoff = parseCutoffTimestampFromLogcat(d10LogText, state.clockInfo);
    if (d10Cutoff.found) state.windows.d10 = [(d10Cutoff.cutoffMs - state.clockInfo.offsetMs) / 1000 + 6, state.windows.d10[1]];
    const d10GrantOk = (Boolean(d10GrantFail?.error) || d10AfterGrantFail?.firebaseInitialized === false) && d10AfterGrantFail?.state === 'unset' && d10GrantFiles.ok;
    const d10NoteOk = !d10AfterWithdraw?.saveFailed || /fail|error|nie udało|błąd|zapisa/i.test(d10AccountInfo?.sectionText || '');
    const d10WithdrawOk = d10AfterWithdraw?.state === 'denied' && d10AfterWithdraw?.firebaseInitialized === false && d10WithdrawFiles.ok && d10NoteOk && d10HasLogLines && d10Cutoff.found;
    checks.push({
      id: 'd10_prefs_write_failure',
      phase: 'D10',
      name: 'Injected prefs write failure on grant, withdrawal & reconcile',
      status: (d10GrantOk && d10WithdrawOk) ? 'PASS' : 'FAIL',
      details: `grantFailOk=${d10GrantOk}, withdrawOk=${d10WithdrawOk}, hasLog=${d10HasLogLines}, cutoff=${d10Cutoff.found}, saveFailed=${Boolean(d10AfterWithdraw?.saveFailed)}, noteOk=${d10NoteOk}, afterWithdraw=${JSON.stringify(d10AfterWithdraw)}`,
    });
    // Evidence only: D10 "saving failed" note state in #accountMore.
    await captureAccountSectionScreen(screenSession, {
      id: 'core_d10_saving_failed',
      phase: 'D10',
      label: 'D10 Account #accountMore saving-failed note state (guest)',
      fileName: 'core-d10-saving-failed.png',
    });

    // D11: bmgr backup + restore onto a fresh install (NOT_RUN if unsupported by emulator image)
    currentPhase = 't014-core:d11';
    await logcatHandle.ensureRunning(currentPhase);
    installFreshApk(apkPath);
    setDiagnosticsLogProps();
    coldStartApp();
    await waitForAppSettle(3);
    await applyStageQaRunMarkerIfSet(qaRunMarker);
    await callPokerDiagnosticsQaViaCdp('setConsent', { granted: true }, { navigateTo: null });
    await waitForAppSettle(4);
    const bmgrRes = runBmgrBackupAndRestore(apkPath);
    if (!bmgrRes.supported) {
      checks.push({
        id: 'd11_bmgr_backup_restore',
        phase: 'D11',
        name: 'bmgr backup + restore of granted install yields unset & prompt',
        status: 'NOT_RUN',
        details: `Emulator image cannot run bmgr backup/restore: ${bmgrRes.reason}`,
      });
    } else if (!bmgrRes.restored) {
      checks.push({
        id: 'd11_bmgr_backup_restore',
        phase: 'D11',
        name: 'bmgr backup + restore of granted install yields unset & prompt',
        status: 'FAIL',
        details: `bmgr restore failed: ${bmgrRes.reason}`,
      });
    } else {
      coldStartApp();
      await waitForAppSettle(4);
      const d11Consent = await callPokerDiagnosticsQaViaCdp('getConsent', undefined, { navigateTo: null });
      const d11Prompt = await inspectPromptViaCdp(10);
      const d11Files = matchForbiddenPreConsentPaths(listFullAppDataDirViaRunAs());
      await runOnlineNoDiagWindow(state, 'd11', 20);
      const d11Ok = d11Consent?.state === 'unset' && d11Consent?.firebaseInitialized === false && d11Prompt.visible && d11Files.ok;
      checks.push({
        id: 'd11_bmgr_backup_restore',
        phase: 'D11',
        name: 'bmgr backup + restore of granted install yields unset & prompt',
        status: d11Ok ? 'PASS' : 'FAIL',
        details: `transport=${bmgrRes.transport}, consent=${JSON.stringify(d11Consent)}, prompt=${d11Prompt.visible}, cleanFiles=${d11Files.ok}`,
      });
    }

    emitPcapMarker(state, 't014-core-end');
    state.executionCompleted = true;
  } catch (err) {
    handleEmulatorRunFailure({
      err,
      state,
      currentPhase,
      logcatPath,
      logcatHandle,
      checks,
      errorCheckId: 't014_core_error',
      errorPhase: 'T014 Core',
      errorName: 'T014 Core execution',
      skipAdbDiagOnStatic: currentPhase === 't014-core:static-manifest',
    });
  } finally {
    monitorEmulatorLoss = false;
    if (logcatHandle) logcatHandle.stop();
    screenSession.flush();
    writeFileSync(path.join(outDir, 't014-core-emulator.json'), JSON.stringify(state, null, 2));
  }
}

async function cmdVerifyConsoleT014Core() {
  const outDir = process.env.QA_OUT_DIR;
  const t014Sha = process.env.T014_SHA;
  if (!outDir || !t014Sha) throw new Error('QA_OUT_DIR and T014_SHA are required');
  mkdirSync(outDir, { recursive: true });
  const res = existsSync(path.join(outDir, 't014-core-emulator.json'))
    ? JSON.parse(readFileSync(path.join(outDir, 't014-core-emulator.json'), 'utf8'))
    : null;
  const writeOut = (payload) => writeFileSync(path.join(outDir, 't014-core-console.json'), JSON.stringify(payload, null, 2));
  const emptyPayload = { totalEventCount: 0, allowlistedKeys: {}, issueSummaries: [] };

  if (!res || res.executionCompleted !== true) {
    writeOut({
      consoleCompleted: false,
      checks: finalizePhaseChecks({
        existingChecks: [],
        executionCompleted: false,
        expectedIds: EXPECTED_T014_CORE_CONSOLE_CHECK_IDS,
        incompleteReason: resolveEmulatorIncompleteReason(res, 'T014 Core emulator execution incomplete'),
      }),
      ...emptyPayload,
    });
    process.exitCode = 1;
    return;
  }

  const qaRunMarker = resolveQaRunMarker(res?.qaRunMarker || '');
  const offsetMs = Number(res.clockInfo?.offsetMs || 0);
  const toDeviceMs = (epochSec) => Math.floor(epochSec * 1000) + offsetMs;
  const d1Win = (res.scenarioWindows?.d1 || [0, 0]).map(toDeviceMs);
  const d2Win = (res.scenarioWindows?.d2 || [0, 0]).map(toDeviceMs);
  const d3Win = (res.scenarioWindows?.d3 || [0, 0, 0]).map(toDeviceMs);
  const d12Win = (res.scenarioWindows?.d12 || [0, 0]).map(toDeviceMs);
  const overallStartIso = new Date(Math.floor(res.coreStartEpoch * 1000) + offsetMs - 5000).toISOString();

  const evaluation = await pollCrashlyticsConsole({
    expectedIds: EXPECTED_T014_CORE_CONSOLE_CHECK_IDS,
    startTimeIso: overallStartIso,
    incompleteCheckId: 'console_t014_core_api_error',
    incompleteCheckPhase: 'Console Core',
    emptyPayload,
    writeOut,
    evaluate: (allEvents, issuesById) => {
      const d1 = evaluateT014ConsoleWindow({ events: allEvents, issuesById, windowStartMs: d1Win[0] - 2000, windowEndMs: d1Win[1] + 2000, expectedSha: t014Sha, expectedRunMarker: qaRunMarker });
      const d2 = evaluateT014ConsoleWindow({ events: allEvents, issuesById, windowStartMs: d2Win[0] - 2000, windowEndMs: d2Win[1] + 2000, expectedSha: t014Sha, expectedRunMarker: qaRunMarker });
      const d3 = evaluateT014ConsoleWindow({ events: allEvents, issuesById, windowStartMs: d3Win[0] - 2000, windowEndMs: d3Win[1] + 2000, cutoffMs: d3Win[2] - 2000, expectedSha: t014Sha, expectedRunMarker: qaRunMarker });
      const d12 = evaluateT014ConsoleWindow({ events: allEvents, issuesById, windowStartMs: d12Win[0] - 2000, windowEndMs: d12Win[1] + 2000, expectedSha: t014Sha, expectedRunMarker: qaRunMarker });
      const all = evaluateT014ConsoleWindow({ events: allEvents, issuesById, windowStartMs: d1Win[0] - 2000, expectedSha: t014Sha, expectedRunMarker: qaRunMarker });
      return { d1, d2, d3, d12, all };
    },
    isReady: (ev) => ev.d3.postCutoff.crashedByAdbFatalCount >= 1 && ev.d3.postCutoff.selftestHandledCount >= 1 && ev.d12.postCutoff.selftestHandledCount >= 1,
    logLabel: (poll, issuesCount, ev) => `Console T014 Core poll #${poll}: issues=${issuesCount}, marker=${qaRunMarker || 'none'}, d1=${ev.d1.totalEventCount}, d2=${ev.d2.totalEventCount}, d3=${ev.d3.postCutoff.eventCount}, d12=${ev.d12.postCutoff.eventCount}, ignored(missing=${ev.all.ignoredEvents.missingMarkerCount},other=${ev.all.ignoredEvents.otherMarkerCount})`,
  });
  if (!evaluation) return;

  const { d1, d2, d3, d12, all } = evaluation;
  const ignoredNote = `qa_run=${qaRunMarker || 'none'}, ignoredMissing=${all.ignoredEvents.missingMarkerCount}, ignoredOther=${all.ignoredEvents.otherMarkerCount}`;
  const checks = [
    { id: 'console_d1_zero_events', phase: 'Console Core', name: 'D1 console has ZERO events', status: d1.totalEventCount === 0 ? 'PASS' : 'FAIL', details: `d1Events=${d1.totalEventCount}` },
    { id: 'console_d2_zero_events', phase: 'Console Core', name: 'D2 console has ZERO events', status: d2.totalEventCount === 0 ? 'PASS' : 'FAIL', details: `d2Events=${d2.totalEventCount}` },
    { id: 'console_d3_events', phase: 'Console Core', name: 'D3 console has 1 FATAL + selftest after consent, 0 before', status: (d3.preCutoff.eventCount === 0 && d3.postCutoff.crashedByAdbFatalCount === 1 && d3.postCutoff.selftestHandledCount >= 1) ? 'PASS' : 'FAIL', details: `pre=${d3.preCutoff.eventCount}, postFatal=${d3.postCutoff.crashedByAdbFatalCount}, postSelftest=${d3.postCutoff.selftestHandledCount}` },
    { id: 'console_d12_selftest', phase: 'Console Core', name: 'D12 console has selftest:handled on cold start', status: d12.postCutoff.selftestHandledCount >= 1 ? 'PASS' : 'FAIL', details: `d12Selftest=${d12.postCutoff.selftestHandledCount}` },
    { id: 'console_t014_core_keys_allowlist', phase: 'Console Core', name: 'T014 Core console customKeys allowlist, channel=stage & source_sha', status: (all.totalEventCount > 0 && all.keyValidation.ok) ? 'PASS' : 'FAIL', details: `events=${all.totalEventCount}, disallowed=[${all.keyValidation.disallowedKeys.join(',')}], ${ignoredNote}` },
    { id: 'console_t014_core_no_pii', phase: 'Console Core', name: 'T014 Core console events contain no PII', status: (all.totalEventCount > 0 && all.piiOk) ? 'PASS' : 'FAIL', details: `events=${all.totalEventCount}, findings=${all.piiFindings.length}` },
  ];

  writeOut({ consoleCompleted: true, checks, totalEventCount: all.totalEventCount, qaRunMarker, ignoredMarkerEvents: all.ignoredEvents, allowlistedKeys: all.keyValidation.allowlistedKeys, issueSummaries: all.issueSummaries });
  if (checks.some((c) => c.status !== 'PASS')) process.exitCode = 1;
}

function cmdVerifyT014Core() {
  const outDir = process.env.QA_OUT_DIR;
  const pcapPath = process.env.PCAP_PATH;
  const summaryFile = process.env.GITHUB_STEP_SUMMARY;
  if (!outDir) throw new Error('QA_OUT_DIR is required');
  mkdirSync(outDir, { recursive: true });

  const resEmu = existsSync(path.join(outDir, 't014-core-emulator.json'))
    ? JSON.parse(readFileSync(path.join(outDir, 't014-core-emulator.json'), 'utf8'))
    : { t014Pr: process.env.T014_PR || '0', t014Sha: process.env.T014_SHA || '', executionCompleted: false, checks: [], windows: {}, routeDevByWindow: {}, pcapMarkers: [] };
  const emuOk = resEmu.executionCompleted === true;
  let windowSummaries = {};
  if (pcapPath) inspectPcapStats('T014 Core', pcapPath);
  if (emuOk && pcapPath && existsSync(pcapPath)) {
    const { summaries } = analyzePcapWindows(pcapPath, resEmu.pcapMarkers, resEmu.windows);
    windowSummaries = summaries;
    resEmu.checks.push(
      ...evaluateWindowZeroDiagnosticsNetwork({
        hostSummary: summaries.d1,
        routeDev: resEmu.routeDevByWindow?.d1 || 'none',
        phase: 'D1',
        netCheckId: 'd1_network_verified',
        netCheckName: 'D1 internet control (eth0 route, non-diagnostics host)',
        noDiagCheckId: 'd1_no_diagnostics_network',
        noDiagCheckName: 'D1 zero diagnostics DNS/SNI',
      }).checks,
      ...evaluateWindowZeroDiagnosticsNetwork({
        hostSummary: summaries.d2,
        routeDev: resEmu.routeDevByWindow?.d2 || 'none',
        phase: 'D2',
        netCheckId: 'd2_network_verified',
        netCheckName: 'D2 internet control (eth0 route, non-diagnostics host)',
        noDiagCheckId: 'd2_no_diagnostics_network',
        noDiagCheckName: 'D2 zero diagnostics DNS/SNI',
      }).checks,
      ...evaluateWindowZeroDiagnosticsNetwork({
        hostSummary: summaries.d10,
        routeDev: resEmu.routeDevByWindow?.d10 || 'none',
        phase: 'D10',
        netCheckId: 'd10_network_verified',
        netCheckName: 'D10 internet control (eth0 route, non-diagnostics host)',
        noDiagCheckId: 'd10_no_crashlytics_network',
        noDiagCheckName: 'D10 zero Crashlytics upload after cutoff',
        uploadOnly: true,
      }).checks,
    );
  }

  const resConsole = existsSync(path.join(outDir, 't014-core-console.json'))
    ? JSON.parse(readFileSync(path.join(outDir, 't014-core-console.json'), 'utf8'))
    : { consoleCompleted: false, checks: [], totalEventCount: 0, allowlistedKeys: {}, issueSummaries: [] };

  const coreIncompleteReason = resolveEmulatorIncompleteReason(resEmu, 'Emulator execution did not complete');
  const allChecks = [
    ...finalizePhaseChecks({ existingChecks: resEmu.checks, executionCompleted: emuOk, expectedIds: EXPECTED_T014_CORE_CHECK_IDS, incompleteReason: coreIncompleteReason }),
    ...finalizePhaseChecks({ existingChecks: resConsole.checks, executionCompleted: resConsole.consoleCompleted === true, expectedIds: EXPECTED_T014_CORE_CONSOLE_CHECK_IDS, incompleteReason: coreIncompleteReason === 'emulator_lost' ? 'emulator_lost' : undefined }),
  ];
  const overallStatus = evaluateOverallStatus(allChecks, EXPECTED_ALL_T014_CORE_CHECK_IDS);
  const summary = {
    title: 'Android T014 Consent QA — Core (D1–D3, D10–D14)',
    generatedAt: new Date().toISOString(),
    t014Pr: resEmu.t014Pr || process.env.T014_PR || '0',
    t014Sha: resEmu.t014Sha || process.env.T014_SHA || '',
    overallStatus,
    checks: allChecks,
    windows: buildSafeWindowReportMap(windowSummaries, resEmu.routeDevByWindow),
    console: { totalEventCount: resConsole.totalEventCount ?? 0, qaRunMarker: resConsole.qaRunMarker || resEmu.qaRunMarker || '', ignoredMarkerEvents: resConsole.ignoredMarkerEvents || null, allowlistedKeys: resConsole.allowlistedKeys || {}, issueSummaries: resConsole.issueSummaries || [] },
    scenarioSelection: resolveOptionalScenarioSelection(),
  };
  const md = formatT014SummaryMarkdown(summary);
  writeFileSync(path.join(outDir, 'summary.json'), JSON.stringify(summary, null, 2));
  writeFileSync(path.join(outDir, 'summary.md'), md);
  if (summaryFile) appendFileSync(summaryFile, `${md}\n`, 'utf8');
  process.stdout.write(`${md}\n`);
  if (overallStatus !== 'PASS') process.exitCode = 1;
}

async function cmdTestT014WithdrawalA() {
  const outDir = process.env.QA_OUT_DIR;
  const apkDir = process.env.APK_DIR;
  const t014Pr = process.env.T014_PR || '0';
  const t014Sha = process.env.T014_SHA;
  const qaRunMarker = resolveQaRunMarker();
  if (!outDir || !apkDir || !t014Sha) throw new Error('QA_OUT_DIR, APK_DIR, T014_SHA are required');
  mkdirSync(outDir, { recursive: true });

  const logcatPath = path.join(process.env.RUNNER_TEMP || os.tmpdir(), 'qa-logcat-t014-withdrawal-a.txt');
  let logcatHandle = null;
  const screenSession = createScreenCaptureSession(outDir);
  const checks = [];
  const state = {
    t014Pr,
    t014Sha,
    qaRunMarker,
    executionCompleted: false,
    failedPhase: null,
    clockInfo: { offsetMs: 0, tzOffsetMs: 0, year: new Date().getUTCFullYear(), refMonth: new Date().getUTCMonth() + 1 },
    withdrawalStartEpoch: Date.now() / 1000,
    scenarioWindows: {},
    cutoffs: {},
    windows: {},
    routeDevByWindow: {},
    pcapMarkers: [],
    checks,
  };

  let currentPhase = 't014-withdrawal-a:init';
  try {
    const apkPath = findApkPath(apkDir, t014Sha);
    const manifestInfo = inspectT014MergedManifest(dumpApkMergedManifest(apkPath).text, PACKAGE_ID);
    currentPhase = 't014-withdrawal-a:preflight';
    await ensureEmulatorReadyBeforeScenarios('T014 Withdrawal A');
    await ensureAdbRoot();
    logcatHandle = startBackgroundLogcat(logcatPath);
    await logcatHandle.ensureRunning('t014-withdrawal-a:preflight');
    state.clockInfo = probeDeviceClockInfo();
    emitPcapMarker(state, 't014-wa-start');
    state.withdrawalStartEpoch = Date.now() / 1000;

    // D4: Granted -> withdraw in Account -> automatic restart via :restart
    currentPhase = 't014-withdrawal-a:d4';
    await logcatHandle.ensureRunning(currentPhase);
    const d4Start = Date.now() / 1000;
    installFreshApk(apkPath);
    setDiagnosticsLogProps();
    coldStartApp();
    await waitForAppSettle(3);
    await applyStageQaRunMarkerIfSet(qaRunMarker);
    await callPokerDiagnosticsQaViaCdp('setConsent', { granted: true }, { navigateTo: null });
    await waitForAppSettle(3);
    const d4PidBefore = resolveMainAppPidSafe();
    await driveAccountToggleViaCdp({ targetGranted: false, preOpenConfirmOnly: true });
    try {
      const sockDlg = await waitForWebViewDevToolsSocket(5);
      if (sockDlg) {
        await withWebViewCdpSession(sockDlg, async ({ getSession }) => {
          await getSession().evaluate(`(() => {
            const dialogs = Array.from(document.querySelectorAll('dialog[open], [role="dialog"], .account-delete-dialog'));
            const dlg = dialogs[dialogs.length - 1];
            if (dlg && typeof dlg.scrollIntoView === 'function') dlg.scrollIntoView({ behavior: 'instant', block: 'center', inline: 'nearest' });
          })()`);
        });
        await sleep(300);
        captureForegroundAppPng(screenSession, {
          id: 'withdrawal_confirm_dialog',
          phase: 'D4',
          label: 'Account withdrawal confirmation dialog',
          fileName: 'withdrawal-a-confirm-dialog.png',
        });
      } else {
        screenSession.records.push({ id: 'withdrawal_confirm_dialog', phase: 'D4', label: 'Account withdrawal confirmation dialog', file: 'withdrawal-a-confirm-dialog.png', status: 'missing', reason: 'cdp_socket_missing' });
      }
    } catch (err) {
      screenSession.records.push({ id: 'withdrawal_confirm_dialog', phase: 'D4', label: 'Account withdrawal confirmation dialog', file: 'withdrawal-a-confirm-dialog.png', status: 'missing', reason: String(err.message || 'confirm_capture_error').slice(0, 160) });
    }

    let progressCaptured = false;
    const d4LogStart = readLogcatLineCount(logcatPath) + 1;
    await driveAccountToggleViaCdp({
      targetGranted: false,
      confirmOpenNow: true,
      onAfterConfirmClick: async (session) => {
        await sleep(120);
        const progressVisible = await session.evaluate(`(() => {
          const text = (document.body && document.body.innerText) || '';
          const matchEl = Array.from(document.querySelectorAll('dialog[open], [role="dialog"], button, p, div, span')).find(
            (el) => /wyłączanie raportów|turning off|disabling/i.test(el.textContent || '')
          );
          if (matchEl && typeof matchEl.scrollIntoView === 'function') {
            matchEl.scrollIntoView({ behavior: 'instant', block: 'center', inline: 'nearest' });
          }
          return /wyłączanie raportów|turning off|disabling/i.test(text);
        })()`);
        if (progressVisible) {
          progressCaptured = captureForegroundAppPng(screenSession, {
            id: 'withdrawal_progress_state',
            phase: 'D4',
            label: 'Withdrawal "Wyłączanie raportów…" progress state',
            fileName: 'withdrawal-a-progress.png',
          });
        }
      },
    });
    if (!progressCaptured && !screenSession.records.some((r) => r.id === 'withdrawal_progress_state')) {
      screenSession.records.push({
        id: 'withdrawal_progress_state',
        phase: 'D4',
        label: 'Withdrawal "Wyłączanie raportów…" progress state',
        file: 'withdrawal-a-progress.png',
        status: 'missing',
        reason: 'progress_text_not_observed_before_process_restart',
      });
    }

    const d4Restart = await waitForProcessRestart(d4PidBefore, 20);
    await waitForAppSettle(3);
    const d4LogEnd = readLogcatLineCount(logcatPath);
    const d4LogText = readLogcatWindow(logcatPath, d4LogStart, d4LogEnd);
    const d4HasLogLines = hasAppLogcatLines(d4LogText, PACKAGE_ID, [d4PidBefore]);
    const d4Cutoff = parseCutoffTimestampFromLogcat(d4LogText, { ...state.clockInfo, appPids: [d4PidBefore] });
    const d4Fid = parseFidDeleteFromLogcat(d4LogText, [d4PidBefore]);
    const d4Consent = await callPokerDiagnosticsQaViaCdp('getConsent', undefined, { navigateTo: null });
    const d4Comp = verifyRuntimeComponentsDisabled(manifestInfo);
    const d4Files = matchForbiddenPreConsentPaths(listFullAppDataDirViaRunAs());
    await runOnlineNoDiagWindow(state, 'd4', 20);
    const d4End = Date.now() / 1000;
    if (d4Cutoff.found) {
      state.windows.d4 = [(d4Cutoff.cutoffMs - state.clockInfo.offsetMs) / 1000 + 6, state.windows.d4[1]];
      state.cutoffs.d4 = d4Cutoff.cutoffMs;
    }
    state.scenarioWindows.d4 = [d4Start, d4End];
    const d4Ok = d4HasLogLines && d4Restart.restarted && d4Cutoff.found && d4Fid.found && d4Consent?.state === 'denied' && d4Consent?.firebaseInitialized === false && d4Comp.allDisabled && d4Files.ok;
    checks.push({
      id: 'd4_withdraw_restart',
      phase: 'D4',
      name: 'Withdraw in Account -> :restart, gate/transport disabled, 0 SDK files, fid_delete',
      status: d4Ok ? 'PASS' : 'FAIL',
      details: `hasLog=${d4HasLogLines}, restarted=${d4Restart.restarted}, cutoff=${d4Cutoff.found}, fid_delete=${d4Fid.status || 'missing'}, compDisabled=${d4Comp.allDisabled}, cleanFiles=${d4Files.ok}`,
    });

    // D4a Variant 1: crash right after cutoff (step 2)
    currentPhase = 't014-withdrawal-a:d4a-1';
    await logcatHandle.ensureRunning(currentPhase);
    const d4aStart = Date.now() / 1000;
    installFreshApk(apkPath);
    setDiagnosticsLogProps();
    coldStartApp();
    await waitForAppSettle(3);
    await applyStageQaRunMarkerIfSet(qaRunMarker);
    await callPokerDiagnosticsQaViaCdp('setConsent', { granted: true }, { navigateTo: null });
    await waitForAppSettle(3);
    const d4a1PidBefore = resolveMainAppPidSafe();
    const d4a1LogStart = readLogcatLineCount(logcatPath) + 1;
    await triggerWithdrawalWithArmedCrashHook('qaCrashAfterCutoff', d4a1PidBefore);
    const d4a1Relaunch = await relaunchAfterArmedCrashAndWaitForWebView(d4a1PidBefore, 'D4a-1');
    const d4a1Death = d4a1Relaunch.death;
    const d4a1LogEnd = readLogcatLineCount(logcatPath);
    const d4a1LogText = readLogcatWindow(logcatPath, d4a1LogStart, d4a1LogEnd);
    const d4a1HasLogLines = hasAppLogcatLines(d4a1LogText, PACKAGE_ID, [d4a1PidBefore]);
    const d4a1Cutoff = parseCutoffTimestampFromLogcat(d4a1LogText, { ...state.clockInfo, appPids: [d4a1PidBefore] });
    const d4a1Fid = parseFidDeleteFromLogcat(d4a1LogText, [d4a1PidBefore]);
    const d4a1Consent = (d4a1Death.died && d4a1Relaunch.socketName)
      ? await callPokerDiagnosticsQaViaCdp('getConsent', undefined, { navigateTo: null })
      : null;
    const d4a1Comp = verifyRuntimeComponentsDisabled(manifestInfo);
    const d4a1Files = matchForbiddenPreConsentPaths(listFullAppDataDirViaRunAs());
    const d4a1Ok = d4a1HasLogLines && d4a1Cutoff.found && d4a1Death.died && Boolean(d4a1Relaunch.socketName) && d4a1Consent?.state === 'denied' && d4a1Consent?.firebaseInitialized === false && d4a1Comp.allDisabled && d4a1Files.ok && !d4a1Fid.found;
    checks.push({
      id: 'd4a_crash_after_cutoff',
      phase: 'D4a',
      name: 'Crash right after step 2 cutoff -> reconciled denied, 0 files, no fid_delete',
      status: d4a1Ok ? 'PASS' : 'FAIL',
      details: `hasLog=${d4a1HasLogLines}, cutoff=${d4a1Cutoff.found}, died=${d4a1Death.died}, socket=${Boolean(d4a1Relaunch.socketName)}, consent=${JSON.stringify(d4a1Consent)}, compDisabled=${d4a1Comp.allDisabled}, cleanFiles=${d4a1Files.ok}, fidNotExecuted=${!d4a1Fid.found}`,
    });

    // D4a Variant 2: crash during prefs write (step 4)
    currentPhase = 't014-withdrawal-a:d4a-2';
    await logcatHandle.ensureRunning(currentPhase);
    installFreshApk(apkPath);
    setDiagnosticsLogProps();
    coldStartApp();
    await waitForAppSettle(3);
    await applyStageQaRunMarkerIfSet(qaRunMarker);
    await callPokerDiagnosticsQaViaCdp('setConsent', { granted: true }, { navigateTo: null });
    await waitForAppSettle(3);
    const d4a2PidBefore = resolveMainAppPidSafe();
    const d4a2LogStart = readLogcatLineCount(logcatPath) + 1;
    await triggerWithdrawalWithArmedCrashHook('qaCrashDuringPrefsWrite', d4a2PidBefore);
    const d4a2Relaunch = await relaunchAfterArmedCrashAndWaitForWebView(d4a2PidBefore, 'D4a-2');
    const d4a2Death = d4a2Relaunch.death;
    const d4a2LogEnd = readLogcatLineCount(logcatPath);
    const d4a2LogText = readLogcatWindow(logcatPath, d4a2LogStart, d4a2LogEnd);
    const d4a2HasLogLines = hasAppLogcatLines(d4a2LogText, PACKAGE_ID, [d4a2PidBefore]);
    const d4a2Cutoff = parseCutoffTimestampFromLogcat(d4a2LogText, { ...state.clockInfo, appPids: [d4a2PidBefore] });
    const d4a2Fid = parseFidDeleteFromLogcat(d4a2LogText, [d4a2PidBefore]);
    const d4a2Consent = (d4a2Death.died && d4a2Relaunch.socketName)
      ? await callPokerDiagnosticsQaViaCdp('getConsent', undefined, { navigateTo: null })
      : null;
    const d4a2Comp = verifyRuntimeComponentsDisabled(manifestInfo);
    const d4a2Files = matchForbiddenPreConsentPaths(listFullAppDataDirViaRunAs());
    await runOnlineNoDiagWindow(state, 'd4a', 20);
    const d4aEnd = Date.now() / 1000;
    state.scenarioWindows.d4a = [d4aStart, d4aEnd];
    const d4a2Ok = d4a2HasLogLines && d4a2Cutoff.found && d4a2Death.died && Boolean(d4a2Relaunch.socketName) && d4a2Consent?.state === 'denied' && d4a2Consent?.firebaseInitialized === false && d4a2Comp.allDisabled && d4a2Files.ok && !d4a2Fid.found;
    checks.push({
      id: 'd4a_crash_during_prefs_write',
      phase: 'D4a',
      name: 'Crash during step 4 prefs write -> reconciled denied, 0 files, no fid_delete',
      status: d4a2Ok ? 'PASS' : 'FAIL',
      details: `hasLog=${d4a2HasLogLines}, cutoff=${d4a2Cutoff.found}, died=${d4a2Death.died}, socket=${Boolean(d4a2Relaunch.socketName)}, consent=${JSON.stringify(d4a2Consent)}, compDisabled=${d4a2Comp.allDisabled}, cleanFiles=${d4a2Files.ok}, fidNotExecuted=${!d4a2Fid.found}`,
    });

    // D4b: Forced kill between steps 1 and 2
    currentPhase = 't014-withdrawal-a:d4b';
    await logcatHandle.ensureRunning(currentPhase);
    const d4bStart = Date.now() / 1000;
    installFreshApk(apkPath);
    setDiagnosticsLogProps();
    coldStartApp();
    await waitForAppSettle(3);
    await applyStageQaRunMarkerIfSet(qaRunMarker);
    await callPokerDiagnosticsQaViaCdp('setConsent', { granted: true }, { navigateTo: null });
    await waitForAppSettle(3);
    const d4bPidBefore = resolveMainAppPidSafe();
    await triggerWithdrawalWithArmedCrashHook('qaCrashBeforeCutoff', d4bPidBefore);
    const d4bRelaunch = await relaunchAfterArmedCrashAndWaitForWebView(d4bPidBefore, 'D4b');
    const d4bDeath = d4bRelaunch.death;
    const d4bReady = d4bDeath.died && Boolean(d4bRelaunch.socketName);
    const d4bConsent = d4bReady
      ? await callPokerDiagnosticsQaViaCdp('getConsent', undefined, { navigateTo: null })
      : null;
    const d4bToggleInfo = d4bReady
      ? await driveAccountToggleViaCdp({ readOnly: true })
      : null;
    const d4bEnd = Date.now() / 1000;
    state.scenarioWindows.d4b = [d4bStart, d4bEnd];
    const d4bOk = d4bReady && d4bConsent?.state === 'granted' && d4bConsent?.firebaseInitialized === true && d4bToggleInfo?.isChecked === true;
    checks.push({
      id: 'd4b_kill_before_cutoff',
      phase: 'D4b',
      name: 'Kill between steps 1 and 2 keeps consent granted',
      status: d4bOk ? 'PASS' : 'FAIL',
      details: `died=${d4bDeath.died}, socket=${Boolean(d4bRelaunch.socketName)}, consent=${JSON.stringify(d4bConsent)}, toggleOn=${d4bToggleInfo?.isChecked}`,
    });

    emitPcapMarker(state, 't014-wa-end');
    state.executionCompleted = true;
  } catch (err) {
    handleEmulatorRunFailure({
      err,
      state,
      currentPhase,
      logcatPath,
      logcatHandle,
      checks,
      errorCheckId: 't014_withdrawal_a_error',
      errorPhase: 'T014 Withdrawal A',
      errorName: 'T014 Withdrawal A execution',
    });
  } finally {
    monitorEmulatorLoss = false;
    if (logcatHandle) logcatHandle.stop();
    screenSession.flush();
    writeFileSync(path.join(outDir, 't014-withdrawal-a-emulator.json'), JSON.stringify(state, null, 2));
  }
}

async function cmdVerifyConsoleT014WithdrawalA() {
  const outDir = process.env.QA_OUT_DIR;
  const t014Sha = process.env.T014_SHA;
  if (!outDir || !t014Sha) throw new Error('QA_OUT_DIR and T014_SHA are required');
  mkdirSync(outDir, { recursive: true });
  const res = existsSync(path.join(outDir, 't014-withdrawal-a-emulator.json'))
    ? JSON.parse(readFileSync(path.join(outDir, 't014-withdrawal-a-emulator.json'), 'utf8'))
    : null;
  const writeOut = (payload) => writeFileSync(path.join(outDir, 't014-withdrawal-a-console.json'), JSON.stringify(payload, null, 2));
  const emptyPayload = { totalEventCount: 0, allowlistedKeys: {}, issueSummaries: [] };

  if (!res || res.executionCompleted !== true) {
    writeOut({
      consoleCompleted: false,
      checks: finalizePhaseChecks({
        existingChecks: [],
        executionCompleted: false,
        expectedIds: EXPECTED_T014_WITHDRAWAL_A_CONSOLE_CHECK_IDS,
        incompleteReason: resolveEmulatorIncompleteReason(res, 'T014 Withdrawal A emulator execution incomplete'),
      }),
      ...emptyPayload,
    });
    process.exitCode = 1;
    return;
  }

  const qaRunMarker = resolveQaRunMarker(res?.qaRunMarker || '');
  const offsetMs = Number(res.clockInfo?.offsetMs || 0);
  const toDeviceMs = (epochSec) => Math.floor(epochSec * 1000) + offsetMs;
  const d4Win = (res.scenarioWindows?.d4 || [0, 0]).map(toDeviceMs);
  const d4CutoffMs = Number(res.cutoffs?.d4 || d4Win[0]);
  const d4aWin = (res.scenarioWindows?.d4a || [0, 0]).map(toDeviceMs);
  const d4bWin = (res.scenarioWindows?.d4b || [0, 0]).map(toDeviceMs);
  const startTimeIso = new Date(Math.floor(res.withdrawalStartEpoch * 1000) + offsetMs - 5000).toISOString();

  const evaluation = await pollCrashlyticsConsole({
    expectedIds: EXPECTED_T014_WITHDRAWAL_A_CONSOLE_CHECK_IDS,
    startTimeIso,
    incompleteCheckId: 'console_t014_withdrawal_a_api_error',
    incompleteCheckPhase: 'Console Withdrawal A',
    emptyPayload,
    writeOut,
    maxWaitMs: 60_000,
    evaluate: (allEvents, issuesById) => {
      const d4 = evaluateT014ConsoleWindow({ events: allEvents, issuesById, windowStartMs: d4Win[0] - 2000, windowEndMs: d4Win[1] + 2000, cutoffMs: d4CutoffMs, expectedSha: t014Sha, expectedRunMarker: qaRunMarker });
      const d4a = evaluateT014ConsoleWindow({ events: allEvents, issuesById, windowStartMs: d4aWin[0] - 2000, windowEndMs: d4aWin[1] + 2000, expectedSha: t014Sha, expectedRunMarker: qaRunMarker });
      const d4b = evaluateT014ConsoleWindow({ events: allEvents, issuesById, windowStartMs: d4bWin[0] - 2000, windowEndMs: d4bWin[1] + 2000, expectedSha: t014Sha, expectedRunMarker: qaRunMarker });
      const all = evaluateT014ConsoleWindow({ events: allEvents, issuesById, windowStartMs: d4Win[0] - 2000, expectedSha: t014Sha, expectedRunMarker: qaRunMarker });
      return { d4, d4a, d4b, all };
    },
    isReady: (ev) => ev.d4.postCutoff.eventCount > 0 || ev.d4a.totalEventCount > 0 || ev.d4b.totalEventCount > 0,
    logLabel: (poll, issuesCount, ev) => `Console T014 Withdrawal A poll #${poll}: issues=${issuesCount}, marker=${qaRunMarker || 'none'}, d4Post=${ev.d4.postCutoff.eventCount}, d4a=${ev.d4a.totalEventCount}, d4b=${ev.d4b.totalEventCount}, ignored(missing=${ev.all.ignoredEvents.missingMarkerCount},other=${ev.all.ignoredEvents.otherMarkerCount})`,
  });
  if (!evaluation) return;

  const { d4, d4a, d4b, all } = evaluation;
  const ignoredNote = `qa_run=${qaRunMarker || 'none'}, ignoredMissing=${all.ignoredEvents.missingMarkerCount}, ignoredOther=${all.ignoredEvents.otherMarkerCount}`;
  const checks = [
    { id: 'console_d4_zero_post_cutoff_events', phase: 'Console Withdrawal', name: 'D4 console has zero post-cutoff events', status: d4.postCutoff.eventCount === 0 ? 'PASS' : 'FAIL', details: `postCutoffEvents=${d4.postCutoff.eventCount}, ${ignoredNote}` },
    { id: 'console_d4a_zero_events', phase: 'Console Withdrawal', name: 'D4a console has zero crash events', status: d4a.totalEventCount === 0 ? 'PASS' : 'FAIL', details: `d4aEvents=${d4a.totalEventCount}` },
    { id: 'console_d4b_zero_events', phase: 'Console Withdrawal', name: 'D4b console has zero crash events', status: d4b.totalEventCount === 0 ? 'PASS' : 'FAIL', details: `d4bEvents=${d4b.totalEventCount}` },
  ];

  writeOut({
    consoleCompleted: true,
    checks,
    totalEventCount: all.totalEventCount,
    qaRunMarker,
    ignoredMarkerEvents: all.ignoredEvents,
    allowlistedKeys: all.keyValidation.allowlistedKeys,
    issueSummaries: all.issueSummaries,
  });
  if (checks.some((c) => c.status !== 'PASS')) process.exitCode = 1;
}

function cmdVerifyT014WithdrawalA() {
  const outDir = process.env.QA_OUT_DIR;
  const pcapPath = process.env.PCAP_PATH;
  const summaryFile = process.env.GITHUB_STEP_SUMMARY;
  if (!outDir) throw new Error('QA_OUT_DIR is required');
  mkdirSync(outDir, { recursive: true });

  const resEmu = existsSync(path.join(outDir, 't014-withdrawal-a-emulator.json'))
    ? JSON.parse(readFileSync(path.join(outDir, 't014-withdrawal-a-emulator.json'), 'utf8'))
    : { t014Pr: process.env.T014_PR || '0', t014Sha: process.env.T014_SHA || '', executionCompleted: false, checks: [], windows: {}, routeDevByWindow: {}, pcapMarkers: [] };
  const resConsole = existsSync(path.join(outDir, 't014-withdrawal-a-console.json'))
    ? JSON.parse(readFileSync(path.join(outDir, 't014-withdrawal-a-console.json'), 'utf8'))
    : { consoleCompleted: false, checks: [], totalEventCount: 0, allowlistedKeys: {}, issueSummaries: [] };

  const emuOk = resEmu.executionCompleted === true;
  let windowSummaries = {};
  if (pcapPath) inspectPcapStats('T014 Withdrawal A', pcapPath);
  if (emuOk && pcapPath && existsSync(pcapPath)) {
    const { summaries } = analyzePcapWindows(pcapPath, resEmu.pcapMarkers, resEmu.windows);
    windowSummaries = summaries;

    resEmu.checks.push(
      ...evaluateWindowZeroDiagnosticsNetwork({
        hostSummary: summaries.d4,
        routeDev: resEmu.routeDevByWindow?.d4 || 'none',
        phase: 'D4',
        netCheckId: 'd4_network_verified',
        netCheckName: 'D4 post-cutoff internet control',
        noDiagCheckId: 'd4_no_post_cutoff_upload_network',
        noDiagCheckName: 'D4 zero post-cutoff Crashlytics upload traffic',
        uploadOnly: true,
      }).checks,
      {
        id: 'd4a_no_diagnostics_network',
        phase: 'D4a',
        name: 'D4a zero diagnostics traffic after cutoff',
        status: Object.keys(summaries.d4a?.diagnosticsHosts || {}).length === 0 ? 'PASS' : 'FAIL',
        details: `diagHosts=${JSON.stringify(summaries.d4a?.diagnosticsHosts || {})}`,
      },
    );
  }

  const incompleteReason = resolveEmulatorIncompleteReason(resEmu, 'Emulator execution did not complete');
  const allChecks = [
    ...finalizePhaseChecks({ existingChecks: resEmu.checks, executionCompleted: emuOk, expectedIds: EXPECTED_T014_WITHDRAWAL_A_CHECK_IDS, incompleteReason }),
    ...finalizePhaseChecks({ existingChecks: resConsole.checks, executionCompleted: resConsole.consoleCompleted === true, expectedIds: EXPECTED_T014_WITHDRAWAL_A_CONSOLE_CHECK_IDS, incompleteReason: incompleteReason === 'emulator_lost' ? 'emulator_lost' : undefined }),
  ];
  const overallStatus = evaluateOverallStatus(allChecks, EXPECTED_ALL_T014_WITHDRAWAL_A_CHECK_IDS);
  const summary = {
    title: 'Android T014 Consent QA — Withdrawal A (D4, D4a, D4b)',
    generatedAt: new Date().toISOString(),
    t014Pr: resEmu.t014Pr || process.env.T014_PR || '0',
    t014Sha: resEmu.t014Sha || process.env.T014_SHA || '',
    overallStatus,
    checks: allChecks,
    windows: buildSafeWindowReportMap(windowSummaries, resEmu.routeDevByWindow),
    console: {
      totalEventCount: resConsole.totalEventCount ?? 0,
      qaRunMarker: resConsole.qaRunMarker || '',
      ignoredMarkerEvents: resConsole.ignoredMarkerEvents || null,
      allowlistedKeys: resConsole.allowlistedKeys || {},
      issueSummaries: resConsole.issueSummaries || [],
    },
    scenarioSelection: resolveOptionalScenarioSelection(),
  };
  const md = formatT014SummaryMarkdown(summary);
  writeFileSync(path.join(outDir, 'summary.json'), JSON.stringify(summary, null, 2));
  writeFileSync(path.join(outDir, 'summary.md'), md);
  if (summaryFile) appendFileSync(summaryFile, `${md}\n`, 'utf8');
  process.stdout.write(`${md}\n`);
  if (overallStatus !== 'PASS') process.exitCode = 1;
}

async function cmdTestT014WithdrawalB() {
  const outDir = process.env.QA_OUT_DIR;
  const apkDir = process.env.APK_DIR;
  const t014Pr = process.env.T014_PR || '0';
  const t014Sha = process.env.T014_SHA;
  const qaRunMarker = resolveQaRunMarker();
  if (!outDir || !apkDir || !t014Sha) throw new Error('QA_OUT_DIR, APK_DIR, T014_SHA are required');
  mkdirSync(outDir, { recursive: true });

  const logcatPath = path.join(process.env.RUNNER_TEMP || os.tmpdir(), 'qa-logcat-t014-withdrawal-b.txt');
  let logcatHandle = null;
  const checks = [];
  const state = {
    t014Pr,
    t014Sha,
    qaRunMarker,
    executionCompleted: false,
    failedPhase: null,
    clockInfo: { offsetMs: 0, tzOffsetMs: 0, year: new Date().getUTCFullYear(), refMonth: new Date().getUTCMonth() + 1 },
    withdrawalStartEpoch: Date.now() / 1000,
    scenarioWindows: {},
    d15Measurement: null,
    windows: {},
    routeDevByWindow: {},
    pcapMarkers: [],
    checks,
  };

  let currentPhase = 't014-withdrawal-b:init';
  try {
    const apkPath = findApkPath(apkDir, t014Sha);
    const manifestInfo = inspectT014MergedManifest(dumpApkMergedManifest(apkPath).text, PACKAGE_ID);
    currentPhase = 't014-withdrawal-b:preflight';
    await ensureEmulatorReadyBeforeScenarios('T014 Withdrawal B');
    await ensureAdbRoot();
    logcatHandle = startBackgroundLogcat(logcatPath);
    await logcatHandle.ensureRunning('t014-withdrawal-b:preflight');
    state.clockInfo = probeDeviceClockInfo();
    emitPcapMarker(state, 't014-wb-start');
    state.withdrawalStartEpoch = Date.now() / 1000;

    // D5: Granted -> offline -> crash -> relaunch offline -> withdraw -> back online + cmd jobscheduler run -f
    currentPhase = 't014-withdrawal-b:d5';
    await logcatHandle.ensureRunning(currentPhase);
    const d5Start = Date.now() / 1000;
    installFreshApk(apkPath);
    setDiagnosticsLogProps();
    coldStartApp();
    await waitForAppSettle(3);
    await applyStageQaRunMarkerIfSet(qaRunMarker);
    await callPokerDiagnosticsQaViaCdp('setConsent', { granted: true }, { navigateTo: null });
    await waitForAppSettle(3);
    setEmulatorNetwork(false);
    await waitForEmulatorNetworkDown('D5', 30);
    await triggerAndVerifyAppCrash({ phaseLabel: 'D5 offline', logcatPath, logcatHandle, allowForceStopAfterAmCrash: true });
    coldStartApp();
    await waitForAppSettle(8);
    const d5PidBeforeWithdraw = resolveMainAppPidSafe();
    await driveAccountToggleViaCdp({ targetGranted: false });
    await waitForProcessRestart(d5PidBeforeWithdraw, 20);
    await waitForAppSettle(3);
    const d5Files = matchForbiddenPreConsentPaths(listFullAppDataDirViaRunAs());
    const d5Comp = verifyRuntimeComponentsDisabled(manifestInfo);
    setEmulatorNetwork(true);
    await ensureEmulatorEth0InternetReady('D5 back online', 60);
    const d5SysTrigger = triggerSystemStartBeforeLobby(PACKAGE_ID);
    await runOnlineNoDiagWindow(state, 'd5', 25);
    const d5End = Date.now() / 1000;
    state.scenarioWindows.d5 = [d5Start, d5End];
    const d5Ok = d5Files.ok && d5Comp.allDisabled;
    checks.push({
      id: 'd5_offline_withdraw_online',
      phase: 'D5',
      name: 'Offline crash -> withdraw -> back online + jobscheduler run -> 0 SDK files',
      status: d5Ok ? 'PASS' : 'FAIL',
      details: `cleanFiles=${d5Files.ok}, compDisabled=${d5Comp.allDisabled}, jobsRun=${d5SysTrigger.jobRunOutputs.length}`,
    });

    // D6: Withdrawn -> restart -> re-enable -> selftest, crash, drain (reuses D5 withdrawn install)
    currentPhase = 't014-withdrawal-b:d6';
    await logcatHandle.ensureRunning(currentPhase);
    const d6Start = Date.now() / 1000;
    forceStopAndStartApp();
    await waitForAppSettle(3);
    const d6ReenableEpoch = Date.now() / 1000;
    await driveAccountToggleViaCdp({ targetGranted: true });
    await waitForAppSettle(3);
    const d6Consent = await callPokerDiagnosticsQaViaCdp('getConsent', undefined, { navigateTo: null });
    await triggerSelfTest();
    await waitForAppSettle(4);
    await triggerAndVerifyAppCrash({ phaseLabel: 'D6', logcatPath, logcatHandle, allowForceStopAfterAmCrash: true });
    coldStartApp();
    const d6Remaining = await waitForPendingReportsDrain(90);
    const d6End = Date.now() / 1000;
    state.scenarioWindows.d6 = [d6Start, d6End, d6ReenableEpoch];
    const d6Ok = d6Consent?.state === 'granted' && d6Consent?.firebaseInitialized === true && d6Remaining.length === 0;
    checks.push({
      id: 'd6_reenable_after_withdraw',
      phase: 'D6',
      name: 'Withdrawn -> restart -> re-enable -> selftest + crash drain',
      status: d6Ok ? 'PASS' : 'FAIL',
      details: `consent=${JSON.stringify(d6Consent)}, remainingPending=${d6Remaining.length}`,
    });

    // D15: Online in-flight variant (report queued, cmd jobscheduler run -f, withdrawal confirmed)
    currentPhase = 't014-withdrawal-b:d15';
    await logcatHandle.ensureRunning(currentPhase);
    const d15Start = Date.now() / 1000;
    installFreshApk(apkPath);
    setDiagnosticsLogProps();
    coldStartApp();
    await waitForAppSettle(3);
    await applyStageQaRunMarkerIfSet(qaRunMarker);
    await callPokerDiagnosticsQaViaCdp('setConsent', { granted: true }, { navigateTo: null });
    await waitForAppSettle(3);
    setEmulatorNetwork(false);
    await waitForEmulatorNetworkDown('D15', 30);
    await triggerSelfTest();
    await waitForAppSettle(3);
    await triggerAndVerifyAppCrash({ phaseLabel: 'D15 offline', logcatPath, logcatHandle, allowForceStopAfterAmCrash: true });
    coldStartApp();
    await waitForAppSettle(8);
    const d15Jobs = parseJobSchedulerJobs(adbAllowFail(['shell', 'dumpsys', 'jobscheduler'], { timeoutMs: 15_000 }).stdout, PACKAGE_ID);
    const d15DataJobs = d15Jobs.filter((j) => j.isDataTransport);
    setEmulatorNetwork(true);
    await ensureEmulatorEth0InternetReady('D15 online', 60);
    await driveAccountToggleViaCdp({ targetGranted: false, preOpenConfirmOnly: true });
    await logcatHandle.ensureRunning('t014-withdrawal-b:d15-inflight');
    const d15PidBefore = resolveMainAppPidSafe();
    const d15LogStart = readLogcatLineCount(logcatPath) + 1;
    for (const job of (d15DataJobs.length ? d15DataJobs : d15Jobs)) {
      adbAllowFail(['shell', 'cmd', 'jobscheduler', 'run', '-f', PACKAGE_ID, job.jobId], { timeoutMs: 10_000 });
    }
    await driveAccountToggleViaCdp({ targetGranted: false, confirmOpenNow: true });
    const d15Restart = await waitForProcessRestart(d15PidBefore, 20);
    await waitForAppSettle(10);
    const d15LogEnd = readLogcatLineCount(logcatPath);
    const d15LogText = readLogcatWindow(logcatPath, d15LogStart, d15LogEnd);
    const d15HasLogLines = hasAppLogcatLines(d15LogText, PACKAGE_ID, [d15PidBefore]);
    const d15Cutoff = parseCutoffTimestampFromLogcat(d15LogText, { ...state.clockInfo, appPids: [d15PidBefore] });
    const d15Died = parseProcessDiedTimestampFromLogcat(d15LogText, PACKAGE_ID, d15PidBefore, state.clockInfo);
    const d15Comp = verifyRuntimeComponentsDisabled(manifestInfo);
    const d15Files = matchForbiddenPreConsentPaths(listFullAppDataDirViaRunAs());
    const d15End = Date.now() / 1000;
    state.scenarioWindows.d15 = [d15Start, d15End];
    state.d15Measurement = {
      cutoffMs: d15Cutoff.cutoffMs,
      processExitMs: d15Died.timestampMs,
      cutoffHostEpoch: d15Cutoff.found ? (d15Cutoff.cutoffMs - state.clockInfo.offsetMs) / 1000 : null,
      jobsTriggered: d15DataJobs.length || d15Jobs.length,
    };
    const d15Ok = d15HasLogLines && d15Restart.restarted && d15Cutoff.found && d15Comp.allDisabled && d15Files.ok;
    checks.push({
      id: 'd15_in_flight_withdraw',
      phase: 'D15',
      name: 'Online in-flight upload + withdrawal confirms restart & cleanup',
      status: d15Ok ? 'PASS' : 'FAIL',
      details: `hasLog=${d15HasLogLines}, restarted=${d15Restart.restarted}, cutoffFound=${d15Cutoff.found}, compDisabled=${d15Comp.allDisabled}, cleanFiles=${d15Files.ok}`,
    });

    emitPcapMarker(state, 't014-wb-end');
    state.executionCompleted = true;
  } catch (err) {
    handleEmulatorRunFailure({
      err,
      state,
      currentPhase,
      logcatPath,
      logcatHandle,
      checks,
      errorCheckId: 't014_withdrawal_b_error',
      errorPhase: 'T014 Withdrawal B',
      errorName: 'T014 Withdrawal B execution',
    });
  } finally {
    monitorEmulatorLoss = false;
    if (isEmulatorPresentInAdbDevices().present) {
      setEmulatorNetwork(true);
    }
    if (logcatHandle) logcatHandle.stop();
    writeFileSync(path.join(outDir, 't014-withdrawal-b-emulator.json'), JSON.stringify(state, null, 2));
  }
}

async function cmdVerifyConsoleT014WithdrawalB() {
  const outDir = process.env.QA_OUT_DIR;
  const t014Sha = process.env.T014_SHA;
  if (!outDir || !t014Sha) throw new Error('QA_OUT_DIR and T014_SHA are required');
  mkdirSync(outDir, { recursive: true });
  const res = existsSync(path.join(outDir, 't014-withdrawal-b-emulator.json'))
    ? JSON.parse(readFileSync(path.join(outDir, 't014-withdrawal-b-emulator.json'), 'utf8'))
    : null;
  const writeOut = (payload) => writeFileSync(path.join(outDir, 't014-withdrawal-b-console.json'), JSON.stringify(payload, null, 2));
  const emptyPayload = { totalEventCount: 0, allowlistedKeys: {}, issueSummaries: [], d15PreCount: 0, d15PostCount: 0 };

  if (!res || res.executionCompleted !== true) {
    writeOut({
      consoleCompleted: false,
      checks: finalizePhaseChecks({
        existingChecks: [],
        executionCompleted: false,
        expectedIds: EXPECTED_T014_WITHDRAWAL_B_CONSOLE_CHECK_IDS,
        incompleteReason: resolveEmulatorIncompleteReason(res, 'T014 Withdrawal B emulator execution incomplete'),
      }),
      ...emptyPayload,
    });
    process.exitCode = 1;
    return;
  }

  const qaRunMarker = resolveQaRunMarker(res?.qaRunMarker || '');
  const offsetMs = Number(res.clockInfo?.offsetMs || 0);
  const toDeviceMs = (epochSec) => Math.floor(epochSec * 1000) + offsetMs;
  const d5Win = (res.scenarioWindows?.d5 || [0, 0]).map(toDeviceMs);
  const d6Win = (res.scenarioWindows?.d6 || [0, 0, 0]).map(toDeviceMs);
  const d15Win = (res.scenarioWindows?.d15 || [0, 0]).map(toDeviceMs);
  const d15CutoffMs = Number(res.d15Measurement?.cutoffMs || d15Win[1]);
  const startTimeIso = new Date(Math.floor(res.withdrawalStartEpoch * 1000) + offsetMs - 5000).toISOString();

  const evaluation = await pollCrashlyticsConsole({
    expectedIds: EXPECTED_T014_WITHDRAWAL_B_CONSOLE_CHECK_IDS,
    startTimeIso,
    incompleteCheckId: 'console_t014_withdrawal_b_api_error',
    incompleteCheckPhase: 'Console Withdrawal B',
    emptyPayload,
    writeOut,
    evaluate: (allEvents, issuesById) => {
      const d5 = evaluateT014ConsoleWindow({ events: allEvents, issuesById, windowStartMs: d5Win[0] - 2000, windowEndMs: d5Win[1] + 2000, expectedSha: t014Sha, expectedRunMarker: qaRunMarker });
      const d6 = evaluateT014ConsoleWindow({ events: allEvents, issuesById, windowStartMs: d6Win[0] - 2000, windowEndMs: d6Win[1] + 2000, cutoffMs: d6Win[2] - 2000, expectedSha: t014Sha, expectedRunMarker: qaRunMarker });
      const d15 = evaluateT014ConsoleWindow({ events: allEvents, issuesById, windowStartMs: d15Win[0] - 2000, windowEndMs: d15Win[1] + 2000, cutoffMs: d15CutoffMs, expectedSha: t014Sha, expectedRunMarker: qaRunMarker });
      const all = evaluateT014ConsoleWindow({ events: allEvents, issuesById, windowStartMs: d5Win[0] - 2000, expectedSha: t014Sha, expectedRunMarker: qaRunMarker });
      return { d5, d6, d15, all };
    },
    isReady: (ev) => ev.d6.postCutoff.crashedByAdbFatalCount >= 1 && ev.d6.postCutoff.selftestHandledCount >= 1,
    logLabel: (poll, issuesCount, ev) => `Console T014 Withdrawal B poll #${poll}: issues=${issuesCount}, marker=${qaRunMarker || 'none'}, d6Post=${ev.d6.postCutoff.eventCount}, d5=${ev.d5.totalEventCount}, d15Pre=${ev.d15.preCutoff.eventCount}, d15Post=${ev.d15.postCutoff.eventCount}, ignored(missing=${ev.all.ignoredEvents.missingMarkerCount},other=${ev.all.ignoredEvents.otherMarkerCount})`,
  });
  if (!evaluation) return;

  const { d5, d6, d15, all } = evaluation;
  const ignoredNote = `qa_run=${qaRunMarker || 'none'}, ignoredMissing=${all.ignoredEvents.missingMarkerCount}, ignoredOther=${all.ignoredEvents.otherMarkerCount}`;
  const checks = [
    { id: 'console_d5_zero_events', phase: 'Console Withdrawal', name: 'D5 pre-withdrawal offline crash never reaches console', status: d5.totalEventCount === 0 ? 'PASS' : 'FAIL', details: `d5Events=${d5.totalEventCount}` },
    { id: 'console_d6_post_reenable_only', phase: 'Console Withdrawal', name: 'D6 console has events after re-enable only', status: (d6.preCutoff.eventCount === 0 && d6.postCutoff.crashedByAdbFatalCount === 1 && d6.postCutoff.selftestHandledCount >= 1) ? 'PASS' : 'FAIL', details: `pre=${d6.preCutoff.eventCount}, postFatal=${d6.postCutoff.crashedByAdbFatalCount}, postSelftest=${d6.postCutoff.selftestHandledCount}` },
    { id: 'console_d15_classified', phase: 'Console Withdrawal', name: 'D15 console classifies pre-cutoff only & zero post-cutoff leaks', status: d15.postCutoff.eventCount === 0 ? 'PASS' : 'FAIL', details: `preCutoffEvents=${d15.preCutoff.eventCount}, postCutoffEvents=${d15.postCutoff.eventCount}` },
    { id: 'console_t014_withdrawal_keys_allowlist', phase: 'Console Withdrawal', name: 'T014 Withdrawal console customKeys allowlist, channel=stage & source_sha', status: (all.totalEventCount > 0 && all.keyValidation.ok) ? 'PASS' : 'FAIL', details: `events=${all.totalEventCount}, disallowed=[${all.keyValidation.disallowedKeys.join(',')}], ${ignoredNote}` },
    { id: 'console_t014_withdrawal_no_pii', phase: 'Console Withdrawal', name: 'T014 Withdrawal console events contain no PII', status: (all.totalEventCount > 0 && all.piiOk) ? 'PASS' : 'FAIL', details: `events=${all.totalEventCount}, findings=${all.piiFindings.length}` },
  ];

  writeOut({
    consoleCompleted: true,
    checks,
    totalEventCount: all.totalEventCount,
    qaRunMarker,
    ignoredMarkerEvents: all.ignoredEvents,
    allowlistedKeys: all.keyValidation.allowlistedKeys,
    issueSummaries: all.issueSummaries,
    d15PreCount: d15.preCutoff.eventCount,
    d15PostCount: d15.postCutoff.eventCount,
  });
  if (checks.some((c) => c.status !== 'PASS')) process.exitCode = 1;
}

function cmdVerifyT014WithdrawalB() {
  const outDir = process.env.QA_OUT_DIR;
  const pcapPath = process.env.PCAP_PATH;
  const summaryFile = process.env.GITHUB_STEP_SUMMARY;
  if (!outDir) throw new Error('QA_OUT_DIR is required');
  mkdirSync(outDir, { recursive: true });

  const resEmu = existsSync(path.join(outDir, 't014-withdrawal-b-emulator.json'))
    ? JSON.parse(readFileSync(path.join(outDir, 't014-withdrawal-b-emulator.json'), 'utf8'))
    : { t014Pr: process.env.T014_PR || '0', t014Sha: process.env.T014_SHA || '', executionCompleted: false, checks: [], windows: {}, routeDevByWindow: {}, pcapMarkers: [] };
  const resConsole = existsSync(path.join(outDir, 't014-withdrawal-b-console.json'))
    ? JSON.parse(readFileSync(path.join(outDir, 't014-withdrawal-b-console.json'), 'utf8'))
    : { consoleCompleted: false, checks: [], totalEventCount: 0, allowlistedKeys: {}, issueSummaries: [], d15PreCount: 0, d15PostCount: 0 };

  const emuOk = resEmu.executionCompleted === true;
  let windowSummaries = {};
  let d15Window = null;
  if (pcapPath) inspectPcapStats('T014 Withdrawal B', pcapPath);
  if (emuOk && pcapPath && existsSync(pcapPath)) {
    const { tsharkText, offsetSec, summaries } = analyzePcapWindows(pcapPath, resEmu.pcapMarkers, resEmu.windows);
    windowSummaries = summaries;

    let lastDiagnosticsPacketMs = null;
    if (typeof resEmu.d15Measurement?.cutoffHostEpoch === 'number') {
      const d15Net = extractHostsFromCaptureText(tsharkText, {
        minEpoch: resEmu.d15Measurement.cutoffHostEpoch + offsetSec,
        maxEpoch: resEmu.d15Measurement.cutoffHostEpoch + offsetSec + 20,
      });
      const offsets = Object.values(d15Net.diagnosticsHostOffsetsSec || {}).flat();
      if (offsets.length > 0) {
        lastDiagnosticsPacketMs = resEmu.d15Measurement.cutoffMs + Math.round(Math.max(...offsets) * 1000);
      }
    }
    d15Window = evaluateD15InFlightWindow({
      cutoffMs: resEmu.d15Measurement?.cutoffMs,
      processExitMs: resEmu.d15Measurement?.processExitMs,
      lastDiagnosticsPacketMs,
      preCutoffEventCount: resConsole.d15PreCount ?? 0,
      postCutoffEventCount: resConsole.d15PostCount ?? 0,
    });

    resEmu.checks.push(
      {
        id: 'd5_no_upload_network',
        phase: 'D5',
        name: 'D5 zero crashlyticsreports-pa traffic after withdrawal',
        status: Object.keys(summaries.d5?.diagnosticsHosts || {}).filter((h) => /crashlyticsreports-pa/i.test(h)).length === 0 ? 'PASS' : 'FAIL',
        details: `diagHosts=${JSON.stringify(summaries.d5?.diagnosticsHosts || {})}`,
      },
      {
        id: 'd15_window_within_cap',
        phase: 'D15',
        name: 'D15 measured in-flight/kill window <= 5s cap',
        status: d15Window.ok ? 'PASS' : 'FAIL',
        details: `class=${d15Window.classification}, cutoffToKillMs=${d15Window.cutoffToKillMs}, inFlightPacketWindowMs=${d15Window.inFlightPacketWindowMs}, reason=${d15Window.reason}`,
      },
    );
  }

  const incompleteReason = resolveEmulatorIncompleteReason(resEmu, 'Emulator execution did not complete');
  const allChecks = [
    ...finalizePhaseChecks({ existingChecks: resEmu.checks, executionCompleted: emuOk, expectedIds: EXPECTED_T014_WITHDRAWAL_B_CHECK_IDS, incompleteReason }),
    ...finalizePhaseChecks({ existingChecks: resConsole.checks, executionCompleted: resConsole.consoleCompleted === true, expectedIds: EXPECTED_T014_WITHDRAWAL_B_CONSOLE_CHECK_IDS, incompleteReason: incompleteReason === 'emulator_lost' ? 'emulator_lost' : undefined }),
  ];
  const overallStatus = evaluateOverallStatus(allChecks, EXPECTED_ALL_T014_WITHDRAWAL_B_CHECK_IDS);
  const summary = {
    title: 'Android T014 Consent QA — Withdrawal B (D5, D6, D15)',
    generatedAt: new Date().toISOString(),
    t014Pr: resEmu.t014Pr || process.env.T014_PR || '0',
    t014Sha: resEmu.t014Sha || process.env.T014_SHA || '',
    overallStatus,
    d15Window,
    checks: allChecks,
    windows: buildSafeWindowReportMap(windowSummaries, resEmu.routeDevByWindow),
    console: {
      totalEventCount: resConsole.totalEventCount ?? 0,
      qaRunMarker: resConsole.qaRunMarker || '',
      ignoredMarkerEvents: resConsole.ignoredMarkerEvents || null,
      allowlistedKeys: resConsole.allowlistedKeys || {},
      issueSummaries: resConsole.issueSummaries || [],
    },
    scenarioSelection: resolveOptionalScenarioSelection(),
  };
  const md = formatT014SummaryMarkdown(summary);
  writeFileSync(path.join(outDir, 'summary.json'), JSON.stringify(summary, null, 2));
  writeFileSync(path.join(outDir, 'summary.md'), md);
  if (summaryFile) appendFileSync(summaryFile, `${md}\n`, 'utf8');
  process.stdout.write(`${md}\n`);
  if (overallStatus !== 'PASS') process.exitCode = 1;
}

async function cmdTestT014D7() {
  const outDir = process.env.QA_OUT_DIR;
  const mainApk = process.env.MAIN_APK;
  const t014Apk = process.env.T014_APK;
  const t014Pr = process.env.T014_PR || '0';
  const t014Sha = process.env.T014_SHA || '';
  const mainSha = process.env.MAIN_SHA || '';
  if (!outDir || !mainApk || !t014Apk) throw new Error('QA_OUT_DIR, MAIN_APK, T014_APK are required');
  mkdirSync(outDir, { recursive: true });

  const logcatPath = path.join(process.env.RUNNER_TEMP || os.tmpdir(), 'qa-logcat-t014-d7.txt');
  let logcatHandle = null;
  const checks = [];
  const state = {
    t014Pr,
    t014Sha,
    mainSha,
    oldBuildMode: 'unknown',
    oldBuildModeReason: '',
    executionCompleted: false,
    failedPhase: null,
    d7Evidence: null,
    windows: {},
    routeDevByWindow: {},
    pcapMarkers: [],
    checks,
  };

  let currentPhase = 'd7:init';
  try {
    const apksigner = findSdkBinary('apksigner');
    if (!apksigner) throw new Error('apksigner missing');
    const certMain = parseApksignerCertSha256(runCmd(apksigner, ['verify', '--verbose', '--print-certs', mainApk]));
    const certT014 = parseApksignerCertSha256(runCmd(apksigner, ['verify', '--verbose', '--print-certs', t014Apk]));
    const sameSig = Boolean(certMain && certT014 && certMain === certT014);
    checks.push({
      id: 'd7_same_debug_signature',
      phase: 'D7',
      name: 'main and T014 APKs share the exact debug signing certificate',
      status: sameSig ? 'PASS' : 'FAIL',
      details: `mainCert=${certMain.slice(0, 16)}, t014Cert=${certT014.slice(0, 16)}`,
    });
    if (!sameSig) throw new Error('D7 APKs do not share signing certificate');

    const mainManifestDump = dumpApkMergedManifest(mainApk);
    const oldModeResult = detectD7OldBuildMode(mainManifestDump.text);
    state.oldBuildMode = oldModeResult.mode;
    state.oldBuildModeReason = `${oldModeResult.reason} (tool=${mainManifestDump.tool})`;
    process.stdout.write(`\n[qa-d7] Detected oldBuildMode=${state.oldBuildMode} (${state.oldBuildModeReason})\n`);
    if (!oldModeResult.determinable) {
      state.failedPhase = 'd7:detect-old-build-mode';
      state.executionCompleted = false;
      return;
    }

    const manifestInfo = inspectT014MergedManifest(dumpApkMergedManifest(t014Apk).text, PACKAGE_ID);
    await ensureEmulatorReadyBeforeScenarios('D7');
    logcatHandle = startBackgroundLogcat(logcatPath);
    await logcatHandle.ensureRunning('d7:preflight');
    emitPcapMarker(state, 'd7-start');

    if (state.oldBuildMode === 'legacy') {
      // Legacy old build (FirebaseInitProvider present): crash creates legacy SDK files; upgrade cleans them.
      currentPhase = 'd7:main-legacy';
      await logcatHandle.ensureRunning(currentPhase);
      installFreshApk(mainApk);
      setDiagnosticsLogProps();
      coldStartApp();
      await waitForAppSettle(5);
      await triggerAndVerifyAppCrash({ phaseLabel: 'D7 main', logcatPath, logcatHandle, allowForceStopAfterAmCrash: true });
      coldStartApp();
      await waitForAppSettle(5);
      adbAllowFail(['shell', 'am', 'force-stop', PACKAGE_ID], { timeoutMs: 10_000 });
      const mainAllPaths = listFullAppDataDirViaRunAs();
      const legacyMatch = matchForbiddenPreConsentPaths(mainAllPaths);
      const redactedMainInventory = redactFileListing(mainAllPaths);
      const redactedMainForbidden = redactFileListing(legacyMatch.matchedPaths);
      process.stdout.write(
        `\n[qa-d7] === main APK legacy inventory (all=${redactedMainInventory.length}, forbidden=${redactedMainForbidden.length}) ===\n`
        + `all: ${JSON.stringify(redactedMainInventory)}\n`
        + `forbidden: ${JSON.stringify(redactedMainForbidden)}\n`,
      );
      checks.push({
        id: 'd7_main_legacy_files_present',
        phase: 'D7',
        name: 'main APK run + crash produces legacy SDK files',
        status: !legacyMatch.ok ? 'PASS' : 'FAIL',
        details: `oldBuildMode=legacy, legacyCategories=${JSON.stringify(legacyMatch.categoryCounts)}, forbiddenPaths=${JSON.stringify(redactedMainForbidden)}`,
      });

      // Step 2: install T014 APK OVER main -> system-triggered start BEFORE opening lobby
      currentPhase = 'd7:upgrade-system-trigger';
      const filterNonDbPaths = (paths) => (paths || []).filter((p) => !/^databases\/com\.google\.android\.datatransport\.events/i.test(p));
      const d7WindowStart = Date.now() / 1000;
      adb(['install', '-r', t014Apk], { timeoutMs: 120_000 });
      setDiagnosticsLogProps();
      const beforeSysPaths = listFullAppDataDirViaRunAs();
      const beforeSysNonDb = matchForbiddenPreConsentPaths(filterNonDbPaths(beforeSysPaths));
      const redactedBeforeSys = redactFileListing(beforeSysNonDb.matchedPaths);

      const sysTrigger = triggerSystemStartBeforeLobby(PACKAGE_ID);
      await waitForAppSettle(5);
      const compAfterSys = verifyRuntimeComponentsDisabled(manifestInfo);
      const afterSysPaths = listFullAppDataDirViaRunAs();
      // Empty datatransport db may be recreated after onCreate per §4.1; non-db SDK files must be removed before prompt.
      const remainingNonDbLegacy = matchForbiddenPreConsentPaths(filterNonDbPaths(afterSysPaths));
      const redactedAfterSys = redactFileListing(remainingNonDbLegacy.matchedPaths);
      await runOnlineNoDiagWindow(state, 'd7', 15);
      // Open lobby, verify prompt shown & state unset, wait without choosing
      coldStartApp();
      await waitForAppSettle(4);
      const d7Consent = await callPokerDiagnosticsQaViaCdp('getConsent', undefined, { navigateTo: null });
      const d7Prompt = await inspectPromptViaCdp(10);
      const afterColdPaths = listFullAppDataDirViaRunAs();
      const afterColdNonDb = matchForbiddenPreConsentPaths(filterNonDbPaths(afterColdPaths));
      const redactedAfterCold = redactFileListing(afterColdNonDb.matchedPaths);
      await waitForAppSettle(15);
      state.windows.d7 = [d7WindowStart, Date.now() / 1000];
      state.routeDevByWindow.d7 = probePositiveInternetControl();

      state.d7Evidence = {
        mainLegacyInventory: redactedMainInventory,
        mainLegacyForbidden: redactedMainForbidden,
        beforeSysRemaining: redactedBeforeSys,
        afterSysRemaining: redactedAfterSys,
        afterColdRemaining: redactedAfterCold,
      };
      process.stdout.write(
        `\n[qa-d7] === upgrade non-DB forbidden remaining paths (redacted) ===\n`
        + `beforeSysTrigger (${redactedBeforeSys.length}): ${JSON.stringify(redactedBeforeSys)}\n`
        + `afterSysTrigger (${redactedAfterSys.length}): ${JSON.stringify(redactedAfterSys)}\n`
        + `afterFirstColdStart (${redactedAfterCold.length}): ${JSON.stringify(redactedAfterCold)}\n`,
      );

      const sysStartedProcess = sysTrigger.jobRunOutputs.length > 0;
      const d7CleanupOk = compAfterSys.allDisabled
        && (!sysStartedProcess || remainingNonDbLegacy.ok)
        && afterColdNonDb.ok
        && d7Consent?.state === 'unset' && d7Prompt.visible;
      checks.push({
        id: 'd7_upgrade_system_trigger_cleanup',
        phase: 'D7',
        name: 'Upgrade to T014: transport disabled at rest, legacy files removed by the first process start',
        status: d7CleanupOk ? 'PASS' : 'FAIL',
        details: `oldBuildMode=legacy, compDisabled=${compAfterSys.allDisabled}, nonDbLegacyCleanAfterSys=${remainingNonDbLegacy.ok}, sysStartedProcess=${sysTrigger.jobRunOutputs.length > 0}, cleanAfterFirstStart=${afterColdNonDb.ok}, jobsRun=${sysTrigger.jobRunOutputs.length}, consent=${JSON.stringify(d7Consent)}, prompt=${d7Prompt.visible}, beforeSysRemaining=${JSON.stringify(redactedBeforeSys)}, afterSysRemaining=${JSON.stringify(redactedAfterSys)}, afterColdRemaining=${JSON.stringify(redactedAfterCold)}`,
      });
    } else {
      // T014 consent-gated old build (FirebaseInitProvider absent):
      // 1) Before upgrade: run + crash without consent -> 0 SDK files, components disabled, 0 diagnostics traffic.
      // 2) Upgrade with unset -> preserves unset (prompt shown, transport disabled, 0 SDK files).
      // 3) Upgrade with explicit denied -> preserves denied (still denied, no re-prompt, gate/transport disabled, 0 SDK files).
      const oldManifestInfo = inspectT014MergedManifest(mainManifestDump.text, PACKAGE_ID);
      currentPhase = 'd7:main-gated-pre-upgrade';
      await logcatHandle.ensureRunning(currentPhase);
      const d7PreStart = Date.now() / 1000;
      installFreshApk(mainApk);
      setDiagnosticsLogProps();
      coldStartApp();
      await waitForAppSettle(5);
      await triggerAndVerifyAppCrash({ phaseLabel: 'D7 main gated', logcatPath, logcatHandle, allowForceStopAfterAmCrash: true });
      coldStartApp();
      await waitForAppSettle(5);
      const preConsent = await callPokerDiagnosticsQaViaCdp('getConsent', undefined, { navigateTo: null });
      const prePrompt = await inspectPromptViaCdp(10);
      await runOnlineNoDiagWindow(state, 'd7_pre_upgrade', 15);
      state.windows.d7_pre_upgrade = [d7PreStart, Date.now() / 1000];
      state.routeDevByWindow.d7_pre_upgrade = probePositiveInternetControl();
      adbAllowFail(['shell', 'am', 'force-stop', PACKAGE_ID], { timeoutMs: 10_000 });
      const prePaths = listFullAppDataDirViaRunAs();
      const preFiles = matchForbiddenPreConsentPaths(prePaths);
      const preComp = verifyRuntimeComponentsDisabled(oldManifestInfo);
      const redactedPreForbidden = redactFileListing(preFiles.matchedPaths);
      const preCleanOk = preFiles.ok
        && preComp.allDisabled
        && preConsent?.state === 'unset'
        && preConsent?.firebaseInitialized === false
        && prePrompt.visible;
      checks.push({
        id: 'd7_gated_pre_upgrade_clean',
        phase: 'D7',
        name: 'Pre-upgrade T014 build (unset): 0 SDK files & components disabled before consent',
        status: preCleanOk ? 'PASS' : 'FAIL',
        details: `oldBuildMode=gated, cleanFiles=${preFiles.ok}, compDisabled=${preComp.allDisabled}, preConsent=${JSON.stringify(preConsent)}, prompt=${prePrompt.visible}, forbidden=${JSON.stringify(redactedPreForbidden)}`,
      });

      // Upgrade path A: unset preserved across upgrade
      currentPhase = 'd7:upgrade-gated-unset';
      await logcatHandle.ensureRunning(currentPhase);
      const d7PostStart = Date.now() / 1000;
      adb(['install', '-r', t014Apk], { timeoutMs: 120_000 });
      setDiagnosticsLogProps();
      triggerSystemStartBeforeLobby(PACKAGE_ID);
      await waitForAppSettle(5);
      const compAfterSysUnset = verifyRuntimeComponentsDisabled(manifestInfo);
      const filesAfterSysUnset = matchForbiddenPreConsentPaths(listFullAppDataDirViaRunAs());
      coldStartApp();
      await waitForAppSettle(4);
      const consentAfterUnset = await callPokerDiagnosticsQaViaCdp('getConsent', undefined, { navigateTo: null });
      const promptAfterUnset = await inspectPromptViaCdp(10);
      const compAfterColdUnset = verifyRuntimeComponentsDisabled(manifestInfo);
      const filesAfterColdUnset = matchForbiddenPreConsentPaths(listFullAppDataDirViaRunAs());
      const unsetPreservedOk = compAfterSysUnset.allDisabled
        && compAfterColdUnset.allDisabled
        && filesAfterSysUnset.ok
        && filesAfterColdUnset.ok
        && consentAfterUnset?.state === 'unset'
        && consentAfterUnset?.firebaseInitialized === false
        && promptAfterUnset.visible;
      checks.push({
        id: 'd7_gated_upgrade_preserves_unset',
        phase: 'D7',
        name: 'Upgrade preserves unset consent -> prompt shown, transport disabled, 0 SDK files',
        status: unsetPreservedOk ? 'PASS' : 'FAIL',
        details: `oldBuildMode=gated, compSys=${compAfterSysUnset.allDisabled}, compCold=${compAfterColdUnset.allDisabled}, filesSys=${filesAfterSysUnset.ok}, filesCold=${filesAfterColdUnset.ok}, consent=${JSON.stringify(consentAfterUnset)}, prompt=${promptAfterUnset.visible}`,
      });

      // Upgrade path B: explicit denied set before upgrade preserved after upgrade
      currentPhase = 'd7:upgrade-gated-denied';
      await logcatHandle.ensureRunning(currentPhase);
      installFreshApk(mainApk);
      setDiagnosticsLogProps();
      coldStartApp();
      await waitForAppSettle(4);
      const promptBeforeDecline = await inspectPromptViaCdp(10);
      let preDeniedConsent = null;
      if (promptBeforeDecline.visible) {
        await clickPromptChoiceViaCdp('decline');
        preDeniedConsent = await callPokerDiagnosticsQaViaCdp('getConsent', undefined, { navigateTo: null });
      }
      const filesBeforeDeniedUpgrade = matchForbiddenPreConsentPaths(listFullAppDataDirViaRunAs());
      adbAllowFail(['shell', 'am', 'force-stop', PACKAGE_ID], { timeoutMs: 10_000 });
      adb(['install', '-r', t014Apk], { timeoutMs: 120_000 });
      setDiagnosticsLogProps();
      triggerSystemStartBeforeLobby(PACKAGE_ID);
      await waitForAppSettle(5);
      const compAfterSysDenied = verifyRuntimeComponentsDisabled(manifestInfo);
      const filesAfterSysDenied = matchForbiddenPreConsentPaths(listFullAppDataDirViaRunAs());
      coldStartApp();
      await waitForAppSettle(4);
      const consentAfterDenied = await callPokerDiagnosticsQaViaCdp('getConsent', undefined, { navigateTo: null });
      const promptAfterDenied = await inspectPromptViaCdp(4);
      const compAfterColdDenied = verifyRuntimeComponentsDisabled(manifestInfo);
      const filesAfterColdDenied = matchForbiddenPreConsentPaths(listFullAppDataDirViaRunAs());
      await runOnlineNoDiagWindow(state, 'd7', 15);
      state.windows.d7 = [d7PostStart, Date.now() / 1000];
      state.routeDevByWindow.d7 = probePositiveInternetControl();

      const postDeniedPromptOk = promptBeforeDecline.legacy
        ? (promptAfterDenied.visible && !promptAfterDenied.legacy && promptAfterDenied.crashChecked === false)
        : !promptAfterDenied.visible;
      const deniedPreservedOk = promptBeforeDecline.visible
        && preDeniedConsent?.state === 'denied'
        && filesBeforeDeniedUpgrade.ok
        && compAfterSysDenied.allDisabled
        && compAfterColdDenied.allDisabled
        && filesAfterSysDenied.ok
        && filesAfterColdDenied.ok
        && consentAfterDenied?.state === 'denied'
        && consentAfterDenied?.firebaseInitialized === false
        && postDeniedPromptOk;
      checks.push({
        id: 'd7_gated_upgrade_preserves_denied',
        phase: 'D7',
        name: 'Upgrade preserves explicit denied -> still denied, gate disabled, 0 SDK files',
        status: deniedPreservedOk ? 'PASS' : 'FAIL',
        details: `oldBuildMode=gated, prePrompt=${promptBeforeDecline.visible}, preConsent=${JSON.stringify(preDeniedConsent)}, preClean=${filesBeforeDeniedUpgrade.ok}, compSys=${compAfterSysDenied.allDisabled}, compCold=${compAfterColdDenied.allDisabled}, filesSys=${filesAfterSysDenied.ok}, filesCold=${filesAfterColdDenied.ok}, afterConsent=${JSON.stringify(consentAfterDenied)}, postPrompt=${promptAfterDenied.visible}`,
      });
    }

    emitPcapMarker(state, 'd7-end');
    state.executionCompleted = true;
  } catch (err) {
    handleEmulatorRunFailure({
      err,
      state,
      currentPhase,
      logcatPath,
      logcatHandle,
      checks,
      errorCheckId: 'd7_error',
      errorPhase: 'D7',
      errorName: 'D7 execution',
    });
  } finally {
    monitorEmulatorLoss = false;
    if (logcatHandle) logcatHandle.stop();
    writeFileSync(path.join(outDir, 't014-d7-emulator.json'), JSON.stringify(state, null, 2));
  }
}

function cmdVerifyT014D7() {
  const outDir = process.env.QA_OUT_DIR;
  const pcapPath = process.env.PCAP_PATH;
  const summaryFile = process.env.GITHUB_STEP_SUMMARY;
  if (!outDir) throw new Error('QA_OUT_DIR is required');
  mkdirSync(outDir, { recursive: true });

  const mainFound = process.env.MAIN_FOUND !== 'false';
  const mainReason = process.env.MAIN_REASON || '';
  const mainHeadSha = process.env.MAIN_HEAD_SHA || '';
  const resEmu = existsSync(path.join(outDir, 't014-d7-emulator.json'))
    ? JSON.parse(readFileSync(path.join(outDir, 't014-d7-emulator.json'), 'utf8'))
    : { t014Pr: process.env.T014_PR || '0', t014Sha: process.env.T014_SHA || '', mainSha: process.env.MAIN_SHA || '', mainHeadSha, executionCompleted: false, checks: [], windows: {}, routeDevByWindow: {}, pcapMarkers: [] };

  let windowSummaries = {};
  let allChecks;
  let overallStatus;
  let oldBuildMode = resEmu.oldBuildMode || 'unknown';
  let oldBuildModeReason = resEmu.oldBuildModeReason || '';
  if (!mainFound) {
    oldBuildMode = resEmu.oldBuildMode || 'unavailable';
    const reasonText = mainReason || 'No recent main commit has a live Deploy Preview';
    allChecks = EXPECTED_T014_D7_CHECK_IDS.map((id) => ({
      id,
      phase: 'D7',
      name: id,
      status: 'NOT_RUN',
      details: reasonText,
    }));
    overallStatus = 'NOT_RUN';
  } else if (oldBuildMode !== 'legacy' && oldBuildMode !== 'gated') {
    const reasonText = oldBuildModeReason || resolveEmulatorIncompleteReason(resEmu, 'Unable to determine D7 oldBuildMode from merged manifest');
    const existing = Array.isArray(resEmu.checks) ? [...resEmu.checks] : [];
    existing.push({
      id: 'd7_old_build_mode_undetermined',
      phase: 'D7',
      name: 'D7 base APK mode detection (legacy vs gated)',
      status: 'NOT_RUN',
      details: reasonText,
    });
    allChecks = existing;
    overallStatus = existing.some((c) => c.status === 'FAIL') ? 'FAIL' : 'NOT_RUN';
  } else {
    const isGatedMode = oldBuildMode === 'gated';
    const expectedIds = isGatedMode ? EXPECTED_T014_D7_GATED_CHECK_IDS : EXPECTED_T014_D7_CHECK_IDS;
    const emuOk = resEmu.executionCompleted === true;
    if (pcapPath) inspectPcapStats('T014 D7', pcapPath);
    if (emuOk && pcapPath && existsSync(pcapPath)) {
      const { summaries } = analyzePcapWindows(pcapPath, resEmu.pcapMarkers, resEmu.windows);
      windowSummaries = summaries;
      if (isGatedMode) {
        resEmu.checks.push(...evaluateWindowZeroDiagnosticsNetwork({
          hostSummary: summaries.d7_pre_upgrade,
          routeDev: resEmu.routeDevByWindow?.d7_pre_upgrade || 'none',
          phase: 'D7',
          netCheckId: 'd7_pre_network_verified',
          netCheckName: 'D7 pre-upgrade internet control (eth0 route, non-diagnostics host)',
          noDiagCheckId: 'd7_pre_no_diagnostics_network',
          noDiagCheckName: 'D7 pre-upgrade zero diagnostics traffic without consent',
        }).checks);
      }
      resEmu.checks.push(...evaluateWindowZeroDiagnosticsNetwork({
        hostSummary: summaries.d7,
        routeDev: resEmu.routeDevByWindow?.d7 || 'none',
        phase: 'D7',
        netCheckId: 'd7_network_verified',
        netCheckName: 'D7 internet control (eth0 route, non-diagnostics host)',
        noDiagCheckId: 'd7_no_diagnostics_network',
        noDiagCheckName: 'D7 zero diagnostics traffic before consent',
      }).checks);
    }
    allChecks = finalizePhaseChecks({
      existingChecks: resEmu.checks,
      executionCompleted: emuOk,
      expectedIds,
      incompleteReason: resolveEmulatorIncompleteReason(resEmu, 'Emulator execution did not complete'),
    });
    overallStatus = evaluateOverallStatus(allChecks, expectedIds);
  }
  const summary = {
    title: 'Android T014 Consent QA — D7 Upgrade from main',
    generatedAt: new Date().toISOString(),
    t014Pr: resEmu.t014Pr,
    t014Sha: resEmu.t014Sha,
    mainSha: resEmu.mainSha,
    mainHeadSha: mainHeadSha || resEmu.mainHeadSha || resEmu.mainSha || '',
    mainFound,
    mainReason: mainFound ? '' : (mainReason || 'No recent main commit has a live Deploy Preview'),
    oldBuildMode,
    oldBuildModeReason,
    overallStatus,
    checks: allChecks,
    d7Evidence: resEmu.d7Evidence || null,
    windows: buildSafeWindowReportMap(windowSummaries, resEmu.routeDevByWindow),
    scenarioSelection: resolveOptionalScenarioSelection(),
  };
  const md = formatT014SummaryMarkdown(summary);
  writeFileSync(path.join(outDir, 'summary.json'), JSON.stringify(summary, null, 2));
  writeFileSync(path.join(outDir, 'summary.md'), md);
  if (summaryFile) appendFileSync(summaryFile, `${md}\n`, 'utf8');
  process.stdout.write(`${md}\n`);
  if (overallStatus !== 'PASS') process.exitCode = 1;
}

async function cmdTestT014D8() {
  const outDir = process.env.QA_OUT_DIR;
  const prodApk = process.env.PROD_APK;
  const prodProbeApk = process.env.PROD_PROBE_APK;
  const prodWwwDir = process.env.PROD_WWW_DIR;
  const t014Pr = process.env.T014_PR || '0';
  const t014Sha = process.env.T014_SHA || '';
  const pkgTestsPassed = process.env.D8_PACKAGE_TESTS_PASSED === 'true';
  if (!outDir || !prodApk || !prodProbeApk || !prodWwwDir) {
    throw new Error('QA_OUT_DIR, PROD_APK, PROD_PROBE_APK, PROD_WWW_DIR are required');
  }
  mkdirSync(outDir, { recursive: true });

  const prodPkg = 'pl.kcswh.arcadepoker';
  const prodActivity = `${prodPkg}/.MainActivity`;
  const logcatPath = path.join(process.env.RUNNER_TEMP || os.tmpdir(), 'qa-logcat-t014-d8.txt');
  let logcatHandle = null;
  const checks = [];
  const state = {
    t014Pr,
    t014Sha,
    executionCompleted: false,
    failedPhase: null,
    windows: {},
    routeDevByWindow: {},
    pcapMarkers: [],
    checks,
  };

  let currentPhase = 'd8:static';
  try {
    const manifestInfo = inspectT014MergedManifest(dumpApkMergedManifest(prodApk).text, prodPkg);
    const hookCheck = checkPackagedBundleForStageQaHook(collectTextFilesMap(prodWwwDir));
    // #1306 Gate F: Production is diagnostics-eligible (consent prompt), but the Stage QA hook must stay out of the bundle.
    const staticOk = manifestInfo.ok && manifestInfo.pokerDiagnosticsEnabled === 'true' && hookCheck.ok;
    checks.push({
      id: 'd8_static_production_manifest_and_bundle',
      phase: 'D8',
      name: 'Production APK manifest is eligible (Gate F) & www bundle omits the Stage QA hook',
      status: staticOk ? 'PASS' : 'FAIL',
      details: `pkg=${manifestInfo.packageName}, eligible=${manifestInfo.pokerDiagnosticsEnabled}, firebaseInit=${manifestInfo.hasFirebaseInitProvider}, hookFindings=${hookCheck.findings.length}`,
    });
    checks.push({
      id: 'd8_package_security_tests',
      phase: 'D8',
      name: 'mobile-poker security & channel package tests pass',
      status: pkgTestsPassed ? 'PASS' : 'FAIL',
      details: `D8_PACKAGE_TESTS_PASSED=${pkgTestsPassed}`,
    });
    if (!staticOk || !pkgTestsPassed) throw new Error('D8 static or package checks failed');

    currentPhase = 'd8:preflight';
    await ensureEmulatorReadyBeforeScenarios('D8');
    logcatHandle = startBackgroundLogcat(logcatPath);
    await logcatHandle.ensureRunning('d8:preflight');
    emitPcapMarker(state, 'd8-start');

    const d8Start = Date.now() / 1000;
    currentPhase = 'd8:unmodified-prod';
    installFreshApk(prodApk, prodPkg);
    setDiagnosticsLogProps();
    coldStartApp(prodActivity);
    await waitForAppSettle(8);
    const prodFiles = matchForbiddenPreConsentPaths(listFullAppDataDirViaRunAs(prodPkg));

    currentPhase = 'd8:direct-bridge-probe';
    adb(['install', '-r', prodProbeApk], { timeoutMs: 120_000 });
    coldStartApp(prodActivity);
    await waitForAppSettle(4);
    const socketName = await waitForWebViewDevToolsSocket(20, prodPkg);
    if (!socketName) throw new Error('CDP socket missing on Production CDP-probe APK');
    const promptPollDeadline = Date.now() + 20_000;
    let promptProbe = { exists: false, open: false, path: '' };
    let bridgeResult = null;
    await withWebViewCdpSession(socketName, async ({ getSession }) => {
      const session = getSession();
      while (Date.now() < promptPollDeadline) {
        promptProbe = await session.evaluate(`(() => {
          const dlg = document.getElementById('diagnosticsConsentDialog');
          return {
            path: window.location.pathname,
            exists: Boolean(dlg),
            open: Boolean(dlg && dlg.open),
          };
        })()`);
        if (promptProbe?.exists && promptProbe?.open) break;
        await sleep(1000);
      }
      bridgeResult = await session.evaluate(`(async () => {
        const qaAbsent = typeof window.PokerDiagnosticsQa === 'undefined';
        const plugin = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.PokerDiagnostics;
        if (!plugin) return { qaAbsent, pluginFound: false };
        // Never grant on Production: that would send real events to the Production console.
        const after = await plugin.getConsent();
        return { qaAbsent, pluginFound: true, after };
      })()`);
    });
    await runOnlineNoDiagWindow(state, 'd8', 20);
    state.windows.d8 = [d8Start, state.windows.d8[1]];
    const probeFiles = matchForbiddenPreConsentPaths(listFullAppDataDirViaRunAs(prodPkg));
    checks.push({
      id: 'd8_emulator_no_prompt_no_files',
      phase: 'D8',
      name: 'Production APK emulator cold start shows the consent prompt & 0 SDK files before consent',
      status: (promptProbe?.exists && promptProbe?.open && prodFiles.ok) ? 'PASS' : 'FAIL',
      details: `promptDialogExists=${Boolean(promptProbe?.exists)}, promptDialogOpen=${Boolean(promptProbe?.open)}, cleanProdFiles=${prodFiles.ok}, path=${promptProbe?.path || ''}`,
    });
    const bridgeOk = bridgeResult?.qaAbsent === true
      && bridgeResult?.pluginFound === true
      && bridgeResult?.after?.eligible === true
      && bridgeResult?.after?.firebaseInitialized === false
      && bridgeResult?.after?.state !== 'granted'
      && probeFiles.ok;
    checks.push({
      id: 'd8_direct_bridge_rejected',
      phase: 'D8',
      name: 'Production bridge: Stage QA hook absent, eligible, Firebase not initialised before consent',
      status: bridgeOk ? 'PASS' : 'FAIL',
      details: JSON.stringify(bridgeResult),
    });

    emitPcapMarker(state, 'd8-end');
    state.executionCompleted = true;
  } catch (err) {
    handleEmulatorRunFailure({
      err,
      state,
      currentPhase,
      logcatPath,
      logcatHandle,
      checks,
      errorCheckId: 'd8_error',
      errorPhase: 'D8',
      errorName: 'D8 execution',
      skipAdbDiagOnStatic: currentPhase === 'd8:static',
    });
  } finally {
    monitorEmulatorLoss = false;
    if (logcatHandle) logcatHandle.stop();
    writeFileSync(path.join(outDir, 't014-d8-emulator.json'), JSON.stringify(state, null, 2));
  }
}

function cmdVerifyT014D8() {
  const outDir = process.env.QA_OUT_DIR;
  const pcapPath = process.env.PCAP_PATH;
  const summaryFile = process.env.GITHUB_STEP_SUMMARY;
  if (!outDir) throw new Error('QA_OUT_DIR is required');
  mkdirSync(outDir, { recursive: true });

  const resEmu = existsSync(path.join(outDir, 't014-d8-emulator.json'))
    ? JSON.parse(readFileSync(path.join(outDir, 't014-d8-emulator.json'), 'utf8'))
    : { t014Pr: process.env.T014_PR || '0', t014Sha: process.env.T014_SHA || '', executionCompleted: false, checks: [], windows: {}, routeDevByWindow: {}, pcapMarkers: [] };
  const emuOk = resEmu.executionCompleted === true;
  let windowSummaries = {};
  if (pcapPath) inspectPcapStats('T014 D8', pcapPath);
  if (emuOk && pcapPath && existsSync(pcapPath)) {
    const { summaries } = analyzePcapWindows(pcapPath, resEmu.pcapMarkers, resEmu.windows);
    windowSummaries = summaries;
    resEmu.checks.push(...evaluateWindowZeroDiagnosticsNetwork({
      hostSummary: summaries.d8,
      routeDev: resEmu.routeDevByWindow?.d8 || 'none',
      phase: 'D8',
      netCheckId: 'd8_network_verified',
      netCheckName: 'D8 internet control (eth0 route, non-diagnostics host)',
      noDiagCheckId: 'd8_no_diagnostics_network',
      noDiagCheckName: 'D8 zero diagnostics traffic on Production',
    }).checks);
  }
  const allChecks = finalizePhaseChecks({
    existingChecks: resEmu.checks,
    executionCompleted: emuOk,
    expectedIds: EXPECTED_T014_D8_CHECK_IDS,
    incompleteReason: resolveEmulatorIncompleteReason(resEmu, 'Emulator execution did not complete'),
  });
  const overallStatus = evaluateOverallStatus(allChecks, EXPECTED_T014_D8_CHECK_IDS);
  const summary = {
    title: 'Android T014 Consent QA — D8 Production Gate',
    generatedAt: new Date().toISOString(),
    t014Pr: resEmu.t014Pr,
    t014Sha: resEmu.t014Sha,
    overallStatus,
    checks: allChecks,
    windows: buildSafeWindowReportMap(windowSummaries, resEmu.routeDevByWindow),
    scenarioSelection: resolveOptionalScenarioSelection(),
  };
  const md = formatT014SummaryMarkdown(summary);
  writeFileSync(path.join(outDir, 'summary.json'), JSON.stringify(summary, null, 2));
  writeFileSync(path.join(outDir, 'summary.md'), md);
  if (summaryFile) appendFileSync(summaryFile, `${md}\n`, 'utf8');
  process.stdout.write(`${md}\n`);
  if (overallStatus !== 'PASS') process.exitCode = 1;
}

async function cmdTestT014D9() {
  const outDir = process.env.QA_OUT_DIR;
  const baseApk = process.env.BASE_APK;
  const bumpedApk = process.env.BUMPED_APK;
  const buildMetaPath = process.env.BUILD_META_PATH;
  const t014Pr = process.env.T014_PR || '0';
  const t014Sha = process.env.T014_SHA || '';
  const qaRunMarker = resolveQaRunMarker();
  if (!outDir || !baseApk || !bumpedApk) throw new Error('QA_OUT_DIR, BASE_APK, BUMPED_APK are required');
  mkdirSync(outDir, { recursive: true });

  const d9Versions = buildMetaPath && existsSync(buildMetaPath)
    ? JSON.parse(readFileSync(buildMetaPath, 'utf8'))
    : { previousVersion: 1, nextVersion: 2 };
  const logcatPath = path.join(process.env.RUNNER_TEMP || os.tmpdir(), 'qa-logcat-t014-d9.txt');
  let logcatHandle = null;
  const checks = [];
  const state = {
    t014Pr,
    t014Sha,
    qaRunMarker,
    d9Versions: { baseVersion: d9Versions.previousVersion, bumpedVersion: d9Versions.nextVersion },
    executionCompleted: false,
    failedPhase: null,
    d9TriggerEvidence: null,
    clockInfo: { offsetMs: 0, tzOffsetMs: 0, year: new Date().getUTCFullYear(), refMonth: new Date().getUTCMonth() + 1 },
    d9StartEpoch: Date.now() / 1000,
    d9AgreeEpoch: null,
    d9EndEpoch: null,
    windows: {},
    routeDevByWindow: {},
    pcapMarkers: [],
    checks,
  };

  let currentPhase = 'd9:init';
  try {
    const apksigner = findSdkBinary('apksigner');
    if (!apksigner) throw new Error('apksigner missing');
    const certBase = parseApksignerCertSha256(runCmd(apksigner, ['verify', '--verbose', '--print-certs', baseApk]));
    const certBumped = parseApksignerCertSha256(runCmd(apksigner, ['verify', '--verbose', '--print-certs', bumpedApk]));
    const sameSig = Boolean(certBase && certBumped && certBase === certBumped);
    checks.push({
      id: 'd9_same_debug_signature',
      phase: 'D9',
      name: 'Base and consent-version-bumped APKs share debug signing certificate',
      status: sameSig ? 'PASS' : 'FAIL',
      details: `baseCert=${certBase.slice(0, 16)}, bumpedCert=${certBumped.slice(0, 16)}`,
    });
    if (!sameSig) throw new Error('D9 APKs do not share signing certificate');

    const manifestInfo = inspectT014MergedManifest(dumpApkMergedManifest(bumpedApk).text, PACKAGE_ID);
    await ensureEmulatorReadyBeforeScenarios('D9');
    await ensureAdbRoot();
    logcatHandle = startBackgroundLogcat(logcatPath);
    await logcatHandle.ensureRunning('d9:preflight');
    state.clockInfo = probeDeviceClockInfo();
    emitPcapMarker(state, 'd9-start');
    state.d9StartEpoch = Date.now() / 1000;

    // Pass 1: granted v1 -> offline crash -> upgrade to v2 -> system trigger -> No, thanks
    currentPhase = 'd9:pass1-v1-offline';
    await logcatHandle.ensureRunning(currentPhase);
    installFreshApk(baseApk);
    setDiagnosticsLogProps();
    coldStartApp();
    await waitForAppSettle(3);
    await applyStageQaRunMarkerIfSet(qaRunMarker);
    await callPokerDiagnosticsQaViaCdp('setConsent', { granted: true }, { navigateTo: null });
    await waitForAppSettle(3);
    setEmulatorNetwork(false);
    await waitForEmulatorNetworkDown('D9 pass1', 30);
    await triggerAndVerifyAppCrash({ phaseLabel: 'D9 pass1 offline', logcatPath, logcatHandle, allowForceStopAfterAmCrash: true });
    // Relaunch offline so the report is queued, then stop the app and upgrade while still offline. Going online with
    // the v1 app running would (correctly) upload under the still-valid v1 consent and void the scenario.
    coldStartApp();
    await waitForAppSettle(8);
    adbAllowFail(['shell', 'am', 'force-stop', PACKAGE_ID]);
    const d9PreChoiceStart = Date.now() / 1000;
    adb(['install', '-r', bumpedApk], { timeoutMs: 120_000 });
    setEmulatorNetwork(true);
    let d9Pass1Online = await ensureEmulatorEth0InternetReady('D9 pass1 online', 60);
    if (!d9Pass1Online.routeOk) {
      adbAllowFail(['shell', 'svc', 'data', 'disable'], { timeoutMs: 10_000 });
      await sleep(2000);
      adbAllowFail(['shell', 'svc', 'wifi', 'disable'], { timeoutMs: 10_000 });
      adbAllowFail(['shell', 'svc', 'data', 'enable'], { timeoutMs: 10_000 });
      d9Pass1Online = await ensureEmulatorEth0InternetReady('D9 pass1 online (retry)', 30);
    }
    // Upgraded while offline above -> system-triggered job start before opening the app
    setDiagnosticsLogProps();
    const trig1 = await runPostUpgradeSystemTriggerWithEvidence({
      phaseLabel: 'D9 pass1',
      pkgName: PACKAGE_ID,
      manifestInfo,
      logcatPath,
      maxWaitSec: 20,
    });
    const sysTrigger1 = trig1.sysTrigger;
    await runOnlineNoDiagWindow(state, 'd9_pre_choice', 18);
    state.windows.d9_pre_choice = [d9PreChoiceStart, state.windows.d9_pre_choice[1]];
    const compBeforePrompt = trig1.compAfter.allDisabled
      ? trig1.compAfter
      : verifyRuntimeComponentsDisabled(manifestInfo);
    if (!trig1.compAfter.allDisabled && compBeforePrompt.allDisabled) {
      const tracked = [...DATATRANSPORT_COMPONENT_NAMES, ...((manifestInfo?.gateComponents || []).map((g) => g.name))];
      trig1.evidence.afterStates = extractDumpsysComponentStates(compBeforePrompt.pkgComponents, tracked).states;
      trig1.evidence.enabledUnexpectedlyAfter = [];
      trig1.evidence.diagnosis = 'delayed_disable_after_18s_window';
    }
    state.d9TriggerEvidence = trig1.evidence;
    checks.push({
      id: 'd9_upgrade_system_trigger_disabled',
      phase: 'D9',
      name: 'Upgrade to higher consent version + system trigger disables transport',
      status: compBeforePrompt.allDisabled ? 'PASS' : 'FAIL',
      details: `compDisabled=${compBeforePrompt.allDisabled}, enabled=${JSON.stringify(compBeforePrompt.enabledUnexpectedly)}, jobsRun=${sysTrigger1.jobRunOutputs.length}, wasRunningBefore=${trig1.evidence.wasRunningBeforeTrigger}, newPids=${JSON.stringify(trig1.evidence.observedNewPids)}, consentSkipped=${trig1.evidence.foundConsentSkipped}, diagnosis=${trig1.evidence.diagnosis}, beforeStates=${JSON.stringify(trig1.evidence.beforeStates)}, afterStates=${JSON.stringify(trig1.evidence.afterStates)}, diagLines=${JSON.stringify(trig1.evidence.pokerDiagnosticsLines)}`,
    });

    currentPhase = 'd9:pass1-refuse';
    coldStartApp();
    await waitForAppSettle(4);
    const consentBeforeChoice = await callPokerDiagnosticsQaViaCdp('getConsent', undefined, { navigateTo: null });
    const prompt1 = await inspectPromptViaCdp(10);
    if (!prompt1.visible) throw new Error('D9 pass1: expected re-prompt after version bump');
    await clickPromptChoiceViaCdp('decline');
    const consentAfterRefuse = await callPokerDiagnosticsQaViaCdp('getConsent', undefined, { navigateTo: null });
    const compAfterRefuse = verifyRuntimeComponentsDisabled(manifestInfo);
    const filesAfterRefuse = matchForbiddenPreConsentPaths(listFullAppDataDirViaRunAs());
    await runOnlineNoDiagWindow(state, 'd9_refuse', 20);
    const refuseOk = consentBeforeChoice?.state === 'unset'
      && consentAfterRefuse?.state === 'denied'
      && consentAfterRefuse?.firebaseInitialized === false
      && compAfterRefuse.allDisabled
      && filesAfterRefuse.ok;
    checks.push({
      id: 'd9_refuse_after_bump',
      phase: 'D9',
      name: 'D9 Reject all -> denied, gate disabled, SDK off',
      status: refuseOk ? 'PASS' : 'FAIL',
      details: `beforeChoice=${JSON.stringify(consentBeforeChoice)}, afterRefuse=${JSON.stringify(consentAfterRefuse)}, compDisabled=${compAfterRefuse.allDisabled}, cleanFiles=${filesAfterRefuse.ok}`,
    });

    // Pass 2: fresh run -> granted v1 -> offline crash -> upgrade to v2 -> system trigger -> I agree
    currentPhase = 'd9:pass2-agree';
    await logcatHandle.ensureRunning(currentPhase);
    installFreshApk(baseApk);
    setDiagnosticsLogProps();
    coldStartApp();
    await waitForAppSettle(3);
    await applyStageQaRunMarkerIfSet(qaRunMarker);
    await callPokerDiagnosticsQaViaCdp('setConsent', { granted: true }, { navigateTo: null });
    await waitForAppSettle(3);
    setEmulatorNetwork(false);
    await waitForEmulatorNetworkDown('D9 pass2', 30);
    await triggerAndVerifyAppCrash({ phaseLabel: 'D9 pass2 offline', logcatPath, logcatHandle, allowForceStopAfterAmCrash: true });
    coldStartApp();
    await waitForAppSettle(8);
    adbAllowFail(['shell', 'am', 'force-stop', PACKAGE_ID]);
    adb(['install', '-r', bumpedApk], { timeoutMs: 120_000 });
    setEmulatorNetwork(true);
    await ensureEmulatorEth0InternetReady('D9 pass2 online', 60);
    setDiagnosticsLogProps();
    triggerSystemStartBeforeLobby(PACKAGE_ID);
    await waitForAppSettle(5);
    coldStartApp();
    await waitForAppSettle(4);
    const prompt2 = await inspectPromptViaCdp(10);
    if (!prompt2.visible) throw new Error('D9 pass2: expected re-prompt after version bump');
    state.d9AgreeEpoch = Date.now() / 1000;
    await clickPromptChoiceViaCdp('agree');
    const consentAfterAgree = await callPokerDiagnosticsQaViaCdp('getConsent', undefined, { navigateTo: null });
    await triggerSelfTest();
    await waitForAppSettle(4);
    await triggerAndVerifyAppCrash({ phaseLabel: 'D9 post-agree', logcatPath, logcatHandle, allowForceStopAfterAmCrash: true });
    coldStartApp();
    const d9Remaining = await waitForPendingReportsDrain(90);
    state.d9EndEpoch = Date.now() / 1000;
    const agreeOk = consentAfterAgree?.state === 'granted' && consentAfterAgree?.firebaseInitialized === true && d9Remaining.length === 0;
    checks.push({
      id: 'd9_agree_after_bump',
      phase: 'D9',
      name: 'D9 fresh run Accept all -> granted & post-consent upload drained',
      status: agreeOk ? 'PASS' : 'FAIL',
      details: `consent=${JSON.stringify(consentAfterAgree)}, remainingPending=${d9Remaining.length}`,
    });

    emitPcapMarker(state, 'd9-end');
    state.executionCompleted = true;
  } catch (err) {
    handleEmulatorRunFailure({
      err,
      state,
      currentPhase,
      logcatPath,
      logcatHandle,
      checks,
      errorCheckId: 'd9_error',
      errorPhase: 'D9',
      errorName: 'D9 execution',
    });
  } finally {
    monitorEmulatorLoss = false;
    if (isEmulatorPresentInAdbDevices().present) {
      setEmulatorNetwork(true);
    }
    if (logcatHandle) logcatHandle.stop();
    writeFileSync(path.join(outDir, 't014-d9-emulator.json'), JSON.stringify(state, null, 2));
  }
}

async function cmdVerifyConsoleT014D9() {
  const outDir = process.env.QA_OUT_DIR;
  const t014Sha = process.env.T014_SHA;
  if (!outDir || !t014Sha) throw new Error('QA_OUT_DIR and T014_SHA are required');
  mkdirSync(outDir, { recursive: true });
  const res = existsSync(path.join(outDir, 't014-d9-emulator.json'))
    ? JSON.parse(readFileSync(path.join(outDir, 't014-d9-emulator.json'), 'utf8'))
    : null;
  const writeOut = (payload) => writeFileSync(path.join(outDir, 't014-d9-console.json'), JSON.stringify(payload, null, 2));
  const emptyPayload = { totalEventCount: 0, allowlistedKeys: {}, issueSummaries: [] };

  if (!res || res.executionCompleted !== true || typeof res.d9AgreeEpoch !== 'number') {
    writeOut({
      consoleCompleted: false,
      checks: finalizePhaseChecks({
        existingChecks: [],
        executionCompleted: false,
        expectedIds: EXPECTED_T014_D9_CONSOLE_CHECK_IDS,
        incompleteReason: resolveEmulatorIncompleteReason(res, 'D9 emulator execution incomplete'),
      }),
      ...emptyPayload,
    });
    process.exitCode = 1;
    return;
  }

  const qaRunMarker = resolveQaRunMarker(res?.qaRunMarker || '');
  const offsetMs = Number(res.clockInfo?.offsetMs || 0);
  const startMs = Math.floor(res.d9StartEpoch * 1000) + offsetMs - 5000;
  const agreeMs = Math.floor(res.d9AgreeEpoch * 1000) + offsetMs - 2000;
  const endMs = Math.floor((res.d9EndEpoch || Date.now() / 1000) * 1000) + offsetMs + 2000;

  const evaluation = await pollCrashlyticsConsole({
    expectedIds: EXPECTED_T014_D9_CONSOLE_CHECK_IDS,
    startTimeIso: new Date(startMs).toISOString(),
    incompleteCheckId: 'console_d9_api_error',
    incompleteCheckPhase: 'Console D9',
    emptyPayload,
    writeOut,
    evaluate: (allEvents, issuesById) => evaluateT014ConsoleWindow({
      events: allEvents,
      issuesById,
      windowStartMs: startMs,
      windowEndMs: endMs,
      cutoffMs: agreeMs,
      expectedSha: t014Sha,
      expectedRunMarker: qaRunMarker,
    }),
    isReady: (ev) => ev.postCutoff.crashedByAdbFatalCount >= 1 && ev.postCutoff.selftestHandledCount >= 1,
    logLabel: (poll, issuesCount, ev) => `Console D9 poll #${poll}: issues=${issuesCount}, marker=${qaRunMarker || 'none'}, preConsent=${ev.preCutoff.eventCount}, postConsent=${ev.postCutoff.eventCount}, ignored(missing=${ev.ignoredEvents.missingMarkerCount},other=${ev.ignoredEvents.otherMarkerCount})`,
  });
  if (!evaluation) return;

  const ignoredNote = `qa_run=${qaRunMarker || 'none'}, ignoredMissing=${evaluation.ignoredEvents.missingMarkerCount}, ignoredOther=${evaluation.ignoredEvents.otherMarkerCount}`;
  const checks = [
    { id: 'console_d9_zero_pre_consent_events', phase: 'Console D9', name: 'D9 console has zero events from pre-upgrade/refusal windows', status: evaluation.preCutoff.eventCount === 0 ? 'PASS' : 'FAIL', details: `preConsentEvents=${evaluation.preCutoff.eventCount}` },
    { id: 'console_d9_post_consent_events', phase: 'Console D9', name: 'D9 console has post-consent events after Accept all only', status: (evaluation.postCutoff.crashedByAdbFatalCount === 1 && evaluation.postCutoff.selftestHandledCount >= 1) ? 'PASS' : 'FAIL', details: `postFatal=${evaluation.postCutoff.crashedByAdbFatalCount}, postSelftest=${evaluation.postCutoff.selftestHandledCount}` },
    { id: 'console_d9_keys_allowlist', phase: 'Console D9', name: 'D9 console customKeys allowlist, channel=stage & source_sha', status: (evaluation.totalEventCount > 0 && evaluation.keyValidation.ok) ? 'PASS' : 'FAIL', details: `events=${evaluation.totalEventCount}, disallowed=[${evaluation.keyValidation.disallowedKeys.join(',')}], ${ignoredNote}` },
    { id: 'console_d9_no_pii', phase: 'Console D9', name: 'D9 console events contain no PII', status: (evaluation.totalEventCount > 0 && evaluation.piiOk) ? 'PASS' : 'FAIL', details: `events=${evaluation.totalEventCount}, findings=${evaluation.piiFindings.length}` },
  ];

  writeOut({ consoleCompleted: true, checks, totalEventCount: evaluation.totalEventCount, qaRunMarker, ignoredMarkerEvents: evaluation.ignoredEvents, allowlistedKeys: evaluation.keyValidation.allowlistedKeys, issueSummaries: evaluation.issueSummaries });
  if (checks.some((c) => c.status !== 'PASS')) process.exitCode = 1;
}

function cmdVerifyT014D9() {
  const outDir = process.env.QA_OUT_DIR;
  const pcapPath = process.env.PCAP_PATH;
  const summaryFile = process.env.GITHUB_STEP_SUMMARY;
  if (!outDir) throw new Error('QA_OUT_DIR is required');
  mkdirSync(outDir, { recursive: true });

  const resEmu = existsSync(path.join(outDir, 't014-d9-emulator.json'))
    ? JSON.parse(readFileSync(path.join(outDir, 't014-d9-emulator.json'), 'utf8'))
    : { t014Pr: process.env.T014_PR || '0', t014Sha: process.env.T014_SHA || '', executionCompleted: false, checks: [], windows: {}, routeDevByWindow: {}, pcapMarkers: [] };
  const resConsole = existsSync(path.join(outDir, 't014-d9-console.json'))
    ? JSON.parse(readFileSync(path.join(outDir, 't014-d9-console.json'), 'utf8'))
    : { consoleCompleted: false, checks: [], totalEventCount: 0, allowlistedKeys: {}, issueSummaries: [] };

  const emuOk = resEmu.executionCompleted === true;
  let windowSummaries = {};
  if (pcapPath) inspectPcapStats('T014 D9', pcapPath);
  if (emuOk && pcapPath && existsSync(pcapPath)) {
    const { summaries } = analyzePcapWindows(pcapPath, resEmu.pcapMarkers, resEmu.windows);
    windowSummaries = summaries;
    resEmu.checks.push(
      ...evaluateWindowZeroDiagnosticsNetwork({
        hostSummary: summaries.d9_pre_choice,
        routeDev: resEmu.routeDevByWindow?.d9_pre_choice || 'none',
        phase: 'D9',
        netCheckId: 'd9_pre_choice_network_verified',
        netCheckName: 'D9 pre-choice internet control',
        noDiagCheckId: 'd9_pre_choice_no_diagnostics_network',
        noDiagCheckName: 'D9 zero diagnostics traffic before answering version-bump prompt',
      }).checks,
      ...evaluateWindowZeroDiagnosticsNetwork({
        hostSummary: summaries.d9_refuse,
        routeDev: resEmu.routeDevByWindow?.d9_refuse || 'none',
        phase: 'D9',
        netCheckId: 'd9_refuse_network_verified',
        netCheckName: 'D9 refusal internet control',
        noDiagCheckId: 'd9_refuse_no_diagnostics_network',
        noDiagCheckName: 'D9 zero diagnostics traffic after Reject all',
      }).checks,
    );
  }

  const d9IncompleteReason = resolveEmulatorIncompleteReason(resEmu, 'Emulator execution did not complete');
  const allChecks = [
    ...finalizePhaseChecks({ existingChecks: resEmu.checks, executionCompleted: emuOk, expectedIds: EXPECTED_T014_D9_CHECK_IDS, incompleteReason: d9IncompleteReason }),
    ...finalizePhaseChecks({ existingChecks: resConsole.checks, executionCompleted: resConsole.consoleCompleted === true, expectedIds: EXPECTED_T014_D9_CONSOLE_CHECK_IDS, incompleteReason: d9IncompleteReason === 'emulator_lost' ? 'emulator_lost' : undefined }),
  ];
  const overallStatus = evaluateOverallStatus(allChecks, EXPECTED_ALL_T014_D9_CHECK_IDS);
  const summary = {
    title: 'Android T014 Consent QA — D9 Consent Version Bump',
    generatedAt: new Date().toISOString(),
    t014Pr: resEmu.t014Pr,
    t014Sha: resEmu.t014Sha,
    d9Versions: resEmu.d9Versions || null,
    overallStatus,
    checks: allChecks,
    d9TriggerEvidence: resEmu.d9TriggerEvidence || null,
    windows: buildSafeWindowReportMap(windowSummaries, resEmu.routeDevByWindow),
    console: {
      totalEventCount: resConsole.totalEventCount ?? 0,
      qaRunMarker: resConsole.qaRunMarker || '',
      ignoredMarkerEvents: resConsole.ignoredMarkerEvents || null,
      allowlistedKeys: resConsole.allowlistedKeys || {},
      issueSummaries: resConsole.issueSummaries || [],
    },
    scenarioSelection: resolveOptionalScenarioSelection(),
  };
  const md = formatT014SummaryMarkdown(summary);
  writeFileSync(path.join(outDir, 'summary.json'), JSON.stringify(summary, null, 2));
  writeFileSync(path.join(outDir, 'summary.md'), md);
  if (summaryFile) appendFileSync(summaryFile, `${md}\n`, 'utf8');
  process.stdout.write(`${md}\n`);
  if (overallStatus !== 'PASS') process.exitCode = 1;
}

async function cmdResolveMergedPreviewBinding() {
  const repository = process.env.GITHUB_REPOSITORY || 'krzysztofcal/arcadePlatform';
  const token = process.env.GITHUB_TOKEN;
  const prNumber = Number(process.env.PR_NUMBER);
  const sourceSha = process.env.SOURCE_SHA;
  const outPath = process.env.MOBILE_PREVIEW_BINDING;
  const securityPath = path.resolve(process.env.SECURITY_CJS_PATH || 'mobile/poker/security.cjs');

  if (!token) throw new Error('GITHUB_TOKEN is required');
  if (!Number.isSafeInteger(prNumber) || prNumber < 1 || !/^[a-f0-9]{40}$/.test(sourceSha || '')) {
    throw new Error(`Invalid PR_NUMBER (${process.env.PR_NUMBER}) or SOURCE_SHA (${sourceSha})`);
  }
  if (!outPath) throw new Error('MOBILE_PREVIEW_BINDING is required');

  const require = createRequire(import.meta.url);
  const security = require(securityPath);
  const stage = { supabaseUrl: 'https://krydukthwdvccggbyjfw.supabase.co', wsUrl: 'wss://ws-preview.kcswh.pl/ws' };
  const origin = `https://deploy-preview-${prNumber}--playkcswh.netlify.app`;

  const read = async (url, isGithub = false, asText = false) => {
    const res = await fetch(url, {
      redirect: 'error',
      signal: AbortSignal.timeout(15_000),
      headers: isGithub
        ? { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json' }
        : { 'Cache-Control': 'no-cache' },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
    return asText ? res.text() : res.json();
  };

  const pr = await read(`https://api.github.com/repos/${repository}/pulls/${prNumber}`, true);
  if (pr?.head?.repo?.full_name !== repository || pr?.head?.sha !== sourceSha || (!pr.merged_at && pr.state !== 'open')) {
    throw new Error(`PR #${prNumber} does not match expected repository/head SHA ${sourceSha}`);
  }
  const status = await read(`https://api.github.com/repos/${repository}/commits/${sourceSha}/status`, true);
  const preview = (status.statuses || []).find((s) => s.context === 'netlify/playkcswh/deploy-preview');
  if (preview?.state !== 'success') {
    throw new Error(`No successful Netlify Deploy Preview status for PR #${prNumber} (${sourceSha})`);
  }
  const statusUrl = new URL(preview.target_url);
  if (statusUrl.origin !== origin || !['', '/'].includes(statusUrl.pathname) || statusUrl.search || statusUrl.hash) {
    throw new Error(`Invalid preview target_url: ${preview.target_url}`);
  }

  const buildInfoSrc = await read(`${origin}/js/build-info.js?sha=${sourceSha}`, false, true);
  const buildMatch = buildInfoSrc.match(/window\.BUILD_INFO\s*=\s*(\{[\s\S]*\})\s*;?\s*$/);
  if (!buildMatch) throw new Error('preview_build_info_invalid');
  const build = JSON.parse(buildMatch[1]);
  if (
    build.commitHash !== sourceSha
    || build.context !== 'deploy-preview'
    || Number(build.reviewId) !== prNumber
    || build.siteName !== 'playkcswh'
    || build.deployUrl !== origin
    || !/^[a-f0-9]{24}$/.test(build.deployId || '')
  ) {
    throw new Error('preview_build_info_mismatch');
  }

  const deploy = await read(`https://api.netlify.com/api/v1/deploys/${build.deployId}`);
  const binding = {
    prNumber,
    sourceSha,
    apiOrigin: origin,
    netlify: {
      deployId: deploy.id,
      sourceSha: deploy.commit_ref,
      reviewId: Number(deploy.review_id),
      context: deploy.context,
      state: deploy.state,
      siteId: deploy.site_id,
      siteName: deploy.name,
      origin: deploy.deploy_ssl_url,
    },
    verifiedAt: new Date().toISOString(),
    waitMs: 0,
  };
  security.forPreview(stage, binding, prNumber, sourceSha);

  const receipt = await read(`${origin}/netlify/functions/_generated/stage-context-receipt.json?sha=${sourceSha}`);
  if (
    receipt.sourceSha !== sourceSha
    || receipt.deployId !== deploy.id
    || receipt.context !== 'deploy-preview'
    || receipt.artifactIdentity !== 'netlify-functions'
    || receipt.origin !== origin
    || receipt.supabaseProjectRef !== 'krydukthwdvccggbyjfw'
    || receipt.redisVersion !== '3'
    || receipt.redisEnvironment !== 'stage'
    || receipt.namespace !== 'kcswh:stage:xp:v3'
    || receipt.wsUrl !== stage.wsUrl
  ) {
    throw new Error('preview_stage_receipt_mismatch');
  }

  const resolvedOutPath = path.resolve(outPath);
  mkdirSync(path.dirname(resolvedOutPath), { recursive: true });
  writeFileSync(resolvedOutPath, `${JSON.stringify(binding, null, 2)}\n`);
  if (!existsSync(resolvedOutPath) || statSync(resolvedOutPath).size === 0) {
    throw new Error(`Failed to write Preview binding to ${resolvedOutPath}`);
  }
  logInfo(`Verified PR #${prNumber} (${pr.merged_at ? 'merged' : pr.state}, ${sourceSha}) Deploy Preview binding -> ${resolvedOutPath}`);
}

async function syncEmulatorClockIfStale(phaseLabel) {
  const initial = probeDeviceClockInfo();
  if (Math.abs(initial.offsetMs) <= 10_000) return;
  logInfo(`[qa-preflight] ${phaseLabel}: guest clock offset=${initial.offsetMs}ms (snapshot resume); syncing to host UTC...`);
  const rooted = await ensureAdbRoot();
  if (!rooted) {
    logInfo(`[qa-preflight] ${phaseLabel}: unable to acquire adb root for clock sync; continuing with measured offsetMs=${initial.offsetMs}`);
    return;
  }
  const now = new Date();
  const pad2 = (n) => String(n).padStart(2, '0');
  const utcStamp = `${pad2(now.getUTCMonth() + 1)}${pad2(now.getUTCDate())}${pad2(now.getUTCHours())}${pad2(now.getUTCMinutes())}${now.getUTCFullYear()}.${pad2(now.getUTCSeconds())}`;
  adbAllowFail(['shell', 'date', '-u', utcStamp], { timeoutMs: 10_000 });
  adbAllowFail(['shell', 'am', 'broadcast', '-a', 'android.intent.action.TIME_SET'], { timeoutMs: 10_000 });
  adbAllowFail(['unroot'], { timeoutMs: 10_000 });
  adbAllowFail(['wait-for-device'], { timeoutMs: 20_000 });
  const updated = probeDeviceClockInfo();
  logInfo(`[qa-preflight] ${phaseLabel}: guest clock after sync offset=${updated.offsetMs}ms`);
}

function resolveOptionalScenarioSelection() {
  const raw = process.env.QA_SCENARIOS;
  if (raw === undefined || String(raw).trim() === '') return null;
  return parseQaScenarios(raw);
}

function cmdResolveScenarios() {
  const parsed = parseQaScenarios(process.env.QA_SCENARIOS ?? 'all');
  const outputPath = process.env.GITHUB_OUTPUT;
  const lines = [
    `run_core=${parsed.selected.core}`,
    `run_withdrawal=${parsed.selected.withdrawal}`,
    `run_d7=${parsed.selected.d7}`,
    `run_d8=${parsed.selected.d8}`,
    `run_d9=${parsed.selected.d9}`,
    `run_ab=${parsed.selected.ab}`,
    `run_c=${parsed.selected.c}`,
    `selected_scenarios=${parsed.normalized.join(',')}`,
  ];
  if (outputPath) {
    appendFileSync(outputPath, `${lines.join('\n')}\n`, 'utf8');
  }
  logInfo(`Resolved scenarios (${parsed.raw}): selected=[${parsed.normalized.join(',')}] unselected=[${parsed.unselected.join(',')}]`);
}

function cmdSummarizeRun() {
  const scenariosInput = process.env.QA_SCENARIOS ?? 'all';
  const t014Pr = process.env.T014_PR || '0';
  const gatePr = process.env.GATE_PR || '0';
  const jobResults = process.env.QA_NEEDS_JSON ? JSON.parse(process.env.QA_NEEDS_JSON) : {};
  const overview = evaluateQaRunSummary({ scenariosInput, t014Pr, gatePr, jobResults });
  const md = formatQaScenarioOverviewMarkdown(overview);
  const outDir = process.env.QA_OUT_DIR;
  if (outDir) {
    mkdirSync(outDir, { recursive: true });
    writeFileSync(path.join(outDir, 'summary.json'), JSON.stringify(overview, null, 2));
    writeFileSync(path.join(outDir, 'summary.md'), md);
  }
  const summaryFile = process.env.GITHUB_STEP_SUMMARY;
  if (summaryFile) appendFileSync(summaryFile, `${md}\n`, 'utf8');
  process.stdout.write(`${md}\n`);
}

// One-off Stage probe. Only emit booleans, never raw SDK logs or WebView data.
async function probeStageAnalytics() {
  const check = (ok, label) => {
    logInfo(label + ': ' + Boolean(ok));
    if (!ok) throw new Error(label);
  };
  check(adb(['shell', 'getprop', 'ro.kernel.qemu']).trim() === '1', 'emulator');
  adb(['install', 'apk/arcade-poker-stage-8379f741339711c1170bb2b93059680a2eb2d56c.apk']);
  adb(['shell', 'setprop', 'debug.firebase.analytics.app', PACKAGE_ID]);
  for (const tag of ['FA', 'FA-SVC']) adb(['shell', 'setprop', 'log.tag.' + tag, 'VERBOSE']);
  const logs = () => adb(['logcat', '-d', '-v', 'brief', 'FA:V', 'FA-SVC:V', '*:S']);
  // Collect only fixed markers, including startup errors that can rotate out of logcat.
  const markers = ['App measurement initialized', 'App measurement disabled',
    'Faster debug mode event logging enabled', 'App measurement enabled',
    'Debug-level message logging enabled', 'Missing google_app_id', 'Invalid google_app_id',
    'Event not sent', 'Failed to send', 'Failed to bind', 'Upload scheduled',
    'Uploading is not possible', 'Logging event', 'Setting app measurement enabled',
    'Setting storage consent', 'Service not registered', 'not registered/enabled',
    'Using local app measurement service', 'Service disconnected', 'Failed to load',
    'Network upload failed', 'Failed to connect', 'Database error', 'FirebaseApp is not initialized',
    'poker_guest_start', 'poker_join', 'poker_error', 'poker_bust', 'poker_leave', 'poker_all_in'];
  function inspect(phase) {
    const trace = logs();
    logInfo(phase + ': ' + JSON.stringify({
      fa: trace.length > 0,
      markers: markers.filter(key => trace.includes(key)),
      warnings: trace.split('\n').filter(line => /[WE]\/FA/.test(line)).length,
    }));
    for (const db of ['google_app_measurement', 'google_app_measurement_local']) {
      const file = 'databases/' + db + '.db';
      const found = adbAllowFail(['shell', 'run-as', PACKAGE_ID, 'test', '-f', file]).ok;
      if (!found) continue;
      const data = adb(['exec-out', 'run-as', PACKAGE_ID, 'cat', file], {encoding:'latin1'});
      logInfo(phase + ' ' + db + ' event names: ' + JSON.stringify(markers.filter(k => k.startsWith('poker_') && data.includes(k))));
    }
  }
  adb(['logcat', '-c']);
  coldStartApp();
  await sleep(4000);
  const socket = await waitForWebViewDevToolsSocket();
  check(socket, 'Stage WebView');
  await withWebViewCdpSession(socket, async ({getSession, ensureOnPath}) => {
    const evaluate = expr => getSession().evaluate(expr);
    const wait = async expr => {
      for (let i = 0; i < 20; i++) {
        if (await evaluate(expr)) return true;
        await sleep(500);
      }
      return false;
    };
    const native = 'window.Capacitor.Plugins.PokerAnalytics';
    await ensureOnPath('/account.html');
    const toggle = 'document.getElementById("consentAnalytics")';
    check(await wait('!!' + toggle), 'analytics control available');
    check(await evaluate('window.PokerEvents("poker_fold") === false'), 'blocked by default');
    check(!logs().includes('App measurement initialized'), 'SDK not initialized before consent');
    await evaluate(toggle + '.click()');
    check(await wait('window.PokerAnalyticsAllowed === true'), 'account opt-in');
    await sleep(2500);
    inspect('after grant');
    await ensureOnPath('/poker/');
    check(await wait('window.PokerAnalyticsAllowed === true'), 'lobby consent restored');
    check(await evaluate('window.PokerEvents("poker_guest_start")'), 'guest start submitted');
    await sleep(1500);
    inspect('after guest');
    await ensureOnPath('/poker/table-v2.html');
    check(await wait('window.PokerAnalyticsAllowed === true'), 'table consent restored');
    check(await evaluate('window.PokerEvents("poker_join")'), 'join submitted');
    await sleep(1500);
    await ensureOnPath('/account.html');
    check(await wait(toggle + '?.checked === true'), 'account consent restored');
    inspect('after join');
    check(await evaluate(native + '.logEvent({name:"poker_bust"}).then(() => true)'), 'native call resolved');
    await sleep(2000);
    inspect('after direct call');
    adb(['shell', 'input', 'keyevent', 'KEYCODE_HOME']);
    await sleep(3500);
    coldStartApp();
    let accepted = false;
    for (let i = 0; i < 20; i++) {
      const trace = logs();
      const last = Math.max(trace.indexOf('poker_guest_start'), trace.indexOf('poker_join'));
      accepted = last >= 0 && /successful upload.*20[04]/i.test(trace.slice(last));
      if (accepted && trace.includes('poker_join')) break;
      await sleep(1000);
    }
    // Hash only the fixed message labels, omitting all values after the separator.
    // Resolve against public SDK literals locally. Never print device log lines.
    const {createHash} = await import('node:crypto');
    function labels(phase) {
      const tags = logs().split('\n').map(line => line.replace(/^.*?\): /, '').split(':')[0])
        .filter(label => /^[A-Za-z][A-Za-z .(),_-]{5,100}$/.test(label))
        .map(label => createHash('sha256').update(label).digest('hex').slice(0, 12));
      logInfo(phase + ' SDK labels ' + [...new Set(tags)].slice(0,100).join(' '));
    }
    labels('warm');
    inspect('warm');
  });
  adb(['shell','am','force-stop',PACKAGE_ID]);
  coldStartApp();
  await sleep(4500);
  await withWebViewCdpSession(await waitForWebViewDevToolsSocket(), async ({getSession, ensureOnPath}) => {
    const evaluate = expr => getSession().evaluate(expr);
    const native = 'window.Capacitor.Plugins.PokerAnalytics';
    check(await evaluate('window.PokerAnalyticsAllowed === true'), 'cold consent restored');
    check(await evaluate('window.PokerEvents("poker_leave")'), 'cold event');
    await sleep(4000);
    inspect('cold');
    await ensureOnPath('/account.html');
    const toggle = 'document.getElementById("consentAnalytics")';
    const trace = logs();
    const accepted = /successful upload.*20[04]/i.test(trace.slice(trace.indexOf('poker_join')));
    logInfo('SDK upload success: ' + accepted);
    await evaluate(toggle + '.click()');
    await sleep(1500);
    check(await evaluate('!window.PokerAnalyticsAllowed && ' + native + '.getConsent().then(s => s.state === "denied")'), 'native withdrawal');
    check(await evaluate('window.PokerEvents("poker_call") === false'), 'blocked after withdrawal');
    await evaluate(native + '.logEvent({name:"poker_check"})');
    await sleep(2000);
    check(!/poker_(fold|call|check)\b/.test(logs()), 'no denied actions logged');
    check(trace.includes('poker_guest_start'), 'SDK received guest start');
    check(trace.includes('poker_join'), 'SDK received join');
    check(trace.includes('poker_leave'), 'cold event received');
    check(accepted, 'SDK successful upload after event');
  });
}

async function main() {
  const mode = process.argv[2];
  const handlers = {
    'ga4-stage': probeStageAnalytics,
    'resolve-scenarios': cmdResolveScenarios,
    'summarize-run': cmdSummarizeRun,
    'test-a': cmdTestA,
    'verify-a': cmdVerifyA,
    'test-b': cmdTestB,
    'verify-console': cmdVerifyConsole,
    'verify-b': cmdVerifyBAndReport,
    'test-c': cmdTestC,
    'verify-console-c': cmdVerifyConsoleC,
    'verify-c': cmdVerifyCAndReport,
    'bump-consent-version': cmdBumpConsentVersion,
    'verify-apk-pair-signature': cmdVerifyApkPairSignature,
    'verify-d8-static': cmdVerifyD8Static,
    'resolve-merged-preview-binding': cmdResolveMergedPreviewBinding,
    'test-t014-core': cmdTestT014Core,
    'verify-console-t014-core': cmdVerifyConsoleT014Core,
    'verify-t014-core': cmdVerifyT014Core,
    'test-t014-withdrawal-a': cmdTestT014WithdrawalA,
    'verify-console-t014-withdrawal-a': cmdVerifyConsoleT014WithdrawalA,
    'verify-t014-withdrawal-a': cmdVerifyT014WithdrawalA,
    'test-t014-withdrawal-b': cmdTestT014WithdrawalB,
    'verify-console-t014-withdrawal-b': cmdVerifyConsoleT014WithdrawalB,
    'verify-t014-withdrawal-b': cmdVerifyT014WithdrawalB,
    'test-t014-d7': cmdTestT014D7,
    'verify-t014-d7': cmdVerifyT014D7,
    'test-t014-d8': cmdTestT014D8,
    'verify-t014-d8': cmdVerifyT014D8,
    'test-t014-d9': cmdTestT014D9,
    'verify-console-t014-d9': cmdVerifyConsoleT014D9,
    'verify-t014-d9': cmdVerifyT014D9,
  };
  const handler = handlers[mode];
  if (!handler) {
    throw new Error(`Unknown mode: ${mode}`);
  }
  await handler();
}

main().catch((err) => {
  process.stderr.write(`android-diagnostics-qa failed: ${err.message}\n`);
  process.exit(1);
});
