package pl.kcswh.arcadepoker.stage;

import android.os.Bundle;
import android.util.Base64;
import com.facebook.AccessToken;
import com.facebook.GraphRequest;
import com.facebook.GraphRequestBatch;
import com.facebook.GraphResponse;
import com.facebook.HttpMethod;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.URI;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import javax.net.ssl.HttpsURLConnection;
import org.json.JSONObject;

// Compiled only for the Auth0 Stage experiment. No caller-supplied hosts, scopes or client IDs.
final class FacebookAuth0 {
    static final String APP_ID = "1763624255158143";
    private static final String CLIENT = "coGleVasb4SBd8tfZ23inhAaZEGv5OTm";
    private static final String ISSUER = "https://dev-v3trcqzgd3b2xceh.eu.auth0.com/";
    private static final int TIMEOUT_MS = 12000;

    interface Result {
        void complete(String idToken, String error);
    }

    // One background task per login. Only the Auth0 ID token may cross the Capacitor bridge.
    static void exchange(AccessToken user, Result result) {
        String failure = "FB06";
        String idToken;
        try {
            Bundle params = new Bundle();
            params.putString("grant_type", "fb_attenuate_token");
            params.putString("client_id", APP_ID);
            params.putString("fb_exchange_token", user.getToken());
            JSONObject info = graph(new GraphRequest(null, "oauth/access_token", params, HttpMethod.GET));
            String session = required(info, "access_token");
            if (session.equals(user.getToken())) throw new IOException();

            failure = "FB07";
            GraphRequest me = GraphRequest.newMeRequest(user, null);
            Bundle fields = new Bundle();
            fields.putString("fields", "id,first_name,last_name");
            me.setParameters(fields);
            JSONObject profile = graph(me);
            if (!user.getUserId().equals(required(profile, "id"))) throw new IOException();

            failure = "FB08";
            JSONObject limited = new JSONObject(profile, new String[] { "id", "first_name", "last_name" });
            idToken = requestIdToken(session, limited);
            failure = "FB09";
            checkTarget(idToken, user.getUserId());
        } catch (Exception ignored) {
            result.complete(null, failure);
            return;
        }
        result.complete(idToken, null);
    }

    private static JSONObject graph(GraphRequest request) throws IOException {
        GraphRequestBatch batch = new GraphRequestBatch(request);
        batch.setTimeout(TIMEOUT_MS);
        GraphResponse response = batch.executeAndWait().get(0);
        if (response.getError() != null || response.getJSONObject() == null) throw new IOException();
        return response.getJSONObject();
    }

    private static String required(JSONObject value, String name) throws IOException {
        Object field = value.opt(name);
        if (!(field instanceof String) || ((String) field).isEmpty()) throw new IOException();
        return (String) field;
    }

    // Auth0 native social exchange. Request no email or Auth0 refresh token.
    private static String requestIdToken(String session, JSONObject profile) throws Exception {
        String form = "grant_type=urn:ietf:params:oauth:grant-type:token-exchange" +
            "&subject_token_type=http://auth0.com/oauth/token-type/facebook-info-session-access-token" +
            "&scope=openid&client_id=" + CLIENT +
            "&subject_token=" + URLEncoder.encode(session, "UTF-8") +
            "&user_profile=" + URLEncoder.encode(profile.toString(), "UTF-8");
        byte[] body = form.getBytes(StandardCharsets.UTF_8);
        HttpsURLConnection http = (HttpsURLConnection) URI.create(ISSUER + "oauth/token").toURL().openConnection();
        try {
            http.setInstanceFollowRedirects(false);
            http.setUseCaches(false);
            http.setConnectTimeout(TIMEOUT_MS);
            http.setReadTimeout(TIMEOUT_MS);
            http.setRequestMethod("POST");
            http.setRequestProperty("Content-Type", "application/x-www-form-urlencoded");
            http.setDoOutput(true);
            http.setFixedLengthStreamingMode(body.length);
            try (OutputStream out = http.getOutputStream()) {
                out.write(body);
            }
            if (http.getResponseCode() != 200) throw new IOException();
            try (InputStream in = http.getInputStream()) {
                ByteArrayOutputStream bytes = new ByteArrayOutputStream();
                byte[] buffer = new byte[4096];
                for (int n; (n = in.read(buffer)) != -1;) {
                    if (bytes.size() + n > 65536) throw new IOException();
                    bytes.write(buffer, 0, n);
                }
                return required(new JSONObject(bytes.toString("UTF-8")), "id_token");
            }
        } finally {
            http.disconnect();
        }
    }

    // Local routing and mix-up check only. Supabase Auth validates the signed token and issues the session.
    private static void checkTarget(String token, String userId) throws Exception {
        String[] parts = token.split("\\.", -1);
        if (parts.length != 3 || parts[0].isEmpty() || parts[2].isEmpty()) throw new IOException();
        byte[] payload = Base64.decode(parts[1], Base64.URL_SAFE | Base64.NO_WRAP | Base64.NO_PADDING);
        JSONObject claims = new JSONObject(new String(payload, StandardCharsets.UTF_8));
        if (!ISSUER.equals(required(claims, "iss")) || !CLIENT.equals(required(claims, "aud")) ||
                !("facebook|" + userId).equals(required(claims, "sub"))) throw new IOException();
    }
}
