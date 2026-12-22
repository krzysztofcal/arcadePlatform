package pl.kcswh.arcadepoker.stage;

import android.content.Intent;
import android.net.Uri;
import androidx.activity.result.ActivityResultLauncher;
import androidx.browser.auth.AuthTabIntent;
import androidx.browser.customtabs.CustomTabsClient;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

// Packaged only for the Play application. Keep the Activity result out of the web fallback.
@CapacitorPlugin(name = "PokerAuthTab")
public class PokerAuthTabPlugin extends Plugin {
    private static final String CHROME = "com.android.chrome";
    private static final String AUTHORIZE = "https://otbqfijerkieoxwpxjnm.supabase.co/auth/v1/authorize";
    private static final String HOST = "play.kcswh.pl";
    private static final String PATH = "/app/auth/callback";
    private static final String REDIRECT = "https://" + HOST + PATH;
    private ActivityResultLauncher<Intent> launcher;
    private PluginCall pending;

    @Override
    public void load() {
        // Capacitor loads registered plugins during onCreate, before the Activity starts.
        launcher = AuthTabIntent.registerActivityResultLauncher(getActivity(), this::finish);
    }

    private boolean supports(String pkg) {
        return pkg != null && CustomTabsClient.isAuthTabSupported(getContext(), pkg);
    }

    @PluginMethod
    public void browser(PluginCall call) {
        try {
            String preferred = CustomTabsClient.getPackageName(getContext(), null);
            if (supports(preferred)) {
                call.resolve(new JSObject().put("mode", "default"));
            } else if (supports(CHROME)) {
                call.resolve(new JSObject().put("mode", "chrome"));
            } else {
                fail(call, "auth_browser_unavailable");
            }
        } catch (RuntimeException unavailable) {
            fail(call, "auth_browser_unavailable");
        }
    }

    private static boolean validRequest(Uri url) {
        return url.toString().startsWith(AUTHORIZE + "?") && url.getFragment() == null
            && url.getQueryParameters("provider").size() == 1
            && "github".equals(url.getQueryParameter("provider"))
            && url.getQueryParameters("redirect_to").size() == 1
            && REDIRECT.equals(url.getQueryParameter("redirect_to"))
            && url.getQueryParameters("code_challenge_method").size() == 1
            && "s256".equalsIgnoreCase(url.getQueryParameter("code_challenge_method"))
            && url.getQueryParameters("code_challenge").size() == 1
            && url.getQueryParameter("code_challenge").matches("[a-zA-Z0-9_-]{43}");
    }

    @PluginMethod
    public void open(PluginCall call) {
        bridge.executeOnMainThread(() -> {
            if (pending != null || getActivity().isDestroyed() || getActivity().isFinishing()) {
                fail(call, "auth_failed");
                return;
            }
            try {
                Uri url = Uri.parse(call.getString("url", ""));
                String mode = call.getString("mode");
                if (!validRequest(url) || !("default".equals(mode) || "chrome".equals(mode))) {
                    fail(call, "auth_failed");
                    return;
                }
                String pkg = "chrome".equals(mode) ? CHROME : CustomTabsClient.getPackageName(getContext(), null);
                if (!supports(pkg)) {
                    fail(call, "auth_browser_unavailable");
                    return;
                }
                AuthTabIntent tab = new AuthTabIntent.Builder().build();
                tab.intent.setPackage(pkg);
                pending = call;
                bridge.saveCall(call);
                tab.launch(launcher, url, HOST, PATH);
            } catch (RuntimeException unavailable) {
                pending = null;
                fail(call, "auth_failed");
            }
        });
    }

    private void finish(AuthTabIntent.AuthResult result) {
        PluginCall call = pending;
        pending = null;
        // An Activity recreation or WebView navigation invalidates the original caller.
        if (call == null || bridge.getSavedCall(call.getCallbackId()) != call) return;
        Uri uri = result.resultUri;
        if (result.resultCode == AuthTabIntent.RESULT_CANCELED) {
            fail(call, "auth_cancelled");
        } else if (result.resultCode != AuthTabIntent.RESULT_OK || uri == null
                || !uri.toString().startsWith(REDIRECT + "?") || uri.getFragment() != null
                || uri.getQueryParameterNames().size() != 1 || uri.getQueryParameters("code").size() != 1
                || uri.getQueryParameter("code").isEmpty()) {
            fail(call, "auth_failed");
        } else {
            call.resolve(new JSObject().put("url", uri.toString()));
        }
    }

    private static void fail(PluginCall call, String code) {
        call.reject(code, code);
    }

    @Override
    protected void handleOnDestroy() {
        pending = null;
        launcher.unregister();
    }
}
