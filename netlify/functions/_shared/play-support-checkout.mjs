import { createHash, createHmac, randomUUID } from 'node:crypto';

const issuer = 'arcade-play-support-stage';
const audience = 'pl.kcswh.arcadepoker.stage';
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const proof = /^[0-9a-f]{64}$/;
const skus = new Set(['supporter_bronze', 'supporter_silver', 'supporter_gold']);
const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');

export function createPlaySupportCheckout({ beginSupportSql, canCheckout, signingKey, now = Date.now }) {
  if (typeof beginSupportSql !== 'function' || typeof canCheckout !== 'function' ||
      !Buffer.isBuffer(signingKey) || signingKey.length < 32) {
    throw new Error('play_support_checkout_config');
  }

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
    if (await canCheckout(userId) !== true) return { outcome: 'DENIED' };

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
        !/^[0-9a-f]{32}$/.test(row.account_binding ?? '')) return { outcome: 'DENIED' };

    if (await canCheckout(userId) !== true) return { outcome: 'DENIED' };
    const iat = Math.floor(now() / 1000);
    const exp = Math.min(Math.floor(new Date(row.expires_at).getTime() / 1000), iat + 60);
    if (!Number.isFinite(exp) || exp <= iat) return { outcome: 'DENIED' };
    const claims = {
      iss: issuer, aud: audience, jti: randomUUID(), iat, exp, purpose: 'launch',
      binding: row.account_binding, sku, intent: intentId, attempt: attemptId
    };
    const unsigned = header + '.' + Buffer.from(JSON.stringify(claims)).toString('base64url');
    const signature = createHmac('sha256', signingKey).update(unsigned).digest('base64url');
    return { outcome: 'AUTHORIZED', intentId, attemptId, accountBinding: row.account_binding, permit: unsigned + '.' + signature };
  };
}
