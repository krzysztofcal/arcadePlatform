package pl.kcswh.arcadepoker.stage;

import android.app.Activity;
import android.app.ActivityManager;
import android.app.Application;
import android.app.job.JobInfo;
import android.app.job.JobScheduler;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.os.Bundle;
import android.os.Process;
import android.util.Log;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.gms.tasks.Tasks;
import com.google.firebase.FirebaseApp;
import com.google.firebase.crashlytics.CustomKeysAndValues;
import com.google.firebase.crashlytics.FirebaseCrashlytics;
import com.google.firebase.installations.FirebaseInstallations;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;
import java.util.regex.Pattern;

@CapacitorPlugin(name = "PokerDiagnostics")
public class PokerDiagnosticsPlugin extends Plugin {
    private static final String LOG_TAG = "PokerDiagnostics";
    private static final String CONSENT_PREFS = "poker_diagnostics_consent";
    private static final String KEY_STATE = "state";
    private static final String KEY_VERSION = "version";
    private static final String KEY_DECIDED_AT = "decided_at";
    private static final String KEY_CLEANUP_PENDING = "cleanup_pending";
    private static final String KEY_FID_DELETE = "fid_delete";
    private static final int CONSENT_VERSION = 1;
    private static final String WITHDRAWN_MARKER_NAME = "withdrawn_marker";
    private static final String DATATRANSPORT_DB_NAME = "com.google.android.datatransport.events";
    private static final long FID_DELETE_TIMEOUT_MS = 5000L;
    private static final Object LOCK = PokerDiagnosticsPlugin.class;

    private static final String[] TRANSPORT_COMPONENTS = new String[] {
        "com.google.android.datatransport.runtime.scheduling.jobscheduling.JobInfoSchedulerService",
        "com.google.android.datatransport.runtime.scheduling.jobscheduling.AlarmManagerSchedulerBroadcastReceiver",
        "com.google.android.datatransport.runtime.backends.TransportBackendDiscovery",
        "com.google.firebase.components.ComponentDiscoveryService",
        "com.google.firebase.sessions.SessionLifecycleService"
    };

    private static final String[] DATATRANSPORT_DB_FILES = new String[] {
        "com.google.android.datatransport.events",
        "com.google.android.datatransport.events-journal",
        "com.google.android.datatransport.events-wal",
        "com.google.android.datatransport.events-shm"
    };

    private static final Map<String, List<String>> ALLOWED = new HashMap<>();
    static {
        ALLOWED.put("google_credential", Arrays.asList("credential_manager", "unexpected_credential", "config_missing"));
        ALLOWED.put("google_failed", Arrays.asList("bridge", "credential_manager", "id_token_exchange", "unexpected"));
        ALLOWED.put("auth_callback_failed", Arrays.asList("callback_exchange"));
        ALLOWED.put("google_clear_failed", Arrays.asList("sign_out"));
        ALLOWED.put("js_uncaught", Arrays.asList("window", "offline"));
        ALLOWED.put("js_unhandled_rejection", Arrays.asList("window", "offline"));
        ALLOWED.put("selftest", Arrays.asList("handled"));
    }
    private static final Pattern JS_FILE = Pattern.compile("[a-z0-9_.-]{1,40}\\.js");
    private static final Pattern CLASSIFIER = Pattern.compile("[A-Za-z0-9_.]{1,128}");
    private static final Set<String> RECORDED = new HashSet<>();

    private static FirebaseCrashlytics reporter;
    private static String channel;
    private static boolean withdrawalInProgress;
    private static boolean reconcileSaveFailed;
    private static boolean lifecycleRegistered;
    private static volatile int resumedActivityCount;

