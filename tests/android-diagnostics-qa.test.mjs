import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createVerify, generateKeyPairSync } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  ALLOWED_CUSTOM_KEYS,
  DATATRANSPORT_COMPONENT_NAMES,
  EXPECTED_ALL_CHECK_IDS,
  EXPECTED_ALL_T014_CORE_CHECK_IDS,
  EXPECTED_ALL_T014_D9_CHECK_IDS,
  EXPECTED_ALL_T014_WITHDRAWAL_CHECK_IDS,
  EXPECTED_ALL_TEST_C_CHECK_IDS,
  EXPECTED_CONSOLE_C_CHECK_IDS,
  EXPECTED_T014_D7_CHECK_IDS,
  EXPECTED_T014_D7_GATED_CHECK_IDS,
  EXPECTED_T014_D8_CHECK_IDS,
  EXPECTED_TEST_A_CHECK_IDS,
  EXPECTED_TEST_B_CHECK_IDS,
  EXPECTED_TEST_C_CHECK_IDS,
  HISTORICAL_QA_SCENARIOS,
  QA_SCENARIO_JOBS,
  STAGE_ALLOWED_CUSTOM_KEYS,
  T014_QA_SCENARIOS,
  VALID_QA_SCENARIOS,
  areComponentsDisabledInRuntime,
  assertNoCrashlyticsReports,
  assertPendingOfflineReports,
  buildRunAsShellCommand,
  bumpConsentVersionInSource,
  checkPackagedBundleForStageQaHook,
  computePcapClockOffset,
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
  formatQaScenarioOverviewMarkdown,
  formatStepSummaryMarkdown,
  formatT014SummaryMarkdown,
  formatTestCStepSummaryMarkdown,
  getNonDiagnosticsInternetHosts,
  hasAppLogcatLines,
  inspectMergedManifestForFirebaseInit,
  inspectT014MergedManifest,
  isDiagnosticsHost,
  isEmulatorBootedState,
  isInternetHost,
  isOfflineRouteAndDnsDown,
  isPidRunningInPidof,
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
  quotePosixShellArg,
  redactFileListing,
  redactInstallationTokens,
  scanObjectForPii,
  selectLatestArtifactRun,
  selectMainProcessPid,
  selectNewestMainPreviewCommit,
  signServiceAccountJwt,
  summarizeAppDataCategories,
  validateCustomKeys,
  verifyCrashWindowLogcat,
  verifyLiveNetlifyPreview,
} from '../scripts/qa/android-diagnostics-helpers.mjs';

const TEST_SHA = '92302ed8'.padEnd(40, '0');

test('extractHostsFromCaptureText parses tshark fields, tcpdump lines, and epoch windows', () => {
  const tsharkOutput = [
    '1733049000.100\tfonts.googleapis.com.\t\t',
    '1733049005.250\tfirebaseinstallations.googleapis.com.,crashlyticsreports-pa.googleapis.com.\t\t',
    '1733049006.500\t\tfirebase-settings.crashlytics.com\t',
    '1733049020.000\tapp-measurement.com\t\tfirebaselogging-pa.googleapis.com',
  ].join('\n');

  const full = extractHostsFromCaptureText(tsharkOutput);
  assert.deepEqual(full.hostCounts, {
    'app-measurement.com': 1,
    'crashlyticsreports-pa.googleapis.com': 1,
    'firebase-settings.crashlytics.com': 1,
    'firebaseinstallations.googleapis.com': 1,
    'firebaselogging-pa.googleapis.com': 1,
    'fonts.googleapis.com': 1,
  });
  assert.deepEqual(Object.keys(full.diagnosticsHosts).sort(), [
    'app-measurement.com',
    'crashlyticsreports-pa.googleapis.com',
    'firebase-settings.crashlytics.com',
    'firebaseinstallations.googleapis.com',
    'firebaselogging-pa.googleapis.com',
  ]);
  assert.equal(isDiagnosticsHost('fonts.googleapis.com'), false);

  const windowed = extractHostsFromCaptureText(tsharkOutput, {
    minEpoch: 1733049005,
    maxEpoch: 1733049010,
  });
  assert.deepEqual(windowed.hostCounts, {
    'crashlyticsreports-pa.googleapis.com': 1,
    'firebase-settings.crashlytics.com': 1,
    'firebaseinstallations.googleapis.com': 1,
  });

  const tcpdumpOutput = [
    '1733049001.111111 IP 10.0.2.15.51234 > 10.0.2.3.53: 1001+ A? play.kcswh.pl. (32)',
    '1733049012.222222 IP 10.0.2.15.51235 > 10.0.2.3.53: 1002+ AAAA? firebaseinstallations.googleapis.com. (54)',
    '1733049013.333333 TLS Client Hello Server Name: crashlyticsreports-pa.googleapis.com',
  ].join('\n');

  const tcpdumpParsed = extractHostsFromCaptureText(tcpdumpOutput, { minEpoch: 1733049010 });
  assert.deepEqual(tcpdumpParsed.diagnosticsHosts, {
    'crashlyticsreports-pa.googleapis.com': 1,
    'firebaseinstallations.googleapis.com': 1,
  });
  assert.equal(tcpdumpParsed.hostCounts['play.kcswh.pl'], undefined);
});

test('validateCustomKeys enforces allowlist, channel=stage, and exact source_sha', () => {
  assert.deepEqual(ALLOWED_CUSTOM_KEYS, ['channel', 'source_sha', 'code', 'stage', 'js_file', 'js_line']);

  const ok = validateCustomKeys({
    channel: ['stage'],
    source_sha: [TEST_SHA],
    code: ['selftest', 'js_uncaught'],
    stage: ['handled', 'window'],
    js_file: ['diagnostics-selftest.js'],
    js_line: ['10'],
  }, TEST_SHA);
  assert.equal(ok.ok, true);
  assert.deepEqual(ok.disallowedKeys, []);

  const disallowed = validateCustomKeys({
    channel: ['stage'],
    source_sha: [TEST_SHA],
    user_email: ['secret@example.com'],
  }, TEST_SHA);
  assert.equal(disallowed.ok, false);
  assert.deepEqual(disallowed.disallowedKeys, ['user_email']);

  const wrongChannel = validateCustomKeys({
    channel: ['production'],
    source_sha: [TEST_SHA],
  }, TEST_SHA);
  assert.equal(wrongChannel.ok, false);
  assert.equal(wrongChannel.channelOk, false);

  const wrongSha = validateCustomKeys({
    channel: ['stage'],
    source_sha: ['deadbeef'.padEnd(40, '0')],
  }, TEST_SHA);
  assert.equal(wrongSha.ok, false);
  assert.equal(wrongSha.shaOk, false);
});

test('assertPendingOfflineReports checks allowlist, PII patterns, and expected event codes', () => {
  const validFiles = {
    'files/.crashlytics.v3/s1/open-sessions/sess1/keys': JSON.stringify({
      channel: 'stage',
      source_sha: TEST_SHA,
    }),
    'files/.crashlytics.v3/s1/com.crashlytics.settings.json': JSON.stringify({
      url: 'https://firebase-settings.crashlytics.com/spi/v2/platforms/android/settings',
    }),
    'files/.crashlytics.v3/s1/priority-reports/sess1': JSON.stringify({
      session: {
        events: [
          { type: 'crash', app: { customAttributes: [{ key: 'channel', value: 'stage' }, { key: 'source_sha', value: TEST_SHA }] } },
        ],
      },
    }),
    'files/.crashlytics.v3/s1/reports/sess1': JSON.stringify({
      session: {
        events: [
          {
            type: 'error',
            app: {
              customAttributes: [
                { key: 'channel', value: 'stage' },
                { key: 'source_sha', value: TEST_SHA },
                { key: 'code', value: 'selftest' },
                { key: 'stage', value: 'handled' },
              ],
            },
          },
          {
            type: 'error',
            app: {
              customAttributes: [
                { key: 'code', value: 'js_uncaught' },
                { key: 'stage', value: 'window' },
                { key: 'js_file', value: 'diagnostics-selftest.js' },
                { key: 'js_line', value: '10' },
              ],
            },
          },
          {
            type: 'error',
            app: {
              execution: {
                exception: {
                  type: 'PokerDiagnostic',
                  reason: 'js_unhandled_rejection:window',
                  frames: [{ symbol: 'PokerDiagnostic.js_unhandled_rejection', file: 'window', line: 1 }],
                },
              },
              customAttributes: [
                { key: 'code', value: 'js_unhandled_rejection' },
                { key: 'stage', value: 'window' },
              ],
            },
          },
        ],
      },
    }),
  };

  const pass = assertPendingOfflineReports({ filesMap: validFiles, expectedSha: TEST_SHA });
  assert.equal(pass.pendingFilesOk, true);
  assert.equal(pass.piiOk, true);
  assert.equal(pass.keyValidation.ok, true);
  assert.equal(pass.codesOk, true);
  assert.equal(pass.hasFatal, true);
  assert.deepEqual(pass.detectedNonFatals, [
    'js_uncaught:window',
    'js_unhandled_rejection:window',
    'selftest:handled',
  ]);

  const leakyFiles = {
    ...validFiles,
    'files/.crashlytics.v3/s1/open-sessions/sess1/event0001': JSON.stringify({
      reason: 'Diagnostics self-test',
      note: 'user@example.com https://localhost/account.html eyJhbGciOiJIUzI1NiJ9.payload',
    }),
  };
  const failPii = assertPendingOfflineReports({ filesMap: leakyFiles, expectedSha: TEST_SHA });
  assert.equal(failPii.piiOk, false);
  assert.deepEqual(failPii.piiFindings.map((f) => f.kind).sort(), [
    'email_pattern',
    'jwt_pattern',
    'selftest_message_text',
    'url_pattern',
  ]);
});

test('parseAppFilesListing and assertNoCrashlyticsReports detect Crashlytics report files', () => {
  const cleanLs = [
    'files:',
    'WebView',
    'datastore',
    '',
    'files/datastore:',
    'settings.preferences_pb',
  ].join('\n');
  const cleanPaths = parseAppFilesListing(cleanLs);
  assert.equal(assertNoCrashlyticsReports(cleanPaths).ok, true);

  const dirtyLs = [
    'files/.crashlytics.v3/abc/reports:',
    'sess-123',
    '',
    'files/.crashlytics.v3/abc/open-sessions/sess-456:',
    'event0000',
  ].join('\n');
  const dirtyPaths = parseAppFilesListing(dirtyLs);
  const dirtyCheck = assertNoCrashlyticsReports(dirtyPaths);
  assert.equal(dirtyCheck.ok, false);
  assert.equal(dirtyCheck.foundReportPaths.length, 2);
});

test('parseUiAutomatorNodes and selectLatestArtifactRun handle UI XML and GitHub API responses', () => {
  const xml = '<hierarchy><node text="Profile" content-desc="" bounds="[864,1800][1080,1920]" /><node text="Diagnostics self-test" content-desc="" bounds="[20,1700][420,1780]" /></hierarchy>';
  const nodes = parseUiAutomatorNodes(xml);
  const btn = findUiNodeByLabel(nodes, 'Diagnostics self-test');
  assert.ok(btn);
  assert.equal(btn.centerX, 220);
  assert.equal(btn.centerY, 1740);

  const artifactsByRunId = new Map([
    [101, [{ id: 1, name: `arcade-poker-stage-pr-1373-${TEST_SHA}`, expired: true }]],
    [102, [{ id: 2, name: `arcade-poker-stage-pr-1373-${TEST_SHA}`, expired: false }]],
    [103, [{ id: 3, name: 'other-artifact', expired: false }]],
  ]);
  const selected = selectLatestArtifactRun({
    runs: [
      { id: 101, run_number: 1, status: 'completed', conclusion: 'success', head_sha: TEST_SHA },
      { id: 102, run_number: 2, status: 'completed', conclusion: 'success', head_sha: TEST_SHA },
      { id: 103, run_number: 3, status: 'completed', conclusion: 'success', head_sha: TEST_SHA },
    ],
    artifactsByRunId,
    prNumber: '1373',
    headSha: TEST_SHA,
  });
  assert.equal(selected.runId, '102');
  assert.equal(selected.artifactName, `arcade-poker-stage-pr-1373-${TEST_SHA}`);
});

test('android-diagnostics-qa workflow obeys permissions, timeout, and safe artifact rules', () => {
  const yml = readFileSync('.github/workflows/android-diagnostics-qa.yml', 'utf8');
  assert.match(yml, /^permissions:\n  contents: read\n  actions: read\n/m);
  assert.match(yml, /timeout-minutes:\s*40\b/);
  assert.match(yml, /retention-days:\s*7\b/);
  assert.doesNotMatch(yml, /path:.*\.pcap/);
  assert.doesNotMatch(yml, /path:.*logcat/);
  assert.match(yml, /actions\/download-artifact@v4/);
  assert.match(yml, /reactivecircus\/android-emulator-runner@v2/);
  assert.match(yml, /ram-size:\s*4096M\b/);
  assert.match(yml, /disk-size:\s*6000M\b/);
  assert.match(yml, /cores:\s*\$\{\{\s*steps\.preflight\.outputs\.emulator_cores\s*\}\}/);
  assert.match(yml, /-gpu swangle_indirect\b/);
  assert.match(yml, /-no-metrics\b/);
  assert.doesNotMatch(yml, /swiftshader_indirect/);
  assert.equal((yml.match(/uses:\s*reactivecircus\/android-emulator-runner@v2/g) || []).length, 17);
  assert.equal((yml.match(/^\s*target:\s*default\s*$/gm) || []).length, 17);
  assert.doesNotMatch(yml, /target:\s*google_apis\b/);
  assert.equal((yml.match(/-feature -Wifi\b/g) || []).length, 17);
  assert.match(yml, /^\s*gatePr:\s*\n[\s\S]*?default:\s*'0'/m);
  assert.match(yml, /^\s*t014Pr:\s*\n[\s\S]*?default:\s*'0'/m);
  assert.match(yml, /consent-gating-qa:/);
  assert.match(yml, /t014-consent-core-qa:/);
  assert.match(yml, /t014-withdrawal-a-qa:\n    needs: \[resolve-scenarios\]/);
  assert.match(yml, /t014-withdrawal-b-qa:\n    needs: \[resolve-scenarios\]/);
  assert.match(yml, /t014-d7-upgrade-qa:/);
  assert.match(yml, /t014-d8-production-qa:/);
  assert.match(yml, /t014-d9-build:/);
  assert.match(yml, /t014-d9-qa:/);
  assert.match(yml, /avd-name:\s*qa_consent_gate\b/);
  assert.match(yml, /-tcpdump \$\{\{ runner\.temp \}\}\/test-c\.pcap/);
  assert.match(yml, /path: \$\{\{ runner\.temp \}\}\/qa-out-c\/summary\.\*/);
});

test('finalizePhaseChecks fails closed with NOT_RUN when emulator execution is incomplete', () => {
  const abortedA = finalizePhaseChecks({
    existingChecks: [
      { id: 'a_install_launch', phase: 'Test A', name: 'Install & cold start (collection OFF)', status: 'PASS', details: 'ok' },
      { id: 'a_no_diagnostics_network', phase: 'Test A', name: 'No Crashlytics/Installations DNS or TLS SNI', status: 'PASS', details: 'must not stay PASS' },
      { id: 'a_emulator_error', phase: 'Test A', name: 'Test A emulator execution', status: 'FAIL', details: 'device not found' },
    ],
    executionCompleted: false,
    expectedIds: EXPECTED_TEST_A_CHECK_IDS,
    incompleteReason: 'Test A aborted early',
  });

  const byIdA = Object.fromEntries(abortedA.map((c) => [c.id, c]));
  assert.equal(byIdA.a_install_launch.status, 'PASS');
  assert.equal(byIdA.a_selftest_trigger.status, 'NOT_RUN');
  assert.equal(byIdA.a_crash_relaunch.status, 'NOT_RUN');
  assert.equal(byIdA.a_no_report_files.status, 'NOT_RUN');
  assert.equal(byIdA.a_no_diagnostics_network.status, 'NOT_RUN');
  assert.equal(byIdA.a_emulator_error.status, 'FAIL');
  assert.equal(evaluateOverallStatus(abortedA, EXPECTED_TEST_A_CHECK_IDS), 'FAIL');

  const abortedB = finalizePhaseChecks({
    existingChecks: [
      { id: 'b_install_cold_start', phase: 'Test B', name: 'Install & cold start (collection ON)', status: 'PASS', details: 'ok' },
      { id: 'b_offline_pending_reports', phase: 'Test B', name: 'Pending Crashlytics reports stored while offline', status: 'PASS', details: 'ok' },
      { id: 'b_offline_custom_keys_allowlist', phase: 'Test B', name: 'Custom keys allowlist, channel=stage, exact source_sha', status: 'PASS', details: 'ok' },
      { id: 'b_emulator_error', phase: 'Test B', name: 'Test B emulator execution', status: 'FAIL', details: 'died' },
    ],
    executionCompleted: false,
    expectedIds: EXPECTED_TEST_B_CHECK_IDS,
    incompleteReason: 'Test B aborted early',
  });
  for (const depId of [
    'b_offline_pending_reports',
    'b_offline_custom_keys_allowlist',
    'b_offline_no_pii',
    'b_offline_expected_codes',
    'b_offline_no_network',
    'b_online_reports_drained',
    'b_online_upload_network',
  ]) {
    const found = abortedB.find((c) => c.id === depId);
    assert.ok(found, `missing ${depId}`);
    assert.equal(found.status, 'NOT_RUN', `${depId} must be NOT_RUN when incomplete`);
  }
  assert.equal(evaluateOverallStatus(abortedB, EXPECTED_TEST_B_CHECK_IDS), 'FAIL');
});

