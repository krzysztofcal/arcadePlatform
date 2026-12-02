import { createSign } from 'node:crypto';

export const ALLOWED_CUSTOM_KEYS = Object.freeze([
  'channel',
  'source_sha',
  'code',
  'stage',
  'js_file',
  'js_line',
]);

const ALLOWED_KEY_SET = new Set(ALLOWED_CUSTOM_KEYS);

export const DIAGNOSTICS_HOST_PATTERNS = Object.freeze([
  /crashlytics/i,
  /firebaseinstallations\.googleapis\.com/i,
  /firebaselogging/i,
  /firebase-settings\.crashlytics\.com/i,
  /firebase-settings/i,
  /app-measurement/i,
]);

export const UPLOAD_HOST_PATTERNS = Object.freeze([
  /crashlytics/i,
  /firebaseinstallations\.googleapis\.com/i,
]);

export const EXPECTED_NON_FATAL_CODES = Object.freeze([
  'selftest:handled',
  'js_uncaught:window',
  'js_unhandled_rejection:window',
]);

export const EXPECTED_TEST_A_CHECK_IDS = Object.freeze([
  'a_install_launch',
  'a_selftest_trigger',
  'a_crash_relaunch',
  'a_no_report_files',
  'a_network_verified',
  'a_no_diagnostics_network',
]);

export const EXPECTED_TEST_B_CHECK_IDS = Object.freeze([
  'b_install_cold_start',
  'b_offline_selftest_crash',
  'b_offline_pending_reports',
  'b_offline_custom_keys_allowlist',
  'b_offline_no_pii',
  'b_offline_expected_codes',
  'b_offline_maintained',
  'b_offline_no_network',
  'b_online_reports_drained',
  'b_online_network_verified',
  'b_online_upload_network',
]);

export const EXPECTED_CONSOLE_CHECK_IDS = Object.freeze([
  'console_fatal',
  'console_nonfatals',
  'console_keys_allowlist',
  'console_no_pii',
]);

export const EXPECTED_ALL_CHECK_IDS = Object.freeze([
  ...EXPECTED_TEST_A_CHECK_IDS,
  ...EXPECTED_TEST_B_CHECK_IDS,
  ...EXPECTED_CONSOLE_CHECK_IDS,
]);

export const EXPECTED_TEST_C_CHECK_IDS = Object.freeze([
  'c_static_no_firebase_init_provider',
  'c_pre_install_consent_false',
  'c_pre_selftest_crash_relaunch',
  'c_pre_no_forbidden_files',
  'c_pre_logcat_skipped',
  'c_pre_network_verified',
  'c_pre_no_diagnostics_network',
  'c_post_set_consent_true',
  'c_post_files_present',
  'c_post_selftest_crash_relaunch',
  'c_post_logcat_initialized',
  'c_post_upload_network',
]);

export const EXPECTED_CONSOLE_C_CHECK_IDS = Object.freeze([
  'console_c_zero_pre_events',
  'console_c_fatal',
  'console_c_nonfatal',
  'console_c_keys_allowlist',
  'console_c_no_pii',
]);

export const EXPECTED_ALL_TEST_C_CHECK_IDS = Object.freeze([
  ...EXPECTED_TEST_C_CHECK_IDS,
  ...EXPECTED_CONSOLE_C_CHECK_IDS,
]);

export const INFO_ALLOWED_CHECK_IDS = new Set([
  'b_offline_pending_reports',
  'b_offline_expected_codes',
  'b_offline_custom_keys_allowlist',
  'b_offline_no_pii',
  'c_post_upload_network',
]);

export const DEPENDENT_CHECK_IDS = new Set([
  'a_no_report_files',
  'a_network_verified',
  'a_no_diagnostics_network',
  'b_offline_pending_reports',
  'b_offline_custom_keys_allowlist',
  'b_offline_no_pii',
  'b_offline_expected_codes',
  'b_offline_maintained',
  'b_offline_no_network',
  'b_online_reports_drained',
  'b_online_network_verified',
  'b_online_upload_network',
  ...EXPECTED_CONSOLE_CHECK_IDS,
  'c_pre_no_forbidden_files',
  'c_pre_logcat_skipped',
  'c_pre_network_verified',
  'c_pre_no_diagnostics_network',
  'c_post_set_consent_true',
  'c_post_files_present',
  'c_post_selftest_crash_relaunch',
  'c_post_logcat_initialized',
  'c_post_upload_network',
  ...EXPECTED_CONSOLE_C_CHECK_IDS,
]);

const LOGCAT_DIAGNOSTIC_RE = /(?:FATAL|AndroidRuntime|lowmemorykiller|lmkd|Watchdog|qemu|crash)/i;
const CRASH_WINDOW_LOGCAT_RE = /(?:AndroidRuntime|FirebaseCrashlytics|CrashedByAdb|RemoteServiceException|am_crash|ActivityManager:\s*Process\s+pl\.kcswh)/;
const SDK_LIFECYCLE_LOGCAT_RE = /(?:FirebaseInstallations|FirebaseCrashlytics|FirebaseSessions)/;

const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;
const JWT_RE = /\beyJ[A-Za-z0-9_-]{8,}/;
const URL_RE = /https?:\/\//i;
const SELFTEST_MESSAGE_RE = /Diagnostics self-test/i;
const IPV4_LITERAL_RE = /^\d{1,3}(?:\.\d{1,3}){3}$/;
const LOCAL_HOST_SUFFIX_RE = /\.(?:local|localdomain|localhost|lan|home|internal)$/i;

export function normalizeHostname(raw) {
  if (typeof raw !== 'string') return '';
  const cleaned = raw.trim().replace(/\.+$/, '').toLowerCase();
  if (!cleaned || !/^[a-z0-9.-]+$/.test(cleaned)) return '';
  return cleaned;
}

export function isDiagnosticsHost(hostname) {
  const host = normalizeHostname(hostname);
  if (!host) return false;
  return DIAGNOSTICS_HOST_PATTERNS.some((re) => re.test(host));
}

export function isUploadHost(hostname) {
  const host = normalizeHostname(hostname);
  if (!host) return false;
  return UPLOAD_HOST_PATTERNS.some((re) => re.test(host));
}

export function isInternetHost(hostname) {
  const host = normalizeHostname(hostname);
  if (!host || host === 'localhost' || !host.includes('.')) return false;
  if (IPV4_LITERAL_RE.test(host) || LOCAL_HOST_SUFFIX_RE.test(host)) return false;
  return true;
}

export function getNonDiagnosticsInternetHosts(hostCounts) {
  const out = {};
  for (const [host, count] of Object.entries(hostCounts || {})) {
    const clean = normalizeHostname(host);
    if (!clean) continue;
    if (isInternetHost(clean) && !isDiagnosticsHost(clean)) {
      out[clean] = (out[clean] || 0) + (Number(count) || 0);
    }
  }
  return out;
}

function formatHostCountsInline(hostCounts) {
  const entries = Object.entries(hostCounts || {});
  return entries.map(([h, c]) => `${h}:${c}`).join(',') || 'none';
}

export function parseDefaultRouteDev(ipRouteGetOutput) {
  const match = String(ipRouteGetOutput || '').match(/\bdev\s+([^\s]+)/);
  return match ? match[1] : '';
}

export function isOfflineRouteAndDnsDown({ routeOutput = '', routeOk = false, dnsOutput = '', dnsOk = false }) {
  const routeDev = routeOk ? parseDefaultRouteDev(routeOutput) : '';
  const dnsResolved = Boolean(dnsOk) || /PING\s+\S+\s+\([0-9a-f.:]+\)/i.test(String(dnsOutput || ''));
  return !routeDev && !dnsResolved;
}

function formatHostTimestampOffsets(host, offsetsMap) {
  const list = offsetsMap?.[host];
  if (!Array.isArray(list) || list.length === 0) return host;
  const shown = list.slice(0, 5).map((s) => `${s >= 0 ? '+' : ''}${s.toFixed(2)}s`).join(', ');
  const suffix = list.length > 5 ? `, +${list.length - 5} more` : '';
  return `${host} (${shown}${suffix})`;
}

function evaluatePreConsentNetworkWindowChecks({
  hostSummary,
  hostSummaryByWindow = {},
  routeDevByWindow = {},
  executionCompleted = false,
  coldStartWindowKey,
  relaunchWindowKey,
  phase,
  networkCheckId,
  networkCheckName,
  noDiagCheckId,
  noDiagCheckName,
}) {
  const diagnosticsHostsByWindow = {};
  const internetHostsByWindow = {};
  for (const [winKey, summary] of Object.entries(hostSummaryByWindow)) {
    diagnosticsHostsByWindow[winKey] = summary?.diagnosticsHosts || {};
    internetHostsByWindow[winKey] = getNonDiagnosticsInternetHosts(summary?.hostCounts || {});
  }

  const checks = [];
  if (!executionCompleted) {
    return { checks, diagnosticsHostsByWindow, internetHostsByWindow, routeDevByWindow, networkVerified: false };
  }

  const winColdInternet = internetHostsByWindow[coldStartWindowKey] || {};
  const winRelaunchInternet = internetHostsByWindow[relaunchWindowKey] || {};
  const hasColdInternet = Object.keys(winColdInternet).length > 0;
  const hasRelaunchInternet = Object.keys(winRelaunchInternet).length > 0;
  const wlan0Windows = Object.entries(routeDevByWindow || {})
    .filter(([, dev]) => dev === 'wlan0')
    .map(([win]) => win);
  const routeSummary = Object.entries(routeDevByWindow || {})
    .map(([win, dev]) => `${win}=${dev || 'none'}`)
    .join(', ');
  const networkVerified = hasColdInternet && hasRelaunchInternet && wlan0Windows.length === 0;

  checks.push({
    id: networkCheckId,
    phase,
    name: networkCheckName,
    status: networkVerified ? 'PASS' : 'FAIL',
    details: networkVerified
      ? `win(${coldStartWindowKey})=[${formatHostCountsInline(winColdInternet)}]; win(${relaunchWindowKey})=[${formatHostCountsInline(winRelaunchInternet)}]${routeSummary ? `; routes: ${routeSummary}` : ''}`
      : `network_not_verified: ${wlan0Windows.length > 0 ? `wlan0 default route in [${wlan0Windows.join(', ')}]` : 'missing non-diagnostics internet host'} (win(${coldStartWindowKey})=${formatHostCountsInline(winColdInternet)}, win(${relaunchWindowKey})=${formatHostCountsInline(winRelaunchInternet)}${routeSummary ? `, routes: ${routeSummary}` : ''}; all=[${Object.keys(hostSummary?.hostCounts || {}).join(', ') || 'none'}])`,
  });

  const foundDiag = Object.keys(hostSummary?.diagnosticsHosts || {});
  const windowSummary = Object.entries(diagnosticsHostsByWindow)
    .map(([k, hosts]) => {
      const entries = Object.entries(hosts);
      return entries.length ? `${k}=[${entries.map(([h, c]) => `${h}:${c}`).join(',')}]` : `${k}=0`;
    })
    .join('; ');
  const windowSuffix = windowSummary ? `; windows: ${windowSummary}` : '';

  if (!networkVerified) {
    checks.push({
      id: noDiagCheckId,
      phase,
      name: noDiagCheckName,
      status: 'NOT_RUN',
      details: `NOT_RUN because positive network control failed (network_not_verified)${windowSuffix}`,
    });
  } else {
    checks.push({
      id: noDiagCheckId,
      phase,
      name: noDiagCheckName,
      status: foundDiag.length === 0 ? 'PASS' : 'FAIL',
      details: foundDiag.length === 0
        ? `0 diagnostics hosts (${Object.keys(hostSummary?.hostCounts || {}).length} total observed hosts${windowSuffix})`
        : `Unexpected diagnostics hosts: ${foundDiag.join(', ')}${windowSuffix}`,
    });
  }

  return { checks, diagnosticsHostsByWindow, internetHostsByWindow, routeDevByWindow, networkVerified };
}

