import { createSign } from 'node:crypto';

export const ALLOWED_CUSTOM_KEYS = Object.freeze([
  'channel',
  'source_sha',
  'code',
  'stage',
  'js_file',
  'js_line',
]);

export const STAGE_ALLOWED_CUSTOM_KEYS = Object.freeze([
  ...ALLOWED_CUSTOM_KEYS,
  'qa_run',
]);

export const QA_RUN_MARKER_RE = /^[a-z0-9-]{1,40}$/;

const ALLOWED_KEY_SET = new Set(ALLOWED_CUSTOM_KEYS);
const STAGE_ALLOWED_KEY_SET = new Set(STAGE_ALLOWED_CUSTOM_KEYS);

export function isValidQaRunMarker(marker) {
  return typeof marker === 'string' && QA_RUN_MARKER_RE.test(marker);
}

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

export const EXPECTED_T014_CORE_CHECK_IDS = Object.freeze([
  't014_core_static_manifest',
  'd1_refusal_no_thanks',
  'd1_network_verified',
  'd1_no_diagnostics_network',
  'd2_back_keeps_unset',
  'd2_network_verified',
  'd2_no_diagnostics_network',
  'd3_grant_and_upload',
  'd14_idempotent_grant',
  'd12_cold_start_selftest',
  'd13_cleanup_failure_refuses_grant',
  'd10_prefs_write_failure',
  'd10_network_verified',
  'd10_no_crashlytics_network',
  'd11_bmgr_backup_restore',
]);

export const EXPECTED_T014_CORE_CONSOLE_CHECK_IDS = Object.freeze([
  'console_d1_zero_events',
  'console_d2_zero_events',
  'console_d3_events',
  'console_d12_selftest',
  'console_t014_core_keys_allowlist',
  'console_t014_core_no_pii',
]);

export const EXPECTED_ALL_T014_CORE_CHECK_IDS = Object.freeze([
  ...EXPECTED_T014_CORE_CHECK_IDS,
  ...EXPECTED_T014_CORE_CONSOLE_CHECK_IDS,
]);

export const EXPECTED_T014_WITHDRAWAL_A_CHECK_IDS = Object.freeze([
  'd4_withdraw_restart',
  'd4_network_verified',
  'd4_no_post_cutoff_upload_network',
  'd4a_crash_after_cutoff',
  'd4a_crash_during_prefs_write',
  'd4a_no_diagnostics_network',
  'd4b_kill_before_cutoff',
]);

export const EXPECTED_T014_WITHDRAWAL_A_CONSOLE_CHECK_IDS = Object.freeze([
  'console_d4_zero_post_cutoff_events',
  'console_d4a_zero_events',
  'console_d4b_zero_events',
]);

export const EXPECTED_ALL_T014_WITHDRAWAL_A_CHECK_IDS = Object.freeze([
  ...EXPECTED_T014_WITHDRAWAL_A_CHECK_IDS,
  ...EXPECTED_T014_WITHDRAWAL_A_CONSOLE_CHECK_IDS,
]);

export const EXPECTED_T014_WITHDRAWAL_B_CHECK_IDS = Object.freeze([
  'd5_offline_withdraw_online',
  'd5_no_upload_network',
  'd6_reenable_after_withdraw',
  'd15_in_flight_withdraw',
  'd15_window_within_cap',
]);

export const EXPECTED_T014_WITHDRAWAL_B_CONSOLE_CHECK_IDS = Object.freeze([
  'console_d5_zero_events',
  'console_d6_post_reenable_only',
  'console_d15_classified',
  'console_t014_withdrawal_keys_allowlist',
  'console_t014_withdrawal_no_pii',
]);

export const EXPECTED_ALL_T014_WITHDRAWAL_B_CHECK_IDS = Object.freeze([
  ...EXPECTED_T014_WITHDRAWAL_B_CHECK_IDS,
  ...EXPECTED_T014_WITHDRAWAL_B_CONSOLE_CHECK_IDS,
]);

export const EXPECTED_T014_WITHDRAWAL_CHECK_IDS = Object.freeze([
  ...EXPECTED_T014_WITHDRAWAL_A_CHECK_IDS,
  ...EXPECTED_T014_WITHDRAWAL_B_CHECK_IDS,
]);

export const EXPECTED_T014_WITHDRAWAL_CONSOLE_CHECK_IDS = Object.freeze([
  ...EXPECTED_T014_WITHDRAWAL_A_CONSOLE_CHECK_IDS,
  ...EXPECTED_T014_WITHDRAWAL_B_CONSOLE_CHECK_IDS,
]);

export const EXPECTED_ALL_T014_WITHDRAWAL_CHECK_IDS = Object.freeze([
  ...EXPECTED_T014_WITHDRAWAL_CHECK_IDS,
  ...EXPECTED_T014_WITHDRAWAL_CONSOLE_CHECK_IDS,
]);

export const EXPECTED_T014_D7_CHECK_IDS = Object.freeze([
  'd7_same_debug_signature',
  'd7_main_legacy_files_present',
  'd7_upgrade_system_trigger_cleanup',
  'd7_network_verified',
  'd7_no_diagnostics_network',
]);

export const EXPECTED_T014_D7_GATED_CHECK_IDS = Object.freeze([
  'd7_same_debug_signature',
  'd7_gated_pre_upgrade_clean',
  'd7_pre_network_verified',
  'd7_pre_no_diagnostics_network',
  'd7_gated_upgrade_preserves_unset',
  'd7_gated_upgrade_preserves_denied',
  'd7_network_verified',
  'd7_no_diagnostics_network',
]);

export const EXPECTED_T014_D8_CHECK_IDS = Object.freeze([
  'd8_static_production_manifest_and_bundle',
  'd8_package_security_tests',
  'd8_emulator_no_prompt_no_files',
  'd8_direct_bridge_rejected',
  'd8_network_verified',
  'd8_no_diagnostics_network',
]);

export const EXPECTED_T014_D9_CHECK_IDS = Object.freeze([
  'd9_same_debug_signature',
  'd9_upgrade_system_trigger_disabled',
  'd9_pre_choice_network_verified',
  'd9_pre_choice_no_diagnostics_network',
  'd9_refuse_after_bump',
  'd9_refuse_network_verified',
  'd9_refuse_no_diagnostics_network',
  'd9_agree_after_bump',
]);

export const EXPECTED_T014_D9_CONSOLE_CHECK_IDS = Object.freeze([
  'console_d9_zero_pre_consent_events',
  'console_d9_post_consent_events',
  'console_d9_keys_allowlist',
  'console_d9_no_pii',
]);

