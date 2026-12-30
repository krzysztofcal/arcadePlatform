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
      return this.querySelectorAll(selector)[0] || null;
    },
    querySelectorAll(selector){
      const sel = String(selector || '').trim();
      const attrMatch = sel.match(/^\[([^=]+)="([^"]+)"\]$/);
      const out = [];
      const visit = (node) => {
        for (const c of node.children){
          let hit = false;
          if (attrMatch){
            const [, attr, val] = attrMatch;
            const prop = attr.startsWith('data-') ? attr.slice(5).replace(/-([a-z])/g, (_, ch) => ch.toUpperCase()) : null;
            hit = c.getAttribute(attr) === val || (prop && String(c.dataset[prop]) === val);
          } else if (sel.startsWith('.')){
            const cls = sel.slice(1).split('.')[0];
            hit = c.classList.contains(cls);
          } else if (/^[a-z0-9-]+$/i.test(sel)){
            hit = c.tagName === sel.toUpperCase();
          }
          if (hit) out.push(c);
          visit(c);
        }
      };
      visit(this);
      return out;
    },
    closest(selector){
      const sel = String(selector || '').trim();
      let cur = this;
      while (cur){
        if (/^[a-z0-9-]+$/i.test(sel) && cur.tagName === sel.toUpperCase()) return cur;
        if (sel.startsWith('.') && cur.classList && cur.classList.contains(sel.slice(1))) return cur;
        cur = cur.parentNode;
      }
      return null;
    },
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

