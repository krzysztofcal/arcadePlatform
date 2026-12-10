import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import { webcrypto } from 'node:crypto';

class ProfileEvent extends Event {
  constructor(type, { detail }) {
    super(type);
    this.detail = detail;
  }
}

const sourcePromise = readFile(new URL('../mobile/poker/support-billing.js', import.meta.url), 'utf8');

async function loadHarness({ session, purchaseImpl, restoreImpl, statusImpl, native = true, lobby = false, inviteEnv = {} }) {
  const source = await sourcePromise;
  const created = [];
  const listeners = {};
  const documentEvents = new EventTarget();
  const profileUpdates = [];
  documentEvents.addEventListener('profile:updated', (event) => profileUpdates.push(event.detail));
  const restoreCalls = [];
  const purchaseCalls = [];
  const statusCalls = [];
  let sessionCalls = 0;
  let authChange = null;
  const refreshes = [];
  const profile = { ownedSupporterBadges: ['silver', 'gold'], supporterBadge: 'gold' };
  function makeNode(tag) {
    const node = {
      tag, textContent: '', disabled: false, listeners: {}, children: [],
      focus() { this.focused = true; },
      showModal() { this.open = true; },
      close() { this.open = false; (this.listeners.close || []).forEach((fn) => fn.call(this)); },
      setAttribute(key, value) { this[key] = value; }, appendChild(child) { this.children.push(child); return child; },
      addEventListener(name, fn) { (this.listeners[name] ||= []).push(fn); }
    };
    node.remove = () => created.splice(created.indexOf(node), 1);
    created.push(node);
    return node;
  }
  const billing = {
    addListener(event, fn) {
      listeners[event] = fn;
      return Promise.resolve({ remove: async () => { delete listeners[event]; } });
    },
    async setSupportAccount() {},
    async getSupportProducts() {
      return {
        products: [
          { sku: 'supporter_bronze', price: '4.99 PLN' },
          { sku: 'supporter_silver', price: '19.99 PLN' },
          { sku: 'supporter_gold', price: '29.99 PLN' }
        ]
      };
    },
    getSupportStatus(input) {
      statusCalls.push(input);
      return statusImpl ? statusImpl(input) : Promise.resolve({ state: 'available' });
    },
    startSupportPurchase(input) { purchaseCalls.push(input); return purchaseImpl(input); },
    restoreSupportPurchases(input) { restoreCalls.push(input); return restoreImpl(input); }
  };
  const window = {
    location: { pathname: lobby ? '/poker/' : '/account.html' },
    ProfileClient: {
      async getMe(force) { if (force) refreshes.push(force); return profile; },
      supporterCollection(p) { return p && { owned: p.ownedSupporterBadges, equipped: p.supporterBadge }; }
    },
    I18N: { t: (key) => ({ supporterBuy: 'Buy', supporter_bronze: 'Bronze', supporterOwned: 'Owned', supporterEquipped: 'Equipped' })[key] || key },
    Capacitor: native && { isPluginAvailable: (name) => name === 'PokerSupportBilling', Plugins: { PokerSupportBilling: billing } },
    SupabaseAuth: {
      onAuthChange(fn) { authChange = fn; },
      getClient() { return { auth: { async getSession() { sessionCalls++; return { data: { session }, error: null }; } } }; }
    },
    MobilePoker: {},
    ...inviteEnv.window,
    addEventListener() {}
  };
  const document = {
    createElement: makeNode,
    querySelector: () => null,
    body: makeNode('body'),
    addEventListener: documentEvents.addEventListener.bind(documentEvents),
    dispatchEvent: documentEvents.dispatchEvent.bind(documentEvents)
  };
  vm.runInNewContext(source, { window, document, CustomEvent: ProfileEvent, TextEncoder, Date: inviteEnv.Date || Date });
  await new Promise((resolve) => setTimeout(resolve, 0));
  return {
    listeners, restoreCalls, purchaseCalls, statusCalls, refreshes, profileUpdates,
    shop: window.SupporterShop, makeNode, created,
    getSessionCalls: () => sessionCalls,
    emitAuthChange: (event, user) => authChange(event, user),
    buttons: () => created.filter((n) => n.type === 'button' && !n.hidden)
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

  const opener = h.makeNode('button');
  h.shop.bind(opener);
  opener.listeners.click[0]();
  await new Promise((resolve) => setTimeout(resolve, 0));
  const bronzeBtn = h.buttons().find((b) => (b['aria-label'] || '').includes('Bronze'));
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

test('both shop entry points open and close a preview without checkout when billing is absent', async () => {
  for (const lobby of [false, true]) {
    const h = await loadHarness({ native: false, lobby });
    const opener = h.makeNode('button');
    opener.hidden = true;
    h.shop.bind(opener);
    assert.equal(opener.hidden, false);
    opener.listeners.click[0]();
    const dialog = h.created.find((node) => node.tag === 'dialog');
    assert.equal(dialog.open, true);
    assert.equal(h.created.filter((node) => node.tag === 'img').length, 3);
    assert.deepEqual(h.buttons().map((node) => node.textContent), ['supporterShopClose']);
    dialog.listeners.cancel[0]({ preventDefault() {} });
    assert.equal(dialog.open, false);
    assert.equal(opener.focused, true);
  }
});

test('native catalog maps Buy, Owned and Equipped and refreshes the profile once on submission', async () => {
  const h = await loadHarness({
    session: { user: { id: 'owner' }, access_token: 'jwt' },
    purchaseImpl: async () => ({ state: 'submitted' }),
    restoreImpl: async ({ pendingOnly }) => ({ state: pendingOnly ? 'no_purchases' : 'restore_checked' })
  });
  const opener = h.makeNode('button');
  h.shop.bind(opener);
  opener.listeners.click[0]();
  await new Promise((resolve) => setTimeout(resolve, 0));
  const tierRows = h.created.filter((node) => node.className === 'supporter-badges__tier');
  assert.equal(tierRows.length, 3);
  for (const [index, expectedPrice, expectedHidden] of [[0, '4.99 PLN', false], [1, '19.99 PLN', true], [2, '29.99 PLN', true]]) {
    const [, , , priceEl, buyBtn] = tierRows[index].children;
    assert.equal(priceEl.textContent, expectedPrice);
    assert.equal(buyBtn.hidden, expectedHidden);
    assert.equal(buyBtn.textContent, 'Buy');
    assert.doesNotMatch(buyBtn.textContent, /PLN/);
    assert.ok((buyBtn['aria-label'] || '').includes(expectedPrice));
  }
  const buy = h.buttons().find((node) => (node['aria-label'] || '').includes('Bronze'));
  assert.ok(buy);
  assert.equal(buy.textContent, 'Buy');
  assert.ok((buy['aria-label'] || '').includes('4.99 PLN'));
  assert.ok(h.created.some((node) => node.textContent === 'Owned'));
  assert.ok(h.created.some((node) => node.textContent === 'Equipped'));
  await buy.listeners.click[0]();
  assert.equal(h.purchaseCalls.length, 1);
  assert.equal(h.refreshes.length, 1);
  assert.equal(h.profileUpdates.length, 1);
  const restore = h.buttons().find((node) => node.textContent === 'supporterShopRestore');
  await restore.listeners.click[0]();
  assert.equal(h.refreshes.length, 2);
  assert.equal(h.profileUpdates.length, 2);
});

test('supporter invitation requires three UTC days and respects the snooze and permanent opt-out', async () => {
  const values = new Map();
  let time = Date.UTC(2026, 0, 1, 12);
  const localStorage = { getItem: key => values.get(key), setItem: (key, value) => values.set(key, value) };
  const inviteEnv = { Date: { now: () => time }, window: { localStorage, crypto: webcrypto } };
  const config = { session: null, inviteEnv };
  const h = await loadHarness(config);
  const context = { id: 'test-account', profile: null, atRest: true };
  h.shop.bind(h.makeNode('button'), () => context);
  const day = 86400000;
  const prompt = () => h.created.find(node => node.id === 'supporterInviteDialog' && node.open);
  const check = () => h.shop.considerInvite();
  await check();
  assert.equal(prompt(), undefined);
  context.profile = { ownedSupporterBadges: [] };
  await check();
  await check();
  assert.equal(prompt(), undefined);
  time += 2 * day;
  await check();
  assert.equal(prompt(), undefined);
  time += day;
  context.profile.ownedSupporterBadges.push('bronze');
  await check();
  assert.equal(prompt(), undefined);
  context.profile.ownedSupporterBadges = [];
  context.atRest = false;
  await check();
  assert.equal(prompt(), undefined);
  context.atRest = true;
  await check();
  assert.ok(prompt());
  const reload = await loadHarness(config);
  reload.shop.bind(reload.makeNode('button'), () => context);
  await reload.shop.considerInvite();
  assert.ok(!reload.created.some(node => node.id === 'supporterInviteDialog'));
  const choose = key => h.buttons().find(node => node.textContent === key).listeners.click[0]();
  choose('supporterInviteLater');
  await check();
  assert.equal(prompt(), undefined);
  time += 14 * day - 1;
  await check();
  assert.equal(prompt(), undefined);
  time += 1;
  await check();
  assert.ok(prompt());
  choose('supporterInviteNever');
  time += 100 * day;
  await check();
  assert.equal(prompt(), undefined);
  assert.ok([...values.keys()].every(key => !key.includes(context.id)));

  await reload.shop.considerInvite();
  assert.ok(!reload.created.some(node => node.id === 'supporterInviteDialog'));

  values.clear();
  const absent = await loadHarness({ ...config, native: false });
  absent.shop.bind(absent.makeNode('button'), () => context);
  for (let visit = 0; visit < 3; visit++, time += day) await absent.shop.considerInvite();
  assert.equal(values.size, 0);
  assert.ok(!absent.created.some(node => node.id === 'supporterInviteDialog'));
});

test('shop queries availability on every open: AVAILABLE enables Buy, disabled/invalid/error keeps Buy hidden, later open re-enables, restore stays independent', async () => {
  const session = { user: { id: '33333333-3333-3333-3333-333333333333' }, access_token: 'jwt-access-3' };
  const statusOutcomes = [
    async () => ({ state: 'checkout_disabled' }), // 403 SALES_DISABLED or empty/invalid 403
    async () => ({ state: 'unexpected' }),        // invalid non-AVAILABLE status
    async () => { throw new Error('network'); },  // network/plugin error
    async () => ({ state: 'available' })          // later open after backend activation
  ];
  let statusIndex = 0;
  const h = await loadHarness({
    session,
    statusImpl: () => statusOutcomes[statusIndex++](),
    purchaseImpl: async () => ({ state: 'checkout_disabled' }),
    restoreImpl: async ({ pendingOnly }) => ({ state: pendingOnly ? 'no_purchases' : 'restore_checked' })
  });
  h.restoreCalls.length = 0;
  const opener = h.makeNode('button');
  h.shop.bind(opener);
  const dialog = h.created.find((node) => node.tag === 'dialog');
  const statusNode = h.created.find((node) => node.role === 'status');
  const assertBuyDisabled = () => {
    const tierRows = h.created.filter((node) => node.className === 'supporter-badges__tier');
    assert.equal(tierRows.length, 3);
    for (const row of tierRows) {
      const [, , , , buyBtn] = row.children;
      assert.equal(buyBtn.hidden, true);
      assert.equal(buyBtn.disabled, true);
    }
    assert.equal(statusNode.textContent, 'supporterShop_checkout_disabled');
    assert.ok(h.created.some((node) => node.textContent === 'Owned'));
    assert.ok(h.created.some((node) => node.textContent === 'Equipped'));
  };

  // Opens 1-3: SALES_DISABLED, invalid status, and error keep Buy disabled with neutral message.
  for (let i = 0; i < 3; i++) {
    opener.listeners.click[0]();
    await new Promise((resolve) => setTimeout(resolve, 0));
    assert.equal(h.statusCalls.length, i + 1);
    assertBuyDisabled();
    dialog.close();
  }

  // Open 4: AVAILABLE re-enables Buy buttons (no sticky session-level disable).
  opener.listeners.click[0]();
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(h.statusCalls.length, 4);
  const buyBronze = h.buttons().find((node) => (node['aria-label'] || '').includes('Bronze'));
  assert.ok(buyBronze);
  assert.equal(statusNode.textContent, '');

  // If begin still refuses server-side after AVAILABLE, that open disables Buy buttons cleanly.
  await buyBronze.listeners.click[0]();
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(h.purchaseCalls.length, 1);
  assertBuyDisabled();

  // Restore and late-purchase recovery stay independent while checkout is disabled.
  const disabled = await loadHarness({
    session,
    statusImpl: async () => ({ state: 'checkout_disabled' }),
    purchaseImpl: async () => ({ state: 'checkout_disabled' }),
    restoreImpl: async ({ pendingOnly }) => ({ state: pendingOnly ? 'no_purchases' : 'restore_checked' })
  });
  disabled.restoreCalls.length = 0;
  const disabledOpener = disabled.makeNode('button');
  disabled.shop.bind(disabledOpener);
  disabledOpener.listeners.click[0]();
  await new Promise((resolve) => setTimeout(resolve, 0));
  const restore = disabled.buttons().find((node) => node.textContent === 'supporterShopRestore');
  assert.ok(restore && !restore.disabled);
  await restore.listeners.click[0]();
  assert.equal(disabled.restoreCalls.length, 1);
  assert.equal(disabled.restoreCalls[0].pendingOnly, false);
  disabled.listeners.supportResume({});
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(disabled.restoreCalls.length, 2);
  assert.equal(disabled.restoreCalls[1].pendingOnly, true);
  assert.equal(disabled.buttons().some((node) => node.textContent === 'Buy'), false);
});

test('repeated same-user auth events do not re-query status, and stale begin refusal from an older open does not disable a newer open', async () => {
  const session = { user: { id: '44444444-4444-4444-4444-444444444444' }, access_token: 'jwt-access-4' };
  let finishStaleBegin;
  const h = await loadHarness({
    session,
    statusImpl: async () => ({ state: 'available' }),
    purchaseImpl: () => new Promise((resolve) => { finishStaleBegin = resolve; }),
    restoreImpl: async ({ pendingOnly }) => ({ state: pendingOnly ? 'no_purchases' : 'restore_checked' })
  });
  const opener = h.makeNode('button');
  h.shop.bind(opener);
  const dialog = h.created.find((node) => node.tag === 'dialog');
  const statusNode = h.created.find((node) => node.role === 'status');

  // Open 1: queries status once. Same-user auth events do NOT re-query status.
  opener.listeners.click[0]();
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(h.statusCalls.length, 1);
  h.emitAuthChange('TOKEN_REFRESHED', session.user);
  h.emitAuthChange('SIGNED_IN', session.user);
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(h.statusCalls.length, 1);

  // Account sign-out then sign-in while dialog is open DOES re-query status.
  h.emitAuthChange('SIGNED_OUT', null);
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(h.statusCalls.length, 1);
  h.emitAuthChange('SIGNED_IN', session.user);
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(h.statusCalls.length, 2);

  // Start begin on Open 1, close and reopen (Open 2 gets AVAILABLE), then resolve stale Open 1 refusal.
  const buyBronze1 = h.buttons().find((node) => (node['aria-label'] || '').includes('Bronze'));
  assert.ok(buyBronze1);
  buyBronze1.listeners.click[0]();
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(h.purchaseCalls.length, 1);

  dialog.close();
  opener.listeners.click[0]();
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(h.statusCalls.length, 3);

  finishStaleBegin({ state: 'checkout_disabled' });
  await new Promise((resolve) => setTimeout(resolve, 0));

  // Newer Open 2 remains AVAILABLE, no checkout_disabled message, and busy lock is released.
  const buyBronze2 = h.buttons().find((node) => (node['aria-label'] || '').includes('Bronze'));
  assert.ok(buyBronze2 && !buyBronze2.disabled);
  assert.equal(statusNode.textContent, '');
  const restore = h.buttons().find((node) => node.textContent === 'supporterShopRestore');
  assert.ok(restore && !restore.disabled);
});