export function evaluateTestANetworkChecks({
  hostSummary,
  hostSummaryByWindow = {},
  routeDevByWindow = {},
  executionCompleted = false,
}) {
  const { checks, diagnosticsHostsByWindow, internetHostsByWindow } = evaluatePreConsentNetworkWindowChecks({
    hostSummary,
    hostSummaryByWindow,
    routeDevByWindow,
    executionCompleted,
    coldStartWindowKey: 'a_install_cold_start',
    relaunchWindowKey: 'd_relaunch_wait',
    phase: 'Test A',
    networkCheckId: 'a_network_verified',
    networkCheckName: 'Test A internet control (eth0 route, non-diagnostics host in windows a & d)',
    noDiagCheckId: 'a_no_diagnostics_network',
    noDiagCheckName: 'No Crashlytics/Installations DNS or TLS SNI',
  });
  return { checks, diagnosticsHostsByWindow, internetHostsByWindow, routeDevByWindow };
}

export function evaluateTestCNetworkChecks({
  preHostSummary,
  preHostSummaryByWindow = {},
  postHostSummary = { hostCounts: {}, diagnosticsHosts: {}, diagnosticsConnectionHosts: {} },
  routeDevByWindow = {},
  executionCompleted = false,
}) {
  const preRoutes = {};
  for (const [k, v] of Object.entries(routeDevByWindow || {})) {
    if (k.startsWith('pre_')) preRoutes[k] = v;
  }
  const preEval = evaluatePreConsentNetworkWindowChecks({
    hostSummary: preHostSummary,
    hostSummaryByWindow: preHostSummaryByWindow,
    routeDevByWindow: preRoutes,
    executionCompleted,
    coldStartWindowKey: 'pre_install_cold_start',
    relaunchWindowKey: 'pre_relaunch_wait',
    phase: 'Test C PRE',
    networkCheckId: 'c_pre_network_verified',
    networkCheckName: 'PRE internet control (eth0 route, non-diagnostics host in cold-start & relaunch)',
    noDiagCheckId: 'c_pre_no_diagnostics_network',
    noDiagCheckName: 'PRE zero DNS/SNI to Crashlytics/Installations/Logging/settings hosts',
  });

  const postInternetHosts = getNonDiagnosticsInternetHosts(postHostSummary?.hostCounts || {});
  const checks = [...preEval.checks];
  if (!executionCompleted) {
    return {
      checks,
      preDiagnosticsHostsByWindow: preEval.diagnosticsHostsByWindow,
      preInternetHostsByWindow: preEval.internetHostsByWindow,
      postInternetHosts,
      routeDevByWindow,
    };
  }

  const targetHost = 'crashlyticsreports-pa.googleapis.com';
  const postDiagHosts = postHostSummary?.diagnosticsHosts || {};
  const postConnHosts = postHostSummary?.diagnosticsConnectionHosts || {};
  const hasTargetHost = Object.hasOwn(postDiagHosts, targetHost); // exact hostname key, not a URL match
  const targetConnCount = postConnHosts[targetHost] || 0;
  const targetTotalCount = postDiagHosts[targetHost] || 0;
  const postRoute = routeDevByWindow?.post_consent_to_upload || 'none';
  const uploadOk = hasTargetHost && postRoute !== 'wlan0';

  checks.push({
    id: 'c_post_upload_network',
    phase: 'Test C POST',
    name: `POST capture observes ${targetHost} (informational if network flakes)`,
    status: uploadOk ? 'PASS' : 'INFO',
    details: uploadOk
      ? `Observed ${targetHost} (total=${targetTotalCount}, SNI/HTTP=${targetConnCount}, route=${postRoute}, postDiagnostics=[${formatHostCountsInline(postDiagHosts)}])`
      : `No ${targetHost} capture observed on eth0 (route=${postRoute}, postDiagnostics=[${formatHostCountsInline(postDiagHosts)}], allPostHosts=[${formatHostCountsInline(postHostSummary?.hostCounts || {})}]); console verification is authoritative`,
  });

  return {
    checks,
    preDiagnosticsHostsByWindow: preEval.diagnosticsHostsByWindow,
    preInternetHostsByWindow: preEval.internetHostsByWindow,
    postInternetHosts,
    routeDevByWindow,
  };
}

export function evaluateTestBNetworkChecks({
  offlineNet = { hostCounts: {}, diagnosticsHosts: {} },
  onlineNet = { hostCounts: {}, diagnosticsHosts: {} },
  routeDevByWindow = {},
  hasOfflineRange = false,
  hasOnlineRange = false,
  executionCompleted = false,
  offlineMaintained = true,
}) {
  const onlineInternetHosts = getNonDiagnosticsInternetHosts(onlineNet?.hostCounts || {});
  const checks = [];
  if (!executionCompleted) {
    return { checks, onlineInternetHosts, routeDevByWindow };
  }

  if (hasOfflineRange && offlineMaintained === false) {
    checks.push({
      id: 'b_offline_no_network',
      phase: 'Test B',
      name: 'No diagnostics connection (TLS SNI/HTTP) while offline',
      status: 'NOT_RUN',
      details: 'NOT_RUN because the offline phase was not maintained (offline_not_maintained)',
    });
  } else if (hasOfflineRange) {
    // While offline the emulator's on-link resolver (10.0.2.3) still answers DNS, so the SDK's retry can emit
    // DNS queries without any route to the internet. Only a TLS SNI / HTTP Host to a diagnostics host is a
    // connection attempt; DNS-only lookups are reported but do not fail the check.
    const offlineDiag = Object.keys(offlineNet?.diagnosticsHosts || {});
    const offlineConn = Object.keys(offlineNet?.diagnosticsConnectionHosts || {});
    const offlineDnsOnly = offlineDiag.filter((h) => !offlineConn.includes(h));
    const describe = (hosts) => hosts.map((h) => formatHostTimestampOffsets(h, offlineNet?.diagnosticsHostOffsetsSec)).join('; ');
    const dnsNote = offlineDnsOnly.length ? `; DNS-only lookups (no connection): ${describe(offlineDnsOnly)}` : '';
    checks.push({
      id: 'b_offline_no_network',
      phase: 'Test B',
      name: 'No diagnostics connection (TLS SNI/HTTP) while offline',
      status: offlineConn.length === 0 ? 'PASS' : 'FAIL',
      details: offlineConn.length === 0
        ? `0 diagnostics connections during offline window${dnsNote}`
        : `Unexpected offline diagnostics connections: ${describe(offlineConn)}${dnsNote}`,
    });
  }

  if (hasOnlineRange) {
    const wlan0Windows = Object.entries(routeDevByWindow || {})
      .filter(([win, dev]) => win !== 'offline' && dev === 'wlan0')
      .map(([win]) => win);
    const routeSummary = Object.entries(routeDevByWindow || {})
      .map(([win, dev]) => `${win}=${dev || 'none'}`)
      .join(', ');
    const onlineNetOk = Object.keys(onlineInternetHosts).length > 0 && wlan0Windows.length === 0;
    const uploadHosts = Object.keys(onlineNet?.diagnosticsHosts || {}).filter(isUploadHost);
    checks.push({
      id: 'b_online_network_verified',
      phase: 'Test B',
      name: 'Test B online internet control (eth0 route, non-diagnostics host)',
      status: onlineNetOk ? 'PASS' : 'FAIL',
      details: onlineNetOk
        ? `online internet hosts: ${formatHostCountsInline(onlineInternetHosts)}${routeSummary ? `; routes: ${routeSummary}` : ''}`
        : `network_not_verified: ${wlan0Windows.length > 0 ? `wlan0 default route in [${wlan0Windows.join(', ')}]` : '0 non-diagnostics internet hosts in online window'}${routeSummary ? ` (routes: ${routeSummary})` : ''} (all=[${Object.keys(onlineNet?.hostCounts || {}).join(', ') || 'none'}])`,
    });
    checks.push({
      id: 'b_online_upload_network',
      phase: 'Test B',
      name: 'Online relaunch shows Crashlytics/Installations DNS/SNI',
      status: !onlineNetOk ? 'NOT_RUN' : (uploadHosts.length > 0 ? 'PASS' : 'FAIL'),
      details: !onlineNetOk
        ? 'NOT_RUN because Test B online network control failed (network_not_verified)'
        : (uploadHosts.length > 0
            ? `Observed upload hosts: ${uploadHosts.join(', ')}`
            : `No Crashlytics/Installations host observed (all online hosts: ${Object.keys(onlineNet?.hostCounts || {}).join(', ') || 'none'})`),
    });
  }

  return { checks, onlineInternetHosts, routeDevByWindow };
}

/**
 * Extract hostnames and counts from tshark tab-separated field output
 * (`frame.time_epoch`, `dns.qry.name`, `tls.handshake.extensions_server_name`, `http.host`)
 * or tcpdump text output (DNS queries and SNI/Host headers).
 */
export const PCAP_MARKER_PREFIX = 'qa-marker-';

/**
 * The emulator's -tcpdump timestamps can drift from the host clock by a few seconds (runs 11, 12, 14 put the
 * post-online upload burst ~3-4 s inside the offline window). Markers are DNS queries with unique names sent at
 * known host epochs; offset = median(pcapEpoch - hostEpoch). Windows are shifted by this offset.
 */
export function computePcapClockOffset(text, markers = []) {
  const firstSeen = new Map();
  for (const rawLine of String(text || '').split(/\r?\n/)) {
    const cols = rawLine.trim().split('\t');
    if (cols.length < 2) continue;
    const epoch = Number(cols[0]);
    if (!Number.isFinite(epoch)) continue;
    for (const item of String(cols[1] || '').split(',')) {
      const name = normalizeHostname(item);
      if (name && name.startsWith(PCAP_MARKER_PREFIX) && !firstSeen.has(name)) firstSeen.set(name, epoch);
    }
  }
  const offsets = [];
  for (const m of Array.isArray(markers) ? markers : []) {
    const name = normalizeHostname(m?.name);
    if (name && firstSeen.has(name) && Number.isFinite(m?.hostEpoch)) offsets.push(firstSeen.get(name) - m.hostEpoch);
  }
  offsets.sort((a, b) => a - b);
  const mid = Math.floor(offsets.length / 2);
  const offsetSec = offsets.length === 0 ? 0 : (offsets.length % 2 ? offsets[mid] : (offsets[mid - 1] + offsets[mid]) / 2);
  return { offsetSec: Number(offsetSec.toFixed(3)), found: offsets.length, total: Array.isArray(markers) ? markers.length : 0, offsets };
}