test('evaluateOverallStatus requires every expected check id to be present and PASS', () => {
  const allPass = EXPECTED_ALL_CHECK_IDS.map((id) => ({ id, phase: 'QA', name: id, status: 'PASS', details: 'ok' }));
  assert.equal(evaluateOverallStatus(allPass, EXPECTED_ALL_CHECK_IDS), 'PASS');

  const missingOne = allPass.filter((c) => c.id !== 'b_online_upload_network');
  assert.equal(evaluateOverallStatus(missingOne, EXPECTED_ALL_CHECK_IDS), 'FAIL');

  const oneNotRun = allPass.map((c) => (c.id === 'a_no_diagnostics_network' ? { ...c, status: 'NOT_RUN' } : c));
  assert.equal(evaluateOverallStatus(oneNotRun, EXPECTED_ALL_CHECK_IDS), 'FAIL');

  const extraFail = [...allPass, { id: 'a_emulator_error', phase: 'Test A', name: 'err', status: 'FAIL', details: 'boom' }];
  assert.equal(evaluateOverallStatus(extraFail, EXPECTED_ALL_CHECK_IDS), 'FAIL');
});

test('filterDiagnosticLogcatLines keeps matching lines and caps tail length', () => {
  const raw = [
    '12-01 10:41:17.000 I/ActivityManager: Start proc',
    '12-01 10:41:18.000 E/AndroidRuntime: FATAL EXCEPTION: main',
    '12-01 10:41:19.000 D/SomeNoise: ignored line',
    '12-01 10:41:20.000 W/lmkd: lowmemorykiller killing process',
    '12-01 10:41:21.000 E/Watchdog: Blocked in monitor',
    '12-01 10:41:22.000 E/CrashHandler: native crash',
  ].join('\n');

  assert.deepEqual(filterDiagnosticLogcatLines(raw, 80), [
    '12-01 10:41:18.000 E/AndroidRuntime: FATAL EXCEPTION: main',
    '12-01 10:41:20.000 W/lmkd: lowmemorykiller killing process',
    '12-01 10:41:21.000 E/Watchdog: Blocked in monitor',
    '12-01 10:41:22.000 E/CrashHandler: native crash',
  ]);
  assert.deepEqual(filterDiagnosticLogcatLines(raw, 2), [
    '12-01 10:41:21.000 E/Watchdog: Blocked in monitor',
    '12-01 10:41:22.000 E/CrashHandler: native crash',
  ]);
});

test('assertPendingOfflineReports detects Crashlytics 21.1.0 fatal markers and crash JSON', () => {
  const nonFatalsOnly = {
    'files/.crashlytics.v3/s1/open-sessions/sess1/keys': JSON.stringify({ channel: 'stage', source_sha: TEST_SHA }),
    'files/.crashlytics.v3/s1/reports/sess1': JSON.stringify({
      session: {
        events: [
          { type: 'error', app: { customAttributes: [{ key: 'code', value: 'selftest' }, { key: 'stage', value: 'handled' }] } },
          { type: 'error', app: { customAttributes: [{ key: 'code', value: 'js_uncaught' }, { key: 'stage', value: 'window' }] } },
          { type: 'error', app: { customAttributes: [{ key: 'code', value: 'js_unhandled_rejection' }, { key: 'stage', value: 'window' }] } },
        ],
      },
    }),
  };
  const noFatal = assertPendingOfflineReports({ filesMap: nonFatalsOnly, expectedSha: TEST_SHA });
  assert.equal(noFatal.hasFatal, false);
  assert.equal(noFatal.codesOk, false);

  // Pre-finalization high-priority fatal event file (`event..._`) with minimal `{"type":"crash"}`
  const preFinalizationEvent = assertPendingOfflineReports({
    filesMap: {
      ...nonFatalsOnly,
      'files/.crashlytics.v3/s1/open-sessions/sess1/event0000000003_': JSON.stringify({ type: 'crash' }),
    },
    expectedSha: TEST_SHA,
  });
  assert.equal(preFinalizationEvent.hasFatal, true);
  assert.equal(preFinalizationEvent.codesOk, true);

  // Explicit `open-sessions/<id>/crash` marker file
  const openSessionCrashMarker = assertPendingOfflineReports({
    filesMap: {
      ...nonFatalsOnly,
      'files/.crashlytics.v3/s1/open-sessions/sess1/crash': '',
    },
    expectedSha: TEST_SHA,
  });
  assert.equal(openSessionCrashMarker.hasFatal, true);
  assert.equal(openSessionCrashMarker.codesOk, true);

  // Synthesized report JSON containing `{ type: 'crash' }` inside `reports/<id>`
  const reportTypeCrash = assertPendingOfflineReports({
    filesMap: {
      ...nonFatalsOnly,
      'files/.crashlytics.v3/s1/reports/sess2': JSON.stringify({ session: { events: [{ type: 'crash' }] } }),
    },
    expectedSha: TEST_SHA,
  });
  assert.equal(reportTypeCrash.hasFatal, true);
  assert.equal(reportTypeCrash.codesOk, true);
});

test('parseForegroundPackageResumed and filterCrashWindowLogcatLines parse crash evidence', () => {
  const dumpsys = [
    '  topResumedActivity=ActivityRecord{abc u0 com.android.launcher3/.Launcher t1}',
    '  mResumedActivity: ActivityRecord{def u0 pl.kcswh.arcadepoker.stage/.MainActivity t2}',
  ].join('\n');
  const fg = parseForegroundPackageResumed(dumpsys, 'pl.kcswh.arcadepoker.stage');
  assert.equal(fg.inForeground, true);
  assert.equal(fg.matchedLines.length, 1);

  const notFg = parseForegroundPackageResumed(
    '  topResumedActivity=ActivityRecord{abc u0 com.android.launcher3/.Launcher t1}',
    'pl.kcswh.arcadepoker.stage',
  );
  assert.equal(notFg.inForeground, false);

  const logcat = [
    '12-01 11:00:00.000 I/am_crash: [1234,0,pl.kcswh.arcadepoker.stage,999,CrashedByAdbException,shell-induced crash]',
    '12-01 11:00:00.010 D/Unrelated: noise',
    '12-01 11:00:00.020 E/AndroidRuntime: android.app.RemoteServiceException$CrashedByAdbException: shell-induced crash',
    '12-01 11:00:00.030 D/FirebaseCrashlytics: Writing fatal event',
    '12-01 11:00:00.040 I/ActivityManager: Process pl.kcswh.arcadepoker.stage (pid 1234) has died',
  ].join('\n');
  assert.equal(filterCrashWindowLogcatLines(logcat, 60).length, 4);
});

test('assertPendingOfflineReports detects 3 pending non-fatals from exact pre-relaunch open-sessions listing', () => {
  const preRelaunchFiles = {
    'files/.crashlytics.v3/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/open-sessions/SYNTHETIC_SID_01/keys': JSON.stringify({
      channel: 'stage',
      source_sha: TEST_SHA,
    }),
    'files/.crashlytics.v3/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/open-sessions/SYNTHETIC_SID_01/report': JSON.stringify({
      sdkVersion: '21.1.0',
    }),
    'files/.crashlytics.v3/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/open-sessions/SYNTHETIC_SID_01/event0000000000': JSON.stringify({
      type: 'error',
      app: {
        customAttributes: [
          { key: 'code', value: 'selftest' },
          { key: 'stage', value: 'handled' },
        ],
      },
    }),
    'files/.crashlytics.v3/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/open-sessions/SYNTHETIC_SID_01/event0000000001': JSON.stringify({
      type: 'error',
      app: {
        customAttributes: [
          { key: 'code', value: 'js_uncaught' },
          { key: 'stage', value: 'window' },
          { key: 'js_file', value: 'diagnostics-selftest.js' },
          { key: 'js_line', value: '8' },
        ],
      },
    }),
    'files/.crashlytics.v3/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/open-sessions/SYNTHETIC_SID_01/event0000000002': JSON.stringify({
      type: 'error',
      app: {
        customAttributes: [
          { key: 'code', value: 'js_unhandled_rejection' },
          { key: 'stage', value: 'window' },
        ],
      },
    }),
  };

  const result = assertPendingOfflineReports({ filesMap: preRelaunchFiles, expectedSha: TEST_SHA });
  assert.equal(result.pendingFilesOk, true);
  assert.equal(result.pendingReportFiles.length, 3);
  assert.equal(result.keyValidation.ok, true);
  assert.equal(result.piiOk, true);
  assert.deepEqual(result.detectedNonFatals, [
    'js_uncaught:window',
    'js_unhandled_rejection:window',
    'selftest:handled',
  ]);
});

test('selectMainProcessPid, verifyCrashWindowLogcat, and redactFileListing enforce main-process crash and safe evidence', () => {
  const pid = selectMainProcessPid(
    '4102 3976',
    {
      '4102': 'com.google.android.webview:sandboxed_process0:org.chromium.content.app.SandboxedProcessService0:0\0',
      '3976': 'pl.kcswh.arcadepoker.stage\0',
    },
    'pl.kcswh.arcadepoker.stage',
  );
  assert.equal(pid, '3976');

  assert.throws(() => selectMainProcessPid(
    '4102 3976',
    {
      '4102': 'com.google.android.webview:sandboxed_process0\0',
      '3976': 'pl.kcswh.arcadepoker.stage:other\0',
    },
    'pl.kcswh.arcadepoker.stage',
  ));

  const goodCrash = verifyCrashWindowLogcat([
    '12-01 11:15:00.000 E/AndroidRuntime: FATAL EXCEPTION: main',
    '12-01 11:15:00.001 E/AndroidRuntime: Process: pl.kcswh.arcadepoker.stage, PID: 3976',
    '12-01 11:15:00.002 E/AndroidRuntime: android.app.RemoteServiceException$CrashedByAdbException: shell-induced crash',
    '12-01 11:15:00.010 I/am_crash: [3976,0,pl.kcswh.arcadepoker.stage,999,CrashedByAdbException,shell-induced crash,ActivityThread.java,1]',
  ].join('\n'), 'pl.kcswh.arcadepoker.stage');
  assert.equal(goodCrash.ok, true);

  const rendererCrash = verifyCrashWindowLogcat([
    '12-01 11:15:00.000 E/AndroidRuntime: FATAL EXCEPTION: main',
    '12-01 11:15:00.001 E/AndroidRuntime: Process: com.google.android.webview:sandboxed_process0, PID: 4102',
    '12-01 11:15:00.010 I/am_crash: [3976,0,pl.kcswh.arcadepoker.stage,999,Native crash,Trap,unknown,0]',
  ].join('\n'), 'pl.kcswh.arcadepoker.stage');
  assert.equal(rendererCrash.ok, false);
  assert.equal(rendererCrash.hasNativeCrash, true);

  assert.deepEqual(redactFileListing([
    'files/.crashlytics.v3/abcdef0123456789abcdef0123456789/open-sessions/67BBB8C5031F00010FF0E229896BA9BE/aqs.1234567890abcdef1234',
    'files/.crashlytics.v3/abcdef0123456789abcdef0123456789/open-sessions/67BBB8C5031F00010FF0E229896BA9BE/internal-keys',
    'files/.crashlytics.v3/abcdef0123456789abcdef0123456789/open-sessions/67BBB8C5031F00010FF0E229896BA9BE/report',
    'files/.crashlytics.v3/abcdef0123456789abcdef0123456789/open-sessions/67BBB8C5031F00010FF0E229896BA9BE/start-time',
  ]), [
    'files/.crashlytics.v3/<ID>/open-sessions/<SID>/aqs.<ID>',
    'files/.crashlytics.v3/<ID>/open-sessions/<SID>/internal-keys',
    'files/.crashlytics.v3/<ID>/open-sessions/<SID>/report',
    'files/.crashlytics.v3/<ID>/open-sessions/<SID>/start-time',
  ]);
});

test('evaluateConsoleEvents filters by eventTime and source_sha, skips installationUuid, and validates fatal/non-fatals/keys/PII', () => {
  const testBStartMs = Date.parse('2026-12-01T12:00:00.000Z');
  const issuesById = new Map([
    ['iss_fatal', { id: 'iss_fatal', title: 'android.app.RemoteServiceException$CrashedByAdbException', subtitle: 'shell-induced crash', errorType: 'FATAL' }],
    ['iss_nf_1', { id: 'iss_nf_1', title: 'PokerDiagnostic.selftest', subtitle: 'selftest:handled', errorType: 'NON_FATAL' }],
    ['iss_nf_2', { id: 'iss_nf_2', title: 'PokerDiagnostic.js_uncaught', subtitle: 'js_uncaught:window', errorType: 'NON_FATAL' }],
    ['iss_nf_3', { id: 'iss_nf_3', title: 'PokerDiagnostic.js_unhandled_rejection', subtitle: 'js_unhandled_rejection:window', errorType: 'NON_FATAL' }],
  ]);

  const events = [
    // Ignored: older than testBStartMs
    {
      issueId: 'iss_nf_1',
      eventTime: '2026-12-01T11:59:50.000Z',
      customKeys: { channel: 'stage', source_sha: TEST_SHA, disallowed_old: 'https://evil.test user@example.com' },
    },
    // Ignored: wrong source_sha
    {
      issueId: 'iss_nf_1',
      eventTime: '2026-12-01T12:00:10.000Z',
      customKeys: { channel: 'stage', source_sha: 'deadbeef'.padEnd(40, '0'), disallowed_other: '1' },
    },
    // Valid FATAL
    {
      issueId: 'iss_fatal',
      eventTime: '2026-12-01T12:00:30.000Z',
      installationUuid: 'https://ignored.example/user@example.com/eyJignoredtoken123',
      customKeys: { channel: 'stage', source_sha: TEST_SHA },
      exceptions: [{ type: 'android.app.RemoteServiceException$CrashedByAdbException', exceptionMessage: 'shell-induced crash' }],
    },
    // Valid NON_FATAL 1
    {
      issueId: 'iss_nf_1',
      eventTime: '2026-12-01T12:00:20.000Z',
      installationUuid: 'synth-install-uuid-1',
      customKeys: { channel: 'stage', source_sha: TEST_SHA, code: 'selftest', stage: 'handled' },
      exceptions: [{ type: 'PokerDiagnostic', exceptionMessage: 'selftest:handled' }],
    },
    // Valid NON_FATAL 2
    {
      issueId: 'iss_nf_2',
      eventTime: '2026-12-01T12:00:21.000Z',
      installationUuid: 'synth-install-uuid-1',
      customKeys: { channel: 'stage', source_sha: TEST_SHA, code: 'js_uncaught', stage: 'window', js_file: 'diagnostics-selftest.js', js_line: '8' },
      exceptions: [{ type: 'PokerDiagnostic', exceptionMessage: 'js_uncaught:window' }],
    },
    // Valid NON_FATAL 3
    {
      issueId: 'iss_nf_3',
      eventTime: '2026-12-01T12:00:22.000Z',
      installationUuid: 'synth-install-uuid-1',
      customKeys: { channel: 'stage', source_sha: TEST_SHA, code: 'js_unhandled_rejection', stage: 'window' },
      exceptions: [{ type: 'PokerDiagnostic', exceptionMessage: 'js_unhandled_rejection:window' }],
    },
  ];

  const pass = evaluateConsoleEvents({ events, issuesById, testBStartMs, expectedSha: TEST_SHA });
  assert.equal(pass.matchedEventCount, 4);
  assert.equal(pass.fatalCount, 1);
  assert.equal(pass.fatalOk, true);
  assert.equal(pass.nonFatalsOk, true);
  assert.deepEqual(pass.nonFatalCodes, [
    'js_uncaught:window',
    'js_unhandled_rejection:window',
    'selftest:handled',
  ]);
  assert.equal(pass.keyValidation.ok, true);
  assert.equal(pass.piiOk, true);
  assert.equal(JSON.stringify(pass).includes('synth-install-uuid-1'), false);

  // Disallowed custom key + PII in exceptionMessage fails
  const leaky = evaluateConsoleEvents({
    events: [
      ...events,
      {
        issueId: 'iss_nf_1',
        eventTime: '2026-12-01T12:00:25.000Z',
        customKeys: { channel: 'stage', source_sha: TEST_SHA, user_id: '42' },
        exceptions: [{ type: 'PokerDiagnostic', exceptionMessage: 'Diagnostics self-test https://localhost/account.html' }],
      },
    ],
    issuesById,
    testBStartMs,
    expectedSha: TEST_SHA,
  });
  assert.equal(leaky.keyValidation.ok, false);
  assert.deepEqual(leaky.keyValidation.disallowedKeys, ['user_id']);
  assert.equal(leaky.piiOk, false);
  assert.deepEqual(leaky.piiFindings.map((f) => f.kind).sort(), ['selftest_message_text', 'url_pattern']);
});

