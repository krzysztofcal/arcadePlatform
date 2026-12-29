package pl.kcswh.arcadepoker.stage;

import android.content.ComponentName;
import android.content.Context;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.firebase.analytics.FirebaseAnalytics;
import com.google.firebase.analytics.FirebaseAnalytics.ConsentStatus;
import com.google.firebase.analytics.FirebaseAnalytics.ConsentType;
import java.util.Arrays;
import java.util.EnumMap;
import java.util.HashSet;
import java.util.Set;

@CapacitorPlugin(name = "PokerAnalytics")
public class PokerAnalyticsPlugin extends Plugin {
    private static final Set<String> EVENTS = new HashSet<>(Arrays.asList(
        "poker_guest_start", "poker_sign_in_ok", "poker_sign_in_failed", "poker_terms_accepted",
        "poker_join", "poker_fold", "poker_check", "poker_call", "poker_bet", "poker_raise",
        "poker_all_in", "poker_rejected", "poker_bust", "poker_replay_tap", "poker_replay_ready",
        "poker_bonus_claim", "poker_mission_complete", "poker_mission_claim", "poker_leave", "poker_guest_error", "poker_replay_error", "poker_ws_auth_error",
        "poker_socket_error", "poker_protocol_error", "poker_reconnect_attempt",
        "poker_reconnect_error", "poker_reconnect_auth_ok",
        "poker_connect_delayed", "poker_connect_ready", "poker_connection_lost",
        "poker_connect_ready_fast", "poker_connect_ready_medium", "poker_connect_ready_slow",
        "poker_ws_open_interrupted", "poker_ws_hello_interrupted", "poker_ws_token_interrupted", "poker_ws_auth_interrupted",
        "poker_ws_snapshot_interrupted", "poker_ws_live_interrupted", "poker_connect_paused", "poker_retry_now",
        "poker_recovered_fast", "poker_recovered_medium", "poker_recovered_slow"
    ));
    private static final String[] COMPONENTS = {
        "com.google.android.gms.measurement.AppMeasurementReceiver",
        "com.google.android.gms.measurement.AppMeasurementService",
        "com.google.android.gms.measurement.AppMeasurementJobService"
    };
    private static FirebaseAnalytics active;

    private static SharedPreferences prefs(Context context) {
        return context.getSharedPreferences("poker_analytics_consent", Context.MODE_PRIVATE);
    }

    private static boolean canResume(Context context) {
        if (!prefs(context).getBoolean("granted", false)) return false;
        // A failed preference write on withdrawal must not reactivate collection on restart.
        for (String name : COMPONENTS) {
            ComponentName component = new ComponentName(context.getPackageName(), name);
            if (context.getPackageManager().getComponentEnabledSetting(component)
                    != PackageManager.COMPONENT_ENABLED_STATE_ENABLED) return false;
        }
        return true;
    }

    private static void setComponents(Context context, boolean enabled) {
        PackageManager pm = context.getPackageManager();
        int state = enabled ? PackageManager.COMPONENT_ENABLED_STATE_ENABLED : PackageManager.COMPONENT_ENABLED_STATE_DISABLED;
        for (String name : COMPONENTS) {
            ComponentName component = new ComponentName(context.getPackageName(), name);
            if (pm.getComponentEnabledSetting(component) != state) {
                pm.setComponentEnabledSetting(component, state, PackageManager.DONT_KILL_APP);
            }
        }
    }

    private static void applyConsent(FirebaseAnalytics sdk, boolean granted) {
        EnumMap<ConsentType, ConsentStatus> consent = new EnumMap<>(ConsentType.class);
        consent.put(ConsentType.ANALYTICS_STORAGE, granted ? ConsentStatus.GRANTED : ConsentStatus.DENIED);
        consent.put(ConsentType.AD_STORAGE, ConsentStatus.DENIED);
        consent.put(ConsentType.AD_USER_DATA, ConsentStatus.DENIED);
        consent.put(ConsentType.AD_PERSONALIZATION, ConsentStatus.DENIED);
        sdk.setConsent(consent);
    }

    private static void start(Context context) {
        if (active != null) return;
        setComponents(context, true);
        // Measurement uses the Google Services resources directly. Initializing FirebaseApp
        // here would also start Crashlytics for an analytics-only opt-in.
        active = FirebaseAnalytics.getInstance(context);
        applyConsent(active, true);
        active.setAnalyticsCollectionEnabled(true);
    }

    private static void stop(Context context) {
        FirebaseAnalytics sdk = active;
        active = null;
        try {
            if (sdk != null) {
                sdk.setAnalyticsCollectionEnabled(false);
                applyConsent(sdk, false);
                sdk.resetAnalyticsData();
            }
        } finally {
            setComponents(context, false);
        }
    }

    static synchronized void onApplicationCreate(Context context) {
        try {
            // The SDK reads the static enabled flags, even after a PackageManager
            // override. Keep the private components off until a durable opt-in.
            if (canResume(context)) start(context);
            else setComponents(context, false);
        } catch (RuntimeException | LinkageError ignored) {
            // Optional diagnostics must never prevent startup.
            try { stop(context); } catch (RuntimeException | LinkageError unavailable) { }
        }
    }

    private JSObject status() {
        JSObject result = new JSObject();
        result.put("granted", active != null);
        result.put("state", active != null ? "granted" : prefs(getContext()).contains("granted") ? "denied" : "unset");
        return result;
    }

    @PluginMethod
    public void getConsent(PluginCall call) {
        synchronized (PokerAnalyticsPlugin.class) {
            call.resolve(status());
        }
    }

    @PluginMethod
    public void setConsent(PluginCall call) {
        Boolean granted = call.getBoolean("granted");
        if (granted == null) {
            call.reject("Missing consent choice", "invalid_request");
            return;
        }
        synchronized (PokerAnalyticsPlugin.class) {
            Context context = getContext().getApplicationContext();
            try {
                boolean saved = prefs(context).edit().putBoolean("granted", granted).commit();
                if (!saved) throw new IllegalStateException();
                if (granted) start(context);
                else stop(context);
                call.resolve(status());
            } catch (RuntimeException | LinkageError error) {
                try { stop(context); } catch (RuntimeException | LinkageError unavailable) { }
                try { prefs(context).edit().putBoolean("granted", false).commit(); } catch (RuntimeException unavailable) { }
                call.reject("Could not save analytics consent", "analytics_save_failed");
            }
        }
    }

    @PluginMethod
    public void logEvent(PluginCall call) {
        synchronized (PokerAnalyticsPlugin.class) {
            String name = call.getString("name");
            if (active != null && EVENTS.contains(name)) {
                try { active.logEvent(name, null); } catch (RuntimeException | LinkageError ignored) { }
            }
        }
        call.resolve();
    }
}