export function extractHostsFromCaptureText(text, options = {}) {
  const minEpoch = typeof options.minEpoch === 'number' && Number.isFinite(options.minEpoch)
    ? options.minEpoch
    : null;
  const maxEpoch = typeof options.maxEpoch === 'number' && Number.isFinite(options.maxEpoch)
    ? options.maxEpoch
    : null;

  const hostCounts = Object.create(null);
  const diagnosticsHosts = Object.create(null);
  const diagnosticsHostOffsetsSec = Object.create(null);
  // Hosts seen in a TLS SNI or HTTP Host field (an actual connection attempt), as opposed to DNS queries only.
  const diagnosticsConnectionHosts = Object.create(null);
  let totalEvents = 0;

  const recordHost = (candidate, lineEpoch = null, isConnection = true) => {
    const clean = normalizeHostname(String(candidate || '').split(':')[0]);
    if (!clean || clean.startsWith(PCAP_MARKER_PREFIX)) return;
    hostCounts[clean] = (hostCounts[clean] || 0) + 1;
    totalEvents += 1;
    if (isDiagnosticsHost(clean)) {
      diagnosticsHosts[clean] = (diagnosticsHosts[clean] || 0) + 1;
      if (isConnection) diagnosticsConnectionHosts[clean] = (diagnosticsConnectionHosts[clean] || 0) + 1;
      if (minEpoch !== null && lineEpoch !== null && Number.isFinite(lineEpoch)) {
        if (!diagnosticsHostOffsetsSec[clean]) diagnosticsHostOffsetsSec[clean] = [];
        diagnosticsHostOffsetsSec[clean].push(Number((lineEpoch - minEpoch).toFixed(3)));
      }
    }
  };

  const lines = String(text || '').split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    if (line.includes('\t')) {
      const cols = line.split('\t');
      const maybeEpoch = Number(cols[0]);
      const hasEpoch = cols.length >= 2 && cols[0] !== '' && Number.isFinite(maybeEpoch);
      if (hasEpoch) {
        if (minEpoch !== null && maybeEpoch < minEpoch) continue;
        if (maxEpoch !== null && maybeEpoch > maxEpoch) continue;
      }
      const fieldCols = hasEpoch ? cols.slice(1) : cols;
      // runTshark field order: dns.qry.name, tls.handshake.extensions_server_name, http.host.
      fieldCols.forEach((col, idx) => {
        if (!col) return;
        for (const item of col.split(',')) {
          recordHost(item, hasEpoch ? maybeEpoch : null, idx !== 0);
        }
      });
      continue;
    }

    const epochMatch = line.match(/^(\d{9,}(?:\.\d+)?)\s+/);
    let lineEpoch = null;
    if (epochMatch) {
      lineEpoch = Number(epochMatch[1]);
      if (minEpoch !== null && lineEpoch < minEpoch) continue;
      if (maxEpoch !== null && lineEpoch > maxEpoch) continue;
    }

    let matchedTcpdump = false;
    for (const m of line.matchAll(/\b(?:A|AAAA|CNAME|HTTPS|SVCB|PTR|TXT|SRV)\?\s+([A-Za-z0-9._-]+)/g)) {
      matchedTcpdump = true;
      recordHost(m[1], lineEpoch, false);
    }
    for (const m of line.matchAll(/\b(?:Server Name|SNI|Host)\s*[:=]\s*([A-Za-z0-9.-]+)/gi)) {
      matchedTcpdump = true;
      recordHost(m[1], lineEpoch);
    }

    if (!matchedTcpdump && /^[A-Za-z0-9.-]+\.[A-Za-z]{2,}\.?$/.test(line)) {
      recordHost(line, lineEpoch);
    }
  }

  return {
    hostCounts: sortObjectByKey(hostCounts),
    diagnosticsHosts: sortObjectByKey(diagnosticsHosts),
    diagnosticsHostOffsetsSec: sortObjectByKey(diagnosticsHostOffsetsSec),
    diagnosticsConnectionHosts: sortObjectByKey(diagnosticsConnectionHosts),
    totalEvents,
  };
}

function sortObjectByKey(obj) {
  const out = {};
  for (const key of Object.keys(obj).sort()) {
    out[key] = obj[key];
  }
  return out;
}

/**
 * Parse `ls -R` (or `find -type f`) output under `files` into sorted unique relative paths.
 */
export function parseAppFilesListing(output, rootDir = 'files') {
  const raw = String(output || '').replace(/\r/g, '');
  const lines = raw.split('\n');
  const paths = new Set();
  let currentDir = '';
  let sawHeader = false;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      currentDir = '';
      continue;
    }
    if (trimmed.endsWith(':') && !trimmed.includes(' ')) {
      sawHeader = true;
      currentDir = trimmed.slice(0, -1).replace(/\/+$/, '');
      if (currentDir) paths.add(currentDir);
      continue;
    }
    if (sawHeader) {
      const name = trimmed.replace(/\/+$/, '');
      if (!name || name === '.' || name === '..') continue;
      const joined = currentDir ? `${currentDir}/${name}` : name;
      paths.add(joined);
    } else if (trimmed.startsWith(`${rootDir}/`) || trimmed === rootDir) {
      paths.add(trimmed.replace(/\/+$/, ''));
    } else {
      paths.add(`${rootDir}/${trimmed.replace(/\/+$/, '')}`);
    }
  }

  return [...paths].sort();
}

export function isCrashlyticsDataPath(relPath) {
  const normalized = String(relPath || '').replace(/\\/g, '/');
  return /(?:^|\/)(?:\.crashlytics\.v\d+|\.com\.google\.firebase\.crashlytics[^/]*)(?:\/|$)/.test(normalized);
}

export function isCrashlyticsReportArtifactPath(relPath) {
  const normalized = String(relPath || '').replace(/\\/g, '/');
  if (!isCrashlyticsDataPath(normalized)) return false;
  if (/(?:^|\/)(?:priority-reports|reports|native-reports)\/[^/]+$/.test(normalized)) {
    return true;
  }
  if (/(?:^|\/)open-sessions\/[^/]+\/(?:event[^/]*|keys|crash)$/.test(normalized)) {
    return true;
  }
  return false;
}

export function isCrashlyticsPendingReportFilePath(relPath) {
  const normalized = String(relPath || '').replace(/\\/g, '/');
  if (!isCrashlyticsDataPath(normalized)) return false;
  if (/(?:^|\/)(?:priority-reports|reports|native-reports)\/[^/]+$/.test(normalized)) {
    return true;
  }
  if (/(?:^|\/)open-sessions\/[^/]+\/(?:event[^/]*|crash)$/.test(normalized)) {
    return true;
  }
  return false;
}

export function isCrashlyticsSettingsFile(relPath) {
  return /(?:^|\/)com\.crashlytics\.settings\.json$/i.test(String(relPath || '').replace(/\\/g, '/'));
}

export function assertNoCrashlyticsReports(filePaths) {
  const reportPaths = (filePaths || [])
    .map((p) => String(p))
    .filter(isCrashlyticsReportArtifactPath)
    .sort();
  return {
    ok: reportPaths.length === 0,
    foundReportPaths: reportPaths,
  };
}

export const FORBIDDEN_PRE_CONSENT_RULES = Object.freeze([
  { category: 'dot_crashlytics', token: '.crashlytics', re: /\.crashlytics/i },
  { category: 'crashlytics', token: 'crashlytics', re: /crashlytics/i },
  { category: 'firebase_sessions', token: 'firebaseSessions', re: /firebasesessions/i },
  { category: 'firebase_heartbeat', token: 'FirebaseHeartBeat', re: /firebaseheartbeat/i },
  { category: 'generatefid_lock', token: 'generatefid.lock', re: /generatefid\.lock/i },
  { category: 'persisted_installation', token: 'PersistedInstallation', re: /persistedinstallation/i },
  { category: 'com_google_firebase', token: 'com.google.firebase', re: /com\.google\.firebase/i },
  { category: 'datatransport', token: 'com.google.android.datatransport', re: /com\.google\.android\.datatransport/i },
  { category: 'firebase', token: 'firebase', re: /firebase/i },
]);

export function matchForbiddenPreConsentPaths(filePaths) {
  const matchedSet = new Set();
  const matchedCategories = new Set();
  const categoryCounts = Object.create(null);

  for (const rawPath of filePaths || []) {
    const normalized = String(rawPath || '').replace(/\\/g, '/').replace(/^\.\//, '').trim();
    if (!normalized) continue;
    const hitRules = FORBIDDEN_PRE_CONSENT_RULES.filter((rule) => rule.re.test(normalized));
    if (hitRules.length === 0) continue;
    matchedSet.add(normalized);
    const primary = hitRules[0].category;
    categoryCounts[primary] = (categoryCounts[primary] || 0) + 1;
    for (const r of hitRules) {
      matchedCategories.add(r.category);
    }
  }

  const matchedPaths = [...matchedSet].sort();
  return {
    ok: matchedPaths.length === 0,
    matchedPaths,
    redactedMatchedPaths: redactFileListing(matchedPaths),
    matchedCategories: [...matchedCategories].sort(),
    categoryCounts: sortObjectByKey(categoryCounts),
  };
}

export function summarizeAppDataCategories(filePaths) {
  const counts = Object.create(null);
  const redacted = redactFileListing(filePaths);
  for (const relPath of redacted) {
    const clean = relPath.replace(/^\.\//, '');
    const top = clean.split('/')[0] || 'other';
    counts[top] = (counts[top] || 0) + 1;
  }
  return {
    totalRedactedEntries: redacted.length,
    rootCounts: sortObjectByKey(counts),
    redactedEntries: redacted,
  };
}

export function inspectMergedManifestForFirebaseInit(manifestText) {
  const text = String(manifestText || '');
  if (!text.trim()) {
    return {
      ok: false,
      hasFirebaseInitProvider: false,
      crashlyticsCollectionEnabled: null,
      providerMatches: [],
      reason: 'empty_manifest',
    };
  }

  const providerMatches = [];
  for (const line of text.split(/\r?\n/)) {
    if (/FirebaseInitProvider/i.test(line)) {
      providerMatches.push(line.trim());
    }
  }
  const hasFirebaseInitProvider = providerMatches.length > 0;

  let crashlyticsCollectionEnabled = null;
  const xmlMetaMatch = text.match(
    /<meta-data\b[^>]*android:name="firebase_crashlytics_collection_enabled"[^>]*android:value="([^"]*)"/i,
  ) || text.match(
    /<meta-data\b[^>]*android:value="([^"]*)"[^>]*android:name="firebase_crashlytics_collection_enabled"/i,
  );
  if (xmlMetaMatch) {
    crashlyticsCollectionEnabled = xmlMetaMatch[1].toLowerCase();
  } else {
    const lines = text.split(/\r?\n/);
    const idx = lines.findIndex((l) => /firebase_crashlytics_collection_enabled/.test(l));
    if (idx !== -1) {
      const windowText = lines.slice(idx, Math.min(lines.length, idx + 4)).join('\n');
      if (/value\([^)]*\)\s*=\s*(?:"?false"?|\(type 0x12\)0x0\b)/i.test(windowText)) {
        crashlyticsCollectionEnabled = 'false';
      } else if (/value\([^)]*\)\s*=\s*(?:"?true"?|\(type 0x12\)0xffffffff\b|\(type 0x12\)0x1\b)/i.test(windowText)) {
        crashlyticsCollectionEnabled = 'true';
      }
    }
  }

  return {
    ok: !hasFirebaseInitProvider,
    hasFirebaseInitProvider,
    crashlyticsCollectionEnabled,
    providerMatches,
    reason: hasFirebaseInitProvider ? 'firebase_init_provider_present' : 'absent',
  };
}