test('evaluateOverallStatus allows INFO on demoted on-device checks and enforces console checks', () => {
  const infoAllowed = new Set(['b_offline_pending_reports', 'b_offline_expected_codes', 'b_offline_custom_keys_allowlist', 'b_offline_no_pii']);
  const checks = EXPECTED_ALL_CHECK_IDS.map((id) => ({
    id,
    phase: 'QA',
    name: id,
    status: infoAllowed.has(id) ? 'INFO' : 'PASS',
    details: 'ok',
  }));
  assert.equal(evaluateOverallStatus(checks, EXPECTED_ALL_CHECK_IDS), 'PASS');

  const summaryMd = formatStepSummaryMarkdown({
    overallStatus: 'PASS',
    offPr: '1308',
    offSha: TEST_SHA,
    offRunId: '1',
    onPr: '1373',
    onSha: TEST_SHA,
    onRunId: '2',
    checks,
    console: {
      matchedEventCount: 4,
      fatalCount: 1,
      nonFatalCodes: ['js_uncaught:window', 'js_unhandled_rejection:window', 'selftest:handled'],
      allowlistedKeys: { channel: ['stage'], source_sha: [TEST_SHA] },
      issueSummaries: [{ issueId: 'iss_fatal', title: 'CrashedByAdbException', subtitle: 'shell', errorType: 'FATAL', eventCount: 1 }],
    },
  });
  assert.match(summaryMd, /Test B — Crashlytics Console Verification/);

  const infoOnHardCheck = checks.map((c) => (c.id === 'console_fatal' ? { ...c, status: 'INFO' } : c));
  assert.equal(evaluateOverallStatus(infoOnHardCheck, EXPECTED_ALL_CHECK_IDS), 'FAIL');
});

test('signServiceAccountJwt signs valid RS256 JWT and workflow scopes secret strictly to verify-console', () => {
  const { publicKey, privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const pem = privateKey.export({ type: 'pkcs8', format: 'pem' });
  const jwt = signServiceAccountJwt({
    clientEmail: 'qa-ro@example.iam.gserviceaccount.com',
    privateKey: pem,
    nowSec: 1733050000,
  });
  const parts = jwt.split('.');
  assert.equal(parts.length, 3);
  const claims = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
  assert.equal(claims.iss, 'qa-ro@example.iam.gserviceaccount.com');
  assert.equal(claims.scope, 'https://www.googleapis.com/auth/cloud-platform');

  const verifier = createVerify('RSA-SHA256');
  verifier.update(`${parts[0]}.${parts[1]}`);
  verifier.end();
  assert.equal(verifier.verify(publicKey, parts[2], 'base64url'), true);

  const yml = readFileSync('.github/workflows/android-diagnostics-qa.yml', 'utf8');
  const secretMatches = yml.match(/FIREBASE_CRASHLYTICS_RO_KEY/g) || [];
  assert.equal(secretMatches.length, 12, 'secret name and value should appear only on the 6 verify-console* steps');
});

test('filterSdkLifecycleLogcatLines captures SDK tags, redacts FID/installation tokens, annotates FirebaseInstallations PIDs, and caps at 60 lines', () => {
  const sampleLines = [
    '01-01 00:00:01.000 D/UnrelatedTag( 1000): ignore me',
    '01-01 00:00:01.100 D/FirebaseCrashlytics( 4321): Initializing Crashlytics isCrashlyticsCollectionEnabled=false',
    '01-01 00:00:01.200 D/FirebaseInstallations( 4321): Generated FID c9X2kPq8_Zm0Tr4WvBn3Lp9Q auth=abcdef0123456789abcdef0123456789',
    '01-01 00:00:01.250 D/FirebaseInstallations( 9876): Background system call',
    '01-01 00:00:01.300 D/FirebaseSessions( 4321): SessionLifecycleClient bound FirebaseInstallationsException check',
    ...Array.from({ length: 70 }, (_, idx) => `01-01 00:00:02.${String(idx).padStart(3, '0')} D/FirebaseCrashlytics( 4321): heartbeat_${idx}`),
  ].join('\n');

  const filtered = filterSdkLifecycleLogcatLines(sampleLines, 60, { appPids: ['4321'] });
  assert.equal(filtered.length, 60);
  assert.match(filtered[0], /isCrashlyticsCollectionEnabled=false/);
  assert.doesNotMatch(filtered[1], /c9X2kPq8_Zm0Tr4WvBn3Lp9Q/);
  assert.doesNotMatch(filtered[1], /abcdef0123456789abcdef0123456789/);
  assert.match(filtered[1], /Generated FID <id> auth=<id> \[pid=4321 matchesAppPid=true appPids=4321\]/);
  assert.match(filtered[2], /Background system call \[pid=9876 matchesAppPid=false appPids=4321\]/);
  assert.match(filtered[3], /FirebaseInstallationsException/);
  assert.equal(redactInstallationTokens('fid=dAbCdEfG1234567890_xyz'), 'fid=<id>');
});

test('Test A per-window epoch slicing attributes diagnostics hosts and formatStepSummaryMarkdown prints breakdown', () => {
  const tsharkOutput = [
    '1005.000\tfirebaseinstallations.googleapis.com\t',
    '1025.000\tarcade-poker.pl\t',
    '1050.000\t\tfirebase-settings.crashlytics.com',
  ].join('\n');

  const windows = {
    a_install_cold_start: [1000, 1010],
    b_selftest_before_crash: [1010, 1030],
    c_crash_to_relaunch: [1030, 1040],
    d_relaunch_wait: [1040, 1130],
  };

  const diagnosticsHostsByWindow = {};
  for (const [k, [minEpoch, maxEpoch]] of Object.entries(windows)) {
    diagnosticsHostsByWindow[k] = extractHostsFromCaptureText(tsharkOutput, { minEpoch, maxEpoch }).diagnosticsHosts;
  }

  assert.deepEqual(diagnosticsHostsByWindow, {
    a_install_cold_start: { 'firebaseinstallations.googleapis.com': 1 },
    b_selftest_before_crash: {},
    c_crash_to_relaunch: {},
    d_relaunch_wait: { 'firebase-settings.crashlytics.com': 1 },
  });

  const md = formatStepSummaryMarkdown({
    overallStatus: 'FAIL',
    offPr: '1308',
    offSha: TEST_SHA,
    offRunId: '1',
    onPr: '1373',
    onSha: TEST_SHA,
    onRunId: '2',
    checks: [],
    testA: {
      filesListing: [],
      matchedDiagnosticsHosts: { 'firebaseinstallations.googleapis.com': 1, 'firebase-settings.crashlytics.com': 1 },
      diagnosticsHostsByWindow,
      internetHostsByWindow: { a_install_cold_start: { 'connectivitycheck.gstatic.com': 1 }, d_relaunch_wait: { 'deploy-preview-1155--playkcswh.netlify.app': 2 } },
      networkHostCounts: { 'firebaseinstallations.googleapis.com': 1, 'arcade-poker.pl': 1, 'firebase-settings.crashlytics.com': 1 },
    },
    testB: {
      onlineInternetHosts: { 'deploy-preview-1155--playkcswh.netlify.app': 2 },
    },
  });
  assert.match(md, /Diagnostics hosts by window:/);
  assert.match(md, /Non-diagnostics internet hosts by window:/);
  assert.match(md, /Online non-diagnostics internet hosts:/);
  assert.match(md, /a_install_cold_start/);
  assert.match(md, /d_relaunch_wait/);
});

test('positive network control rejects vacuous android.local captures and passes when non-diagnostics internet hosts appear', () => {
  assert.equal(isInternetHost('android.local'), false);
  assert.equal(isInternetHost('127.0.0.1'), false);
  assert.equal(isInternetHost('deploy-preview-1155--playkcswh.netlify.app'), true);

  assert.deepEqual(
    getNonDiagnosticsInternetHosts({
      'android.local': 18,
      'firebaseinstallations.googleapis.com': 2,
      'connectivitycheck.gstatic.com': 1,
    }),
    { 'connectivitycheck.gstatic.com': 1 },
  );

  // Vacuous run (only android.local) -> FAIL network_not_verified + NOT_RUN dependent check
  const vacuousA = evaluateTestANetworkChecks({
    hostSummary: { hostCounts: { 'android.local': 18 }, diagnosticsHosts: {} },
    hostSummaryByWindow: {
      a_install_cold_start: { hostCounts: { 'android.local': 9 }, diagnosticsHosts: {} },
      d_relaunch_wait: { hostCounts: { 'android.local': 9 }, diagnosticsHosts: {} },
    },
    executionCompleted: true,
  });
  const vacNet = vacuousA.checks.find((c) => c.id === 'a_network_verified');
  const vacNoDiag = vacuousA.checks.find((c) => c.id === 'a_no_diagnostics_network');
  assert.equal(vacNet.status, 'FAIL');
  assert.match(vacNet.details, /network_not_verified/);
  assert.equal(vacNoDiag.status, 'NOT_RUN');

  // Window (d) dark while window (a) OK -> still fails network_not_verified
  const missingWinD = evaluateTestANetworkChecks({
    hostSummary: { hostCounts: { 'connectivitycheck.gstatic.com': 2 }, diagnosticsHosts: {} },
    hostSummaryByWindow: {
      a_install_cold_start: { hostCounts: { 'connectivitycheck.gstatic.com': 2 }, diagnosticsHosts: {} },
      d_relaunch_wait: { hostCounts: {}, diagnosticsHosts: {} },
    },
    executionCompleted: true,
  });
  assert.equal(missingWinD.checks.find((c) => c.id === 'a_network_verified').status, 'FAIL');
  assert.equal(missingWinD.checks.find((c) => c.id === 'a_no_diagnostics_network').status, 'NOT_RUN');

  // Valid internet hosts in both (a) and (d) with 0 diagnostics hosts -> PASS + PASS
  const passA = evaluateTestANetworkChecks({
    hostSummary: {
      hostCounts: { 'connectivitycheck.gstatic.com': 2, 'deploy-preview-1155--playkcswh.netlify.app': 4 },
      diagnosticsHosts: {},
    },
    hostSummaryByWindow: {
      a_install_cold_start: { hostCounts: { 'connectivitycheck.gstatic.com': 2 }, diagnosticsHosts: {} },
      d_relaunch_wait: { hostCounts: { 'deploy-preview-1155--playkcswh.netlify.app': 4 }, diagnosticsHosts: {} },
    },
    executionCompleted: true,
  });
  assert.equal(passA.checks.find((c) => c.id === 'a_network_verified').status, 'PASS');
  assert.equal(passA.checks.find((c) => c.id === 'a_no_diagnostics_network').status, 'PASS');

  // Test B online window without non-diagnostics internet host -> FAIL network_not_verified + NOT_RUN upload check
  const vacuousB = evaluateTestBNetworkChecks({
    offlineNet: { hostCounts: {}, diagnosticsHosts: {} },
    onlineNet: { hostCounts: { 'android.local': 4 }, diagnosticsHosts: {} },
    hasOfflineRange: true,
    hasOnlineRange: true,
    executionCompleted: true,
  });
  assert.equal(vacuousB.checks.find((c) => c.id === 'b_offline_no_network').status, 'PASS');
  assert.equal(vacuousB.checks.find((c) => c.id === 'b_online_network_verified').status, 'FAIL');
  assert.match(vacuousB.checks.find((c) => c.id === 'b_online_network_verified').details, /network_not_verified/);
  assert.equal(vacuousB.checks.find((c) => c.id === 'b_online_upload_network').status, 'NOT_RUN');
});

test('Console PII scan skips Crashlytics metadata fields while still catching PII in payload fields', () => {
  const metadataCleanEvent = {
    name: 'projects/123/apps/android/events/evt-1',
    sampleEvent: 'https://console.firebase.google.com/project/demo/crashlytics/event/1',
    issueId: 'iss_fatal',
    eventTime: '2026-12-01T12:00:10.000Z',
    installationUuid: 'synth-install-uuid-1',
    issue: {
      id: 'iss_fatal',
      name: 'projects/123/apps/android/issues/iss_fatal',
      sampleEvent: 'https://console.firebase.google.com/project/demo/crashlytics/issue/iss_fatal/sample',
      uri: 'https://console.firebase.google.com/project/demo/crashlytics/app/android:pl.kcswh/issues/iss_fatal',
      title: 'CrashedByAdbException',
      errorType: 'FATAL',
    },
    customKeys: { channel: 'stage', source_sha: TEST_SHA },
    exceptions: [{ type: 'CrashedByAdbException', exceptionMessage: 'Requested by adb' }],
    threads: [{ name: 'main', crashed: true }],
    blameFrame: { symbol: 'MainActivity.run', file: 'MainActivity.java' },
    logs: ['Stage WebView initialized'],
  };

  assert.deepEqual(scanObjectForPii(metadataCleanEvent), []);

  const payloadLeakyEvent = {
    ...metadataCleanEvent,
    threads: [{ name: 'https://leak.example.com/user', crashed: false }],
    blameFrame: { symbol: 'fn', file: 'https://api.example.com/token' },
    logs: ['Diagnostics self-test leaked in log', 'eyJhbGciOiJIUzI1NiJ9.payload.sig'],
  };
  const findings = scanObjectForPii(payloadLeakyEvent);
  assert.deepEqual(findings.map((f) => f.path).sort(), [
    'event.blameFrame.file',
    'event.logs[0]',
    'event.logs[1]',
    'event.threads[0].name',
  ]);
});

test('parseUidNetstatsBytes, computeUidNetstatsDelta, parseAppUidFromPackageDumpsys, and parsePcapIoStatSummary handle real formats', () => {
  assert.equal(parseAppUidFromPackageDumpsys('10185\n'), '10185');
  assert.equal(parseAppUidFromPackageDumpsys('  userId=10185 gids=[]\n'), '10185');

  const dumpsysBefore = [
    'Dev stats:',
    '  ident=[{type=1}] uid=10185 set=DEFAULT tag=0x0',
    '    st=1733050000 rb=99999 rp=99 tb=99999 tp=99 op=0',
    'Uid stats:',
    '  ident=[{type=1, subType=0}] uid=10185 set=DEFAULT tag=0x0',
    '    NetworkStatsHistory: bucketDuration=7200',
    '      st=1733050000 rb=100 rp=1 tb=50 tp=1 op=0',
    '  ident=[{type=1, subType=0}] uid=10185 set=FOREGROUND tag=0x0',
    '    NetworkStatsHistory: bucketDuration=7200',
    '      st=1733050000 rb=200 rp=2 tb=150 tp=2 op=0',
    '  ident=[{type=1, subType=0}] uid=10999 set=FOREGROUND tag=0x0',
    '      st=1733050000 rb=50000 rp=50 tb=50000 tp=50 op=0',
    'Uid tag stats:',
    '  ident=[{type=1, subType=0}] uid=10185 set=FOREGROUND tag=0x1234',
    '      st=1733050000 rb=8888 rp=8 tb=8888 tp=8 op=0',
  ].join('\n');

  const dumpsysAfter = dumpsysBefore.replace('rb=200 rp=2 tb=150 tp=2', 'rb=2400 rp=10 tb=950 tp=7');

  const before = parseUidNetstatsBytes({ dumpsysOutput: dumpsysBefore, uid: '10185' });
  const after = parseUidNetstatsBytes({ dumpsysOutput: dumpsysAfter, uid: '10185' });
  assert.equal(before.available, true);
  assert.equal(before.source, 'dumpsys_netstats');
  assert.equal(before.rxBytes, 300);
  assert.equal(before.txBytes, 200);

  const delta = computeUidNetstatsDelta(before, after);
  assert.equal(delta.deltaRxBytes, 2200);
  assert.equal(delta.deltaTxBytes, 800);

  const xtStats = [
    'idx iface acct_tag_hex uid_tag_int cnt_set rx_bytes rx_packets tx_bytes tx_packets',
    '2 lo 0x0 10185 0 999 9 999 9',
    '3 wlan0 0x0 10185 1 1200 4 400 3',
    '4 wlan0 0x01 10185 1 500 2 100 1',
  ].join('\n');
  const xtParsed = parseUidNetstatsBytes({ xtQtaguidOutput: xtStats, uid: '10185' });
  assert.equal(xtParsed.source, 'xt_qtaguid');
  assert.equal(xtParsed.rxBytes, 1200);
  assert.equal(xtParsed.txBytes, 400);

  const ioStat = [
    '=== IO Statistics ===',
    '| Duration: 125.432 secs |',
    '| Interval | Frames | Bytes |',
    '| 0.000 <> Dur | 142 | 19480 |',
  ].join('\n');
  assert.deepEqual(parsePcapIoStatSummary(ioStat), { frames: 142, bytes: 19480 });

  const md = formatStepSummaryMarkdown({
    overallStatus: 'PASS',
    offPr: '1308',
    offSha: TEST_SHA,
    offRunId: '1',
    onPr: '1373',
    onSha: TEST_SHA,
    onRunId: '2',
    checks: [],
    testA: {
      uidNetstats: delta,
      routeDevByWindow: { a_install_cold_start: 'eth0', d_relaunch_wait: 'eth0' },
    },
    testB: {
      routeDevByWindow: { cold_start: 'eth0', offline: 'none', online: 'eth0' },
    },
  });
  assert.match(md, /App UID network counters \(secondary, informational\):/);
  assert.match(md, /"deltaRxBytes":2200/);
  assert.match(md, /Default route interface by window: `\{"a_install_cold_start":"eth0","d_relaunch_wait":"eth0"\}`/);

  // Unavailable netstats omitted from summary
  const mdNoNetstats = formatStepSummaryMarkdown({
    overallStatus: 'PASS',
    offPr: '1308',
    offSha: TEST_SHA,
    offRunId: '1',
    onPr: '1373',
    onSha: TEST_SHA,
    onRunId: '2',
    checks: [],
    testA: { uidNetstats: { available: false, source: 'none' } },
  });
  assert.doesNotMatch(mdNoNetstats, /App UID network counters/);

  // Fresh-install baseline (before.available === false) with post-test bucket still yields delta
  const freshDelta = computeUidNetstatsDelta({ available: false, rxBytes: 0, txBytes: 0 }, after);
  assert.equal(freshDelta.available, true);
  assert.equal(freshDelta.deltaRxBytes, 2500);
  assert.equal(freshDelta.deltaTxBytes, 1000);

  // Verify eth0-only readiness and Test B mobile-data toggling
  const qaScript = readFileSync('scripts/qa/android-diagnostics-qa.mjs', 'utf8');
  const ensureFnMatch = qaScript.match(/async function ensureEmulatorEth0InternetReady[\s\S]*?\n\}/);
  assert.ok(ensureFnMatch);
  assert.doesNotMatch(ensureFnMatch[0], /'airplane-mode'/);
  assert.doesNotMatch(ensureFnMatch[0], /'8\.8\.8\.8'/);
  const setNetMatch = qaScript.match(/function setEmulatorNetwork[\s\S]*?\n\}/);
  assert.ok(setNetMatch);
  assert.match(setNetMatch[0], /'svc', 'wifi', 'disable'/);
  assert.match(setNetMatch[0], /'svc', 'data', 'enable'/);
  assert.match(setNetMatch[0], /'svc', 'data', 'disable'/);
  assert.doesNotMatch(setNetMatch[0], /'wifi', 'enable'/);
});

