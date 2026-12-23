import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { parse } from 'acorn';

function loadI18n(lang = 'pl'){
  const source = fs.readFileSync(path.join(process.cwd(), 'js', 'i18n.js'), 'utf8');
  const listeners = {};
  const sandbox = {
    window: {},
    document: {
      readyState: 'complete',
      documentElement: { lang },
      addEventListener(type, fn){ listeners[type] = listeners[type] || []; listeners[type].push(fn); },
      querySelectorAll: () => [],
      dispatchEvent(event){
        (listeners[event.type || event.name] || []).forEach((fn) => fn(event));
      }
    },
    navigator: { language: lang === 'pl' ? 'pl-PL' : 'en-US' },
    location: {
      search: `?lang=${lang}`,
      hash: '',
      href: `https://example.com/poker/table-v2.html?lang=${lang}`,
      pathname: '/poker/table-v2.html',
      assign(){}
    },
    history: { replaceState(){} },
    localStorage: { getItem: () => lang, setItem(){} },
    URL,
    URLSearchParams,
    CustomEvent: function CustomEvent(name, init){ this.type = name; this.name = name; this.detail = init && init.detail; },
    requestAnimationFrame: (fn) => fn()
  };
  sandbox.window.document = sandbox.document;
  sandbox.window.navigator = sandbox.navigator;
  sandbox.window.location = sandbox.location;
  sandbox.window.history = sandbox.history;
  sandbox.window.localStorage = sandbox.localStorage;
  sandbox.window.URL = URL;
  sandbox.window.URLSearchParams = URLSearchParams;
  sandbox.window.CustomEvent = sandbox.CustomEvent;
  sandbox.window.requestAnimationFrame = sandbox.requestAnimationFrame;
  vm.createContext(sandbox);
  vm.runInContext(source, sandbox, { filename: 'js/i18n.js' });
  return sandbox.window.I18N;
}

function makeElement(id){
  const style = {
    setProperty(name, value){ this[name] = String(value); },
    getPropertyValue(name){ return this[name] || ''; },
    removeProperty(name){ delete this[name]; }
  };
  const element = {
    id,
    hidden: false,
    disabled: false,
    checked: false,
    textContent: '',
    value: '',
    type: '',
    title: '',
    className: '',
    dataset: {},
    style,
    children: [],
    parentNode: null,
    attributes: {},
    _listeners: {},
    appendChild(child){ if (child.parentNode) child.parentNode.removeChild(child); child.parentNode = this; this.children.push(child); return child; },
    removeChild(child){ this.children = this.children.filter((it) => it !== child); child.parentNode = null; },
    replaceChild(next, prev){
      const idx = this.children.indexOf(prev);
      if (idx !== -1){ prev.parentNode = null; next.parentNode = this; this.children[idx] = next; }
    },
    remove(){ if (this.parentNode) this.parentNode.removeChild(this); },
    closest(){ return null; },
    contains(target){ return target === this || this.children.some((c) => c.contains(target)); },
    addEventListener(type, fn){ this._listeners[type] = this._listeners[type] || []; this._listeners[type].push(fn); },
    getBoundingClientRect(){ return { left: 0, top: 0, width: 320, height: 640, right: 320, bottom: 640 }; },
    setAttribute(name, value){
      this.attributes[name] = String(value);
      if (name === 'title') this.title = String(value);
    },
    getAttribute(name){ return Object.prototype.hasOwnProperty.call(this.attributes, name) ? this.attributes[name] : null; },
    removeAttribute(name){
      delete this.attributes[name];
      if (name === 'title') this.title = '';
    },
    hasAttribute(name){ return Object.prototype.hasOwnProperty.call(this.attributes, name); },
    querySelector(selector){
      const attrMatch = selector.match(/^\[([^=]+)="([^"]+)"\]$/);
      if (attrMatch){
        const [, attr, val] = attrMatch;
        const prop = attr.startsWith('data-') ? attr.slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase()) : null;
        return this.children.find((c) => c.getAttribute(attr) === val || (prop && String(c.dataset[prop]) === val)) || null;
      }
      if (selector === 'button') return this.children.find((c) => c.id === 'button') || this.children[0] || null;
      return null;
    },
    querySelectorAll(){ return []; },
    focus(){},
    click(){
      if (this.disabled) return;
      if (this.type === 'checkbox') this.checked = !this.checked;
      (this._listeners.click || []).forEach((fn) => fn({ preventDefault(){}, stopPropagation(){}, target: this }));
      if (this.type === 'checkbox') (this._listeners.change || []).forEach((fn) => fn({ preventDefault(){}, stopPropagation(){}, target: this }));
    }
  };
  element.classList = {
    add(...names){
      const cur = String(element.className || '').split(/\s+/).filter(Boolean);
      names.forEach((n) => { if (n && !cur.includes(n)) cur.push(n); });
      element.className = cur.join(' ');
    },
    remove(...names){
      const rm = new Set(names.filter(Boolean));
      element.className = String(element.className || '').split(/\s+/).filter((n) => n && !rm.has(n)).join(' ');
    },
    contains(name){ return String(element.className || '').split(/\s+/).includes(name); },
    toggle(name, force){
      const has = this.contains(name);
      const next = force === undefined ? !has : Boolean(force);
      if (next) this.add(name); else this.remove(name);
      return next;
    }
  };
  Object.defineProperty(element, 'firstChild', { get(){ return this.children[0] || null; } });
  Object.defineProperty(element, 'lastChild', { get(){ return this.children[this.children.length - 1] || null; } });
  let innerHTML = '';
  Object.defineProperty(element, 'innerHTML', {
    get(){ return innerHTML; },
    set(value){
      innerHTML = String(value == null ? '' : value);
      if (innerHTML === '') this.children = [];
    }
  });
  return element;
}

