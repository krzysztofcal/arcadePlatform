package pl.kcswh.arcadepoker.stage;

import java.util.HashMap;
import java.util.Map;

public final class PlayCheckoutFenceTest {
    private static void check(boolean condition) {
        if (!condition) throw new AssertionError();
    }

    private static String otherIntent() { return "00000000-0000-4000-8000-000000000002"; }

    public static void main(String[] args) {
        Map<String, String> disk = new HashMap<>();
        PlayCheckoutFence.Store store = new PlayCheckoutFence.Store() {
            public String read(String slot) { return disk.get(slot); }
            public boolean write(String slot, String value) { disk.put(slot, value); return true; }
        };
        String slot = "account:bronze";
        String intent = "00000000-0000-4000-8000-000000000001";
        PlayCheckoutFence first = new PlayCheckoutFence(store);
        PlayCheckoutFence.Attempt attempt = first.prepare(slot, intent, null);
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
        PlayCheckoutFence.Attempt other = first.prepare("other:bronze", intent, null);
        check(!new PlayCheckoutFence(broken).markInvoked("other:bronze", other));
        check(!first.read("other:bronze").invoked);
        check(!first.markInvoked("other:bronze", attempt));
        check(!first.markInvoked("other:bronze",
            new PlayCheckoutFence.Attempt(otherIntent(), other.id, other.proof, false)));
        disk.put("bad:bronze", "corrupt");
        try {
            first.prepare("bad:bronze", intent, null);
            throw new AssertionError();
        } catch (IllegalStateException expected) { }
        check("corrupt".equals(disk.get("bad:bronze")));
        PlayCheckoutFence.Attempt unresolved = rebooted.read(slot);
        try {
            rebooted.prepare(slot,intent,unresolved);
            throw new AssertionError();
        } catch (IllegalStateException expected) { }
        check(rebooted.read(slot).invoked);
        PlayCheckoutFence.Attempt replacement = rebooted.prepare(slot,otherIntent(),unresolved);
        check(!replacement.invoked && !replacement.id.equals(unresolved.id));
        check(!rebooted.markInvoked(slot,unresolved));
        check(rebooted.markInvoked(slot,replacement));
    }
}
