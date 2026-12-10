package pl.kcswh.arcadepoker.stage;

import android.app.Activity;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.util.Base64;
import android.util.Log;
import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.BillingFlowParams;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.QueryPurchasesParams;
import com.android.billingclient.api.PendingPurchasesParams;
import com.android.billingclient.api.ProductDetails;
import com.android.billingclient.api.QueryProductDetailsParams;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.BufferedReader;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.Collections;
import java.util.Objects;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.function.Consumer;
import org.json.JSONException;
import org.json.JSONObject;
import java.util.List;

@CapacitorPlugin(name = "PokerSupportBilling")
public class PokerSupportBillingPlugin extends Plugin {
    private static final String LOG_TAG = "StagePlayBilling";
    private static final List<String> SKUS =
        Arrays.asList("supporter_bronze", "supporter_silver", "supporter_gold");
    private final Handler main = new Handler(Looper.getMainLooper());
    private BillingClient catalogClient;
    private BillingClient lateClient;
    private Runnable lateTimeout;

    private final ExecutorService io = Executors.newSingleThreadExecutor();
    private PlayCheckoutFence fence;
    private String currentAccount;
    private Operation active;
    private int nextOperation;

    private static final class Operation {
        final PluginCall call;
        final int number;
        /* STAGE_BILLING_START */
        final PlayBillingPreviewTarget target = new PlayBillingPreviewTarget();
        /* STAGE_BILLING_END */
        BillingClient client;
        boolean launchOpen;
        boolean submitting;
        Runnable timeout;

        Operation(PluginCall call, int number) {
            this.call = call;
            this.number = number;
        }
    }

    @Override
    public void load() {
        File storage = getContext().getNoBackupFilesDir();
        fence = new PlayCheckoutFence(new PlayCheckoutFence.Store() {
            private File file(String slot) { return new File(storage, "play-begin-" + slot); }

            public String read(String slot) {
                File saved = file(slot);
                if (!saved.exists()) return null;
                try (var reader = new BufferedReader(new InputStreamReader(new FileInputStream(saved), StandardCharsets.UTF_8))) {
                    String value = reader.readLine();
                    if (value == null || reader.readLine() != null) throw new IOException();
                    return value;
                } catch (IOException error) { throw new IllegalStateException(); }
            }

            public boolean write(String slot, String value) {
                File temp = new File(storage, "play-begin-" + slot + ".new");
                try (var out = new FileOutputStream(temp)) {
                    out.write(value.getBytes(StandardCharsets.UTF_8));
                    out.getFD().sync();
                } catch (IOException error) {
                    return false;
                }
                return temp.renameTo(file(slot));
            }
        });
    }

    @PluginMethod
    public void setSupportAccount(PluginCall call) {
        String account = call.getString("account");
        main.post(() -> {
            String next = PlayCheckoutFence.uuid(account) ? account : null;
            if (!Objects.equals(next, currentAccount)) {
                currentAccount = next;
                if (active != null) finish(active,"account_changed");
                endLateClient();
            }
            call.resolve();
        });
    }

    @PluginMethod
    public void getSupportStatus(PluginCall call) {
        String token = call.getString("accessToken");
        String account = call.getString("account");
        main.post(() -> {
            if (!accountPage() || !PlayCheckoutFence.uuid(account) || !account.equals(currentAccount) || !account.equals(jwtSubject(token))) {
                call.reject("account_changed");
                return;
            }
            Operation op = new Operation(call, 0);
            io.execute(() -> {
                String state = "checkout_disabled";
                try {
                    JSONObject reply = backend(op, "intent", token, object("action", "status"));
                    Object checkout = reply.opt("checkout");
                    if (reply.optInt("_status", -1) == 200 && checkout instanceof String && "AVAILABLE".equals(checkout)) {
                        state = "available";
                    }
                } catch (Exception ignored) { }
                String result = state;
                main.post(() -> {
                    if (!account.equals(currentAccount)) call.reject("account_changed");
                    else call.resolve(object("state", result));
                });
            });
        });
    }