export const EXPECTED_ALL_T014_D9_CHECK_IDS = Object.freeze([
  ...EXPECTED_T014_D9_CHECK_IDS,
  ...EXPECTED_T014_D9_CONSOLE_CHECK_IDS,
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
  ...EXPECTED_T014_CORE_CHECK_IDS.filter((id) => id !== 't014_core_static_manifest' && id !== 'd1_refusal_no_thanks'),
  ...EXPECTED_T014_CORE_CONSOLE_CHECK_IDS,
  ...EXPECTED_T014_WITHDRAWAL_A_CHECK_IDS.filter((id) => id !== 'd4_withdraw_restart'),
  ...EXPECTED_T014_WITHDRAWAL_A_CONSOLE_CHECK_IDS,
  ...EXPECTED_T014_WITHDRAWAL_B_CHECK_IDS.filter((id) => id !== 'd5_offline_withdraw_online'),
  ...EXPECTED_T014_WITHDRAWAL_B_CONSOLE_CHECK_IDS,
  ...EXPECTED_T014_D7_CHECK_IDS.filter((id) => id !== 'd7_same_debug_signature'),
  ...EXPECTED_T014_D7_GATED_CHECK_IDS.filter((id) => id !== 'd7_same_debug_signature'),
  ...EXPECTED_T014_D8_CHECK_IDS.filter((id) => id !== 'd8_static_production_manifest_and_bundle' && id !== 'd8_package_security_tests'),
  ...EXPECTED_T014_D9_CHECK_IDS.filter((id) => id !== 'd9_same_debug_signature'),
  ...EXPECTED_T014_D9_CONSOLE_CHECK_IDS,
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

/**
 * Determine whether the base (`main`) APK in D7 uses pre-T014 eager initialization (`legacy`,
 * FirebaseInitProvider present) or T014 consent-gated initialization (`gated`, FirebaseInitProvider absent).
 * Returns `{ determinable: false, mode: 'unknown', ... }` on empty/unparseable manifests.
 */
export function detectD7OldBuildMode(manifestText) {
  const text = String(manifestText || '');
  const base = inspectMergedManifestForFirebaseInit(text);
  const hasManifestRoot = /<manifest\b|\bE:\s*manifest\b/i.test(text);
  const hasApplicationEl = /<application\b|\bE:\s*application\b/i.test(text);
  if (base.reason === 'empty_manifest' || !hasManifestRoot || !hasApplicationEl) {
    return {
      determinable: false,
      mode: 'unknown',
      reason: base.reason === 'empty_manifest' ? 'empty_manifest' : 'unparseable_manifest',
      manifestInfo: base,
    };
  }
  if (base.hasFirebaseInitProvider) {
    return {
      determinable: true,
      mode: 'legacy',
      reason: 'firebase_init_provider_present',
      manifestInfo: base,
    };
  }
  return {
    determinable: true,
    mode: 'gated',
    reason: 'firebase_init_provider_absent',
    manifestInfo: base,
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

export function validateCustomKeys(customKeysMap, expectedSha, options = {}) {
  const keys = Object.keys(customKeysMap || {});
  const channelValues = Array.isArray(customKeysMap?.channel) ? customKeysMap.channel : [];
  const channelOk = channelValues.length > 0 && channelValues.every((v) => v === 'stage');
  const allowQaRun = Boolean(options?.allowStageQaRun) && channelOk;
  const activeAllowlist = allowQaRun ? STAGE_ALLOWED_CUSTOM_KEYS : ALLOWED_CUSTOM_KEYS;
  const activeKeySet = allowQaRun ? STAGE_ALLOWED_KEY_SET : ALLOWED_KEY_SET;

  const disallowedKeys = keys.filter((k) => !activeKeySet.has(k)).sort();
  const safeKeys = {};
  for (const key of activeAllowlist) {
    if (Object.hasOwn(customKeysMap, key)) {
      safeKeys[key] = [...customKeysMap[key]];
    }
  }

  const shaValues = safeKeys.source_sha || [];
  const shaOk = Boolean(expectedSha) && shaValues.length > 0 && shaValues.every((v) => v === expectedSha);
  const expectedRunMarker = typeof options?.expectedRunMarker === 'string' ? options.expectedRunMarker.trim() : '';
  const runMarkerValues = safeKeys.qa_run || [];
  const runMarkerOk = !expectedRunMarker
    || (allowQaRun && runMarkerValues.length > 0 && runMarkerValues.every((v) => v === expectedRunMarker));

  return {
    ok: disallowedKeys.length === 0 && channelOk && shaOk && runMarkerOk,
    disallowedKeys,
    channelOk,
    shaOk,
    runMarkerOk,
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
  t014_core_static_manifest: { phase: 'T014 Static', name: 'Merged manifest has no FirebaseInitProvider, eligibility=true, components disabled' },
  d1_refusal_no_thanks: { phase: 'D1', name: 'Prompt Reject all -> denied, 0 SDK files, no re-prompt' },
  d1_network_verified: { phase: 'D1', name: 'D1 internet control (eth0 route, non-diagnostics host)' },
  d1_no_diagnostics_network: { phase: 'D1', name: 'D1 zero diagnostics DNS/SNI' },
  d2_back_keeps_unset: { phase: 'D2', name: 'Prompt Back -> unset, 0 SDK files, prompt returns' },
  d2_network_verified: { phase: 'D2', name: 'D2 internet control (eth0 route, non-diagnostics host)' },
  d2_no_diagnostics_network: { phase: 'D2', name: 'D2 zero diagnostics DNS/SNI' },
  d3_grant_and_upload: { phase: 'D3', name: 'Grant via prompt -> selftest, crash, drain' },
  d14_idempotent_grant: { phase: 'D14', name: 'Double grant while running is a no-op with intact SDK files' },
  d12_cold_start_selftest: { phase: 'D12', name: 'Cold start without re-granting attaches reporter & sends selftest' },
  d13_cleanup_failure_refuses_grant: { phase: 'D13', name: 'Injected cleanup failure refuses grant and retries next start' },
  d10_prefs_write_failure: { phase: 'D10', name: 'Injected prefs write failure on grant, withdrawal & reconcile' },
  d10_network_verified: { phase: 'D10', name: 'D10 internet control (eth0 route, non-diagnostics host)' },
  d10_no_crashlytics_network: { phase: 'D10', name: 'D10 zero Crashlytics upload after cutoff' },
  d11_bmgr_backup_restore: { phase: 'D11', name: 'bmgr backup + restore of granted install yields unset & prompt' },
  console_d1_zero_events: { phase: 'Console Core', name: 'D1 console has ZERO events' },
  console_d2_zero_events: { phase: 'Console Core', name: 'D2 console has ZERO events' },
  console_d3_events: { phase: 'Console Core', name: 'D3 console has 1 FATAL + selftest after consent, 0 before' },
  console_d12_selftest: { phase: 'Console Core', name: 'D12 console has selftest:handled on cold start' },
  console_t014_core_keys_allowlist: { phase: 'Console Core', name: 'T014 Core console customKeys allowlist, channel=stage & source_sha' },
  console_t014_core_no_pii: { phase: 'Console Core', name: 'T014 Core console events contain no PII' },
  d4_withdraw_restart: { phase: 'D4', name: 'Withdraw in Account -> :restart, gate/transport disabled, 0 SDK files, fid_delete' },
  d4_network_verified: { phase: 'D4', name: 'D4 post-cutoff internet control' },
  d4_no_post_cutoff_upload_network: { phase: 'D4', name: 'D4 zero post-cutoff Crashlytics upload traffic' },
  d4a_crash_after_cutoff: { phase: 'D4a', name: 'Crash right after step 2 cutoff -> reconciled denied, 0 files, no fid_delete' },
  d4a_crash_during_prefs_write: { phase: 'D4a', name: 'Crash during step 4 prefs write -> reconciled denied, 0 files, no fid_delete' },
  d4a_no_diagnostics_network: { phase: 'D4a', name: 'D4a zero diagnostics traffic after cutoff' },
  d4b_kill_before_cutoff: { phase: 'D4b', name: 'Kill between steps 1 and 2 keeps consent granted' },
  d5_offline_withdraw_online: { phase: 'D5', name: 'Offline crash -> withdraw -> back online + jobscheduler run -> 0 SDK files' },
  d5_no_upload_network: { phase: 'D5', name: 'D5 zero crashlyticsreports-pa traffic after withdrawal' },
  d6_reenable_after_withdraw: { phase: 'D6', name: 'Withdrawn -> restart -> re-enable -> selftest + crash drain' },
  d15_in_flight_withdraw: { phase: 'D15', name: 'Online in-flight upload + withdrawal confirms restart & cleanup' },
  d15_window_within_cap: { phase: 'D15', name: 'D15 measured in-flight/kill window <= 5s cap' },
  console_d4_zero_post_cutoff_events: { phase: 'Console Withdrawal', name: 'D4 console has zero post-cutoff events' },
  console_d4a_zero_events: { phase: 'Console Withdrawal', name: 'D4a console has zero crash events' },
  console_d4b_zero_events: { phase: 'Console Withdrawal', name: 'D4b console has zero crash events' },
  console_d5_zero_events: { phase: 'Console Withdrawal', name: 'D5 pre-withdrawal offline crash never reaches console' },
  console_d6_post_reenable_only: { phase: 'Console Withdrawal', name: 'D6 console has events after re-enable only' },
  console_d15_classified: { phase: 'Console Withdrawal', name: 'D15 console classifies pre-cutoff only & zero post-cutoff leaks' },
  console_t014_withdrawal_keys_allowlist: { phase: 'Console Withdrawal', name: 'T014 Withdrawal console customKeys allowlist, channel=stage & source_sha' },
  console_t014_withdrawal_no_pii: { phase: 'Console Withdrawal', name: 'T014 Withdrawal console events contain no PII' },
  d7_same_debug_signature: { phase: 'D7', name: 'main and T014 APKs share the exact debug signing certificate' },
  d7_main_legacy_files_present: { phase: 'D7', name: 'main APK run + crash produces legacy SDK files' },
  d7_upgrade_system_trigger_cleanup: { phase: 'D7', name: 'Upgrade to T014 + system-triggered start disables transport & cleans legacy files' },
  d7_gated_pre_upgrade_clean: { phase: 'D7', name: 'Pre-upgrade T014 build (unset): 0 SDK files & components disabled before consent' },
  d7_pre_network_verified: { phase: 'D7', name: 'D7 pre-upgrade internet control (eth0 route, non-diagnostics host)' },
  d7_pre_no_diagnostics_network: { phase: 'D7', name: 'D7 pre-upgrade zero diagnostics traffic without consent' },
  d7_gated_upgrade_preserves_unset: { phase: 'D7', name: 'Upgrade preserves unset consent -> prompt shown, transport disabled, 0 SDK files' },
  d7_gated_upgrade_preserves_denied: { phase: 'D7', name: 'Upgrade preserves explicit denied -> still denied, gate disabled, 0 SDK files' },
  d7_network_verified: { phase: 'D7', name: 'D7 internet control (eth0 route, non-diagnostics host)' },
  d7_no_diagnostics_network: { phase: 'D7', name: 'D7 zero diagnostics traffic before consent' },
  d8_static_production_manifest_and_bundle: { phase: 'D8', name: 'Production APK manifest is eligible (Gate F) & www bundle omits the Stage QA hook' },
  d8_package_security_tests: { phase: 'D8', name: 'mobile-poker security & channel package tests pass' },
  d8_emulator_no_prompt_no_files: { phase: 'D8', name: 'Production APK emulator cold start shows the consent prompt & 0 SDK files before consent' },
  d8_direct_bridge_rejected: { phase: 'D8', name: 'Production bridge: Stage QA hook absent, eligible, Firebase not initialised before consent' },
  d8_network_verified: { phase: 'D8', name: 'D8 internet control (eth0 route, non-diagnostics host)' },
  d8_no_diagnostics_network: { phase: 'D8', name: 'D8 zero diagnostics traffic on Production' },
  d9_same_debug_signature: { phase: 'D9', name: 'Base and consent-version-bumped APKs share debug signing certificate' },
  d9_upgrade_system_trigger_disabled: { phase: 'D9', name: 'Upgrade to higher consent version + system trigger disables transport' },
  d9_pre_choice_network_verified: { phase: 'D9', name: 'D9 pre-choice internet control' },
  d9_pre_choice_no_diagnostics_network: { phase: 'D9', name: 'D9 zero diagnostics traffic before answering version-bump prompt' },
  d9_refuse_after_bump: { phase: 'D9', name: 'D9 Reject all -> denied, gate disabled, SDK off' },
  d9_refuse_network_verified: { phase: 'D9', name: 'D9 refusal internet control' },
  d9_refuse_no_diagnostics_network: { phase: 'D9', name: 'D9 zero diagnostics traffic after Reject all' },
  d9_agree_after_bump: { phase: 'D9', name: 'D9 fresh run Accept all -> granted & post-consent upload drained' },
  console_d9_zero_pre_consent_events: { phase: 'Console D9', name: 'D9 console has zero events from pre-upgrade/refusal windows' },
  console_d9_post_consent_events: { phase: 'Console D9', name: 'D9 console has post-consent events after Accept all only' },
  console_d9_keys_allowlist: { phase: 'Console D9', name: 'D9 console customKeys allowlist, channel=stage & source_sha' },
  console_d9_no_pii: { phase: 'Console D9', name: 'D9 console events contain no PII' },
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
  lines.push(...formatScenarioSelectionSection(summary.scenarioSelection));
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
  lines.push(...formatScenarioSelectionSection(summary.scenarioSelection));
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

export const DATATRANSPORT_COMPONENT_NAMES = Object.freeze([
  'com.google.android.datatransport.runtime.scheduling.jobscheduling.JobInfoSchedulerService',
  'com.google.android.datatransport.runtime.scheduling.jobscheduling.AlarmManagerSchedulerBroadcastReceiver',
  'com.google.android.datatransport.runtime.backends.TransportBackendDiscovery',
]);

/**
 * Parse a logcat line's `MM-DD HH:MM:SS.mmm` header into UTC epoch milliseconds.
 */
export function parseLogcatHeaderEpochMs(line, options = {}) {
  const m = String(line || '').match(/^(\d{2})-(\d{2})\s+(\d{2}):(\d{2}):(\d{2})\.(\d{3})\s+/);
  if (!m) return null;
  const month = Number(m[1]);
  const day = Number(m[2]);
  const hour = Number(m[3]);
  const minute = Number(m[4]);
  const second = Number(m[5]);
  const ms = Number(m[6]);
  const tzOffsetMs = Number.isFinite(options.tzOffsetMs) ? options.tzOffsetMs : 0;
  let year = Number.isFinite(options.year) ? options.year : new Date().getUTCFullYear();
  if (Number.isFinite(options.refMonth) && month === 12 && options.refMonth === 1) {
    year -= 1;
  }
  return Date.UTC(year, month - 1, day, hour, minute, second, ms) - tzOffsetMs;
}

/**
 * Extract the step-2 withdrawal cutoff timestamp from `PokerDiagnostics` logcat lines.
 * Prefers explicit `cutoff_ms` / `cutoff_iso` / `cutoff` fields, falling back to logcat header timestamp.
 */
export function parseCutoffTimestampFromLogcat(logcatText, options = {}) {
  const pidSet = normalizePidSet(options.appPids);
  for (const rawLine of String(logcatText || '').split(/\r?\n/)) {
    const line = rawLine.trimEnd();
    if (!line) continue;
    const info = extractLogcatLineInfo(line);
    if (!info || info.tag !== 'PokerDiagnostics') continue;
    if (pidSet.size > 0 && !pidSet.has(info.pid)) continue;
    if (!/\bcutoff(?:_ms|_at|_iso)?\b/i.test(info.message)) continue;

    const msMatch = info.message.match(/\bcutoff(?:_ms|_at)?=(\d{12,})\b/i);
    if (msMatch) {
      return {
        found: true,
        cutoffMs: Number(msMatch[1]),
        source: 'explicit_ms',
        pid: info.pid,
        line: redactInstallationTokens(line),
      };
    }
    const isoMatch = info.message.match(/\bcutoff(?:_iso)?=([0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9:.+-]+Z?)\b/i);
    if (isoMatch) {
      const parsed = Date.parse(isoMatch[1]);
      if (Number.isFinite(parsed)) {
        return {
          found: true,
          cutoffMs: parsed,
          source: 'explicit_iso',
          pid: info.pid,
          line: redactInstallationTokens(line),
        };
      }
    }
    const headerMs = parseLogcatHeaderEpochMs(line, options);
    if (Number.isFinite(headerMs)) {
      return {
        found: true,
        cutoffMs: headerMs,
        source: 'logcat_header',
        pid: info.pid,
        line: redactInstallationTokens(line),
      };
    }
  }
  return { found: false, cutoffMs: null, source: 'none', pid: '', line: '' };
}

/**
 * Extract `fid_delete=ok|failed|timeout|interrupted|not_executed` from `PokerDiagnostics` logcat lines.
 */
export function parseFidDeleteFromLogcat(logcatText, appPids = []) {
  const pidSet = normalizePidSet(appPids);
  for (const rawLine of String(logcatText || '').split(/\r?\n/)) {
    const line = rawLine.trimEnd();
    if (!line) continue;
    const info = extractLogcatLineInfo(line);
    if (!info || info.tag !== 'PokerDiagnostics') continue;
    if (pidSet.size > 0 && !pidSet.has(info.pid)) continue;
    const match = info.message.match(/\bfid_delete=(ok|failed|timeout|interrupted|not_executed)\b/i);
    if (match) {
      return {
        found: true,
        status: match[1].toLowerCase(),
        pid: info.pid,
        line: redactInstallationTokens(line),
      };
    }
  }
  return { found: false, status: '', pid: '', line: '' };
}

/**
 * Extract main-process death or restart timestamp from logcat for D15 window measurement.
 */
export function parseProcessDiedTimestampFromLogcat(logcatText, packageName, pid, options = {}) {
  const pkgEsc = String(packageName || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pidEsc = String(pid || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const diedRe = pidEsc
    ? new RegExp(`Process\\s+${pkgEsc}\\s*\\(pid\\s+${pidEsc}\\)\\s+has\\s+died|Killing\\s+${pidEsc}:${pkgEsc}\\b`, 'i')
    : new RegExp(`Process\\s+${pkgEsc}\\s*\\(pid\\s+\\d+\\)\\s+has\\s+died`, 'i');

  for (const rawLine of String(logcatText || '').split(/\r?\n/)) {
    const line = rawLine.trimEnd();
    if (!line) continue;
    if (!diedRe.test(line)) continue;
    const ts = parseLogcatHeaderEpochMs(line, options);
    if (Number.isFinite(ts)) {
      return { found: true, timestampMs: ts, line: redactInstallationTokens(line) };
    }
  }
  return { found: false, timestampMs: null, line: '' };
}

/**
 * Parse `adb shell dumpsys jobscheduler` entries belonging to `packageName`.
 */
export function parseJobSchedulerJobs(dumpsysOutput, packageName) {
  const pkg = String(packageName || '').trim();
  const lines = String(dumpsysOutput || '').split(/\r?\n/);
  const jobs = [];
  let current = null;

  const flush = () => {
    if (!current) return;
    const isMatch = current.pkg === pkg || current.lines.some((l) => l.includes(`${pkg}/`));
    if (isMatch) {
      let service = current.service;
      if (!service) {
        for (const l of current.lines) {
          const m = l.match(new RegExp(`${pkg.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/([^\\s}]+)`));
          if (m) {
            service = m[1];
            break;
          }
        }
      }
      const isDataTransport = /datatransport|JobInfoSchedulerService|firebase/i.test(service);
      jobs.push({
        jobId: current.jobId,
        service,
        isDataTransport,
      });
    }
    current = null;
  };

  for (const rawLine of lines) {
    const headerMatch = rawLine.match(/^\s*JOB\s+#[^/]+\/(-?\d+):\s+\S+\s+([^\s/]+)\/([^\s]+)/);
    if (headerMatch) {
      flush();
      current = {
        jobId: headerMatch[1],
        pkg: headerMatch[2],
        service: headerMatch[3],
        lines: [rawLine],
      };
      continue;
    }
    if (current) {
      if (/^\s*$/.test(rawLine) || (/^\S/.test(rawLine) && !/^\s*JOB\b/.test(rawLine))) {
        flush();
      } else {
        current.lines.push(rawLine);
      }
    }
  }
  flush();

  const dedup = new Map();
  for (const job of jobs) {
    if (!dedup.has(job.jobId)) dedup.set(job.jobId, job);
  }
  return [...dedup.values()];
}

/**
 * Parse `disabledComponents` and `enabledComponents` for User 0 from `dumpsys package <pkg>`.
 */
export function parseDumpsysPackageComponents(dumpsysOutput, packageName) {
  const pkg = String(packageName || '').trim();
  const lines = String(dumpsysOutput || '').split(/\r?\n/);
  const disabledComponents = new Set();
  const enabledComponents = new Set();
  let inPkg = !pkg;
  let mode = '';

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (pkg && trimmed.startsWith('Package [')) {
      inPkg = trimmed.includes(`[${pkg}]`);
      mode = '';
      continue;
    }
    if (!inPkg) continue;

    if (/^disabledComponents:/i.test(trimmed)) {
      mode = 'disabled';
      continue;
    }
    if (/^enabledComponents:/i.test(trimmed)) {
      mode = 'enabled';
      continue;
    }
    if (/^[A-Za-z0-9_.-]+:/.test(trimmed) || /^User\s+\d+:/.test(trimmed)) {
      mode = '';
      continue;
    }
    if (mode && trimmed) {
      const compName = trimmed.startsWith('.') && pkg ? `${pkg}${trimmed}` : trimmed;
      if (mode === 'disabled') disabledComponents.add(compName);
      else if (mode === 'enabled') enabledComponents.add(compName);
    }
  }

  return {
    foundPackage: inPkg || disabledComponents.size > 0 || enabledComponents.size > 0,
    disabledComponents: [...disabledComponents].sort(),
    enabledComponents: [...enabledComponents].sort(),
  };
}

/**
 * Return true if `logcatText` contains at least one line emitted by the app or naming `packageName`.
 * Used to fail closed when `adb logcat` died and a window is vacuously empty.
 */
export function hasAppLogcatLines(logcatText, packageName, appPids = []) {
  const pidSet = normalizePidSet(appPids);
  const pkg = String(packageName || '').trim();
  for (const rawLine of String(logcatText || '').split(/\r?\n/)) {
    const line = rawLine.trimEnd();
    if (!line) continue;
    if (pkg && line.includes(pkg)) return true;
    const info = extractLogcatLineInfo(line);
    if (!info) continue;
    if (pidSet.size > 0 && pidSet.has(info.pid)) return true;
    if (info.tag === 'PokerDiagnostics' && (pidSet.size === 0 || pidSet.has(info.pid))) return true;
  }
  return false;
}

/**
 * Verify that every component in `componentNames` is effectively disabled at runtime.
 */
export function areComponentsDisabledInRuntime(componentNames, manifestComponents = [], pkgComponents = {}) {
  const targets = Array.isArray(componentNames) ? componentNames.filter(Boolean) : [];
  if (targets.length === 0) {
    return {
      allDisabled: false,
      enabledUnexpectedly: ['no_target_components'],
    };
  }
  if (pkgComponents?.foundPackage === false) {
    return {
      allDisabled: false,
      enabledUnexpectedly: ['package_not_found'],
    };
  }
  const disabledSet = new Set(pkgComponents.disabledComponents || []);
  const enabledSet = new Set(pkgComponents.enabledComponents || []);
  const manifestEnabledByName = new Map(
    (manifestComponents || []).map((c) => [c.name, c.enabled]),
  );

  const enabledUnexpectedly = [];
  for (const name of targets) {
    if (enabledSet.has(name)) {
      enabledUnexpectedly.push(name);
      continue;
    }
    if (disabledSet.has(name)) {
      continue;
    }
    const manifestDefault = manifestEnabledByName.get(name);
    if (manifestDefault !== 'false') {
      enabledUnexpectedly.push(name);
    }
  }
  return {
    allDisabled: enabledUnexpectedly.length === 0,
    enabledUnexpectedly,
  };
}

function normalizeAapt2BoolAttr(rawValue) {
  if (/value\([^)]*\)\s*=\s*(?:"?false"?|\(type 0x12\)0x0\b)/i.test(rawValue)) return 'false';
  if (/value\([^)]*\)\s*=\s*(?:"?true"?|\(type 0x12\)0xffffffff\b|\(type 0x12\)0x1\b)/i.test(rawValue)) return 'true';
  const strMatch = rawValue.match(/\(Raw:\s*"([^"]*)"\)/) || rawValue.match(/="([^"]*)"/);
  return strMatch ? strMatch[1] : null;
}

function resolveComponentClassName(rawName, packageName) {
  const name = String(rawName || '').trim();
  if (!name) return '';
  if (name.startsWith('.') && packageName) return `${packageName}${name}`;
  if (!name.includes('.') && packageName) return `${packageName}.${name}`;
  return name;
}

/**
 * Inspect merged AndroidManifest (aapt2 xmltree or apkanalyzer XML) for T014 gates,
 * eligibility metadata, gate component, and DataTransport component defaults.
 */
export function inspectT014MergedManifest(manifestText, expectedPackage = '') {
  const base = inspectMergedManifestForFirebaseInit(manifestText);
  const text = String(manifestText || '');
  if (!text.trim()) {
    return {
      ...base,
      packageName: '',
      packageOk: false,
      pokerDiagnosticsEnabled: null,
      transportComponents: [],
      gateComponents: [],
      transportDefaultsDisabled: false,
      gateDefaultsDisabled: false,
      ok: false,
    };
  }

  let packageName = '';
  const pkgXmlMatch = text.match(/<manifest\b[^>]*\bpackage="([^"]+)"/i);
  if (pkgXmlMatch) {
    packageName = pkgXmlMatch[1];
  } else {
    const pkgAaptMatch = text.match(/A:\s*(?:http:\/\/schemas\.android\.com\/apk\/res\/android:|android:)?package="([^"]+)"/);
    if (pkgAaptMatch) packageName = pkgAaptMatch[1];
  }

  let pokerDiagnosticsEnabled = null;
  const transportComponents = [];
  const gateComponents = [];

  const classifyComponent = (tag, rawName, enabled) => {
    const name = resolveComponentClassName(rawName, packageName);
    if (!name) return;
    if (/datatransport|firebase/i.test(name)) {
      transportComponents.push({ tag, name, enabled });
    } else if (/PokerDiagnostics|DiagnosticsGate|ConsentGate/i.test(name)) {
      gateComponents.push({ tag, name, enabled });
    }
  };

  if (/<manifest\b/i.test(text)) {
    const diagMeta = text.match(/<meta-data\b[^>]*android:name="poker_diagnostics_enabled"[^>]*android:value="([^"]*)"/i)
      || text.match(/<meta-data\b[^>]*android:value="([^"]*)"[^>]*android:name="poker_diagnostics_enabled"/i);
    if (diagMeta) pokerDiagnosticsEnabled = diagMeta[1].toLowerCase();

    for (const m of text.matchAll(/<(service|receiver|activity-alias)\b([^>]*)>/gi)) {
      const attrs = m[2];
      const rawName = attrs.match(/\bandroid:name="([^"]+)"/i)?.[1] || '';
      const enabled = attrs.match(/\bandroid:enabled="([^"]+)"/i)?.[1]?.toLowerCase() ?? null;
      classifyComponent(m[1].toLowerCase(), rawName, enabled);
    }
  } else {
    const lines = text.split(/\r?\n/);
    let currentEl = null;
    const flushEl = () => {
      if (!currentEl) return;
      if (currentEl.tag === 'meta-data' && currentEl.name === 'poker_diagnostics_enabled') {
        pokerDiagnosticsEnabled = currentEl.value ? currentEl.value.toLowerCase() : null;
      } else if (['service', 'receiver', 'activity-alias'].includes(currentEl.tag) && currentEl.name) {
        classifyComponent(currentEl.tag, currentEl.name, currentEl.enabled);
      }
      currentEl = null;
    };

    for (const line of lines) {
      const elMatch = line.match(/^(\s*)E:\s*(\S+)/);
      if (elMatch) {
        flushEl();
        currentEl = { indent: elMatch[1].length, tag: elMatch[2].toLowerCase(), name: '', enabled: null, value: null };
        continue;
      }
      if (!currentEl) continue;
      const attrMatch = line.match(/^(\s*)A:\s*(.+)$/);
      if (!attrMatch || attrMatch[1].length <= currentEl.indent) continue;
      const attr = attrMatch[2].replace(/^http:\/\/schemas\.android\.com\/apk\/res\/android:/, 'android:');
      if (/^android:name\(/.test(attr)) {
        const nm = attr.match(/="([^"]*)"/) || attr.match(/\(Raw:\s*"([^"]*)"\)/);
        if (nm) currentEl.name = nm[1];
      } else if (/^android:enabled\(/.test(attr)) {
        currentEl.enabled = normalizeAapt2BoolAttr(`value()=${attr.split('=').slice(1).join('=')}`);
      } else if (/^android:value\(/.test(attr)) {
        currentEl.value = normalizeAapt2BoolAttr(attr);
      }
    }
    flushEl();
  }

  const packageOk = !expectedPackage || packageName === expectedPackage;
  const matchedTransport = transportComponents.filter((c) => DATATRANSPORT_COMPONENT_NAMES.includes(c.name));
  const transportDefaultsDisabled = matchedTransport.length >= 1 && matchedTransport.every((c) => c.enabled === 'false');
  const gateDefaultsDisabled = gateComponents.length >= 1 && gateComponents.every((c) => c.enabled === 'false');
  const eligibleAttrPresent = pokerDiagnosticsEnabled === 'true' || pokerDiagnosticsEnabled === 'false';

  return {
    ...base,
    packageName,
    packageOk,
    pokerDiagnosticsEnabled,
    transportComponents,
    gateComponents,
    transportDefaultsDisabled,
    gateDefaultsDisabled,
    ok: base.ok && packageOk && base.crashlyticsCollectionEnabled === 'false' && eligibleAttrPresent && transportDefaultsDisabled && gateDefaultsDisabled,
  };
}

/**
 * Verify that Production `www/` packaged files contain zero Stage QA hook symbols or markers.
 */
export function checkPackagedBundleForStageQaHook(filesMap) {
  const forbiddenPatterns = [
    { kind: 'stage_qa_marker', re: /STAGE_QA_(?:START|END)/ },
    { kind: 'poker_diagnostics_qa', re: /\bPokerDiagnosticsQa\b/ },
    { kind: 'qa_hook_method', re: /\b(?:setRunMarker|qaCrashAfterCutoff|qaCrashDuringPrefsWrite|qaCrashBeforeCutoff|qaFailNextPrefsWrite|qaFailNextCleanup)\b/ },
  ];
  const findings = [];
  for (const [relPath, content] of Object.entries(filesMap || {}).sort(([a], [b]) => a.localeCompare(b))) {
    const text = String(content || '');
    for (const pat of forbiddenPatterns) {
      if (pat.re.test(text)) {
        findings.push({ file: relPath, kind: pat.kind });
      }
    }
  }
  return {
    ok: findings.length === 0,
    findings,
  };
}

/**
 * Locate and increment the integer consent version in `mobile/poker/` source files for D9.
 * Fails closed if zero matches or ambiguous distinct values are found.
 */
export function bumpConsentVersionInSource(filesMap) {
  const candidates = [];
  const patterns = [
    {
      kind: 'java_or_js_const',
      re: /(\b(?:CURRENT_CONSENT_VERSION|DIAGNOSTICS_CONSENT_VERSION|CONSENT_TEXT_VERSION|CONSENT_VERSION)\s*=\s*)(\d+)(\b)/g,
    },
    {
      kind: 'android_xml_int',
      re: /(<integer\s+name="poker_diagnostics_consent_version"[^>]*>)(\d+)(<\/integer>)/g,
    },
  ];

  for (const [filePath, raw] of Object.entries(filesMap || {}).sort(([a], [b]) => a.localeCompare(b))) {
    const content = String(raw || '');
    for (const { kind, re } of patterns) {
      for (const match of content.matchAll(re)) {
        candidates.push({
          filePath,
          kind,
          version: Number(match[2]),
          index: match.index,
          fullMatch: match[0],
          prefix: match[1],
          suffix: match[3],
        });
      }
    }
  }

  if (candidates.length === 0) {
    throw new Error('Consent version constant not found in mobile/poker sources');
  }
  const uniqueVersions = [...new Set(candidates.map((c) => c.version))];
  if (uniqueVersions.length !== 1) {
    throw new Error(`Ambiguous consent version values found: ${uniqueVersions.join(', ')}`);
  }

  const previousVersion = uniqueVersions[0];
  const nextVersion = previousVersion + 1;
  const editsByFile = new Map();
  for (const cand of candidates) {
    const current = editsByFile.get(cand.filePath) ?? String(filesMap[cand.filePath]);
    let updated = current;
    for (const { re } of patterns) {
      updated = updated.replace(re, (_, prefix, num, suffix) => `${prefix}${Number(num) + 1}${suffix}`);
    }
    editsByFile.set(cand.filePath, updated);
  }

  return {
    previousVersion,
    nextVersion,
    updatedFiles: Object.fromEntries(editsByFile.entries()),
    matchedLocations: candidates.map((c) => `${c.filePath}:${c.kind}`),
  };
}

/**
 * Parse Signer #1 SHA-256 certificate digest from `apksigner verify --verbose --print-certs`.
 */
export function parseApksignerCertSha256(apksignerOutput) {
  // apksigner formats: 'V2 Signer: certificate SHA-256 digest: …' (CI build-tools), 'Signer #1 certificate …', 'Signer (minSdkVersion=…) certificate …'.
  const m = String(apksignerOutput || '').match(/^[^\n]*Signer[^\n]*?:?\s*certificate SHA-256 digest:\s*([0-9a-fA-F]{2}(?::?[0-9a-fA-F]{2}){31})/im);
  return m ? m[1].replace(/:/g, '').toLowerCase() : '';
}

/**
 * Parse `adb shell bmgr list transports` output and identify an available local transport.
 */
export function parseBmgrTransports(output) {
  const lines = String(output || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const transports = [];
  let selected = '';
  for (const line of lines) {
    const active = line.startsWith('*');
    const clean = line.replace(/^\*\s*/, '').trim();
    if (!clean || !clean.includes('/')) continue;
    transports.push(clean);
    if (active) selected = clean;
  }
  const localTransport = transports.find((t) => /LocalTransport/i.test(t)) || '';
  return { transports, selected, localTransport };
}

/**
 * Evaluate whether `bmgr backupnow` or `bmgr restore` succeeded or if emulator lacks backup support.
 */
export function evaluateBmgrResult({ output = '', stderr = '', ok = true }) {
  const combined = `${output}\n${stderr}`;
  if (/Transport not available|Backup is not enabled|LocalTransport.*not found|Unknown command|No backup data/i.test(combined)) {
    return { supported: false, success: false, reason: combined.trim().slice(0, 200) };
  }
  if (/result:\s*Success/i.test(combined) || (ok && /Restore finished|done/i.test(combined))) {
    return { supported: true, success: true, reason: 'ok' };
  }
  return { supported: ok, success: false, reason: combined.trim().slice(0, 200) || 'bmgr_failed' };
}

/**
 * Reusable evaluator for an online window expecting zero diagnostics traffic (DNS or SNI/HTTP)
 * gated by a positive internet control on `eth0`.
 */
export function evaluateWindowZeroDiagnosticsNetwork({
  hostSummary = { hostCounts: {}, diagnosticsHosts: {}, diagnosticsConnectionHosts: {} },
  routeDev = 'none',
  phase,
  netCheckId,
  netCheckName,
  noDiagCheckId,
  noDiagCheckName,
  uploadOnly = false,
}) {
  const internetHosts = getNonDiagnosticsInternetHosts(hostSummary?.hostCounts || {});
  const netVerified = Object.keys(internetHosts).length > 0 && routeDev !== 'wlan0';
  const checks = [
    {
      id: netCheckId,
      phase,
      name: netCheckName,
      status: netVerified ? 'PASS' : 'FAIL',
      details: netVerified
        ? `internet=[${formatHostCountsInline(internetHosts)}], route=${routeDev}`
        : `network_not_verified: ${routeDev === 'wlan0' ? 'wlan0 default route' : 'missing non-diagnostics internet host'} (route=${routeDev}, all=[${Object.keys(hostSummary?.hostCounts || {}).join(', ') || 'none'}])`,
    },
  ];

  const diagHosts = uploadOnly
    ? Object.fromEntries(Object.entries(hostSummary?.diagnosticsHosts || {}).filter(([h]) => /crashlyticsreports-pa/i.test(h)))
    : (hostSummary?.diagnosticsHosts || {});
  const foundDiag = Object.keys(diagHosts);

  if (!netVerified) {
    checks.push({
      id: noDiagCheckId,
      phase,
      name: noDiagCheckName,
      status: 'NOT_RUN',
      details: 'NOT_RUN because positive internet control failed (network_not_verified)',
    });
  } else {
    checks.push({
      id: noDiagCheckId,
      phase,
      name: noDiagCheckName,
      status: foundDiag.length === 0 ? 'PASS' : 'FAIL',
      details: foundDiag.length === 0
        ? `0 forbidden diagnostics hosts (${Object.keys(hostSummary?.hostCounts || {}).length} total observed hosts)`
        : `Unexpected diagnostics hosts: ${formatHostCountsInline(diagHosts)}`,
    });
  }

  return { checks, internetHosts, diagHosts, netVerified };
}

/**
 * Evaluate Crashlytics console events inside a scenario window `[windowStartMs, windowEndMs]`,
 * optionally split by `cutoffMs` into pre-cutoff and post-cutoff events.
 */
export function evaluateT014ConsoleWindow({
  events = [],
  issuesById = new Map(),
  windowStartMs = 0,
  windowEndMs = Number.POSITIVE_INFINITY,
  cutoffMs = null,
  expectedSha = '',
  expectedRunMarker = '',
}) {
  const preCutoffEvents = [];
  const postCutoffEvents = [];
  const allMatchedEvents = [];
  const customKeys = Object.create(null);
  const piiFindings = [];
  const issueSummariesMap = new Map();
  let ignoredMissingMarkerCount = 0;
  let ignoredOtherMarkerCount = 0;

  const summarizeCounts = (list) => {
    let fatalCount = 0;
    let crashedByAdbFatalCount = 0;
    let selftestHandledCount = 0;
    const nonFatalCodes = new Set();
    for (const item of list) {
      const { details } = item;
      if (details.errorType === 'FATAL') {
        fatalCount += 1;
        if (details.isCrashedByAdbFatal) crashedByAdbFatalCount += 1;
      } else if (details.errorType === 'NON_FATAL' || !details.errorType) {
        for (const code of details.matchedCodes) nonFatalCodes.add(code);
        if (details.matchedCodes.includes('selftest:handled')) selftestHandledCount += 1;
      }
    }
    return {
      eventCount: list.length,
      fatalCount,
      crashedByAdbFatalCount,
      selftestHandledCount,
      nonFatalCodes: [...nonFatalCodes].sort(),
    };
  };

  for (const ev of events) {
    if (!ev || typeof ev !== 'object') continue;
    const evTimeMs = Date.parse(ev.eventTime || '');
    if (!Number.isFinite(evTimeMs) || evTimeMs < windowStartMs || evTimeMs > windowEndMs) continue;
    if (!expectedSha || ev.customKeys?.source_sha !== expectedSha) continue;
    if (expectedRunMarker) {
      const evMarker = ev.customKeys?.qa_run;
      if (!evMarker) {
        ignoredMissingMarkerCount += 1;
        continue;
      }
      if (evMarker !== expectedRunMarker) {
        ignoredOtherMarkerCount += 1;
        continue;
      }
    }

    const details = extractConsoleEventDetails(ev, issuesById);
    const entry = { ev, evTimeMs, details };
    allMatchedEvents.push(entry);

    if (ev.customKeys && typeof ev.customKeys === 'object' && !Array.isArray(ev.customKeys)) {
      for (const [k, v] of Object.entries(ev.customKeys)) {
        addCustomKeyValue(customKeys, k, v);
      }
    }
    piiFindings.push(...scanObjectForPii(ev));
    recordIssueSummary(issueSummariesMap, details);

    if (typeof cutoffMs === 'number' && Number.isFinite(cutoffMs)) {
      if (evTimeMs < cutoffMs) preCutoffEvents.push(entry);
      else postCutoffEvents.push(entry);
    } else {
      postCutoffEvents.push(entry);
    }
  }

  const rawKeyVal = validateCustomKeys(customKeys, expectedSha, {
    allowStageQaRun: Boolean(expectedRunMarker),
    expectedRunMarker,
  });
  return {
    totalEventCount: allMatchedEvents.length,
    preCutoff: summarizeCounts(preCutoffEvents),
    postCutoff: summarizeCounts(postCutoffEvents),
    keyValidation: {
      ...rawKeyVal,
      ok: allMatchedEvents.length === 0 ? true : rawKeyVal.ok,
    },
    piiOk: piiFindings.length === 0,
    piiFindings,
    issueSummaries: [...issueSummariesMap.values()].sort((a, b) => a.issueId.localeCompare(b.issueId)),
    ignoredEvents: {
      missingMarkerCount: ignoredMissingMarkerCount,
      otherMarkerCount: ignoredOtherMarkerCount,
    },
  };
}

/**
 * Evaluate D15 measured in-flight upload / kill window against the 5 s cap (with 500 ms teardown tolerance).
 */
export function evaluateD15InFlightWindow({
  cutoffMs,
  processExitMs,
  lastDiagnosticsPacketMs = null,
  preCutoffEventCount = 0,
  postCutoffEventCount = 0,
  capMs = 5500,
}) {
  if (!Number.isFinite(cutoffMs) || !Number.isFinite(processExitMs) || processExitMs < cutoffMs) {
    return {
      ok: false,
      classification: 'missing_timestamps',
      cutoffToKillMs: null,
      inFlightPacketWindowMs: null,
      reason: 'Missing or inverted cutoff/processExit timestamps',
    };
  }
  const cutoffToKillMs = Math.round(processExitMs - cutoffMs);
  const inFlightPacketWindowMs = Number.isFinite(lastDiagnosticsPacketMs)
    ? Math.max(0, Math.round(lastDiagnosticsPacketMs - cutoffMs))
    : 0;

  if (postCutoffEventCount > 0) {
    return {
      ok: false,
      classification: 'post_cutoff_leak',
      cutoffToKillMs,
      inFlightPacketWindowMs,
      reason: `postCutoffEventCount=${postCutoffEventCount}`,
    };
  }
  if (cutoffToKillMs > capMs || inFlightPacketWindowMs > capMs) {
    return {
      ok: false,
      classification: 'exceeded_cap',
      cutoffToKillMs,
      inFlightPacketWindowMs,
      reason: `cutoffToKillMs=${cutoffToKillMs}, inFlightPacketWindowMs=${inFlightPacketWindowMs} > capMs=${capMs}`,
    };
  }

  let classification = 'aborted_by_kill_no_post_cutoff_leak';
  if (preCutoffEventCount > 0 && inFlightPacketWindowMs > 0) {
    classification = 'pre_cutoff_uploaded_in_flight_within_cap';
  } else if (preCutoffEventCount > 0) {
    classification = 'pre_cutoff_uploaded_before_cutoff';
  }

  return {
    ok: true,
    classification,
    cutoffToKillMs,
    inFlightPacketWindowMs,
    reason: 'ok',
  };
}

export function formatT014SummaryMarkdown(summary) {
  const lines = [
    `## ${summary.title || 'Android T014 Consent QA'}`,
    '',
    `- **Overall Status**: **${summary.overallStatus || 'FAIL'}**`,
    `- **T014 PR**: #${summary.t014Pr || '0'} (\`${summary.t014Sha || ''}\`)`,
  ];
  if (summary.mainSha) lines.push(`- **Main SHA (D7)**: \`${summary.mainSha}\``);
  if (summary.mainHeadSha && summary.mainHeadSha !== summary.mainSha) {
    lines.push(`- **Main HEAD (walked back to live preview)**: \`${summary.mainHeadSha}\``);
  }
  if (summary.mainFound === false && summary.mainReason) {
    lines.push(`- **Main Preview Status**: **NOT_RUN** (${summary.mainReason})`);
  }
  if (summary.oldBuildMode) {
    lines.push(`- **Old Build Mode (D7)**: \`oldBuildMode=${summary.oldBuildMode}\`${summary.oldBuildModeReason ? ` (${summary.oldBuildModeReason})` : ''}`);
  }
  if (summary.d9Versions) lines.push(`- **D9 Consent Versions**: \`${summary.d9Versions.baseVersion} -> ${summary.d9Versions.bumpedVersion}\``);
  lines.push('');
  lines.push('| Check | Phase | Result | Details |');
  lines.push('|---|---|---|---|');

  for (const check of summary.checks || []) {
    const details = String(check.details || '').replace(/\\/g, '\\\\').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
    lines.push(`| ${check.name} | ${check.phase} | **${check.status}** | ${details} |`);
  }

  if (summary.d15Window) {
    lines.push('');
    lines.push('### D15 Measured In-Flight Window');
    lines.push(`- Classification: \`${summary.d15Window.classification}\``);
    lines.push(`- Cutoff-to-process-kill: \`${summary.d15Window.cutoffToKillMs ?? 'unknown'} ms\``);
    lines.push(`- Last diagnostics packet after cutoff: \`${summary.d15Window.inFlightPacketWindowMs ?? 'unknown'} ms\``);
  }

  if (summary.d7Evidence) {
    const ev = summary.d7Evidence;
    const renderPaths = (arr) => {
      const safe = redactFileListing(arr || []);
      return safe.length ? safe.map((p) => `\`${p}\``).join(', ') : '(none)';
    };
    lines.push('');
    lines.push('### D7 Legacy File Cleanup Evidence (Redacted)');
    lines.push(`- \`main\` APK full redacted inventory (${(ev.mainLegacyInventory || []).length}): ${renderPaths(ev.mainLegacyInventory)}`);
    lines.push(`- \`main\` APK forbidden legacy matches (${(ev.mainLegacyForbidden || []).length}): ${renderPaths(ev.mainLegacyForbidden)}`);
    lines.push(`- Remaining non-DB forbidden paths after \`install -r\`, BEFORE system trigger (${(ev.beforeSysRemaining || []).length}): ${renderPaths(ev.beforeSysRemaining)}`);
    lines.push(`- Remaining non-DB forbidden paths AFTER system trigger (${(ev.afterSysRemaining || []).length}): ${renderPaths(ev.afterSysRemaining)}`);
    lines.push(`- Remaining non-DB forbidden paths AFTER first cold start (${(ev.afterColdRemaining || []).length}): ${renderPaths(ev.afterColdRemaining)}`);
  }

  if (summary.d9TriggerEvidence) {
    const ev = summary.d9TriggerEvidence;
    lines.push('');
    lines.push('### D9 Upgrade + System Trigger Evidence (Redacted)');
    lines.push(`- Diagnosis: \`${ev.diagnosis || 'unknown'}\``);
    lines.push(`- App already running before trigger: \`${Boolean(ev.wasRunningBeforeTrigger)}\` (pidsBefore=${JSON.stringify(ev.allPidsBefore || [])}, observedNewPids=${JSON.stringify(ev.observedNewPids || [])})`);
    lines.push(`- Trigger outputs: jobsFound=${ev.jobsFound ?? 0}, outputs=${JSON.stringify(ev.jobRunOutputs || [])}, broadcastOk=${Boolean(ev.broadcastOk)}`);
    lines.push(`- Component states BEFORE trigger: \`${JSON.stringify(ev.beforeStates || {})}\``);
    lines.push(`- Component states AFTER trigger wait: \`${JSON.stringify(ev.afterStates || {})}\``);
    lines.push(`- \`consent=false firebase=skipped\` from new pid: found=\`${Boolean(ev.foundConsentSkipped)}\`, pids=${JSON.stringify(ev.consentSkippedPids || [])}`);
    const safeLines = (ev.pokerDiagnosticsLines || []).map((l) => redactInstallationTokens(l));
    if (safeLines.length) {
      lines.push('- Redacted `PokerDiagnostics` logcat lines:');
      for (const l of safeLines) {
        lines.push(`  - \`${l.replace(/`/g, "'")}\``);
      }
    } else {
      lines.push('- Redacted `PokerDiagnostics` logcat lines: (none)');
    }
  }

  if (summary.windows && Object.keys(summary.windows).length > 0) {
    lines.push('');
    lines.push('### Network Windows (Safe Redacted Summary)');
    for (const [winKey, winData] of Object.entries(summary.windows)) {
      lines.push(`- \`${winKey}\`: route=\`${winData.routeDev || 'none'}\`, diag=\`${JSON.stringify(winData.diagnosticsHosts || {})}\`, internet=\`${JSON.stringify(winData.internetHosts || {})}\``);
    }
  }

  if (summary.console) {
    lines.push('');
    lines.push('### Crashlytics Console Verification');
    lines.push(`- Matched console events: \`${summary.console.totalEventCount ?? 0}\``);
    if (summary.console.qaRunMarker) {
      const ig = summary.console.ignoredMarkerEvents || {};
      lines.push(`- QA run marker (\`qa_run\`): \`${summary.console.qaRunMarker}\` (ignored events: missing=\`${ig.missingMarkerCount ?? 0}\`, other=\`${ig.otherMarkerCount ?? 0}\`)`);
    }
    lines.push(`- Console allowlisted custom keys: \`${JSON.stringify(summary.console.allowlistedKeys || {})}\``);
    lines.push(`- Console issues: \`${JSON.stringify(summary.console.issueSummaries || [])}\``);
  }
  lines.push(...formatScenarioSelectionSection(summary.scenarioSelection));
  lines.push('');
  return lines.join('\n');
}

export function isEmulatorBootedState({ adbState = '', bootCompleted = '', bootAnim = '' } = {}) {
  const state = String(adbState || '').trim();
  const completed = String(bootCompleted || '').trim();
  const anim = String(bootAnim || '').trim();
  const ready = state === 'device' && completed === '1' && anim !== 'running';
  return {
    ready,
    adbState: state || 'unknown',
    bootCompleted: completed || 'unset',
    bootAnim: anim || 'unset',
    details: `adbState=${state || 'unknown'}, sys.boot_completed=${completed || 'unset'}, init.svc.bootanim=${anim || 'unset'}`,
  };
}

export function extractDumpsysComponentStates(pkgComponents = {}, componentNames = []) {
  const enabledSet = new Set(pkgComponents?.enabledComponents || []);
  const disabledSet = new Set(pkgComponents?.disabledComponents || []);
  const states = Object.create(null);
  for (const name of componentNames || []) {
    if (!name) continue;
    if (enabledSet.has(name)) {
      states[name] = 'enabled';
    } else if (disabledSet.has(name)) {
      states[name] = 'disabled';
    } else {
      states[name] = 'default';
    }
  }
  return {
    foundPackage: Boolean(pkgComponents?.foundPackage),
    states,
  };
}

export function findPokerDiagnosticsConsentSkippedInWindow(logcatText, candidatePids = [], excludedPids = []) {
  const candidateSet = normalizePidSet(candidatePids);
  const excludedSet = normalizePidSet(excludedPids);
  const lines = [];
  const pidsSeenSet = new Set();
  const consentSkippedSet = new Set();

  for (const rawLine of String(logcatText || '').split(/\r?\n/)) {
    const line = rawLine.trimEnd();
    if (!line) continue;
    const info = extractLogcatLineInfo(line);
    if (!info || info.tag !== 'PokerDiagnostics') continue;
    if (info.pid) pidsSeenSet.add(info.pid);
    lines.push(redactInstallationTokens(line));
    const isNewPid = Boolean(info.pid) && !excludedSet.has(info.pid);
    const matchesCandidate = candidateSet.size === 0 || candidateSet.has(info.pid);
    if (
      isNewPid
      && matchesCandidate
      && /\bconsent=false\b/i.test(info.message)
      && /\bfirebase=skipped\b/i.test(info.message)
    ) {
      consentSkippedSet.add(info.pid);
    }
  }

  const consentSkippedPids = [...consentSkippedSet];
  return {
    foundConsentSkipped: consentSkippedPids.length > 0,
    consentSkippedPids,
    pidsSeen: [...pidsSeenSet],
    lines: lines.slice(-40),
  };
}

export function isPidRunningInPidof(pidofStdout, targetPid) {
  const normalizedTarget = String(targetPid || '').trim();
  if (!/^\d+$/.test(normalizedTarget)) return false;
  const pids = String(pidofStdout || '')
    .trim()
    .split(/\s+/)
    .filter((token) => /^\d+$/.test(token));
  return pids.includes(normalizedTarget);
}

export function pickWebViewDevToolsSocket(procNetUnixStdout, appPid = '', options = {}) {
  const { requirePidMatch = false } = options;
  const sockets = [];
  for (const match of String(procNetUnixStdout || '').matchAll(/@(webview_devtools_remote(?:_\d+)?)/g)) {
    if (!sockets.includes(match[1])) sockets.push(match[1]);
  }
  const normalizedPid = String(appPid || '').trim();
  if (normalizedPid) {
    const exact = sockets.find((s) => s === `webview_devtools_remote_${normalizedPid}`);
    if (exact) return exact;
    if (requirePidMatch) return null;
  } else if (requirePidMatch) {
    return null;
  }
  return sockets[0] || null;
}

export function parseAdbDevicesList(adbDevicesStdout) {
  const devices = [];
  for (const rawLine of String(adbDevicesStdout || '').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('List of devices attached') || line.startsWith('* daemon')) continue;
    const match = line.match(/^(\S+)\s+(\S+)(?:\s+.*)?$/);
    if (match) {
      devices.push({ serial: match[1], state: match[2] });
    }
  }
  return devices;
}

export function hasConnectedEmulatorDevice(adbDevicesStdout) {
  return parseAdbDevicesList(adbDevicesStdout).some((d) => d.state === 'device');
}

export function resolveEmulatorIncompleteReason(emulatorResult, fallbackReason = 'Emulator execution did not complete') {
  if (!emulatorResult || typeof emulatorResult !== 'object') return fallbackReason;
  if (emulatorResult.failureReason === 'emulator_lost') return 'emulator_lost';
  if (Array.isArray(emulatorResult.checks) && emulatorResult.checks.some((c) => typeof c?.details === 'string' && /\bemulator_lost\b/.test(c.details))) {
    return 'emulator_lost';
  }
  return fallbackReason;
}

export function isPngBuffer(buf) {
  return Buffer.isBuffer(buf)
    && buf.length >= 8
    && buf[0] === 0x89
    && buf[1] === 0x50
    && buf[2] === 0x4e
    && buf[3] === 0x47
    && buf[4] === 0x0d
    && buf[5] === 0x0a
    && buf[6] === 0x1a
    && buf[7] === 0x0a;
}

export const T014_QA_SCENARIOS = Object.freeze(['core', 'withdrawal', 'd7', 'd8', 'd9']);
export const HISTORICAL_QA_SCENARIOS = Object.freeze(['ab', 'c']);
export const VALID_QA_SCENARIOS = Object.freeze([...T014_QA_SCENARIOS, ...HISTORICAL_QA_SCENARIOS]);
export const QA_SCENARIO_JOBS = Object.freeze({
  core: Object.freeze(['t014-consent-core-qa']),
  withdrawal: Object.freeze(['t014-withdrawal-a-qa', 't014-withdrawal-b-qa']),
  d7: Object.freeze(['t014-d7-upgrade-qa']),
  d8: Object.freeze(['t014-d8-production-qa']),
  d9: Object.freeze(['t014-d9-build', 't014-d9-qa']),
  ab: Object.freeze(['diagnostics-qa']),
  c: Object.freeze(['consent-gating-qa']),
});

/**
 * Parse comma-separated QA scenario tokens (`core`, `withdrawal`, `d7`, `d8`, `d9`, `all`, `ab`, `c`).
 * `all` selects all T014 scenarios and never selects historical `ab` or `c`.
 */
export function parseQaScenarios(rawInput = 'all') {
  const trimmed = rawInput === undefined || rawInput === null ? '' : String(rawInput).trim();
  const effective = trimmed === '' ? 'all' : trimmed;
  const parts = effective.split(',').map((part) => part.trim().toLowerCase());
  if (parts.some((part) => part === '')) {
    throw new Error(
      `Invalid QA scenarios "${effective}": empty scenario entry. Valid values: all, ${VALID_QA_SCENARIOS.join(', ')}`,
    );
  }

  const unknown = parts.filter((part) => part !== 'all' && !VALID_QA_SCENARIOS.includes(part));
  if (unknown.length > 0) {
    throw new Error(
      `Unknown QA scenario(s): ${[...new Set(unknown)].join(', ')}. Valid values: all, ${VALID_QA_SCENARIOS.join(', ')}`,
    );
  }

  const selected = Object.fromEntries(VALID_QA_SCENARIOS.map((name) => [name, false]));
  for (const token of parts) {
    if (token === 'all') {
      for (const name of T014_QA_SCENARIOS) selected[name] = true;
    } else {
      selected[token] = true;
    }
  }

  return {
    raw: effective,
    selected: Object.freeze(selected),
    normalized: VALID_QA_SCENARIOS.filter((name) => selected[name]),
    unselected: VALID_QA_SCENARIOS.filter((name) => !selected[name]),
  };
}

function formatScenarioSelectionSection(scenarioSelection) {
  if (!scenarioSelection || typeof scenarioSelection !== 'object') return [];
  const selectedList = Array.isArray(scenarioSelection.normalized)
    ? scenarioSelection.normalized
    : VALID_QA_SCENARIOS.filter((s) => Boolean(scenarioSelection.selected?.[s]));
  const unselectedList = Array.isArray(scenarioSelection.unselected)
    ? scenarioSelection.unselected
    : VALID_QA_SCENARIOS.filter((s) => !scenarioSelection.selected?.[s]);
  const lines = [
    '',
    '### Scenario Selection',
    `- Requested \`scenarios\`: \`${scenarioSelection.raw || 'all'}\``,
    `- Selected: ${selectedList.length ? selectedList.map((s) => `\`${s}\``).join(', ') : '(none)'}`,
  ];
  if (unselectedList.length > 0) {
    lines.push(`- Unselected scenarios: ${unselectedList.map((s) => `\`${s}\`: **NOT SELECTED**`).join(', ')}`);
  }
  return lines;
}

/**
 * Evaluate fail-closed run summary status per scenario from workflow needs results.
 */
export function evaluateQaRunSummary({ scenariosInput = 'all', t014Pr = '0', gatePr = '0', jobResults = {} } = {}) {
  const selection = parseQaScenarios(scenariosInput);
  const t014PrStr = String(t014Pr ?? '0').trim() || '0';
  const gatePrStr = String(gatePr ?? '0').trim() || '0';

  const rows = VALID_QA_SCENARIOS.map((scenario) => {
    const jobs = QA_SCENARIO_JOBS[scenario];
    if (!selection.selected[scenario]) {
      return {
        scenario,
        selected: false,
        jobs,
        status: 'NOT SELECTED',
        details: 'Unselected by scenarios input',
      };
    }
    if (T014_QA_SCENARIOS.includes(scenario) && t014PrStr === '0') {
      return {
        scenario,
        selected: true,
        jobs,
        status: 'NOT_RUN',
        details: 't014Pr is 0',
      };
    }
    if (scenario === 'c' && gatePrStr === '0') {
      return {
        scenario,
        selected: true,
        jobs,
        status: 'NOT_RUN',
        details: 'gatePr is 0',
      };
    }

    const jobStates = jobs.map((job) => {
      const entry = jobResults?.[job];
      const rawResult = typeof entry === 'object' && entry !== null ? entry.result : entry;
      return { job, result: String(rawResult || 'missing').trim().toLowerCase() };
    });
    const details = jobStates.map(({ job, result }) => `${job}=${result}`).join(', ');
    if (jobStates.every((s) => s.result === 'success')) {
      return { scenario, selected: true, jobs, status: 'PASS', details };
    }
    if (jobStates.some((s) => s.result === 'failure' || s.result === 'cancelled' || s.result === 'missing' || s.result === '')) {
      return { scenario, selected: true, jobs, status: 'FAIL', details };
    }
    if (jobStates.some((s) => s.result === 'skipped')) {
      return { scenario, selected: true, jobs, status: 'NOT_RUN', details };
    }
    return { scenario, selected: true, jobs, status: 'FAIL', details };
  });

  const selectedRows = rows.filter((row) => row.selected);
  let overallStatus = 'NOT_RUN';
  if (selectedRows.some((row) => row.status === 'FAIL')) {
    overallStatus = 'FAIL';
  } else if (selectedRows.some((row) => row.status === 'NOT_RUN')) {
    overallStatus = 'INCOMPLETE';
  } else if (selectedRows.length > 0 && selectedRows.every((row) => row.status === 'PASS')) {
    overallStatus = 'PASS';
  }

  return {
    generatedAt: new Date().toISOString(),
    raw: selection.raw,
    selected: selection.normalized,
    unselected: selection.unselected,
    t014Pr: t014PrStr,
    gatePr: gatePrStr,
    overallStatus,
    rows,
  };
}

/**
 * Render the workflow-level QA scenario run summary table as Markdown.
 */
export function formatQaScenarioOverviewMarkdown(overview) {
  const lines = [
    '## Android Diagnostics QA — Scenario Summary',
    '',
    `- **Overall Status**: **${overview.overallStatus || 'FAIL'}**`,
    `- **Requested \`scenarios\`**: \`${overview.raw || 'all'}\``,
    `- **Selected**: ${overview.selected?.length ? overview.selected.map((s) => `\`${s}\``).join(', ') : '(none)'}`,
    `- **T014 PR**: #${overview.t014Pr || '0'}, **Gate PR**: #${overview.gatePr || '0'}`,
    '',
    '| Scenario | Selected | Jobs | Result | Details |',
    '|---|---|---|---|---|',
  ];
  for (const row of overview.rows || []) {
    const jobsLabel = (row.jobs || []).map((j) => `\`${j}\``).join(', ');
    const details = String(row.details || '').replace(/\\/g, '\\\\').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
    lines.push(`| \`${row.scenario}\` | ${row.selected ? 'yes' : 'no'} | ${jobsLabel} | **${row.status}** | ${details} |`);
  }
  lines.push('');
  return lines.join('\n');
}

