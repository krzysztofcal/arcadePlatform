package pl.kcswh.arcadepoker.stage;

import java.util.HashMap;
import java.util.Map;

public final class PlayCheckoutFenceTest {
    private static void check(boolean condition) {
        if (!condition) throw new AssertionError();
    }

    public static void main(String[] args) {
        long serverDate = 1_800_000_000_000L;
        long requestStarted = 2_000L;
        long permitExpiry = serverDate / 1000 + 60;
        long deadline = PlayCheckoutFence.launchDeadline(permitExpiry, serverDate, requestStarted);
        // Any device wall clock, including before or after the signed expiry, is irrelevant.
        check(deadline == 61_000L);
        check(PlayCheckoutFence.launchDeadline(permitExpiry, -1, requestStarted) == 0);
        check(PlayCheckoutFence.launchDeadline(serverDate / 1000, serverDate, requestStarted) == 0);
        // Elapsed response time is charged from the original start, including a delayed response.
        check(60_999L < deadline && 61_000L >= deadline);

        Map<String, String> disk = new HashMap<>();
        PlayCheckoutFence.Store store = new PlayCheckoutFence.Store() {
            public String read(String slot) { return disk.get(slot); }
            public boolean write(String slot, String value) { disk.put(slot, value); return true; }
        };
        String slot = "account:bronze";
        PlayCheckoutFence first = new PlayCheckoutFence(store);
        PlayCheckoutFence.Attempt attempt = first.start(slot, null);
        check(!attempt.invoked && attempt.proof.length() == 64);
        PlayCheckoutFence rebooted = new PlayCheckoutFence(store);
        check(rebooted.read(slot).id.equals(attempt.id));
        check(rebooted.read(slot).proof.equals(attempt.proof));
        check(first.markInvoked(slot, attempt));
        check(!rebooted.markInvoked(slot, attempt));
        check(rebooted.read(slot).invoked);
        check(rebooted.read("different:bronze") == null);

        PlayCheckoutFence.Store broken = new PlayCheckoutFence.Store() {
            public String read(String key) { return disk.get(key); }
            public boolean write(String key, String value) { return false; }
        };
        PlayCheckoutFence.Attempt other = first.start("other:bronze", null);
        check(!new PlayCheckoutFence(broken).markInvoked("other:bronze", other));
        check(!first.read("other:bronze").invoked);
        check(!first.markInvoked("other:bronze", attempt));
        check(!first.markInvoked("other:bronze",
            new PlayCheckoutFence.Attempt(attempt.id, other.proof, false)));
        disk.put("bad:bronze", "corrupt");
        try {
            first.start("bad:bronze", null);
            throw new AssertionError();
        } catch (IllegalStateException expected) { }
        check("corrupt".equals(disk.get("bad:bronze")));
        PlayCheckoutFence.Attempt unresolved = rebooted.read(slot);
        try {
            rebooted.start(slot,null);
            throw new AssertionError();
        } catch (IllegalStateException expected) { }
        check(rebooted.read(slot).invoked);
        PlayCheckoutFence.Attempt replacement = rebooted.start(slot,unresolved);
        check(!replacement.invoked && !replacement.id.equals(unresolved.id));
        check(!rebooted.markInvoked(slot,unresolved));
        check(rebooted.markInvoked(slot,replacement));
    }
}