    @PluginMethod
    public void startSupportPurchase(PluginCall call) {
        String sku = call.getString("sku");
        if (!SKUS.contains(sku)) { call.reject("invalid_product"); return; }
        begin(call, sku);
    }

    @PluginMethod
    public void restoreSupportPurchases(PluginCall call) {
        begin(call, null);
    }

    private void begin(PluginCall call, String sku) {
        String token = call.getString("accessToken");
        String account = call.getString("account");
        main.post(() -> {
            if (active != null || catalogClient != null) { call.reject("billing_busy"); return; }
            if (!accountPage() || !PlayCheckoutFence.uuid(account) || !account.equals(currentAccount) || !account.equals(jwtSubject(token))) {
                call.reject("account_changed");
                return;
            }
            Operation op = new Operation(call, ++nextOperation);
            active = op;
            String slot = sku == null ? null : account + ":" + sku;
            PlayCheckoutFence.Attempt attempt;
            try {
                attempt = slot == null ? null : fence.read(slot);
                if (sku == null && Boolean.TRUE.equals(call.getBoolean("pendingOnly")) &&
                    SKUS.stream().noneMatch(candidate -> {
                        PlayCheckoutFence.Attempt entry = fence.read(account + ":" + candidate);
                        return entry != null && entry.invoked;
                    })) {
                    finish(op,"no_purchases");
                    return;
                }
            } catch (RuntimeException error) {
                finish(op,"storage_unavailable");
                return;
            }
            op.timeout = () -> {
                if (op.launchOpen && op.client != null && active == op) {
                    endLateClient();
                    lateClient = op.client;
                    op.client = null;
                    lateTimeout = this::endLateClient;
                    main.postDelayed(lateTimeout, 10 * 60_000L);
                    finish(op, "restore_required");
                } else {
                    finish(op, "billing_timeout");
                }
            };
            main.postDelayed(op.timeout, 120_000);
            op.client = BillingClient.newBuilder(getContext())
                .setListener((result, purchases) -> main.post(() -> purchased(op,result,purchases)))
                .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
                .build();
            op.client.startConnection(new BillingClientStateListener() {
                @Override public void onBillingSetupFinished(BillingResult result) {
                    main.post(() -> {
                        if (active != op) return;
                        if (!ok(result)) { finish(op,"play_unavailable"); return; }
                        if (sku == null) restore(op,token);
                        else productForLaunch(op,token,sku,slot,attempt);
                    });
                }
                @Override public void onBillingServiceDisconnected() {
                    main.post(() -> { if (!op.submitting) finish(op,"play_disconnected"); });
                }
            });
        });
    }

    private void productForLaunch(Operation op, String token, String sku, String slot, PlayCheckoutFence.Attempt attempt) {
        op.client.queryProductDetailsAsync(productsQuery(Collections.singletonList(sku)), (result, details) -> main.post(() -> {
            if (active != op) return;
            var products = details == null ? null : details.getProductDetailsList();
            if (!ok(result) || products == null || products.size()!=1 || !sku.equals(products.get(0).getProductId())) {
                finish(op,"product_unavailable");
                return;
            }
            ProductDetails product = products.get(0);
            var offers = product.getOneTimePurchaseOfferDetailsList();
            if (offers == null || offers.size()!=1 || offers.get(0).getOfferToken().isEmpty()) {
                finish(op,"product_unavailable");
                return;
            }
            String offer = offers.get(0).getOfferToken();
            try {
                PlayCheckoutFence.Attempt selected = attempt == null ? fence.start(slot, null) : attempt;
                requestLaunch(op,token,sku,slot,selected,product,offer,true);
            } catch (RuntimeException error) { finish(op,"storage_unavailable"); }
        }));
    }