function descendants(node){
  return (node?.children || []).flatMap((child) => [child, ...descendants(child)]);
}

function createPokerI18nHarness(options = {}){
  const source = fs.readFileSync(path.join(process.cwd(), 'poker', 'poker-v2.js'), 'utf8');
  const i18nSource = fs.readFileSync(path.join(process.cwd(), 'js', 'i18n.js'), 'utf8');
  const initialLang = options.lang || 'pl';
  const elements = {};
  [
    'pokerAccountHud', 'pokerV2AutoRebuyBalanceToast',
    'pokerMenuToggle', 'pokerMenuPanel', 'pokerLobbyLink', 'pokerMenuLeave', 'pokerMenuSettings', 'pokerMenuSignIn', 'pokerMenuGuestInfo',
    'pokerSocialSettingsPanel', 'pokerSocialSettingsClose',
    'pokerReactionBubblesPreference', 'pokerReactionHistoryPreference', 'pokerBotReactionsPreference', 'pokerCelebrationsPreference', 'pokerCelebrationsPreferenceLabel',
    'pokerAutoRebuyPreference', 'pokerAutoRebuyPreferenceWrap', 'pokerAutoRebuyPreferenceHint', 'pokerAutoRebuyPreferenceLabel',
    'pokerCardFxLayer', 'pokerRoomDealer', 'pokerSeatLayer', 'pokerSeatNameLayer', 'pokerSeatTransientLayer', 'pokerSeatChipLayer', 'pokerChipFxLayer', 'pokerReactionLayer', 'pokerPotPill', 'pokerPotChipStack', 'pokerCommunityCards', 'pokerDealerChip',
    'pokerHeroCards', 'pokerV2LiveStatus', 'pokerV2TableMeta', 'pokerV2TurnText', 'pokerRoomEvent', 'pokerRoomStatus',
    'pokerV2StackText', 'pokerV2ErrorText', 'pokerLiveNotice', 'pokerV2ViewOnlyNotice', 'pokerV2SeatNo',
    'pokerV2BuyIn', 'pokerV2JoinBtn', 'pokerV2StartBtn', 'pokerV2LeaveConfirmModal', 'pokerV2LeaveConfirmYes', 'pokerV2LeaveConfirmCancel',
    'pokerV2AutoRebuyConfirmModal', 'pokerV2AutoRebuyConfirmTitle', 'pokerV2AutoRebuyConfirmCopy', 'pokerV2AutoRebuyConfirmYes', 'pokerV2AutoRebuyConfirmCancel',
    'pokerV2ReactionControl', 'pokerV2ReactionBtn', 'pokerV2ReactionMenu',
    'pokerReactionHistory', 'pokerReactionHistoryToggle', 'pokerReactionHistoryCount', 'pokerReactionHistoryPanel', 'pokerReactionHistoryList',
    'pokerHandInfoToggle', 'pokerHandInfoPanel', 'pokerHandInfoClose',
    'pokerHandHistoryToggle', 'pokerHandHistoryPanel', 'pokerHandHistoryClose', 'pokerHandHistoryList', 'pokerHandHistoryEmpty',
    'pokerGiftShopButton', 'pokerGiftShop', 'pokerGiftSelect', 'pokerGiftRecipient', 'pokerGiftSend', 'pokerGiftMessage', 'pokerGiftClose', 'pokerGiftNotice',
    'pokerGuestInvite', 'pokerGuestInviteCopy', 'pokerGuestSignIn',
    'pokerV2RebuyPanel', 'pokerV2RebuyTitle', 'pokerV2RebuyCopy', 'pokerV2RebuyBalance', 'pokerV2RebuyBtn', 'pokerV2RebuyLobbyBtn', 'pokerV2RebuyWatchBtn', 'pokerV2RebuyAccountLink',
    'pokerV2ClosedTableModal', 'pokerV2ClosedTableTitle', 'pokerV2ClosedTableCountdown',
    'pokerV2FoldBtn', 'pokerV2PrimaryBtn', 'pokerV2AmountBtn', 'pokerV2AllInBtn',
    'pokerV2FoldPreactionWrap', 'pokerV2FoldPreaction', 'pokerV2FoldPreactionText',
    'pokerV2PrimaryPreactionWrap', 'pokerV2PrimaryPreaction', 'pokerV2PrimaryPreactionText',
    'pokerV2AmountPreactionWrap', 'pokerV2AmountPreaction', 'pokerV2AmountPreactionText',
    'pokerV2AllInPreactionWrap', 'pokerV2AllInPreaction', 'pokerV2AllInPreactionText',
    'pokerV2AmountInput', 'pokerV2AmountInputWrap', 'pokerV2AmountValue',
    'pokerTableScreen', 'pokerCenterLayer', 'pokerBootSplash',
    'pokerSpectatorJoinIntro', 'pokerSpectatorJoinIntroBtn'
  ].forEach((id) => { elements[id] = makeElement(id); });
  elements.pokerLobbyLink.href = '/poker/';
  elements.pokerV2SeatNo.value = '1';
  elements.pokerV2BuyIn.value = '100';
  elements.pokerV2AmountInput.value = '20';
  elements.pokerV2FoldPreaction.type = 'checkbox';
  elements.pokerV2PrimaryPreaction.type = 'checkbox';
  elements.pokerV2AmountPreaction.type = 'checkbox';
  elements.pokerV2AllInPreaction.type = 'checkbox';
  elements.pokerV2FoldBtn.textContent = 'Fold';
  elements.pokerV2AllInBtn.textContent = 'All in';
  elements.pokerV2FoldPreactionText.textContent = 'Fold';
  elements.pokerV2AllInPreactionText.textContent = 'All in';
  elements.pokerV2LeaveConfirmModal.hidden = true;
  elements.pokerV2AutoRebuyConfirmModal.hidden = true;
  elements.pokerV2ClosedTableModal.hidden = true;
  elements.pokerV2RebuyPanel.hidden = true;
  elements.pokerHandHistoryPanel.hidden = true;
  elements.pokerHandInfoPanel.hidden = true;
  elements.pokerSocialSettingsPanel.hidden = true;
  elements.pokerGiftShop.hidden = true;
  elements.pokerMenuPanel.setAttribute('hidden', 'hidden');

  const documentEvents = {};
  const sessionStorageEntries = new Map();
  const localStorageEntries = new Map([['lang', initialLang]]);
  let createOptions = null;
  const wsClient = {
    _ready: false,
    start(){
      Promise.resolve().then(() => {
        if (createOptions && typeof createOptions.onStatus === 'function'){
          this._ready = true;
          createOptions.onStatus('auth_ok', { roomId: 'table-1' });
        }
      });
    },
    destroy(){ this._ready = false; },
    isReady(){ return this._ready; },
    sendJoin(payload){
      return typeof options.sendJoin === 'function' ? options.sendJoin(payload) : Promise.resolve({ ok: true, seatNo: 1 });
    },
    sendAct(){ return Promise.resolve({ ok: true }); },
    sendRebuy(){ return Promise.resolve({ ok: true, buyIn: 500 }); },
    sendLeave(){ return Promise.resolve({ ok: true }); },
    sendReaction(){ return Promise.resolve({ ok: true }); },
    requestGameplaySnapshot(){}
  };

  const token = 'aaa.' + Buffer.from(JSON.stringify({ sub: 'user-1' })).toString('base64') + '.zzz';
  const sandbox = {
    Image: class { set src(_v){} },
    window: {
      __RUNNING_POKER_UI_TESTS__: true,
      performance: { getEntriesByType: () => [{ type: 'navigate' }] },
      innerWidth: 320,
      innerHeight: 640,
      addEventListener(){},
      removeEventListener(){},
      location: {
        origin: 'https://local.test',
        href: `https://local.test/poker/table-v2.html?tableId=table-1&lang=${initialLang}`,
        pathname: '/poker/table-v2.html',
        search: options.search || `?tableId=table-1&lang=${initialLang}`,
        replace(url){ this.href = url; },
        assign(url){ this.href = url; }
      },
      history: { replaceState(){} },
      navigator: { language: initialLang === 'pl' ? 'pl-PL' : 'en-US' },
      KLog: { log(){} },
      SupabaseAuthBridge: { getAccessToken: async () => token },
      ChipsClient: options.chips || {
        fetchBalance: async () => ({ balance: 3000 }),
        fetchPokerProjection: async () => ({ inPoker: true, tables: [{ tableId: 'table-1', stack: 960 }] })
      },
      PokerWsClient: {
        create(opts){ createOptions = opts; return wsClient; }
      },
      matchMedia(){ return { matches: false, addEventListener(){} }; },
      getComputedStyle(node){ return node.style; },
      setInterval(){ return 1; },
      clearInterval(){},
      setTimeout(){ return 1; },
      clearTimeout(){},
      requestAnimationFrame: (fn) => fn(),
      URL,
      URLSearchParams,
      CustomEvent: function CustomEvent(name, init){ this.type = name; this.name = name; this.detail = init && init.detail; }
    },
    sessionStorage: {
      getItem: (k) => sessionStorageEntries.has(String(k)) ? sessionStorageEntries.get(String(k)) : null,
      setItem: (k, v) => sessionStorageEntries.set(String(k), String(v)),
      removeItem: (k) => sessionStorageEntries.delete(String(k)),
      clear: () => sessionStorageEntries.clear()
    },
    localStorage: {
      getItem: (k) => localStorageEntries.has(String(k)) ? localStorageEntries.get(String(k)) : null,
      setItem: (k, v) => localStorageEntries.set(String(k), String(v)),
      removeItem: (k) => localStorageEntries.delete(String(k)),
      clear: () => localStorageEntries.clear()
    },
    document: {
      readyState: 'loading',
      documentElement: { lang: initialLang },
      body: makeElement('body'),
      addEventListener(type, fn){ documentEvents[type] = documentEvents[type] || []; documentEvents[type].push(fn); },
      dispatchEvent(event){ (documentEvents[event.type || event.name] || []).forEach((fn) => fn(event)); },
      getElementById: (id) => elements[id] || null,
      querySelector(selector){
        if (selector === '.poker-scene') return elements.pokerTableScreen;
        if (selector === '.poker-center-layer') return elements.pokerCenterLayer;
        if (selector === '#pokerAutoRebuyPreferenceWrap label span') return elements.pokerAutoRebuyPreferenceLabel;
        return null;
      },
      querySelectorAll: () => [],
      createElement: (tag) => makeElement(tag)
    },
    URL,
    URLSearchParams,
    CustomEvent: function CustomEvent(name, init){ this.type = name; this.name = name; this.detail = init && init.detail; },
    fetch: async () => ({ ok: true, status: 200, json: async () => ({ tableAccess: { tableId: 'table-1', buyIn: 100, allowed: true, reason: 'available' } }) }),
    Date,
    atob: (v) => Buffer.from(String(v), 'base64').toString('binary'),
    Buffer,
    console
  };
  sandbox.window.document = sandbox.document;
  sandbox.window.fetch = sandbox.fetch;
  sandbox.window.sessionStorage = sandbox.sessionStorage;
  sandbox.window.localStorage = sandbox.localStorage;
  sandbox.navigator = sandbox.window.navigator;
  sandbox.location = sandbox.window.location;
  sandbox.history = sandbox.window.history;
  sandbox.requestAnimationFrame = sandbox.window.requestAnimationFrame;

  vm.createContext(sandbox);
  vm.runInContext(i18nSource, sandbox, { filename: 'js/i18n.js' });
  const closureEnd = source.lastIndexOf('})();');
  const instrumented = source.slice(0, closureEnd)
    + '\nwindow.__i18nTest = { notifyPreactionCancelled: notifyPreactionCancelled, openAutoRebuyConfirm: openAutoRebuyConfirm, openLeaveConfirm: openLeaveConfirm, startClosedTableRedirect: startClosedTableRedirect, buildHandHistoryEntry: buildHandHistoryEntry, recordHandHistory: recordHandHistory };\n'
    + source.slice(closureEnd);
  vm.runInContext(instrumented, sandbox, { filename: 'poker/poker-v2.js' });

  async function flush(){
    for (let i = 0; i < 12; i += 1) await Promise.resolve();
  }

  return {
    elements,
    documentElement: sandbox.document.documentElement,
    i18n: sandbox.window.I18N,
    testApi: sandbox.window.__i18nTest,
    getCreateOptions: () => createOptions,
    fireDomContentLoaded(){ (documentEvents.DOMContentLoaded || []).forEach((fn) => fn()); },
    flush
  };
}

