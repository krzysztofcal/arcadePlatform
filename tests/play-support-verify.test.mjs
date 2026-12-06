import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createPlaySupportCapabilities } from '../netlify/functions/_shared/play-support-capability.mjs';
import { createPlaySupportTokenCodec } from '../netlify/functions/_shared/play-support-token.mjs';
import { createPlaySupportVerification } from '../netlify/functions/_shared/play-support-verify.mjs';

const user = '10000000-0000-0000-0000-000000000001';
const binding = 'a'.repeat(32);
const key = Buffer.alloc(32, 5);
const time = 1700000000000;
const purchase = {
  obfuscatedExternalAccountId: binding,
  testPurchaseContext: { fopType: 'TEST' },
  purchaseStateContext: { purchaseState: 'PURCHASED' },
  acknowledgementState: 'ACKNOWLEDGEMENT_STATE_PENDING',
  orderId: 'synthetic-order',
  productLineItem: [{ productId: 'supporter_gold', productOfferDetails: {
    quantity: 1, consumptionState: 'CONSUMPTION_STATE_YET_TO_BE_CONSUMED'
  } }]
};

function fixture(...observations) {
  const events = [];
  let claim;
  let granted = false;
  let health = true;
  let now = time;
  const codec = createPlaySupportTokenCodec({ activeVersion: 1, keys: new Map([[1, key]]) });
  const store = {
    enqueue: async (pkg, tokenHash, envelope, { realStageBinding }) => {
      events.push('queued');
      if (realStageBinding) events.push('REAL_STAGE_PURCHASE');
      claim = { envelope, tokenHash, generation: 1, failureCount: 0 };
      return true;
    },
    claim: async () => granted ? null : claim,
    recordIncident: async (_, reason) => { events.push(reason); return true; },
    applyPurchase: async observation => {
      assert.equal(observation.accountBinding, binding);
      events.push(observation.state);
      granted = observation.state === 'PURCHASED';
      return { receiptId: 'receipt', outcome: granted ? 'GRANTED' : 'PENDING' };
    },
    recoverAck: async () => null,
    beginAck: async () => { events.push('ack-attempt'); return 'attempt'; },
    finishAck: async () => 'CONFIRMED',
    complete: async () => true,
    reschedule: async () => { events.push('retry'); return true; }
  };
  const verification = createPlaySupportVerification({
    signingKey: key, now: () => now, codec, store,
    getActiveBinding: async userId => userId === user ? binding : null,
    allowSubmission: async (_, actual) => actual === binding,
    recoveryHealthy: async () => health,
    publisher: {
      readPurchase: async () => {
        events.push('read');
        return observations.shift() ?? purchase;
      },
      acknowledge: async () => {
        assert.equal(granted, true);
        events.push('ack');
      }
    }
  });
  return {
    events, verification,
    advance: ms => { now += ms; },
    stopRecovery: () => { health = false; },
    async submit(capability) {
      const response = await verification.submit(new Request('https://stage.example/verify', {
        method: 'POST', headers: { authorization: 'Bearer ' + capability },
        body: JSON.stringify({ token: 'synthetic-token' })
      }));
      assert.equal(await response.text(), '');
      return response.status;
    }
  };
}

test('restore is binding-scoped and replay does not grant or acknowledge again', async () => {
  const f = fixture();
  const bearer = await f.verification.issueRestore(user);
  assert.equal(await f.submit(bearer), 202);
  assert.equal(await f.submit(bearer), 202);
  assert.deepEqual(f.events, ['read', 'queued', 'read', 'PURCHASED', 'ack-attempt', 'ack', 'read', 'queued']);
  f.advance(60000);
  assert.equal(await f.submit(bearer), 401);
  assert.equal(await f.verification.issueRestore('10000000-0000-0000-0000-000000000002'), null);
});

test('foreign evidence is opaque and cannot enter or mutate the native purchase path', async () => {
  const foreign = { ...purchase, obfuscatedExternalAccountId: 'b'.repeat(32) };
  const f = fixture(foreign, purchase, foreign);
  const bearer = await f.verification.issueRestore(user);
  assert.equal(await f.submit(bearer), 202);
  assert.equal(await f.submit(bearer), 202);
  assert.deepEqual(f.events, ['read', 'read', 'queued', 'read', 'retry']);
});

test('a launch permit cannot attribute or submit an unrelated purchase update', async () => {
  const f = fixture();
  const capabilities = createPlaySupportCapabilities(key, () => time);
  const scope = { purpose: 'launch', binding, sku: 'supporter_gold', attempt: user };
  assert.equal(await f.submit(capabilities.issue(scope, time + 60000)), 401);
  assert.deepEqual(f.events, []);
  assert.equal(await f.submit(await f.verification.issueRestore(user)), 202);
  assert.deepEqual(f.events, ['read', 'queued', 'read', 'PURCHASED', 'ack-attempt', 'ack']);
});

test('pending submission persists without grant or ack and requires healthy recovery', async () => {
  const pending = { ...purchase, purchaseStateContext: { purchaseState: 'PENDING' } };
  const g = fixture(pending, pending, pending, pending);
  const restore = await g.verification.issueRestore(user);
  assert.equal(await g.submit(restore), 202);
  assert.deepEqual(g.events, ['read', 'queued', 'read', 'PENDING', 'retry']);
  g.stopRecovery();
  assert.equal(await g.submit(restore), 503);
  assert.deepEqual(g.events.slice(5), ['read', 'queued', 'read', 'PENDING', 'retry']);
  const alreadyPurchased = fixture();
  alreadyPurchased.stopRecovery();
  assert.equal(await alreadyPurchased.submit(await alreadyPurchased.verification.issueRestore(user)), 202);
  assert.ok(alreadyPurchased.events.includes('ack'));
});

test('an attributable real Stage purchase remains durable and receives no grant or ACK', async () => {
  const real = { ...purchase, testPurchaseContext: undefined };
  const f = fixture(real, real);
  const bearer = await f.verification.issueRestore(user);
  assert.equal(await f.submit(bearer), 503);
  assert.deepEqual(f.events, ['read', 'queued', 'REAL_STAGE_PURCHASE']);
});