function createPokerV2Harness(options = {}){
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
  const token = options.guest ? null : makeJwt('user-1');
  let snapshotRequests = 0;
  const sentTargetedReactions = [];
  const unrefTimeout = (fn, ms) => { const t = setTimeout(fn, ms); if (t && typeof t.unref === 'function') t.unref(); return t; };

  const searchStr = options.search || (options.guest ? '?tableId=t1&guest=1' : '?tableId=t1');
  const sessionStore = new Map(Object.entries(options.sessionStorage || {}));
  const localStore = new Map(Object.entries(options.localStorage || {}));

  const sandbox = {
    Buffer,
    AbortController,
    CustomEvent: class CustomEvent { constructor(type, init = {}){ this.type = type; this.detail = init.detail; } },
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
      location: { origin: 'https://preview.test', href: 'https://preview.test/poker/table-v2.html' + searchStr, pathname: '/poker/table-v2.html', search: searchStr, replace(){}, assign(){} },
      navigator: { onLine: true, language: 'en-US' },
      KLog: { log(kind, data){ klogs.push({ kind, data }); } },
      SupabaseAuthBridge: { getAccessToken: async () => token },
      ArcadeUgc: options.ugc,
      PokerTable3D: options.pokerTable3d,
      PokerSitGo: options.pokerSitGo,
      matchMedia: () => ({ matches: false, addEventListener(){} }),
      localStorage: {
        getItem: (k) => localStore.has(k) ? localStore.get(k) : null,
        setItem: (k, v) => localStore.set(k, String(v)),
        removeItem: (k) => localStore.delete(k)
      },
      sessionStorage: {
        getItem: (k) => sessionStore.has(k) ? sessionStore.get(k) : null,
        setItem: (k, v) => sessionStore.set(k, String(v)),
        removeItem: (k) => sessionStore.delete(k)
      },
      PokerWsClient: {
        create(opts){
          wsCallbacks = opts;
          return {
            start(){},
            destroy(){ wsReady = false; },
            isReady(){ return wsReady; },
            confirmRecovery(){},
            requestGameplaySnapshot(){ snapshotRequests += 1; },
            sendTargetedReaction(targetSeatNo, handId){
              sentTargetedReactions.push({ targetSeatNo, handId });
              if (options.onSendTargetedReaction) return options.onSendTargetedReaction(targetSeatNo, handId);
              return Promise.resolve({ ok: true });
            }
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
      dispatchEvent(){},
      addEventListener(type, fn){ documentListeners[type] = documentListeners[type] || []; documentListeners[type].push(fn); },
      removeEventListener(){}
    },
    fetch: async () => ({ ok: true, status: 200, json: async () => ({ tableAccess: { tableId: new URLSearchParams(searchStr).get('tableId') || 't1', buyIn: 100, allowed: true, rejoin: false, reason: 'available' } }) })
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
    sentTargetedReactions,
    snapshotRequests: () => snapshotRequests,
    emitStatus(status, info = {}){
      if (status === 'auth_ok') wsReady = true;
      else if (status === 'reconnecting' || status === 'failed' || status === 'closed' || status === 'error') wsReady = false;
      wsCallbacks.onStatus(status, info);
    },
    emitSnapshot(snapshot){
      wsCallbacks.onSnapshot(snapshot);
    },
    emitReaction(payload){
      wsCallbacks.onReaction({ type: 'table_reaction', payload });
    },
    emitGiftState(payload){ wsCallbacks.onGiftState(payload); },
    emitGift(event){
      wsCallbacks.onGift(event);
    },
    emitDocEvent(type){
      (documentListeners[type] || []).slice().forEach((fn) => fn({ type }));
    }
  };
}

function makeSnapshotPayload(overrides = {}){
  const now = Date.now();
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
      turn: { userId: 'user-1', startedAt: now - 1000, deadlineAt: now + 19000 }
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

  // Inside Christmas window: season() === 'christmas' and active Christmas bots expose character.
  const xmasPayload = makeSnapshotPayload({
    stateVersion: 8,
    public: {
      ...makeSnapshotPayload().public,
      seats: [
        { userId: 'user-1', seatNo: 1, status: 'ACTIVE', isBot: false },
        { userId: 'bot-1', seatNo: 2, status: 'ACTIVE', isBot: true },
        { userId: 'bot-2', seatNo: 3, status: 'ACTIVE', isBot: true },
        { userId: 'bot-3', seatNo: 4, status: 'ACTIVE', isBot: true },
        { userId: 'bot-4', seatNo: 5, status: 'ACTIVE', isBot: true }
      ]
    }
  });
  h.emitSnapshot({ kind: 'stateSnapshot', initial: false, ts: Date.parse('2026-12-28T12:00:00Z'), payload: xmasPayload });
  assert.equal(toolsRef.season(), 'christmas');
  const xmasBotId = ['bot-1', 'bot-2', 'bot-3', 'bot-4'].find((id) => {
    const s = toolsRef.seat(id);
    return s && ['santa', 'rudolph', 'elf'].includes(s.character);
  });
  assert.ok(xmasBotId, 'at least one bot should carry a Christmas character during the window');
  assert.equal(toolsRef.seat('user-1').character, null);

  // After Christmas window (ends 2027-01-07T00:00 Warsaw time): season() and character become null.
  h.emitSnapshot({ kind: 'stateSnapshot', initial: false, ts: Date.parse('2027-01-08T00:00:00Z'), payload: makeSnapshotPayload({
    ...xmasPayload,
    stateVersion: 9
  }) });
  assert.equal(toolsRef.season(), null);
  assert.equal(toolsRef.seat(xmasBotId).character, null);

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
  const klogs = [];
  const storageMap = new Map(Object.entries(options.localStorage || {}));
  const sessionMap = new Map(Object.entries(options.sessionStorage || {}));
  if (options.permission !== false && !options.sessionStorage && options.token !== null && !options.initialPermissionUnknown){
    sessionMap.set('poker:table3d:permission', JSON.stringify({
      owner: options.permissionOwner || 'sub:u1',
      enabled: options.permission !== 'off',
      at: Date.now()
    }));
  }
  const defaultToken = options.signedIn === false ? null : (options.token !== undefined ? options.token : 'h.eyJzdWIiOiJ1MSJ9.s');
  const bridgeMock = options.supabaseBridge !== undefined ? options.supabaseBridge : {
    getAccessToken: async () => (typeof defaultToken === 'function' ? defaultToken() : defaultToken)
  };
  const fetchMock = options.fetch || (async (url) => {
    if (String(url).includes('/.netlify/functions/poker-table3d')){
      return { ok: true, status: 200, json: async () => ({ enabled: options.permission !== 'off' && options.permission !== false }) };
    }
    return { ok: true, status: 200, json: async () => ({}) };
  });

  const sandbox = {
    URL,
    URLSearchParams,
    AbortController,
    Uint8Array,
    atob: (v) => Buffer.from(String(v), 'base64').toString('binary'),
    btoa: (v) => Buffer.from(String(v), 'binary').toString('base64'),
    Date: options.dateNow ? Object.assign(function(...a){ return new Date(...a); }, { now: options.dateNow, parse: Date.parse }) : Date,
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
      BUILD_INFO: options.buildInfo !== undefined ? options.buildInfo : { context: 'production', isPreview: false },
      MOBILE_POKER_CONFIG: options.mobileConfig,
      ArcadeApi: options.arcadeApi,
      SupabaseAuthBridge: bridgeMock,
      I18N: { getLang: () => 'en', t: (k) => k },
      KLog: { log(kind, data){ klogs.push({ kind, data }); } },
      location: { search: options.search || '' },
      localStorage: options.storageThrows ? {
        getItem(){ throw new Error('denied'); },
        setItem(){ throw new Error('denied'); }
      } : {
        getItem: (k) => storageMap.has(k) ? storageMap.get(k) : null,
        setItem: (k, v) => storageMap.set(k, String(v))
      },
      sessionStorage: options.storageThrows ? {
        getItem(){ throw new Error('denied'); },
        setItem(){ throw new Error('denied'); },
        removeItem(){ throw new Error('denied'); }
      } : {
        getItem: (k) => sessionMap.has(k) ? sessionMap.get(k) : null,
        setItem: (k, v) => sessionMap.set(k, String(v)),
        removeItem: (k) => sessionMap.delete(k)
      },
      __PokerV2: Object.assign({
        attachTableView(view){
          attachedView = view;
          return () => { detachCalls += 1; attachedView = null; };
        }
      }, typeof options.tableTheme === 'function' ? { tableTheme: options.tableTheme } : {}),
      PokerTable3DScene: options.sceneApi,
      DecompressionStream: options.unpack === false ? undefined : DecompressionStream,
      addEventListener(type, fn){ windowListeners[type] = windowListeners[type] || []; windowListeners[type].push(fn); },
      removeEventListener(type, fn){ windowListeners[type] = (windowListeners[type] || []).filter((f) => f !== fn); }
    },
    document: {
      readyState: 'complete',
      hidden: Boolean(options.hidden),
      head,
      documentElement: { lang: 'en' },
      body: makeElement('body', 'body'),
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
    fetch: fetchMock
  };
  sandbox.window.document = sandbox.document;
  sandbox.window.fetch = fetchMock;
  sandbox.window.localStorage = sandbox.window.localStorage;
  sandbox.window.sessionStorage = sandbox.window.sessionStorage;

  vm.createContext(sandbox);
  vm.runInContext(loaderSource, sandbox, { filename: 'poker/table3d/loader.js' });

  return {
    sandbox,
    elements,
    head,
    timers,
    klogs,
    advanceTimers,
    getAttachedView: () => attachedView,
    getDetachCalls: () => detachCalls,
    getWebglCalls: () => webglCalls,
    getLoseContextCalls: () => loseContextCalled,
    getStorage: (k) => storageMap.get(k)
  };
}

test('loader: capable() and available() obey capabilities and server permission regardless of BUILD_INFO; tests WebGL2 once and loses context', async () => {
  const android = createLoaderHarness({ mobileConfig: { versionCode: 1 } });
  assert.equal(android.sandbox.window.PokerTable3D.capable(), false);
  assert.equal(android.sandbox.window.PokerTable3D.available(), false);

  const noGl = createLoaderHarness({ webgl2: false });
  assert.equal(noGl.sandbox.window.PokerTable3D.capable(), false);
  assert.equal(noGl.sandbox.window.PokerTable3D.available(), false);

  const cannotUnpack = createLoaderHarness({ unpack: false });
  assert.equal(cannotUnpack.sandbox.window.PokerTable3D.capable(), false);
  assert.equal(cannotUnpack.sandbox.window.PokerTable3D.available(), false);

  const off = createLoaderHarness({ permission: 'off', buildInfo: { context: 'deploy-preview', isPreview: true } });
  await off.sandbox.window.PokerTable3D.refresh();
  assert.equal(off.sandbox.window.PokerTable3D.capable(), true);
  assert.equal(off.sandbox.window.PokerTable3D.available(), false);

  // Even on Production BUILD_INFO, capable + permission 'on' enables 3D.
  const ok = createLoaderHarness({ buildInfo: { context: 'production', isPreview: false }, initialPermissionUnknown: true });
  assert.equal(ok.sandbox.window.PokerTable3D.capable(), true);
  assert.equal(ok.sandbox.window.PokerTable3D.available(), false, 'available stays false while permission is unknown');
  assert.equal(await ok.sandbox.window.PokerTable3D.refresh(), true);
  assert.equal(ok.sandbox.window.PokerTable3D.available(), true);
  assert.equal(ok.sandbox.window.PokerTable3D.available(), true);
  assert.equal(ok.getWebglCalls(), 1, 'WebGL2 probe must run only once');
  assert.equal(ok.getLoseContextCalls(), 1, 'WebGL2 probe context must be lost after probing');
});

test('Android checks only its own permission at the bound API and reads scene assets locally', async () => {
  const origin = 'https://deploy-preview-123--playkcswh.netlify.app';
  const mobileConfig = { apiOrigin: origin };
  const arcadeApi = { url: path => origin + path };
  const calls = [];
  const make = (answer, options = {}) => createLoaderHarness({
    mobileConfig, arcadeApi,
    fetch: async (url, opts) => {
      calls.push([url, opts?.redirect]);
      return { ok: true, json: async () => answer };
    }, ...options
  }).sandbox.window.PokerTable3D;
  const on = { androidEnabled: true };
  for (const options of [{ signedIn: false }, { webgl2: false }, { unpack: false }, { arcadeApi: { url(){ throw new Error('invalid channel'); } } }]){
    assert.equal(await make(on, options).refresh(), false);
  }
  assert.equal(calls.length, 0);
  // A web cache hit, legacy web response or malformed field must not opt in an installed app.
  for (const answer of [{ enabled: true }, { androidEnabled: false }, { androidEnabled: 'true' }]){
    const api = make(answer);
    assert.equal(await api.refresh(), false);
    assert.equal(api.available(), false);
  }
  const api = make(on);
  assert.equal(await api.refresh(), true);
  assert.equal(api.available(), true);
  await api.preload();
  const controller = new AbortController();
  controller.abort();
  await assert.rejects(api.preload({ signal: controller.signal }), { name: 'AbortError' });
  assert.equal(calls.length, 4);
  for (const call of calls) assert.deepEqual(call, [origin + '/.netlify/functions/poker-table3d?platform=android', 'error']);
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

  // 2. timeout when onReady never fires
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
  hTimeout.advanceTimers(90000);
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

  // Another human keeps 3D open (Stage 4 allows humans at cash tables <= 6 seats).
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
  assert.equal(hFlow.elements.pokerTableScreen.classList.contains('poker-view-3d'), true);
  assert.equal(hFlow.elements.pokerLiveNotice.hidden, true);

  // WAITING_NEXT_HAND keeps 3D open even if you.seat is temporarily null.
  view.frame({
    payload: makeSnapshotPayload({
      stateVersion: 6,
      you: { userId: 'user-1', seat: null },
      private: { holeCards: [], playerState: { status: 'WAITING_NEXT_HAND', stack: 100, canRebuy: false } },
      public: {
        ...makeSnapshotPayload().public,
        seats: [
          { userId: 'user-1', seatNo: 1, status: 'WAITING_NEXT_HAND', isBot: false },
          { userId: 'human-2', seatNo: 2, status: 'ACTIVE', isBot: false }
        ]
      }
    }),
    initial: false
  });
  assert.equal(hFlow.elements.pokerTableScreen.classList.contains('poker-view-3d'), true);

  // > 6 seats leaves 3D.
  view.frame({
    payload: makeSnapshotPayload({
      stateVersion: 7,
      table: { tableId: 't1', status: 'OPEN', maxSeats: 9, buyIn: 100 }
    }),
    initial: false
  });
  assert.equal(hFlow.elements.pokerTableScreen.classList.contains('poker-view-3d'), false);

  // Tournament keeps 3D open for a seated player (<= 6 seats); a spectator without a seat leaves 3D.
  let tourneyClosed = 0;
  const hTourney = createLoaderHarness({
    localStorage: { 'poker:table3d:view': '3d' },
    search: '?tableId=t1',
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
  assert.equal(tourneyClosed, 0, 'tournament table with own seat must stay open in 3D via remembered view=3d');
  assert.equal(hTourney.elements.pokerTableScreen.classList.contains('poker-view-3d'), true);
  hTourney.getAttachedView().frame({
    payload: makeSnapshotPayload({
      stateVersion: 2,
      tournament: { tournamentId: 'sng-1' },
      you: { userId: 'spec-1', seat: null }
    }),
    initial: false
  });
  assert.equal(tourneyClosed, 1, 'tournament spectator without a seat must leave 3D');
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
  await hMenu.sandbox.window.PokerTable3D.refresh();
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
    'poker3dTile', 'poker3dQuickTiers', 'poker3dStatus', 'poker3dPlay', 'poker3dNormalFallback',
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
          json: async () => options.progression || {
            availableBuyIns: [100, 250],
            singlePlayerAvailableBuyIns: [100, 500],
            tiers: [{ buyIn: 100, unlocked: true, available: true, stakes: { sb: 1, bb: 2 } }],
            pokerAccess: { effectiveClass: 'NORMAL' }
          }
        };
      }
      if (String(url).includes('poker-quick-seat')){
        if (options.onQuickSeat) return options.onQuickSeat(url, opts);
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
  hOther.elements.pokerQuickSeat.click();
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
  hChanged.elements.pokerQuickTiers.children.find((c) => c.dataset.buyIn === '250').click();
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

test('seam stage 4: social() reactions, blocked filter, bubbles off, gifts, offers, pick(), seat fields, gift fly suppression, and eligibility', async () => {
  const blocked = new Set(['blocked-user']);
  let resolveTargeted;
  const syncStates = [];
  const h = createPokerV2Harness({
    ugc: { isBlocked: (id) => blocked.has(id), tablePlayers(){}, onChange(){} },
    pokerTable3d: { _syncTable(eligible){ syncStates.push(eligible); } },
    onSendTargetedReaction(){
      return new Promise((resolve) => { resolveTargeted = resolve; });
    }
  });
  await new Promise((r) => setImmediate(r));
  await new Promise((r) => setImmediate(r));
  h.emitStatus('auth_ok');

  const basePayload = makeSnapshotPayload({
    stateVersion: 1,
    public: {
      ...makeSnapshotPayload().public,
      seats: [
        { userId: 'user-1', seatNo: 1, status: 'ACTIVE', isBot: false },
        { userId: 'human-2', seatNo: 2, status: 'WAITING_NEXT_HAND', isBot: false, profile: { handle: 'human2', displayName: 'Human Two', avatar: { type: 'default', variant: 'default' }, supporterBadge: 'gold' } },
        { userId: 'blocked-user', seatNo: 3, status: 'OUT_OF_CHIPS', isBot: false, profile: { handle: 'blocked', displayName: 'Blocked', avatar: { type: 'default', variant: 'default' }, supporterBadge: 'silver' } }
      ]
    }
  });
  h.emitSnapshot({ kind: 'stateSnapshot', initial: true, ts: Date.now(), payload: basePayload });

  let tools = null;
  h.sandbox.window.__PokerV2.attachTableView({ attach(t){ tools = t; } });
  assert.equal(syncStates[syncStates.length - 1], true, 'other humans must keep 3D eligible');

  // seat() enrichment: supporter badge, localized note, and blocked status
  const s2 = tools.seat('human-2');
  assert.deepEqual({ ...s2.badge }, { tier: 'gold', label: 'Gold supporter' });
  assert.equal(s2.note, 'NEXT HAND');
  assert.equal(s2.blocked, false);
  const s3 = tools.seat('blocked-user');
  assert.equal(s3.blocked, true);
  assert.equal(s3.badge, null);
  assert.equal(s3.avatar, null);
  assert.equal(s3.note, 'OUT OF CHIPS');

  // Reaction from person -> bubbles and gestures; blocked user -> ignored
  h.emitReaction({ seatNo: 2, reactionKey: 'wow' });
  h.emitReaction({ seatNo: 3, reactionKey: 'haha' });
  let soc = tools.social();
  assert.equal(soc.bubbles.length, 1);
  assert.equal(soc.bubbles[0].who, 'human-2');
  assert.ok(soc.bubbles[0].id && soc.bubbles[0].emoji && soc.bubbles[0].text);
  assert.equal(soc.gestures.length, 1);
  assert.equal(soc.gestures[0].who, 'human-2');
  assert.equal(soc.gestures[0].key, 'wow');
  const prevBubbleId = soc.bubbles[0].id;
  const prevSeq = soc.gestures[0].seq;

  // Switching bubbles off clears bubbles and stops future bubbles, while gestures continue to record
  h.elements.pokerReactionBubblesPreference.checked = false;
  h.elements.pokerReactionBubblesPreference.dispatchEvent({ type: 'change' });
  h.emitReaction({ seatNo: 2, reactionKey: 'cheers' });
  soc = tools.social();
  assert.equal(soc.bubbles.length, 0);
  assert.equal(soc.gestures.length, 2);
  assert.equal(soc.gestures[1].key, 'cheers');
  assert.ok(soc.gestures[1].seq > prevSeq);

  // Bubbles back on -> new bubble gets new id
  h.elements.pokerReactionBubblesPreference.checked = true;
  h.elements.pokerReactionBubblesPreference.dispatchEvent({ type: 'change' });
  h.emitReaction({ seatNo: 2, reactionKey: 'hello' });
  assert.notEqual(tools.social().bubbles[0].id, prevBubbleId);

  // Gift + blocked sender + flying gift suppressed in poker-view-3d
  const giftId1 = '00000000-0000-4000-8000-0000000000a1';
  const giftIdBlocked = '00000000-0000-4000-8000-0000000000a2';
  h.elements.pokerTableScreen.classList.add('poker-view-3d');
  h.emitGift({ eventId: giftId1, senderSeatNo: 2, recipientSeatNo: 1, giftKey: 'beer' });
  h.emitGift({ eventId: giftIdBlocked, senderSeatNo: 3, recipientSeatNo: 1, giftKey: 'pizza' });
  assert.equal(h.sandbox.document.body.children.some((n) => n.className === 'poker-gift-fly'), false, 'flying gift must not draw in 3D view');
  assert.equal(h.elements.pokerGiftNotice.hidden, false, 'gift notice remains visible in 3D view');
  soc = tools.social();
  assert.deepEqual(JSON.parse(JSON.stringify(soc.gifts['user-1'])), [{ key: 'beer' }]);
  assert.equal(soc.moves.length, 1);
  assert.deepEqual({ from: soc.moves[0].from, to: soc.moves[0].to, key: soc.moves[0].key }, { from: 'human-2', to: 'user-1', key: 'beer' });
  assert.ok(soc.moves[0].seq > prevSeq);

  // Blocking somebody also takes away what is still waiting to be shown
  blocked.add('human-2');
  soc = tools.social();
  assert.deepEqual([soc.bubbles.length, soc.gestures.length, soc.moves.length, Object.keys(soc.gifts).length], [0, 0, 0, 0]);
  // The server repeats gifts without the sender: those of a blocked player still do not come back
  h.emitGiftState({ seats: [{ seatNo: 1, userId: 'user-1', recentGifts: [{ eventId: giftId1, giftKey: 'beer' }, { eventId: giftIdBlocked, giftKey: 'pizza' }] }] });
  assert.equal(tools.social().gifts['user-1'], undefined);
  blocked.delete('human-2');
  assert.deepEqual(JSON.parse(JSON.stringify(tools.social().gifts['user-1'])), [{ key: 'beer' }]);
  assert.equal(tools.social().moves.length, 1);

  // The view may come before the live event that names the sender, and that sender is not forgotten while the gift is shown
  const giftEarly = '00000000-0000-4000-8000-0000000000a3';
  const early = { seats: [{ seatNo: 1, userId: 'user-1', recentGifts: [{ eventId: giftEarly, giftKey: 'pizza' }] }] };
  h.emitGiftState(early);
  h.emitGift({ eventId: giftEarly, senderSeatNo: 3, recipientSeatNo: 1, giftKey: 'pizza' });
  assert.equal(tools.social().gifts['user-1'], undefined, 'the late event names a blocked sender');
  for (let i = 0; i < 300; i += 1) h.emitGift({ eventId: '00000000-0000-4000-8000-' + String(i).padStart(12, '0'), senderSeatNo: 1, recipientSeatNo: 2, giftKey: 'beer' });
  h.emitGiftState(early);
  assert.equal(tools.social().gifts['user-1'], undefined, 'many later gifts do not push the sender out');

  // pick() opens gift shop with allowed recipient selected when no offer is open
  h.elements.pokerGiftShop.hidden = true;
  tools.pick('human-2');
  assert.equal(h.elements.pokerGiftShop.hidden, false);
  assert.equal(h.elements.pokerGiftRecipient.dataset.value, '2');

  // Eligibility: WAITING_NEXT_HAND -> true
  h.emitSnapshot({
    kind: 'stateSnapshot',
    initial: false,
    ts: Date.now(),
    payload: {
      ...basePayload,
      stateVersion: 2,
      you: { userId: 'user-1', seat: null },
      private: { holeCards: [], playerState: { status: 'WAITING_NEXT_HAND', stack: 100, canRebuy: false } },
      public: {
        ...basePayload.public,
        hand: { handId: 'h-next', status: 'PREFLOP', dealerSeatNo: 1 },
        seats: [
          { userId: 'user-1', seatNo: 1, status: 'WAITING_NEXT_HAND', isBot: false },
          { userId: 'human-2', seatNo: 2, status: 'ACTIVE', isBot: false }
        ]
      }
    }
  });
  assert.equal(syncStates[syncStates.length - 1], true, 'WAITING_NEXT_HAND must keep 3D eligible');

  // Restore eligible 6-seat cash table before settlement offer test
  h.emitSnapshot({
    kind: 'stateSnapshot',
    initial: false,
    ts: Date.now(),
    payload: {
      ...basePayload,
      stateVersion: 3
    }
  });
  assert.equal(syncStates[syncStates.length - 1], true);

  // Targeted offer in settlement appears in offers; pick() sends targeted reaction and hides pending offer
  const settleNow = Date.now();
  h.emitSnapshot({
    kind: 'stateSnapshot',
    initial: false,
    ts: settleNow,
    payload: {
      ...basePayload,
      stateVersion: 4,
      public: {
        ...basePayload.public,
        settlementRevealDueAt: settleNow + 10000,
        hand: { handId: 'h1', status: 'SETTLED', dealerSeatNo: 1 },
        showdown: {
          handId: 'h1',
          reason: 'computed',
          potAwardedTotal: 100,
          potsAwarded: [{ amount: 100, winners: ['human-2'], eligibleUserIds: ['user-1', 'human-2'] }]
        },
        handSettlement: { handId: 'h1', settledAt: new Date(settleNow).toISOString(), payouts: { 'human-2': 100 } },
        pot: { total: 0 }
      }
    }
  });
  assert.deepEqual(JSON.parse(JSON.stringify(tools.social().offers)), ['human-2']);
  tools.pick('human-2');
  assert.equal(h.sentTargetedReactions.length, 1);
  assert.deepEqual({ ...h.sentTargetedReactions[0] }, { targetSeatNo: 2, handId: 'h1' });
  assert.deepEqual(JSON.parse(JSON.stringify(tools.social().offers)), [], 'pending targeted reaction must be omitted from offers');
  resolveTargeted({ ok: true });
  await new Promise((r) => setImmediate(r));

  // Eligibility: > 6 seats -> false, tournament -> false (with settle timer expired / initial=true bypasses reveal defer)
  h.emitSnapshot({
    kind: 'stateSnapshot',
    initial: true,
    ts: Date.now(),
    payload: {
      ...basePayload,
      stateVersion: 5,
      public: {
        ...basePayload.public,
        seats: [
          { userId: 'user-1', seatNo: 1, status: 'ACTIVE', isBot: false },
          { userId: 'human-2', seatNo: 2, status: 'ACTIVE', isBot: false },
          { userId: 'human-3', seatNo: 3, status: 'ACTIVE', isBot: false },
          { userId: 'human-4', seatNo: 4, status: 'ACTIVE', isBot: false },
          { userId: 'human-5', seatNo: 5, status: 'ACTIVE', isBot: false },
          { userId: 'human-6', seatNo: 6, status: 'ACTIVE', isBot: false },
          { userId: 'human-7', seatNo: 7, status: 'ACTIVE', isBot: false }
        ]
      }
    }
  });
  assert.equal(syncStates[syncStates.length - 1], false, '> 6 seats must make 3D ineligible');

  h.emitSnapshot({
    kind: 'stateSnapshot',
    initial: true,
    ts: Date.now(),
    payload: {
      ...basePayload,
      stateVersion: 6,
      tournament: { tournamentId: 'sng-1', state: 'RUNNING', series: { theme: 'royal' } }
    }
  });
  assert.equal(syncStates[syncStates.length - 1], true, 'seated tournament player must keep 3D eligible');
  assert.equal(tools.theme(), 'royal-gold', 'tools.theme() must return series theme during series tournament');

  // A scene that is no longer attached cannot act on the page
  h.elements.pokerGiftShop.hidden = true;
  h.sandbox.window.__PokerV2.attachTableView({ frame(){} });
  tools.pick('human-2');
  assert.equal(h.elements.pokerGiftShop.hidden, true);

  // Guest mode -> ineligible
  const guestStates = [];
  const hGuest = createPokerV2Harness({
    guest: true,
    sessionStorage: { 'poker:guestSession': JSON.stringify({ token: makeJwt('guest-1'), tableId: 't1', expiresAt: Date.now() + 60000 }) },
    pokerTable3d: { _syncTable(eligible){ guestStates.push(eligible); } }
  });
  await new Promise((r) => setImmediate(r));
  await new Promise((r) => setImmediate(r));
  hGuest.emitStatus('auth_ok');
  hGuest.emitSnapshot({
    kind: 'stateSnapshot',
    initial: true,
    ts: Date.now(),
    payload: makeSnapshotPayload({ you: { userId: 'guest-1', seat: 1 }, public: { ...makeSnapshotPayload().public, seats: [{ userId: 'guest-1', seatNo: 1, status: 'ACTIVE', isBot: false }, { userId: 'bot-1', seatNo: 2, status: 'ACTIVE', isBot: true }] } })
  });
  assert.equal(guestStates[guestStates.length - 1], false, 'guest mode must make 3D ineligible');
});

test('lobby: Poker 3D tile is online-only, starts online quick-seat with view=3d, prevents concurrent requests, and resumes cash', async () => {
  assert.equal(pokerIndexHtml.includes('poker3dModeSwitch'), false, 'mode switch markup must be removed');
  assert.equal(pokerIndexHtml.includes('poker3dResumeShell'), false, 'bots resume markup on 3D tile must be removed');

  // 1. Online start passes view=3d and uses availableBuyIns
  let quickResolve;
  const h = createLobby3dHarness({
    signedIn: true,
    pokerTable3d: { available: () => true, preload: () => Promise.resolve() },
    onQuickSeat(){
      return new Promise((resolve) => {
        quickResolve = resolve;
      });
    }
  });
  await new Promise((r) => setImmediate(r));
  await new Promise((r) => setImmediate(r));

  // Click tier 250 on the 3D tile and start
  h.elements.poker3dQuickTiers.children.find((c) => c.dataset.buyIn === '250').click();
  h.elements.poker3dPlay.click();
  await new Promise((r) => setImmediate(r));
  await new Promise((r) => setImmediate(r));

  // While in flight, clicking Play Online on the normal tile must NOT start a second quick-seat request.
  h.elements.pokerQuickSeat.click();
  const quickReqs = h.fetchRequests.filter((r) => String(r.url).includes('poker-quick-seat'));
  assert.equal(quickReqs.length, 1, 'must not start a second concurrent quick-seat request');
  const sentBody = JSON.parse(quickReqs[0].opts.body);
  assert.equal(sentBody.buyIn, 250);
  assert.equal(sentBody.mode, undefined, '3D tile must send standard online quick-seat payload');

  quickResolve({ ok: true, status: 200, json: async () => ({ ok: true, tableId: 'cash-3d', seatNo: 3 }) });
  await new Promise((r) => setImmediate(r));
  await new Promise((r) => setImmediate(r));
  const navUrl = new URL(h.sandbox.window.location.href, 'https://preview.test');
  assert.equal(navUrl.searchParams.get('tableId'), 'cash-3d');
  assert.equal(navUrl.searchParams.get('view'), '3d');

  // 2. Online resume opens table with resumeOnly=1 and view=3d
  const hResume = createLobby3dHarness({
    signedIn: true,
    progression: {
      availableBuyIns: [100],
      rejoinableTableIds: ['cash-resume-1'],
      singlePlayerAvailableBuyIns: [100],
      pokerAccess: { effectiveClass: 'NORMAL' }
    },
    pokerTable3d: { available: () => true, preload: () => Promise.resolve() }
  });
  await new Promise((r) => setImmediate(r));
  await new Promise((r) => setImmediate(r));
  hResume.elements.poker3dPlay.click();
  await new Promise((r) => setImmediate(r));
  await new Promise((r) => setImmediate(r));
  assert.equal(hResume.fetchRequests.filter((r) => String(r.url).includes('poker-quick-seat')).length, 0);
  const resumeUrl = new URL(hResume.sandbox.window.location.href, 'https://preview.test');
  assert.equal(resumeUrl.searchParams.get('tableId'), 'cash-resume-1');
  assert.equal(resumeUrl.searchParams.get('resumeOnly'), '1');
  assert.equal(resumeUrl.searchParams.get('view'), '3d');
});

test('loader cover: appears only on automatic 3D opening, logs ready time, and hides on ready, leave, button, 25s, and the own turn', async () => {
  const findCover = (h) => h.elements.pokerTableScreen.children.find((c) => c.id === 'pokerTable3dCover');
  const findCoverBtn = (cover) => cover.children[0].children.find((c) => c.id === 'pokerTable3dCoverNormal');

  // 1. Not created when view=2d (even with remembered 3d), waiting=1, unavailable, or plain menu-only page
  assert.equal(Boolean(findCover(createLoaderHarness({ search: '?tableId=t1&view=2d', localStorage: { 'poker:table3d:view': '3d' } }))), false);
  assert.equal(Boolean(findCover(createLoaderHarness({ search: '?waiting=1', localStorage: { 'poker:table3d:view': '3d' } }))), false);
  assert.equal(Boolean(findCover(createLoaderHarness({ search: '?tableId=t1&view=3d', webgl2: false }))), false);
  const hMenuOpen = createLoaderHarness({
    search: '?tableId=t1',
    sceneApi: { open(opts){ opts.onReady(); return { attach(){}, frame(){}, link(){}, visible(){}, sound(){}, resize(){}, close(){} }; } }
  });
  await hMenuOpen.sandbox.window.PokerTable3D.refresh();
  assert.equal(Boolean(findCover(hMenuOpen)), false, 'no cover before manual menu open');
  hMenuOpen.sandbox.window.PokerTable3D._syncTable(true);
  hMenuOpen.elements.pokerMenuPanel.children.find((c) => c.id === 'pokerMenuView3d').click();
  assert.equal(Boolean(findCover(hMenuOpen)), false, 'opening from menu must not show cover');

  // 2. Appears immediately on automatic opening (?tableId=t1&view=3d), disappears AFTER poker-view-3d is set on ready, logs poker_table3d_ready
  let sceneOpts = null;
  let coverDuringReady = null;
  let viewClassDuringReady = null;
  const hReady = createLoaderHarness({
    search: '?tableId=t1&view=3d',
    sceneApi: {
      open(opts){
        sceneOpts = opts;
        return { attach(){}, frame(){}, link(){}, visible(){}, sound(){}, resize(){}, close(){} };
      }
    }
  });
  assert.ok(findCover(hReady), 'cover must exist immediately on mountTable');
  assert.equal(hReady.elements.pokerTableScreen.classList.contains('poker-view-3d--cover'), true);
  hReady.sandbox.window.PokerTable3D._syncTable(true);
  await new Promise((r) => setImmediate(r));
  sceneOpts.onReady();
  viewClassDuringReady = hReady.elements.pokerTableScreen.classList.contains('poker-view-3d');
  coverDuringReady = findCover(hReady);
  assert.equal(viewClassDuringReady, true);
  assert.equal(Boolean(coverDuringReady), false, 'cover must be removed when onReady fires');
  assert.equal(hReady.elements.pokerTableScreen.classList.contains('poker-view-3d--cover'), false);
  const readyLog = hReady.klogs.find((k) => k.kind === 'poker_table3d_ready');
  assert.ok(readyLog && typeof readyLog.data.ms === 'number' && readyLog.data.ms >= 0);

  // 3. Disappears on leave(...)
  let leaveOpts = null;
  const hLeave = createLoaderHarness({
    search: '?tableId=t1&view=3d',
    sceneApi: { open(opts){ leaveOpts = opts; return { attach(){}, frame(){}, link(){}, visible(){}, sound(){}, resize(){}, close(){} }; } }
  });
  assert.ok(findCover(hLeave));
  hLeave.sandbox.window.PokerTable3D._syncTable(true);
  await new Promise((r) => setImmediate(r));
  leaveOpts.onFail(new Error('boom'));
  assert.equal(Boolean(findCover(hLeave)), false);
  assert.equal(hLeave.elements.pokerTableScreen.classList.contains('poker-view-3d--cover'), false);

  // 4. Button writes '2d', stops opening with reason 'menu', and removes cover
  let btnClosed = 0;
  const hBtn = createLoaderHarness({
    localStorage: { 'poker:table3d:view': '3d' },
    search: '?tableId=t1',
    sceneApi: { open(){ return { attach(){}, frame(){}, link(){}, visible(){}, sound(){}, resize(){}, close(){ btnClosed += 1; } }; } }
  });
  const coverBtn = findCoverBtn(findCover(hBtn));
  hBtn.sandbox.window.PokerTable3D._syncTable(true);
  await new Promise((r) => setImmediate(r));
  coverBtn.click();
  assert.equal(Boolean(findCover(hBtn)), false);
  assert.equal(hBtn.getStorage('poker:table3d:view'), '2d');
  assert.equal(btnClosed, 1);
  assert.ok(hBtn.klogs.some((k) => k.kind === 'poker_table3d_leave' && k.data.reason === 'menu'));

  // 5. 25s max timeout removes cover and leaves no dangling timers when never eligible
  const h25 = createLoaderHarness({
    localStorage: { 'poker:table3d:view': '3d' },
    search: '?tableId=t1'
  });
  assert.ok(findCover(h25));
  h25.advanceTimers(24999);
  assert.ok(findCover(h25));
  h25.advanceTimers(1);
  assert.equal(Boolean(findCover(h25)), false, 'cover must vanish after 25s without seat');
  assert.equal(h25.timers.some((t) => !t.cleared), false, 'no leftover cover timer after 25s');

  // A watcher or a guest gets the normal table at once; "not seated yet" alone keeps the cover
  const hWatch = createLoaderHarness({ localStorage: { 'poker:table3d:view': '3d' }, search: '?tableId=t1' });
  hWatch.sandbox.window.PokerTable3D._syncTable(false, false);
  assert.ok(findCover(hWatch), 'cover stays while the seat is on its way');
  hWatch.sandbox.window.PokerTable3D._syncTable(false, true);
  assert.equal(Boolean(findCover(hWatch)), false, 'no cover once 3D is ruled out');
  assert.equal(hWatch.timers.some((t) => !t.cleared), false);

  // 6. With 8s left of the own turn the cover hides, even before the scene script has loaded; the scene still takes over onReady
  let turnOpts = null;
  const hTurn = createLoaderHarness({
    search: '?tableId=t1&view=3d',
    sceneApi: {
      open(opts){
        turnOpts = opts;
        return { attach(){}, frame(){}, link(){}, visible(){}, sound(){}, resize(){}, close(){} };
      }
    }
  });
  hTurn.sandbox.window.PokerTable3D._syncTable(true, false, 20000);
  hTurn.advanceTimers(6000);
  hTurn.sandbox.window.PokerTable3D._syncTable(true, false, 13000);
  hTurn.advanceTimers(4999);
  assert.ok(findCover(hTurn), 'cover remains while more than 8s of the turn are left');
  hTurn.advanceTimers(1);
  assert.equal(Boolean(findCover(hTurn)), false, 'cover must hide with 8s of the turn left, by the latest clock');
  await new Promise((r) => setImmediate(r));
  assert.equal(hTurn.elements.pokerTableScreen.classList.contains('poker-view-3d'), false);
  turnOpts.onReady();
  assert.equal(hTurn.elements.pokerTableScreen.classList.contains('poker-view-3d'), true, 'scene still takes over when ready');
});

test('stage 5: tournament eligibility (busted, finished, spectator, >6 seats, waiting room), series theme(), choice/choose, and single-flight preload', async () => {
  // 1. choice(), choose(), waiting room blocking, and single-flight preload dedup
  let manifestFetches = 0;
  let resolveManifest;
  const hLoader = createLoaderHarness({
    search: '?waiting=1',
    fetch: async (url) => {
      if (url === '/poker/table3d/files.json'){
        manifestFetches += 1;
        return new Promise((resolve) => {
          resolveManifest = () => resolve({
            ok: true,
            json: async () => ({ core: [{ path: 'core/a.glb', bytes: 100 }], crew: { vegas: [], marek: [] } })
          });
        });
      }
      return { ok: true, arrayBuffer: async () => new ArrayBuffer(0) };
    }
  });
  const api = hLoader.sandbox.window.PokerTable3D;
  assert.equal(api.choice(), false);
  api.choose(true);
  assert.equal(api.choice(), true);
  assert.equal(hLoader.getStorage('poker:table3d:view'), '3d');
  api.choose(false);
  assert.equal(api.choice(), false);
  assert.equal(hLoader.getStorage('poker:table3d:view'), '2d');

  // Waiting room (?waiting=1): never opens 3D or shows the menu button even when choice() is true and _syncTable(true) is called
  api.choose(true);
  api._syncTable(true);
  const waitMenuBtn = hLoader.elements.pokerMenuPanel.children.find((c) => c.id === 'pokerMenuView3d');
  assert.equal(waitMenuBtn.hidden, true, 'waiting room must hide 3D menu button');
  assert.equal(hLoader.elements.pokerTableScreen.classList.contains('poker-view-3d'), false);

  // Two concurrent preloads share one download (no second fetch of files.json)
  const p1 = api.preload();
  const p2 = api.preload();
  await new Promise((r) => setImmediate(r));
  assert.equal(manifestFetches, 1, 'concurrent preloads must share a single running download');
  resolveManifest();
  await Promise.all([p1, p2]);

  // 2. poker-v2 eligibility for tournament seated, busted (OUT_OF_CHIPS), finished, spectator, >6 seats, and series theme()
  const syncStates = [];
  const h = createPokerV2Harness({
    search: '?tableId=tourney-42',
    pokerTable3d: { _syncTable(eligible){ syncStates.push(eligible); } }
  });
  await new Promise((r) => setImmediate(r));
  await new Promise((r) => setImmediate(r));
  h.emitStatus('auth_ok');

  let tools = null;
  h.sandbox.window.__PokerV2.attachTableView({ attach(t){ tools = t; } });

  const tourneyBase = makeSnapshotPayload({
    stateVersion: 1,
    table: { tableId: 'tourney-42', status: 'OPEN', maxSeats: 6, buyIn: 100 },
    tournament: { tournamentId: 't-1', state: 'RUNNING', series: { theme: 'midnight' } },
    public: {
      ...makeSnapshotPayload().public,
      seats: [
        { userId: 'user-1', seatNo: 1, status: 'ACTIVE', isBot: false },
        { userId: 'human-2', seatNo: 2, status: 'ACTIVE', isBot: false }
      ]
    }
  });
  tourneyBase.tableId = 'tourney-42';
  h.emitSnapshot({ kind: 'stateSnapshot', initial: true, ts: Date.now(), payload: tourneyBase });
  assert.equal(syncStates[syncStates.length - 1], true, 'seated tournament player must be eligible');
  assert.equal(tools.theme(), 'midnight-sapphire', 'series midnight must map to midnight-sapphire');

  // Tournament player without chips (OUT_OF_CHIPS) stays eligible, and after FINISHED
  h.emitSnapshot({
    kind: 'stateSnapshot',
    initial: false,
    ts: Date.now(),
    payload: {
      ...tourneyBase,
      stateVersion: 2,
      tournament: { tournamentId: 't-1', state: 'FINISHED', series: { theme: 'champions' } },
      public: {
        ...tourneyBase.public,
        stacks: { 'user-1': 0, 'human-2': 200 },
        seats: [
          { userId: 'user-1', seatNo: 1, status: 'OUT_OF_CHIPS', isBot: false },
          { userId: 'human-2', seatNo: 2, status: 'ACTIVE', isBot: false }
        ]
      },
      private: { holeCards: [], playerState: { status: 'OUT_OF_CHIPS', stack: 0, canRebuy: false } }
    }
  });
  assert.equal(syncStates[syncStates.length - 1], true, 'busted/finished tournament player with seat stays eligible');
  assert.equal(tools.theme(), 'emerald-palace');

  // Tournament without series falls back to resolveTableThemeId(tableId)
  h.emitSnapshot({
    kind: 'stateSnapshot',
    initial: false,
    ts: Date.now(),
    payload: {
      ...tourneyBase,
      stateVersion: 3,
      tournament: { tournamentId: 't-1', state: 'RUNNING' }
    }
  });
  assert.ok(['classic-casino', 'royal-gold', 'neon-vegas', 'midnight-sapphire', 'crimson-velvet', 'emerald-palace'].includes(tools.theme()));

  // Tournament with > 6 seats -> ineligible
  h.emitSnapshot({
    kind: 'stateSnapshot',
    initial: false,
    ts: Date.now(),
    payload: {
      ...tourneyBase,
      stateVersion: 4,
      public: {
        ...tourneyBase.public,
        seats: [
          { userId: 'user-1', seatNo: 1, status: 'ACTIVE', isBot: false },
          { userId: 'h2', seatNo: 2, status: 'ACTIVE', isBot: false },
          { userId: 'h3', seatNo: 3, status: 'ACTIVE', isBot: false },
          { userId: 'h4', seatNo: 4, status: 'ACTIVE', isBot: false },
          { userId: 'h5', seatNo: 5, status: 'ACTIVE', isBot: false },
          { userId: 'h6', seatNo: 6, status: 'ACTIVE', isBot: false },
          { userId: 'h7', seatNo: 7, status: 'ACTIVE', isBot: false }
        ]
      }
    }
  });
  assert.equal(syncStates[syncStates.length - 1], false, 'tournament with > 6 seats must be ineligible');

  // Spectator without a seat at tournament table -> ineligible
  const specStates = [];
  const hSpec = createPokerV2Harness({
    pokerTable3d: { _syncTable(eligible){ specStates.push(eligible); } }
  });
  await new Promise((r) => setImmediate(r));
  await new Promise((r) => setImmediate(r));
  hSpec.emitStatus('auth_ok');
  hSpec.emitSnapshot({
    kind: 'stateSnapshot',
    initial: true,
    ts: Date.now(),
    payload: makeSnapshotPayload({
      you: { userId: 'user-1', seat: null },
      tournament: { tournamentId: 't-1', state: 'RUNNING' },
      public: {
        ...makeSnapshotPayload().public,
        seats: [
          { userId: 'human-2', seatNo: 2, status: 'ACTIVE', isBot: false },
          { userId: 'human-3', seatNo: 3, status: 'ACTIVE', isBot: false }
        ]
      },
      private: { holeCards: [], playerState: null }
    })
  });
  assert.equal(specStates[specStates.length - 1], false, 'tournament spectator without a seat must not be eligible');

  // Waiting room startWaitingRoom -> ineligible even on langchange render
  const waitSyncStates = [];
  let waitingRoomMounted = 0;
  const hWait = createPokerV2Harness({
    search: '?waiting=1',
    pokerSitGo: { mountWaitingRoom(){ waitingRoomMounted += 1; } },
    pokerTable3d: { _syncTable(eligible){ waitSyncStates.push(eligible); } }
  });
  await new Promise((r) => setImmediate(r));
  await new Promise((r) => setImmediate(r));
  assert.equal(waitingRoomMounted, 1);
  hWait.emitDocEvent('langchange');
  assert.equal(waitSyncStates.some(Boolean), false, 'waiting room must never signal 3D eligible');
});

test('stage 7: table cover waits on unknown permission, hides cleanly on off without error/clearing choice, keeps active 3D, caches per user, and notifies lobby onChange', async () => {
  // 1. Table page with ?view=3d while permission is unknown -> cover shown, scene.js NOT loaded; when off -> cover disappears, no error notice, stored choice preserved
  let resolvePerm;
  let fetchCount = 0;
  const hTableOff = createLoaderHarness({
    search: '?tableId=t1&view=3d',
    localStorage: { 'poker:table3d:view': '3d' },
    initialPermissionUnknown: true,
    fetch: async (url) => {
      if (String(url).includes('/.netlify/functions/poker-table3d')){
        fetchCount += 1;
        return new Promise((resolve) => { resolvePerm = resolve; });
      }
      return { ok: true, json: async () => ({}) };
    }
  });
  assert.ok(hTableOff.elements.pokerTableScreen.children.find((c) => c.id === 'pokerTable3dCover'), 'cover appears while permission is unknown');
  assert.equal(hTableOff.head.children.some((c) => String(c.src || '').includes('scene.js')), false, 'scene.js must not load while permission is unknown');
  hTableOff.sandbox.window.PokerTable3D._syncTable(true);
  assert.equal(hTableOff.head.children.some((c) => String(c.src || '').includes('scene.js')), false, 'syncTable waits for permission answer');
  await new Promise((r) => setImmediate(r));
  resolvePerm({ ok: true, json: async () => ({ enabled: false }) });
  await new Promise((r) => setImmediate(r));
  await new Promise((r) => setImmediate(r));
  assert.equal(fetchCount, 1);
  assert.equal(Boolean(hTableOff.elements.pokerTableScreen.children.find((c) => c.id === 'pokerTable3dCover')), false, 'cover disappears at once when off');
  assert.equal(hTableOff.elements.pokerLiveNotice.hidden, true, 'no error notice when switch is off');
  assert.equal(hTableOff.getStorage('poker:table3d:view'), '3d', 'stored view choice must not change when switch is off');
  assert.equal(hTableOff.head.children.some((c) => String(c.src || '').includes('scene.js')), false);

  // 2. Cached permission stays isolated per user, cleared on sign-out, skips guests/signed-out/incapable, and running 3D stays open when switch turns off
  let currentToken = makeJwt('user-a');
  let serverEnabled = true;
  let apiCalls = 0;
  let nowFake = 1000000;
  let closed = 0;
  const hAuth = createLoaderHarness({
    search: '?tableId=t1&view=3d',
    initialPermissionUnknown: true,
    token: () => currentToken,
    dateNow: () => nowFake,
    sceneApi: { open(opts){ opts.onReady(); return { attach(){}, frame(){}, link(){}, visible(){}, sound(){}, resize(){}, close(){ closed += 1; } }; } },
    fetch: async (url) => {
      if (String(url).includes('/.netlify/functions/poker-table3d')){
        apiCalls += 1;
        return { ok: true, status: 200, json: async () => ({ enabled: serverEnabled }) };
      }
      return { ok: true, json: async () => ({}) };
    }
  });
  hAuth.sandbox.window.PokerTable3D._syncTable(true);
  await new Promise((r) => setImmediate(r));
  await new Promise((r) => setImmediate(r));
  assert.equal(apiCalls, 1);
  assert.equal(hAuth.sandbox.window.PokerTable3D.available(), true);
  assert.equal(hAuth.elements.pokerTableScreen.classList.contains('poker-view-3d'), true);

  // Within 60s for same user -> cache hit, no extra request; turning switch off after TTL must not close active 3D view
  assert.equal(await hAuth.sandbox.window.PokerTable3D.refresh(), true);
  assert.equal(apiCalls, 1, 'cached answer reused for same user within 60s');
  nowFake += 61000;
  serverEnabled = false;
  assert.equal(await hAuth.sandbox.window.PokerTable3D.refresh(), false);
  assert.equal(apiCalls, 2);
  assert.equal(closed, 0, 'running 3D view is not closed when switch turns off');
  assert.equal(hAuth.elements.pokerTableScreen.classList.contains('poker-view-3d'), true);

  // Re-cache 'on' for user-a after TTL expires, then switch to user-b -> user-b must NOT reuse user-a's cached 'on'
  nowFake += 61000;
  serverEnabled = true;
  const [r1, r2] = await Promise.all([
    hAuth.sandbox.window.PokerTable3D.refresh(),
    hAuth.sandbox.window.PokerTable3D.refresh()
  ]);
  assert.equal(r1, true);
  assert.equal(r2, true);
  assert.equal(apiCalls, 3, 'concurrent refresh() calls must share one in-flight request');
  currentToken = makeJwt('user-b');
  serverEnabled = false;
  assert.equal(await hAuth.sandbox.window.PokerTable3D.refresh(), false);
  assert.equal(apiCalls, 4, 'user-b must query endpoint rather than reusing user-a cache');

  // The menu asks again before it opens the 3D table: an old answer or one for another account is not enough
  for (const change of [(x) => { x.now += 61000; x.on = false; }, (x) => { x.who = makeJwt('user-f'); x.on = false; }]) {
    const x = { now: 5000000, on: true, who: makeJwt('user-e') };
    const hTap = createLoaderHarness({
      search: '?tableId=t1', initialPermissionUnknown: true, token: () => x.who, dateNow: () => x.now,
      fetch: async () => ({ ok: true, status: 200, json: async () => ({ enabled: x.on }) })
    });
    await hTap.sandbox.window.PokerTable3D.refresh();
    hTap.sandbox.window.PokerTable3D._syncTable(true);
    const tap = hTap.elements.pokerMenuPanel.children.find((c) => c.id === 'pokerMenuView3d');
    assert.equal(tap.hidden, false);
    change(x);
    tap.click();
    for (let i = 0; i < 3; i += 1) await new Promise((r) => setImmediate(r));
    assert.equal(hTap.head.children.some((c) => String(c.src || '').includes('scene.js')), false);
    assert.equal(tap.hidden, true);
  }

  // Another account signs in while the first one is still being asked: only the answer for the new account counts
  for (const next of [makeJwt('user-d'), null]) {
    let who = makeJwt('user-c');
    const waiting = [];
    const hSwitch = createLoaderHarness({
      initialPermissionUnknown: true,
      supabaseBridge: { getAccessToken: async () => who },
      fetch: (_url, init) => new Promise((done) => { waiting.push([init.headers.Authorization, (enabled) => done({ ok: true, json: async () => ({ enabled }) })]); })
    });
    const api = hSwitch.sandbox.window.PokerTable3D, old = api.refresh();
    await new Promise((r) => setImmediate(r));
    who = next;
    const fresh = api.refresh();
    await new Promise((r) => setImmediate(r));
    waiting[0][1](true);
    await new Promise((r) => setImmediate(r));
    assert.equal(api.available(), false, 'an answer for another account does not count');
    if (next) { assert.equal(waiting[1][0], 'Bearer ' + next); waiting[1][1](true); }
    assert.equal(await fresh, !!next);
    assert.equal(await old, !!next);
    assert.equal(api.available(), !!next);
  }

  // Network error on refresh() -> off
  nowFake += 61000;
  const hErr = createLoaderHarness({
    initialPermissionUnknown: true,
    fetch: async () => { throw new Error('network_down'); }
  });
  assert.equal(await hErr.sandbox.window.PokerTable3D.refresh(), false);
  assert.equal(hErr.sandbox.window.PokerTable3D.available(), false);

  // Signed-out and anonymous guest never query the endpoint and yield available() === false
  currentToken = null;
  assert.equal(await hAuth.sandbox.window.PokerTable3D.refresh(), false);
  currentToken = makeJwt('anon-1', { is_anonymous: true });
  assert.equal(await hAuth.sandbox.window.PokerTable3D.refresh(), false);
  assert.equal(apiCalls, 4, 'signed-out and guest visitors must never fetch endpoint');

  // 3. Lobby tile stays hidden until PokerTable3D.onChange fires true
  let avail = false;
  let onChangeCb = null;
  const hLobbyGate = createLobby3dHarness({
    signedIn: true,
    pokerTable3d: {
      available: () => avail,
      refresh: async () => avail,
      onChange(fn){ onChangeCb = fn; return () => { onChangeCb = null; }; }
    }
  });
  await new Promise((r) => setImmediate(r));
  await new Promise((r) => setImmediate(r));
  assert.equal(hLobbyGate.elements.poker3dTile.hidden, true, 'tile stays hidden while switch is off');
  avail = true;
  onChangeCb(true);
  assert.equal(hLobbyGate.elements.poker3dTile.hidden, false, 'tile reveals once onChange reports available=true');
});

test('fast open: poker-v2 tableTheme() falls back to address tableId before state learns it', async () => {
  const h = createPokerV2Harness({ search: '?tableId=royal-table-42' });
  const initialTheme = h.sandbox.window.__PokerV2.tableTheme();
  assert.ok(['classic-casino', 'royal-gold', 'neon-vegas', 'midnight-sapphire', 'crimson-velvet', 'emerald-palace'].includes(initialTheme));
  assert.notEqual(initialTheme, 'classic-casino', 'royal-table-42 hashes to a non-classic theme or matches state theme');

  await new Promise((r) => setImmediate(r));
  await new Promise((r) => setImmediate(r));
  h.emitStatus('auth_ok');
  h.emitSnapshot({
    kind: 'stateSnapshot',
    initial: true,
    ts: Date.now(),
    payload: makeSnapshotPayload({
      tableId: 'royal-table-42',
      table: { tableId: 'royal-table-42', status: 'OPEN', maxSeats: 6, buyIn: 100 },
      tournament: { tournamentId: 'sng-1', state: 'RUNNING', series: { theme: 'royal' } }
    })
  });
  assert.equal(h.sandbox.window.__PokerV2.tableTheme(), 'royal-gold');
});

test('fast open: warm scene opens before seat is known, ignores hidden page, and is taken over once with callbacks and warmMs', async () => {
  let nowFake = 10000;
  let openCalls = 0;
  let openedOpts = null;
  let visibleCalls = [];
  let attachCalls = 0;
  let frameCalls = 0;
  let resolvePerm;

  const h = createLoaderHarness({
    search: '?tableId=t-fast&view=3d',
    initialPermissionUnknown: true,
    hidden: true,
    dateNow: () => nowFake,
    tableTheme: () => 'royal-gold',
    fetch: async (url) => {
      if (String(url).includes('/.netlify/functions/poker-table3d')){
        return new Promise((resolve) => { resolvePerm = resolve; });
      }
      return { ok: true, json: async () => ({}) };
    },
    sceneApi: {
      open(opts){
        openCalls += 1;
        openedOpts = opts;
        return {
          attach(){ attachCalls += 1; },
          frame(){ frameCalls += 1; },
          link(){},
          visible(v){ visibleCalls.push(v); },
          sound(){},
          resize(){},
          close(){}
        };
      }
    }
  });

  // While permission is unknown, cover is up and open() has not been called yet.
  assert.ok(h.elements.pokerTableScreen.children.find((c) => c.id === 'pokerTable3dCover'));
  assert.equal(openCalls, 0);

  // Permission turns on while cover is still up -> warm scene opens with theme, even while document.hidden is true.
  await new Promise((r) => setImmediate(r));
  resolvePerm({ ok: true, json: async () => ({ enabled: true }) });
  await new Promise((r) => setImmediate(r));
  await new Promise((r) => setImmediate(r));

  assert.equal(openCalls, 1);
  assert.equal(openedOpts.theme, 'royal-gold');
  assert.equal(visibleCalls.length, 0, 'visible() must not be called before takeover');
  assert.equal(h.elements.pokerTableScreen.classList.contains('poker-view-3d'), false);
  const warmCanvas = h.elements.pokerSceneViewport.children.find((c) => c.id === 'pokerTable3dCanvas');
  const warmLayer = h.elements.pokerSceneViewport.children.find((c) => c.id === 'pokerTable3dLayer');
  assert.ok(warmCanvas && warmLayer);

  // READY_TIMEOUT_MS must not count before enter3d().
  nowFake += 1500;
  h.advanceTimers(25000); // cover times out at 25s -> warm scene stays open!
  assert.equal(Boolean(h.elements.pokerTableScreen.children.find((c) => c.id === 'pokerTable3dCover')), false);

  // Seat arrives -> enter3d() takes over warm scene (no second open() call, same canvas/layer).
  const seatAt = nowFake;
  h.sandbox.window.PokerTable3D._syncTable(true);
  await new Promise((r) => setImmediate(r));
  assert.equal(openCalls, 1);
  assert.equal(h.elements.pokerSceneViewport.children.find((c) => c.id === 'pokerTable3dCanvas'), warmCanvas);
  assert.equal(h.elements.pokerSceneViewport.children.find((c) => c.id === 'pokerTable3dLayer'), warmLayer);

  const view = h.getAttachedView();
  assert.ok(view);
  view.attach({});
  view.frame({ payload: makeSnapshotPayload(), initial: true });
  assert.equal(attachCalls, 1);
  assert.equal(frameCalls, 1);

  // Ready timeout starts at enter3d(), so advancing 89s after enter3d() does not time out.
  h.advanceTimers(89000);
  nowFake = seatAt + 500;
  openedOpts.onReady();
  assert.equal(h.elements.pokerTableScreen.classList.contains('poker-view-3d'), true);
  assert.deepEqual(visibleCalls, [false]);
  const readyLog = h.klogs.find((k) => k.kind === 'poker_table3d_ready');
  assert.ok(readyLog && readyLog.data.ms === 500 && readyLog.data.warmMs === 1500);

  // onResult callback given to open() still reaches the taken-over session.
  view.frame({ payload: makeSnapshotPayload({ stateVersion: 2, public: { ...makeSnapshotPayload().public, hand: { handId: 'h1', status: 'SETTLED' } } }), initial: false });
  assert.equal(h.elements.pokerTableScreen.classList.contains('poker-view-3d--hold'), true);
  openedOpts.onResult();
  assert.equal(h.elements.pokerTableScreen.classList.contains('poker-view-3d--hold'), false);

  // Without tableTheme(), no theme option is passed.
  let coldOpts = null;
  const hNoTheme = createLoaderHarness({
    search: '?tableId=t1&view=3d',
    sceneApi: { open(opts){ coldOpts = opts; return { attach(){}, frame(){}, link(){}, visible(){}, sound(){}, resize(){}, close(){} }; } }
  });
  await new Promise((r) => setImmediate(r));
  await new Promise((r) => setImmediate(r));
  assert.equal(Object.prototype.hasOwnProperty.call(coldOpts, 'theme'), false);
});

test('fast open: warm scene is closed and elements removed on Normal view, ruled out, permission off, context lost, and leave', async () => {
  const hasWarmEls = (h) => h.elements.pokerSceneViewport.children.some((c) => c.id === 'pokerTable3dCanvas' || c.id === 'pokerTable3dLayer');

  // 1. "Normal view" button on cover
  let normalClosed = 0;
  const hNormal = createLoaderHarness({
    search: '?tableId=t1&view=3d',
    sceneApi: { open(){ return { attach(){}, frame(){}, link(){}, visible(){}, sound(){}, resize(){}, close(){ normalClosed += 1; } }; } }
  });
  await new Promise((r) => setImmediate(r));
  await new Promise((r) => setImmediate(r));
  assert.equal(hasWarmEls(hNormal), true);
  const coverBtn = hNormal.elements.pokerTableScreen.children.find((c) => c.id === 'pokerTable3dCover').children[0].children.find((c) => c.id === 'pokerTable3dCoverNormal');
  coverBtn.click();
  assert.equal(normalClosed, 1);
  assert.equal(hasWarmEls(hNormal), false);
  assert.equal(hNormal.getStorage('poker:table3d:view'), '2d');

  // 2. Ruled out via _syncTable(false, true)
  let ruledClosed = 0;
  const hRuled = createLoaderHarness({
    search: '?tableId=t1&view=3d',
    sceneApi: { open(){ return { attach(){}, frame(){}, link(){}, visible(){}, sound(){}, resize(){}, close(){ ruledClosed += 1; } }; } }
  });
  await new Promise((r) => setImmediate(r));
  await new Promise((r) => setImmediate(r));
  hRuled.sandbox.window.PokerTable3D._syncTable(false, false);
  assert.equal(ruledClosed, 0, 'not seated yet keeps warm scene');
  hRuled.sandbox.window.PokerTable3D._syncTable(false, true);
  assert.equal(ruledClosed, 1);
  assert.equal(hasWarmEls(hRuled), false);

  // 3. Permission turns off
  let permEnabled = true;
  let nowFake = 10000;
  let permClosed = 0;
  const hPerm = createLoaderHarness({
    search: '?tableId=t1&view=3d',
    initialPermissionUnknown: true,
    dateNow: () => nowFake,
    fetch: async () => ({ ok: true, json: async () => ({ enabled: permEnabled }) }),
    sceneApi: { open(){ return { attach(){}, frame(){}, link(){}, visible(){}, sound(){}, resize(){}, close(){ permClosed += 1; } }; } }
  });
  await new Promise((r) => setImmediate(r));
  await new Promise((r) => setImmediate(r));
  assert.equal(hasWarmEls(hPerm), true);
  nowFake += 61000;
  permEnabled = false;
  await hPerm.sandbox.window.PokerTable3D.refresh();
  assert.equal(permClosed, 1);
  assert.equal(hasWarmEls(hPerm), false);

  // 4. WebGL context lost + leave()
  let lostClosed = 0;
  const hLost = createLoaderHarness({
    search: '?tableId=t1&view=3d',
    sceneApi: { open(){ return { attach(){}, frame(){}, link(){}, visible(){}, sound(){}, resize(){}, close(){ lostClosed += 1; } }; } }
  });
  await new Promise((r) => setImmediate(r));
  await new Promise((r) => setImmediate(r));
  hLost.elements.pokerSceneViewport.children.find((c) => c.id === 'pokerTable3dCanvas').dispatchEvent({ type: 'webglcontextlost' });
  assert.equal(lostClosed, 1);
  assert.equal(hasWarmEls(hLost), false);

  let leaveClosed = 0;
  const hLeave = createLoaderHarness({
    search: '?tableId=t1&view=3d',
    sceneApi: { open(){ return { attach(){}, frame(){}, link(){}, visible(){}, sound(){}, resize(){}, close(){ leaveClosed += 1; } }; } }
  });
  await new Promise((r) => setImmediate(r));
  await new Promise((r) => setImmediate(r));
  hLeave.sandbox.window.PokerTable3D.leave('test');
  assert.equal(leaveClosed, 1);
  assert.equal(hasWarmEls(hLeave), false);
});

test('fast open: failed warm scene is closed, logged, and replaced once on enter3d()', async () => {
  let openCalls = 0;
  let closeCalls = 0;
  const optsList = [];
  const h = createLoaderHarness({
    search: '?tableId=t1&view=3d',
    sceneApi: {
      open(opts){
        openCalls += 1;
        optsList.push(opts);
        return { attach(){}, frame(){}, link(){}, visible(){}, sound(){}, resize(){}, close(){ closeCalls += 1; } };
      }
    }
  });
  await new Promise((r) => setImmediate(r));
  await new Promise((r) => setImmediate(r));
  assert.equal(openCalls, 1);

  optsList[0].onFail(new Error('warm_boom'));
  assert.equal(closeCalls, 1);
  assert.equal(h.elements.pokerSceneViewport.children.some((c) => c.id === 'pokerTable3dCanvas' || c.id === 'pokerTable3dLayer'), false);
  assert.ok(h.klogs.some((k) => k.kind === 'poker_table3d_warm_fail' && k.data.message === 'warm_boom'));
  assert.equal(h.elements.pokerLiveNotice.hidden, true, 'warm failure must not show fallback notice before enter3d');

  // Seat arrives -> enter3d() tries once in the normal way.
  h.sandbox.window.PokerTable3D._syncTable(true);
  await new Promise((r) => setImmediate(r));
  assert.equal(openCalls, 2);
  optsList[1].onReady();
  assert.equal(h.elements.pokerTableScreen.classList.contains('poker-view-3d'), true);
  const readyLog = h.klogs.find((k) => k.kind === 'poker_table3d_ready');
  assert.ok(readyLog && readyLog.data.warmMs === 0);
});

test('fast open: preload appends encoded ?v= only to assets/* paths when manifest.v is present', async () => {
  const withVersionUrls = [];
  const hWith = createLoaderHarness({
    fetch: async (url) => {
      withVersionUrls.push(url);
      if (url === '/poker/table3d/files.json'){
        return {
          ok: true,
          json: async () => ({
            v: 'a1 b+2',
            core: [
              { path: 'assets/back.webp', bytes: 100 },
              { path: 'scene.js', bytes: 200 },
              { path: 'table3d.css', bytes: 50 }
            ],
            crew: {
              vegas: [{ path: 'assets/crew/vegas.p3d', bytes: 100 }],
              marek: [{ path: 'assets/crew/own.p3d', bytes: 100 }]
            }
          })
        };
      }
      return { ok: true, arrayBuffer: async () => new ArrayBuffer(0) };
    }
  });
  await hWith.sandbox.window.PokerTable3D.preload();
  assert.deepEqual(withVersionUrls.sort(), [
    '/poker/table3d/assets/back.webp?v=a1%20b%2B2',
    '/poker/table3d/assets/crew/own.p3d?v=a1%20b%2B2',
    '/poker/table3d/assets/crew/vegas.p3d?v=a1%20b%2B2',
    '/poker/table3d/files.json',
    '/poker/table3d/scene.js',
    '/poker/table3d/table3d.css'
  ]);

  const withoutVersionUrls = [];
  const hWithout = createLoaderHarness({
    fetch: async (url) => {
      withoutVersionUrls.push(url);
      if (url === '/poker/table3d/files.json'){
        return {
          ok: true,
          json: async () => ({
            core: [{ path: 'assets/back.webp', bytes: 100 }, { path: 'scene.js', bytes: 200 }],
            crew: { vegas: [], marek: [] }
          })
        };
      }
      return { ok: true, arrayBuffer: async () => new ArrayBuffer(0) };
    }
  });
  await hWithout.sandbox.window.PokerTable3D.preload();
  assert.deepEqual(withoutVersionUrls.sort(), [
    '/poker/table3d/assets/back.webp',
    '/poker/table3d/files.json',
    '/poker/table3d/scene.js'
  ]);
});
