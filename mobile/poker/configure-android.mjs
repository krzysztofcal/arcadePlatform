import { readFile, writeFile, copyFile, mkdir, rm } from 'node:fs/promises';
import { realpathSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// OWNER-approved in #1291, 2026-11-20.
export const APPROVED_PRODUCTION_APP_ID = 'pl.kcswh.arcadepoker';

export function callbackIntentFilter(channel) {
  if (channel === 'stage') {
    return `<intent-filter>
  <action android:name="android.intent.action.VIEW" />
  <category android:name="android.intent.category.DEFAULT" />
  <category android:name="android.intent.category.BROWSABLE" />
  <data android:scheme="arcadepoker-stage" android:host="auth" android:path="/callback" />
</intent-filter>`;
  }
  if (channel === 'production') {
    return `<intent-filter android:autoVerify="true">
  <action android:name="android.intent.action.VIEW" />
  <category android:name="android.intent.category.DEFAULT" />
  <category android:name="android.intent.category.BROWSABLE" />
  <data android:scheme="https" android:host="play.kcswh.pl" android:path="/app/auth/callback" />
</intent-filter>`;
  }
  throw new Error('Unknown MOBILE_CHANNEL');
}

export function configureManifest(xml, channel) {
  if (xml.includes('arcadepoker-stage') || xml.includes('android:host="play.kcswh.pl"')) {
    throw new Error('Callback already configured');
  }
  // Only the Production app has a verified HTTPS host. Stage uses manual entry for its pinned Preview.
  const invite = channel === 'production' ? `<intent-filter android:autoVerify="true">
  <action android:name="android.intent.action.VIEW" />
  <category android:name="android.intent.category.DEFAULT" />
  <category android:name="android.intent.category.BROWSABLE" />
  <data android:scheme="https" android:host="play.kcswh.pl" android:path="/invite" />
</intent-filter>\n` : '';
  const filter = invite + callbackIntentFilter(channel);
  if (!xml.includes('</activity>')) {
    throw new Error('Android template activity missing');
  }
  return xml.replace('</activity>', `${filter}\n</activity>`);
}

export function resolveChannel(env = process.env) {
  const channel = env?.MOBILE_CHANNEL;
  if (channel === undefined) {
    return 'stage';
  }
  if (typeof channel === 'string' && channel.trim() === '') {
    throw new Error('Empty MOBILE_CHANNEL');
  }
  if (channel === 'stage' || channel === 'production') {
    return channel;
  }
  throw new Error('Unknown MOBILE_CHANNEL');
}

export function assertChannelIdentity(channel, appId) {
  if (!appId || typeof appId !== 'string' || !/^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/.test(appId)) {
    throw new Error('Invalid appId in capacitor.config.json');
  }
  if (channel === 'stage') {
    if (appId !== 'pl.kcswh.arcadepoker.stage') {
      throw new Error('Stage appId mismatch');
    }
    return;
  }
  if (channel === 'production') {
    if (APPROVED_PRODUCTION_APP_ID === null) {
      throw new Error('Production applicationId not approved');
    }
    if (appId !== APPROVED_PRODUCTION_APP_ID || appId === 'pl.kcswh.arcadepoker.stage') {
      throw new Error('Production appId mismatch');
    }
    return;
  }
  throw new Error('Unknown MOBILE_CHANNEL');
}

export function releaseVersion(channel, env = process.env) {
  if (channel === 'stage' && env?.MOBILE_STAGE_AAB !== '1') {
    return { name: '0.0.1', code: 1 };
  }
  if (channel === 'production' || channel === 'stage') {
    const name = env?.MOBILE_VERSION_NAME;
    if (typeof name !== 'string' || !/^[0-9]+\.[0-9]+\.[0-9]+$/.test(name)) {
      throw new Error('Invalid MOBILE_VERSION_NAME');
    }
    const code = env?.MOBILE_VERSION_CODE;
    const codeStr = typeof code === 'string' ? code : (typeof code === 'number' ? String(code) : '');
    if (!/^[1-9][0-9]{0,9}$/.test(codeStr) || Number(codeStr) > 2100000000) {
      throw new Error('Invalid MOBILE_VERSION_CODE');
    }
    return { name, code: Number(codeStr) };
  }
  throw new Error('Unknown MOBILE_CHANNEL');
}

// #1429: installed-build identity shown at the bottom of Account. Same inputs as the Gradle versionName/versionCode.
export function buildIdentity(channel, version, billing, sha) {
  if (!version || typeof version.name !== 'string' || !Number.isInteger(version.code)) throw new Error('Invalid build version');
  if (typeof sha !== 'string' || !/^[0-9a-f]{40}$/.test(sha)) throw new Error('Invalid build SHA');
  const variant = channel === 'production'
    ? (billing ? 'Production Billing' : 'Production')
    : (billing ? 'Stage Billing' : 'Stage');
  return { versionName: version.name, versionCode: version.code, variant, sha: sha.slice(0, 8) };
}

export function verifyPackagedConfig(script, channel, version, billing, sha) {
  const match = /^window\.MOBILE_POKER_CONFIG = (\{[^\r\n]*\});\nwindow\.MOBILE_POKER_BUILD = Object\.freeze\((\{[^\r\n]*\})\);\n(?![\s\S])/.exec(script);
  if (!match) throw new Error('packaged_config_format');
  const config = JSON.parse(match[1]);
  const identity = JSON.parse(match[2]);
  if (JSON.stringify(config) !== match[1] || JSON.stringify(identity) !== match[2]) {
    throw new Error('packaged_config_format');
  }
  if (match[2] !== JSON.stringify(buildIdentity(channel, version, billing, sha))) {
    throw new Error('packaged_build_identity_mismatch');
  }
  return config;
}

// #1442: launcher icon built from the splash mark; Stage gets a distinct background so the two apps differ on the home screen.
export const LAUNCHER_BACKGROUND = Object.freeze({ production: '#0a0f14', stage: '#7a5200' });
const LAUNCHER_TEMPLATE_PNGS = ['mdpi', 'hdpi', 'xhdpi', 'xxhdpi', 'xxxhdpi']
  .flatMap(density => ['ic_launcher', 'ic_launcher_round', 'ic_launcher_foreground'].map(name => `mipmap-${density}/${name}.png`));
export function launcherIconResources(channel) {
  if (!Object.hasOwn(LAUNCHER_BACKGROUND, channel)) throw new Error('Unknown MOBILE_CHANNEL');
  const background = LAUNCHER_BACKGROUND[channel];
  const adaptive = '<?xml version="1.0" encoding="utf-8"?>\n<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n'
    + '    <background android:drawable="@color/poker_launcher_background" />\n'
    + '    <foreground android:drawable="@drawable/poker_launcher_foreground" />\n'
    + '    <monochrome android:drawable="@drawable/poker_launcher_monochrome" />\n</adaptive-icon>\n';
  // API 24-25 (no adaptive icons): the same mark on a rounded square / circle.
  const legacy = (shape, corners) => '<?xml version="1.0" encoding="utf-8"?>\n<layer-list xmlns:android="http://schemas.android.com/apk/res/android">\n'
    + `    <item><shape android:shape="${shape}"><solid android:color="@color/poker_launcher_background" />${corners}</shape></item>\n`
    + '    <item android:drawable="@drawable/poker_launcher_foreground" />\n</layer-list>\n';
  return {
    'values/poker_launcher.xml': `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="poker_launcher_background">${background}</color>\n</resources>\n`,
    'mipmap-anydpi-v26/ic_launcher.xml': adaptive,
    'mipmap-anydpi-v26/ic_launcher_round.xml': adaptive,
    'mipmap-anydpi/ic_launcher.xml': legacy('rectangle', '<corners android:radius="12dp" />'),
    'mipmap-anydpi/ic_launcher_round.xml': legacy('oval', ''),
  };
}
export async function configureLauncherIcon(resDir, channel, sourceDir) {
  const resources = launcherIconResources(channel);
  for (const [name, value] of Object.entries(resources)) {
    await mkdir(new URL(name.slice(0, name.lastIndexOf('/') + 1), resDir), { recursive: true });
    await writeFile(new URL(name, resDir), value);
  }
  await mkdir(new URL('drawable/', resDir), { recursive: true });
  await copyFile(new URL('./launcher-foreground.xml', sourceDir), new URL('drawable/poker_launcher_foreground.xml', resDir));
  await copyFile(new URL('./launcher-monochrome.xml', sourceDir), new URL('drawable/poker_launcher_monochrome.xml', resDir));
  // Remove the Capacitor template bitmaps so no density bucket can fall back to the default icon.
  for (const name of LAUNCHER_TEMPLATE_PNGS) await rm(new URL(name, resDir), { force: true });
}

export function stageBillingEnabled(channel, env = process.env) {
  const mode = env.MOBILE_STAGE_BILLING;
  if (mode === undefined || mode === '' || mode === '0') return false;
  if (mode !== '1' || channel !== 'stage' || env.MOBILE_STAGE_AAB !== '1') {
    throw new Error('Play Billing requires an explicitly enabled Stage AAB');
  }
  return true;
}

export function productionBillingEnabled(channel, env = process.env) {
  const mode = env.MOBILE_PRODUCTION_BILLING;
  if (mode === undefined || mode === '' || mode === '0') return false;
  if (mode !== '1' || channel !== 'production') {
    throw new Error('Production Play Billing requires MOBILE_CHANNEL=production and MOBILE_PRODUCTION_BILLING=1');
  }
  return true;
}

export function billingEnabled(channel, env = process.env) {
  // Validate both flags unconditionally so a non-production channel cannot pass with MOBILE_PRODUCTION_BILLING=1.
  const stage = stageBillingEnabled(channel, env);
  const production = productionBillingEnabled(channel, env);
  return stage || production;
}

// #1300: public Google Web OAuth client ID (Supabase/Google token audience) for native sign-in. Production requires it;
// Stage keeps its existing browser OAuth and gets no client ID. Never a client secret.
export const GOOGLE_WEB_CLIENT_ID = /^[0-9]{6,32}-[0-9a-z]{16,64}\.apps\.googleusercontent\.com$/;
export function googleWebClientId(channel, env = process.env) {
  if (channel === 'stage') return null;
  if (channel === 'production') {
    const id = env?.MOBILE_GOOGLE_WEB_CLIENT_ID;
    if (typeof id !== 'string' || !GOOGLE_WEB_CLIENT_ID.test(id)) throw new Error('Invalid MOBILE_GOOGLE_WEB_CLIENT_ID');
    return id;
  }
  throw new Error('Unknown MOBILE_CHANNEL');
}

// Pinned Credential Manager + Sign in with Google libraries used by PokerGoogleSignInPlugin.java.
export const GOOGLE_SIGNIN_DEPENDENCIES = [
  'androidx.credentials:credentials:1.6.0',
  'androidx.credentials:credentials-play-services-auth:1.6.0',
  'com.google.android.libraries.identity.googleid:googleid:1.2.1',
];

export const META_DISABLED = ['AutoInitEnabled', 'AutoLogAppEventsEnabled', 'AutoLogMetaDataEnabled',
  'AutoLogProductImprovementEnabled', 'AdvertiserIDCollectionEnabled'];

// A Client token is packaged in the app. No App Secret or server credentials.
export function facebookConfig(channel, env) {
  if (!['production', 'stage'].includes(channel)) throw new Error('Unknown MOBILE_CHANNEL');
  const config = { appId: '1736089374819526', client: env.MOBILE_AUTH0_CLIENT_ID,
    domain: env.MOBILE_AUTH0_DOMAIN, token: env.MOBILE_FACEBOOK_PRODUCTION_CLIENT_TOKEN };
  const retired = env.AUTH_FACEBOOK_AUTH0_STAGE_RETIRED;
  const formerStage = 'dev-v3trcqzgd3b2xceh.eu.auth0.com';
  if (!env.MOBILE_FACEBOOK_STAGE_CLIENT_TOKEN && !config.token && !config.client && !config.domain && !retired) return null;
  // The domain can change roles only after the owner has retired Stage trust.
  // Neither former Stage client can become the new Play audience.
  if (channel !== 'production' || env.MOBILE_FACEBOOK_STAGE_CLIENT_TOKEN ||
      (config.domain === formerStage ? retired !== formerStage : !!retired) ||
      ['coGleVasb4SBd8tfZ23inhAaZEGv5OTm', 'dzX76FMHXcbOD7wq7S8u8C6bjntxSsKs'].includes(config.client) ||
      typeof config.domain !== 'string' || !/^[a-z0-9][a-z0-9-]{0,62}\.eu\.auth0\.com$/.test(config.domain) ||
      typeof config.client !== 'string' || !/^[a-zA-Z0-9_-]{32}$/.test(config.client) ||
      typeof config.token !== 'string' || !/^[a-zA-Z0-9]{32}$/.test(config.token)) {
    throw new Error('Invalid Facebook Android configuration for ' + channel);
  }
  return config;
}

export function facebookConfigJava(appId, config) {
  return `package ${appId};

final class FacebookConfig {
    static final String APP_ID = "${config.appId}";
    static final String CLIENT_TOKEN = "${config.token}";
    static final String CLIENT = "${config.client}";
    static final String ISSUER = "https://${config.domain}/";
}
`;
}

function facebookManifest(xml) {
  return xml.replace('<application', `
    <uses-permission android:name="android.permission.ACCESS_ADSERVICES_CUSTOM_AUDIENCE" tools:node="remove" />
    <uses-permission android:name="android.permission.ACCESS_ADSERVICES_TOPICS" tools:node="remove" />
    <queries><package android:name="com.instagram.android" tools:node="remove" /></queries>
    <application`).replace('</application>', `
    <provider android:name="com.facebook.internal.FacebookInitProvider" tools:node="remove" />
    <activity android:name="com.facebook.FacebookActivity" android:exported="false" />
    <activity android:name="com.facebook.CustomTabActivity" tools:node="remove" />
    <activity android:name="com.facebook.CustomTabMainActivity" tools:node="remove" />
    ${META_DISABLED.map(name => `<meta-data android:name="com.facebook.sdk.${name}" android:value="false" />`).join('\n    ')}
</application>`);
}

// Credential Manager pulls androidx.biometric, whose manifest requests biometric permissions that Google ID-token
// sign-in never uses. Drop them in the merged manifest so the release permission allowlist stays unchanged.
export const REMOVED_LIBRARY_PERMISSIONS = [
  'android.permission.USE_BIOMETRIC', 'android.permission.USE_FINGERPRINT',
  'com.google.android.gms.permission.AD_ID', 'android.permission.ACCESS_ADSERVICES_AD_ID',
  'android.permission.ACCESS_ADSERVICES_ATTRIBUTION', 'com.google.android.finsky.permission.BIND_GET_INSTALL_REFERRER_SERVICE'
];
export function removeUnusedLibraryPermissions(xml) {
  if (!/<manifest\b/.test(xml) || !xml.includes('<application')) throw new Error('Android template manifest missing');
  if (xml.includes('tools:node="remove"')) throw new Error('Library permissions already configured');
  let out = xml.includes('xmlns:tools=') ? xml : xml.replace(/<manifest\b/, '<manifest xmlns:tools="http://schemas.android.com/tools"');
  const removals = REMOVED_LIBRARY_PERMISSIONS.map(name => `<uses-permission android:name="${name}" tools:node="remove" />\n`).join('');
  return out.replace('<application', removals + '<application');
}

export function googleSignInResource(clientId) {
  if (typeof clientId !== 'string' || !GOOGLE_WEB_CLIENT_ID.test(clientId)) throw new Error('Invalid MOBILE_GOOGLE_WEB_CLIENT_ID');
  return `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <string name="poker_google_web_client_id" translatable="false">${clientId}</string>\n</resources>\n`;
}

// Pin to the OWNER-provisioned dedicated Spark project once its configuration is supplied.
const FIREBASE_PROJECT_ID = 'arcade-poker-diagnostics';
const FIREBASE_DEPENDENCIES = ['com.google.firebase:firebase-crashlytics:21.1.0', 'com.google.firebase:firebase-analytics:24.0.0'];
const CRASHLYTICS_GRADLE_CLASSPATH = 'com.google.firebase:firebase-crashlytics-gradle:3.0.8';
// #1306 Gate F (OWNER GO 2026-12-02): both channels are eligible. Eligibility only allows the consent prompt;
// Firebase/Crashlytics still starts only after the player's explicit consent (T014).
export const DIAGNOSTICS_COLLECTION = Object.freeze({ stage: true, production: true });

export const ANALYTICS_DISABLED_DEFAULTS = Object.freeze([
  'firebase_analytics_collection_enabled', 'google_analytics_automatic_screen_reporting_enabled',
  'google_analytics_adid_collection_enabled', 'google_analytics_default_allow_analytics_storage',
  'google_analytics_default_allow_ad_storage', 'google_analytics_default_allow_ad_user_data',
  'google_analytics_default_allow_ad_personalization_signals'
]);

const BACKUP_EXCLUDED_ITEMS = [
  { domain: 'sharedpref', path: 'poker_analytics_consent.xml' },
  { domain: 'sharedpref', path: 'com.google.android.gms.measurement.prefs.xml' },
  { domain: 'database', path: 'google_app_measurement.db' },
  { domain: 'database', path: 'google_app_measurement_local.db' },
  { domain: 'sharedpref', path: 'poker_diagnostics_consent.xml' },
  { domain: 'sharedpref', path: 'com.google.firebase.crashlytics.xml' },
  { domain: 'file', path: '.crashlytics.v3' },
  { domain: 'file', path: 'datastore' },
  { domain: 'file', path: 'generatefid.lock' },
  { domain: 'database', path: 'com.google.android.datatransport.events' },
  { domain: 'database', path: 'com.google.android.datatransport.events-journal' },
  { domain: 'database', path: 'com.google.android.datatransport.events-wal' },
  { domain: 'database', path: 'com.google.android.datatransport.events-shm' },
];

function backupExclusions(facebook) {
  // The SDK can create its own caches before the callback clears login state.
  return facebook ? [...BACKUP_EXCLUDED_ITEMS, { domain: 'sharedpref', path: '.' }] : BACKUP_EXCLUDED_ITEMS;
}

export function buildDataExtractionRulesXml(facebook = false) {
  const excludes = backupExclusions(facebook)
    .map(({ domain, path: p }) => `        <exclude domain="${domain}" path="${p}" />`)
    .join('\n');
  return `<?xml version="1.0" encoding="utf-8"?>
<data-extraction-rules>
    <cloud-backup>
${excludes}
    </cloud-backup>
    <device-transfer>
${excludes}
    </device-transfer>
</data-extraction-rules>
`;
}

export function buildFullBackupContentXml(facebook = false) {
  const excludes = backupExclusions(facebook)
    .map(({ domain, path: p }) => `    <exclude domain="${domain}" path="${p}" />`)
    .join('\n');
  return `<?xml version="1.0" encoding="utf-8"?>
<full-backup-content>
${excludes}
</full-backup-content>
`;
}

export function buildPokerApplicationJava(appId) {
  return `package ${appId};

import android.app.ActivityManager;
import android.app.Application;
import android.content.Context;
import android.os.Build;
import android.os.Process;
import java.util.List;

public class PokerApplication extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        if (!isMainProcess(this)) {
            return;
        }
        PokerDiagnosticsPlugin.onApplicationCreate(this);
        PokerAnalyticsPlugin.onApplicationCreate(this);
    }

    private static boolean isMainProcess(Context context) {
        String processName = null;
        if (Build.VERSION.SDK_INT >= 28) {
            processName = Application.getProcessName();
        } else {
            int pid = Process.myPid();
            ActivityManager am = (ActivityManager) context.getSystemService(Context.ACTIVITY_SERVICE);
            if (am != null) {
                List<ActivityManager.RunningAppProcessInfo> procs = am.getRunningAppProcesses();
                if (procs != null) {
                    for (ActivityManager.RunningAppProcessInfo proc : procs) {
                        if (proc.pid == pid) {
                            processName = proc.processName;
                            break;
                        }
                    }
                }
            }
        }
        return context.getPackageName().equals(processName);
    }
}
`;
}

export function buildPokerDiagnosticsGateReceiverJava(appId) {
  return `package ${appId};

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

public class PokerDiagnosticsGateReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        // No-op component whose PackageManager enabled state acts as the durable consent gate.
    }
}
`;
}

export function buildPokerRestartActivityJava(appId) {
  return `package ${appId};

import android.app.Activity;
import android.app.ActivityManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import android.os.Process;
import java.util.List;

public class PokerRestartActivity extends Activity {
    static final String EXTRA_MAIN_PID = "poker_restart_main_pid";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        final int mainPid = getIntent() != null ? getIntent().getIntExtra(EXTRA_MAIN_PID, -1) : -1;
        Thread thread = new Thread(() -> {
            waitForProcessExit(mainPid);
            runOnUiThread(() -> {
                try {
                    Intent launch = Intent.makeRestartActivityTask(
                        new ComponentName(PokerRestartActivity.this, MainActivity.class)
                    );
                    startActivity(launch);
                } finally {
                    finish();
                    Process.killProcess(Process.myPid());
                    Runtime.getRuntime().halt(0);
                }
            });
        }, "poker-restart");
        thread.setDaemon(false);
        thread.start();
    }

    private void waitForProcessExit(int pid) {
        if (pid <= 0) return;
        ActivityManager am = (ActivityManager) getSystemService(Context.ACTIVITY_SERVICE);
        if (am == null) return;
        for (int i = 0; i < 20; i++) {
            boolean alive = false;
            List<ActivityManager.RunningAppProcessInfo> procs = am.getRunningAppProcesses();
            if (procs != null) {
                for (ActivityManager.RunningAppProcessInfo proc : procs) {
                    if (proc.pid == pid) {
                        alive = true;
                        break;
                    }
                }
            }
            if (!alive) return;
            try {
                Thread.sleep(25);
            } catch (InterruptedException ignored) {
                Thread.currentThread().interrupt();
                return;
            }
        }
    }
}
`;
}

function stripStageJavaBlock(src, channel, marker, forbidden, message) {
  if (channel !== 'production') return src;
  const block = new RegExp(`\\n?\\s*\\/\\* ${marker}_START \\*\\/[\\s\\S]*?\\/\\* ${marker}_END \\*\\/`, 'g');
  const stripped = src.replace(block, '');
  if (forbidden.test(stripped)) {
    throw new Error(message);
  }
  return stripped;
}

export function stripStageQaJava(src, channel) {
  return stripStageJavaBlock(src, channel, 'STAGE_QA',
    /STAGE_QA|setQaFault|poker_qa_faults|setRunMarker|poker_qa_run_marker|qa_run/,
    'Stage diagnostics QA hook in Production Java');
}

export function stripStageBillingJava(src, channel) {
  return stripStageJavaBlock(src, channel, 'STAGE_BILLING',
    /STAGE_BILLING|PlayBillingPreviewTarget|poker_billing_preview|poker_billing_branch/,
    'Stage billing preview resolver in Production Java');
}

export function assertFirebaseConfig(json, appId, projectId) {
  if (!projectId) throw new Error('Firebase Spark project ID is not pinned in configure-android.mjs');
  const project = json?.project_info;
  if (project?.project_id !== projectId || !/^[0-9]+$/.test(project.project_number)) {
    throw new Error('Firebase project does not match the pinned project');
  }
  const clients = Array.isArray(json.client)
    ? json.client.filter(client => client?.client_info?.android_client_info?.package_name === appId)
    : [];
  const client = clients[0];
  const sdkAppId = client?.client_info?.mobilesdk_app_id;
  if (clients.length !== 1 || typeof sdkAppId !== 'string'
      || !sdkAppId.startsWith(`1:${project.project_number}:android:`)
      || !/^1:[0-9]+:android:[a-f0-9]+$/.test(sdkAppId)
      || !Array.isArray(client.api_key) || client.api_key.length !== 1
      || !/^AIza[A-Za-z0-9_-]{35}$/.test(client.api_key[0]?.current_key)) {
    throw new Error(`Expected one valid Firebase Android client for ${appId}`);
  }
}

export function configureDiagnosticsManifest(xml, channel) {
  const appMatch = /<application\b([^>]*)>/.exec(xml);
  if (!Object.hasOwn(DIAGNOSTICS_COLLECTION, channel) || !appMatch || !xml.includes('</application>')
      || /firebase_crashlytics_collection_enabled|poker_diagnostics_enabled|PokerApplication|PokerRestartActivity|PokerDiagnosticsGateReceiver|dataExtractionRules|fullBackupContent/.test(xml)
      || /\bandroid:name\s*=/.test(appMatch[1])) {
    throw new Error('Unexpected Android template diagnostics metadata');
  }
  const out = xml.replace(
    /<application\b/,
    '<application android:name=".PokerApplication" android:dataExtractionRules="@xml/poker_diagnostics_data_extraction_rules" android:fullBackupContent="@xml/poker_diagnostics_full_backup_content"'
  );
  return out.replace('</application>', `<meta-data android:name="firebase_crashlytics_collection_enabled" android:value="false" />
    ${ANALYTICS_DISABLED_DEFAULTS.map(name => `<meta-data android:name="${name}" android:value="false" />`).join('\n    ')}
    <meta-data android:name="poker_diagnostics_enabled" android:value="${DIAGNOSTICS_COLLECTION[channel]}" />
    <receiver android:name=".PokerDiagnosticsGateReceiver" android:enabled="false" android:exported="false" />
    <activity android:name=".PokerRestartActivity" android:exported="false" android:process=":restart" android:theme="@style/AppTheme.NoActionBar" android:excludeFromRecents="true" />
</application>`);
}

export function disableFirebaseAutoInit(xml) {
  if (!/<manifest\b/.test(xml) || !xml.includes('</application>')) {
    throw new Error('Unexpected Android template manifest');
  }
  if (/FirebaseInitProvider|JobInfoSchedulerService|AlarmManagerSchedulerBroadcastReceiver|TransportBackendDiscovery|ComponentDiscoveryService|SessionLifecycleService/.test(xml)) {
    throw new Error('FirebaseInitProvider already configured');
  }
  if (/xmlns:tools=/.test(xml) && !xml.includes('xmlns:tools="http://schemas.android.com/tools"')) {
    throw new Error('Unexpected Android tools namespace');
  }
  const out = xml.includes('xmlns:tools="http://schemas.android.com/tools"')
    ? xml
    : xml.replace(/<manifest\b/, '<manifest xmlns:tools="http://schemas.android.com/tools"');
  return out.replace(
    '</application>',
    `    <provider android:name="com.google.firebase.provider.FirebaseInitProvider" android:authorities="\${applicationId}.firebaseinitprovider" tools:node="remove" />
    <service android:name="com.google.android.datatransport.runtime.scheduling.jobscheduling.JobInfoSchedulerService" android:enabled="false" tools:node="merge" />
    <receiver android:name="com.google.android.datatransport.runtime.scheduling.jobscheduling.AlarmManagerSchedulerBroadcastReceiver" android:enabled="false" tools:node="merge" />
    <service android:name="com.google.android.datatransport.runtime.backends.TransportBackendDiscovery" android:enabled="false" tools:node="merge" />
    <service android:name="com.google.firebase.components.ComponentDiscoveryService" android:enabled="false" tools:node="merge">
        <!-- Keep automatic analytics and Crashlytics breadcrumbs out of the diagnostics consent path. -->
        <meta-data android:name="com.google.firebase.components:com.google.firebase.analytics.connector.internal.AnalyticsConnectorRegistrar" tools:node="remove" />
    </service>
    <!-- Firebase checks the manifest flags for these private upload components.
         PokerApplication disables them at runtime unless the user opted in. -->
    <receiver android:name="com.google.android.gms.measurement.AppMeasurementReceiver" android:enabled="true" tools:replace="android:enabled" />
    <service android:name="com.google.android.gms.measurement.AppMeasurementService" android:enabled="false" tools:replace="android:enabled" />
    <service android:name="com.google.android.gms.measurement.AppMeasurementJobService" android:enabled="true" tools:replace="android:enabled" />
    <service android:name="com.google.firebase.sessions.SessionLifecycleService" android:enabled="false" tools:node="merge" tools:replace="android:enabled" />
</application>`
  );
}

export function buildResources(channel, sha) {
  if (!Object.hasOwn(DIAGNOSTICS_COLLECTION, channel) || !/^[0-9a-f]{40}$/.test(sha)) {
    throw new Error('Invalid Android diagnostics channel or source SHA');
  }
  return `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="poker_build_channel" translatable="false">${channel}</string>
    <string name="poker_source_sha" translatable="false">${sha}</string>
</resources>
`;
}

function billingManifest(xml, channel, receipt, billingApiOrigin) {
  if (!xml.includes('</application>') || /poker_billing_(preview|branch|origin)/.test(xml)) {
    throw new Error('Billing metadata already configured or template missing');
  }
  if (channel === 'production') {
    if (receipt.productionBilling !== true || receipt.appId !== APPROVED_PRODUCTION_APP_ID ||
        billingApiOrigin !== 'https://play.kcswh.pl' || receipt.apiOrigin !== billingApiOrigin) {
      throw new Error('Production Billing requires a verified Production receipt');
    }
    return xml.replace('</application>',
      `<meta-data android:name="poker_billing_origin" android:value="${billingApiOrigin}" />\n</application>`);
  }
  const deploy = receipt.preview?.netlify;
  if (channel !== 'stage' || receipt.stageBilling !== true || !/^[a-f0-9]{24}$/.test(deploy?.deployId ?? '') ||
      !/^[A-Za-z0-9._/-]{1,160}$/.test(deploy.branch ?? '') ||
      !Number.isSafeInteger(receipt.prNumber) || receipt.prNumber < 1 ||
      deploy.sourceSha !== receipt.sha || deploy.context !== 'deploy-preview' || deploy.reviewId !== receipt.prNumber ||
      deploy.siteId !== 'f7e19a84-28f7-41f7-978a-f3b4552a404d') {
    throw new Error('Billing requires a verified Stage Preview identity');
  }
  return xml.replace('</application>',
    '<meta-data android:name="poker_billing_preview" android:value="https://deploy-preview-' +
    receipt.prNumber + '--playkcswh.netlify.app" />\n' +
    '<meta-data android:name="poker_billing_branch" android:value="' + deploy.branch + '" />\n</application>');
}

// Compare canonical paths so a symlinked invocation still configures (never a silent no-op).
function isDirectRun() {
  if (!process.argv[1]) return false;
  try { return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url)); } catch { return false; }
}

