import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  ALLOWED_CUSTOM_KEYS,
  assertNoCrashlyticsReports,
  assertPendingOfflineReports,
  extractHostsFromCaptureText,
  findUiNodeByLabel,
  isDiagnosticsHost,
  parseAppFilesListing,
  parseUiAutomatorNodes,
  selectLatestArtifactRun,
  validateCustomKeys,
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
});
