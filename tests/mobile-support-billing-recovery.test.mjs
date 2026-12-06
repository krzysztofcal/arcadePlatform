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
  let finishRestore = null;
  const h = await loadHarness({
    session,
    purchaseImpl: () => new Promise((resolve) => { finishPurchase = resolve; }),
    restoreImpl: () => finishRestore
      ? new Promise((resolve) => { finishRestore.resolve = resolve; })
      : Promise.resolve({ state: 'no_purchases' })
  });
  assert.equal(typeof h.listeners.supportResume, 'function');
  assert.equal(h.restoreCalls.length, 1);
  h.restoreCalls.length = 0;

  await h.buttons()[0].listeners.click[0]();
  const bronzeBtn = h.buttons().find((b) => b.textContent.includes('Bronze'));
  assert.ok(bronzeBtn);
  bronzeBtn.listeners.click[0]();
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(h.purchaseCalls.length, 1);

  // (b1) Resume while purchase is pending does not start a second call
  h.listeners.supportResume({});
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(h.restoreCalls.length, 0);

  // (a) Purchase resolves restore_required (e.g. 120s timeout while sheet open), then resume recovers once
  finishPurchase({ state: 'restore_required' });
  await new Promise((resolve) => setTimeout(resolve, 0));
  finishRestore = {};
  h.listeners.supportResume({});
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(h.restoreCalls.length, 1);
  assert.deepEqual({ ...h.restoreCalls[0] }, {
    account: session.user.id, accessToken: session.access_token, pendingOnly: true
  });

  // (b2) Resume while restore is pending does not start a second call
  h.listeners.supportResume({});
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(h.restoreCalls.length, 1);
  finishRestore.resolve({ state: 'restore_checked' });
  await new Promise((resolve) => setTimeout(resolve, 0));

  // (c) Resume after sign-out (accountBlocked) makes no call
  const sessionCallsBefore = h.getSessionCalls();
  h.emitAuthChange('SIGNED_OUT', null);
  h.listeners.supportResume({});
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(h.restoreCalls.length, 1);
  assert.equal(h.getSessionCalls(), sessionCallsBefore);
});
