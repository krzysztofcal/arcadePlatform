package pl.kcswh.arcadepoker.stage;

import android.app.Dialog;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.EditText;
import android.widget.TextView;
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
import java.util.Arrays;
import java.util.UUID;

// Only the prototype Stage APK registers this plugin. The explicit LoginConfiguration
// overload uses the Facebook SDK's activity request code (offset + zero for login).
@CapacitorPlugin(name = "PokerFacebook", requestCodes = { PokerFacebookPlugin.LOGIN })
public final class PokerFacebookPlugin extends Plugin implements FacebookCallback<LoginResult> {
    static final int LOGIN = 0xface;
    private static final String APP_ID = "1736089374819526";
    private CallbackManager callbacks;
    private LoginManager manager;
    private PluginCall pending;
    private String nonce;
    private Dialog setup;

    // The test operator configures only the public SDK client identifier on the phone.
    // Restore it before Android can recreate FacebookActivity after process death.
    static void restoreClient(Context context) {
        String client = context.getSharedPreferences("facebook_stage", Context.MODE_PRIVATE).getString("client", "");
        if (!client.isEmpty()) {
            FacebookSdk.setApplicationId(APP_ID);
            FacebookSdk.setClientToken(client);
        }
    }

    private void configureClient() {
        boolean pl = "pl".equals(java.util.Locale.getDefault().getLanguage());
        setup = new Dialog(getActivity());
        setup.getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
        setup.setContentView(R.layout.poker_facebook_setup);
        TextView help = setup.findViewById(R.id.meta_help);
        help.setText(pl ? "Wklej publiczny Client token z ustawień Meta. Zostanie zapisany w aplikacji Stage. Nigdy nie wpisuj App Secret."
            : "Paste the public Client token from Meta settings. It will be saved in the Stage app. Never enter the App Secret.");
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
            getContext().getSharedPreferences("facebook_stage", Context.MODE_PRIVATE).edit().putString("client", client).apply();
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
                if (!getContext().getSharedPreferences("facebook_stage", Context.MODE_PRIVATE).contains("client")) {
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
                FacebookSdk.sdkInitialize(getContext().getApplicationContext(), LOGIN);
                FacebookSdk.fullyInitialize();
            }
            manager = LoginManager.getInstance();
            manager.logOut();
            callbacks = CallbackManager.Factory.create();
            manager.registerCallback(callbacks, this);
            manager.setLoginBehavior(LoginBehavior.NATIVE_ONLY);
            nonce = UUID.randomUUID().toString();
            manager.logIn(getActivity(), new LoginConfiguration(Arrays.asList("public_profile", "email"), nonce));
        } catch (RuntimeException failed) {
            finish(null, "FB02");
        }
    }

    @Override
    protected void handleOnActivityResult(int requestCode, int resultCode, Intent data) {
        if (requestCode != LOGIN || callbacks == null || pending == null) return;
        try {
            if (!callbacks.onActivityResult(requestCode, resultCode, data)) finish(null, "FB02");
        } catch (RuntimeException failed) {
            finish(null, "FB02");
        }
    }

    @Override
    public void onSuccess(LoginResult result) {
        if (pending == null) return;
        AuthenticationToken token = result.getAuthenticationToken();
        if (token == null) {
            // Repeat authorizations can supply only an access token (Meta #1416).
            finish(null, "FB03");
        } else if (!nonce.equals(token.getClaims().getNonce()) ||
                !APP_ID.equals(token.getClaims().getAud()) ||
                !result.getAccessToken().getUserId().equals(token.getClaims().getSub())) {
            finish(null, "FB04");
        } else {
            finish(token.getToken(), null);
        }
    }

    @Override public void onCancel() { finish(null, "auth_cancelled"); }
    @Override public void onError(FacebookException ignored) { finish(null, "FB02"); }
    @Override protected void handleOnDestroy() { finish(null, "auth_cancelled"); }

    private void finish(String idToken, String error) {
        PluginCall call = pending;
        if (call == null) return;
        pending = null;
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
        if (bridge.getSavedCall(call.getCallbackId()) != call) return;
        if (error != null || !onAccountPage()) {
            call.reject("facebook_failed", error != null ? error : "auth_cancelled");
        } else {
            call.resolve(new JSObject().put("idToken", idToken));
        }
    }
}