test('parseDefaultRouteDev fails positive control when wlan0 carries the default route', () => {
  assert.equal(parseDefaultRouteDev('8.8.8.8 via 10.0.2.2 dev eth0 src 10.0.2.15 uid 0'), 'eth0');
  assert.equal(parseDefaultRouteDev('8.8.8.8 via 10.0.2.2 dev wlan0 src 10.0.2.16 uid 0'), 'wlan0');
  assert.equal(parseDefaultRouteDev('RTNETLINK answers: Network is unreachable'), '');

  const wlan0A = evaluateTestANetworkChecks({
    hostSummary: {
      hostCounts: { 'connectivitycheck.gstatic.com': 2, 'deploy-preview-1155--playkcswh.netlify.app': 2 },
      diagnosticsHosts: {},
    },
    hostSummaryByWindow: {
      a_install_cold_start: { hostCounts: { 'connectivitycheck.gstatic.com': 2 }, diagnosticsHosts: {} },
      d_relaunch_wait: { hostCounts: { 'deploy-preview-1155--playkcswh.netlify.app': 2 }, diagnosticsHosts: {} },
    },
    routeDevByWindow: {
      a_install_cold_start: 'wlan0',
      d_relaunch_wait: 'eth0',
    },
    executionCompleted: true,
  });
  assert.equal(wlan0A.checks.find((c) => c.id === 'a_network_verified').status, 'FAIL');
  assert.match(wlan0A.checks.find((c) => c.id === 'a_network_verified').details, /wlan0 default route/);
  assert.equal(wlan0A.checks.find((c) => c.id === 'a_no_diagnostics_network').status, 'NOT_RUN');

  const wlan0B = evaluateTestBNetworkChecks({
    offlineNet: { hostCounts: {}, diagnosticsHosts: {} },
    onlineNet: {
      hostCounts: { 'connectivitycheck.gstatic.com': 2, 'crashlyticsreports-pa.googleapis.com': 1 },
      diagnosticsHosts: { 'crashlyticsreports-pa.googleapis.com': 1 },
    },
    routeDevByWindow: { cold_start: 'eth0', offline: 'none', online: 'wlan0' },
    hasOfflineRange: true,
    hasOnlineRange: true,
    executionCompleted: true,
  });
  assert.equal(wlan0B.checks.find((c) => c.id === 'b_online_network_verified').status, 'FAIL');
  assert.match(wlan0B.checks.find((c) => c.id === 'b_online_network_verified').details, /wlan0 default route/);
  assert.equal(wlan0B.checks.find((c) => c.id === 'b_online_upload_network').status, 'NOT_RUN');
});

test('Test B offline boundary helper requires no route + DNS failure and offline diagnostics details include relative packet offsets', () => {
  // Route still present -> not offline
  assert.equal(
    isOfflineRouteAndDnsDown({
      routeOutput: '8.8.8.8 via 10.0.2.2 dev eth0 src 10.0.2.15 uid 0',
      routeOk: true,
      dnsOutput: 'ping: bad address',
      dnsOk: false,
    }),
    false,
  );
  // Route missing but DNS still cached/resolved -> not offline
  assert.equal(
    isOfflineRouteAndDnsDown({
      routeOutput: 'RTNETLINK answers: Network is unreachable',
      routeOk: false,
      dnsOutput: 'PING connectivitycheck.gstatic.com (142.251.150.120): 56 data bytes',
      dnsOk: false,
    }),
    false,
  );
  // Both route down and DNS failed -> offline confirmed
  assert.equal(
    isOfflineRouteAndDnsDown({
      routeOutput: 'RTNETLINK answers: Network is unreachable',
      routeOk: false,
      dnsOutput: 'ping: bad address \'connectivitycheck.gstatic.com\'',
      dnsOk: false,
    }),
    true,
  );

  // Offline packet windowing + relative timestamp offset formatting
  const offlineStartEpoch = 2000.0;
  const offlineEndEpoch = 2040.0;
  const tsharkOutput = [
    '1998.500\tfirebaselogging-pa.googleapis.com\t', // pre-offline startup traffic (excluded)
    '2001.250\tfirebaselogging-pa.googleapis.com\t', // inside offline (+1.25s)
    '2015.500\t\tcrashlyticsreports-pa.googleapis.com', // inside offline (+15.50s)
    '2042.000\t\tcrashlyticsreports-pa.googleapis.com', // post-offline online upload (excluded)
  ].join('\n');

  const offlineNet = extractHostsFromCaptureText(tsharkOutput, {
    minEpoch: offlineStartEpoch,
    maxEpoch: offlineEndEpoch,
  });
  assert.deepEqual(offlineNet.diagnosticsHostOffsetsSec, {
    'crashlyticsreports-pa.googleapis.com': [15.5],
    'firebaselogging-pa.googleapis.com': [1.25],
  });

  const evalRes = evaluateTestBNetworkChecks({
    offlineNet,
    onlineNet: {
      hostCounts: { 'connectivitycheck.gstatic.com': 1, 'crashlyticsreports-pa.googleapis.com': 1 },
      diagnosticsHosts: { 'crashlyticsreports-pa.googleapis.com': 1 },
    },
    routeDevByWindow: { cold_start: 'eth0', offline: 'none', online: 'eth0' },
    hasOfflineRange: true,
    hasOnlineRange: true,
    executionCompleted: true,
  });
  const offlineCheck = evalRes.checks.find((c) => c.id === 'b_offline_no_network');
  assert.equal(offlineCheck.status, 'FAIL');
  assert.match(offlineCheck.details, /crashlyticsreports-pa\.googleapis\.com \(\+15\.50s\)/);
  assert.match(offlineCheck.details, /firebaselogging-pa\.googleapis\.com \(\+1\.25s\)/);
});

test('Test B offline check fails only on diagnostics connections (SNI/HTTP), not on DNS-only lookups', () => {
  const base = 1700000000;
  const dnsOnly = extractHostsFromCaptureText(
    `${base + 28}\tfirebaselogging-pa.googleapis.com\t\t\n`,
    { minEpoch: base, maxEpoch: base + 100 },
  );
  assert.deepEqual(Object.keys(dnsOnly.diagnosticsHosts), ['firebaselogging-pa.googleapis.com']);
  assert.deepEqual(Object.keys(dnsOnly.diagnosticsConnectionHosts), []);
  const passRes = evaluateTestBNetworkChecks({ offlineNet: dnsOnly, hasOfflineRange: true, executionCompleted: true });
  const passCheck = passRes.checks.find((c) => c.id === 'b_offline_no_network');
  assert.equal(passCheck.status, 'PASS');
  assert.match(passCheck.details, /DNS-only lookups \(no connection\): firebaselogging-pa\.googleapis\.com \(\+28\.00s\)/);

  const withSni = extractHostsFromCaptureText(
    `${base + 28}\tfirebaselogging-pa.googleapis.com\t\t\n${base + 29}\t\tfirebaselogging-pa.googleapis.com\t\n`,
    { minEpoch: base, maxEpoch: base + 100 },
  );
  assert.deepEqual(Object.keys(withSni.diagnosticsConnectionHosts), ['firebaselogging-pa.googleapis.com']);
  const failRes = evaluateTestBNetworkChecks({ offlineNet: withSni, hasOfflineRange: true, executionCompleted: true });
  assert.equal(failRes.checks.find((c) => c.id === 'b_offline_no_network').status, 'FAIL');
});

test('Test B offline network check is NOT_RUN when the offline phase was not maintained', () => {
  const base = 1700000000;
  const offlineNet = extractHostsFromCaptureText(`${base + 5}\t\tcrashlyticsreports-pa.googleapis.com\t\n`, { minEpoch: base, maxEpoch: base + 60 });
  const res = evaluateTestBNetworkChecks({ offlineNet, hasOfflineRange: true, executionCompleted: true, offlineMaintained: false });
  const check = res.checks.find((c) => c.id === 'b_offline_no_network');
  assert.equal(check.status, 'NOT_RUN');
  assert.match(check.details, /offline_not_maintained/);
  assert.ok(EXPECTED_TEST_B_CHECK_IDS.includes('b_offline_maintained'));
});

test('offline enforcement uses root iptables DROP rules, never airplane mode or Wi-Fi enable', () => {
  const qaScript = readFileSync('scripts/qa/android-diagnostics-qa.mjs', 'utf8');
  assert.match(qaScript, /'-I', 'OUTPUT', '1', '!', '-o', 'lo', '-j', 'DROP'/);
  assert.match(qaScript, /'-D', 'OUTPUT', '!', '-o', 'lo', '-j', 'DROP'/);
  const setNet = qaScript.match(/function setEmulatorNetwork[\s\S]*?\n\}/)[0];
  assert.doesNotMatch(setNet, /airplane-mode/);
  assert.doesNotMatch(setNet, /'wifi', 'enable'/);
});

test('computePcapClockOffset measures capture clock drift from marker DNS queries and markers are not counted as hosts', () => {
  const text = [
    '1700000010.500\tqa-marker-b-start-1700000014000.example.com\t\t',
    '1700000020.000\tdeploy-preview-1373--playkcswh.netlify.app\t\t',
    '1700000046.250\tqa-marker-b-online-1700000050000.example.com\t\t',
  ].join('\n');
  const clock = computePcapClockOffset(text, [
    { name: 'qa-marker-b-start-1700000014000.example.com', hostEpoch: 1700000014 },
    { name: 'qa-marker-b-online-1700000050000.example.com', hostEpoch: 1700000050 },
    { name: 'qa-marker-missing.example.com', hostEpoch: 1700000060 },
  ]);
  assert.equal(clock.found, 2);
  assert.equal(clock.total, 3);
  assert.equal(clock.offsetSec, -3.625);
  const hosts = extractHostsFromCaptureText(text);
  assert.deepEqual(Object.keys(hosts.hostCounts), ['deploy-preview-1373--playkcswh.netlify.app']);
  assert.equal(computePcapClockOffset('', []).offsetSec, 0);
});

test('matchForbiddenPreConsentPaths detects all forbidden Firebase/Crashlytics tokens case-insensitively and allows consent prefs', () => {
  const cleanPaths = [
    'files',
    'files/WebView/Default/Cookies',
    'shared_prefs',
    'shared_prefs/poker_diagnostics_consent.xml',
    'databases/webview.db',
    'cache/WebView',
    'code_cache/com.android.opengl.shaders_cache',
    'no_backup/androidx.work.workdb',
  ];
  const clean = matchForbiddenPreConsentPaths(cleanPaths);
  assert.equal(clean.ok, true);
  assert.deepEqual(clean.matchedPaths, []);
  const cleanSummary = summarizeAppDataCategories(cleanPaths);
  assert.equal(cleanSummary.rootCounts.shared_prefs, 2);

  const dirtyPaths = [
    ...cleanPaths,
    'files/.crashlytics.v3/abcdef0123456789abcdef0123456789/open-sessions/67BBB8C5031F00010FF0E229896BA9BE/report',
    'files/datastore/firebaseSessions/session_data.pb',
    'shared_prefs/FirebaseHeartBeat1_418869484819_android_45844b9992950df63ccee6.xml',
    'files/generatefid.lock',
    'files/PersistedInstallation.abcdef0123456789abcdef0123456789.json',
    'shared_prefs/com.google.firebase.crashlytics.xml',
    'databases/com.google.android.datatransport.events',
    'no_backup/com.google.firebase.installations.xml',
    'cache/CRASHLYTICS-tmp',
    'code_cache/FIREBASE_cache',
  ];
  const dirty = matchForbiddenPreConsentPaths(dirtyPaths);
  assert.equal(dirty.ok, false);
  assert.equal(dirty.matchedPaths.length, 10);
  assert.ok(dirty.matchedCategories.includes('dot_crashlytics'));
  assert.ok(dirty.matchedCategories.includes('crashlytics'));
  assert.ok(dirty.matchedCategories.includes('firebase_sessions'));
  assert.ok(dirty.matchedCategories.includes('firebase_heartbeat'));
  assert.ok(dirty.matchedCategories.includes('generatefid_lock'));
  assert.ok(dirty.matchedCategories.includes('persisted_installation'));
  assert.ok(dirty.matchedCategories.includes('com_google_firebase'));
  assert.ok(dirty.matchedCategories.includes('datatransport'));
  assert.ok(dirty.matchedCategories.includes('firebase'));
  assert.ok(dirty.redactedMatchedPaths.some((p) => p.includes('.crashlytics.v3/<ID>/open-sessions/<SID>/report')));
});