if (isDirectRun()) {
  const channel = resolveChannel(process.env);
  const capacitorConfig = JSON.parse(await readFile(new URL('./capacitor.config.json', import.meta.url), 'utf8'));
  const appId = capacitorConfig?.appId;
  assertChannelIdentity(channel, appId);
  const version = releaseVersion(channel, process.env);
  const billing = billingEnabled(channel);
  const googleClientId = googleWebClientId(channel, process.env);
  const facebook = facebookConfig(channel, process.env);
  const packagePath = appId.split('.').join('/');
  let billingApiOrigin = null;
  if (billing && channel === 'production') {
    const { default: security } = await import('./security.cjs');
    const prodConfig = JSON.parse(await readFile(new URL('./production-public.json', import.meta.url), 'utf8'));
    security.validateProduction(prodConfig);
    billingApiOrigin = prodConfig.apiOrigin;
  }

  const firebaseFile = new URL('./google-services.json', import.meta.url);
  let firebaseConfig;
  try {
    firebaseConfig = JSON.parse(await readFile(firebaseFile, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') throw new Error('Missing mobile/poker/google-services.json from the dedicated Firebase Spark project');
    if (error instanceof SyntaxError) throw new Error('Invalid mobile/poker/google-services.json');
    throw error;
  }
  for (const packageName of [APPROVED_PRODUCTION_APP_ID, 'pl.kcswh.arcadepoker.stage']) {
    assertFirebaseConfig(firebaseConfig, packageName, FIREBASE_PROJECT_ID);
  }
  const receipt = JSON.parse(await readFile(new URL('./www/build-receipt.json', import.meta.url), 'utf8'));
  const resources = buildResources(channel, receipt.sha);

  const file = new URL('./android/app/src/main/AndroidManifest.xml', import.meta.url);
  let xml = await readFile(file, 'utf8');
  xml = configureManifest(xml, channel);
  xml = removeUnusedLibraryPermissions(xml);
  xml = configureDiagnosticsManifest(xml, channel);
  xml = disableFirebaseAutoInit(xml);
  if (facebook) xml = facebookManifest(xml);
  if (billing) xml = billingManifest(xml, channel, receipt, billingApiOrigin);
  await writeFile(file, xml);

  const gradleFile = new URL('./android/app/build.gradle', import.meta.url);
  let gradle = await readFile(gradleFile, 'utf8');
  if (!gradle.includes('versionName "1.0"') || !gradle.includes('versionCode 1')) throw new Error('Unexpected Android template version');
  gradle = gradle.replace('versionName "1.0"', `versionName "${version.name}"`);
  gradle = gradle.replace('versionCode 1', `versionCode ${version.code}`);
  const capacitorDependency = "    implementation project(':capacitor-android')\n";
  if (!gradle.includes(capacitorDependency)) throw new Error('Unexpected Android template dependencies');
  gradle = gradle.replace(capacitorDependency, capacitorDependency + [...GOOGLE_SIGNIN_DEPENDENCIES, ...FIREBASE_DEPENDENCIES].map(dep => `    implementation "${dep}"\n`).join(''));
  if (facebook) gradle = gradle.replace(capacitorDependency, capacitorDependency + '    implementation "com.facebook.android:facebook-login:19.1.0"\n');
  if (billing) gradle = gradle.replace(capacitorDependency, capacitorDependency + '    implementation "com.android.billingclient:billing:9.1.0"\n');
  const servicesBlock = /\ntry \{\n    def servicesJSON = file\('google-services\.json'\)[\s\S]*?\n\} catch\(Exception e\) \{[^}]*\}\s*$/;
  if (!servicesBlock.test(gradle)) throw new Error('Unexpected Android template Google Services block');
  gradle = gradle.replace(servicesBlock, "\napply plugin: 'com.google.gms.google-services'\napply plugin: 'com.google.firebase.crashlytics'\n");
  const rootGradleFile = new URL('./android/build.gradle', import.meta.url);
  const rootGradle = await readFile(rootGradleFile, 'utf8');
  const servicesClasspath = "classpath 'com.google.gms:google-services:4.4.4'";
  if (rootGradle.split(servicesClasspath).length !== 2) throw new Error('Unexpected Android template Google Services classpath');
  await writeFile(rootGradleFile, rootGradle.replace(servicesClasspath,
    `${servicesClasspath}\n        classpath '${CRASHLYTICS_GRADLE_CLASSPATH}'`));
  await copyFile(firebaseFile, new URL('./android/app/google-services.json', import.meta.url));
  await writeFile(gradleFile, gradle);

  // One inset owner: full table background, safe content; native margins elsewhere.
  const activityFile = new URL(`./android/app/src/main/java/${packagePath}/MainActivity.java`, import.meta.url);
  let activity = await readFile(activityFile, 'utf8');
  if (!activity.includes('public class MainActivity extends BridgeActivity {}')) throw new Error('Unexpected Android activity template');
  activity = activity.replace('import com.getcapacitor.BridgeActivity;', `import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.WebView;
import androidx.activity.EdgeToEdge;
import androidx.core.splashscreen.SplashScreen;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.WebViewListener;`);
  activity = activity.replace('public class MainActivity extends BridgeActivity {}', `public class MainActivity extends BridgeActivity {
    private boolean tableMode;
    private boolean keyboardVisible;
    private String safeAreaScript = "";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        SplashScreen.installSplashScreen(this);
        registerPlugin(PokerAudioPlugin.class);
        registerPlugin(PokerAnalyticsPlugin.class);
        registerPlugin(PokerGoogleSignInPlugin.class);
        registerPlugin(PokerInvitePlugin.class);
        registerPlugin(PokerDiagnosticsPlugin.class);
        super.onCreate(savedInstanceState);
        getWindow().getDecorView().setBackgroundColor(android.graphics.Color.rgb(10, 15, 20));
        EdgeToEdge.enable(this);
        WindowManager.LayoutParams window = getWindow().getAttributes();
        if (Build.VERSION.SDK_INT >= 30) {
            window.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS;
        } else if (Build.VERSION.SDK_INT >= 28) {
            window.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
        }
        getWindow().setAttributes(window);
        WindowInsetsControllerCompat bars = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        bars.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        bridge.addWebViewListener(new WebViewListener() {
            @Override
            public void onPageCommitVisible(WebView view, String url) {
                Uri page = Uri.parse(url);
                tableMode = "https".equals(page.getScheme()) && "localhost".equals(page.getHost())
                    && ("/poker/table-v2.html".equals(page.getPath()) || "/poker/offline/play.html".equals(page.getPath()));
                safeAreaScript = ""; // The next document needs its own CSS values.
                ViewCompat.requestApplyInsets(view);
            }
        });
        ViewCompat.setOnApplyWindowInsetsListener(bridge.getWebView(), (view, insets) -> {
            int safeTypes = WindowInsetsCompat.Type.systemBars()
                | WindowInsetsCompat.Type.displayCutout() | WindowInsetsCompat.Type.systemGestures();
            Insets safe = insets.getInsets(safeTypes);
            Insets ime = insets.getInsets(WindowInsetsCompat.Type.ime());
            boolean nextKeyboardVisible = insets.isVisible(WindowInsetsCompat.Type.ime());
            if (tableMode && keyboardVisible && !nextKeyboardVisible) bars.hide(WindowInsetsCompat.Type.systemBars());
            keyboardVisible = nextKeyboardVisible;
            // Only the IME may reduce the table viewport. Cutouts/gestures inset its content instead.
            Insets margin = tableMode ? Insets.of(0, 0, 0, ime.bottom)
                : Insets.of(safe.left, safe.top, safe.right, Math.max(safe.bottom, ime.bottom));
            ViewGroup.MarginLayoutParams layout = (ViewGroup.MarginLayoutParams) view.getLayoutParams();
            if (layout.leftMargin != margin.left || layout.topMargin != margin.top
                || layout.rightMargin != margin.right || layout.bottomMargin != margin.bottom) {
                layout.setMargins(margin.left, margin.top, margin.right, margin.bottom);
                view.setLayoutParams(layout);
            }
            Insets touch = tableMode ? Insets.of(safe.left, safe.top, safe.right, keyboardVisible ? 0 : safe.bottom) : Insets.NONE;
            float density = view.getResources().getDisplayMetrics().density;
            String script = "(function(){var s=document.documentElement.style;"
                + "s.setProperty('--mobile-safe-top','" + (touch.top / density) + "px');"
                + "s.setProperty('--mobile-safe-right','" + (touch.right / density) + "px');"
                + "s.setProperty('--mobile-safe-bottom','" + (touch.bottom / density) + "px');"
                + "s.setProperty('--mobile-safe-left','" + (touch.left / density) + "px');"
                + "window.dispatchEvent(new Event('resize'));})()";
            if (!script.equals(safeAreaScript)) {
                safeAreaScript = script;
                bridge.getWebView().evaluateJavascript(script, null);
            }
            // CSS uses the values above; do not also apply WebView safe-area env values.
            return new WindowInsetsCompat.Builder(insets)
                .setInsets(safeTypes | WindowInsetsCompat.Type.ime(), Insets.NONE).build();
        });
        ViewCompat.requestApplyInsets(bridge.getWebView());
    }
}`);
  if (billing) activity = activity.replace('        registerPlugin(PokerDiagnosticsPlugin.class);',
    '        registerPlugin(PokerDiagnosticsPlugin.class);\n        registerPlugin(PokerSupportBillingPlugin.class);');
  const plugins = ['PokerAudioPlugin', 'PokerAnalyticsPlugin', 'PokerGoogleSignInPlugin', 'PokerInvitePlugin', 'PokerDiagnosticsPlugin'];
  if (facebook) {
    // The following cap sync copies this into the app. Never log bridge results.
    capacitorConfig.android = { ...capacitorConfig.android, loggingBehavior: 'none' };
    await writeFile(new URL('./capacitor.config.json', import.meta.url), JSON.stringify(capacitorConfig));
    plugins.push('PokerFacebookPlugin', 'FacebookAuth0');
    const cfg = new URL(`./android/app/src/main/java/${packagePath}/FacebookConfig.java`, import.meta.url);
    await writeFile(cfg, facebookConfigJava(appId, facebook));
    activity = activity.replace('        registerPlugin(PokerGoogleSignInPlugin.class);',
      '        registerPlugin(PokerGoogleSignInPlugin.class);\n        registerPlugin(PokerFacebookPlugin.class);');
  }
  if (billing) {
    plugins.push('PokerSupportBillingPlugin', 'PlayCheckoutFence');
    if (channel === 'stage') plugins.push('PlayBillingPreviewTarget');
  }
  await writeFile(activityFile, activity);
  for (const name of plugins) {
    let pluginSrc = await readFile(new URL(`./${name}.java`, import.meta.url), 'utf8');
    const firstLine = pluginSrc.split(/\r?\n/, 1)[0];
    if (firstLine !== 'package pl.kcswh.arcadepoker.stage;') {
      throw new Error(`${name} package header missing`);
    }
    pluginSrc = pluginSrc.replace('package pl.kcswh.arcadepoker.stage;', `package ${appId};`);
    if (name === 'PokerDiagnosticsPlugin') {
      pluginSrc = stripStageQaJava(pluginSrc, channel);
    } else if (name === 'PokerSupportBillingPlugin') {
      pluginSrc = stripStageBillingJava(pluginSrc, channel);
    }
    await writeFile(new URL(`./android/app/src/main/java/${packagePath}/${name}.java`, import.meta.url), pluginSrc);
  }
  await writeFile(new URL(`./android/app/src/main/java/${packagePath}/PokerApplication.java`, import.meta.url), buildPokerApplicationJava(appId));
  await writeFile(new URL(`./android/app/src/main/java/${packagePath}/PokerDiagnosticsGateReceiver.java`, import.meta.url), buildPokerDiagnosticsGateReceiverJava(appId));
  await writeFile(new URL(`./android/app/src/main/java/${packagePath}/PokerRestartActivity.java`, import.meta.url), buildPokerRestartActivityJava(appId));
  await mkdir(new URL('./android/app/src/main/res/xml', import.meta.url), { recursive: true });
  await writeFile(new URL('./android/app/src/main/res/xml/poker_diagnostics_data_extraction_rules.xml', import.meta.url), buildDataExtractionRulesXml(facebook));
  await writeFile(new URL('./android/app/src/main/res/xml/poker_diagnostics_full_backup_content.xml', import.meta.url), buildFullBackupContentXml(facebook));
  await writeFile(new URL('./android/app/src/main/res/values/poker_diagnostics.xml', import.meta.url), resources);
  if (googleClientId) await writeFile(new URL('./android/app/src/main/res/values/poker_google_signin.xml', import.meta.url), googleSignInResource(googleClientId));

  // Keep the launch window and WebView on the same dark brand surface.
  const stylesFile = new URL('./android/app/src/main/res/values/styles.xml', import.meta.url);
  let styles = await readFile(stylesFile, 'utf8');
  if (!styles.includes('<item name="android:background">@drawable/splash</item>')) throw new Error('Unexpected launch theme template');
  styles = styles.replace('<item name="android:background">@null</item>', '<item name="android:windowBackground">#0a0f14</item>');
  styles = styles.replace('<item name="android:background">@drawable/splash</item>', `<item name="windowSplashScreenBackground">#0a0f14</item>
        <item name="windowSplashScreenAnimatedIcon">@drawable/poker_launch_mark</item>
        <item name="postSplashScreenTheme">@style/AppTheme.NoActionBar</item>`);
  await writeFile(stylesFile, styles);
  await copyFile(new URL('./launch-mark.xml', import.meta.url), new URL('./android/app/src/main/res/drawable/poker_launch_mark.xml', import.meta.url));
  await configureLauncherIcon(new URL('./android/app/src/main/res/', import.meta.url), channel, new URL('./', import.meta.url));
}
