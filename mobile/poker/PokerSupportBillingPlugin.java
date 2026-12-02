package pl.kcswh.arcadepoker.stage;

import android.os.Handler;
import android.os.Looper;
import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.PendingPurchasesParams;
import com.android.billingclient.api.ProductDetails;
import com.android.billingclient.api.QueryProductDetailsParams;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.Arrays;
import java.util.List;

@CapacitorPlugin(name = "PokerSupportBilling")
public class PokerSupportBillingPlugin extends Plugin {
    private static final List<String> SKUS =
        Arrays.asList("supporter_bronze", "supporter_silver", "supporter_gold");
    private final Handler main = new Handler(Looper.getMainLooper());
    private BillingClient catalogClient;

    @PluginMethod
    public void getSupportProducts(PluginCall call) {
        main.post(() -> {
            if (catalogClient != null) {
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
                        QueryProductDetailsParams params = QueryProductDetailsParams.newBuilder()
                            .setProductList(SKUS.stream().map(sku ->
                                QueryProductDetailsParams.Product.newBuilder().setProductId(sku)
                                    .setProductType(BillingClient.ProductType.INAPP).build()
                            ).collect(java.util.stream.Collectors.toList())).build();
                        client.queryProductDetailsAsync(params, (reply, details) -> main.post(() -> {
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