    private void requestLaunch(Operation op, String token, String sku, String slot, PlayCheckoutFence.Attempt attempt,
                               ProductDetails product, String offerToken, boolean mayReplace) {
        request(op,"intent",token,object("action","begin","sku",sku,
            "attemptId",attempt.id,"attemptProof",attempt.proof), reply -> {
            String outcome = reply.optString("outcome");
            if (mayReplace && "EXPIRED".equals(outcome)) {
                try {
                    requestLaunch(op,token,sku,slot,fence.start(slot,attempt),product,offerToken,false);
                } catch (RuntimeException error) { finish(op,"storage_unavailable"); }
                return;
            }
            if ("RESERVED".equals(outcome) || (attempt.invoked && "AUTHORIZED".equals(outcome))) {
                finish(op,"checkout_reserved");
                return;
            }
            if ("SALES_DISABLED".equals(outcome) || "REFUSED".equals(outcome)) {
                finish(op,"checkout_disabled");
                return;
            }
            String binding = reply.optString("accountBinding");
            String permit = reply.optString("permit");
            long deadline = launchDeadline(reply,permit,binding,sku,attempt);
            if (!"AUTHORIZED".equals(outcome) || !binding.matches("[0-9a-f]{32}")
                || deadline <= SystemClock.elapsedRealtime()) { finish(op,"checkout_blocked"); return; }
            Activity activity = getActivity();
            if (activity == null || activity.isFinishing() || activity.isDestroyed() || !activity.hasWindowFocus() || !accountPage()) { finish(op,"play_unavailable"); return; }
            BillingFlowParams params = BillingFlowParams.newBuilder().setObfuscatedAccountId(binding)
                .setProductDetailsParamsList(Collections.singletonList(BillingFlowParams.ProductDetailsParams.newBuilder()
                    .setProductDetails(product).setOfferToken(offerToken).build())).build();
            try {
                if (!fence.markInvoked(slot,attempt)) { finish(op,"restore_required"); return; }
            } catch (RuntimeException error) { finish(op,"storage_unavailable"); return; }
            if (deadline <= SystemClock.elapsedRealtime()) { finish(op,"restore_required"); return; }
            try {
                BillingResult launch = op.client.launchBillingFlow(activity,params);
                Log.i(LOG_TAG, "launch operation=" + op.number + " code=" + launch.getResponseCode());
                op.launchOpen = ok(launch);
                if (!op.launchOpen) finish(op,"restore_required");
            } catch (RuntimeException error) {
                finish(op,"restore_required");
            }
        });
    }

    private void purchased(Operation op, BillingResult result, List<Purchase> purchases) {
        boolean currentLaunch = active == op && op.launchOpen;
        boolean hasPurchases = purchases != null && !purchases.isEmpty();
        Log.i(LOG_TAG, "update operation=" + op.number + " code=" + (result == null ? "missing" : result.getResponseCode())
            + " currentLaunch=" + currentLaunch + " hasPurchases=" + hasPurchases);
        if (!currentLaunch) {
            if (hasPurchases) notifyListeners("supportResume", new JSObject());
            if (op != active) endLateClient();
            return;
        }
        op.launchOpen = false;
        // The listener has no launch ID. Treat any returned tokens as account-scoped
        // restore evidence and never use this update to release the attempt.
        if (!hasPurchases) { finish(op,"restore_required"); return; }
        request(op,"intent",op.call.getString("accessToken"),object("action","restore"),reply -> {
            String permit = reply.optString("permit");
            if (!bearer(permit,2048)) finish(op,"restore_required");
            else submit(op,permit,purchases,false);
        });
    }

    private void restore(Operation op, String token) {
        request(op,"intent",token,object("action","restore"),reply -> {
            String permit = reply.optString("permit");
            if (!bearer(permit,2048)) { finish(op,"restore_unavailable"); return; }
            op.client.queryPurchasesAsync(QueryPurchasesParams.newBuilder()
                .setProductType(BillingClient.ProductType.INAPP).build(), (result,purchases) -> main.post(() -> {
                    if (active != op) return;
                    if (!ok(result)) { finish(op,"restore_unavailable"); return; }
                    submit(op,permit,purchases,true);
                }));
        });
    }