test('inspectMergedManifestForFirebaseInit detects FirebaseInitProvider across aapt2 xmltree and apkanalyzer XML', () => {
  assert.equal(inspectMergedManifestForFirebaseInit('').ok, false);
  assert.equal(inspectMergedManifestForFirebaseInit('').reason, 'empty_manifest');

  const aapt2Clean = [
    'N: android=http://schemas.android.com/apk/res/android',
    '  E: application (line=20)',
    '    E: meta-data (line=25)',
    '      A: android:name(0x01010003)="firebase_crashlytics_collection_enabled" (Raw: "firebase_crashlytics_collection_enabled")',
    '      A: android:value(0x01010024)=(type 0x12)0x0',
    '    E: provider (line=30)',
    '      A: android:name(0x01010003)="androidx.core.content.FileProvider" (Raw: "androidx.core.content.FileProvider")',
  ].join('\n');
  const cleanRes = inspectMergedManifestForFirebaseInit(aapt2Clean);
  assert.equal(cleanRes.ok, true);
  assert.equal(cleanRes.hasFirebaseInitProvider, false);
  assert.equal(cleanRes.crashlyticsCollectionEnabled, 'false');

  const aapt2Leaky = `${aapt2Clean}\n    E: provider (line=40)\n      A: android:name(0x01010003)="com.google.firebase.provider.FirebaseInitProvider"`;
  const leakyRes = inspectMergedManifestForFirebaseInit(aapt2Leaky);
  assert.equal(leakyRes.ok, false);
  assert.equal(leakyRes.hasFirebaseInitProvider, true);

  const xmlClean = '<manifest><application><meta-data android:name="firebase_crashlytics_collection_enabled" android:value="false"/></application></manifest>';
  assert.equal(inspectMergedManifestForFirebaseInit(xmlClean).ok, true);
  assert.equal(inspectMergedManifestForFirebaseInit(xmlClean).crashlyticsCollectionEnabled, 'false');

  const xmlLeaky = '<manifest><application><provider android:name="com.google.firebase.provider.FirebaseInitProvider" android:authorities="pl.kcswh.firebaseinitprovider"/></application></manifest>';
  assert.equal(inspectMergedManifestForFirebaseInit(xmlLeaky).ok, false);
  assert.equal(inspectMergedManifestForFirebaseInit(xmlLeaky).hasFirebaseInitProvider, true);
});

test('evaluateTestCConsoleEvents enforces zero PRE events, exactly 1 POST FATAL, and 1 selftest:handled', () => {
  const testCStartMs = Date.parse('2026-12-01T14:00:00.000Z');
  const consentGrantedMs = Date.parse('2026-12-01T14:02:00.000Z');
  const issuesById = new Map([
    ['iss_fatal', { id: 'iss_fatal', title: 'CrashedByAdbException', subtitle: 'shell-induced crash', errorType: 'FATAL' }],
    ['iss_nf_1', { id: 'iss_nf_1', title: 'PokerDiagnostic.selftest', subtitle: 'selftest:handled', errorType: 'NON_FATAL' }],
  ]);

  const validEvents = [
    {
      issueId: 'iss_fatal',
      eventTime: '2026-12-01T14:02:20.000Z',
      installationUuid: 'https://ignored.example/user@example.com',
      customKeys: { channel: 'stage', source_sha: TEST_SHA },
      exceptions: [{ type: 'android.app.RemoteServiceException$CrashedByAdbException', exceptionMessage: 'shell-induced crash' }],
    },
    {
      issueId: 'iss_nf_1',
      eventTime: '2026-12-01T14:02:10.000Z',
      customKeys: { channel: 'stage', source_sha: TEST_SHA, code: 'selftest', stage: 'handled' },
      exceptions: [{ type: 'PokerDiagnostic', exceptionMessage: 'selftest:handled' }],
    },
  ];

  const pass = evaluateTestCConsoleEvents({
    events: validEvents,
    issuesById,
    testCStartMs,
    consentGrantedMs,
    expectedSha: TEST_SHA,
  });
  assert.equal(pass.zeroPreEventsOk, true);
  assert.equal(pass.preEventCount, 0);
  assert.equal(pass.postFatalOk, true);
  assert.equal(pass.postFatalCount, 1);
  assert.equal(pass.selftestNonFatalOk, true);
  assert.equal(pass.selftestHandledCount, 1);
  assert.equal(pass.keyValidation.ok, true);
  assert.equal(pass.piiOk, true);

  // Leaked PRE crash fails zeroPreEventsOk
  const withPreLeak = evaluateTestCConsoleEvents({
    events: [
      {
        issueId: 'iss_fatal',
        eventTime: '2026-12-01T14:00:45.000Z',
        customKeys: { channel: 'stage', source_sha: TEST_SHA },
        exceptions: [{ type: 'CrashedByAdbException', exceptionMessage: 'shell' }],
      },
      ...validEvents,
    ],
    issuesById,
    testCStartMs,
    consentGrantedMs,
    expectedSha: TEST_SHA,
  });
  assert.equal(withPreLeak.zeroPreEventsOk, false);
  assert.equal(withPreLeak.preEventCount, 1);

  // Duplicate POST FATAL fails postFatalOk (must be exactly 1)
  const withTwoFatals = evaluateTestCConsoleEvents({
    events: [
      ...validEvents,
      { ...validEvents[0], eventTime: '2026-12-01T14:02:25.000Z' },
    ],
    issuesById,
    testCStartMs,
    consentGrantedMs,
    expectedSha: TEST_SHA,
  });
  assert.equal(withTwoFatals.postFatalOk, false);
  assert.equal(withTwoFatals.postFatalCount, 2);

  // Duplicate selftest:handled fails selftestNonFatalOk (must be exactly 1)
  const withTwoNonFatals = evaluateTestCConsoleEvents({
    events: [
      ...validEvents,
      { ...validEvents[1], eventTime: '2026-12-01T14:02:15.000Z' },
    ],
    issuesById,
    testCStartMs,
    consentGrantedMs,
    expectedSha: TEST_SHA,
  });
  assert.equal(withTwoNonFatals.selftestNonFatalOk, false);
  assert.equal(withTwoNonFatals.selftestHandledCount, 2);
});

test('evaluateTestCPreLogcat, evaluateTestCPostLogcat, evaluateTestCNetworkChecks, and Test C summary work fail-closed', () => {
  const preOk = evaluateTestCPreLogcat([
    '12-01 14:00:05.000 I/PokerDiagnostics( 5001): consent=false firebase=skipped',
    '12-01 14:00:06.000 D/FirebaseApp( 9999): Initializing Firebase in GMS (unrelated pid)',
  ].join('\n'), ['5001']);
  assert.equal(preOk.ok, true);

  const preInitLeak = evaluateTestCPreLogcat([
    '12-01 14:00:05.000 I/PokerDiagnostics( 5001): consent=false firebase=skipped',
    '12-01 14:00:07.000 I/FirebaseCrashlytics( 5001): Initializing Firebase Crashlytics 21.1.0',
  ].join('\n'), ['5001']);
  assert.equal(preInitLeak.ok, false);
  assert.equal(preInitLeak.forbiddenInitLines.length, 1);

  assert.equal(evaluateTestCPreLogcat('12-01 14:00:05.000 I/PokerDiagnostics( 5001): consent=false firebase=skipped', []).ok, false);

  const postOk = evaluateTestCPostLogcat(
    '12-01 14:02:30.000 I/PokerDiagnostics( 5012): consent=true firebase=initialized',
    ['5012'],
  );
  assert.equal(postOk.ok, true);

  // Positive network control failure in PRE -> c_pre_no_diagnostics_network is NOT_RUN; POST flaked upload is INFO
  const netFailPre = evaluateTestCNetworkChecks({
    preHostSummary: { hostCounts: { 'android.local': 4 }, diagnosticsHosts: {} },
    preHostSummaryByWindow: {
      pre_install_cold_start: { hostCounts: { 'android.local': 2 }, diagnosticsHosts: {} },
      pre_relaunch_wait: { hostCounts: { 'android.local': 2 }, diagnosticsHosts: {} },
    },
    postHostSummary: { hostCounts: { 'deploy-preview-1405--playkcswh.netlify.app': 1 }, diagnosticsHosts: {}, diagnosticsConnectionHosts: {} },
    routeDevByWindow: { pre_install_cold_start: 'eth0', pre_relaunch_wait: 'eth0', post_consent_to_upload: 'eth0' },
    executionCompleted: true,
  });
  assert.equal(netFailPre.checks.find((c) => c.id === 'c_pre_network_verified').status, 'FAIL');
  assert.equal(netFailPre.checks.find((c) => c.id === 'c_pre_no_diagnostics_network').status, 'NOT_RUN');
  assert.equal(netFailPre.checks.find((c) => c.id === 'c_post_upload_network').status, 'INFO');

  // Test C overall status allows INFO on c_post_upload_network and fails on incomplete execution
  const infoChecks = EXPECTED_ALL_TEST_C_CHECK_IDS.map((id) => ({
    id,
    phase: 'Test C',
    name: id,
    status: id === 'c_post_upload_network' ? 'INFO' : 'PASS',
    details: 'ok',
  }));
  assert.equal(evaluateOverallStatus(infoChecks, EXPECTED_ALL_TEST_C_CHECK_IDS), 'PASS');

  const abortedC = finalizePhaseChecks({
    existingChecks: [{ id: 'c_static_no_firebase_init_provider', phase: 'Test C Static', name: 'static', status: 'FAIL', details: 'present' }],
    executionCompleted: false,
    expectedIds: EXPECTED_TEST_C_CHECK_IDS,
    incompleteReason: 'static manifest failed',
  });
  assert.equal(abortedC.find((c) => c.id === 'c_static_no_firebase_init_provider').status, 'FAIL');
  assert.equal(abortedC.find((c) => c.id === 'c_pre_no_forbidden_files').status, 'NOT_RUN');

  const md = formatTestCStepSummaryMarkdown({
    overallStatus: 'PASS',
    gatePr: '1405',
    gateSha: TEST_SHA,
    gateRunId: '999',
    checks: infoChecks,
    staticManifest: { tool: 'aapt2', hasFirebaseInitProvider: false, crashlyticsCollectionEnabled: 'false' },
    pre: { crashTimestampIso: '2026-12-01T14:00:30.000Z', fileCategories: { totalRedactedEntries: 2, rootCounts: { files: 2 } }, forbiddenFileCategories: {} },
    post: { consentGrantedTimestampIso: '2026-12-01T14:02:00.000Z', matchedFileCategories: { dot_crashlytics: 2 }, matchedFileCount: 2 },
    console: { preEventCount: 0, postEventCount: 2, postFatalCount: 1, selftestHandledCount: 1, nonFatalCodes: ['selftest:handled'], allowlistedKeys: { channel: ['stage'] }, issueSummaries: [] },
  });
  assert.match(md, /Android Consent-Gating QA \(Test C\)/);
  assert.match(md, /firebase-settings\.crashlytics\.com|Static Manifest Check/);
  assert.equal(EXPECTED_CONSOLE_C_CHECK_IDS.length, 5);
  assert.equal(isDiagnosticsHost('firebase-settings.crashlytics.com'), true);
});

test('quotePosixShellArg, buildRunAsShellCommand, and parseAndValidateRunAsAppDataListing enforce run-as quoting and depth sanity', () => {
  assert.equal(quotePosixShellArg('cd . && find .'), "'cd . && find .'");
  assert.equal(quotePosixShellArg("a'b"), "'a'\\''b'");

  const cmd = buildRunAsShellCommand('pl.kcswh.arcadepoker.stage', 'cd . && find .');
  assert.equal(cmd, "run-as 'pl.kcswh.arcadepoker.stage' sh -c 'cd . && find .'");

  // Top-level-only output (symptom of unquoted adb shell splitting run-as) must fail closed
  const shallowOnly = parseAndValidateRunAsAppDataListing({
    ok: true,
    stdout: '.\n./app_webview\n./cache\n./code_cache\n./databases\n./files\n./no_backup\n./shared_prefs\n',
    stderr: '',
  });
  assert.equal(shallowOnly.ok, false);
  assert.equal(shallowOnly.hasNestedEntry, false);
  assert.equal(shallowOnly.reason, 'no_nested_entries');

  // Permission denied in stderr or stdout must fail closed
  const permStderr = parseAndValidateRunAsAppDataListing({
    ok: true,
    stdout: './files\n./files/a\n',
    stderr: 'find: ./files: Permission denied',
  });
  assert.equal(permStderr.ok, false);
  assert.equal(permStderr.permissionDenied, true);
  assert.equal(permStderr.reason, 'permission_denied');

  const permStdout = parseAndValidateRunAsAppDataListing({
    ok: true,
    stdout: './files\nfind: ./shared_prefs: Permission denied\n./files/a\n',
    stderr: '',
  });
  assert.equal(permStdout.ok, false);
  assert.equal(permStdout.permissionDenied, true);

  // Recursive listing with nested entries passes
  const valid = parseAndValidateRunAsAppDataListing({
    ok: true,
    stdout: '.\n./files\n./files/.crashlytics.v3\n./files/.crashlytics.v3/abc/report\n./shared_prefs\n./shared_prefs/poker_diagnostics_consent.xml\n',
    stderr: '',
  });
  assert.equal(valid.ok, true);
  assert.equal(valid.hasNestedEntry, true);
  assert.ok(valid.paths.includes('files/.crashlytics.v3/abc/report'));
  assert.ok(valid.paths.includes('shared_prefs/poker_diagnostics_consent.xml'));
});

test('verifyCrashWindowLogcat checks FATAL EXCEPTION and am_crash for exact main PID', () => {
  const crashLog = [
    '12-01 14:02:18.000 E/AndroidRuntime: FATAL EXCEPTION: main',
    '12-01 14:02:18.001 E/AndroidRuntime: Process: pl.kcswh.arcadepoker.stage, PID: 4512',
    '12-01 14:02:18.002 E/AndroidRuntime: android.app.RemoteServiceException$CrashedByAdbException: shell-induced crash',
    '12-01 14:02:18.010 I/am_crash: [4512,0,pl.kcswh.arcadepoker.stage,999,CrashedByAdbException,shell-induced crash,ActivityThread.java,1]',
  ].join('\n');

  const exactPid = verifyCrashWindowLogcat(crashLog, 'pl.kcswh.arcadepoker.stage', { pid: '4512' });
  assert.equal(exactPid.ok, true);
  assert.equal(exactPid.hasJavaFatalForPid, true);
  assert.equal(exactPid.hasAmCrashForPid, true);

  const otherPid = verifyCrashWindowLogcat(crashLog, 'pl.kcswh.arcadepoker.stage', { pid: '9999' });
  assert.equal(otherPid.hasJavaFatalForPid, false);
  assert.equal(otherPid.hasAmCrashForPid, false);
});

test('T014 logcat parsers extract step-2 cutoff, fid_delete status, and process-died timestamps', () => {
  const log = [
    '12-01 15:10:00.123 I/PokerDiagnostics( 6100): withdrawal=cutoff cutoff_ms=1796137800123',
    '12-01 15:10:00.450 I/PokerDiagnostics( 6100): fid_delete=ok',
    '12-01 15:10:01.200 I/ActivityManager(  500): Process pl.kcswh.arcadepoker.stage (pid 6100) has died: fg TOP',
    '12-01 15:10:02.000 I/PokerDiagnostics( 6200): withdrawal=cutoff',
  ].join('\n');

  const cutoff1 = parseCutoffTimestampFromLogcat(log, { appPids: ['6100'] });
  assert.equal(cutoff1.found, true);
  assert.equal(cutoff1.source, 'explicit_ms');
  assert.equal(cutoff1.cutoffMs, 1796137800123);

  const cutoff2 = parseCutoffTimestampFromLogcat(log, { appPids: ['6200'], year: 2026, tzOffsetMs: 0 });
  assert.equal(cutoff2.found, true);
  assert.equal(cutoff2.source, 'logcat_header');
  assert.equal(cutoff2.cutoffMs, Date.UTC(2026, 11, 1, 15, 10, 2, 0));

  const fid = parseFidDeleteFromLogcat(log, ['6100']);
  assert.equal(fid.found, true);
  assert.equal(fid.status, 'ok');

  const died = parseProcessDiedTimestampFromLogcat(log, 'pl.kcswh.arcadepoker.stage', '6100', { year: 2026, tzOffsetMs: 0 });
  assert.equal(died.found, true);
  assert.equal(died.timestampMs, Date.UTC(2026, 11, 1, 15, 10, 1, 200));
});

