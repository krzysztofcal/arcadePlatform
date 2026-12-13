package pl.kcswh.arcadepoker.stage;

import java.security.SecureRandom;
import java.util.UUID;

/** Retains uncertain attempts across process death. The server independently guards the purchase slot. */
final class PlayCheckoutFence {
    interface Store {
        String read(String slot);
        boolean write(String slot, String value);
    }

    static final class Attempt {
        final String id;
        final String proof;
        final boolean invoked;

        Attempt(String id, String proof, boolean invoked) {
            this.id = id;
            this.proof = proof;
            this.invoked = invoked;
        }
    }

    private final Store store;
    PlayCheckoutFence(Store store) { this.store = store; }

    static boolean uuid(String value) {
        return value != null && value.matches("[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}");
    }

    static long launchDeadline(long expirySeconds, long serverDateMillis, long startedElapsed) {
        if (serverDateMillis < 0 || startedElapsed < 0 || expirySeconds < 0) return 0;
        long remaining = expirySeconds - serverDateMillis / 1000;
        // HTTP Date has second resolution. Charge the full round-trip and one second of margin.
        return remaining > 1 && remaining <= 61 ? startedElapsed + (remaining - 1) * 1000 : 0;
    }

    Attempt read(String slot) {
        String stored = store.read(slot);
        if (stored == null) return null;
        String[] parts = stored.split(":", -1);
        if (parts.length != 3 || !uuid(parts[0]) || !parts[1].matches("[0-9a-f]{64}")
            || !(parts[2].equals("0") || parts[2].equals("1"))) throw new IllegalStateException();
        return new Attempt(parts[0], parts[1], parts[2].equals("1"));
    }

    Attempt start(String slot, Attempt closed) {
        Attempt current = read(slot);
        if (current == null ? closed != null : !matches(current, closed)) throw new IllegalStateException();
        byte[] random = new byte[32];
        new SecureRandom().nextBytes(random);
        StringBuilder proof = new StringBuilder(64);
        for (byte value : random) {
            proof.append(Character.forDigit((value & 0xff) >>> 4, 16));
            proof.append(Character.forDigit(value & 15, 16));
        }
        Attempt attempt = new Attempt(UUID.randomUUID().toString(), proof.toString(), false);
        if (!store.write(slot, attempt.id + ":" + attempt.proof + ":0")) throw new IllegalStateException();
        return attempt;
    }

    private boolean matches(Attempt current, Attempt expected) {
        return expected != null && current.id.equals(expected.id)
            && current.proof.equals(expected.proof) && current.invoked==expected.invoked;
    }

    boolean markInvoked(String slot, Attempt expected) {
        Attempt current = read(slot);
        return current != null && !current.invoked && matches(current,expected)
            && store.write(slot, current.id + ":" + current.proof + ":1");
    }
}
