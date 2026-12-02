package pl.kcswh.arcadepoker.stage;

import java.io.IOException;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.json.JSONObject;

/** Resolve once per native operation. Reads are public and make no authenticated requests. */
final class PlayBillingPreviewTarget {
    interface Read {
        String get(String url) throws Exception;
    }

    private static final String SUFFIX = "--playkcswh.netlify.app";
    private static final Pattern ALIAS = Pattern.compile("https://deploy-preview-([1-9][0-9]{0,8})--playkcswh[.]netlify[.]app");
    private static final String SITE = "f7e19a84-28f7-41f7-978a-f3b4552a404d";
    private String origin;

    String resolve(String alias, String branch, String sha, Read read) throws Exception {
        if (origin != null) return origin;
        Matcher preview = ALIAS.matcher(alias);
        if (!preview.matches() || !branch.matches("[A-Za-z0-9._/-]{1,160}") ||
            !sha.matches("[a-f0-9]{40}")) throw new IOException();
        String pr = preview.group(1);
        String buildInfo = read.get(alias + "/js/build-info.js?sha=" + sha).trim();
        String assignment = "window.BUILD_INFO = ";
        int start = buildInfo.indexOf(assignment);
        if (start < 0 || !buildInfo.endsWith(";")) throw new IOException();
        JSONObject build = new JSONObject(buildInfo.substring(start + assignment.length(), buildInfo.length() - 1));
        String deployId = build.optString("deployId");
        if (!deployId.matches("[a-f0-9]{24}") || !sha.equals(build.optString("commitHash")) ||
            !pr.equals(build.optString("reviewId")) || !"deploy-preview".equals(build.optString("context")) ||
            !"playkcswh".equals(build.optString("siteName")) || !alias.equals(build.optString("deployUrl"))) throw new IOException();

        JSONObject deploy = new JSONObject(read.get("https://api.netlify.com/api/v1/deploys/" + deployId));
        if (!deployId.equals(deploy.optString("id")) || !SITE.equals(deploy.optString("site_id")) ||
            !"playkcswh".equals(deploy.optString("name")) || !"ready".equals(deploy.optString("state")) ||
            !"deploy-preview".equals(deploy.optString("context")) || !pr.equals(deploy.optString("review_id")) ||
            !branch.equals(deploy.optString("branch")) || !sha.equals(deploy.optString("commit_ref")) ||
            !alias.equals(deploy.optString("deploy_ssl_url"))) throw new IOException();

        String candidate = "https://" + deployId + SUFFIX;
        JSONObject receipt = new JSONObject(read.get(candidate + "/netlify/functions/_generated/stage-context-receipt.json"));
        if (!deployId.equals(receipt.optString("deployId")) || !sha.equals(receipt.optString("sourceSha")) ||
            !alias.equals(receipt.optString("origin")) || !"deploy-preview".equals(receipt.optString("context")) ||
            !"netlify-functions".equals(receipt.optString("artifactIdentity")) ||
            !"krydukthwdvccggbyjfw".equals(receipt.optString("supabaseProjectRef")) ||
            !"3".equals(receipt.optString("redisVersion")) || !"stage".equals(receipt.optString("redisEnvironment")) ||
            !"kcswh:stage:xp:v3".equals(receipt.optString("namespace")) ||
            !"wss://ws-preview.kcswh.pl/ws".equals(receipt.optString("wsUrl"))) throw new IOException();
        origin = candidate;
        return origin;
    }
}