test('parseJobSchedulerJobs, parseDumpsysPackageComponents, and areComponentsDisabledInRuntime parse Android dumpsys', () => {
  const jobDump = [
    '  JOB #u0a195/-123456: 7a8b9c0 pl.kcswh.arcadepoker.stage/com.google.android.datatransport.runtime.scheduling.jobscheduling.JobInfoSchedulerService',
    '    u0a195 tag=*job*/pl.kcswh.arcadepoker.stage/com.google.android.datatransport.runtime.scheduling.jobscheduling.JobInfoSchedulerService',
    '  JOB #u0a195/42: abc pl.kcswh.arcadepoker.stage/androidx.work.impl.background.systemjob.SystemJobService',
    '  JOB #u0a199/99: def com.other.app/SomeService',
  ].join('\n');

  const jobs = parseJobSchedulerJobs(jobDump, 'pl.kcswh.arcadepoker.stage');
  assert.equal(jobs.length, 2);
  assert.equal(jobs[0].jobId, '-123456');
  assert.equal(jobs[0].isDataTransport, true);
  assert.equal(jobs[1].jobId, '42');
  assert.equal(jobs[1].isDataTransport, false);

  const pkgDump = [
    'Package [pl.kcswh.arcadepoker.stage] (1234):',
    '  User 0: ceDataInode=123 installed=true',
    '    disabledComponents:',
    '      com.google.android.datatransport.runtime.scheduling.jobscheduling.JobInfoSchedulerService',
    '      com.google.android.datatransport.runtime.scheduling.jobscheduling.AlarmManagerSchedulerBroadcastReceiver',
    '      com.google.android.datatransport.runtime.backends.TransportBackendDiscovery',
    '      pl.kcswh.arcadepoker.stage.PokerDiagnosticsGate',
    '    enabledComponents:',
    '      androidx.work.impl.background.systemrestart.RescheduleReceiver',
  ].join('\n');

  const parsedPkg = parseDumpsysPackageComponents(pkgDump, 'pl.kcswh.arcadepoker.stage');
  assert.equal(parsedPkg.foundPackage, true);
  const check = areComponentsDisabledInRuntime(
    [...DATATRANSPORT_COMPONENT_NAMES, 'pl.kcswh.arcadepoker.stage.PokerDiagnosticsGate'],
    [],
    parsedPkg,
  );
  assert.equal(check.allDisabled, true);

  const enabledPkg = parseDumpsysPackageComponents(
    pkgDump.replace('    enabledComponents:\n', '    enabledComponents:\n      pl.kcswh.arcadepoker.stage.PokerDiagnosticsGate\n'),
    'pl.kcswh.arcadepoker.stage',
  );
  const failCheck = areComponentsDisabledInRuntime(['pl.kcswh.arcadepoker.stage.PokerDiagnosticsGate'], [], enabledPkg);
  assert.equal(failCheck.allDisabled, false);
  assert.deepEqual(failCheck.enabledUnexpectedly, ['pl.kcswh.arcadepoker.stage.PokerDiagnosticsGate']);
});

test('inspectT014MergedManifest, checkPackagedBundleForStageQaHook, and bumpConsentVersionInSource validate D7/D8/D9', () => {
  const xmlProd = [
    '<manifest package="pl.kcswh.arcadepoker">',
    '<application>',
    '<meta-data android:name="firebase_crashlytics_collection_enabled" android:value="false"/>',
    '<meta-data android:name="poker_diagnostics_enabled" android:value="false"/>',
    '<service android:name="com.google.android.datatransport.runtime.scheduling.jobscheduling.JobInfoSchedulerService" android:enabled="false"/>',
    '<receiver android:name="com.google.android.datatransport.runtime.scheduling.jobscheduling.AlarmManagerSchedulerBroadcastReceiver" android:enabled="false"/>',
    '<service android:name="com.google.android.datatransport.runtime.backends.TransportBackendDiscovery" android:enabled="false"/>',
    '<activity-alias android:name="pl.kcswh.arcadepoker.PokerDiagnosticsGate" android:enabled="false"/>',
    '</application></manifest>',
  ].join('');
  const prodManifest = inspectT014MergedManifest(xmlProd, 'pl.kcswh.arcadepoker');
  assert.equal(prodManifest.ok, true);
  assert.equal(prodManifest.pokerDiagnosticsEnabled, 'false');
  assert.equal(prodManifest.transportDefaultsDisabled, true);
  assert.equal(prodManifest.gateComponents.length, 1);

  assert.equal(checkPackagedBundleForStageQaHook({ 'mobile/diagnostics.js': 'window.MobilePokerDiagnostics = {};' }).ok, true);
  assert.equal(checkPackagedBundleForStageQaHook({ 'mobile/diagnostics.js': 'window.PokerDiagnosticsQa = {};' }).ok, false);

  const bumped = bumpConsentVersionInSource({
    'PokerDiagnosticsPlugin.java': 'private static final int CONSENT_VERSION = 1;',
    'configure-android.mjs': 'const OTHER = 42;',
  });
  assert.equal(bumped.previousVersion, 1);
  assert.equal(bumped.nextVersion, 2);
  assert.match(bumped.updatedFiles['PokerDiagnosticsPlugin.java'], /CONSENT_VERSION = 2/);
  assert.throws(() => bumpConsentVersionInSource({ 'a.js': 'const x = 1;' }));
  assert.throws(() => bumpConsentVersionInSource({ 'a.java': 'CONSENT_VERSION = 1;', 'b.js': 'CONSENT_VERSION = 2;' }));
});

test('parseApksignerCertSha256, bmgr helpers, evaluateT014ConsoleWindow, and evaluateD15InFlightWindow work fail-closed', () => {
  const sha = parseApksignerCertSha256('Signer #1 certificate SHA-256 digest: AABBCCDD'.padEnd(103, '0'));
  assert.equal(sha.length, 64);

  const transports = parseBmgrTransports('  * com.android.localtransport/.LocalTransport\n    com.google.android.gms/.backup.BackupTransportService');
  assert.equal(transports.localTransport, 'com.android.localtransport/.LocalTransport');
  assert.equal(evaluateBmgrResult({ output: 'Package pl.kcswh.arcadepoker.stage with result: Success', ok: true }).success, true);
  assert.equal(evaluateBmgrResult({ output: 'Transport not available', ok: false }).supported, false);

  const issuesById = new Map([
    ['iss_fatal', { id: 'iss_fatal', title: 'CrashedByAdbException', errorType: 'FATAL' }],
    ['iss_nf', { id: 'iss_nf', title: 'PokerDiagnostic.selftest', errorType: 'NON_FATAL' }],
  ]);
  const baseMs = Date.parse('2026-12-01T16:00:00.000Z');
  const cutoffMs = baseMs + 10_000;
  const evalWin = evaluateT014ConsoleWindow({
    events: [
      { issueId: 'iss_nf', eventTime: new Date(baseMs + 2000).toISOString(), customKeys: { channel: 'stage', source_sha: TEST_SHA, code: 'selftest', stage: 'handled' } },
      { issueId: 'iss_fatal', eventTime: new Date(baseMs + 20_000).toISOString(), customKeys: { channel: 'stage', source_sha: TEST_SHA }, exceptions: [{ type: 'CrashedByAdbException' }] },
    ],
    issuesById,
    windowStartMs: baseMs,
    windowEndMs: baseMs + 30_000,
    cutoffMs,
    expectedSha: TEST_SHA,
  });
  assert.equal(evalWin.preCutoff.selftestHandledCount, 1);
  assert.equal(evalWin.postCutoff.crashedByAdbFatalCount, 1);

  const d15Ok = evaluateD15InFlightWindow({
    cutoffMs,
    processExitMs: cutoffMs + 2400,
    lastDiagnosticsPacketMs: cutoffMs + 1800,
    preCutoffEventCount: 1,
    postCutoffEventCount: 0,
  });
  assert.equal(d15Ok.ok, true);
  assert.equal(d15Ok.classification, 'pre_cutoff_uploaded_in_flight_within_cap');

  const d15Leak = evaluateD15InFlightWindow({
    cutoffMs,
    processExitMs: cutoffMs + 1500,
    preCutoffEventCount: 0,
    postCutoffEventCount: 1,
  });
  assert.equal(d15Leak.ok, false);
  assert.equal(d15Leak.classification, 'post_cutoff_leak');

  const d15Slow = evaluateD15InFlightWindow({
    cutoffMs,
    processExitMs: cutoffMs + 7000,
    preCutoffEventCount: 0,
    postCutoffEventCount: 0,
  });
  assert.equal(d15Slow.ok, false);
  assert.equal(d15Slow.classification, 'exceeded_cap');
});

test('T014 check sets fail closed when D11 is NOT_RUN and formatT014SummaryMarkdown renders D15 window', () => {
  const coreChecks = EXPECTED_ALL_T014_CORE_CHECK_IDS.map((id) => ({
    id,
    phase: 'QA',
    name: id,
    status: id === 'd11_bmgr_backup_restore' ? 'NOT_RUN' : 'PASS',
    details: 'not supported on image',
  }));
  assert.equal(evaluateOverallStatus(coreChecks, EXPECTED_ALL_T014_CORE_CHECK_IDS), 'FAIL');

  const allCorePass = coreChecks.map((c) => ({ ...c, status: 'PASS' }));
  assert.equal(evaluateOverallStatus(allCorePass, EXPECTED_ALL_T014_CORE_CHECK_IDS), 'PASS');

  const d7Checks = EXPECTED_T014_D7_CHECK_IDS.map((id) => ({ id, phase: 'D7', name: id, status: 'PASS', details: 'ok' }));
  assert.equal(evaluateOverallStatus(d7Checks, EXPECTED_T014_D7_CHECK_IDS), 'PASS');
  const d8Checks = EXPECTED_T014_D8_CHECK_IDS.map((id) => ({ id, phase: 'D8', name: id, status: 'PASS', details: 'ok' }));
  assert.equal(evaluateOverallStatus(d8Checks, EXPECTED_T014_D8_CHECK_IDS), 'PASS');
  const d9Checks = EXPECTED_ALL_T014_D9_CHECK_IDS.map((id) => ({ id, phase: 'D9', name: id, status: 'PASS', details: 'ok' }));
  assert.equal(evaluateOverallStatus(d9Checks, EXPECTED_ALL_T014_D9_CHECK_IDS), 'PASS');

  const withdrawalChecks = EXPECTED_ALL_T014_WITHDRAWAL_CHECK_IDS.map((id) => ({ id, phase: 'W', name: id, status: 'PASS', details: 'ok' }));
  assert.equal(evaluateOverallStatus(withdrawalChecks, EXPECTED_ALL_T014_WITHDRAWAL_CHECK_IDS), 'PASS');

  const md = formatT014SummaryMarkdown({
    title: 'Android T014 Consent QA — Withdrawal',
    overallStatus: 'PASS',
    t014Pr: '1410',
    t014Sha: TEST_SHA,
    checks: withdrawalChecks,
    d15Window: { classification: 'pre_cutoff_uploaded_in_flight_within_cap', cutoffToKillMs: 2100, inFlightPacketWindowMs: 1400 },
  });
  assert.match(md, /D15 Measured In-Flight Window/);
  assert.match(md, /Cutoff-to-process-kill: `2100 ms`/);

  const zeroNet = evaluateWindowZeroDiagnosticsNetwork({
    hostSummary: { hostCounts: { 'connectivitycheck.gstatic.com': 1 }, diagnosticsHosts: {} },
    routeDev: 'eth0',
    phase: 'D1',
    netCheckId: 'd1_network_verified',
    netCheckName: 'net',
    noDiagCheckId: 'd1_no_diagnostics_network',
    noDiagCheckName: 'no_diag',
  });
  assert.equal(zeroNet.checks[0].status, 'PASS');
  assert.equal(zeroNet.checks[1].status, 'PASS');
});

test('inspectT014MergedManifest parses real aapt2 http://schemas.android.com/apk/res/android attributes and rejects vacuous manifests', () => {
  const realAapt2Stage = [
    'N: android=http://schemas.android.com/apk/res/android',
    '  E: manifest (line=2)',
    '    A: package="pl.kcswh.arcadepoker.stage" (Raw: "pl.kcswh.arcadepoker.stage")',
    '    E: application (line=15)',
    '      E: meta-data (line=20)',
    '        A: http://schemas.android.com/apk/res/android:name(0x01010003)="firebase_crashlytics_collection_enabled" (Raw: "firebase_crashlytics_collection_enabled")',
    '        A: http://schemas.android.com/apk/res/android:value(0x01010024)=(type 0x12)0x0',
    '      E: meta-data (line=25)',
    '        A: http://schemas.android.com/apk/res/android:name(0x01010003)="poker_diagnostics_enabled" (Raw: "poker_diagnostics_enabled")',
    '        A: http://schemas.android.com/apk/res/android:value(0x01010024)=(type 0x12)0xffffffff',
    '      E: receiver (line=30)',
    '        A: http://schemas.android.com/apk/res/android:name(0x01010003)=".PokerDiagnosticsGateReceiver" (Raw: ".PokerDiagnosticsGateReceiver")',
    '        A: http://schemas.android.com/apk/res/android:enabled(0x0101000e)=(type 0x12)0x0',
    '        A: http://schemas.android.com/apk/res/android:exported(0x01010010)=(type 0x12)0x0',
    '      E: service (line=40)',
    '        A: http://schemas.android.com/apk/res/android:name(0x01010003)="com.google.android.datatransport.runtime.scheduling.jobscheduling.JobInfoSchedulerService" (Raw: "com.google.android.datatransport.runtime.scheduling.jobscheduling.JobInfoSchedulerService")',
    '        A: http://schemas.android.com/apk/res/android:enabled(0x0101000e)=(type 0x12)0x0',
  ].join('\n');

  const parsedStage = inspectT014MergedManifest(realAapt2Stage, 'pl.kcswh.arcadepoker.stage');
  assert.equal(parsedStage.ok, true);
  assert.equal(parsedStage.pokerDiagnosticsEnabled, 'true');
  assert.equal(parsedStage.crashlyticsCollectionEnabled, 'false');
  assert.equal(parsedStage.transportDefaultsDisabled, true);
  assert.equal(parsedStage.gateDefaultsDisabled, true);
  assert.deepEqual(parsedStage.gateComponents.map((g) => g.name), ['pl.kcswh.arcadepoker.stage.PokerDiagnosticsGateReceiver']);

  // Missing DataTransport components must FAIL (never vacuous PASS)
  const noTransport = realAapt2Stage.replace(/JobInfoSchedulerService/g, 'UnrelatedService');
  const parsedNoTransport = inspectT014MergedManifest(noTransport, 'pl.kcswh.arcadepoker.stage');
  assert.equal(parsedNoTransport.transportDefaultsDisabled, false);
  assert.equal(parsedNoTransport.ok, false);

  // Missing gate receiver must FAIL (never vacuous PASS)
  const noGate = realAapt2Stage.replace(/\.PokerDiagnosticsGateReceiver/g, '.UnrelatedReceiver');
  const parsedNoGate = inspectT014MergedManifest(noGate, 'pl.kcswh.arcadepoker.stage');
  assert.equal(parsedNoGate.gateDefaultsDisabled, false);
  assert.equal(parsedNoGate.ok, false);

  // Missing poker_diagnostics_enabled must FAIL
  const noElig = realAapt2Stage.replace(/poker_diagnostics_enabled/g, 'other_meta');
  const parsedNoElig = inspectT014MergedManifest(noElig, 'pl.kcswh.arcadepoker.stage');
  assert.equal(parsedNoElig.pokerDiagnosticsEnabled, null);
  assert.equal(parsedNoElig.ok, false);

  // areComponentsDisabledInRuntime fails closed on empty target list or missing package
  assert.equal(areComponentsDisabledInRuntime([], [], { foundPackage: true }).allDisabled, false);
  assert.equal(areComponentsDisabledInRuntime(['a.B'], [{ name: 'a.B', enabled: 'false' }], { foundPackage: false }).allDisabled, false);
});

test('app logcat parsers match exact withdrawal cutoff_ms and fid_delete lines and hasAppLogcatLines rejects empty windows', () => {
  const exactAppLog = [
    '12-01 21:55:00.123 I/PokerDiagnostics( 7100): withdrawal cutoff_ms=1796162100123',
    '12-01 21:55:00.456 I/PokerDiagnostics( 7100): withdrawal fid_delete=timeout',
  ].join('\n');

  const cutoff = parseCutoffTimestampFromLogcat(exactAppLog, { appPids: ['7100'] });
  assert.equal(cutoff.found, true);
  assert.equal(cutoff.source, 'explicit_ms');
  assert.equal(cutoff.cutoffMs, 1796162100123);

  const fid = parseFidDeleteFromLogcat(exactAppLog, ['7100']);
  assert.equal(fid.found, true);
  assert.equal(fid.status, 'timeout');

  assert.equal(hasAppLogcatLines('', 'pl.kcswh.arcadepoker.stage', ['7100']), false);
  assert.equal(hasAppLogcatLines('12-01 21:55:00.000 D/Unrelated( 999): noise', 'pl.kcswh.arcadepoker.stage', ['7100']), false);
  assert.equal(hasAppLogcatLines(exactAppLog, 'pl.kcswh.arcadepoker.stage', ['7100']), true);
});