export function quotePosixShellArg(value) {
  return `'${String(value ?? '').replace(/'/g, `'\\''`)}'`;
}

export function buildRunAsShellCommand(packageName, innerCommand) {
  return `run-as ${quotePosixShellArg(packageName)} sh -c ${quotePosixShellArg(innerCommand)}`;
}

export function parseAndValidateRunAsAppDataListing({ stdout = '', stderr = '', ok = true }) {
  const stderrText = String(stderr || '');
  const stdoutText = String(stdout || '');
  if (
    /permission denied/i.test(stderrText)
    || /(?:^|\n)[^\n]*:\s*permission denied\b/i.test(stdoutText)
  ) {
    return {
      ok: false,
      paths: [],
      hasNestedEntry: false,
      permissionDenied: true,
      reason: 'permission_denied',
    };
  }
  if (!ok) {
    return {
      ok: false,
      paths: [],
      hasNestedEntry: false,
      permissionDenied: false,
      reason: 'command_failed',
    };
  }

  const pathsSet = new Set();
  for (const rawLine of stdoutText.split(/\r?\n/)) {
    const clean = rawLine.trim().replace(/\\/g, '/').replace(/^\.\//, '').replace(/\/+$/, '');
    if (!clean || clean === '.' || clean === '..') continue;
    pathsSet.add(clean);
  }
  const paths = [...pathsSet].sort();
  const hasNestedEntry = paths.some((p) => /^[^/]+\/[^/]+/.test(p));
  if (!hasNestedEntry) {
    return {
      ok: false,
      paths,
      hasNestedEntry: false,
      permissionDenied: false,
      reason: 'no_nested_entries',
    };
  }

  return {
    ok: true,
    paths,
    hasNestedEntry: true,
    permissionDenied: false,
    reason: 'ok',
  };
}

function addCustomKeyValue(targetMap, key, value) {
  if (!key || typeof key !== 'string') return;
  if (!Object.hasOwn(targetMap, key)) {
    targetMap[key] = [];
  }
  const strVal = value === null || value === undefined ? '' : String(value);
  if (!targetMap[key].includes(strVal)) {
    targetMap[key].push(strVal);
  }
}

function collectFromParsedJson(node, state, pathHint) {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) {
    for (const item of node) collectFromParsedJson(item, state, pathHint);
    return;
  }

  for (const attrField of ['customAttributes', 'customKeys', 'custom_keys']) {
    if (!Object.hasOwn(node, attrField)) continue;
    const val = node[attrField];
    if (Array.isArray(val)) {
      for (const entry of val) {
        if (entry && typeof entry === 'object' && typeof entry.key === 'string') {
          addCustomKeyValue(state.customKeys, entry.key, entry.value);
        }
      }
    } else if (val && typeof val === 'object') {
      for (const [k, v] of Object.entries(val)) {
        addCustomKeyValue(state.customKeys, k, v);
      }
    }
  }

  if (node.type === 'crash' && !Array.isArray(node.frames)) {
    state.hasFatal = true;
  }
  if (typeof node.type === 'string' && /RemoteServiceException|RuntimeException/i.test(node.type)) {
    state.hasFatal = true;
  }
  if (typeof node.reason === 'string') {
    const match = node.reason.match(/^([a-z0-9_]+:[a-z0-9_]+)$/);
    if (match && EXPECTED_NON_FATAL_CODES.includes(match[1])) {
      state.nonFatalCodes.add(match[1]);
    }
  }
  if (Array.isArray(node.frames)) {
    for (const frame of node.frames) {
      if (!frame || typeof frame !== 'object') continue;
      if (typeof frame.symbol === 'string' && frame.symbol.startsWith('PokerDiagnostic.') && typeof frame.file === 'string') {
        const code = frame.symbol.slice('PokerDiagnostic.'.length);
        const grouping = `${code}:${frame.file}`;
        if (EXPECTED_NON_FATAL_CODES.includes(grouping)) {
          state.nonFatalCodes.add(grouping);
        }
      }
    }
  }

  // Also infer code:stage from customAttributes pairs within the same event/app object.
  if (Array.isArray(node.customAttributes)) {
    let code = null;
    let stage = null;
    for (const entry of node.customAttributes) {
      if (!entry || typeof entry !== 'object') continue;
      if (entry.key === 'code') code = String(entry.value || '');
      if (entry.key === 'stage') stage = String(entry.value || '');
    }
    if (code && stage) {
      const grouping = `${code}:${stage}`;
      if (EXPECTED_NON_FATAL_CODES.includes(grouping)) {
        state.nonFatalCodes.add(grouping);
      }
    }
  }

  for (const child of Object.values(node)) {
    if (child && typeof child === 'object') {
      collectFromParsedJson(child, state, pathHint);
    }
  }
}

export function validateCustomKeys(customKeysMap, expectedSha) {
  const keys = Object.keys(customKeysMap || {});
  const disallowedKeys = keys.filter((k) => !ALLOWED_KEY_SET.has(k)).sort();
  const safeKeys = {};
  for (const key of ALLOWED_CUSTOM_KEYS) {
    if (Object.hasOwn(customKeysMap, key)) {
      safeKeys[key] = [...customKeysMap[key]];
    }
  }

  const channelValues = safeKeys.channel || [];
  const shaValues = safeKeys.source_sha || [];
  const channelOk = channelValues.length > 0 && channelValues.every((v) => v === 'stage');
  const shaOk = Boolean(expectedSha) && shaValues.length > 0 && shaValues.every((v) => v === expectedSha);

  return {
    ok: disallowedKeys.length === 0 && channelOk && shaOk,
    disallowedKeys,
    channelOk,
    shaOk,
    allowlistedKeys: safeKeys,
  };
}

/**
 * Inspect Crashlytics pending offline files (never returns raw file contents).
 *
 * Crashlytics 21.1.0 fatal indicators on disk:
 * - Pre-finalization: `open-sessions/<id>/event<seq>_` (trailing `_` = high-priority fatal event),
 *   `open-sessions/<id>/crash` marker, or event JSON with `"type":"crash"`.
 * - Post-finalization: `priority-reports/<id>` or synthesized report JSON containing an event with `"type":"crash"`.
 */
export function assertPendingOfflineReports({ filesMap, expectedSha }) {
  const state = {
    customKeys: Object.create(null),
    nonFatalCodes: new Set(),
    hasFatal: false,
  };

  const inspectedFiles = [];
  const pendingReportFiles = [];
  const piiFindings = [];

  for (const [relPath, rawContent] of Object.entries(filesMap || {}).sort(([a], [b]) => a.localeCompare(b))) {
    if (!isCrashlyticsDataPath(relPath) || isCrashlyticsSettingsFile(relPath)) continue;
    const content = String(rawContent || '');
    inspectedFiles.push(relPath);

    if (isCrashlyticsPendingReportFilePath(relPath)) {
      pendingReportFiles.push(relPath);
      const norm = relPath.replace(/\\/g, '/');
      if (
        /(?:^|\/)priority-reports\/[^/]+$/.test(norm)
        || /(?:^|\/)open-sessions\/[^/]+\/crash$/.test(norm)
        || /(?:^|\/)open-sessions\/[^/]+\/event[^/]*_$/.test(norm)
      ) {
        state.hasFatal = true;
      }
    }

    const baseName = relPath.split('/').pop();
    const isPiiScanned = isCrashlyticsPendingReportFilePath(relPath)
      || baseName === 'keys'
      || baseName === 'user-data'
      || baseName === 'report';

    if (isPiiScanned) {
      if (EMAIL_RE.test(content)) piiFindings.push({ file: relPath, kind: 'email_pattern' });
      if (JWT_RE.test(content)) piiFindings.push({ file: relPath, kind: 'jwt_pattern' });
      if (URL_RE.test(content)) piiFindings.push({ file: relPath, kind: 'url_pattern' });
      if (SELFTEST_MESSAGE_RE.test(content)) piiFindings.push({ file: relPath, kind: 'selftest_message_text' });
    }

    if (baseName === 'keys') {
      try {
        const parsed = JSON.parse(content);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          for (const [k, v] of Object.entries(parsed)) {
            addCustomKeyValue(state.customKeys, k, v);
          }
        }
      } catch {
        // Ignore non-JSON key files.
      }
      continue;
    }

    if (isCrashlyticsPendingReportFilePath(relPath) || baseName === 'report') {
      try {
        const parsed = JSON.parse(content);
        collectFromParsedJson(parsed, state, relPath);
      } catch {
        // Ignore non-JSON or truncated files.
      }
    }
  }

  const keyValidation = validateCustomKeys(state.customKeys, expectedSha);
  const detectedNonFatals = [...state.nonFatalCodes].sort();
  const missingNonFatals = EXPECTED_NON_FATAL_CODES.filter((c) => !state.nonFatalCodes.has(c));
  const codesOk = state.hasFatal && missingNonFatals.length === 0;

  return {
    pendingFilesOk: pendingReportFiles.length > 0,
    pendingReportFiles,
    inspectedFilesCount: inspectedFiles.length,
    piiOk: piiFindings.length === 0,
    piiFindings,
    keyValidation,
    codesOk,
    hasFatal: state.hasFatal,
    detectedNonFatals,
    missingNonFatals,
  };
}

/**
 * Parse Android `uiautomator dump` XML into nodes with decoded text/content-desc and center coords.
 */
export function parseUiAutomatorNodes(xml) {
  const decodeXml = (s) => String(s || '')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
    .replaceAll('&apos;', "'")
    .replaceAll('&amp;', '&'); // last, so '&amp;lt;' decodes to '&lt;' (no double unescape)

  const nodes = [];
  for (const match of String(xml || '').matchAll(/<node\b([^>]+?)\/?>/g)) {
    const attrs = match[1];
    const getAttr = (name) => {
      const m = attrs.match(new RegExp(`\\b${name}="([^"]*)"`));
      return m ? decodeXml(m[1]) : '';
    };
    const boundsStr = getAttr('bounds');
    const b = boundsStr.match(/^\[(\d+),(\d+)\]\[(\d+),(\d+)\]$/);
    if (!b) continue;
    const left = Number(b[1]);
    const top = Number(b[2]);
    const right = Number(b[3]);
    const bottom = Number(b[4]);
    nodes.push({
      text: getAttr('text'),
      contentDesc: getAttr('content-desc'),
      resourceId: getAttr('resource-id'),
      className: getAttr('class'),
      bounds: { left, top, right, bottom },
      centerX: Math.floor((left + right) / 2),
      centerY: Math.floor((top + bottom) / 2),
    });
  }
  return nodes;
}

export function findUiNodeByLabel(nodes, label) {
  const target = String(label || '').trim().toLowerCase();
  return (nodes || []).find((node) => {
    const t = node.text.trim().toLowerCase();
    const d = node.contentDesc.trim().toLowerCase();
    return t === target || d === target;
  }) || null;
}

