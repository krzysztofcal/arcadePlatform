package pl.kcswh.arcadepoker.stage;

import android.content.Intent;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

// A user-initiated Android Sharesheet, with no contacts permission or automatic delivery.
@CapacitorPlugin(name = "PokerInvite")
public class PokerInvitePlugin extends Plugin {
    @PluginMethod
    public void share(PluginCall call) {
        String url = call.getString("url");
        boolean stage = getContext().getPackageName().endsWith(".stage");
        String host = stage ? "deploy-preview-[1-9][0-9]*--playkcswh\\.netlify\\.app" : "play\\.kcswh\\.pl";
        if (url == null || !url.matches("https://" + host + "/invite#ref=[A-Za-z0-9_-]{22}")) {
            call.reject("invalid_invitation");
            return;
        }
        try {
            Intent send = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, url);
            getActivity().startActivity(Intent.createChooser(send, null));
            call.resolve();
        } catch (RuntimeException error) {
            call.reject("share_unavailable");
        }
    }
}