test('(a) every t/tf key in poker-v2.js and data-i18n* attribute in table-v2.html exists in js/i18n.js with non-empty en and pl', () => {
  const pokerSource = fs.readFileSync(path.join(process.cwd(), 'poker', 'poker-v2.js'), 'utf8');
  const htmlSource = fs.readFileSync(path.join(process.cwd(), 'poker', 'table-v2.html'), 'utf8');

  const keys = new Set();
  for (const match of htmlSource.matchAll(/data-i18n(?:-[a-z]+)?="([^"]+)"/g)){
    keys.add(match[1]);
  }

  const ast = parse(pokerSource, { ecmaVersion: 'latest' });
  function visit(node){
    if (!node || typeof node !== 'object') return;
    if (node.type === 'CallExpression' && node.callee.type === 'Identifier' && (node.callee.name === 't' || node.callee.name === 'tf')){
      const first = node.arguments[0];
      if (first && first.type === 'Literal' && typeof first.value === 'string'){
        keys.add(first.value);
      }
    }
    for (const val of Object.values(node)){
      if (Array.isArray(val)) val.forEach(visit);
      else if (val && typeof val === 'object') visit(val);
    }
  }
  visit(ast);

  // Dynamic prefixes used in poker-v2.js
  for (const giftKey of ['coffee', 'beer', 'whisky', 'pizza', 'cake', 'diamond']) keys.add(`pokerGift_${giftKey}`);
  for (const msgKey of ['pokerGiftInsufficient', 'pokerGiftRateLimited', 'pokerGiftTargetUnavailable', 'pokerGiftUnavailable', 'pokerLobbyReconnecting']) keys.add(msgKey);
  for (const handKey of ['pokerHandStraight', 'pokerHandFlush', 'pokerHandFullHouse', 'pokerHandQuads', 'pokerHandStraightFlush', 'pokerHandRoyalFlush']) keys.add(handKey);
  for (const pluralKey of ['pokerReactionHistoryAriaOne', 'pokerReactionHistoryAriaFew', 'pokerReactionHistoryAriaMany', 'pokerCardsHeldOneAria', 'pokerCardsHeldFewAria', 'pokerCardsHeldManyAria']) keys.add(pluralKey);
  const reactionCatalogMatch = pokerSource.match(/var REACTION_CATALOG = \[([\s\S]*?)\n  \];/);
  assert.ok(reactionCatalogMatch);
  for (const m of reactionCatalogMatch[1].matchAll(/\{\s*key:\s*'([^']+)'/g)) keys.add(`pokerReaction_${m[1]}`);

  const enI18n = loadI18n('en');
  const plI18n = loadI18n('pl');
  assert.ok(keys.size >= 80, `expected comprehensive poker table i18n key coverage, got ${keys.size}`);
  for (const key of keys){
    const en = enI18n.t(key);
    const pl = plI18n.t(key);
    assert.equal(typeof en, 'string', `missing en translation for ${key}`);
    assert.equal(typeof pl, 'string', `missing pl translation for ${key}`);
    assert.ok(en.trim().length > 0, `empty en translation for ${key}`);
    assert.ok(pl.trim().length > 0, `empty pl translation for ${key}`);
  }
});