export function selectLatestArtifactRun({ runs, artifactsByRunId, prNumber, headSha }) {
  const expectedArtifact = `arcade-poker-stage-pr-${prNumber}-${headSha}`;
  const eligibleRuns = (runs || [])
    .filter((run) => run && run.status === 'completed' && run.conclusion === 'success' && run.head_sha === headSha)
    .slice()
    .sort((a, b) => (b.run_number || 0) - (a.run_number || 0) || Date.parse(b.created_at || 0) - Date.parse(a.created_at || 0));

  let sawExpired = false;
  for (const run of eligibleRuns) {
    const artifacts = artifactsByRunId.get(run.id) || [];
    const match = artifacts.find((art) => art && art.name === expectedArtifact);
    if (!match) continue;
    if (match.expired) {
      sawExpired = true;
      continue;
    }
    return {
      runId: String(run.id),
      runNumber: run.run_number,
      artifactName: expectedArtifact,
      artifactId: match.id,
    };
  }

  if (sawExpired) {
    throw new Error(`Artifact ${expectedArtifact} found only in expired workflow run(s)`);
  }
  throw new Error(`No successful android-poc.yml run with non-expired artifact ${expectedArtifact}`);
}

export function filterDiagnosticLogcatLines(text, maxLines = 80) {
  const matched = String(text || '')
    .split(/\r?\n/)
    .map((line) => line.trimEnd())
    .filter((line) => line && LOGCAT_DIAGNOSTIC_RE.test(line));
  return maxLines > 0 ? matched.slice(-maxLines) : matched;
}

export function filterCrashWindowLogcatLines(text, maxLines = 60) {
  const matched = String(text || '')
    .split(/\r?\n/)
    .map((line) => line.trimEnd())
    .filter((line) => line && CRASH_WINDOW_LOGCAT_RE.test(line));
  return maxLines > 0 ? matched.slice(-maxLines) : matched;
}

export function redactInstallationTokens(text) {
  let out = String(text || '');
  out = out.replace(
    /(\b(?:fid|installation(?:_?id|_?uuid)?|auth_?token|refresh_?token)\s*[:=]\s*["']?)([A-Za-z0-9+/=_-]{16,})/gi,
    '$1<id>',
  );
  out = out.replace(/(?<![A-Za-z0-9_./:-])[A-Za-z0-9+/_-]{20,}(?:={1,2})?(?![A-Za-z0-9_./:=-])/g, (token) => {
    if (/^[VDIWEFA]\/[A-Za-z0-9._-]+$/i.test(token)) return token;
    if (token.length >= 22 && /[0-9_+/=-]/.test(token)) return '<id>';
    return token;
  });
  return out;
}

export function extractLogcatPid(line) {
  const s = String(line || '');
  // `-v time` format: `MM-DD HH:MM:SS.mmm L/Tag( 1234): ...`
  const timeMatch = s.match(/^\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}\.\d+\s+[VDIWEFA]\/[^\s(]+\(\s*(\d+)\):/);
  if (timeMatch) return timeMatch[1];
  // `-v threadtime` format: `MM-DD HH:MM:SS.mmm  1234  5678 D Tag: ...`
  const threadMatch = s.match(/^\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}\.\d+\s+(\d+)\s+\d+\s+[VDIWEFA]\s+/);
  if (threadMatch) return threadMatch[1];
  return '';
}

export function extractLogcatLineInfo(line) {
  const s = String(line || '');
  const timeMatch = s.match(/^\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}\.\d+\s+([VDIWEFA])\/([^\s(]+)\(\s*(\d+)\):\s*(.*)$/);
  if (timeMatch) {
    return { level: timeMatch[1], tag: timeMatch[2], pid: timeMatch[3], message: timeMatch[4] };
  }
  const threadMatch = s.match(/^\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}\.\d+\s+(\d+)\s+\d+\s+([VDIWEFA])\s+([^\s:]+)\s*:\s*(.*)$/);
  if (threadMatch) {
    return { level: threadMatch[2], tag: threadMatch[3], pid: threadMatch[1], message: threadMatch[4] };
  }
  return null;
}

function normalizePidSet(appPids) {
  return new Set(
    (Array.isArray(appPids) ? appPids : [])
      .map((p) => String(p || '').trim())
      .filter((p) => /^\d+$/.test(p)),
  );
}

export function evaluateTestCPreLogcat(logcatText, appPids = []) {
  const pidSet = normalizePidSet(appPids);
  if (pidSet.size === 0) {
    return {
      ok: false,
      hasConsentSkipped: false,
      skippedLines: [],
      forbiddenInitLines: [],
      reason: 'missing_app_pids',
    };
  }

  const skippedLines = [];
  const forbiddenInitLines = [];
  for (const rawLine of String(logcatText || '').split(/\r?\n/)) {
    const line = rawLine.trimEnd();
    if (!line) continue;
    const info = extractLogcatLineInfo(line);
    if (!info || !pidSet.has(info.pid)) continue;

    if (
      info.tag === 'PokerDiagnostics'
      && /\bconsent=false\b/i.test(info.message)
      && /\bfirebase=skipped\b/i.test(info.message)
    ) {
      skippedLines.push(redactInstallationTokens(line));
    }

    const isForbiddenSdkTag = /^(?:FirebaseApp|FirebaseCrashlytics|FirebaseInitProvider)$/i.test(info.tag);
    const isNonDiagInitLine = info.tag !== 'PokerDiagnostics' && (
      /\b(?:FirebaseApp|FirebaseCrashlytics|FirebaseInitProvider)\b.*\binitializ/i.test(info.message)
      || /\bInitializing\s+(?:all\s+Firebase|Firebase\s+Crashlytics)\b/i.test(info.message)
    );
    if (isForbiddenSdkTag || isNonDiagInitLine) {
      forbiddenInitLines.push(redactInstallationTokens(line));
    }
  }

  const hasConsentSkipped = skippedLines.length > 0;
  return {
    ok: hasConsentSkipped && forbiddenInitLines.length === 0,
    hasConsentSkipped,
    skippedLines: skippedLines.slice(-10),
    forbiddenInitLines: forbiddenInitLines.slice(0, 20),
    reason: !hasConsentSkipped
      ? 'missing_consent_false_firebase_skipped'
      : (forbiddenInitLines.length > 0 ? 'forbidden_firebase_init_lines' : 'ok'),
  };
}

export function evaluateTestCPostLogcat(logcatText, appPids = []) {
  const pidSet = normalizePidSet(appPids);
  if (pidSet.size === 0) {
    return {
      ok: false,
      hasConsentInitialized: false,
      initializedLines: [],
      reason: 'missing_app_pids',
    };
  }

  const initializedLines = [];
  for (const rawLine of String(logcatText || '').split(/\r?\n/)) {
    const line = rawLine.trimEnd();
    if (!line) continue;
    const info = extractLogcatLineInfo(line);
    if (!info || !pidSet.has(info.pid)) continue;

    if (
      info.tag === 'PokerDiagnostics'
      && /\bconsent=true\b/i.test(info.message)
      && /\bfirebase=initialized\b/i.test(info.message)
    ) {
      initializedLines.push(redactInstallationTokens(line));
    }
  }

  return {
    ok: initializedLines.length > 0,
    hasConsentInitialized: initializedLines.length > 0,
    initializedLines: initializedLines.slice(-10),
    reason: initializedLines.length > 0 ? 'ok' : 'missing_consent_true_firebase_initialized',
  };
}

export function filterSdkLifecycleLogcatLines(text, maxLines = 60, options = {}) {
  const appPidSet = new Set(
    (Array.isArray(options?.appPids) ? options.appPids : [])
      .map((p) => String(p || '').trim())
      .filter((p) => /^\d+$/.test(p)),
  );
  const matched = String(text || '')
    .split(/\r?\n/)
    .map((line) => line.trimEnd())
    .filter((line) => line && SDK_LIFECYCLE_LOGCAT_RE.test(line))
    .map((line) => {
      const redacted = redactInstallationTokens(line);
      if (/FirebaseInstallations/i.test(line)) {
        const logPid = extractLogcatPid(line);
        const matchesApp = !logPid || appPidSet.size === 0 ? 'unknown' : String(appPidSet.has(logPid));
        const appPidDesc = appPidSet.size > 0 ? [...appPidSet].join(',') : 'none';
        return `${redacted} [pid=${logPid || 'unknown'} matchesAppPid=${matchesApp} appPids=${appPidDesc}]`;
      }
      return redacted;
    });
  return maxLines > 0 ? matched.slice(0, maxLines) : matched;
}

