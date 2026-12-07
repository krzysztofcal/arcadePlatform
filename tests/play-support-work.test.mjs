import test from 'node:test';
import assert from 'node:assert/strict';
import { runPlaySupportWork } from '../netlify/functions/_shared/play-support-work.mjs';

const packageName = 'pl.kcswh.arcadepoker.stage';
const token = 'mock-purchase-token';
const receiptId = 'mock-receipt';
const time = Date.UTC(2026, 10, 27, 12);
const claim = { generation: 3, tokenHash: Buffer.alloc(32, 1), failureCount: 0 };
const purchase = {
  obfuscatedExternalAccountId: 'mock_binding',
  testPurchaseContext: { fopType: 'TEST' },
  purchaseStateContext: { purchaseState: 'PURCHASED' },
  acknowledgementState: 'ACKNOWLEDGEMENT_STATE_PENDING',
  orderId: 'mock-order',
  productLineItem: [{ productId: 'supporter_gold', productOfferDetails: {
    quantity: 1, consumptionState: 'CONSUMPTION_STATE_YET_TO_BE_CONSUMED'
  } }]
};

function fixture({
  observation = purchase, apply = 'GRANTED', completes = true, ackOutcome, previousAck = null,
  verifiedVoid = false, ackUncertain = false, decrypt = () => token, onRead = () => {}
} = {}) {
  const calls = [];
  const store = {
    claim: async () => ({ ...claim, verifiedVoid }),
    applyVerifiedVoid: async () => { calls.push(['verified-void']); return { outcome: 'REVOKED', receiptId, ackUncertain }; },
    recordIncident: async (_, reason) => { calls.push(['incident', reason]); return true; },
    applyPurchase: async input => {
      calls.push(['apply', input.state, input.accountBinding, input.generation]);
      return { outcome: apply, receiptId };
    },
    recoverAck: async () => previousAck,
    beginAck: async () => { calls.push(['begin']); return 'mock-attempt'; },
    finishAck: async (id, generation, attempt, status) => { calls.push(['finish', status]); return ackOutcome ?? status; },
    complete: async () => { calls.push(['complete']); return completes; },
    reschedule: async (work, next, failed) => {
      calls.push(['reschedule', next.valueOf(), failed]);
      return true;
    }
  };
  const publisher = {
    readPurchase: async (readToken) => { onRead(readToken); return observation; },
    acknowledge: async () => { calls.push(['provider-confirm']); }
  };
  const codec = { decrypt };
  return { calls, run: () => runPlaySupportWork({
    packageName, environment: 'stage', store, publisher, codec, now: () => time, random: () => 0
  }) };
}

test('applies provider evidence and commits an ack attempt before calling Google', async () => {
  const f = fixture();
  assert.deepEqual(await f.run(), { state: 'COMPLETE' });
  assert.deepEqual(f.calls, [
    ['apply', 'PURCHASED', 'mock_binding', 3], ['begin'], ['provider-confirm'], ['finish', 'CONFIRMED'], ['complete']
  ]);
});

test('pending and mismatched package context never grant or acknowledge', async () => {
  const pending = fixture({ observation: { ...purchase, purchaseStateContext: { purchaseState: 'PENDING' } }, apply: 'PENDING' });
  assert.deepEqual(await pending.run(), { state: 'PENDING' });
  assert.deepEqual(pending.calls, [['apply', 'PENDING', 'mock_binding', 3], ['reschedule', time + 10000, false]]);
  const invalid = fixture({ observation: { ...purchase, testPurchaseContext: undefined } });
  assert.deepEqual(await invalid.run(), { state: 'REAL_STAGE_PURCHASE' });
  assert.deepEqual(invalid.calls, [['incident', 'REAL_STAGE_PURCHASE'], ['reschedule', time + 30000, true]]);
});

test('a newer event observed during completion leaves work queued for another read', async () => {
  const f = fixture({ completes: false });
  assert.deepEqual(await f.run(), { state: 'RETRY' });
  assert.deepEqual(f.calls.at(-1), ['reschedule', time + 30000, true]);
});