test('D7 workflow builds main and T014 trees with separate SOURCE_SHA and Preview bindings without bypassing CI', () => {
  const yml = readFileSync('.github/workflows/android-diagnostics-qa.yml', 'utf8');
  assert.doesNotMatch(yml, /env -u CI -u GITHUB_ACTIONS/);
  assert.match(yml, /resolve-merged-preview-binding/);
  assert.match(yml, /SOURCE_SHA="\$\{\{\s*steps\.resolve\.outputs\.main_preview_sha\s*\}\}"/);
  assert.match(yml, /MOBILE_PREVIEW_BINDING="\$\{\{\s*runner\.temp\s*\}\}\/d7-main-preview-binding\.json"/);

  const qaScript = readFileSync('scripts/qa/android-diagnostics-qa.mjs', 'utf8');
  assert.match(qaScript, /if \(toolName === 'aapt2' \|\| toolName === 'apksigner'\)/);
});

test('isPidRunningInPidof and pickWebViewDevToolsSocket avoid stale PID/socket races after crash', () => {
  assert.equal(isPidRunningInPidof('7100 7152\n', '7100'), true);
  assert.equal(isPidRunningInPidof('7100 7152\n', '710'), false);
  assert.equal(isPidRunningInPidof('7152\n', '7100'), false);
  assert.equal(isPidRunningInPidof('', '7100'), false);
  assert.equal(isPidRunningInPidof('7100', ''), false);

  const procUnix = [
    '00000000: 00000002 00000000 00010000 0001 01 12345 @webview_devtools_remote_7100',
    '00000000: 00000002 00000000 00010000 0001 01 12346 @webview_devtools_remote_7200',
  ].join('\n');

  assert.equal(pickWebViewDevToolsSocket(procUnix, '7200', { requirePidMatch: true }), 'webview_devtools_remote_7200');
  assert.equal(pickWebViewDevToolsSocket(procUnix, '7300', { requirePidMatch: true }), null);
  assert.equal(pickWebViewDevToolsSocket(procUnix, '', { requirePidMatch: true }), null);
  assert.equal(pickWebViewDevToolsSocket(procUnix, '7300'), 'webview_devtools_remote_7100');
  assert.equal(pickWebViewDevToolsSocket('nothing here', '7200'), null);
});