    static void onApplicationCreate(Context context) {
        synchronized (LOCK) {
            try {
                registerLifecycleCallbacks(context);
                boolean eligible = isEligible(context);
                SharedPreferences prefs = consentPrefs(context);
                String rawState = readRawState(prefs);
                boolean gateEnabled = isGateEnabled(context);
                boolean markerExists = hasWithdrawnMarker(context);
                String effectiveState = computeEffectiveState(context, prefs);
                boolean cleanupPending = prefs.getBoolean(KEY_CLEANUP_PENDING, false);

                // Reconcile a failed withdrawal prefs write (§2, §4.1).
                if (!"granted".equals(effectiveState) && !gateEnabled && markerExists && !"denied".equals(rawState)) {
                    boolean reconciled = commitConsentState(context, prefs, "denied", true, false, true);
                    reconcileSaveFailed = !reconciled;
                    if (reconciled) {
                        rawState = "denied";
                        cleanupPending = true;
                    }
                } else {
                    reconcileSaveFailed = false;
                }

                if (eligible && "granted".equals(effectiveState) && !cleanupPending && gateEnabled) {
                    setTransportComponentsEnabled(context, true);
                    if (FirebaseApp.getApps(context).isEmpty()) {
                        FirebaseApp.initializeApp(context);
                    }
                    if (FirebaseApp.getApps(context).isEmpty()) {
                        reporter = null;
                        return;
                    }
                    FirebaseCrashlytics sdk = FirebaseCrashlytics.getInstance();
                    sdk.setCrashlyticsCollectionEnabled(true);
                    activateReporter(sdk, context);
                    return;
                }

                // Otherwise: no Firebase API call at all.
                reporter = null;
                Log.i(LOG_TAG, "consent=false firebase=skipped");
                setTransportComponentsEnabled(context, false);
                cancelDiagnosticsJobs(context);
                deleteDataTransportQueueDb(context);

                if (cleanupPending || hasKnownSdkPaths(context)) {
                    boolean cleaned = runNoInitCleanup(context);
                    if (cleaned && cleanupPending) {
                        clearCleanupPending(context, prefs);
                    } else if (!cleaned && eligible && !cleanupPending) {
                        prefs.edit().putBoolean(KEY_CLEANUP_PENDING, true).commit();
                    }
                }
            } catch (Exception | LinkageError ignored) {
                reporter = null;
            }
        }
    }

    private static void registerLifecycleCallbacks(Context context) {
        if (lifecycleRegistered) return;
        Context appContext = context.getApplicationContext();
        if (!(appContext instanceof Application)) return;
        lifecycleRegistered = true;
        ((Application) appContext).registerActivityLifecycleCallbacks(new Application.ActivityLifecycleCallbacks() {
            @Override public void onActivityCreated(Activity activity, Bundle savedInstanceState) {}
            @Override public void onActivityStarted(Activity activity) {}
            @Override public void onActivityResumed(Activity activity) { resumedActivityCount++; }
            @Override public void onActivityPaused(Activity activity) {
                if (resumedActivityCount > 0) resumedActivityCount--;
            }
            @Override public void onActivityStopped(Activity activity) {}
            @Override public void onActivitySaveInstanceState(Activity activity, Bundle outState) {}
            @Override public void onActivityDestroyed(Activity activity) {}
        });
    }

    private static boolean isEligible(Context context) {
        try {
            Bundle metadata = context.getPackageManager()
                .getApplicationInfo(context.getPackageName(), PackageManager.GET_META_DATA)
                .metaData;
            return metadata != null && metadata.getBoolean("poker_diagnostics_enabled", false);
        } catch (Exception | LinkageError ignored) {
            return false;
        }
    }

    private static SharedPreferences consentPrefs(Context context) {
        return context.getSharedPreferences(CONSENT_PREFS, Context.MODE_PRIVATE);
    }

    private static String readRawState(SharedPreferences prefs) {
        String raw = prefs.getString(KEY_STATE, "unset");
        return ("granted".equals(raw) || "denied".equals(raw)) ? raw : "unset";
    }

    private static boolean isGateEnabled(Context context) {
        try {
            ComponentName gate = new ComponentName(context, PokerDiagnosticsGateReceiver.class);
            return context.getPackageManager().getComponentEnabledSetting(gate)
                == PackageManager.COMPONENT_ENABLED_STATE_ENABLED;
        } catch (Exception | LinkageError ignored) {
            return false;
        }
    }

    private static void setGateEnabled(Context context, boolean enabled) {
        PackageManager pm = context.getPackageManager();
        int state = enabled
            ? PackageManager.COMPONENT_ENABLED_STATE_ENABLED
            : PackageManager.COMPONENT_ENABLED_STATE_DISABLED;
        pm.setComponentEnabledSetting(
            new ComponentName(context, PokerDiagnosticsGateReceiver.class),
            state,
            PackageManager.DONT_KILL_APP
        );
    }

    private static void setTransportComponentsEnabled(Context context, boolean enabled) {
        PackageManager pm = context.getPackageManager();
        int state = enabled
            ? PackageManager.COMPONENT_ENABLED_STATE_ENABLED
            : PackageManager.COMPONENT_ENABLED_STATE_DISABLED;
        String pkg = context.getPackageName();
        for (String cls : TRANSPORT_COMPONENTS) {
            try {
                pm.setComponentEnabledSetting(
                    new ComponentName(pkg, cls),
                    state,
                    PackageManager.DONT_KILL_APP
                );
            } catch (IllegalArgumentException ignored) {
                // Ignore if component is absent in a partial test fixture.
            }
        }
    }