test('unrecognized acknowledgement state never completes a purchase', async () => {
  const f = fixture({ ackOutcome: 'UNRECOGNIZED' });
  assert.deepEqual(await f.run(), { state: 'RETRY' });
  assert.ok(!f.calls.some(([name]) => name === 'complete'));
});

test('terminal receipt settles acknowledged evidence without issuing another ACK', async () => {
  const observation = {
    ...purchase, purchaseStateContext: { purchaseState: 'CANCELLED' },
    acknowledgementState: 'ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED'
  };
  const f = fixture({ observation, apply: 'TERMINAL', previousAck: 'in-flight' });
  assert.deepEqual(await f.run(), { state: 'COMPLETE' });
  assert.deepEqual(f.calls, [['apply', 'CANCELLED', 'mock_binding', 3], ['finish', 'CONFIRMED'], ['complete']]);

  const ambiguous = fixture({
    observation: { ...observation, acknowledgementState: undefined }, apply: 'TERMINAL', previousAck: 'in-flight'
  });
  assert.deepEqual(await ambiguous.run(), { state: 'RETRY' });
  assert.deepEqual(ambiguous.calls, [['apply', 'CANCELLED', 'mock_binding', 3], ['reschedule', time + 30000, true]]);

  const ineligible = fixture({ apply: 'ACCOUNT_INACTIVE', previousAck: 'in-flight', ackOutcome: 'NOT_ELIGIBLE' });
  assert.deepEqual(await ineligible.run(), { state: 'SUPPORT_REQUIRED', reason: 'ACCOUNT_INACTIVE' });
  assert.deepEqual(ineligible.calls, [
    ['apply', 'PURCHASED', 'mock_binding', 3], ['finish', 'NOT_ACKNOWLEDGED'], ['incident', 'ACCOUNT_INACTIVE'], ['reschedule', time + 30000, true]
  ]);
});

test('verified void settles the original receipt without a purchase read or new ACK', async () => {
  const f = fixture({ verifiedVoid: true });
  assert.deepEqual(await f.run(), { state: 'COMPLETE' });
  assert.deepEqual(f.calls, [['verified-void'], ['complete']]);
});

test('verified void completes when token decryption fails unless ACK recovery needs a provider read', async () => {
  const f = fixture({
    verifiedVoid: true,
    decrypt: () => { throw new Error('play_support_token_unavailable'); }
  });
  assert.deepEqual(await f.run(), { state: 'COMPLETE' });
  assert.deepEqual(f.calls, [['verified-void'], ['complete']]);

  const uncertain = fixture({
    verifiedVoid: true,
    ackUncertain: true,
    decrypt: () => { throw new Error('play_support_token_unavailable'); }
  });
  assert.deepEqual(await uncertain.run(), { state: 'RETRY', reason: 'token_key_unavailable' });
  assert.deepEqual(uncertain.calls, [['verified-void'], ['reschedule', time + 30000, true]]);
});

test('non-void claim with an undecryptable envelope reschedules RETRY with token_key_unavailable', async () => {
  const f = fixture({
    decrypt: () => { throw new Error('play_support_token_unavailable'); }
  });
  assert.deepEqual(await f.run(), { state: 'RETRY', reason: 'token_key_unavailable' });
  assert.deepEqual(f.calls, [['reschedule', time + 30000, true]]);
});

test('verified void with an uncertain ACK re-reads the provider and sends no new ACK', async () => {
  const reads = [];
  const f = fixture({ verifiedVoid: true, ackUncertain: true, onRead: readToken => reads.push(readToken) });
  await f.run();
  assert.deepEqual(reads, [token], 'the decrypted token is used for exactly one provider read');
  assert.equal(f.calls[0][0], 'verified-void', 'the void is applied before the provider read');
  assert.equal(f.calls.some(c => c[0] === 'begin' || c[0] === 'provider-confirm'), false, 'no new ACK after a revocation');
  assert.equal(f.calls.some(c => c[0] === 'apply'), false, 'no purchase re-application after a verified void');
});
