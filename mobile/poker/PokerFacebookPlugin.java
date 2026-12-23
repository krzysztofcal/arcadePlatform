package pl.kcswh.arcadepoker.stage;

import android.app.Dialog;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.EditText;
import android.widget.TextView;
import com.facebook.AccessToken;
import com.facebook.AuthenticationToken;
import com.facebook.CallbackManager;
import com.facebook.FacebookCallback;
import com.facebook.FacebookException;
import com.facebook.FacebookSdk;
import com.facebook.login.LoginBehavior;
import com.facebook.login.LoginConfiguration;
import com.facebook.login.LoginManager;
import com.facebook.login.LoginResult;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.Collections;
import java.util.UUID;

// Only the prototype Stage APK registers this plugin. The explicit LoginConfiguration
// overload uses the Facebook SDK's activity request code (offset + zero for login).
@CapacitorPlugin(name = "PokerFacebook", requestCodes = { PokerFacebookPlugin.LOGIN })
public final class PokerFacebookPlugin extends Plugin implements FacebookCallback<LoginResult> {
    static final int LOGIN = 0xface;
    private static final String SETTINGS = "facebook_auth0_" + FacebookAuth0.APP_ID;
    private CallbackManager callbacks;
    private LoginManager manager;
    private PluginCall pending;
    private String nonce;
    private boolean exchanging;
    private Dialog setup;

    // The test operator configures only the public SDK client identifier on the phone.
    // Restore it before Android can recreate FacebookActivity after process death.
    static void restoreClient(Context context) {
        String client = context.getSharedPreferences(SETTINGS, Context.MODE_PRIVATE).getString("client", "");
        if (!client.isEmpty()) {
            FacebookSdk.setApplicationId(FacebookAuth0.APP_ID);
            FacebookSdk.setClientToken(client);
        }
    }

    private void configureClient() {
        boolean pl = "pl".equals(java.util.Locale.getDefault().getLanguage());
        setup = new Dialog(getActivity());
        setup.getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
        setup.setContentView(R.layout.poker_facebook_setup);
        TextView help = setup.findViewById(R.id.meta_help);
        help.setText(pl ? "Test Auth0 może utworzyć osobny profil Stage. Wklej Client token testowej aplikacji Meta (ID " + FacebookAuth0.APP_ID + "). Zapiszemy go na tym telefonie. Nigdy nie wpisuj App Secret."
            : "The Auth0 test may create a separate Stage profile. Paste the test Meta app Client token (ID " + FacebookAuth0.APP_ID + "). It will be saved on this phone. Never enter the App Secret.");
        EditText input = setup.findViewById(R.id.meta_client);
        Button submit = setup.findViewById(R.id.meta_submit);
        Button cancel = setup.findViewById(R.id.meta_cancel);
        submit.setText(pl ? "Kontynuuj" : "Continue");
        cancel.setText(pl ? "Anuluj" : "Cancel");
        cancel.setOnClickListener(v -> setup.cancel());
        setup.setOnCancelListener(dialog -> finish(null, "auth_cancelled"));
        submit.setOnClickListener(v -> {
            String client = input.getText().toString().trim();
            if (!client.matches("[a-zA-Z0-9]{32}")) {
                input.setError(pl ? "Sprawdź Client token" : "Check the Client token");
                return;
            }
            input.setText("");
            setup.dismiss();
            setup = null;
            getContext().getSharedPreferences(SETTINGS, Context.MODE_PRIVATE).edit().putString("client", client).apply();
            restoreClient(getContext());
            launch();
        });
        setup.show();
    }

    private boolean onAccountPage() {
        if (getActivity().isFinishing() || getActivity().isDestroyed()) return false;
        String page = bridge.getWebView().getUrl();
        return page != null && "https://localhost/account.html".equals(
            Uri.parse(page).buildUpon().clearQuery().fragment(null).build().toString());
    }