test('D7 and D9 workflows resolve Preview bindings for every build tree without synchronize shortcut', () => {
  const yml = readFileSync('.github/workflows/android-diagnostics-qa.yml', 'utf8');
  assert.doesNotMatch(yml, /preview-preflight\.mjs/);
  assert.match(yml, /d7-main-preview-binding\.json/);
  assert.match(yml, /d7-preview-binding\.json/);
  assert.match(yml, /d9-\$\{dir#src-\}-preview-binding\.json/);
  assert.match(yml, /SECURITY_CJS_PATH="\$dir\/mobile\/poker\/security\.cjs"/);
});

test('parseApksignerCertSha256 reads the CI build-tools V2 Signer format', async () => {
  const { parseApksignerCertSha256 } = await import('../scripts/qa/android-diagnostics-helpers.mjs');
  const hex = 'cd'.repeat(32);
  const out = `Verifies\nNumber of signers: 1\nV2 Signer: certificate DN: C=US, O=Android, CN=Android Debug\nV2 Signer: certificate SHA-256 digest: ${hex}\nV2 Signer: public key SHA-256 digest: ${'ef'.repeat(32)}\n`;
  assert.equal(parseApksignerCertSha256(out), hex);
  assert.equal(parseApksignerCertSha256('Number of signers: 1\n'), '');
});

test('isEmulatorBootedState detects offline/booting vs booted emulator', () => {
  assert.equal(isEmulatorBootedState({ adbState: 'device', bootCompleted: '1', bootAnim: 'stopped' }).ready, true);
  assert.equal(isEmulatorBootedState({ adbState: 'offline', bootCompleted: '1', bootAnim: 'stopped' }).ready, false);
  assert.equal(isEmulatorBootedState({ adbState: 'device', bootCompleted: '', bootAnim: 'running' }).ready, false);
  assert.equal(isEmulatorBootedState({ adbState: 'device', bootCompleted: '0', bootAnim: 'stopped' }).ready, false);
});

test('extractDumpsysComponentStates and findPokerDiagnosticsConsentSkippedInWindow inspect D9 trigger evidence', () => {
  const states = extractDumpsysComponentStates(
    {
      foundPackage: true,
      enabledComponents: [DATATRANSPORT_COMPONENT_NAMES[0]],
      disabledComponents: [DATATRANSPORT_COMPONENT_NAMES[1]],
    },
    [...DATATRANSPORT_COMPONENT_NAMES, 'pl.kcswh.arcadepoker.stage.GateReceiver'],
  );
  assert.equal(states.foundPackage, true);
  assert.equal(states.states[DATATRANSPORT_COMPONENT_NAMES[0]], 'enabled');
  assert.equal(states.states[DATATRANSPORT_COMPONENT_NAMES[1]], 'disabled');
  assert.equal(states.states['pl.kcswh.arcadepoker.stage.GateReceiver'], 'default');

  const logText = [
    '12-01 23:00:00.100 I/PokerDiagnostics( 4100): consent=true firebase=initialized',
    '12-01 23:00:05.200 I/PokerDiagnostics( 8210): consent=false firebase=skipped token=deadbeefcafebabe1234',
    '12-01 23:00:05.300 D/OtherTag( 8210): ignored',
  ].join('\n');

  const skippedOnlyOld = findPokerDiagnosticsConsentSkippedInWindow(logText, ['4100'], ['4100']);
  assert.equal(skippedOnlyOld.foundConsentSkipped, false);

  const skippedNewPid = findPokerDiagnosticsConsentSkippedInWindow(logText, ['8210'], ['4100']);
  assert.equal(skippedNewPid.foundConsentSkipped, true);
  assert.deepEqual(skippedNewPid.consentSkippedPids, ['8210']);
  assert.deepEqual(skippedNewPid.pidsSeen, ['4100', '8210']);
  assert.equal(skippedNewPid.lines.length, 2);
});

test('formatT014SummaryMarkdown renders redacted D7 legacy inventory and D9 trigger evidence', () => {
  const md = formatT014SummaryMarkdown({
    title: 'Test Summary',
    overallStatus: 'FAIL',
    t014Pr: '1412',
    t014Sha: TEST_SHA,
    checks: [],
    d7Evidence: {
      mainLegacyInventory: ['shared_prefs/com.google.firebase.crashlytics.xml', 'files/f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6/open'],
      mainLegacyForbidden: ['shared_prefs/com.google.firebase.crashlytics.xml'],
      beforeSysRemaining: ['files/com.google.firebase.crashlytics.settings.json'],
      afterSysRemaining: ['files/com.google.firebase.crashlytics.settings.json'],
      afterColdRemaining: [],
    },
    d9TriggerEvidence: {
      diagnosis: 'app_bug_components_enabled_after_consent_skipped',
      wasRunningBeforeTrigger: false,
      allPidsBefore: [],
      observedNewPids: ['8210'],
      jobsFound: 1,
      jobRunOutputs: [{ jobId: '42', ok: true, output: 'Running job' }],
      broadcastOk: true,
      beforeStates: { [DATATRANSPORT_COMPONENT_NAMES[0]]: 'enabled' },
      afterStates: { [DATATRANSPORT_COMPONENT_NAMES[0]]: 'enabled' },
      foundConsentSkipped: true,
      consentSkippedPids: ['8210'],
      pokerDiagnosticsLines: ['12-01 23:00:05.200 I/PokerDiagnostics( 8210): consent=false firebase=skipped'],
    },
  });
  assert.match(md, /### D7 Legacy File Cleanup Evidence \(Redacted\)/);
  assert.match(md, /com\.google\.firebase\.crashlytics\.settings\.json/);
  assert.doesNotMatch(md, /f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6/);
  assert.match(md, /### D9 Upgrade \+ System Trigger Evidence \(Redacted\)/);
  assert.match(md, /app_bug_components_enabled_after_consent_skipped/);
  assert.match(md, /consent=false firebase=skipped/);
});

test('parseQaScenarios validates comma-separated subsets, keeps all excluding historical ab/c, and rejects unknown names', () => {
  assert.deepEqual(T014_QA_SCENARIOS, ['core', 'withdrawal', 'd7', 'd8', 'd9']);
  assert.deepEqual(HISTORICAL_QA_SCENARIOS, ['ab', 'c']);
  assert.deepEqual(VALID_QA_SCENARIOS, ['core', 'withdrawal', 'd7', 'd8', 'd9', 'ab', 'c']);

  const allParsed = parseQaScenarios('all');
  assert.deepEqual(allParsed.normalized, ['core', 'withdrawal', 'd7', 'd8', 'd9']);
  assert.deepEqual(allParsed.unselected, ['ab', 'c']);
  assert.equal(allParsed.selected.ab, false);
  assert.equal(allParsed.selected.c, false);

  const emptyDefault = parseQaScenarios('');
  assert.deepEqual(emptyDefault.normalized, ['core', 'withdrawal', 'd7', 'd8', 'd9']);

  const single = parseQaScenarios('D8');
  assert.deepEqual(single.normalized, ['d8']);
  assert.equal(single.selected.d8, true);
  assert.equal(single.selected.core, false);
  assert.equal(single.selected.ab, false);

  const subset = parseQaScenarios('core, d9');
  assert.deepEqual(subset.normalized, ['core', 'd9']);
  assert.deepEqual(subset.unselected, ['withdrawal', 'd7', 'd8', 'ab', 'c']);

  const historical = parseQaScenarios('ab,c');
  assert.deepEqual(historical.normalized, ['ab', 'c']);
  assert.deepEqual(historical.unselected, ['core', 'withdrawal', 'd7', 'd8', 'd9']);

  const combined = parseQaScenarios('all,ab');
  assert.deepEqual(combined.normalized, ['core', 'withdrawal', 'd7', 'd8', 'd9', 'ab']);

  assert.throws(() => parseQaScenarios('unknown'), /Unknown QA scenario\(s\): unknown/);
  assert.throws(() => parseQaScenarios('d8,bogus'), /Unknown QA scenario\(s\): bogus/);
  assert.throws(() => parseQaScenarios('core,'), /empty scenario entry/);
  assert.throws(() => parseQaScenarios(',,'), /empty scenario entry/);
});

test('evaluateQaRunSummary and summary formatters report unselected scenarios as NOT SELECTED and fail closed', () => {
  const passD8 = evaluateQaRunSummary({
    scenariosInput: 'd8',
    t014Pr: '1426',
    jobResults: {
      't014-d8-production-qa': { result: 'success' },
      't014-consent-core-qa': { result: 'skipped' },
    },
  });
  assert.equal(passD8.overallStatus, 'PASS');
  const byScenarioD8 = Object.fromEntries(passD8.rows.map((r) => [r.scenario, r]));
  assert.equal(byScenarioD8.d8.status, 'PASS');
  assert.equal(byScenarioD8.core.status, 'NOT SELECTED');
  assert.equal(byScenarioD8.withdrawal.status, 'NOT SELECTED');
  assert.equal(byScenarioD8.d7.status, 'NOT SELECTED');
  assert.equal(byScenarioD8.d9.status, 'NOT SELECTED');
  assert.equal(byScenarioD8.ab.status, 'NOT SELECTED');
  assert.equal(byScenarioD8.c.status, 'NOT SELECTED');

  const md = formatQaScenarioOverviewMarkdown(passD8);
  assert.match(md, /\| `d8` \| yes \| `t014-d8-production-qa` \| \*\*PASS\*\* \|/);
  assert.match(md, /\| `core` \| no \| `t014-consent-core-qa` \| \*\*NOT SELECTED\*\* \|/);
  assert.doesNotMatch(md, /`core`[^\n]*\*\*PASS\*\*/);

  // Selected withdrawal-b skipped due to withdrawal-a failure must fail closed, never PASS.
  const failedWithdrawal = evaluateQaRunSummary({
    scenariosInput: 'withdrawal',
    t014Pr: '1426',
    jobResults: {
      't014-withdrawal-a-qa': { result: 'failure' },
      't014-withdrawal-b-qa': { result: 'skipped' },
    },
  });
  assert.equal(failedWithdrawal.overallStatus, 'FAIL');
  assert.equal(failedWithdrawal.rows.find((r) => r.scenario === 'withdrawal').status, 'FAIL');

  // All selected but t014Pr=0 -> NOT_RUN, never PASS.
  const noPr = evaluateQaRunSummary({
    scenariosInput: 'all',
    t014Pr: '0',
    jobResults: {},
  });
  assert.equal(noPr.overallStatus, 'INCOMPLETE');
  assert.ok(noPr.rows.filter((r) => r.selected).every((r) => r.status === 'NOT_RUN'));

  const perJobMd = formatT014SummaryMarkdown({
    title: 'D8 Summary',
    overallStatus: 'PASS',
    t014Pr: '1426',
    t014Sha: TEST_SHA,
    checks: [],
    scenarioSelection: parseQaScenarios('d8'),
  });
  assert.match(perJobMd, /### Scenario Selection/);
  assert.match(perJobMd, /`core`: \*\*NOT SELECTED\*\*/);
});

test('android-diagnostics-qa workflow supports scenario selection, Gradle/AVD/tshark caches, and 429 retry', () => {
  const yml = readFileSync('.github/workflows/android-diagnostics-qa.yml', 'utf8');
  assert.match(yml, /^\s*scenarios:\s*\n[\s\S]*?default:\s*'all'/m);
  assert.match(yml, /resolve-scenarios:[\s\S]*?node scripts\/qa\/android-diagnostics-qa\.mjs resolve-scenarios/);
  assert.match(yml, /qa-summary:[\s\S]*?if:\s*\$\{\{\s*always\(\) && github\.event_name == 'workflow_dispatch' && needs\.resolve-scenarios\.result == 'success'\s*\}\}/);

  // Every scenario job is gated on resolve-scenarios output.
  for (const [job, outputKey] of [
    ['diagnostics-qa', 'run_ab'],
    ['consent-gating-qa', 'run_c'],
    ['t014-consent-core-qa', 'run_core'],
    ['t014-withdrawal-a-qa', 'run_withdrawal'],
    ['t014-withdrawal-b-qa', 'run_withdrawal'],
    ['t014-d7-upgrade-qa', 'run_d7'],
    ['t014-d8-production-qa', 'run_d8'],
    ['t014-d9-build', 'run_d9'],
    ['t014-d9-qa', 'run_d9'],
  ]) {
    const jobSection = yml.match(new RegExp(`^  ${job}:[\\s\\S]*?(?=^  [a-z0-9-]+:|\\Z)`, 'm'));
    assert.ok(jobSection, `Missing job ${job}`);
    assert.match(jobSection[0], new RegExp(`needs\\.resolve-scenarios\\.outputs\\.${outputKey} == 'true'`));
  }

  // Parallel consent jobs: withdrawal-a/b depend only on resolve-scenarios; d9-qa depends on resolve-scenarios + d9-build.
  assert.match(yml, /t014-withdrawal-a-qa:\n    needs: \[resolve-scenarios\]/);
  assert.match(yml, /t014-withdrawal-b-qa:\n    needs: \[resolve-scenarios\]/);
  assert.match(yml, /t014-d9-qa:\n    needs: \[resolve-scenarios, t014-d9-build\]/);
  assert.doesNotMatch(yml, /needs\.t014-consent-core-qa\.result/);
  assert.doesNotMatch(yml, /needs\.t014-withdrawal-a-qa\.result/);
  assert.doesNotMatch(yml, /needs\.t014-withdrawal-b-qa\.result/);

  // Gradle cache and bounded 3-attempt retry across D7, D8, D9 builds.
  assert.equal((yml.match(/~\/\.gradle\/caches/g) || []).length, 3);
  assert.equal((yml.match(/~\/\.gradle\/wrapper/g) || []).length, 3);
  assert.equal((yml.match(/run_gradle_with_retry\(\)/g) || []).length, 3);

  // AVD snapshot cache + cache-creation steps + -no-snapshot-save + preserved -tcpdump.
  assert.equal((yml.match(/~\/\.android\/avd\/\*/g) || []).length, 8);
  assert.equal((yml.match(/if:.*steps\.avd_cache\.outputs\.cache-hit != 'true'/g) || []).length, 8);
  assert.equal((yml.match(/-no-snapshot-save\b/g) || []).length, 9);
  assert.equal((yml.match(/-tcpdump \$\{\{ runner\.temp \}\}\//g) || []).length, 9);
  assert.equal((yml.match(/tshark-ubuntu-24\.04-v1/g) || []).length, 8);
  assert.equal(Object.keys(QA_SCENARIO_JOBS).length, 7);

  // Stage 2 parallel per-job QA_RUN_MARKER env vars and D7 main_found gating.
  for (const marker of ['core', 'withdrawal-a', 'withdrawal-b', 'd9']) {
    assert.equal((yml.match(new RegExp(`QA_RUN_MARKER: \\$\\{\\{ github\\.run_id \\}\\}-${marker}\\b`, 'g')) || []).length, 3);
  }
  assert.match(yml, /MAIN_FOUND: \$\{\{ steps\.resolve\.outputs\.main_found \}\}/);
  assert.match(yml, /MAIN_REASON: \$\{\{ steps\.resolve\.outputs\.main_reason \}\}/);
  assert.match(yml, /MAIN_HEAD_SHA: \$\{\{ steps\.resolve\.outputs\.main_head_sha \}\}/);

  // android-poc.yml adds isolated Gradle cache in debug-apk without altering signing or preview logic.
  const pocYml = readFileSync('.github/workflows/android-poc.yml', 'utf8');
  assert.match(pocYml, /~\/\.gradle\/caches/);
  assert.match(pocYml, /~\/\.gradle\/wrapper/);
  assert.match(pocYml, /sign-stage-aab:[\s\S]*?environment:\s*android-stage-signing/);
});

test('Stage 2 qa_run marker validation, console isolation, D8 CDP prompt check, and D7 walkback work fail-closed', async () => {
  assert.deepEqual(STAGE_ALLOWED_CUSTOM_KEYS, ['channel', 'source_sha', 'code', 'stage', 'js_file', 'js_line', 'qa_run']);
  assert.equal(isValidQaRunMarker('47070001-withdrawal-a'), true);
  assert.equal(isValidQaRunMarker('UPPER'), false);
  assert.equal(isValidQaRunMarker('bad_underscore'), false);
  assert.equal(isValidQaRunMarker('a'.repeat(41)), false);

  // qa_run is rejected unless allowStageQaRun=true AND channel is stage.
  const nonStageQaRun = validateCustomKeys({ channel: ['stage'], source_sha: [TEST_SHA], qa_run: ['47070001-core'] }, TEST_SHA);
  assert.equal(nonStageQaRun.ok, false);
  assert.deepEqual(nonStageQaRun.disallowedKeys, ['qa_run']);

  const prodChannelQaRun = validateCustomKeys(
    { channel: ['production'], source_sha: [TEST_SHA], qa_run: ['47070001-core'] },
    TEST_SHA,
    { allowStageQaRun: true, expectedRunMarker: '47070001-core' },
  );
  assert.equal(prodChannelQaRun.ok, false);
  assert.equal(prodChannelQaRun.channelOk, false);
  assert.deepEqual(prodChannelQaRun.disallowedKeys, ['qa_run']);

  const stageQaRunOk = validateCustomKeys(
    { channel: ['stage'], source_sha: [TEST_SHA], qa_run: ['47070001-core'] },
    TEST_SHA,
    { allowStageQaRun: true, expectedRunMarker: '47070001-core' },
  );
  assert.equal(stageQaRunOk.ok, true);
  assert.equal(stageQaRunOk.runMarkerOk, true);

  const stageQaRunMismatch = validateCustomKeys(
    { channel: ['stage'], source_sha: [TEST_SHA], qa_run: ['47070001-other'] },
    TEST_SHA,
    { allowStageQaRun: true, expectedRunMarker: '47070001-core' },
  );
  assert.equal(stageQaRunMismatch.ok, false);
  assert.equal(stageQaRunMismatch.runMarkerOk, false);

  assert.equal(checkPackagedBundleForStageQaHook({ 'mobile/diagnostics.js': 'PokerDiagnosticsQa.setRunMarker("x")' }).ok, false);

  // Console window filters by source_sha + qa_run and counts ignored events separately.
  const issuesById = new Map([
    ['iss_fatal', { id: 'iss_fatal', title: 'CrashedByAdbException', errorType: 'FATAL' }],
    ['iss_nf', { id: 'iss_nf', title: 'PokerDiagnostic.selftest', errorType: 'NON_FATAL' }],
  ]);
  const baseMs = Date.parse('2026-12-02T10:00:00.000Z');
  const markerWin = evaluateT014ConsoleWindow({
    events: [
      { issueId: 'iss_nf', eventTime: new Date(baseMs + 1000).toISOString(), customKeys: { channel: 'stage', source_sha: TEST_SHA } },
      { issueId: 'iss_nf', eventTime: new Date(baseMs + 2000).toISOString(), customKeys: { channel: 'stage', source_sha: TEST_SHA, qa_run: '47070001-d9', code: 'selftest', stage: 'handled' } },
      { issueId: 'iss_fatal', eventTime: new Date(baseMs + 3000).toISOString(), customKeys: { channel: 'stage', source_sha: TEST_SHA, qa_run: '47070001-core' }, exceptions: [{ type: 'CrashedByAdbException' }] },
      { issueId: 'iss_nf', eventTime: new Date(baseMs + 4000).toISOString(), customKeys: { channel: 'stage', source_sha: TEST_SHA, qa_run: '47070001-core', code: 'selftest', stage: 'handled' } },
    ],
    issuesById,
    windowStartMs: baseMs,
    windowEndMs: baseMs + 10_000,
    expectedSha: TEST_SHA,
    expectedRunMarker: '47070001-core',
  });
  assert.equal(markerWin.totalEventCount, 2);
  assert.equal(markerWin.postCutoff.crashedByAdbFatalCount, 1);
  assert.equal(markerWin.postCutoff.selftestHandledCount, 1);
  assert.equal(markerWin.keyValidation.ok, true);
  assert.deepEqual(markerWin.ignoredEvents, { missingMarkerCount: 1, otherMarkerCount: 1 });

  // verifyLiveNetlifyPreview verifies build-info + stage-context-receipt.json fail-closed.
  const headA = 'a'.repeat(40);
  const deployId = 'b'.repeat(24);
  const mockFetchOk = async (url) => {
    if (url.includes('build-info.js')) {
      return {
        ok: true,
        text: async () => `window.BUILD_INFO = ${JSON.stringify({
          commitHash: headA,
          context: 'deploy-preview',
          reviewId: 1420,
          siteName: 'playkcswh',
          deployUrl: 'https://deploy-preview-1420--playkcswh.netlify.app',
          deployId,
        })};`,
      };
    }
    return { ok: true, json: async () => ({ sourceSha: headA, deployId }) };
  };
  const liveOk = await verifyLiveNetlifyPreview({ prNumber: 1420, headSha: headA, fetchFn: mockFetchOk });
  assert.equal(liveOk.ok, true);
  const liveExpired = await verifyLiveNetlifyPreview({
    prNumber: 1420,
    headSha: headA,
    fetchFn: async () => ({ ok: false, status: 404 }),
  });
  assert.equal(liveExpired.ok, false);
  assert.equal(liveExpired.reason, 'build_info_http_404');

  // selectNewestMainPreviewCommit walks back over main commits and returns NOT_RUN payload when none is live.
  const mainCommits = ['1'.repeat(40), '2'.repeat(40), '3'.repeat(40)];
  const walked = await selectNewestMainPreviewCommit({
    commits: mainCommits,
    mergeBaseSha: '4'.repeat(40),
    resolveCommitPreview: async (sha) => (sha === '3'.repeat(40)
      ? { prNumber: 1419, headSha: 'c'.repeat(40), checkoutRef: '3'.repeat(40) }
      : { prNumber: 1421, headSha: 'd'.repeat(40), checkoutRef: '1'.repeat(40) }),
    verifyLivePreview: async ({ prNumber }) => ({ ok: prNumber === 1419 }),
  });
  assert.equal(walked.found, true);
  assert.equal(walked.mainHeadSha, '1'.repeat(40));
  assert.equal(walked.mainSha, '3'.repeat(40));
  assert.equal(walked.mainPr, 1419);
  assert.equal(walked.walkedBackCommits, 2);

  const noneLive = await selectNewestMainPreviewCommit({
    commits: mainCommits,
    resolveCommitPreview: async () => ({ prNumber: 1421, headSha: 'd'.repeat(40), checkoutRef: '1'.repeat(40) }),
    verifyLivePreview: async () => ({ ok: false }),
  });
  assert.equal(noneLive.found, false);
  assert.match(noneLive.reason, /across 3 recent main commit/);

  const notRunMd = formatT014SummaryMarkdown({
    title: 'D7',
    overallStatus: 'NOT_RUN',
    t014Pr: '1426',
    t014Sha: TEST_SHA,
    mainFound: false,
    mainHeadSha: '1'.repeat(40),
    mainReason: noneLive.reason,
    checks: [],
  });
  assert.match(notRunMd, /\*\*Overall Status\*\*: \*\*NOT_RUN\*\*/);
  assert.match(notRunMd, /Main Preview Status\*\*: \*\*NOT_RUN\*\*/);

  // Harness checks D8 static enabled='true', D8 prompt via CDP diagnosticsConsentDialog.open, and #1427 consent screen selectors.
  const qaScript = readFileSync('scripts/qa/android-diagnostics-qa.mjs', 'utf8');
  assert.match(qaScript, /manifest\.pokerDiagnosticsEnabled !== 'true'/);
  assert.match(qaScript, /document\.getElementById\('diagnosticsConsentDialog'\)/);
  assert.match(qaScript, /document\.getElementById\('consentAcceptAll'\)/);
  assert.match(qaScript, /document\.getElementById\('consentRejectAll'\)/);
  assert.match(qaScript, /document\.getElementById\('consentSave'\)/);
  assert.match(qaScript, /document\.getElementById\('privacyRowCrash'\)/);
  assert.match(qaScript, /open:\s*Boolean\(dlg && dlg\.open\)/);
  assert.doesNotMatch(qaScript, /findUiNodeByLabel\(uiNodes, 'I agree'\)/);
});

test('Fix 1 & 2: D8 preflight/AVD cache consistency and D7 oldBuildMode manifest detection + verify fail-closed', () => {
  // Fix 1: t014-d8-production-qa must NOT gate tshark_cache or preflight on main_found;
  // every AVD cache key encodes full AVD config and matches creation + test steps.
  const yml = readFileSync('.github/workflows/android-diagnostics-qa.yml', 'utf8');
  const d8Job = yml.match(/^  t014-d8-production-qa:[\s\S]*?(?=^  [a-z0-9-]+:|\Z)/m);
  assert.ok(d8Job, 'Missing t014-d8-production-qa job');
  assert.doesNotMatch(d8Job[0], /main_found/);
  assert.match(d8Job[0], /id:\s*preflight[\s\S]*?\/dev\/kvm/);
  assert.equal((yml.match(/key:\s*avd-v2-api34-default-x86_64-pixel6-c\$\{\{\s*steps\.preflight\.outputs\.emulator_cores\s*\}\}-r4096M-d6000M-anim1-swangle-nowifi-(?:qa_ab|qa_consent_gate|qa_t014_shared)/g) || []).length, 8);
  assert.equal((yml.match(/^\s*ram-size:\s*4096M\s*$/gm) || []).length, 17);
  assert.equal((yml.match(/^\s*disk-size:\s*6000M\s*$/gm) || []).length, 17);
  assert.equal((yml.match(/^\s*disable-animations:\s*true\s*$/gm) || []).length, 17);
  assert.equal((yml.match(/^\s*force-avd-creation:\s*false\s*$/gm) || []).length, 17);

  // Fix 2: detectD7OldBuildMode classifies XML & aapt2 manifests and fails closed on invalid input.
  const legacyXml = '<manifest package="pl.kcswh.arcadepoker.stage"><application><provider android:name="com.google.firebase.provider.FirebaseInitProvider" /></application></manifest>';
  const legacyAapt2 = 'E: manifest (line=1)\n  E: application (line=2)\n    E: provider (line=3)\n      A: android:name="com.google.firebase.provider.FirebaseInitProvider"';
  const gatedXml = '<manifest package="pl.kcswh.arcadepoker.stage"><application><activity android:name=".MainActivity"/></application></manifest>';
  const gatedAapt2 = 'E: manifest (line=1)\n  E: application (line=2)\n    E: activity (line=3)';

  assert.deepEqual(
    { determinable: detectD7OldBuildMode(legacyXml).determinable, mode: detectD7OldBuildMode(legacyXml).mode },
    { determinable: true, mode: 'legacy' },
  );
  assert.deepEqual(
    { determinable: detectD7OldBuildMode(legacyAapt2).determinable, mode: detectD7OldBuildMode(legacyAapt2).mode },
    { determinable: true, mode: 'legacy' },
  );
  assert.deepEqual(
    { determinable: detectD7OldBuildMode(gatedXml).determinable, mode: detectD7OldBuildMode(gatedXml).mode },
    { determinable: true, mode: 'gated' },
  );
  assert.deepEqual(
    { determinable: detectD7OldBuildMode(gatedAapt2).determinable, mode: detectD7OldBuildMode(gatedAapt2).mode },
    { determinable: true, mode: 'gated' },
  );
  for (const badManifest of ['', '   ', '<manifest package="x"/>', 'random-error-text']) {
    const res = detectD7OldBuildMode(badManifest);
    assert.equal(res.determinable, false);
    assert.equal(res.mode, 'unknown');
  }

  // Gated check set requires all gated checks (never passes with missing checks).
  assert.ok(EXPECTED_T014_D7_GATED_CHECK_IDS.includes('d7_gated_pre_upgrade_clean'));
  assert.ok(EXPECTED_T014_D7_GATED_CHECK_IDS.includes('d7_gated_upgrade_preserves_unset'));
  assert.ok(EXPECTED_T014_D7_GATED_CHECK_IDS.includes('d7_gated_upgrade_preserves_denied'));
  assert.ok(EXPECTED_T014_D7_GATED_CHECK_IDS.includes('d7_pre_no_diagnostics_network'));
  assert.ok(EXPECTED_T014_D7_GATED_CHECK_IDS.includes('d7_no_diagnostics_network'));
  const gatedAllPass = EXPECTED_T014_D7_GATED_CHECK_IDS.map((id) => ({ id, phase: 'D7', name: id, status: 'PASS', details: 'ok' }));
  assert.equal(evaluateOverallStatus(gatedAllPass, EXPECTED_T014_D7_GATED_CHECK_IDS), 'PASS');
  assert.notEqual(
    evaluateOverallStatus(gatedAllPass.filter((c) => c.id !== 'd7_gated_upgrade_preserves_denied'), EXPECTED_T014_D7_GATED_CHECK_IDS),
    'PASS',
  );

  // Markdown renders oldBuildMode cleanly for legacy, gated, and unknown.
  const gatedMd = formatT014SummaryMarkdown({
    title: 'D7',
    overallStatus: 'PASS',
    t014Pr: '1430',
    t014Sha: TEST_SHA,
    mainSha: TEST_SHA,
    oldBuildMode: 'gated',
    oldBuildModeReason: 'firebase_init_provider_absent',
    checks: [],
  });
  assert.match(gatedMd, /`oldBuildMode=gated` \(firebase_init_provider_absent\)/);

  // verify-t014-d7 fails closed with NOT_RUN (non-zero exit) when oldBuildMode cannot be determined.
  const tmpDir = mkdtempSync(path.join(os.tmpdir(), 'qa-d7-mode-test-'));
  try {
    writeFileSync(
      path.join(tmpDir, 't014-d7-emulator.json'),
      JSON.stringify({
        t014Pr: '1430',
        t014Sha: TEST_SHA,
        mainSha: TEST_SHA,
        oldBuildMode: 'unknown',
        oldBuildModeReason: 'unparseable_manifest',
        executionCompleted: false,
        checks: [{ id: 'd7_same_debug_signature', phase: 'D7', name: 'sig', status: 'PASS', details: 'ok' }],
        windows: {},
        routeDevByWindow: {},
        pcapMarkers: [],
      }),
    );
    let exitedNonZero = false;
    try {
      execFileSync('node', ['scripts/qa/android-diagnostics-qa.mjs', 'verify-t014-d7'], {
        env: { ...process.env, QA_OUT_DIR: tmpDir, MAIN_FOUND: 'true', MAIN_SHA: TEST_SHA, T014_PR: '1430', T014_SHA: TEST_SHA },
        stdio: 'pipe',
      });
    } catch {
      exitedNonZero = true;
    }
    assert.equal(exitedNonZero, true);
    const written = JSON.parse(readFileSync(path.join(tmpDir, 'summary.json'), 'utf8'));
    assert.equal(written.overallStatus, 'NOT_RUN');
    assert.equal(written.oldBuildMode, 'unknown');
    assert.ok(written.checks.some((c) => c.id === 'd7_old_build_mode_undetermined' && c.status === 'NOT_RUN'));
  } finally {
    rmSync(tmpDir, { recursive: true, force: true });
  }
});