/**
 * Verify that a Deploy Preview origin is live and serves matching build-info and stage-context receipt for headSha.
 */
export async function verifyLiveNetlifyPreview({ prNumber, headSha, fetchFn = fetch }) {
  const num = Number(prNumber);
  if (!Number.isSafeInteger(num) || num < 1 || !/^[0-9a-f]{40}$/.test(headSha || '')) {
    return { ok: false, reason: 'invalid_pr_or_sha' };
  }
  const origin = `https://deploy-preview-${num}--playkcswh.netlify.app`;
  const read = async (url, asText = false) => {
    const res = await fetchFn(url, {
      redirect: 'error',
      signal: AbortSignal.timeout(15_000),
      headers: { 'Cache-Control': 'no-cache' },
    });
    if (!res.ok) return { ok: false, status: res.status };
    return { ok: true, value: asText ? await res.text() : await res.json() };
  };

  try {
    const buildRes = await read(`${origin}/js/build-info.js?sha=${headSha}`, true);
    if (!buildRes.ok) return { ok: false, reason: `build_info_http_${buildRes.status}` };
    const buildMatch = String(buildRes.value || '').match(/window\.BUILD_INFO\s*=\s*(\{[\s\S]*\})\s*;?\s*$/);
    if (!buildMatch) return { ok: false, reason: 'build_info_invalid' };
    const build = JSON.parse(buildMatch[1]);
    if (
      build.commitHash !== headSha
      || build.context !== 'deploy-preview'
      || Number(build.reviewId) !== num
      || build.siteName !== 'playkcswh'
      || build.deployUrl !== origin
      || !/^[a-f0-9]{24}$/.test(build.deployId || '')
    ) {
      return { ok: false, reason: 'build_info_mismatch' };
    }

    const receiptRes = await read(`${origin}/netlify/functions/_generated/stage-context-receipt.json?sha=${headSha}`, false);
    if (!receiptRes.ok) return { ok: false, reason: `receipt_http_${receiptRes.status}` };
    const receipt = receiptRes.value;
    if (!receipt || receipt.sourceSha !== headSha || receipt.deployId !== build.deployId) {
      return { ok: false, reason: 'receipt_mismatch' };
    }

    return { ok: true, origin, deployId: build.deployId };
  } catch (err) {
    return { ok: false, reason: String(err?.message || err).slice(0, 120) };
  }
}