    @PluginMethod
    public void signIn(PluginCall call) {
        bridge.executeOnMainThread(() -> {
            if (pending != null || !onAccountPage()) {
                call.reject("facebook_unavailable", "auth_cancelled");
                return;
            }
            pending = call;
            bridge.saveCall(call);
            try {
                if (!getContext().getPackageManager().getApplicationInfo("com.facebook.katana", 0).enabled) {
                    finish(null, "FB01");
                    return;
                }
                if (!getContext().getSharedPreferences(SETTINGS, Context.MODE_PRIVATE).contains("client")) {
                    configureClient();
                } else {
                    launch();
                }
            } catch (android.content.pm.PackageManager.NameNotFoundException missing) {
                finish(null, "FB01");
            } catch (RuntimeException failed) {
                finish(null, "FB02");
            }
        });
    }

    @SuppressWarnings("deprecation")
    private void launch() {
        try {
            if (!FacebookSdk.isInitialized()) {
                FacebookSdk.setIsDebugEnabled(false);
                FacebookSdk.clearLoggingBehaviors();
                FacebookSdk.sdkInitialize(getContext().getApplicationContext(), LOGIN);
                FacebookSdk.fullyInitialize();
            }
            manager = LoginManager.getInstance();
            manager.logOut();
            callbacks = CallbackManager.Factory.create();
            manager.registerCallback(callbacks, this);
            manager.setLoginBehavior(LoginBehavior.NATIVE_ONLY);
            nonce = UUID.randomUUID().toString();
            manager.logIn(getActivity(), new LoginConfiguration(Collections.singletonList("public_profile"), nonce));
        } catch (RuntimeException failed) {
            finish(null, "FB02");
        }
    }

    @Override
    protected void handleOnActivityResult(int requestCode, int resultCode, Intent data) {
        if (requestCode != LOGIN || callbacks == null || pending == null || exchanging) return;
        try {
            if (!callbacks.onActivityResult(requestCode, resultCode, data)) finish(null, "FB02");
        } catch (RuntimeException failed) {
            finish(null, "FB02");
        }
    }

    @Override
    public void onSuccess(LoginResult result) {
        if (pending == null || exchanging) return;
        AccessToken user = result.getAccessToken();
        // Meta may omit its ID token on repeat login. Never use it to start a Supabase session.
        AuthenticationToken optional = result.getAuthenticationToken();
        if (user == null || user.isExpired() || !FacebookAuth0.APP_ID.equals(user.getApplicationId()) ||
                (optional != null && (!nonce.equals(optional.getClaims().getNonce()) ||
                 !FacebookAuth0.APP_ID.equals(optional.getClaims().getAud()) ||
                 !user.getUserId().equals(optional.getClaims().getSub())))) {
            finish(null, "FB04");
            return;
        }
        PluginCall attempt = pending;
        exchanging = true;
        new Thread(() -> FacebookAuth0.exchange(user, (idToken, error) ->
            bridge.executeOnMainThread(() -> {
                if (pending == attempt) finish(idToken, error);
            })), "stage-facebook-auth0").start();
    }

    @Override public void onCancel() { finish(null, "auth_cancelled"); }
    @Override public void onError(FacebookException ignored) { finish(null, "FB02"); }
    @Override protected void handleOnDestroy() { finish(null, "auth_cancelled"); }

    private void finish(String idToken, String error) {
        PluginCall call = pending;
        if (call == null) return;
        pending = null;
        exchanging = false;
        nonce = null;
        if (setup != null) {
            setup.dismiss();
            setup = null;
        }
        try {
            if (manager != null && callbacks != null) {
                manager.unregisterCallback(callbacks);
                manager.logOut();
            }
        } catch (RuntimeException failed) {
            error = "FB02";
        }
        callbacks = null;
        // Let the tester correct a mistyped public client token without clearing app data.
        if ("FB02".equals(error) || "FB06".equals(error)) {
            getContext().getSharedPreferences(SETTINGS, Context.MODE_PRIVATE).edit().remove("client").apply();
        }
        if (bridge.getSavedCall(call.getCallbackId()) != call) return;
        if (error != null || !onAccountPage()) {
            call.reject("facebook_failed", error != null ? error : "auth_cancelled");
        } else {
            call.resolve(new JSObject().put("auth0IdToken", idToken));
        }
    }
}