    private static boolean hasWithdrawnMarker(Context context) {
        try {
            File noBackup = context.getNoBackupFilesDir();
            return noBackup != null && new File(noBackup, WITHDRAWN_MARKER_NAME).exists();
        } catch (Exception | LinkageError ignored) {
            return false;
        }
    }

    private static boolean writeWithdrawnMarker(Context context) {
        try {
            File noBackup = context.getNoBackupFilesDir();
            if (noBackup == null) return false;
            if (!noBackup.exists() && !noBackup.mkdirs()) return false;
            File marker = new File(noBackup, WITHDRAWN_MARKER_NAME);
            if (marker.exists()) return true;
            try (FileOutputStream out = new FileOutputStream(marker)) {
                out.write('1');
                out.getFD().sync();
            }
            return marker.exists();
        } catch (Exception | LinkageError ignored) {
            return false;
        }
    }

    private static void deleteWithdrawnMarker(Context context) {
        try {
            File noBackup = context.getNoBackupFilesDir();
            if (noBackup != null) {
                File marker = new File(noBackup, WITHDRAWN_MARKER_NAME);
                if (marker.exists()) marker.delete();
            }
        } catch (Exception | LinkageError ignored) {
            // Best-effort marker removal on grant.
        }
    }

    private static String computeEffectiveState(Context context, SharedPreferences prefs) {
        String rawState = readRawState(prefs);
        int storedVersion = prefs.getInt(KEY_VERSION, 0);
        boolean gateEnabled = isGateEnabled(context);
        boolean markerExists = hasWithdrawnMarker(context);
        if (!gateEnabled) {
            if (markerExists || "denied".equals(rawState)) {
                return "denied";
            }
            return "unset";
        }
        if ("granted".equals(rawState)) {
            return storedVersion < CONSENT_VERSION ? "unset" : "granted";
        }
        return "denied".equals(rawState) ? "denied" : "unset";
    }

    private static boolean computeSaveFailed(Context context, SharedPreferences prefs) {
        if (reconcileSaveFailed) return true;
        String rawState = readRawState(prefs);
        return !isGateEnabled(context) && hasWithdrawnMarker(context) && !"denied".equals(rawState);
    }

    private static boolean commitConsentState(
        Context context,
        SharedPreferences prefs,
        String state,
        boolean cleanupPending,
        boolean forSetConsent,
        boolean forReconcile
    ) {
        if (forSetConsent && isQaFault(context, "fail_prefs_write", false)) {
            return false;
        }
        if (forReconcile && isQaFault(context, "fail_reconcile_write", false)) {
            return false;
        }
        SharedPreferences.Editor editor = prefs.edit()
            .putString(KEY_STATE, state)
            .putInt(KEY_VERSION, CONSENT_VERSION)
            .putLong(KEY_DECIDED_AT, System.currentTimeMillis())
            .putBoolean(KEY_CLEANUP_PENDING, cleanupPending);
        if ("denied".equals(state) && cleanupPending) {
            editor.putString(KEY_FID_DELETE, "not_executed");
        }
        return editor.commit();
    }

    private static void clearCleanupPending(Context context, SharedPreferences prefs) {
        if (isQaFault(context, "fail_reconcile_write", false)) return;
        prefs.edit().putBoolean(KEY_CLEANUP_PENDING, false).commit();
    }

    private static void recordFidDeleteOutcome(Context context, String outcome) {
        try {
            if (isQaFault(context, "fail_prefs_write", false)) return;
            consentPrefs(context).edit().putString(KEY_FID_DELETE, outcome).commit();
        } catch (Exception | LinkageError ignored) {
            // Outcome recording must never interfere with process shutdown.
        }
    }

    private static void cancelDiagnosticsJobs(Context context) {
        try {
            JobScheduler scheduler = (JobScheduler) context.getSystemService(Context.JOB_SCHEDULER_SERVICE);
            if (scheduler == null) return;
            List<JobInfo> jobs = scheduler.getAllPendingJobs();
            if (jobs == null) return;
            String pkg = context.getPackageName();
            for (JobInfo job : jobs) {
                ComponentName service = job.getService();
                if (service != null && pkg.equals(service.getPackageName())) {
                    String cls = service.getClassName();
                    if (cls.startsWith("com.google.android.datatransport.") || cls.startsWith("com.google.firebase.")) {
                        scheduler.cancel(job.getId());
                    }
                }
            }
        } catch (Exception | LinkageError ignored) {
            // Never clear unrelated app jobs; fail safely if JobScheduler is unavailable.
        }
    }