test('(b) in Polish mode Fold/Check/Call/Bet/Raise/All in stay English while table UI is Polish and updates on langchange', async () => {
  const harness = createPokerI18nHarness({ lang: 'pl' });
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 1,
      table: {
        tableId: 'table-1',
        status: 'OPEN',
        buyIn: 1000,
        maxSeats: 6,
        members: [
          { userId: 'user-1', seat: 1 },
          { userId: 'user-2', seat: 2, displayName: 'Viktor' }
        ]
      },
      public: {
        hand: { handId: 'hand-1', status: 'TURN', dealerSeatNo: 2 },
        turn: { userId: 'user-1', deadlineAt: Date.now() + 5000 },
        board: ['2s', '5s', '8s', '9d'],
        pot: { total: 120, sidePots: [] },
        legalActions: { seat: 1, actions: ['FOLD', 'CALL', 'RAISE'] },
        lastBettingRoundActionByUserId: { 'user-2': 'raise' },
        actionConstraints: { toCall: 20, minRaiseTo: 40, maxRaiseTo: 200 }
      },
      private: {
        holeCards: [{ r: 'A', s: 'S' }, { r: 'K', s: 'S' }],
        playerState: { status: 'ACTIVE', stack: 960, canRebuy: false }
      },
      stacks: { 'user-1': 960, 'user-2': 800 },
      you: { seat: 1 }
    }
  });
  await harness.flush();

  // Live action buttons stay English in Polish mode
  assert.equal(harness.elements.pokerV2PrimaryBtn.textContent, 'Call (20)');
  assert.match(harness.elements.pokerV2AmountBtn.textContent, /^Raise \(/);

  // Seat action badge stays English
  const seatTwoTransient = harness.elements.pokerSeatTransientLayer.children.find((n) => n.dataset.userId === 'user-2');
  const badge = descendants(seatTwoTransient).find((n) => String(n.className).includes('poker-seat-action-badge'));
  assert.equal(badge.textContent, 'Raise');

  // Table UI is Polish
  const heroOwner = harness.elements.pokerSeatNameLayer.children.find((n) => n.dataset.userId === 'user-1');
  assert.equal(descendants(heroOwner).find((n) => n.className === 'poker-seat-name').textContent, 'Ty');
  const emptySeat = harness.elements.pokerSeatLayer.children.find((n) => /poker-seat--empty/.test(n.className));
  assert.equal(descendants(emptySeat).find((n) => n.className === 'poker-seat-avatar poker-seat-avatar--open').textContent, 'WOLNE');
  assert.equal(harness.elements.pokerPotPill.textContent, 'Pula 120');
  assert.equal(harness.elements.pokerRoomStatus.textContent, 'Twoja kolej');
  assert.equal(harness.elements.pokerAccountHud.textContent, 'Portfel: 3k CH · Poker: 960 CH');
  assert.equal(harness.elements.pokerV2ReactionMenu.children.find((c) => c.dataset.reactionKey === 'nice_hand').textContent, '👍 Niezłe rozdanie!');
  assert.equal(harness.elements.pokerV2ReactionMenu.children.find((c) => c.dataset.reactionKey === 'well_played').textContent, '👏 Dobrze zagrane!');

  // Off-turn pre-actions stay English in Polish mode, and notifyPreactionCancelled keeps Raise/Bet in English
  ws.onSnapshot({
    kind: 'statePatch',
    payload: {
      tableId: 'table-1',
      stateVersion: 2,
      turn: { userId: 'user-2', deadlineAt: Date.now() + 5000 },
      projectedLegalActions: { seat: 1, actions: ['FOLD', 'CHECK', 'BET'] },
      actionConstraints: { toCall: 0, maxBetAmount: 200 }
    }
  });
  await harness.flush();
  assert.equal(harness.elements.pokerV2FoldPreactionText.textContent, 'Fold');
  assert.equal(harness.elements.pokerV2PrimaryPreactionText.textContent, 'Check');
  assert.match(harness.elements.pokerV2AmountPreactionText.textContent, /^Bet \(/);
  assert.equal(harness.elements.pokerV2AllInPreactionText.textContent, 'All in');
  assert.equal(harness.elements.pokerRoomStatus.textContent, 'Rozdanie w toku');

  harness.testApi.notifyPreactionCancelled('RAISE', { min: 40 });
  assert.equal(harness.elements.pokerV2ErrorText.textContent, 'Anulowano zaplanowaną akcję: minimalny Raise wynosi teraz 40.');

  // Open hand history & auto-rebuy confirm update dynamically on langchange
  harness.testApi.recordHandHistory({
    handId: 'hand-0',
    settlementPresentation: {
      valid: true,
      handId: 'hand-0',
      settledAt: '2026-12-23T08:00:00.000Z',
      totalAmount: 100,
      pots: [{ awardId: 'hand-0:pot:0', potIndex: 0, kind: 'main', sidePotNumber: null, amount: 100, recipients: [{ userId: 'user-1', amount: 100 }], eligibleUserIds: ['user-1', 'user-2'] }],
      byUserId: { 'user-1': [{ awardId: 'hand-0:pot:0', potIndex: 0, kind: 'main', sidePotNumber: null, amount: 100 }] }
    },
    communityCards: [{ r: '2', s: 'S' }, { r: '5', s: 'S' }, { r: '9', s: 'S' }, { r: 'J', s: 'C' }, { r: 'K', s: 'D' }],
    revealedShowdownCardsByUserId: { 'user-1': [{ r: 'A', s: 'S' }, { r: 'Q', s: 'S' }] }
  }, 'computed');
  harness.elements.pokerHandHistoryToggle.click();
  harness.testApi.openAutoRebuyConfirm(1000);
  const autoRebuyPl = harness.elements.pokerV2AutoRebuyConfirmCopy.textContent;
  assert.match(autoRebuyPl, /Automatyczne dokupienie pobierze/);
  assert.match(descendants(harness.elements.pokerHandHistoryList).map((n) => n.textContent).join(' | '), /Pula 100 CH/);
  assert.match(descendants(harness.elements.pokerHandHistoryList).map((n) => n.textContent).join(' | '), /Kolor/);

  // Switch language dynamically to English and verify open panels + table texts update
  harness.i18n.setLang('en');
  await harness.flush();
  assert.equal(harness.elements.pokerPotPill.textContent, 'Pot 120');
  assert.equal(harness.elements.pokerRoomStatus.textContent, 'Hand in progress');
  assert.equal(harness.elements.pokerAccountHud.textContent, 'Wallet: 3k CH · Poker: 960 CH');
  assert.match(harness.elements.pokerV2AutoRebuyConfirmCopy.textContent, /^Auto rebuy will use/);
  assert.match(descendants(harness.elements.pokerHandHistoryList).map((n) => n.textContent).join(' | '), /Pot 100 CH/);
  assert.match(descendants(harness.elements.pokerHandHistoryList).map((n) => n.textContent).join(' | '), /Flush/);
});