export function parseForegroundPackageResumed(dumpsysOutput, packageName) {
  const pkg = String(packageName || '').trim();
  const matchedLines = String(dumpsysOutput || '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => /(?:topResumedActivity|mResumedActivity)/.test(line) && (!pkg || line.includes(pkg)));
  return {
    inForeground: matchedLines.length > 0,
    matchedLines,
  };
}

/**
 * Select the single main app process PID whose /proc/<pid>/cmdline equals packageName.
 */
export function selectMainProcessPid(pidofOutput, cmdlinesByPid, packageName) {
  const pids = String(pidofOutput || '')
    .trim()
    .split(/\s+/)
    .filter((token) => /^[0-9]+$/.test(token));
  if (pids.length === 0) {
    throw new Error(`No PID found for ${packageName}`);
  }
  if (pids.length === 1) {
    const pid = pids[0];
    const cmd = cmdlinesByPid && Object.hasOwn(cmdlinesByPid, pid)
      ? String(cmdlinesByPid[pid] || '').split('\0')[0].trim()
      : packageName;
    if (cmd && cmd !== packageName) {
      throw new Error(`Single PID ${pid} has cmdline "${cmd}", expected "${packageName}"`);
    }
    return pid;
  }

  const exactMatches = pids.filter((pid) => {
    const raw = cmdlinesByPid && Object.hasOwn(cmdlinesByPid, pid) ? String(cmdlinesByPid[pid] || '') : '';
    const procName = raw.split('\0')[0].trim();
    return procName === packageName;
  });
  if (exactMatches.length !== 1) {
    throw new Error(`Expected exactly 1 main process PID for ${packageName} among [${pids.join(', ')}], matched [${exactMatches.join(', ')}]`);
  }
  return exactMatches[0];
}

/**
 * Verify that crash-window logcat shows a Java fatal in packageName (not WebView sandboxed renderer)
 * and that am_crash did not record a Native crash.
 */
export function verifyCrashWindowLogcat(crashWindowText, packageName, options = {}) {
  const lines = String(crashWindowText || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const pkgEscaped = String(packageName || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const processRe = new RegExp(`Process:\\s*${pkgEscaped}(?:\\s|,|$)`);
  const nativeAmCrashRe = new RegExp(`am_crash.*${pkgEscaped}.*Native crash`, 'i');

  const hasFatalExceptionHeader = lines.some((l) => /FATAL EXCEPTION:/i.test(l));
  const matchedProcessLines = lines.filter((l) => processRe.test(l));
  const nativeCrashLines = lines.filter((l) => nativeAmCrashRe.test(l));
  const sandboxedProcessLines = lines.filter((l) => /Process:\s*com\.google\.android\.webview:sandboxed_process/i.test(l));

  const targetPid = String(options?.pid || '').trim();
  let matchedProcessForPidLines = [];
  let amCrashForPidLines = [];
  if (/^\d+$/.test(targetPid)) {
    const pidProcessRe = new RegExp(`Process:\\s*${pkgEscaped}\\s*,\\s*PID:\\s*${targetPid}(?:\\b|$)`);
    const amCrashPidRe = new RegExp(`\\bam_crash\\b.*\\[${targetPid}\\s*,[^\\]]*\\b${pkgEscaped}\\b`);
    matchedProcessForPidLines = lines.filter((l) => pidProcessRe.test(l));
    amCrashForPidLines = lines.filter((l) => amCrashPidRe.test(l));
  }

  const hasJavaFatalProcess = hasFatalExceptionHeader && matchedProcessLines.length > 0;
  const hasNativeCrash = nativeCrashLines.length > 0;
  const hasJavaFatalForPid = hasFatalExceptionHeader && matchedProcessForPidLines.length > 0;
  const hasAmCrashForPid = amCrashForPidLines.length > 0;
  return {
    ok: hasJavaFatalProcess && !hasNativeCrash,
    hasFatalExceptionHeader,
    hasJavaFatalProcess,
    hasNativeCrash,
    hasJavaFatalForPid,
    hasAmCrashForPid,
    matchedProcessLines,
    nativeCrashLines,
    sandboxedProcessLines,
  };
}

export function redactFilePath(relPath) {
  const parts = String(relPath || '').replace(/\\/g, '/').split('/');
  const out = [];
  for (let i = 0; i < parts.length; i += 1) {
    let seg = parts[i];
    const prev = i > 0 ? parts[i - 1] : '';
    if (prev === 'open-sessions' || prev === 'reports' || prev === 'priority-reports' || prev === 'native-reports') {
      out.push('<SID>');
      continue;
    }
    if (/^aqs\.[A-Za-z0-9_-]{8,}$/.test(seg)) {
      out.push('aqs.<ID>');
      continue;
    }
    seg = seg.replace(/\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi, '<ID>');
    if (/^[0-9a-f]{16,}$/i.test(seg) || /^[A-Za-z0-9_-]{24,}$/.test(seg) && prev === '.crashlytics.v3') {
      seg = '<ID>';
    }
    out.push(seg);
  }
  return out.join('/');
}

export function redactFileListing(paths) {
  return [...new Set((paths || []).map(redactFilePath).filter(Boolean))].sort();
}

const CHECK_METADATA = {
  a_install_launch: { phase: 'Test A', name: 'Install & cold start (collection OFF)' },
  a_selftest_trigger: { phase: 'Test A', name: 'Trigger Diagnostics self-test button' },
  a_crash_relaunch: { phase: 'Test A', name: 'am crash + relaunch + 90s wait' },
  a_no_report_files: { phase: 'Test A', name: 'No Crashlytics report/event files on disk' },
  a_network_verified: { phase: 'Test A', name: 'Test A internet control (non-diagnostics host in windows a & d)' },
  a_no_diagnostics_network: { phase: 'Test A', name: 'No Crashlytics/Installations DNS or TLS SNI' },
  b_install_cold_start: { phase: 'Test B', name: 'Install & cold start (collection ON)' },
  b_offline_selftest_crash: { phase: 'Test B', name: 'Offline self-test, am crash, and offline relaunch' },
  b_offline_pending_reports: { phase: 'Test B', name: 'Pending Crashlytics reports stored while offline' },
  b_offline_custom_keys_allowlist: { phase: 'Test B', name: 'Custom keys allowlist, channel=stage, exact source_sha' },
  b_offline_no_pii: { phase: 'Test B', name: 'No email, JWT, URL, or self-test message text in reports' },
  b_offline_expected_codes: { phase: 'Test B', name: 'Expected fatal + 3 non-fatal codes present' },
  b_offline_no_network: { phase: 'Test B', name: 'No diagnostics traffic while offline' },
  b_online_reports_drained: { phase: 'Test B', name: 'Pending report files drained after online relaunch' },
  b_online_network_verified: { phase: 'Test B', name: 'Test B online internet control (non-diagnostics host)' },
  b_online_upload_network: { phase: 'Test B', name: 'Online relaunch shows Crashlytics/Installations DNS/SNI' },
  console_fatal: { phase: 'Console', name: 'Crashlytics console has FATAL CrashedByAdbException' },
  console_nonfatals: { phase: 'Console', name: 'Crashlytics console has 3 expected non-fatal codes' },
  console_keys_allowlist: { phase: 'Console', name: 'Crashlytics console customKeys allowlist and channel=stage' },
  console_no_pii: { phase: 'Console', name: 'Crashlytics console events contain no PII' },
  c_static_no_firebase_init_provider: { phase: 'Test C Static', name: 'Merged manifest has no FirebaseInitProvider' },
  c_pre_install_consent_false: { phase: 'Test C PRE', name: 'PRE install, cold start & getConsent()=false' },
  c_pre_selftest_crash_relaunch: { phase: 'Test C PRE', name: 'PRE self-test, am crash, relaunch & 90s observe' },
  c_pre_no_forbidden_files: { phase: 'Test C PRE', name: 'PRE app data dir has zero Firebase/Crashlytics files' },
  c_pre_logcat_skipped: { phase: 'Test C PRE', name: 'PRE logcat consent=false firebase=skipped & no Firebase init' },
  c_pre_network_verified: { phase: 'Test C PRE', name: 'PRE internet control (eth0 route, non-diagnostics host)' },
  c_pre_no_diagnostics_network: { phase: 'Test C PRE', name: 'PRE zero DNS/SNI to diagnostics hosts' },
  c_post_set_consent_true: { phase: 'Test C POST', name: 'POST setConsent({granted:true}) resolves initialized=true' },
  c_post_files_present: { phase: 'Test C POST', name: 'POST app data dir finds Firebase/Crashlytics files' },
  c_post_selftest_crash_relaunch: { phase: 'Test C POST', name: 'POST self-test, am crash, relaunch & upload wait' },
  c_post_logcat_initialized: { phase: 'Test C POST', name: 'POST relaunch logcat consent=true firebase=initialized' },
  c_post_upload_network: { phase: 'Test C POST', name: 'POST capture observes crashlyticsreports-pa.googleapis.com' },
  console_c_zero_pre_events: { phase: 'Console C', name: 'Crashlytics console has ZERO events from PRE window' },
  console_c_fatal: { phase: 'Console C', name: 'Crashlytics console has exactly 1 POST FATAL CrashedByAdbException' },
  console_c_nonfatal: { phase: 'Console C', name: 'Crashlytics console has 1 POST NON_FATAL selftest:handled' },
  console_c_keys_allowlist: { phase: 'Console C', name: 'Crashlytics console customKeys allowlist, channel=stage & source_sha' },
  console_c_no_pii: { phase: 'Console C', name: 'Crashlytics console events contain no PII' },
};

const PII_SKIP_KEYS = new Set(['installationUuid', 'installation_uuid']);
const PII_SKIP_PATHS = new Set([
  'event.name',
  'event.sampleEvent',
  'event.issue.uri',
  'event.issue.sampleEvent',
  'event.issue.name',
]);

export function scanObjectForPii(value, options = {}) {
  const skipKeys = options.skipKeys || PII_SKIP_KEYS;
  const skipPaths = options.skipPaths || PII_SKIP_PATHS;
  const findings = [];

  const visit = (node, pathLabel) => {
    if (node === null || node === undefined) return;
    if (typeof node === 'string') {
      if (EMAIL_RE.test(node)) findings.push({ path: pathLabel, kind: 'email_pattern' });
      if (JWT_RE.test(node)) findings.push({ path: pathLabel, kind: 'jwt_pattern' });
      if (URL_RE.test(node)) findings.push({ path: pathLabel, kind: 'url_pattern' });
      if (SELFTEST_MESSAGE_RE.test(node)) findings.push({ path: pathLabel, kind: 'selftest_message_text' });
      return;
    }
    if (Array.isArray(node)) {
      for (let i = 0; i < node.length; i += 1) {
        visit(node[i], `${pathLabel}[${i}]`);
      }
      return;
    }
    if (typeof node === 'object') {
      for (const [k, v] of Object.entries(node)) {
        if (skipKeys.has(k)) continue;
        const nextPath = pathLabel ? `${pathLabel}.${k}` : k;
        if (skipPaths.has(nextPath)) continue;
        visit(v, nextPath);
      }
    }
  };

  visit(value, 'event');
  return findings;
}

export function signServiceAccountJwt({
  clientEmail,
  privateKey,
  tokenUri = 'https://oauth2.googleapis.com/token',
  scope = 'https://www.googleapis.com/auth/cloud-platform',
  nowSec = Math.floor(Date.now() / 1000),
}) {
  if (!clientEmail || !privateKey) {
    throw new Error('Service account key missing client_email or private_key');
  }
  const header = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT' })).toString('base64url');
  const claims = Buffer.from(JSON.stringify({
    iss: clientEmail,
    sub: clientEmail,
    aud: tokenUri,
    scope,
    iat: nowSec,
    exp: nowSec + 3600,
  })).toString('base64url');
  const unsigned = `${header}.${claims}`;
  const signer = createSign('RSA-SHA256');
  signer.update(unsigned);
  signer.end();
  const signature = signer.sign(privateKey).toString('base64url');
  return `${unsigned}.${signature}`;
}

function extractConsoleEventDetails(ev, issuesById) {
  const issueFromMap = ev.issueId && issuesById instanceof Map ? issuesById.get(ev.issueId) : null;
  const issue = { ...(issueFromMap || {}), ...(ev.issue || {}) };
  const issueId = issue.id || ev.issueId || 'unknown';
  const errorType = issue.errorType || ev.errorType || '';

  const exceptionTexts = [];
  if (issue.title) exceptionTexts.push(String(issue.title));
  if (issue.subtitle) exceptionTexts.push(String(issue.subtitle));
  for (const ex of ev.exceptions || []) {
    if (!ex || typeof ex !== 'object') continue;
    if (ex.type) exceptionTexts.push(String(ex.type));
    if (ex.exceptionMessage) exceptionTexts.push(String(ex.exceptionMessage));
    for (const frame of ex.frames || []) {
      if (frame?.symbol && frame?.file && String(frame.symbol).startsWith('PokerDiagnostic.')) {
        const c = String(frame.symbol).slice('PokerDiagnostic.'.length);
        exceptionTexts.push(`${c}:${frame.file}`);
      }
    }
  }
  for (const err of ev.errors || []) {
    if (err?.title) exceptionTexts.push(String(err.title));
  }
  if (ev.customKeys?.code && ev.customKeys?.stage) {
    exceptionTexts.push(`${ev.customKeys.code}:${ev.customKeys.stage}`);
  }

  const combinedText = exceptionTexts.join('\n');
  const isCrashedByAdbFatal = errorType === 'FATAL' && /CrashedByAdbException/.test(combinedText);
  const matchedCodes = [];
  if (errorType === 'NON_FATAL' || !errorType) {
    for (const code of EXPECTED_NON_FATAL_CODES) {
      if (combinedText.includes(code)) {
        matchedCodes.push(code);
      }
    }
  }

  return {
    issue,
    issueId,
    errorType,
    isCrashedByAdbFatal,
    matchedCodes,
  };
}

function recordIssueSummary(issueSummariesMap, details) {
  if (!issueSummariesMap.has(details.issueId)) {
    issueSummariesMap.set(details.issueId, {
      issueId: details.issueId,
      title: String(details.issue.title || ''),
      subtitle: String(details.issue.subtitle || ''),
      errorType: String(details.errorType || ''),
      eventCount: 0,
    });
  }
  issueSummariesMap.get(details.issueId).eventCount += 1;
}

export function evaluateConsoleEvents({ events = [], issuesById = new Map(), testBStartMs = 0, expectedSha = '' }) {
  const matchedEvents = [];
  const customKeys = Object.create(null);
  const piiFindings = [];
  const nonFatalCodes = new Set();
  const issueSummariesMap = new Map();
  let fatalCount = 0;

  for (const ev of events) {
    if (!ev || typeof ev !== 'object') continue;
    const evTimeMs = Date.parse(ev.eventTime || '');
    if (!Number.isFinite(evTimeMs) || evTimeMs < testBStartMs) continue;
    if (!expectedSha || ev.customKeys?.source_sha !== expectedSha) continue;

    matchedEvents.push(ev);

    if (ev.customKeys && typeof ev.customKeys === 'object' && !Array.isArray(ev.customKeys)) {
      for (const [k, v] of Object.entries(ev.customKeys)) {
        addCustomKeyValue(customKeys, k, v);
      }
    }

    piiFindings.push(...scanObjectForPii(ev));

    const details = extractConsoleEventDetails(ev, issuesById);
    if (details.isCrashedByAdbFatal) {
      fatalCount += 1;
    }
    for (const code of details.matchedCodes) {
      nonFatalCodes.add(code);
    }
    recordIssueSummary(issueSummariesMap, details);
  }

  const rawKeyVal = validateCustomKeys(customKeys, expectedSha);
  const keyValidation = {
    ...rawKeyVal,
    ok: matchedEvents.length > 0 && rawKeyVal.ok,
  };
  const detectedNonFatals = [...nonFatalCodes].sort();
  const missingNonFatals = EXPECTED_NON_FATAL_CODES.filter((c) => !nonFatalCodes.has(c));

  return {
    matchedEventCount: matchedEvents.length,
    fatalCount,
    fatalOk: fatalCount >= 1,
    nonFatalCodes: detectedNonFatals,
    missingNonFatals,
    nonFatalsOk: missingNonFatals.length === 0,
    keyValidation,
    piiOk: matchedEvents.length > 0 && piiFindings.length === 0,
    piiFindings,
    issueSummaries: [...issueSummariesMap.values()].sort((a, b) => a.issueId.localeCompare(b.issueId)),
  };
}

export function evaluateTestCConsoleEvents({
  events = [],
  issuesById = new Map(),
  testCStartMs = 0,
  consentGrantedMs = 0,
  expectedSha = '',
}) {
  const preEvents = [];
  const preEventSummaries = [];
  const postEvents = [];
  const customKeys = Object.create(null);
  const piiFindings = [];
  const nonFatalCodes = new Set();
  const issueSummariesMap = new Map();
  let postFatalCount = 0;
  let crashedByAdbFatalCount = 0;
  let selftestHandledCount = 0;
  let unexpectedPostNonFatalCount = 0;

  for (const ev of events) {
    if (!ev || typeof ev !== 'object') continue;
    const evTimeMs = Date.parse(ev.eventTime || '');
    if (!Number.isFinite(evTimeMs) || evTimeMs < testCStartMs) continue;
    if (!expectedSha || ev.customKeys?.source_sha !== expectedSha) continue;

    const details = extractConsoleEventDetails(ev, issuesById);
    if (evTimeMs < consentGrantedMs) {
      preEvents.push(ev);
      preEventSummaries.push({
        issueId: details.issueId,
        errorType: String(details.errorType || ''),
        eventTime: String(ev.eventTime || ''),
        codes: details.matchedCodes,
      });
      continue;
    }

    postEvents.push(ev);
    if (ev.customKeys && typeof ev.customKeys === 'object' && !Array.isArray(ev.customKeys)) {
      for (const [k, v] of Object.entries(ev.customKeys)) {
        addCustomKeyValue(customKeys, k, v);
      }
    }
    piiFindings.push(...scanObjectForPii(ev));

    if (details.errorType === 'FATAL') {
      postFatalCount += 1;
      if (details.isCrashedByAdbFatal) crashedByAdbFatalCount += 1;
    } else if (details.errorType === 'NON_FATAL' || !details.errorType) {
      for (const code of details.matchedCodes) {
        nonFatalCodes.add(code);
      }
      if (details.matchedCodes.includes('selftest:handled')) {
        selftestHandledCount += 1;
      } else if (details.matchedCodes.length === 0) {
        unexpectedPostNonFatalCount += 1;
      }
    }
    recordIssueSummary(issueSummariesMap, details);
  }

  const rawKeyVal = validateCustomKeys(customKeys, expectedSha);
  const keyValidation = {
    ...rawKeyVal,
    ok: postEvents.length > 0 && rawKeyVal.ok,
  };

  return {
    preEventCount: preEvents.length,
    zeroPreEventsOk: preEvents.length === 0,
    preEventSummaries,
    postEventCount: postEvents.length,
    postFatalCount,
    crashedByAdbFatalCount,
    postFatalOk: postFatalCount === 1 && crashedByAdbFatalCount === 1,
    selftestHandledCount,
    unexpectedPostNonFatalCount,
    selftestNonFatalOk: selftestHandledCount === 1 && unexpectedPostNonFatalCount === 0,
    nonFatalCodes: [...nonFatalCodes].sort(),
    keyValidation,
    piiOk: postEvents.length > 0 && piiFindings.length === 0,
    piiFindings,
    issueSummaries: [...issueSummariesMap.values()].sort((a, b) => a.issueId.localeCompare(b.issueId)),
  };
}

/**
 * Enforce fail-closed check statuses for an emulator phase: if executionCompleted is false,
 * every dependent check and any unreached expected check becomes NOT_RUN (never PASS).
 */
export function finalizePhaseChecks({
  existingChecks = [],
  executionCompleted = false,
  expectedIds = [],
  incompleteReason = 'Emulator execution did not complete',
}) {
  const byId = new Map();
  const extra = [];

  for (const check of existingChecks) {
    if (!check || typeof check.id !== 'string') continue;
    let normalized = { ...check };
    if (!executionCompleted && DEPENDENT_CHECK_IDS.has(normalized.id) && normalized.status !== 'FAIL') {
      normalized = {
        ...normalized,
        status: 'NOT_RUN',
        details: incompleteReason,
      };
    }
    if (expectedIds.includes(normalized.id)) {
      byId.set(normalized.id, normalized);
    } else {
      extra.push(normalized);
    }
  }

  const ordered = [];
  for (const id of expectedIds) {
    if (byId.has(id)) {
      ordered.push(byId.get(id));
    } else {
      const meta = CHECK_METADATA[id] || { phase: 'QA', name: id };
      ordered.push({
        id,
        phase: meta.phase,
        name: meta.name,
        status: 'NOT_RUN',
        details: incompleteReason,
      });
    }
  }
  return [...ordered, ...extra];
}

/**
 * Overall status is PASS only when every expected check id is present and PASS
 * (or INFO for explicitly allowed informational checks), and no check has FAIL, NOT_RUN, or any non-PASS/INFO status.
 */
export function evaluateOverallStatus(checks, expectedCheckIds = EXPECTED_ALL_CHECK_IDS) {
  if (!Array.isArray(checks) || checks.length === 0) return 'FAIL';
  const byId = new Map();
  for (const check of checks) {
    if (!check || (check.status !== 'PASS' && check.status !== 'INFO')) return 'FAIL';
    if (typeof check.id === 'string') byId.set(check.id, check);
  }
  for (const expectedId of expectedCheckIds) {
    const check = byId.get(expectedId);
    if (!check) return 'FAIL';
    if (INFO_ALLOWED_CHECK_IDS.has(expectedId)) {
      if (check.status !== 'PASS' && check.status !== 'INFO') return 'FAIL';
    } else if (check.status !== 'PASS') {
      return 'FAIL';
    }
  }
  return 'PASS';
}

export function formatStepSummaryMarkdown(summary) {
  const lines = [
    '## Android Crashlytics Diagnostics QA',
    '',
    `- **Overall Status**: **${summary.overallStatus || 'FAIL'}**`,
    `- **Collection OFF PR**: #${summary.offPr} (\`${summary.offSha}\`, run \`${summary.offRunId}\`)`,
    `- **Collection ON PR**: #${summary.onPr} (\`${summary.onSha}\`, run \`${summary.onRunId}\`)`,
    '',
    '| Check | Phase | Result | Details |',
    '|---|---|---|---|',
  ];

  for (const check of summary.checks || []) {
    const details = String(check.details || '').replace(/\\/g, '\\\\').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
    lines.push(`| ${check.name} | ${check.phase} | **${check.status}** | ${details} |`);
  }

  const testAFiles = redactFileListing(summary.testA?.filesListing || []);
  const testBPreFiles = redactFileListing(summary.testB?.preRelaunchFilesListing || []);
  const testBOfflineFiles = redactFileListing(summary.testB?.offlineFilesListing || []);
  const testBOnlineFiles = redactFileListing(summary.testB?.onlineFilesListing || []);

  lines.push('');
  lines.push('### Test A (Collection OFF) — Safe Evidence');
  lines.push(`- App \`files/\` entries (${testAFiles.length}): \`${JSON.stringify(testAFiles)}\``);
  lines.push(`- Diagnostics hosts observed: \`${JSON.stringify(summary.testA?.matchedDiagnosticsHosts || {})}\``);
  if (summary.testA?.diagnosticsHostsByWindow) {
    lines.push(`- Diagnostics hosts by window: \`${JSON.stringify(summary.testA.diagnosticsHostsByWindow)}\``);
  }
  if (summary.testA?.internetHostsByWindow) {
    lines.push(`- Non-diagnostics internet hosts by window: \`${JSON.stringify(summary.testA.internetHostsByWindow)}\``);
  }
  if (summary.testA?.routeDevByWindow) {
    lines.push(`- Default route interface by window: \`${JSON.stringify(summary.testA.routeDevByWindow)}\``);
  }
  if (summary.testA?.uidNetstats?.available) {
    lines.push(`- App UID network counters (secondary, informational): \`${JSON.stringify(summary.testA.uidNetstats)}\``);
  }
  lines.push(`- All captured hostnames (counts): \`${JSON.stringify(summary.testA?.networkHostCounts || {})}\``);

  lines.push('');
  lines.push('### Test B (Collection ON) — Safe Evidence');
  lines.push(`- Allowlisted custom keys: \`${JSON.stringify(summary.testB?.allowlistedKeys || {})}\``);
  lines.push(`- Detected events: \`${JSON.stringify(summary.testB?.detectedEvents || {})}\``);
  lines.push(`- Pre-relaunch offline \`files/\` entries (${testBPreFiles.length}): \`${JSON.stringify(testBPreFiles)}\``);
  lines.push(`- Post-relaunch offline \`files/\` entries (${testBOfflineFiles.length}): \`${JSON.stringify(testBOfflineFiles)}\``);
  lines.push(`- Online \`files/\` entries after drain wait (${testBOnlineFiles.length}): \`${JSON.stringify(testBOnlineFiles)}\``);
  lines.push(`- Offline diagnostics hosts: \`${JSON.stringify(summary.testB?.offlineDiagnosticsHosts || {})}\``);
  lines.push(`- Online diagnostics hosts: \`${JSON.stringify(summary.testB?.onlineDiagnosticsHosts || {})}\``);
  if (summary.testB?.onlineInternetHosts) {
    lines.push(`- Online non-diagnostics internet hosts: \`${JSON.stringify(summary.testB.onlineInternetHosts)}\``);
  }
  if (summary.testB?.routeDevByWindow) {
    lines.push(`- Default route interface by window: \`${JSON.stringify(summary.testB.routeDevByWindow)}\``);
  }

  if (summary.console) {
    lines.push('');
    lines.push('### Test B — Crashlytics Console Verification');
    lines.push(`- Matched console events: \`${summary.console.matchedEventCount ?? 0}\` (fatal: \`${summary.console.fatalCount ?? 0}\`, non-fatals: \`${JSON.stringify(summary.console.nonFatalCodes || [])}\`)`);
    lines.push(`- Console allowlisted custom keys: \`${JSON.stringify(summary.console.allowlistedKeys || {})}\``);
    lines.push(`- Console issues: \`${JSON.stringify(summary.console.issueSummaries || [])}\``);
  }
  lines.push('');
  return lines.join('\n');
}

export function formatTestCStepSummaryMarkdown(summary) {
  const lines = [
    '## Android Consent-Gating QA (Test C)',
    '',
    `- **Overall Status**: **${summary.overallStatus || 'FAIL'}**`,
    `- **Gate PR**: #${summary.gatePr} (\`${summary.gateSha}\`, run \`${summary.gateRunId}\`)`,
    '',
    '| Check | Phase | Result | Details |',
    '|---|---|---|---|',
  ];

  for (const check of summary.checks || []) {
    const details = String(check.details || '').replace(/\\/g, '\\\\').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
    lines.push(`| ${check.name} | ${check.phase} | **${check.status}** | ${details} |`);
  }

  lines.push('');
  lines.push('### Static Manifest Check');
  lines.push(`- Tool: \`${summary.staticManifest?.tool || 'unknown'}\`, \`FirebaseInitProvider\` present: \`${Boolean(summary.staticManifest?.hasFirebaseInitProvider)}\`, \`firebase_crashlytics_collection_enabled\`: \`${summary.staticManifest?.crashlyticsCollectionEnabled ?? 'unknown'}\``);

  lines.push('');
  lines.push('### Test C Phase PRE (No Consent) — Safe Evidence');
  lines.push(`- PRE crash timestamp: \`${summary.pre?.crashTimestampIso || 'none'}\``);
  lines.push(`- App data dir categories (redacted counts): \`${JSON.stringify(summary.pre?.fileCategories?.rootCounts || {})}\` (total redacted entries: \`${summary.pre?.fileCategories?.totalRedactedEntries ?? 0}\`)`);
  lines.push(`- Forbidden pre-consent file categories matched: \`${JSON.stringify(summary.pre?.forbiddenFileCategories || {})}\``);
  lines.push(`- PRE diagnostics hosts observed: \`${JSON.stringify(summary.pre?.diagnosticsHosts || {})}\``);
  if (summary.pre?.diagnosticsHostsByWindow) {
    lines.push(`- PRE diagnostics hosts by window: \`${JSON.stringify(summary.pre.diagnosticsHostsByWindow)}\``);
  }
  if (summary.pre?.internetHostsByWindow) {
    lines.push(`- PRE non-diagnostics internet hosts by window: \`${JSON.stringify(summary.pre.internetHostsByWindow)}\``);
  }
  if (summary.pre?.routeDevByWindow) {
    lines.push(`- PRE default route interface by window: \`${JSON.stringify(summary.pre.routeDevByWindow)}\``);
  }
  lines.push(`- PRE all captured hostnames (counts): \`${JSON.stringify(summary.pre?.networkHostCounts || {})}\``);

  lines.push('');
  lines.push('### Test C Phase POST (Consent Granted) — Safe Evidence');
  lines.push(`- Consent granted timestamp: \`${summary.post?.consentGrantedTimestampIso || 'none'}\``);
  lines.push(`- POST positive file control categories matched: \`${JSON.stringify(summary.post?.matchedFileCategories || {})}\` (matched redacted paths: \`${summary.post?.matchedFileCount ?? 0}\`)`);
  lines.push(`- POST drain file categories (redacted counts): \`${JSON.stringify(summary.post?.drainFileCategories?.rootCounts || {})}\``);
  lines.push(`- POST diagnostics hosts observed: \`${JSON.stringify(summary.post?.diagnosticsHosts || {})}\` (connections: \`${JSON.stringify(summary.post?.diagnosticsConnectionHosts || {})}\`)`);
  lines.push(`- POST non-diagnostics internet hosts: \`${JSON.stringify(summary.post?.internetHosts || {})}\``);
  lines.push(`- POST all captured hostnames (counts): \`${JSON.stringify(summary.post?.networkHostCounts || {})}\``);

  if (summary.console) {
    lines.push('');
    lines.push('### Test C — Crashlytics Console Verification');
    lines.push(`- PRE window console events (expected 0): \`${summary.console.preEventCount ?? 0}\``);
    lines.push(`- POST window console events: \`${summary.console.postEventCount ?? 0}\` (fatal: \`${summary.console.postFatalCount ?? 0}\`, selftest:handled: \`${summary.console.selftestHandledCount ?? 0}\`, non-fatals: \`${JSON.stringify(summary.console.nonFatalCodes || [])}\`)`);
    lines.push(`- Console allowlisted custom keys: \`${JSON.stringify(summary.console.allowlistedKeys || {})}\``);
    lines.push(`- Console issues: \`${JSON.stringify(summary.console.issueSummaries || [])}\``);
  }
  lines.push('');
  return lines.join('\n');
}

export function parseAppUidFromPackageDumpsys(output) {
  const text = String(output || '');
  const trimmed = text.trim();
  if (/^\d+$/.test(trimmed)) return trimmed;
  const match = text.match(/\b(?:userId|appId)=(\d+)\b/);
  return match ? match[1] : '';
}

function parseDumpsysNetstatsUidBytes(dumpsysOutput, uidStr) {
  const lines = String(dumpsysOutput || '').split(/\r?\n/);
  const hasUidStatsSection = lines.some((l) => /^Uid stats:/i.test(l.trim()));

  let currentSection = '';
  let inUidBlock = false;
  let currentSet = 'DEFAULT';
  const buckets = { nonAll: { rxBytes: 0, txBytes: 0, entries: 0 }, all: { rxBytes: 0, txBytes: 0, entries: 0 } };

  const addBytes = (setKey, rx, tx) => {
    const target = setKey === 'ALL' ? buckets.all : buckets.nonAll;
    target.rxBytes += rx;
    target.txBytes += tx;
    target.entries += 1;
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    if (
      /^(?:Active interfaces|Active UID interfaces|Dev stats|Xt stats|Uid stats|Uid tag stats):/i.test(line)
      || (!/^\s/.test(rawLine) && /:$/.test(line) && !/^NetworkStatsHistory:/i.test(line))
    ) {
      currentSection = line;
      inUidBlock = false;
      continue;
    }

    if (hasUidStatsSection && !/^Uid stats:/i.test(currentSection)) {
      inUidBlock = false;
      continue;
    }

    const uidMatch = line.match(/\buid=(\d+)\b/);
    if (uidMatch) {
      const lineUid = uidMatch[1];
      const tagMatch = line.match(/\btag=(0x[0-9a-f]+)\b/i);
      const isZeroTag = !tagMatch || /^0x0+$/i.test(tagMatch[1]);
      const setMatch = line.match(/\bset=(DEFAULT|FOREGROUND|BACKGROUND|ALL)\b/i);
      currentSet = setMatch ? setMatch[1].toUpperCase() : 'DEFAULT';
      inUidBlock = lineUid === uidStr && isZeroTag;

      const inlineRx = line.match(/\b(?:rxBytes|rb)=(\d+)\b/);
      const inlineTx = line.match(/\b(?:txBytes|tb)=(\d+)\b/);
      if (inUidBlock && (inlineRx || inlineTx)) {
        addBytes(currentSet, Number(inlineRx?.[1] || 0), Number(inlineTx?.[1] || 0));
      }
      continue;
    }

    if (inUidBlock) {
      const histRx = line.match(/\b(?:rb|rxBytes)=(\d+)\b/);
      const histTx = line.match(/\b(?:tb|txBytes)=(\d+)\b/);
      if (histRx || histTx) {
        addBytes(currentSet, Number(histRx?.[1] || 0), Number(histTx?.[1] || 0));
      }
    }
  }

  const chosen = buckets.nonAll.entries > 0 ? buckets.nonAll : buckets.all;
  return {
    available: chosen.entries > 0,
    source: chosen.entries > 0 ? 'dumpsys_netstats' : 'none',
    uid: uidStr,
    rxBytes: chosen.rxBytes,
    txBytes: chosen.txBytes,
    matchedEntries: chosen.entries,
  };
}

function parseXtQtaguidUidBytes(xtQtaguidOutput, uidStr) {
  const lines = String(xtQtaguidOutput || '').split(/\r?\n/);
  let rxBytes = 0;
  let txBytes = 0;
  let matchedEntries = 0;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('idx')) continue;
    const cols = line.split(/\s+/);
    if (cols.length < 8) continue;
    const [, iface, acctTag, uidCol, , rxCol, , txCol] = cols;
    if (iface === 'lo') continue;
    if (uidCol === uidStr && /^0x0+$/i.test(acctTag)) {
      const rx = Number(rxCol);
      const tx = Number(txCol);
      if (Number.isFinite(rx) && Number.isFinite(tx)) {
        rxBytes += rx;
        txBytes += tx;
        matchedEntries += 1;
      }
    }
  }

  return {
    available: matchedEntries > 0,
    source: matchedEntries > 0 ? 'xt_qtaguid' : 'none',
    uid: uidStr,
    rxBytes,
    txBytes,
    matchedEntries,
  };
}

export function parseUidNetstatsBytes({ dumpsysOutput = '', xtQtaguidOutput = '', uid = '' }) {
  const uidStr = String(uid || '').trim();
  if (!/^\d+$/.test(uidStr)) {
    return { available: false, source: 'none', uid: uidStr, rxBytes: 0, txBytes: 0, matchedEntries: 0 };
  }
  const dumpsysParsed = parseDumpsysNetstatsUidBytes(dumpsysOutput, uidStr);
  if (dumpsysParsed.available) return dumpsysParsed;

  const xtParsed = parseXtQtaguidUidBytes(xtQtaguidOutput, uidStr);
  if (xtParsed.available) return xtParsed;

  return { available: false, source: 'none', uid: uidStr, rxBytes: 0, txBytes: 0, matchedEntries: 0 };
}

export function computeUidNetstatsDelta(before, after) {
  const uid = after?.uid || before?.uid || '';
  const available = Boolean(after?.available);
  return {
    uid,
    available,
    beforeAvailable: Boolean(before?.available),
    source: after?.source || before?.source || 'none',
    beforeRxBytes: before?.rxBytes ?? 0,
    beforeTxBytes: before?.txBytes ?? 0,
    afterRxBytes: after?.rxBytes ?? 0,
    afterTxBytes: after?.txBytes ?? 0,
    deltaRxBytes: available ? Math.max(0, (after.rxBytes || 0) - (before?.rxBytes || 0)) : null,
    deltaTxBytes: available ? Math.max(0, (after.txBytes || 0) - (before?.txBytes || 0)) : null,
  };
}

export function parsePcapIoStatSummary(ioStatText) {
  const text = String(ioStatText || '');
  // Matches tshark `-q -z io,stat,0` row like `| 0.000 <> 120.5 |   185 |   24680 |`
  const rowMatch = text.match(/\|\s*[0-9.]+\s*<>\s*(?:[0-9.]+|Dur)\s*\|\s*(\d+)\s*\|\s*(\d+)\s*\|/i);
  if (rowMatch) {
    return { frames: Number(rowMatch[1]), bytes: Number(rowMatch[2]) };
  }
  return { frames: null, bytes: null };
}