    private static void deleteDataTransportQueueDb(Context context) {
        try {
            context.deleteDatabase(DATATRANSPORT_DB_NAME);
        } catch (Exception | LinkageError ignored) {
            // Fall through to explicit file deletion.
        }
        try {
            File dbPath = context.getDatabasePath(DATATRANSPORT_DB_NAME);
            File dbDir = dbPath != null ? dbPath.getParentFile() : null;
            if (dbDir != null && dbDir.exists()) {
                for (String name : DATATRANSPORT_DB_FILES) {
                    File f = new File(dbDir, name);
                    if (f.exists()) f.delete();
                }
            }
        } catch (Exception | LinkageError ignored) {
            // Verified by hasKnownSdkPaths when running full cleanup.
        }
    }

    private static List<File> collectKnownSdkPaths(Context context) {
        List<File> paths = new ArrayList<>();
        File filesDir = context.getFilesDir();
        if (filesDir != null) {
            File crashlyticsDir = new File(filesDir, ".crashlytics.v3");
            if (crashlyticsDir.exists()) paths.add(crashlyticsDir);

            File datastoreDir = new File(filesDir, "datastore");
            if (datastoreDir.exists()) {
                File sessionsDir = new File(datastoreDir, "firebaseSessions");
                if (sessionsDir.exists()) paths.add(sessionsDir);
                File[] datastoreEntries = datastoreDir.listFiles();
                if (datastoreEntries != null) {
                    for (File entry : datastoreEntries) {
                        String name = entry.getName();
                        if (name.startsWith("FirebaseHeartBeat") && name.endsWith(".preferences_pb")) {
                            paths.add(entry);
                        }
                    }
                }
            }

            File fidLock = new File(filesDir, "generatefid.lock");
            if (fidLock.exists()) paths.add(fidLock);

            File dataDir = filesDir.getParentFile();
            if (dataDir != null) {
                File sharedPrefsDir = new File(dataDir, "shared_prefs");
                if (sharedPrefsDir.exists()) {
                    File crashPrefs = new File(sharedPrefsDir, "com.google.firebase.crashlytics.xml");
                    if (crashPrefs.exists()) paths.add(crashPrefs);
                    File crashPrefsBak = new File(sharedPrefsDir, "com.google.firebase.crashlytics.xml.bak");
                    if (crashPrefsBak.exists()) paths.add(crashPrefsBak);
                }
            }
        }

        File noBackupDir = context.getNoBackupFilesDir();
        if (noBackupDir != null && noBackupDir.exists()) {
            File[] noBackupEntries = noBackupDir.listFiles();
            if (noBackupEntries != null) {
                for (File entry : noBackupEntries) {
                    String name = entry.getName();
                    if (name.startsWith("PersistedInstallation.") && name.endsWith(".json")) {
                        paths.add(entry);
                    }
                }
            }
        }

        File dbPath = context.getDatabasePath(DATATRANSPORT_DB_NAME);
        File dbDir = dbPath != null ? dbPath.getParentFile() : null;
        if (dbDir != null && dbDir.exists()) {
            for (String name : DATATRANSPORT_DB_FILES) {
                File dbFile = new File(dbDir, name);
                if (dbFile.exists()) paths.add(dbFile);
            }
        }
        return paths;
    }

    private static boolean hasKnownSdkPaths(Context context) {
        return !collectKnownSdkPaths(context).isEmpty();
    }

    private static boolean deleteRecursively(File target) {
        if (target == null || !target.exists()) return true;
        if (target.isDirectory()) {
            File[] children = target.listFiles();
            if (children != null) {
                for (File child : children) {
                    if (!deleteRecursively(child)) return false;
                }
            }
        }
        return target.delete();
    }

    private static boolean runNoInitCleanup(Context context) {
        setTransportComponentsEnabled(context, false);
        cancelDiagnosticsJobs(context);
        if (isQaFault(context, "fail_cleanup", false)) {
            return false;
        }
        boolean allDeleted = true;
        for (File path : collectKnownSdkPaths(context)) {
            if (!deleteRecursively(path)) {
                allDeleted = false;
            }
        }
        try {
            context.deleteDatabase(DATATRANSPORT_DB_NAME);
        } catch (Exception | LinkageError ignored) {
            // Checked below via hasKnownSdkPaths.
        }
        return allDeleted && !hasKnownSdkPaths(context);
    }

