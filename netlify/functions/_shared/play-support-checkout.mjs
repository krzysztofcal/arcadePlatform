import { createHash } from 'node:crypto';
import {
  createPlaySupportCapabilities, playSupportBinding, playSupportSkus as skus, playSupportUuid as uuid
} from './play-support-capability.mjs';

const proof = /^[0-9a-f]{64}$/;

export function createPlaySupportCheckout({ beginSupportSql, canCheckout, recoveryHealthy, signingKey, now = Date.now }) {
  if (typeof beginSupportSql !== 'function' || typeof canCheckout !== 'function' || typeof recoveryHealthy !== 'function' ||
      !Buffer.isBuffer(signingKey) || signingKey.length < 32) {
    throw new Error('play_support_checkout_config');
  }

  const capabilities = createPlaySupportCapabilities(signingKey, now);

  const runnerReady = async () => {
    try { return await recoveryHealthy() === true; } catch { return false; }
  };

  // Only a trusted transport may supply the current, independently verified userId.
  return async function checkout(userId, input) {
    const { action, sku, intentId = null, attemptId = null, attemptProof = null } = input ?? {};
    // For an associated attempt the trusted caller must have durably recorded
    // cancellation before SDK invocation and fenced late launch responses.
    const cancelAttempt = action === 'cancel' && (attemptId !== null || attemptProof !== null);
    const launch = action === 'authorize' || action === 'recover';
    if (typeof userId !== 'string' || !uuid.test(userId) || !skus.has(sku) ||
        !(launch || action === 'prepare' || action === 'cancel') ||
        (action === 'prepare' ? intentId !== null : typeof intentId !== 'string' || !uuid.test(intentId)) ||
        (launch || cancelAttempt
          ? typeof attemptId !== 'string' || !uuid.test(attemptId) ||
            typeof attemptProof !== 'string' || !proof.test(attemptProof)
          : attemptId !== null || attemptProof !== null)) {
      return { outcome: 'DENIED' };
    }
    if (await canCheckout(userId) !== true || (action !== 'cancel' && !await runnerReady())) return { outcome: 'DENIED' };

    const proofHash = launch || cancelAttempt ? createHash('sha256').update(attemptProof, 'hex').digest() : null;
    const row = await beginSupportSql(async tx => {
      const [result] = await tx.unsafe(
        'select * from arcade_play_api.play_support_checkout($1,$2,$3,$4,$5,$6)',
        [userId, sku, action, intentId, attemptId, proofHash]
      );
      return result;
    });
    if (row?.outcome === 'PREPARED' && action === 'prepare') {
      return { outcome: row.outcome, intentId: row.intent_id };
    }
    if (row?.outcome === 'CLOSED' && action === 'cancel') return { outcome: row.outcome };
    if (row?.outcome === 'BLOCKED') return { outcome: row.outcome };
    if (row?.outcome !== 'AUTHORIZED' || !launch || row.intent_id !== intentId ||
        !playSupportBinding.test(row.account_binding ?? '')) return { outcome: 'DENIED' };

    if (await canCheckout(userId) !== true || !await runnerReady()) return { outcome: 'DENIED' };
    const permit = capabilities.issue({
      purpose: 'launch', binding: row.account_binding, sku, intent: intentId, attempt: attemptId
    }, new Date(row.expires_at).getTime());
    if (!permit) return { outcome: 'DENIED' };
    return { outcome: 'AUTHORIZED', intentId, attemptId, accountBinding: row.account_binding, permit };
  };
}