test('(c) join and reservation statuses continue working in Polish mode without breaking internal comparisons', async () => {
  let resolveJoin;
  const harness = createPokerI18nHarness({
    lang: 'pl',
    sendJoin: () => new Promise((resolve) => { resolveJoin = resolve; })
  });
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 1,
      table: { tableId: 'table-1', status: 'OPEN', buyIn: 100, maxSeats: 6, members: [{ userId: 'user-2', seat: 2, displayName: 'Viktor' }] },
      public: { hand: { handId: null, status: 'LOBBY' }, pot: { total: 0 } },
      you: { seat: null }
    }
  });
  await harness.flush();

  assert.equal(harness.elements.pokerV2JoinBtn.textContent, 'Dołącz');
  assert.equal(harness.elements.pokerV2JoinBtn.disabled, false);

  harness.elements.pokerV2JoinBtn.click();
  await harness.flush();
  assert.equal(harness.elements.pokerV2LiveStatus.textContent, 'Reserving seat…');

  resolveJoin({ ok: true, seatNo: 1 });
  await harness.flush();
  assert.equal(harness.elements.pokerV2LiveStatus.textContent, 'Checking seat reservation…');

  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 2,
      table: {
        tableId: 'table-1',
        status: 'OPEN',
        buyIn: 100,
        maxSeats: 6,
        members: [
          { userId: 'user-1', seat: 1, status: 'WAITING_NEXT_HAND' },
          { userId: 'user-2', seat: 2, displayName: 'Viktor', status: 'ACTIVE' }
        ]
      },
      public: { hand: { handId: 'hand-2', status: 'PREFLOP' }, pot: { total: 15 } },
      private: { playerState: { status: 'WAITING_NEXT_HAND', stack: 100, canRebuy: false } },
      you: { seat: 1 }
    }
  });
  await harness.flush();

  // Internal diagnostic banner still resolves the reservation transition, and player-facing room status is Polish
  assert.equal(harness.elements.pokerV2LiveStatus.textContent, 'Seat reserved · Joining next hand');
  assert.equal(harness.elements.pokerRoomStatus.textContent, 'Miejsce zarezerwowane · Dołączysz w następnym rozdaniu');

  // Transition to ACTIVE seat moves diagnostic liveStatus to Joined and roomStatus to Polish
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 3,
      table: {
        tableId: 'table-1',
        status: 'OPEN',
        buyIn: 100,
        maxSeats: 6,
        members: [
          { userId: 'user-1', seat: 1, status: 'ACTIVE' },
          { userId: 'user-2', seat: 2, displayName: 'Viktor', status: 'ACTIVE' }
        ]
      },
      public: {
        hand: { handId: 'hand-3', status: 'PREFLOP' },
        turn: { userId: 'user-2', deadlineAt: Date.now() + 5000 },
        pot: { total: 15 }
      },
      private: { playerState: { status: 'ACTIVE', stack: 100, canRebuy: false } },
      you: { seat: 1 }
    }
  });
  await harness.flush();

  assert.equal(harness.elements.pokerV2LiveStatus.textContent, 'Joined');
  assert.equal(harness.elements.pokerRoomStatus.textContent, 'Rozdanie w toku');

  // Reconnect notice is Polish
  ws.onStatus('reconnecting');
  await harness.flush();
  assert.equal(harness.elements.pokerLiveNotice.textContent, 'Ponowne łączenie…');
});

test('(d) a cancelled pre-action names the action in both languages', () => {
  const source = fs.readFileSync(new URL('../poker/poker-v2.js', import.meta.url), 'utf8');
  const start = source.indexOf('  function notifyPreactionCancelled(');
  const body = source.slice(start, source.indexOf('\n  function ', start + 10));
  const dictionary = fs.readFileSync(new URL('../js/i18n.js', import.meta.url), 'utf8').match(/pokerPreactionCancelledMin: (\{.*\}),/)[1];
  for (const [lang, expected] of [['en', 'Pre-action cancelled: minimum raise is now 40.'], ['pl', 'Anulowano zaplanowaną akcję: minimalny Raise wynosi teraz 40.']]) {
    const context = { shown: null, currentPokerLang: () => lang, setError: (text) => { context.shown = text; },
      tf: (_key, values) => vm.runInNewContext(`(${dictionary})`)[lang].replace(/\{(\w+)\}/g, (_m, name) => String(values[name])) };
    vm.runInNewContext(`${body}\nnotifyPreactionCancelled('RAISE', { min: 40 });`, context);
    assert.equal(context.shown, expected);
  }
});