    private static void activateReporter(FirebaseCrashlytics sdk, Context context) {
        channel = context.getString(R.string.poker_build_channel);
        sdk.setCustomKey("channel", channel);
        sdk.setCustomKey("source_sha", context.getString(R.string.poker_source_sha));
        /* STAGE_QA_START */
        applyStageQaRunMarker(sdk, context);
        /* STAGE_QA_END */
        reporter = sdk;
        Log.i(LOG_TAG, "consent=true firebase=initialized");
    }

    private static JSObject buildConsentObject(Context context, boolean eligible) {
        JSObject result = new JSObject();
        result.put("eligible", eligible);
        if (!eligible) {
            result.put("state", "unset");
            result.put("version", CONSENT_VERSION);
            result.put("firebaseInitialized", false);
            result.put("saveFailed", false);
            return result;
        }
        SharedPreferences prefs = consentPrefs(context);
        result.put("state", computeEffectiveState(context, prefs));
        result.put("version", CONSENT_VERSION);
        result.put("firebaseInitialized", !FirebaseApp.getApps(context).isEmpty());
        result.put("saveFailed", computeSaveFailed(context, prefs));
        return result;
    }

    private static boolean isAppInForeground(Context context) {
        if (resumedActivityCount > 0) return true;
        try {
            ActivityManager am = (ActivityManager) context.getSystemService(Context.ACTIVITY_SERVICE);
            if (am == null) return false;
            List<ActivityManager.RunningAppProcessInfo> procs = am.getRunningAppProcesses();
            if (procs == null) return false;
            int pid = Process.myPid();
            for (ActivityManager.RunningAppProcessInfo proc : procs) {
                if (proc.pid == pid) {
                    return proc.importance == ActivityManager.RunningAppProcessInfo.IMPORTANCE_FOREGROUND;
                }
            }
        } catch (Exception | LinkageError ignored) {
            // Fail safe: do not attempt background Activity launch.
        }
        return false;
    }

    private static boolean isQaFault(Context context, String fault, boolean consume) {
        boolean active = false;
        /* STAGE_QA_START */
        try {
            if (isEligible(context) && "stage".equals(context.getString(R.string.poker_build_channel))) {
                Set<String> faults = readQaFaults(context);
                active = faults.contains(fault);
                if (active && consume) {
                    faults.remove(fault);
                    writeQaFaults(context, faults);
                }
            }
        } catch (Exception | LinkageError ignored) {
            active = false;
        }
        /* STAGE_QA_END */
        return active;
    }

    /* STAGE_QA_START */
    private static final String QA_FAULTS_FILE = "poker_qa_faults";
    private static final String QA_RUN_MARKER_FILE = "poker_qa_run_marker";
    private static final Pattern QA_RUN_MARKER_PATTERN = Pattern.compile("[a-z0-9-]{1,40}");

    private static Set<String> readQaFaults(Context context) {
        Set<String> faults = new HashSet<>();
        try {
            File noBackup = context.getNoBackupFilesDir();
            if (noBackup == null) return faults;
            File file = new File(noBackup, QA_FAULTS_FILE);
            if (!file.exists()) return faults;
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            byte[] buf = new byte[256];
            try (FileInputStream in = new FileInputStream(file)) {
                int read;
                while ((read = in.read(buf)) != -1) {
                    out.write(buf, 0, read);
                }
            }
            String content = new String(out.toByteArray(), StandardCharsets.UTF_8);
            for (String line : content.split("\n")) {
                String trimmed = line.trim();
                if (!trimmed.isEmpty()) faults.add(trimmed);
            }
        } catch (Exception | LinkageError ignored) {
            // Ignore unreadable test hook state.
        }
        return faults;
    }

    private static void writeQaFaults(Context context, Set<String> faults) {
        try {
            File noBackup = context.getNoBackupFilesDir();
            if (noBackup == null) return;
            File file = new File(noBackup, QA_FAULTS_FILE);
            if (faults.isEmpty()) {
                if (file.exists()) file.delete();
                return;
            }
            if (!noBackup.exists()) noBackup.mkdirs();
            StringBuilder sb = new StringBuilder();
            for (String f : faults) {
                sb.append(f).append('\n');
            }
            try (FileOutputStream out = new FileOutputStream(file)) {
                out.write(sb.toString().getBytes(StandardCharsets.UTF_8));
                out.getFD().sync();
            }
        } catch (Exception | LinkageError ignored) {
            // Best-effort QA hook write.
        }
    }

