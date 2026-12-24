import { readFile } from 'node:fs/promises';
import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ANALYTICS_DISABLED_DEFAULTS, DIAGNOSTICS_COLLECTION, META_DISABLED, assertChannelIdentity, billingEnabled } from './configure-android.mjs';

const ALLOWED_PROVIDERS = new Set([
  'androidx.core.content.FileProvider',
  'androidx.startup.InitializationProvider',
]);

const ALLOWED_DIAGNOSTICS_SERVICES = new Set([
  'com.google.android.datatransport.runtime.scheduling.jobscheduling.JobInfoSchedulerService',
  'com.google.android.datatransport.runtime.backends.TransportBackendDiscovery',
  'com.google.firebase.components.ComponentDiscoveryService',
  'com.google.firebase.sessions.SessionLifecycleService',
]);

const ALLOWED_DIAGNOSTICS_RECEIVERS = new Set([
  'com.google.android.datatransport.runtime.scheduling.jobscheduling.AlarmManagerSchedulerBroadcastReceiver',
]);

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function isDiagnosticsComponent(name) {
  return typeof name === 'string' && /^(?:com\.google\.firebase\.|com\.google\.android\.datatransport\.)/.test(name);
}

export function verifyMergedDiagnosticsManifest(manifest, channel, env = process.env) {
  const appId = manifest.match(/\bpackage="([^"]+)"/)?.[1];
  assertChannelIdentity(channel, appId);

  const permissions = [...manifest.matchAll(/<uses-permission(?:-sdk-\d+)?\b[^>]*\bandroid:name="([^"]+)"/g)].map(match => match[1]);
  const allowedPermissions = new Set([
    'android.permission.INTERNET',
    'android.permission.WAKE_LOCK',
    'android.permission.ACCESS_NETWORK_STATE',
    appId + '.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION',
  ]);
  const billing = billingEnabled(channel, env);
  if (billing) allowedPermissions.add('com.android.vending.BILLING');
  if (permissions.includes('com.android.vending.BILLING') !== billing ||
      !permissions.includes('android.permission.INTERNET') || permissions.some(permission => !allowedPermissions.has(permission))) {
    throw new Error('Unexpected permission set in the final Android manifest');
  }

  const metadata = [...manifest.matchAll(/<meta-data\b[^>]*>/g)].map(match => match[0]);
  if (channel === 'stage' && /android:name="com\.facebook\.|android:scheme="fbconnect"/.test(manifest)) {
    throw new Error('Unexpected Facebook SDK in Stage manifest');
  }
  const facebook = /android:name="com\.facebook\.FacebookActivity"/.test(manifest);
  if (/android:name="com\.facebook\.(?:sdk\.|FacebookActivity|CustomTab|internal\.)/.test(manifest) &&
      (!facebook ||
       /com\.facebook\.CustomTab|android:scheme="fbconnect"/.test(manifest) ||
       !/<activity\b(?=[^>]*android:name="com\.facebook\.FacebookActivity")[^>]*android:exported="false"/.test(manifest))) {
    throw new Error('Unexpected Facebook SDK configuration');
  }
  const expectedEligibility = String(DIAGNOSTICS_COLLECTION[channel] === true);
  for (const [name, expectedValue] of [
    ['firebase_crashlytics_collection_enabled', 'false'],
    ...ANALYTICS_DISABLED_DEFAULTS.map(name => [name, 'false']),
    ...(facebook ? META_DISABLED.map(name => ['com.facebook.sdk.' + name, 'false']) : []),
    ['poker_diagnostics_enabled', expectedEligibility],
  ]) {
    const entries = metadata.filter(tag => tag.includes(`android:name="${name}"`));
    if (entries.length !== 1 || !new RegExp(`\\bandroid:value="${expectedValue}"`).test(entries[0])) {
      throw new Error(`Expected exactly one explicit ${expectedValue} value for ${name}`);
    }
  }

  if (/FirebaseInitProvider/i.test(manifest)) {
    throw new Error('FirebaseInitProvider must be removed from the final Android manifest');
  }

  const appAttrs = manifest.match(/<application\b([^>]*)>/)?.[1];
  if (!appAttrs) {
    throw new Error('Missing <application> element in the final Android manifest');
  }
  const appNamePattern = new RegExp(`\\bandroid:name="(?:${escapeRegex(appId)})?\\.PokerApplication"`);
  if (!appNamePattern.test(appAttrs)) {
    throw new Error('Expected PokerApplication as android:name in the final Android manifest');
  }
  // apkanalyzer prints resource references in tool-specific forms (@xml/name, @0x7f..., @ref/...); require a reference.
  const appAttrNames = [...appAttrs.matchAll(/\b([A-Za-z]+:[A-Za-z]+)=/g)].map(match => match[1]);
  for (const attr of ['android:dataExtractionRules', 'android:fullBackupContent']) {
    if (!new RegExp(`\\b${attr}="@[^"\\s]+"`).test(appAttrs)) {
      throw new Error(`Expected ${attr} in the final Android manifest (application attributes: ${appAttrNames.join(', ')})`);
    }
  }

  const startupBlock = manifest.match(/<provider\b[^>]*\bandroid:name="androidx\.startup\.InitializationProvider"[^>]*>([\s\S]*?)<\/provider>/);
  if (startupBlock && /(?:firebase|datatransport)/i.test(startupBlock[1])) {
    throw new Error('Unexpected Firebase or DataTransport initializer in androidx.startup.InitializationProvider');
  }

  if (manifest.includes('AnalyticsConnectorRegistrar')) {
    throw new Error('Crashlytics must not activate the Analytics connector');
  }
  const measurement = new Set(['AppMeasurementReceiver', 'AppMeasurementService', 'AppMeasurementJobService']);
  let sawGateReceiver = false;
  let sawRestartActivity = false;
  for (const match of manifest.matchAll(/<(provider|service|receiver|activity|activity-alias)\b([^>]*)>/g)) {
    const [, tag, attrs] = match;
    const name = attrs.match(/\bandroid:name="([^"]+)"/)?.[1] || '';

    if (name.startsWith('com.google.android.gms.measurement.')) {
      const component = name.slice('com.google.android.gms.measurement.'.length);
      const enabled = component !== 'AppMeasurementService';
      if (!measurement.delete(component) || tag !== (component === 'AppMeasurementReceiver' ? 'receiver' : 'service')
          || !attrs.includes('android:enabled="' + enabled + '"')
          || !/\bandroid:exported="false"/.test(attrs)) {
        throw new Error('Unexpected Analytics component configuration');
      }
      continue;
    }

    if (tag === 'provider') {
      if (isDiagnosticsComponent(name) || !ALLOWED_PROVIDERS.has(name)) {
        throw new Error(`Disallowed or unknown Android provider: ${name}`);
      }
      continue;
    }

    if (tag === 'receiver' && (name === '.PokerDiagnosticsGateReceiver' || name === `${appId}.PokerDiagnosticsGateReceiver`)) {
      if (!/\bandroid:enabled="false"/.test(attrs)) {
        throw new Error('PokerDiagnosticsGateReceiver must have android:enabled="false" by default');
      }
      sawGateReceiver = true;
      continue;
    }

    if (tag === 'activity' && (name === '.PokerRestartActivity' || name === `${appId}.PokerRestartActivity`)) {
      if (!/\bandroid:process=":restart"/.test(attrs) || !/\bandroid:exported="false"/.test(attrs)) {
        throw new Error('PokerRestartActivity must run in :restart process with exported=false');
      }
      sawRestartActivity = true;
      continue;
    }

    if (isDiagnosticsComponent(name)) {
      if (tag === 'service') {
        if (!ALLOWED_DIAGNOSTICS_SERVICES.has(name)) {
          throw new Error(`Unknown Firebase/DataTransport service in manifest: ${name}`);
        }
        if (!/\bandroid:enabled="false"/.test(attrs)) {
          throw new Error(`Firebase/DataTransport service must have android:enabled="false": ${name}`);
        }
      } else if (tag === 'receiver') {
        if (!ALLOWED_DIAGNOSTICS_RECEIVERS.has(name)) {
          throw new Error(`Unknown Firebase/DataTransport receiver in manifest: ${name}`);
        }
        if (!/\bandroid:enabled="false"/.test(attrs)) {
          throw new Error(`Firebase/DataTransport receiver must have android:enabled="false": ${name}`);
        }
      } else {
        throw new Error(`Disallowed Firebase/DataTransport ${tag} in manifest: ${name}`);
      }
    }
  }

  if (measurement.size) throw new Error('Missing Analytics components');
  if (!sawGateReceiver) {
    throw new Error('Missing PokerDiagnosticsGateReceiver in the final Android manifest');
  }
  if (!sawRestartActivity) {
    throw new Error('Missing PokerRestartActivity in the final Android manifest');
  }

  return { appId, permissions };
}

function isDirectRun() {
  if (!process.argv[1]) return false;
  try { return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url)); } catch { return false; }
}

if (isDirectRun()) {
  const [manifestPath, channel] = process.argv.slice(2);
  const manifest = await readFile(manifestPath, 'utf8');
  const { permissions } = verifyMergedDiagnosticsManifest(manifest, channel);
  process.stdout.write('Android permissions: ' + JSON.stringify(permissions) + '\n');
}
