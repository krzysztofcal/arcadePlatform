import assert from 'node:assert/strict';
import { createHash, createHmac } from 'node:crypto';
import { test } from 'node:test';
import { createPlaySupportCheckout } from '../netlify/functions/_shared/play-support-checkout.mjs';

test('checkout rechecks account gates and signs only the authorized attempt after commit', async () => {
  const userId = '10000000-0000-0000-0000-000000000001';
  const intentId = '10000000-0000-0000-0000-000000000002';
  const attemptId = '10000000-0000-0000-0000-000000000003';
  const accountBinding = 'b'.repeat(32);
  const attemptProof = 'a'.repeat(64);
  const signingKey = Buffer.alloc(32, 1);
  const now = 1700000000000;
  let expectedAction = 'recover';
  let gateChecks = 0;
  let commitCount = 0;
  let gateClosesAtCommit = false;
  let recoveryHealthy = async () => true;
  const checkout = createPlaySupportCheckout({
    signingKey,
    recoveryHealthy: () => recoveryHealthy(),
    now: () => now,
    canCheckout: async currentUser => {
      assert.equal(currentUser, userId);
      gateChecks++;
      return !gateClosesAtCommit || commitCount === 2;
    },
    beginSupportSql: async run => {
      const row = await run({
        unsafe: async (_, [actor, sku, action, intent, attempt, hash]) => {
          assert.equal(gateChecks, commitCount * 2 + 1);
          assert.deepEqual([actor, sku, action, intent, attempt], [userId, 'supporter_bronze', expectedAction, expectedAction === 'begin' ? null : intentId, attemptId]);
          assert.deepEqual(hash, createHash('sha256').update(Buffer.from(attemptProof, 'hex')).digest());
          return [{ outcome: 'AUTHORIZED', intent_id: intentId, account_binding: accountBinding, expires_at: new Date(now + 61000) }];
        }
      });
      commitCount++;
      return row;
    }
  });
  const input = { action: 'recover', sku: 'supporter_bronze', intentId, attemptId, attemptProof };
  const result = await checkout(userId, input);
  assert.equal(result.outcome, 'AUTHORIZED');
  assert.equal(commitCount, 1);
  assert.equal(gateChecks, 2);
  const [header, claims, signature] = result.permit.split('.');
  assert.equal(signature, createHmac('sha256', signingKey).update(header + '.' + claims).digest('base64url'));
  const { jti, ...scope } = JSON.parse(Buffer.from(claims, 'base64url').toString());
  assert.ok(jti);
  assert.deepEqual(scope, {
    iss: 'arcade-play-support-stage', aud: 'pl.kcswh.arcadepoker.stage', iat: now / 1000, exp: now / 1000 + 60,
    purpose: 'launch', binding: accountBinding, sku: 'supporter_bronze', intent: intentId, attempt: attemptId
  });
  recoveryHealthy = async () => true;
  expectedAction = 'begin';
  const begun = await checkout(userId, { action: 'begin', sku: input.sku, attemptId, attemptProof });
  assert.equal(begun.outcome, 'AUTHORIZED');
  assert.equal(begun.intentId, intentId);
  expectedAction = 'recover';
  gateClosesAtCommit = true;
  assert.deepEqual(await checkout(userId, input), { outcome: 'DENIED' });
  assert.deepEqual(await checkout(userId, input), { outcome: 'DENIED' });
  assert.equal(commitCount, 3);
  assert.deepEqual(await checkout(userId, { ...input, action: 'cancel' }), { outcome: 'DENIED' });
  assert.equal(commitCount, 3);
  gateClosesAtCommit = false;
  recoveryHealthy = async () => false;
  assert.deepEqual(await checkout(userId, { action: 'prepare', sku: input.sku }), { outcome: 'DENIED' });
  recoveryHealthy = async () => { throw new Error('redis unavailable'); };
  assert.deepEqual(await checkout(userId, { ...input, action: 'authorize' }), { outcome: 'DENIED' });
  assert.equal(commitCount, 3);

});
