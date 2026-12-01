package pl.kcswh.arcadepoker.stage;

import android.content.Context;
import android.content.SharedPreferences;
import android.util.Log;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.firebase.FirebaseApp;
import com.google.firebase.crashlytics.CustomKeysAndValues;
import com.google.firebase.crashlytics.FirebaseCrashlytics;
import java.util.Arrays;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.regex.Pattern;

@CapacitorPlugin(name = "PokerDiagnostics")
public class PokerDiagnosticsPlugin extends Plugin {
    private static final String LOG_TAG = "PokerDiagnostics";
    private static final String CONSENT_PREFS = "poker_diagnostics_consent";
    private static final String CONSENT_KEY = "granted";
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

    private static boolean isConsentGranted(Context context) {
        return context.getSharedPreferences(CONSENT_PREFS, Context.MODE_PRIVATE).getBoolean(CONSENT_KEY, false);
    }

    private static void activateReporter(FirebaseCrashlytics sdk, Context context, String buildChannel) {
        channel = buildChannel;
        sdk.setCustomKey("channel", channel);
        sdk.setCustomKey("source_sha", context.getString(R.string.poker_source_sha));
        reporter = sdk;
        Log.i(LOG_TAG, "consent=true firebase=initialized");
    }

    @Override
    public void load() {
        synchronized (PokerDiagnosticsPlugin.class) {
            try {
                Context context = getContext();
                if (!isConsentGranted(context)) {
                    Log.i(LOG_TAG, "consent=false firebase=skipped");
                    return;
                }
                String buildChannel = context.getString(R.string.poker_build_channel);
                if (!"stage".equals(buildChannel)) {
                    Log.i(LOG_TAG, "consent=false firebase=skipped");
                    return;
                }
                if (FirebaseApp.getApps(context).isEmpty()) {
                    FirebaseApp.initializeApp(context);
                }
                if (FirebaseApp.getApps(context).isEmpty()) {
                    reporter = null;
                    return;
                }
                FirebaseCrashlytics sdk = FirebaseCrashlytics.getInstance();
                sdk.setCrashlyticsCollectionEnabled(true);
                activateReporter(sdk, context, buildChannel);
            } catch (Exception | LinkageError ignored) {
                reporter = null;
            }
        }
    }

    @PluginMethod
    public void setConsent(PluginCall call) {
        synchronized (PokerDiagnosticsPlugin.class) {
            try {
                Context context = getContext();
                String buildChannel = context.getString(R.string.poker_build_channel);
                if (!"stage".equals(buildChannel)) {
                    call.reject("Diagnostics consent spike is stage-only", "unavailable");
                    return;
                }
                Boolean granted = call.getBoolean("granted");
                if (granted == null) {
                    call.reject("Missing granted boolean", "invalid_request");
                    return;
                }
                if (!granted) {
                    JSObject result = new JSObject();
                    result.put("error", "not_supported_in_spike");
                    result.put("granted", isConsentGranted(context));
                    result.put("firebaseInitialized", !FirebaseApp.getApps(context).isEmpty());
                    call.resolve(result);
                    return;
                }
                SharedPreferences prefs = context.getSharedPreferences(CONSENT_PREFS, Context.MODE_PRIVATE);
                if (!prefs.edit().putBoolean(CONSENT_KEY, true).commit()) {
                    call.reject("Failed to persist consent", "persist_failed");
                    return;
                }
                if (FirebaseApp.getApps(context).isEmpty()) {
                    FirebaseApp.initializeApp(context);
                }
                boolean firebaseInitialized = !FirebaseApp.getApps(context).isEmpty();
                if (firebaseInitialized) {
                    FirebaseCrashlytics sdk = FirebaseCrashlytics.getInstance();
                    sdk.deleteUnsentReports();
                    sdk.setCrashlyticsCollectionEnabled(true);
                    activateReporter(sdk, context, buildChannel);
                }
                JSObject result = new JSObject();
                result.put("granted", true);
                result.put("firebaseInitialized", firebaseInitialized);
                call.resolve(result);
            } catch (Exception | LinkageError err) {
                reporter = null;
                call.reject("Diagnostics initialization failed", "failed");
            }
        }
    }

    @PluginMethod
    public void getConsent(PluginCall call) {
        synchronized (PokerDiagnosticsPlugin.class) {
            boolean granted = false;
            boolean firebaseInitialized = false;
            try {
                Context context = getContext();
                granted = isConsentGranted(context);
                firebaseInitialized = !FirebaseApp.getApps(context).isEmpty();
            } catch (Exception | LinkageError ignored) {
                // Keep fail-closed defaults without affecting app behavior.
            }
            JSObject result = new JSObject();
            result.put("granted", granted);
            result.put("firebaseInitialized", firebaseInitialized);
            call.resolve(result);
        }
    }

    @PluginMethod
    public void report(PluginCall call) {
        try {
            synchronized (PokerDiagnosticsPlugin.class) {
                if (reporter == null) return;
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
        if (reporter == null) return;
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
        if (reporter == null || code == null || stage == null || RECORDED.size() >= 7) return;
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