/**
 * Walk back over recent main commits (bounded by maxCommits) and pick the newest commit whose merged PR head
 * still has a live, verifiable Deploy Preview. Returns { found: false, ... } if none is available.
 */
export async function selectNewestMainPreviewCommit({
  commits = [],
  mergeBaseSha = '',
  resolveCommitPreview,
  verifyLivePreview,
  maxCommits = 20,
}) {
  const candidates = [];
  const seen = new Set();
  for (const rawSha of (commits || []).slice(0, maxCommits)) {
    const sha = typeof rawSha === 'string' ? rawSha : rawSha?.sha;
    if (/^[0-9a-f]{40}$/.test(sha || '') && !seen.has(sha)) {
      seen.add(sha);
      candidates.push(sha);
    }
  }
  const mainHeadSha = candidates[0] || '';
  if (/^[0-9a-f]{40}$/.test(mergeBaseSha || '') && !seen.has(mergeBaseSha)) {
    seen.add(mergeBaseSha);
    candidates.push(mergeBaseSha);
  }

  for (let i = 0; i < candidates.length; i += 1) {
    const commitSha = candidates[i];
    const preview = await resolveCommitPreview(commitSha);
    if (!preview) continue;
    const live = await verifyLivePreview({ prNumber: preview.prNumber, headSha: preview.headSha });
    if (!live || live.ok !== true) continue;
    return {
      found: true,
      mainSha: commitSha,
      mainHeadSha,
      mainPr: preview.prNumber,
      mainPreviewSha: preview.headSha,
      mainCheckoutRef: preview.checkoutRef,
      walkedBackCommits: i,
    };
  }

  return {
    found: false,
    mainHeadSha,
    checkedCount: candidates.length,
    reason: mainHeadSha
      ? `No live verifiable Netlify Deploy Preview found across ${candidates.length} recent main commit(s) (HEAD ${mainHeadSha})`
      : 'No main commits available to resolve a live Netlify Deploy Preview',
  };
}
