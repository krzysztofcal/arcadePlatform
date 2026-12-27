import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root = process.cwd();
const pokerV2Source = fs.readFileSync(path.join(root, 'poker', 'poker-v2.js'), 'utf8');
const loaderSource = fs.readFileSync(path.join(root, 'poker', 'table3d', 'loader.js'), 'utf8');
const pokerLobbySource = fs.readFileSync(path.join(root, 'poker', 'poker.js'), 'utf8');
const pokerIndexHtml = fs.readFileSync(path.join(root, 'poker', 'index.html'), 'utf8');

function makeElement(id, tagName = 'div'){
  const style = {
    setProperty(name, value){ this[name] = String(value); },
    getPropertyValue(name){ return this[name] || ''; },
    removeProperty(name){ delete this[name]; }
  };
  const element = {
    id,
    tagName: tagName.toUpperCase(),
    hidden: false,
    disabled: false,
    checked: false,
    textContent: '',
    value: '',
    type: '',
    src: '',
    className: '',
    dataset: {},
    style,
    children: [],
    parentNode: null,
    attributes: {},
    _listeners: {},
    append(...children){ children.forEach((c) => this.appendChild(c)); },
    prepend(...children){ children.slice().reverse().forEach((c) => { if (c.parentNode) c.parentNode.removeChild(c); c.parentNode = this; this.children.unshift(c); }); },
    appendChild(child){ if (child.parentNode) child.parentNode.removeChild(child); child.parentNode = this; this.children.push(child); return child; },
    insertBefore(child, ref){
      if (child.parentNode) child.parentNode.removeChild(child);
      const idx = this.children.indexOf(ref);
      child.parentNode = this;
      if (idx === -1) this.children.push(child);
      else this.children.splice(idx, 0, child);
      return child;
    },
    removeChild(child){ this.children = this.children.filter((it) => it !== child); child.parentNode = null; },
    remove(){ if (this.parentNode) this.parentNode.removeChild(this); },
    replaceChild(next, prev){
      const idx = this.children.indexOf(prev);
      if (idx !== -1){ prev.parentNode = null; next.parentNode = this; this.children[idx] = next; }
    },
    contains(target){ return target === this || this.children.some((c) => c.contains(target)); },
    addEventListener(type, fn){ this._listeners[type] = this._listeners[type] || []; this._listeners[type].push(fn); },
    removeEventListener(type, fn){ this._listeners[type] = (this._listeners[type] || []).filter((f) => f !== fn); },
    dispatchEvent(evt){ (this._listeners[evt.type] || []).slice().forEach((fn) => fn(evt)); },
    querySelector(selector){
      const m = String(selector || '').match(/^\[([^=]+)="([^"]+)"\]$/);
      if (m){
        const [, attr, val] = m;
        const prop = attr.startsWith('data-') ? attr.slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase()) : null;
        return this.children.find((c) => c.getAttribute(attr) === val || (prop && String(c.dataset[prop]) === val)) || null;
      }
      return null;
    },
    querySelectorAll(){ return []; },
    getBoundingClientRect(){ return { left: 0, top: 0, width: 390, height: 844, right: 390, bottom: 844 }; },
    setAttribute(name, value){
      this.attributes[name] = String(value);
      if (name === 'hidden') this.hidden = true;
    },
    getAttribute(name){ return Object.prototype.hasOwnProperty.call(this.attributes, name) ? this.attributes[name] : null; },
    removeAttribute(name){
      delete this.attributes[name];
      if (name === 'hidden') this.hidden = false;
    },
    hasAttribute(name){ return Object.prototype.hasOwnProperty.call(this.attributes, name); },
    focus(){},
    blur(){},
    click(){
      if (this.disabled) return;
      (this._listeners.click || []).slice().forEach((fn) => fn({ preventDefault(){}, stopPropagation(){}, target: this }));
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
  Object.defineProperty(element, 'childElementCount', { get(){ return this.children.length; } });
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

function makeJwt(sub, extra = {}){
  return 'hdr.' + Buffer.from(JSON.stringify({ sub, ...extra })).toString('base64url') + '.sig';
}

function createPokerV2Harness(){
  const elements = {};
  [
    'pokerAccountHud', 'pokerV2AutoRebuyBalanceToast',
    'pokerMenuToggle', 'pokerMenuPanel', 'pokerLobbyLink', 'pokerMenuLeave', 'pokerMenuSettings', 'pokerMenuSignIn', 'pokerMenuGuestInfo',
    'pokerSocialSettingsPanel', 'pokerSocialSettingsClose',
    'pokerReactionBubblesPreference', 'pokerReactionHistoryPreference', 'pokerBotReactionsPreference', 'pokerCelebrationsPreference', 'pokerCelebrationsPreferenceLabel',
    'pokerAutoRebuyPreference', 'pokerAutoRebuyPreferenceWrap', 'pokerAutoRebuyPreferenceHint',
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
    'pokerTableScreen', 'pokerSceneViewport', 'pokerCenterLayer', 'pokerBootSplash',
    'pokerSpectatorJoinIntro', 'pokerSpectatorJoinIntroBtn'
  ].forEach((id) => { elements[id] = makeElement(id); });
  elements.pokerScene = makeElement('pokerScene');
  elements.pokerScene.className = 'poker-scene';
  elements.pokerSceneViewport.appendChild(elements.pokerScene);
  elements.pokerScene.appendChild(elements.pokerHeroCards);
  elements.pokerLiveNotice.hidden = true;
  elements.pokerMenuPanel.setAttribute('hidden', 'hidden');
  elements.pokerV2SeatNo.value = '1';
  elements.pokerV2BuyIn.value = '100';
  elements.pokerV2AmountInput.value = '20';

  const documentListeners = {};
  let wsCallbacks = null;
  let wsReady = false;
  const klogs = [];
  const token = makeJwt('user-1');
  let snapshotRequests = 0;
  const unrefTimeout = (fn, ms) => { const t = setTimeout(fn, ms); if (t && typeof t.unref === 'function') t.unref(); return t; };

  const sandbox = {
    Buffer,
    AbortController,
    atob: (v) => Buffer.from(String(v), 'base64').toString('binary'),
    btoa: (v) => Buffer.from(String(v), 'binary').toString('base64'),
    Image: class { set src(_v){} },
    URL,
    URLSearchParams,
    Date,
    Set,
    Map,
    Math,
    JSON,
    Object,
    Array,
    Number,
    String,
    Boolean,
    Promise,
    setTimeout: unrefTimeout,
    clearTimeout,
    setInterval: () => 1,
    clearInterval: () => {},
    window: {
      __RUNNING_POKER_UI_TESTS__: false,
      innerWidth: 390,
      innerHeight: 844,
      location: { origin: 'https://preview.test', href: 'https://preview.test/poker/table-v2.html?tableId=t1', pathname: '/poker/table-v2.html', search: '?tableId=t1', replace(){}, assign(){} },
      navigator: { onLine: true, language: 'en-US' },
      KLog: { log(kind, data){ klogs.push({ kind, data }); } },
      SupabaseAuthBridge: { getAccessToken: async () => token },
      PokerWsClient: {
        create(opts){
          wsCallbacks = opts;
          return {
            start(){},
            destroy(){ wsReady = false; },
            isReady(){ return wsReady; },
            confirmRecovery(){},
            requestGameplaySnapshot(){ snapshotRequests += 1; }
          };
        }
      },
      addEventListener(){},
      removeEventListener(){},
      setTimeout: unrefTimeout,
      clearTimeout,
      setInterval: () => 1,
      clearInterval: () => {}
    },
    document: {
      readyState: 'complete',
      hidden: false,
      documentElement: { lang: 'en' },
      body: makeElement('body', 'body'),
      getElementById: (id) => elements[id] || null,
      querySelector: (sel) => sel.includes('.poker-scene') ? elements.pokerScene : null,
      querySelectorAll: () => [],
      createElement: (tag) => makeElement('', tag),
      addEventListener(type, fn){ documentListeners[type] = documentListeners[type] || []; documentListeners[type].push(fn); },
      removeEventListener(){}
    },
    fetch: async () => ({ ok: true, status: 200, json: async () => ({ tableAccess: { tableId: 't1', buyIn: 100, allowed: true, rejoin: false, reason: 'available' } }) })
  };
  sandbox.window.document = sandbox.document;
  sandbox.window.window = sandbox.window;
  sandbox.window.fetch = sandbox.fetch;

  vm.createContext(sandbox);
  vm.runInContext(pokerV2Source, sandbox, { filename: 'poker/poker-v2.js' });

  return {
    sandbox,
    elements,
    klogs,
    snapshotRequests: () => snapshotRequests,
    emitStatus(status, info = {}){
      if (status === 'auth_ok') wsReady = true;
      else if (status === 'reconnecting' || status === 'failed' || status === 'closed' || status === 'error') wsReady = false;
      wsCallbacks.onStatus(status, info);
    },
    emitSnapshot(snapshot){
      wsCallbacks.onSnapshot(snapshot);
    }
  };
}

function makeSnapshotPayload(overrides = {}){
  return {
    tableId: 't1',
    stateVersion: 1,
    you: { userId: 'user-1', seat: 1 },
    table: { tableId: 't1', status: 'OPEN', maxSeats: 6, buyIn: 100 },
    public: {
      hand: { handId: 'h1', status: 'PREFLOP', dealerSeatNo: 1 },
      seats: [
        { userId: 'user-1', seatNo: 1, status: 'ACTIVE', isBot: false },
        { userId: 'bot-1', seatNo: 2, status: 'ACTIVE', isBot: true }
      ],
      stacks: { 'user-1': 100, 'bot-1': 100 },
      betThisRoundByUserId: { 'user-1': 1, 'bot-1': 2 },
      pot: { total: 3 },
      board: { cards: [] },
      turn: { userId: 'user-1', startedAt: Date.now() - 1000, deadlineAt: Date.now() + 19000 }
    },
    private: { holeCards: ['AS', 'KS'], playerState: { status: 'ACTIVE', stack: 100, canRebuy: false } },
    ...overrides
  };
}

test('seam: copy not reference, initial frame on attach, throwing view detaches and calls failed, nothing called without a view', async () => {
  const h = createPokerV2Harness();
  await new Promise((r) => setImmediate(r));
  await new Promise((r) => setImmediate(r));
  h.emitStatus('auth_ok');

  // Patch JSON.parse/stringify spy when no view is attached: ensure no extra view callbacks or errors occur.
  const originalPayload = makeSnapshotPayload({ stateVersion: 5 });
  let stringifyCalls = 0;
  const origStringify = h.sandbox.JSON.stringify;
  h.sandbox.JSON.stringify = function(val){
    if (val === originalPayload) stringifyCalls += 1;
    return origStringify.call(this, val);
  };
  h.emitSnapshot({ kind: 'stateSnapshot', initial: true, ts: Date.now(), payload: originalPayload });
  assert.equal(stringifyCalls, 0, 'must not deep-copy payload when no view is attached');

  const events = [];
  let toolsRef = null;
  const view1 = {
    attach(tools){ toolsRef = tools; events.push(['attach']); },
    frame(f){ events.push(['frame', f]); },
    link(status){ events.push(['link', status]); },
    failed(err){ events.push(['failed', err.message]); }
  };
  const detach1 = h.sandbox.window.__PokerV2.attachTableView(view1);
  assert.equal(events.length, 2);
  assert.equal(events[0][0], 'attach');
  assert.equal(events[1][0], 'frame');
  assert.equal(events[1][1].initial, true, 'attach receives last merged payload with initial: true');
  assert.notEqual(events[1][1].payload, originalPayload, 'payload must be a deep copy, not reference');
  events[1][1].payload.public.stacks['user-1'] = 9999;
  assert.equal(originalPayload.public.stacks['user-1'], 100, 'mutating delivered copy must not mutate page payload');

  // Verify tools contract: bestHand (TS and 10S), seat (with bot presentation), turnClock (server time corrected), settlement, t.
  const bestTS = toolsRef.bestHand(['AS', 'KS'], ['QS', 'JS', 'TS', '2C', '3D']);
  assert.ok(bestTS && bestTS.name && Array.isArray(bestTS.cards) && bestTS.cards.includes('TS'));
  const best10S = toolsRef.bestHand(['AS', 'KS'], ['QS', 'JS', '10S', '2C', '3D']);
  assert.ok(best10S && best10S.cards.includes('10S'));
  const botSeat = toolsRef.seat('bot-1');
  assert.ok(botSeat && botSeat.isBot === true && typeof botSeat.name === 'string' && botSeat.name !== 'bot-1');
  const clock = toolsRef.turnClock();
  assert.ok(clock && clock.userId === 'user-1' && clock.totalMs === 20000 && clock.leftMs > 0);
  assert.equal(typeof toolsRef.settlement, 'function');
  assert.equal(typeof toolsRef.t, 'function');

  // Reconnect / resync makes the next frame initial: true even if socket initial=false.
  h.emitStatus('reconnecting');
  h.emitStatus('auth_ok');
  h.emitSnapshot({ kind: 'stateSnapshot', initial: false, ts: Date.now(), payload: makeSnapshotPayload({ stateVersion: 6 }) });
  const linkIdx = events.findIndex((e) => e[0] === 'link' && e[1] === 'reconnecting');
  assert.notEqual(linkIdx, -1);
  assert.equal(events[events.length - 1][0], 'frame');
  assert.equal(events[events.length - 1][1].initial, true, 'first frame after reconnect must have initial: true');

  h.emitStatus('resync');
  h.emitSnapshot({ kind: 'stateSnapshot', initial: false, ts: Date.now() + 120000, payload: makeSnapshotPayload({
    stateVersion: 7,
    public: {
      ...makeSnapshotPayload().public,
      turn: { userId: 'user-1', startedAt: Date.now() + 119000, deadlineAt: Date.now() + 139000 }
    }
  }) });
  assert.equal(events[events.length - 1][1].initial, true, 'first frame after resync must have initial: true');
  const skewedClock = toolsRef.turnClock();
  assert.ok(skewedClock && skewedClock.leftMs <= 20000 && skewedClock.leftMs > 15000, 'turnClock must correct for server time offset');

  // `table_state` has no bets, folds or last moves: it never reaches the view, the next full view starts afresh.
  const beforeShort = events.length, asked = h.snapshotRequests();
  h.emitSnapshot({ kind: 'table_state', initial: true, ts: Date.now(), payload: { tableId: 't1', stateVersion: 7, seats: makeSnapshotPayload().public.seats, stacks: { 'user-1': 100 }, hand: { handId: 'h1', status: 'PREFLOP' } } });
  assert.equal(events.length, beforeShort);
  await new Promise((r) => setTimeout(r, 450));
  assert.equal(h.snapshotRequests(), asked + 1, 'the page asks once for a full view');
  h.emitSnapshot({ kind: 'stateSnapshot', initial: false, ts: Date.now(), payload: makeSnapshotPayload({ stateVersion: 7 }) });
  assert.equal(events[events.length - 1][1].initial, true);

  // A second attach replaces the first.
  const events2 = [];
  const detach2 = h.sandbox.window.__PokerV2.attachTableView({
    attach(){ events2.push('attach'); },
    frame(f){ events2.push(['frame', f.initial, f.payload.stateVersion]); },
    link(s){ events2.push(['link', s]); }
  });
  const count1Before = events.length;
  h.emitSnapshot({ kind: 'stateSnapshot', initial: false, ts: Date.now(), payload: makeSnapshotPayload({ stateVersion: 8 }) });
  assert.equal(events.length, count1Before, 'replaced view must not receive new frames');
  detach1(); // old detach must not affect view2
  h.emitSnapshot({ kind: 'stateSnapshot', initial: false, ts: Date.now(), payload: makeSnapshotPayload({ stateVersion: 9 }) });
  assert.equal(events2[events2.length - 1][2], 9);
  h.emitStatus('failed', { code: 'socket_error' });
  h.emitStatus('closed', { code: 1000 });
  assert.ok(events2.some((e) => e[0] === 'link' && e[1] === 'failed'));
  assert.ok(events2.some((e) => e[0] === 'link' && e[1] === 'closed'));
  detach2();

  // Throwing view is detached, view.failed(error) is called, and the page goes on.
  const failCalls = [];
  h.sandbox.window.__PokerV2.attachTableView({
    attach(){},
    frame(f){
      if (f.payload.stateVersion === 10) throw new Error('boom_frame');
    },
    failed(err){ failCalls.push(err.message); }
  });
  h.emitSnapshot({ kind: 'stateSnapshot', initial: false, ts: Date.now(), payload: makeSnapshotPayload({ stateVersion: 10 }) });
  assert.deepEqual(failCalls, ['boom_frame']);
  // Next snapshot succeeds cleanly on the page without calling failed again.
  h.emitSnapshot({ kind: 'stateSnapshot', initial: false, ts: Date.now(), payload: makeSnapshotPayload({ stateVersion: 11 }) });
  assert.deepEqual(failCalls, ['boom_frame']);
  assert.ok(h.klogs.some((k) => k.kind === 'poker_table_view_error'));
});

function createLoaderHarness(options = {}){
  const elements = {
    pokerTableScreen: makeElement('pokerTableScreen'),
    pokerSceneViewport: makeElement('pokerSceneViewport'),
    pokerMenuPanel: makeElement('pokerMenuPanel'),
    pokerMenuToggle: makeElement('pokerMenuToggle'),
    pokerMenuSettings: makeElement('pokerMenuSettings'),
    pokerLiveNotice: makeElement('pokerLiveNotice'),
    pokerHeroCards: makeElement('pokerHeroCards')
  };
  elements.pokerScene = makeElement('pokerScene');
  elements.pokerScene.className = 'poker-scene';
  elements.pokerSceneViewport.appendChild(elements.pokerScene);
  elements.pokerScene.appendChild(elements.pokerHeroCards);
  elements.pokerMenuPanel.appendChild(elements.pokerMenuSettings);
  elements.pokerLiveNotice.hidden = true;

  const documentListeners = {};
  const windowListeners = {};
  const head = makeElement('head', 'head');
  const timers = [];
  let nextTimerId = 1;
  let nowMs = 0;

  function setTimer(fn, delay){
    const entry = { id: nextTimerId++, fn, at: nowMs + (Number(delay) || 0), cleared: false };
    timers.push(entry);
    return entry.id;
  }
  function clearTimer(id){
    const t = timers.find((entry) => entry.id === id);
    if (t) t.cleared = true;
  }
  function advanceTimers(ms){
    nowMs += ms;
    while (true){
      const due = timers.filter((t) => !t.cleared && t.at <= nowMs).sort((a, b) => a.at - b.at);
      if (!due.length) break;
      due[0].cleared = true;
      due[0].fn();
    }
  }

  let loseContextCalled = 0;
  let webglCalls = 0;
  let attachedView = null;
  let detachCalls = 0;
  const storageMap = new Map(Object.entries(options.localStorage || {}));
  const sessionMap = new Map();

  const sandbox = {
    URL,
    URLSearchParams,
    Math,
    JSON,
    Object,
    Array,
    Number,
    String,
    Boolean,
    Promise,
    Error,
    setTimeout: setTimer,
    clearTimeout: clearTimer,
    window: {
      BUILD_INFO: options.buildInfo !== undefined ? options.buildInfo : { context: 'deploy-preview', isPreview: true },
      MOBILE_POKER_CONFIG: options.mobileConfig,
      I18N: { getLang: () => 'en', t: (k) => k },
      KLog: { log(){} },
      location: { search: options.search || '' },
      localStorage: options.storageThrows ? {
        getItem(){ throw new Error('denied'); },
        setItem(){ throw new Error('denied'); }
      } : {
        getItem: (k) => storageMap.has(k) ? storageMap.get(k) : null,
        setItem: (k, v) => storageMap.set(k, String(v))
      },
      sessionStorage: {
        getItem: (k) => sessionMap.has(k) ? sessionMap.get(k) : null,
        setItem: (k, v) => sessionMap.set(k, String(v))
      },
      __PokerV2: {
        attachTableView(view){
          attachedView = view;
          return () => { detachCalls += 1; attachedView = null; };
        }
      },
      PokerTable3DScene: options.sceneApi,
      addEventListener(type, fn){ windowListeners[type] = windowListeners[type] || []; windowListeners[type].push(fn); },
      removeEventListener(type, fn){ windowListeners[type] = (windowListeners[type] || []).filter((f) => f !== fn); }
    },
    document: {
      readyState: 'complete',
      hidden: false,
      head,
      documentElement: { lang: 'en' },
      getElementById: (id) => elements[id] || null,
      querySelector: (sel) => sel.includes('.poker-scene') ? elements.pokerScene : null,
      createElement(tag){
        const el = makeElement('', tag);
        if (tag === 'canvas'){
          el.getContext = (type) => {
            if (type !== 'webgl2' || options.webgl2 === false) return null;
            webglCalls += 1;
            return {
              getExtension: (name) => name === 'WEBGL_lose_context' ? { loseContext(){ loseContextCalled += 1; } } : null
            };
          };
        }
        return el;
      },
      addEventListener(type, fn){ documentListeners[type] = documentListeners[type] || []; documentListeners[type].push(fn); },
      removeEventListener(type, fn){ documentListeners[type] = (documentListeners[type] || []).filter((f) => f !== fn); }
    },
    fetch: options.fetch
  };
  sandbox.window.document = sandbox.document;
  sandbox.window.fetch = options.fetch;
  sandbox.window.localStorage = sandbox.window.localStorage;
  sandbox.window.sessionStorage = sandbox.window.sessionStorage;

  vm.createContext(sandbox);
  vm.runInContext(loaderSource, sandbox, { filename: 'poker/table3d/loader.js' });

  return {
    sandbox,
    elements,
    head,
    advanceTimers,
    getAttachedView: () => attachedView,
    getDetachCalls: () => detachCalls,
    getWebglCalls: () => webglCalls,
    getLoseContextCalls: () => loseContextCalled,
    getStorage: (k) => storageMap.get(k)
  };
}

test('loader: available() is false on Production, in Android app, and without WebGL2; tests WebGL2 once and loses context', () => {
  const prod = createLoaderHarness({ buildInfo: { context: 'production', isPreview: false } });
  assert.equal(prod.sandbox.window.PokerTable3D.available(), false);

  const android = createLoaderHarness({ mobileConfig: { versionCode: 1 } });
  assert.equal(android.sandbox.window.PokerTable3D.available(), false);

  const noGl = createLoaderHarness({ webgl2: false });
  assert.equal(noGl.sandbox.window.PokerTable3D.available(), false);

  const ok = createLoaderHarness({});
  assert.equal(ok.sandbox.window.PokerTable3D.available(), true);
  assert.equal(ok.sandbox.window.PokerTable3D.available(), true);
  assert.equal(ok.getWebglCalls(), 1, 'WebGL2 probe must run only once');
  assert.equal(ok.getLoseContextCalls(), 1, 'WebGL2 probe context must be lost after probing');
});

test('loader: preload fetches core, vegas, marek and 5 random others at max concurrency 6 with byte progress', async () => {
  let active = 0;
  let maxActive = 0;
  const fetchedUrls = [];
  const manifest = {
    core: [{ path: 'core/a.glb', bytes: 200 }],
    crew: {
      vegas: [{ path: 'crew/vegas.bin', bytes: 100 }],
      marek: [{ path: 'crew/marek.bin', bytes: 100 }],
      bruno: [{ path: 'crew/bruno.bin', bytes: 100 }],
      nadia: [{ path: 'crew/nadia.bin', bytes: 100 }],
      omar: [{ path: 'crew/omar.bin', bytes: 100 }],
      red: [{ path: 'crew/red.bin', bytes: 100 }],
      student: [{ path: 'crew/student.bin', bytes: 100 }],
      wiera: [{ path: 'crew/wiera.bin', bytes: 100 }],
      young: [{ path: 'crew/young.bin', bytes: 100 }],
      grandma: [{ path: 'crew/grandma.bin', bytes: 100 }]
    }
  };
  const h = createLoaderHarness({
    fetch: async (url) => {
      fetchedUrls.push(url);
      if (url === '/poker/table3d/files.json') return { ok: true, json: async () => manifest };
      active += 1;
      maxActive = Math.max(maxActive, active);
      await new Promise((r) => setImmediate(r));
      active -= 1;
      return { ok: true, arrayBuffer: async () => new ArrayBuffer(0) };
    }
  });
  const ratios = [];
  await h.sandbox.window.PokerTable3D.preload({ onProgress: (r) => ratios.push(r) });
  assert.ok(maxActive <= 6, `max concurrency ${maxActive} must be <= 6`);
  assert.equal(fetchedUrls.length, 1 + 1 + 2 + 5, 'files.json + core + vegas + marek + 5 others');
  assert.equal(ratios[0], 0);
  assert.equal(ratios[ratios.length - 1], 1);
  assert.ok(h.sandbox.window.sessionStorage.getItem('poker:table3d:crew'));
});

test('loader: leave on fail, timeout, lost context, other human, tournament; hold set on SETTLED and cleared by onResult and 2.5s timer', async () => {
  // 1. onFail + notice
  let sceneOpts = null;
  let closedCount = 0;
  const hFail = createLoaderHarness({
    search: '?tableId=t1&view=3d',
    sceneApi: {
      open(opts){
        sceneOpts = opts;
        return { attach(){}, frame(){}, link(){}, visible(){}, sound(){}, resize(){}, close(){ closedCount += 1; } };
      }
    }
  });
  hFail.sandbox.window.PokerTable3D._syncTable(true);
  await new Promise((r) => setImmediate(r));
  sceneOpts.onReady();
  assert.equal(hFail.elements.pokerTableScreen.classList.contains('poker-view-3d'), true);
  sceneOpts.onFail(new Error('gpu_crash'));
  assert.equal(hFail.elements.pokerTableScreen.classList.contains('poker-view-3d'), false);
  assert.equal(closedCount, 1);
  assert.equal(hFail.getDetachCalls(), 1);
  assert.equal(hFail.elements.pokerSceneViewport.children.some((c) => c.id === 'pokerTable3dCanvas'), false);
  assert.equal(hFail.elements.pokerSceneViewport.children.some((c) => c.id === 'pokerTable3dLayer'), false);
  assert.equal(hFail.elements.pokerLiveNotice.hidden, false);
  assert.match(hFail.elements.pokerLiveNotice.textContent, /3D view is not available/);

  // 2. 30s timeout when onReady never fires
  let timeoutClosed = 0;
  const hTimeout = createLoaderHarness({
    search: '?tableId=t1&view=3d',
    sceneApi: {
      open(){
        return { attach(){}, frame(){}, link(){}, visible(){}, sound(){}, resize(){}, close(){ timeoutClosed += 1; } };
      }
    }
  });
  hTimeout.sandbox.window.PokerTable3D._syncTable(true);
  await new Promise((r) => setImmediate(r));
  hTimeout.advanceTimers(30000);
  assert.equal(timeoutClosed, 1);
  assert.equal(hTimeout.elements.pokerLiveNotice.hidden, false);

  // 3. webglcontextlost
  let lostClosed = 0;
  const hLost = createLoaderHarness({
    search: '?tableId=t1&view=3d',
    sceneApi: {
      open(opts){
        opts.onReady();
        return { attach(){}, frame(){}, link(){}, visible(){}, sound(){}, resize(){}, close(){ lostClosed += 1; } };
      }
    }
  });
  hLost.sandbox.window.PokerTable3D._syncTable(true);
  await new Promise((r) => setImmediate(r));
  const canvas = hLost.elements.pokerSceneViewport.children.find((c) => c.id === 'pokerTable3dCanvas');
  canvas.dispatchEvent({ type: 'webglcontextlost' });
  assert.equal(lostClosed, 1);
  assert.equal(hLost.elements.pokerLiveNotice.hidden, false);

  // 4. Other human, tournament, and hold (FR-006)
  let sceneCalls = [];
  let holdSceneOpts = null;
  const hFlow = createLoaderHarness({
    search: '?tableId=t1&view=3d',
    sceneApi: {
      open(opts){
        holdSceneOpts = opts;
        opts.onReady();
        return {
          attach(){},
          frame(f){ sceneCalls.push({ holdDuringFrame: hFlow.elements.pokerTableScreen.classList.contains('poker-view-3d--hold'), f }); },
          link(){}, visible(){}, sound(){}, resize(){},
          close(){ sceneCalls.push('close'); }
        };
      }
    }
  });
  hFlow.sandbox.window.PokerTable3D._syncTable(true);
  await new Promise((r) => setImmediate(r));
  const view = hFlow.getAttachedView();
  view.frame({ payload: makeSnapshotPayload(), initial: true });
  assert.equal(hFlow.elements.pokerTableScreen.classList.contains('poker-view-3d--hold'), false);
  // Transition to SETTLED adds hold BEFORE scene.frame runs, and onResult clears it.
  view.frame({ payload: makeSnapshotPayload({ stateVersion: 2, public: { ...makeSnapshotPayload().public, hand: { handId: 'h1', status: 'SETTLED' } } }), initial: false });
  assert.equal(sceneCalls[sceneCalls.length - 1].holdDuringFrame, true, 'hold class must be set before scene receives SETTLED frame');
  assert.equal(hFlow.elements.pokerTableScreen.classList.contains('poker-view-3d--hold'), true);
  holdSceneOpts.onResult();
  assert.equal(hFlow.elements.pokerTableScreen.classList.contains('poker-view-3d--hold'), false);

  // Second SETTLED hand: cleared by 2,500ms timer if onResult doesn't fire.
  view.frame({ payload: makeSnapshotPayload({ stateVersion: 3, public: { ...makeSnapshotPayload().public, hand: { handId: 'h2', status: 'PREFLOP' } } }), initial: false });
  view.frame({ payload: makeSnapshotPayload({ stateVersion: 4, public: { ...makeSnapshotPayload().public, hand: { handId: 'h2', status: 'SETTLED' } } }), initial: false });
  assert.equal(hFlow.elements.pokerTableScreen.classList.contains('poker-view-3d--hold'), true);
  hFlow.advanceTimers(2500);
  assert.equal(hFlow.elements.pokerTableScreen.classList.contains('poker-view-3d--hold'), false);

  // Another human leaves 3D without failure notice.
  view.frame({
    payload: makeSnapshotPayload({
      stateVersion: 5,
      public: {
        ...makeSnapshotPayload().public,
        seats: [
          { userId: 'user-1', seatNo: 1, status: 'ACTIVE', isBot: false },
          { userId: 'human-2', seatNo: 2, status: 'ACTIVE', isBot: false }
        ]
      }
    }),
    initial: false
  });
  assert.equal(hFlow.elements.pokerTableScreen.classList.contains('poker-view-3d'), false);
  assert.equal(hFlow.elements.pokerLiveNotice.hidden, true);

  // Tournament leaves 3D.
  let tourneyClosed = 0;
  const hTourney = createLoaderHarness({
    search: '?tableId=t1&view=3d',
    sceneApi: {
      open(opts){
        opts.onReady();
        return { attach(){}, frame(){}, link(){}, visible(){}, sound(){}, resize(){}, close(){ tourneyClosed += 1; } };
      }
    }
  });
  hTourney.sandbox.window.PokerTable3D._syncTable(true);
  await new Promise((r) => setImmediate(r));
  hTourney.getAttachedView().frame({ payload: makeSnapshotPayload({ tournament: { tournamentId: 'sng-1' } }), initial: true });
  assert.equal(tourneyClosed, 1);
  assert.equal(hTourney.elements.pokerTableScreen.classList.contains('poker-view-3d'), false);

  // Menu button visibility & toggle, plus in-memory storage fallback when localStorage throws.
  let menuOpenCount = 0;
  let menuCloseCount = 0;
  const hMenu = createLoaderHarness({
    storageThrows: true,
    sceneApi: {
      open(opts){
        menuOpenCount += 1;
        opts.onReady();
        return { attach(){}, frame(){}, link(){}, visible(){}, sound(){}, resize(){}, close(){ menuCloseCount += 1; } };
      }
    }
  });
  const menuBtn = hMenu.elements.pokerMenuPanel.children.find((c) => c.id === 'pokerMenuView3d');
  assert.ok(menuBtn, 'menu button should be created in #pokerMenuPanel');
  assert.equal(menuBtn.hidden, true, 'menu button hidden until eligible');
  hMenu.sandbox.window.PokerTable3D._syncTable(true);
  assert.equal(menuBtn.hidden, false);
  assert.equal(menuBtn.textContent, '3D view');
  menuBtn.click();
  await new Promise((r) => setImmediate(r));
  assert.equal(menuOpenCount, 1);
  assert.equal(hMenu.elements.pokerTableScreen.classList.contains('poker-view-3d'), true);
  assert.equal(menuBtn.textContent, 'Normal view');
  menuBtn.click();
  assert.equal(menuCloseCount, 1);
  assert.equal(hMenu.elements.pokerTableScreen.classList.contains('poker-view-3d'), false);
  assert.equal(menuBtn.textContent, '3D view');
});

function createLobby3dHarness(options = {}){
  const elements = {};
  [
    'pokerError', 'pokerAuthMsg', 'pokerLobbyContent', 'pokerTableList', 'pokerRefresh',
    'pokerQuickSeat', 'pokerQuickTiers', 'pokerQuickStatus', 'pokerResumeBannerBtn',
    'pokerSingleLobbyContent', 'pokerSingleAuthMsg', 'pokerSingleResumeShell', 'pokerSingleResumeSelect', 'pokerSingleResume', 'pokerSinglePlay', 'pokerSingleQuickTiers', 'pokerSingleStatus', 'pokerSingleSignIn',
    'poker3dTile', 'poker3dResumeShell', 'poker3dResumeSelect', 'poker3dResume', 'poker3dQuickTiers', 'poker3dStatus', 'poker3dPlay', 'poker3dNormalFallback',
    'pokerCreate', 'pokerProgressRoadmap', 'pokerProgressBankroll', 'pokerProgressCelebration', 'pokerBuyIn', 'pokerMaxPlayers', 'pokerSignIn', 'pokerGuestPlay'
  ].forEach((id) => { elements[id] = makeElement(id); });
  elements.poker3dTile.hidden = true;
  elements.poker3dNormalFallback.hidden = true;
  elements.pokerBuyIn.value = '100';
  elements.pokerMaxPlayers.value = '6';

  const fetchRequests = [];
  const token = options.signedIn === false ? null : makeJwt('user-1', options.isAnonymous ? { is_anonymous: true } : {});
  const windowListeners = {};

  const sandbox = {
    Buffer,
    URL,
    URLSearchParams,
    AbortController,
    window: {
      __RUNNING_POKER_UI_TESTS__: false,
      location: { pathname: '/poker/', search: '', href: '' },
      I18N: { t: () => '', format: () => '', getLang: () => 'en' },
      KLog: { log(){} },
      PokerTable3D: options.pokerTable3d,
      PokerLobbyNetwork: options.lobbyNetwork || { offline: false, epoch: 0, onOffline: null },
      SupabaseAuthBridge: { getAccessToken: async () => token },
      sessionStorage: { getItem: () => null, setItem(){}, removeItem(){} },
      localStorage: { getItem: () => null, setItem(){}, removeItem(){} },
      addEventListener(type, fn){ windowListeners[type] = windowListeners[type] || []; windowListeners[type].push(fn); },
      removeEventListener(){}
    },
    document: {
      readyState: 'complete',
      visibilityState: 'visible',
      getElementById: (id) => elements[id] || null,
      querySelector: () => null,
      querySelectorAll: () => [],
      createElement: (tag) => makeElement('', tag),
      addEventListener(){},
      removeEventListener(){}
    },
    fetch: async (url, opts = {}) => {
      fetchRequests.push({ url, opts });
      if (String(url).includes('poker-progression')){
        return {
          ok: true,
          status: 200,
          json: async () => ({
            availableBuyIns: [100],
            singlePlayerAvailableBuyIns: [100, 500],
            tiers: [{ buyIn: 100, unlocked: true, available: true, stakes: { sb: 1, bb: 2 } }],
            pokerAccess: { effectiveClass: 'NORMAL' }
          })
        };
      }
      if (String(url).includes('poker-quick-seat')){
        return { ok: true, status: 200, json: async () => ({ ok: true, tableId: 'bot-t1', seatNo: 1 }) };
      }
      return { ok: true, status: 200, json: async () => ({ ok: true }) };
    },
    atob: (v) => Buffer.from(String(v), 'base64').toString('binary'),
    btoa: (v) => Buffer.from(String(v), 'binary').toString('base64'),
    setTimeout: (fn, ms) => { const t = setTimeout(fn, ms); if (t && typeof t.unref === 'function') t.unref(); return t; },
    clearTimeout,
    setInterval: () => 1,
    clearInterval: () => {}
  };
  sandbox.window.document = sandbox.document;
  sandbox.window.fetch = sandbox.fetch;
  sandbox.window.sessionStorage = sandbox.window.sessionStorage;
  sandbox.window.localStorage = sandbox.window.localStorage;

  vm.createContext(sandbox);
  vm.runInContext(pokerLobbySource, sandbox, { filename: 'poker/poker.js' });

  return { sandbox, elements, fetchRequests, windowListeners };
}

test('lobby: tile hidden by default in HTML; preload gates quick-seat, failure buys no seat, success sends one request and sets view=3d', async () => {
  assert.match(pokerIndexHtml, /<article[^>]*class="[^"]*tile--3d[^"]*"[^>]*\bhidden\b/, 'poker/index.html tile--3d must be hidden by default');

  // Hidden when unavailable or signed out.
  const signedOut = createLobby3dHarness({ signedIn: false, pokerTable3d: { available: () => true } });
  await new Promise((r) => setImmediate(r));
  assert.equal(signedOut.elements.poker3dTile.hidden, true);

  const unavailable = createLobby3dHarness({ signedIn: true, pokerTable3d: { available: () => false } });
  await new Promise((r) => setImmediate(r));
  assert.equal(unavailable.elements.poker3dTile.hidden, true);

  // Preload failure buys no seat and restores buttons.
  let resolvePreload;
  let rejectPreload;
  let preloadMode = 'fail';
  const h = createLobby3dHarness({
    signedIn: true,
    pokerTable3d: {
      available: () => true,
      preload({ onProgress }){
        onProgress(0.42);
        return new Promise((resolve, reject) => {
          resolvePreload = resolve;
          rejectPreload = reject;
          if (preloadMode === 'fail') queueMicrotask(() => reject(new Error('network_fail')));
        });
      }
    }
  });
  await new Promise((r) => setImmediate(r));
  await new Promise((r) => setImmediate(r));
  assert.equal(h.elements.poker3dTile.hidden, false);

  h.elements.poker3dPlay.click();
  await new Promise((r) => setImmediate(r));
  assert.equal(h.fetchRequests.filter((r) => String(r.url).includes('poker-quick-seat')).length, 0, 'no quick-seat request on preload failure');
  assert.equal(h.elements.poker3dPlay.disabled, false);
  assert.equal(h.elements.poker3dNormalFallback.hidden, false, 'the normal view stays on offer after a failure');

  // Successful preload: no quick-seat before preload resolves, double-click safe, exactly one after success with view=3d.
  preloadMode = 'manual';
  h.elements.poker3dPlay.click();
  h.elements.poker3dPlay.click(); // double click ignored while preloading
  await new Promise((r) => setImmediate(r));
  assert.equal(h.fetchRequests.filter((r) => String(r.url).includes('poker-quick-seat')).length, 0, 'no quick-seat before preload finishes');
  assert.match(h.elements.poker3dStatus.textContent, /42%/);
  assert.equal(h.elements.poker3dNormalFallback.hidden, false);

  resolvePreload();
  await new Promise((r) => setImmediate(r));
  await new Promise((r) => setImmediate(r));
  const quickSeats = h.fetchRequests.filter((r) => String(r.url).includes('poker-quick-seat'));
  assert.equal(quickSeats.length, 1, 'exactly one quick-seat request after preload succeeds');
  const url = new URL(h.sandbox.window.location.href, 'https://preview.test');
  assert.equal(url.searchParams.get('tableId'), 'bot-t1');
  assert.equal(url.searchParams.get('view'), '3d');

  // The normal PLAY replaces a 3D start that is still being downloaded: one seat, not two.
  let finishOther;
  const hOther = createLobby3dHarness({ signedIn: true, pokerTable3d: { available: () => true, preload: () => new Promise((resolve) => { finishOther = resolve; }) } });
  await new Promise((r) => setImmediate(r));
  await new Promise((r) => setImmediate(r));
  hOther.elements.poker3dPlay.click();
  await new Promise((r) => setImmediate(r));
  hOther.elements.pokerSinglePlay.click();
  finishOther();
  await new Promise((r) => setImmediate(r));
  await new Promise((r) => setImmediate(r));
  assert.equal(hOther.fetchRequests.filter((r) => String(r.url).includes('poker-quick-seat')).length, 1);
  assert.equal(new URL(hOther.sandbox.window.location.href, 'https://preview.test').searchParams.has('view'), false);

  // Another buy-in chosen during the download: nothing starts with a buy-in the player did not confirm.
  let finishChanged;
  const hChanged = createLobby3dHarness({ signedIn: true, pokerTable3d: { available: () => true, preload: () => new Promise((resolve) => { finishChanged = resolve; }) } });
  await new Promise((r) => setImmediate(r));
  await new Promise((r) => setImmediate(r));
  hChanged.elements.poker3dPlay.click();
  await new Promise((r) => setImmediate(r));
  hChanged.elements.pokerSingleQuickTiers.children.find((c) => c.dataset.buyIn === '500').click();
  finishChanged();
  await new Promise((r) => setImmediate(r));
  await new Promise((r) => setImmediate(r));
  assert.equal(hChanged.fetchRequests.filter((r) => String(r.url).includes('poker-quick-seat')).length, 0);
  assert.equal(hChanged.elements.poker3dPlay.disabled, false);

  // Normal view fallback cancels preload and runs quick-seat with view=2d, which wins over a remembered 3D choice.
  const normalCalls = [];
  let capturedSignal = null;
  const hNorm = createLobby3dHarness({
    signedIn: true,
    pokerTable3d: {
      available: () => true,
      preload({ signal }){
        capturedSignal = signal;
        return new Promise(() => {});
      }
    }
  });
  await new Promise((r) => setImmediate(r));
  hNorm.elements.poker3dPlay.click();
  await new Promise((r) => setImmediate(r));
  assert.equal(hNorm.elements.poker3dNormalFallback.hidden, false);
  hNorm.elements.poker3dNormalFallback.click();
  assert.equal(capturedSignal.aborted, true, 'Normal view click must abort preload');
  await new Promise((r) => setImmediate(r));
  await new Promise((r) => setImmediate(r));
  const normUrl = new URL(hNorm.sandbox.window.location.href, 'https://preview.test');
  assert.equal(normUrl.searchParams.get('tableId'), 'bot-t1');
  assert.equal(normUrl.searchParams.get('view'), '2d');

  // Leaving page aborts preload without buying a seat.
  let leaveSignal = null;
  const hLeave = createLobby3dHarness({
    signedIn: true,
    pokerTable3d: {
      available: () => true,
      preload({ signal }){
        leaveSignal = signal;
        return new Promise(() => {});
      }
    }
  });
  await new Promise((r) => setImmediate(r));
  hLeave.elements.poker3dPlay.click();
  await new Promise((r) => setImmediate(r));
  hLeave.windowListeners.pagehide.forEach((fn) => fn());
  assert.equal(leaveSignal.aborted, true, 'leaving page must abort preload');
  assert.equal(hLeave.fetchRequests.filter((r) => String(r.url).includes('poker-quick-seat')).length, 0);
});
