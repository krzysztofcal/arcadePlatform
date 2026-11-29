import { createHash } from 'node:crypto';
import { runPlaySupportWork } from './play-support-work.mjs';

export function createPlaySupportIntake({ environment, packageName, codec, store, publisher }) {
  const hash = token => createHash('sha256').update(token).digest();
  return {
    enqueue({ token, messageId, eventAt, realStageBinding, verifiedVoidOrder, voidHint }) {
      const tokenHash = hash(token);
      const envelope = codec.encrypt(token, { environment, packageName, tokenHash: tokenHash.toString('hex') });
      return store.enqueue(packageName, tokenHash, envelope, { messageId, eventAt, realStageBinding, verifiedVoidOrder, voidHint });
    },

    process({ token }, expectedPurchase, signal) {
      return runPlaySupportWork({
        environment, packageName, tokenHash: hash(token), store, publisher, codec, expectedPurchase, signal
      });
    },

    isComplete({ token, messageId, voidHint }) {
      if (voidHint) return store.isVoidComplete(packageName, hash(token), voidHint);
      return store.isComplete(packageName, hash(token), messageId);
    }
  };
}