    @PluginMethod
    public void setQaFault(PluginCall call) {
        synchronized (LOCK) {
            try {
                Context context = getContext();
                if (!isEligible(context) || !"stage".equals(context.getString(R.string.poker_build_channel))) {
                    call.reject("Stage QA hooks unavailable", "unavailable");
                    return;
                }
                String fault = call.getString("fault");
                boolean enabled = call.getBoolean("enabled", true);
                if (fault == null || fault.trim().isEmpty()) {
                    call.reject("Missing fault name", "invalid_request");
                    return;
                }
                if ("clear".equals(fault)) {
                    writeQaFaults(context, new HashSet<>());
                    reconcileSaveFailed = false;
                    call.resolve();
                    return;
                }
                Set<String> faults = readQaFaults(context);
                if (enabled) faults.add(fault);
                else faults.remove(fault);
                writeQaFaults(context, faults);
                call.resolve();
            } catch (Exception | LinkageError err) {
                call.reject("Failed to configure QA fault", "failed");
            }
        }
    }

    private static String readQaRunMarker(Context context) {
        try {
            if (!isEligible(context) || !"stage".equals(context.getString(R.string.poker_build_channel))) {
                return null;
            }
            File noBackup = context.getNoBackupFilesDir();
            if (noBackup == null) return null;
            File file = new File(noBackup, QA_RUN_MARKER_FILE);
            if (!file.exists()) return null;
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            byte[] buf = new byte[128];
            try (FileInputStream in = new FileInputStream(file)) {
                int read;
                while ((read = in.read(buf)) != -1) {
                    out.write(buf, 0, read);
                }
            }
            String marker = new String(out.toByteArray(), StandardCharsets.UTF_8).trim();
            return QA_RUN_MARKER_PATTERN.matcher(marker).matches() ? marker : null;
        } catch (Exception | LinkageError ignored) {
            return null;
        }
    }

    private static void writeQaRunMarker(Context context, String marker) {
        try {
            File noBackup = context.getNoBackupFilesDir();
            if (noBackup == null) return;
            File file = new File(noBackup, QA_RUN_MARKER_FILE);
            if (marker == null || marker.isEmpty()) {
                if (file.exists()) file.delete();
                return;
            }
            if (!noBackup.exists()) noBackup.mkdirs();
            try (FileOutputStream out = new FileOutputStream(file)) {
                out.write(marker.getBytes(StandardCharsets.UTF_8));
                out.getFD().sync();
            }
        } catch (Exception | LinkageError ignored) {
            // Best-effort QA hook write.
        }
    }

    private static void applyStageQaRunMarker(FirebaseCrashlytics sdk, Context context) {
        String marker = readQaRunMarker(context);
        if (marker != null) {
            sdk.setCustomKey("qa_run", marker);
        }
    }

    @PluginMethod
    public void setRunMarker(PluginCall call) {
        synchronized (LOCK) {
            try {
                Context context = getContext();
                if (!isEligible(context) || !"stage".equals(context.getString(R.string.poker_build_channel))) {
                    call.reject("Stage QA hooks unavailable", "unavailable");
                    return;
                }
                String marker = call.getString("marker");
                if (marker == null || !QA_RUN_MARKER_PATTERN.matcher(marker).matches()) {
                    call.reject("Invalid QA run marker", "invalid_request");
                    return;
                }
                writeQaRunMarker(context, marker);
                if (reporter != null) {
                    reporter.setCustomKey("qa_run", marker);
                }
                call.resolve();
            } catch (Exception | LinkageError err) {
                call.reject("Failed to configure QA run marker", "failed");
            }
        }
    }
    /* STAGE_QA_END */

    @Override
    public void load() {
        // Initialization is owned by PokerApplication.onCreate() and setConsent().
    }

