import { createHash } from 'node:crypto';
import {
  createPlaySupportCapabilities, playSupportBinding, playSupportSkus as skus, playSupportUuid as uuid
} from './play-support-capability.mjs';

const proof = /^[0-9a-f]{64}$/;

export function createPlaySupportCheckout({
  beginSupportSql, canCheckout, recoveryHealthy, signingKey,
  environment = 'stage', packageName = 'pl.kcswh.arcadepoker.stage', now = Date.now
}) {
  if (typeof beginSupportSql !== 'function' || typeof canCheckout !== 'function' || typeof recoveryHealthy !== 'function' ||
      !Buffer.isBuffer(signingKey) || signingKey.length < 32) {
    throw new Error('play_support_checkout_config');
  }

  const capabilities = createPlaySupportCapabilities(signingKey, now, { environment, packageName });

  const runnerReady = async () => {
    try { return await recoveryHealthy() === true; } catch { return false; }
  };

  return async function checkout(userId, input) {
    const { sku, attemptId, attemptProof } = input ?? {};
    if (typeof userId !== 'string' || !uuid.test(userId) || !skus.has(sku) ||
        typeof attemptId !== 'string' || !uuid.test(attemptId) ||
        typeof attemptProof !== 'string' || !proof.test(attemptProof) ||
        !await runnerReady() || await canCheckout(userId) !== true) return { outcome: 'DENIED' };

    const proofHash = createHash('sha256').update(attemptProof, 'hex').digest();
    const row = await beginSupportSql(async tx => {
      const [result] = await tx.unsafe(
        'select * from arcade_play_api.play_support_checkout($1,$2,$3,$4)',
        [userId, sku, attemptId, proofHash]
      );
      return result;
    });
    if (row?.outcome === 'EXPIRED' || row?.outcome === 'RESERVED') return { outcome: row.outcome };
    if (row?.outcome !== 'AUTHORIZED' || !playSupportBinding.test(row.account_binding ?? '') ||
        !await runnerReady() || await canCheckout(userId) !== true) return { outcome: 'DENIED' };

    const permit = capabilities.issue({
      purpose: 'launch', binding: row.account_binding, sku, attempt: attemptId
    }, new Date(row.expires_at).getTime());
    if (!permit) return { outcome: 'DENIED' };
    return { outcome: 'AUTHORIZED', accountBinding: row.account_binding, permit };
  };
}