    private void submit(Operation op, String permit, List<Purchase> purchases, boolean restoring) {
        if (op.submitting) return;
        op.submitting = true;
        io.execute(() -> {
            String state = "no_purchases";
            try {
                for (Purchase purchase : purchases) {
                    if (purchase.getProducts().size()!=1 || !SKUS.contains(purchase.getProducts().get(0)) ||
                        !(purchase.getPurchaseState()==Purchase.PurchaseState.PURCHASED ||
                          purchase.getPurchaseState()==Purchase.PurchaseState.PENDING)) continue;
                    backend(op,"verify",permit,object("token",purchase.getPurchaseToken()));
                    state = "submitted";
                }
            } catch (Exception error) { state = "restore_required"; }
            String outcome = state;
            main.post(() -> finish(op,restoring && !"restore_required".equals(outcome) ? "restore_checked" : outcome));
        });
    }

    private void request(Operation op, String route, String token, JSObject payload, Consumer<JSONObject> next) {
        io.execute(() -> {
            try {
                JSONObject response = backend(op,route,token,payload);
                main.post(() -> { if (active==op) next.accept(response); });
            } catch (Exception error) {
                main.post(() -> finish(op,"backend_unavailable"));
            }
        });
    }

    private JSONObject backend(Operation op, String route, String token, JSObject payload) throws Exception {
        ApplicationInfo app = getContext().getPackageManager().getApplicationInfo(getContext().getPackageName(),
            PackageManager.GET_META_DATA);
        String channel = getContext().getString(R.string.poker_build_channel);
        if (app.metaData == null || !bearer(token,4096)) throw new IOException();
        String origin;
        if ("production".equals(channel)) {
            if (!"pl.kcswh.arcadepoker".equals(app.packageName)) throw new IOException();
            origin = app.metaData.getString("poker_billing_origin","");
            if (!"https://play.kcswh.pl".equals(origin)) throw new IOException();
        /* STAGE_BILLING_START */
        } else if ("stage".equals(channel)) {
            if (!"pl.kcswh.arcadepoker.stage".equals(app.packageName)) throw new IOException();
            origin = op.target.resolve(app.metaData.getString("poker_billing_preview",""),
                app.metaData.getString("poker_billing_branch",""), getContext().getString(R.string.poker_source_sha),
                PokerSupportBillingPlugin::publicMetadata);
        /* STAGE_BILLING_END */
        } else {
            throw new IOException();
        }
        long started = SystemClock.elapsedRealtime();
        HttpURLConnection conn = (HttpURLConnection) new URL(origin+"/.netlify/functions/play-support-"+route).openConnection();
        try {
            conn.setInstanceFollowRedirects(false);
            conn.setConnectTimeout(5000);
            conn.setReadTimeout(12000);
            conn.setRequestMethod("POST");
            conn.setRequestProperty("Authorization","Bearer "+token);
            conn.setRequestProperty("Content-Type","application/json");
            conn.setDoOutput(true);
            try (var out = conn.getOutputStream()) { out.write(payload.toString().getBytes(StandardCharsets.UTF_8)); }
            int status = conn.getResponseCode();
            if (route.equals("verify") && status==202) return new JSONObject();
            if (route.equals("intent") && status==403) {
                try (var in = conn.getErrorStream()) {
                    String body = in == null ? "" : readBounded(in,4096).trim();
                    JSONObject reply = body.isEmpty() ? new JSONObject() : new JSONObject(body);
                    Object rawOutcome = reply.opt("outcome");
                    if (!(rawOutcome instanceof String) || ((String) rawOutcome).isEmpty()) reply.put("outcome","REFUSED");
                    reply.put("_status",status);
                    return reply;
                } catch (IOException | JSONException ignored) {
                    return new JSONObject().put("outcome","REFUSED").put("_status",status);
                }
            }
            if (route.equals("intent") && (status==200 || status==409)) {
                try (var in = status==409 ? conn.getErrorStream() : conn.getInputStream()) {
                    if (in == null) throw new IOException();
                    JSONObject reply = new JSONObject(readBounded(in,4096));
                    reply.put("_status",status);
                    reply.put("_serverDate",conn.getHeaderFieldDate("Date",-1));
                    reply.put("_started",started);
                    return reply;
                }
            }
            throw new IOException();
        } finally { conn.disconnect(); }
    }