    @PluginMethod
    public void setConsent(PluginCall call) {
        synchronized (LOCK) {
            try {
                Context context = getContext();
                if (!isEligible(context)) {
                    call.reject("Diagnostics are not enabled for this build", "unavailable");
                    return;
                }
                if (withdrawalInProgress) {
                    call.reject("Diagnostics withdrawal in progress", "withdrawal_in_progress");
                    return;
                }
                Boolean granted = call.getBoolean("granted");
                if (granted == null) {
                    call.reject("Missing granted boolean", "invalid_request");
                    return;
                }

                SharedPreferences prefs = consentPrefs(context);
                boolean firebaseRunning = !FirebaseApp.getApps(context).isEmpty();

                if (Boolean.TRUE.equals(granted)) {
                    String effectiveState = computeEffectiveState(context, prefs);
                    if ("granted".equals(effectiveState) && firebaseRunning) {
                        JSObject result = buildConsentObject(context, true);
                        result.put("restarting", false);
                        call.resolve(result);
                        return;
                    }

                    boolean cleanupPending = prefs.getBoolean(KEY_CLEANUP_PENDING, false);
                    if (cleanupPending || hasKnownSdkPaths(context)) {
                        if (firebaseRunning || !runNoInitCleanup(context)) {
                            call.reject("Cleanup failed before enabling diagnostics", "cleanup_failed");
                            return;
                        }
                    }

                    if (!commitConsentState(context, prefs, "granted", false, true, false)) {
                        call.reject("Failed to persist consent", "persist_failed");
                        return;
                    }
                    reconcileSaveFailed = false;
                    setGateEnabled(context, true);
                    deleteWithdrawnMarker(context);
                    setTransportComponentsEnabled(context, true);

                    if (FirebaseApp.getApps(context).isEmpty()) {
                        FirebaseApp.initializeApp(context);
                    }
                    boolean initialized = !FirebaseApp.getApps(context).isEmpty();
                    if (initialized) {
                        FirebaseCrashlytics sdk = FirebaseCrashlytics.getInstance();
                        sdk.deleteUnsentReports();
                        sdk.setCrashlyticsCollectionEnabled(true);
                        activateReporter(sdk, context);
                    }
                    JSObject result = buildConsentObject(context, true);
                    result.put("restarting", false);
                    call.resolve(result);
                    return;
                }

                // granted == false: plain refusal vs withdrawal.
                if (!firebaseRunning) {
                    writeWithdrawnMarker(context);
                    setGateEnabled(context, false);
                    setTransportComponentsEnabled(context, false);
                    cancelDiagnosticsJobs(context);
                    deleteDataTransportQueueDb(context);
                    boolean hadSdkPaths = hasKnownSdkPaths(context);
                    boolean committed = commitConsentState(context, prefs, "denied", hadSdkPaths, true, false);
                    if (hadSdkPaths) {
                        boolean cleaned = runNoInitCleanup(context);
                        if (cleaned && committed) {
                            clearCleanupPending(context, prefs);
                        }
                    }
                    JSObject result = buildConsentObject(context, true);
                    result.put("restarting", false);
                    call.resolve(result);
                    return;
                }

                // Withdrawal (§4.3 steps 1-6): SDK is running in this process.
                // Step 1: kill-only uncaught exception handler before cutoff.
                withdrawalInProgress = true;
                Thread.setDefaultUncaughtExceptionHandler((thread, throwable) -> {
                    Process.killProcess(Process.myPid());
                    Runtime.getRuntime().halt(10);
                });

                // Stage QA (D4b): process death between step 1 and the cutoff.
                if (isQaFault(context, "crash_before_cutoff", true)) {
                    Process.killProcess(Process.myPid());
                    Runtime.getRuntime().halt(11);
                }

                // Step 2: write marker, then disable gate component (cutoff).
                writeWithdrawnMarker(context);
                setGateEnabled(context, false);
                Log.i(LOG_TAG, "withdrawal cutoff_ms=" + System.currentTimeMillis());
                reporter = null;

                JSObject result = buildConsentObject(context, true);
                result.put("restarting", true);
                call.resolve(result);

                final Context appContext = context.getApplicationContext() != null
                    ? context.getApplicationContext()
                    : context;
                Thread withdrawalThread = new Thread(() -> runAsyncWithdrawal(appContext), "poker-diag-withdraw");
                withdrawalThread.setDaemon(false);
                withdrawalThread.start();
            } catch (Exception | LinkageError err) {
                reporter = null;
                call.reject("Diagnostics consent update failed", "failed");
            }
        }
    }

