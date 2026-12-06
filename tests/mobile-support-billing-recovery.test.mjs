import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const sourcePromise = readFile(new URL('../mobile/poker/support-billing.js', import.meta.url), 'utf8');

async function loadHarness({ session, purchaseImpl, restoreImpl }) {
  const source = await sourcePromise;
  const created = [];
  const listeners = {};
  const restoreCalls = [];
  const purchaseCalls = [];
  let sessionCalls = 0;
  let authChange = null;
  function makeNode() {
    const node = {
      textContent: '', disabled: false, listeners: {},
      setAttribute() {}, insertAdjacentElement() {}, appendChild() {}, append() {}, remove() {},
      addEventListener(name, fn) { (this.listeners[name] ||= []).push(fn); }
    };
    created.push(node);
    return node;
  }
  const statusAnchor = makeNode();
  const billing = {
    addListener(event, fn) {
      listeners[event] = fn;
      return Promise.resolve({ remove: async () => { delete listeners[event]; } });
    },
    async setSupportAccount() {},
    async getSupportProducts() { return { products: [{ sku: 'supporter_bronze', price: '4.99 PLN' }] }; },
    startSupportPurchase(input) { purchaseCalls.push(input); return purchaseImpl(input); },
    restoreSupportPurchases(input) { restoreCalls.push(input); return restoreImpl(input); }
  };
  const window = {
    Capacitor: { isPluginAvailable: (name) => name === 'PokerSupportBilling', Plugins: { PokerSupportBilling: billing } },
    SupabaseAuth: {
      onAuthChange(fn) { authChange = fn; },
      getClient() { return { auth: { async getSession() { sessionCalls++; return { data: { session }, error: null }; } } }; }
    },
    MobilePoker: {},
    addEventListener() {}
  };
  const document = {
    documentElement: { lang: 'en' },
    getElementById: (id) => (id === 'accountStatus' ? statusAnchor : null),
    createElement: makeNode
  };
  vm.runInNewContext(source, { window, document });
  await new Promise((resolve) => setTimeout(resolve, 0));
  return {
    listeners, restoreCalls, purchaseCalls,
    getSessionCalls: () => sessionCalls,
    emitAuthChange: (event, user) => authChange(event, user),
    buttons: () => created.filter((n) => n.type === 'button')
  };
}

test('support-billing recovery on resume after restore_required, while busy, and after sign-out', async () => {
  const session = { user: { id: '11111111-1111-1111-1111-111111111111' }, access_token: 'jwt-access-1' };
  let finishPurchase;
  const h = await loadHarness({
    session,
    purchaseImpl: () => new Promise((resolve) => { finishPurchase = resolve; }),
    restoreImpl: async () => ({ state: 'no_purchases' })
  });
  assert.equal(typeof h.listeners.supportResume, 'function');
  assert.equal(h.restoreCalls.length, 1);
  h.restoreCalls.length = 0;

  await h.buttons()[0].listeners.click[0]();
  const bronzeBtn = h.buttons().find((b) => b.textContent.includes('Bronze'));
  assert.ok(bronzeBtn);

  // (a) Purchase resolves restore_required (e.g. 120s timeout while sheet open), then resume recovers once
  bronzeBtn.listeners.click[0]();
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(h.purchaseCalls.length, 1);
  finishPurchase({ state: 'restore_required' });
  await new Promise((resolve) => setTimeout(resolve, 0));
  h.listeners.supportResume({});
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(h.restoreCalls.length, 1);
  assert.deepEqual({ ...h.restoreCalls[0] }, {
    account: session.user.id, accessToken: session.access_token, pendingOnly: true
  });

  // (b) Resume while a purchase call is still pending does not start a second concurrent call
  bronzeBtn.listeners.click[0]();
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(h.purchaseCalls.length, 2);
  h.listeners.supportResume({});
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(h.restoreCalls.length, 1);
  finishPurchase({ state: 'restore_required' });
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(h.restoreCalls.length, 2);

  // (c) Resume after sign-out (accountBlocked) makes no call
  const sessionCallsBefore = h.getSessionCalls();
  h.emitAuthChange('SIGNED_OUT', null);
  h.listeners.supportResume({});
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(h.restoreCalls.length, 2);
  assert.equal(h.getSessionCalls(), sessionCallsBefore);
});

test('queued recovery runs once after pending restore completes, and never after sign-out', async () => {
  const session = { user: { id: '22222222-2222-2222-2222-222222222222' }, access_token: 'jwt-access-2' };
  let finishRestore;
  const h = await loadHarness({
    session,
    purchaseImpl: async () => ({ state: 'submitted' }),
    restoreImpl: () => new Promise((resolve) => { finishRestore = resolve; })
  });
  assert.equal(h.restoreCalls.length, 1);

  // (d) Recovery event during pending restore runs exactly one follow-up pendingOnly restore
  h.listeners.supportResume({});
  h.listeners.supportResume({});
  assert.equal(h.restoreCalls.length, 1);
  finishRestore({ state: 'no_purchases' });
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(h.restoreCalls.length, 2);
  assert.deepEqual({ ...h.restoreCalls[1] }, {
    account: session.user.id, accessToken: session.access_token, pendingOnly: true
  });

  // (e) Queued recovery followed by sign-out never runs, even after re-sign-in
  h.listeners.supportResume({});
  h.emitAuthChange('SIGNED_OUT', null);
  finishRestore({ state: 'no_purchases' });
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(h.restoreCalls.length, 2);
  h.emitAuthChange('SIGNED_IN', session.user);
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(h.restoreCalls.length, 2);
});