    private static String publicMetadata(String url) throws IOException {
        HttpURLConnection conn = (HttpURLConnection) new URL(url).openConnection();
        try {
            conn.setInstanceFollowRedirects(false);
            conn.setUseCaches(false);
            conn.setConnectTimeout(5000);
            conn.setReadTimeout(5000);
            conn.setRequestProperty("Cache-Control", "no-cache");
            if (conn.getResponseCode() != 200) throw new IOException();
            try (InputStream input = conn.getInputStream()) {
                return readBounded(input,32768);
            }
        } finally { conn.disconnect(); }
    }

    private static String readBounded(InputStream input,int limit) throws IOException {
        byte[] data = new byte[limit+1];
        int size = 0;
        while (size < data.length) {
            int n = input.read(data,size,data.length-size);
            if (n < 0) break;
            size += n;
        }
        if (size>limit) throw new IOException();
        return new String(data,0,size,StandardCharsets.UTF_8);
    }

    private boolean accountPage() {
        String url = getBridge().getWebView().getUrl();
        return url != null && url.matches("https://localhost/account[.]html(?:[?#].*)?");
    }

    @Override
    protected void handleOnResume() {
        super.handleOnResume();
        notifyListeners("supportResume", new JSObject());
    }

    private void endLateClient() {
        if (lateTimeout != null) {
            main.removeCallbacks(lateTimeout);
            lateTimeout = null;
        }
        if (lateClient != null) {
            BillingClient client = lateClient;
            lateClient = null;
            client.endConnection();
        }
    }

    @Override
    protected void handleOnDestroy() {
        if (active != null) finish(active,"account_changed");
        endLateClient();
        if (catalogClient != null) {
            BillingClient client = catalogClient;
            catalogClient = null;
            client.endConnection();
        }
        main.removeCallbacksAndMessages(null);
        io.shutdownNow();
        super.handleOnDestroy();
    }

    private void finish(Operation op, String state) {
        if (active != op) return;
        active = null;
        if (op.timeout != null) main.removeCallbacks(op.timeout);
        if (op.client != null) op.client.endConnection();
        op.call.resolve(object("state",state));
    }

    private static boolean ok(BillingResult result) {
        return result.getResponseCode()==BillingClient.BillingResponseCode.OK;
    }

    private static boolean bearer(String value,int limit) {
        return value != null && value.length()<=limit && value.matches("[A-Za-z0-9_.-]+");
    }

    private static JSONObject jwtClaims(String token) throws JSONException {
        if (!bearer(token,4096)) throw new JSONException("invalid");
        String[] pieces = token.split("\\.");
        if (pieces.length!=3) throw new JSONException("invalid");
        return new JSONObject(new String(Base64.decode(pieces[1],Base64.URL_SAFE | Base64.NO_WRAP),StandardCharsets.UTF_8));
    }

    private static String jwtSubject(String token) {
        try { return jwtClaims(token).optString("sub"); }
        catch (JSONException | IllegalArgumentException error) { return null; }
    }