    private static void runAsyncWithdrawal(Context context) {
        if (isQaFault(context, "crash_after_cutoff", true)) {
            throw new RuntimeException("Stage QA crash after cutoff");
        }
        // Step 3: cut reporter, disable transport components, cancel DataTransport/Firebase jobs.
        reporter = null;
        setTransportComponentsEnabled(context, false);
        cancelDiagnosticsJobs(context);

        // Step 4: persist denied + cleanup_pending=true; failure does not alter the flow.
        if (isQaFault(context, "crash_during_prefs_write", true)) {
            throw new RuntimeException("Stage QA crash during prefs write");
        }
        try {
            SharedPreferences prefs = consentPrefs(context);
            if (!commitConsentState(context, prefs, "denied", true, true, false)) {
                Log.w(LOG_TAG, "withdrawal prefs commit failed");
            }
        } catch (Exception | LinkageError ignored) {
            Log.w(LOG_TAG, "withdrawal prefs commit error");
        }

        // Step 5: delete FID off the main thread with a 5 s cap.
        String fidOutcome = "failed";
        try {
            Tasks.await(FirebaseInstallations.getInstance().delete(), FID_DELETE_TIMEOUT_MS, TimeUnit.MILLISECONDS);
            fidOutcome = "ok";
        } catch (TimeoutException timeout) {
            fidOutcome = "timeout";
        } catch (InterruptedException interrupted) {
            fidOutcome = "interrupted";
            Thread.currentThread().interrupt();
        } catch (Exception | LinkageError ignored) {
            fidOutcome = "failed";
        }
        recordFidDeleteOutcome(context, fidOutcome);
        Log.i(LOG_TAG, "withdrawal fid_delete=" + fidOutcome);

        // Step 6: relaunch via :restart process only if still in foreground, then kill main process.
        if (isAppInForeground(context)) {
            try {
                Intent restart = new Intent(context, PokerRestartActivity.class);
                restart.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                restart.putExtra(PokerRestartActivity.EXTRA_MAIN_PID, Process.myPid());
                context.startActivity(restart);
            } catch (Exception | LinkageError ignored) {
                // Fall through to process termination.
            }
        }
        Process.killProcess(Process.myPid());
        Runtime.getRuntime().halt(0);
    }

    @PluginMethod
    public void getConsent(PluginCall call) {
        synchronized (LOCK) {
            boolean eligible = false;
            try {
                Context context = getContext();
                eligible = isEligible(context);
                call.resolve(buildConsentObject(context, eligible));
            } catch (Exception | LinkageError ignored) {
                JSObject fallback = new JSObject();
                fallback.put("eligible", false);
                fallback.put("state", "unset");
                fallback.put("version", CONSENT_VERSION);
                fallback.put("firebaseInitialized", false);
                fallback.put("saveFailed", false);
                call.resolve(fallback);
            }
        }
    }

    @PluginMethod
    public void report(PluginCall call) {
        try {
            synchronized (LOCK) {
                if (reporter == null || withdrawalInProgress || !isEligible(getContext())) return;
            }
            String code = call.getString("code");
            if ("google_credential".equals(code)) return;
            var keys = new CustomKeysAndValues.Builder();
            if ("js_uncaught".equals(code)) {
                String file = call.getString("js_file");
                Integer line = call.getInt("js_line");
                if (file != null && JS_FILE.matcher(file).matches()) keys.putString("js_file", file);
                if (line != null && line >= 1 && line <= 999999) keys.putInt("js_line", line);
            }
            record(code, call.getString("stage"), keys);
        } finally {
            call.resolve();
        }
    }

    static synchronized void recordCredential(String stage, String exception, String type) {
        if (reporter == null || withdrawalInProgress) return;
        var keys = new CustomKeysAndValues.Builder();
        if ("credential_manager".equals(stage)) {
            keys.putString("exception", classifier(exception));
            keys.putString("type", classifier(type));
        }
        record("google_credential", stage, keys);
    }

    private static String classifier(String value) {
        return value != null && CLASSIFIER.matcher(value).matches() ? value : "other";
    }

    private static synchronized void record(String code, String stage, CustomKeysAndValues.Builder keys) {
        if (reporter == null || withdrawalInProgress || code == null || stage == null || RECORDED.size() >= 7) return;
        List<String> stages = ALLOWED.get(code);
        if (stages == null || !stages.contains(stage)) return;
        if ("selftest".equals(code) && !"stage".equals(channel)) return;
        if ("config_missing".equals(stage) && !"production".equals(channel)) return;
        String grouping = code + ":" + stage;
        if (!RECORDED.add(grouping)) return;
        try {
            keys.putString("code", code);
            keys.putString("stage", stage);
            Exception diagnostic = new PokerDiagnostic(grouping);
            diagnostic.setStackTrace(new StackTraceElement[]{ new StackTraceElement("PokerDiagnostic", code, stage, 1) });
            reporter.recordException(diagnostic, keys.build());
        } catch (Throwable ignored) {
            // Diagnostics must not affect app behavior.
        }
    }

    private static final class PokerDiagnostic extends Exception {
        PokerDiagnostic(String grouping) {
            super(grouping);
        }
    }
}