    private long launchDeadline(JSONObject reply,String permit,String binding,String sku,
                                PlayCheckoutFence.Attempt attempt) {
        try {
            String channel = getContext().getString(R.string.poker_build_channel);
            String expectedIssuer;
            String expectedAudience;
            if ("production".equals(channel)) {
                expectedIssuer = "arcade-play-support-production";
                expectedAudience = "pl.kcswh.arcadepoker";
            } else if ("stage".equals(channel)) {
                expectedIssuer = "arcade-play-support-stage";
                expectedAudience = "pl.kcswh.arcadepoker.stage";
            } else {
                return 0;
            }
            if (!expectedAudience.equals(getContext().getPackageName())) return 0;
            JSONObject claims = jwtClaims(permit);
            long serverDate = reply.optLong("_serverDate",-1);
            long started = reply.optLong("_started",-1);
            long issued = claims.optLong("iat",-1);
            long expiry = claims.optLong("exp",-1);
            if (!bearer(permit,2048) || !"launch".equals(claims.optString("purpose")) ||
                !expectedIssuer.equals(claims.optString("iss")) ||
                !expectedAudience.equals(claims.optString("aud")) ||
                !binding.equals(claims.optString("binding")) || !sku.equals(claims.optString("sku")) ||
                !attempt.id.equals(claims.optString("attempt")) ||
                started < 0 || issued < 0 || expiry < issued || expiry-issued > 60 || serverDate < 0 ||
                issued > serverDate/1000+1 || expiry < serverDate/1000) return 0;
            return PlayCheckoutFence.launchDeadline(expiry, serverDate, started);
        } catch (JSONException | IllegalArgumentException error) { return 0; }
    }

    private static JSObject object(String... fields) {
        JSObject result = new JSObject();
        for (int i=0;i<fields.length;i+=2) result.put(fields[i],fields[i+1]);
        return result;
    }

    private static QueryProductDetailsParams productsQuery(List<String> skus) {
        return QueryProductDetailsParams.newBuilder().setProductList(skus.stream().map(sku ->
            QueryProductDetailsParams.Product.newBuilder().setProductId(sku)
                .setProductType(BillingClient.ProductType.INAPP).build()
        ).collect(java.util.stream.Collectors.toList())).build();
    }

    @PluginMethod
    public void getSupportProducts(PluginCall call) {
        main.post(() -> {
            if (catalogClient != null || active != null) {
                call.reject("catalog_busy");
                return;
            }
            BillingClient client = BillingClient.newBuilder(getContext())
                .setListener((result, purchases) -> {})
                .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
                .build();
            catalogClient = client;
            Runnable timeout = () -> complete(client, call, null);
            main.postDelayed(timeout, 8000);
            client.startConnection(new BillingClientStateListener() {
                @Override
                public void onBillingSetupFinished(BillingResult result) {
                    main.post(() -> {
                        if (catalogClient != client) return;
                        if (result.getResponseCode() != BillingClient.BillingResponseCode.OK) {
                            main.removeCallbacks(timeout);
                            complete(client, call, null);
                            return;
                        }
                        client.queryProductDetailsAsync(productsQuery(SKUS), (reply, details) -> main.post(() -> {
                            if (catalogClient != client) return;
                            main.removeCallbacks(timeout);
                            complete(client, call, reply.getResponseCode() == BillingClient.BillingResponseCode.OK
                                ? details.getProductDetailsList() : null);
                        }));
                    });
                }

                @Override
                public void onBillingServiceDisconnected() {
                    main.post(() -> {
                        main.removeCallbacks(timeout);
                        complete(client, call, null);
                    });
                }
            });
        });
    }

    private void complete(BillingClient client, PluginCall call, List<ProductDetails> details) {
        if (catalogClient != client) return;
        catalogClient = null;
        client.endConnection();
        if (details == null) {
            call.reject("catalog_unavailable");
            return;
        }
        JSArray products = new JSArray();
        for (ProductDetails product : details) {
            List<ProductDetails.OneTimePurchaseOfferDetails> offers = product.getOneTimePurchaseOfferDetailsList();
            if (!SKUS.contains(product.getProductId()) || offers == null || offers.size() != 1) continue;
            JSObject item = new JSObject();
            item.put("sku", product.getProductId());
            item.put("price", offers.get(0).getFormattedPrice());
            products.put(item);
        }
        JSObject reply = new JSObject();
        reply.put("products", products);
        call.resolve(reply);
    }
}
