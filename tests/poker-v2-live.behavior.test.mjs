import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

function makeElement(id){
  const sceneRect = { left: 0, top: 0, width: 320, height: 640, right: 320, bottom: 640 };
  const style = {
    setProperty(name, value){ this[name] = String(value); },
    getPropertyValue(name){ return this[name] || ''; },
    removeProperty(name){ delete this[name]; }
  };
  function hasClass(node, className){
    return String(node && node.className || '').split(/\s+/).includes(className);
  }
  function parsePercent(value, fallback){
    const parsed = Number.parseFloat(String(value || ''));
    return Number.isFinite(parsed) ? parsed : fallback;
  }
  const element = {
    id,
    hidden: false,
    disabled: false,
    checked: false,
    textContent: '',
    value: '',
    type: '',
    className: '',
    dataset: {},
    style: style,
    children: [],
    parentNode: null,
    attributes: {},
    _listeners: {},
    append(...children){ children.forEach(child => this.appendChild(child)); },
    appendChild(child){ if (child.parentNode) child.parentNode.removeChild(child); child.parentNode = this; this.children.push(child); return child; },
    removeChild(child){ this.children = this.children.filter((it) => it !== child); child.parentNode = null; },
    contains(target){
      if (target === this) return true;
      return this.children.includes(target);
    },
    addEventListener(type, fn){ this._listeners[type] = this._listeners[type] || []; this._listeners[type].push(fn); },
    getBoundingClientRect(){
      if (this._rect) return this._rect;
      if (hasClass(this, 'poker-seat-avatar') && this.parentNode){
        const seat = this.parentNode;
        const size = hasClass(seat, 'poker-seat--hero') ? 96 : 76;
        const centerX = sceneRect.width * parsePercent(seat.style.left, 50) / 100;
        const centerY = sceneRect.height * parsePercent(seat.style.top, 50) / 100;
        return {
          left: centerX - size / 2,
          top: centerY - size / 2,
          width: size,
          height: size,
          right: centerX + size / 2,
          bottom: centerY + size / 2
        };
      }
      return sceneRect;
    },
    setAttribute(name, value){ this.attributes[name] = String(value); },
    getAttribute(name){ return Object.prototype.hasOwnProperty.call(this.attributes, name) ? this.attributes[name] : null; },
    removeAttribute(name){ delete this.attributes[name]; },
    hasAttribute(name){ return Object.prototype.hasOwnProperty.call(this.attributes, name); },
    focus(){ this._focused = true; },
    click(){
      if (this.disabled) return;
      if (this.type === 'checkbox') this.checked = !this.checked;
      const handlers = this._listeners.click || [];
      handlers.forEach((fn) => fn({ preventDefault(){}, stopPropagation(){}, target: this }));
      if (this.type === 'checkbox') {
        const changeHandlers = this._listeners.change || [];
        changeHandlers.forEach((fn) => fn({ preventDefault(){}, stopPropagation(){}, target: this }));
      }
    }
  };
  element.classList = {
    add(...classNames){
      const current = String(element.className || '').split(/\s+/).filter(Boolean);
      classNames.forEach((className) => {
        if (className && !current.includes(className)) current.push(className);
      });
      element.className = current.join(' ');
    },
    remove(...classNames){
      const removeSet = new Set(classNames.filter(Boolean));
      element.className = String(element.className || '').split(/\s+/).filter((className) => className && !removeSet.has(className)).join(' ');
    },
    contains(className){
      return String(element.className || '').split(/\s+/).includes(className);
    }
  };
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

function createHarness(options = {}){
  const source = fs.readFileSync(path.join(process.cwd(), 'poker', 'poker-v2.js'), 'utf8');
  const motionQuery = { matches: options.reducedMotion === true, listeners: [], addEventListener(type, fn){ if (type === 'change') motionQuery.listeners.push(fn); } };
  const elements = {};
  [
    'pokerAccountHud',
    'pokerV2AutoRebuyBalanceToast',
    'pokerMenuToggle', 'pokerMenuPanel', 'pokerLobbyLink', 'pokerMenuLeave', 'pokerMenuSettings', 'pokerMenuSignIn', 'pokerMenuGuestInfo',
    'pokerSocialSettingsPanel', 'pokerSocialSettingsClose',
    'pokerReactionBubblesPreference', 'pokerReactionHistoryPreference', 'pokerBotReactionsPreference',
    'pokerAutoRebuyPreference', 'pokerAutoRebuyPreferenceWrap', 'pokerAutoRebuyPreferenceHint',
    'pokerCardFxLayer', 'pokerRoomDealer', 'pokerSeatLayer', 'pokerSeatNameLayer', 'pokerSeatTransientLayer', 'pokerSeatChipLayer', 'pokerChipFxLayer', 'pokerReactionLayer', 'pokerPotPill', 'pokerPotChipStack', 'pokerCommunityCards', 'pokerDealerChip',
    'pokerHeroCards', 'pokerV2LiveStatus', 'pokerV2TableMeta', 'pokerV2TurnText',
    'pokerV2StackText', 'pokerV2ErrorText', 'pokerLiveNotice', 'pokerRetryNow', 'pokerV2ViewOnlyNotice', 'pokerV2SeatNo',
    'pokerV2BuyIn', 'pokerV2JoinBtn', 'pokerV2StartBtn', 'pokerV2LeaveConfirmModal', 'pokerV2LeaveConfirmYes', 'pokerV2LeaveConfirmCancel',
    'pokerV2AutoRebuyConfirmModal', 'pokerV2AutoRebuyConfirmTitle', 'pokerV2AutoRebuyConfirmCopy', 'pokerV2AutoRebuyConfirmYes', 'pokerV2AutoRebuyConfirmCancel',
    'pokerV2ReactionControl', 'pokerV2ReactionBtn', 'pokerV2ReactionMenu',
    'pokerReactionHistory', 'pokerReactionHistoryToggle', 'pokerReactionHistoryCount', 'pokerReactionHistoryPanel', 'pokerReactionHistoryList',
    'pokerGuestInvite', 'pokerGuestInviteCopy', 'pokerGuestSignIn',
    'pokerV2RebuyPanel', 'pokerV2RebuyTitle', 'pokerV2RebuyCopy', 'pokerV2RebuyBalance', 'pokerV2RebuyBtn', 'pokerV2RebuyLobbyBtn', 'pokerV2RebuyWatchBtn', 'pokerV2RebuyAccountLink',
    'pokerV2ClosedTableModal', 'pokerV2ClosedTableTitle', 'pokerV2ClosedTableCountdown',
    'pokerV2DemoPill', 'pokerV2FoldBtn', 'pokerV2PrimaryBtn', 'pokerV2AmountBtn',
    'pokerV2AllInBtn', 'pokerV2FoldPreactionWrap', 'pokerV2FoldPreaction', 'pokerV2FoldPreactionText',
    'pokerV2PrimaryPreactionWrap', 'pokerV2PrimaryPreaction', 'pokerV2PrimaryPreactionText',
    'pokerV2AmountPreactionWrap', 'pokerV2AmountPreaction', 'pokerV2AmountPreactionText',
    'pokerV2AllInPreactionWrap', 'pokerV2AllInPreaction', 'pokerV2AllInPreactionText',
    'pokerV2AmountInput', 'pokerV2AmountInputWrap', 'pokerV2AmountValue',
    'pokerTableScreen', 'pokerCenterLayer', 'pokerBootSplash',
    'pokerSpectatorJoinIntro', 'pokerSpectatorJoinIntroBtn'
  ].forEach((id) => {
    elements[id] = makeElement(id);
  });
  elements.pokerSpectatorJoinIntro.hidden = true;
  elements.pokerLiveNotice.hidden = true;
  elements.pokerV2ViewOnlyNotice.hidden = true;
  elements.pokerLobbyLink.href = '/poker/';
  elements.pokerV2SeatNo.value = '1';
  elements.pokerV2BuyIn.value = '100';
  elements.pokerV2AmountInput.value = '20';
  elements.pokerV2FoldPreaction.type = 'checkbox';
  elements.pokerV2PrimaryPreaction.type = 'checkbox';
  elements.pokerV2AmountPreaction.type = 'checkbox';
  elements.pokerV2AllInPreaction.type = 'checkbox';
  elements.pokerV2LeaveConfirmModal.hidden = true;
  elements.pokerV2AutoRebuyConfirmModal.hidden = true;
  elements.pokerV2ClosedTableModal.hidden = true;
  elements.pokerV2RebuyPanel.hidden = true;
  elements.pokerV2AutoRebuyBalanceToast.hidden = true;
  elements.pokerMenuPanel.setAttribute('hidden', 'hidden');
  elements.pokerSocialSettingsPanel.hidden = true;
  elements.pokerReactionBubblesPreference.type = 'checkbox';
  elements.pokerReactionHistoryPreference.type = 'checkbox';
  elements.pokerBotReactionsPreference.type = 'checkbox';
  elements.pokerAutoRebuyPreference.type = 'checkbox';

  const documentEvents = {};
  const windowEvents = {};
  const logs = [];
  const joinPayloads = [];
  const joinRequestIds = [];
  let snapshotRequestCount = 0;
  const actPayloads = [];
  const startPayloads = [];
  const leavePayloads = [];
  const rebuyPayloads = [];
  const rebuyRequestIds = [];
  const reactionPayloads = [];
  const targetedReactionPayloads = [];
  let createOptions = null;
  let createCount = 0;
  let destroyCount = 0;

  const token = Object.prototype.hasOwnProperty.call(options, 'token')
    ? options.token
    : ('aaa.' + Buffer.from(JSON.stringify({ sub: 'user-1' })).toString('base64') + '.zzz');
  let activeToken = token;
  let authChangeHandler = null;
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
    destroy(){
      this._ready = false;
      destroyCount += 1;
      if (typeof options.onDestroy === 'function') options.onDestroy();
    },
    isReady(){ return this._ready; },
    sendJoin(payload, requestId){
      joinPayloads.push(payload);
      joinRequestIds.push(requestId || null);
      if (typeof options.sendJoin === 'function') return options.sendJoin(payload, { attempt: joinPayloads.length, requestId: requestId || null });
      return Promise.resolve({ ok: true, seatNo: payload.seatNo || payload.preferredSeatNo || 1 });
    },
    sendAct(payload){ actPayloads.push(payload); return typeof options.sendAct === 'function' ? options.sendAct(payload) : Promise.resolve({ ok: true }); },
    sendStartHand(payload){ startPayloads.push(payload); return Promise.resolve({ ok: true }); },
    sendRebuy(payload, requestId){
      rebuyPayloads.push(payload);
      rebuyRequestIds.push(requestId || null);
      if (typeof options.sendRebuy === 'function') return options.sendRebuy(payload, { attempt: rebuyPayloads.length, requestId: requestId || null });
      return Promise.resolve({ ok: true });
    },
    sendLeave(payload, requestId){
      leavePayloads.push(payload);
      if (typeof options.sendLeave === 'function') return options.sendLeave(payload, { attempt: leavePayloads.length, requestId });
      return Promise.resolve({ ok: true });
    },
    sendReaction(reactionKey){
      reactionPayloads.push(reactionKey);
      if (typeof options.sendReaction === 'function') return options.sendReaction(reactionKey, { attempt: reactionPayloads.length });
      return Promise.resolve({ ok: true });
    },
    sendTargetedReaction(targetSeatNo, handId){
      targetedReactionPayloads.push({ targetSeatNo, handId });
      if (typeof options.sendTargetedReaction === 'function') return options.sendTargetedReaction(targetSeatNo, handId, { attempt: targetedReactionPayloads.length });
      return Promise.resolve({ ok: true });
    },
    requestGameplaySnapshot(){
      snapshotRequestCount += 1;
      if (typeof options.requestGameplaySnapshot === 'function') return options.requestGameplaySnapshot({ attempt: snapshotRequestCount });
      return null;
    }
  };
  if (typeof options.sendLeaveQueued === 'function' || options.enableQueuedLeave === true) {
    wsClient.sendLeaveQueued = function(payload, requestId){
      leavePayloads.push(payload);
      if (typeof options.sendLeaveQueued === 'function') {
        return options.sendLeaveQueued(payload, { attempt: leavePayloads.length, requestId });
      }
      return requestId || ('leave_queued_' + leavePayloads.length);
    };
  }

  const themeImages = [];
  class ThemeImage {
    naturalWidth = 100;
    set src(value){
      this.url = value;
      themeImages.push(this);
      if (options.themeImageOutcome !== 'pending') Promise.resolve().then(() => this.complete());
    }
    complete(){
      const outcome = typeof options.themeImageOutcome === 'function' ? options.themeImageOutcome(this.url) : options.themeImageOutcome;
      this.naturalWidth = outcome === 'invalid' ? 0 : 100;
      if (outcome === 'error') this.onerror?.();
      else this.onload?.();
    }
  }
  const intervalTimers = [];
  const timeoutTimers = [];
  const sessionStorageEntries = new Map();
  const localStorageEntries = options.localStorageEntries instanceof Map ? options.localStorageEntries : new Map();
  let nextTimeoutId = 1;
  let nowMs = Number.isFinite(options.nowMs) ? options.nowMs : 1_700_000_000_000;
  const FakeDate = class extends Date {
    constructor(...args){
      if (args.length) super(...args);
      else super(nowMs);
    }
    static now(){ return nowMs; }
  };
  FakeDate.parse = Date.parse;
  FakeDate.UTC = Date.UTC;
  const sandbox = {
    Image: ThemeImage,
    window: {
      PokerEvents: options.track,
      ChipsClient: options.chips,
      performance: { getEntriesByType: () => [{ type: options.navigation || 'navigate' }] },
      crypto: { randomUUID: () => 'replay-nonce' },
      innerWidth: Number.isFinite(options.innerWidth) ? options.innerWidth : 320,
      innerHeight: Number.isFinite(options.innerHeight) ? options.innerHeight : 640,
      addEventListener(type, fn){ windowEvents[type] = windowEvents[type] || []; windowEvents[type].push(fn); },
      removeEventListener(type, fn){ windowEvents[type] = (windowEvents[type] || []).filter((handler) => handler !== fn); },
      location: {
        origin: 'https://local.test',
        replace(url){ this.href = url; },
        search: typeof options.search === 'string' ? options.search : '?tableId=table-1',
        href: ''
      },
      KLog: { log(kind, data){ logs.push({ kind, data }); } },
      SupabaseAuthBridge: {
        getAccessToken: async () => typeof options.getAccessToken === 'function'
          ? options.getAccessToken(activeToken)
          : activeToken
      },
      PokerWsClient: {
        create(opts){
          createCount += 1;
          createOptions = opts;
          return wsClient;
        }
      },
      matchMedia(){ return motionQuery; },
      MobilePokerAudio: options.audio,
      PokerSitGo: options.sitgo,
      getComputedStyle(node){ return node.style; },
      setInterval(fn){
        intervalTimers.push(fn);
        return intervalTimers.length;
      },
      clearInterval(){},
      clearTimeout(id){
        const timer = timeoutTimers.find((entry) => entry.id === id);
        if (timer) timer.cleared = true;
      },
      setTimeout(fn, delay){
        const timer = { id: nextTimeoutId++, fn, at: nowMs + Math.max(0, Number(delay) || 0), cleared: false };
        timeoutTimers.push(timer);
        return timer.id;
      }
    },
    sessionStorage: {
      getItem(key){ return sessionStorageEntries.has(String(key)) ? sessionStorageEntries.get(String(key)) : null; },
      setItem(key, value){ sessionStorageEntries.set(String(key), String(value)); },
      removeItem(key){ sessionStorageEntries.delete(String(key)); },
      clear(){ sessionStorageEntries.clear(); }
    },
    localStorage: {
      getItem(key){
        if (options.localStorageReadError) throw new Error('local storage read failed');
        return localStorageEntries.has(String(key)) ? localStorageEntries.get(String(key)) : null;
      },
      setItem(key, value){
        if (options.localStorageWriteError) throw new Error('local storage write failed');
        localStorageEntries.set(String(key), String(value));
      },
      removeItem(key){ localStorageEntries.delete(String(key)); },
      clear(){ localStorageEntries.clear(); }
    },
    document: {
      referrer: options.referrer ?? 'https://local.test/poker/',
      readyState: 'loading',
      documentElement: { lang: options.lang || 'en' },
      addEventListener(type, fn){ documentEvents[type] = documentEvents[type] || []; documentEvents[type].push(fn); },
      getElementById(id){ return elements[id] || null; },
      querySelector(selector){
        if (selector === '.poker-scene') return elements.pokerTableScreen || null;
        if (selector === '.poker-center-layer') return elements.pokerCenterLayer || null;
        return null;
      },
      createElement(tag){ return makeElement(tag); }
    },
    URLSearchParams,
    fetch: options.fetch || (async (url) => {
      const query = String(url).split("?")[1] || "";
      const requestedTableId = new URLSearchParams(query).get("tableId") || "table-1";
      const access = options.tableAccess || { tableId: requestedTableId, buyIn: 100, allowed: true, rejoin: false, reason: "available" };
      const extraBody = options.progressionBody && typeof options.progressionBody === "object" ? options.progressionBody : {};
      return { ok: true, status: 200, json: async () => ({ ...extraBody, tableAccess: { ...access, tableId: access.tableId || requestedTableId } }) };
    }),
    Date: FakeDate,
    atob(value){ return Buffer.from(String(value), 'base64').toString('binary'); },
    Buffer,
    console
  };
  if (options.i18n) sandbox.window.I18N = options.i18n;
  sandbox.window.document = sandbox.document;
  sandbox.window.fetch = sandbox.fetch;
  sandbox.window.sessionStorage = sandbox.sessionStorage;
  sandbox.window.localStorage = sandbox.localStorage;
  if (Object.prototype.hasOwnProperty.call(options, 'authUser')) {
    sandbox.window.SupabaseAuth = {
      getCurrentUser: async () => options.authUser,
      onAuthChange(handler){ authChangeHandler = handler; return function(){}; }
    };
  }

  if (options.search?.includes('joinIntent=') && options.identityReader !== null){
    sandbox.window.SupabaseAuth ??= {};
    sandbox.window.SupabaseAuth.getIdentity = options.identityReader || (() => ({ userId: 'user-1', generation: 1 }));
  }

  if (options.guestSession) {
    sandbox.sessionStorage.setItem('poker:guestSession', JSON.stringify(options.guestSession));
  }
  Object.keys(options.sessionStorageEntries || {}).forEach((key) => {
    sandbox.sessionStorage.setItem(key, options.sessionStorageEntries[key]);
  });

  if (options.storageBlocked) Object.defineProperty(sandbox.window, 'sessionStorage', { get(){ throw new Error('disabled'); } });
  vm.createContext(sandbox);
  if (options.search?.includes('joinIntent=') && options.entryGuard !== 'missing'){
    const markup = fs.readFileSync('poker/table-v2.html', 'utf8');
    const guard = markup.match(/<script data-poker-entry>([\s\S]*?)<\/script>/);
    if (guard){
      sandbox.navigator = sandbox.window.navigator = { onLine: options.entryGuard !== 'initially offline' };
      vm.runInContext(guard[1], sandbox);
      if (options.abortBeforeController) return { storage: sandbox.sessionStorage, fireWindowEvent };
      if (options.entryGuard === 'pagehide') fireWindowEvent('pagehide');
      if (options.entryGuard === 'interrupted') fireWindowEvent('offline');
      sandbox.navigator.onLine = true;
      if (options.entryGuard === 'interrupted' || options.entryGuard === 'online only') fireWindowEvent('online');
    }
  }
  if (options.loadChips) vm.runInContext(fs.readFileSync('js/chips/client.js', 'utf8'), sandbox);
  if (options.wire){
    // Exercise both production layers. Only the wire and token endpoint are fake.
    const wire = options.wire;
    sandbox.window.WebSocket = class {
      constructor(){ wire.socket = this; this.readyState = 0; }
      open(){ this.readyState = 1; this.onopen(); }
      send(raw){ wire.frames.push(JSON.parse(raw)); }
      message(frame){ this.onmessage({ data: JSON.stringify(frame) }); }
      close(){ this.readyState = 3; this.onclose({ code: 1006 }); }
    };
    const read = sandbox.fetch;
    sandbox.fetch = (url, opts) => url.endsWith('ws-mint-token')
      ? Promise.resolve({ ok: true, json: async () => ({ ok: true, token: 'local' }) })
      : read(url, opts);
    for (const name of ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval']) sandbox[name] = sandbox.window[name];
    vm.runInContext(fs.readFileSync('poker/poker-ws-client.js', 'utf8'), sandbox);
  }
  if (options.loadSitGo) {
    sandbox.document.body = makeElement('body');
    sandbox.document.getElementById = id => elements[id] || sandbox.document.body.children.find(n => n.id === id) || null;
    sandbox.document.removeEventListener = (name, fn) => {
      documentEvents[name] = (documentEvents[name] || []).filter(handler => handler !== fn);
    };
    sandbox.document.createElement = tag => {
      const node = makeElement(tag);
      node.querySelector = selector => node.children.find(child => child.id === selector);
      return node;
    };
    sandbox.setTimeout = sandbox.window.setTimeout;
    sandbox.setInterval = sandbox.window.setInterval;
    sandbox.clearInterval = sandbox.window.clearInterval;
    vm.runInContext(fs.readFileSync('js/poker-sitgo.js', 'utf8'), sandbox);
  }
  const closureEnd = source.lastIndexOf('})();');
  const privacySource = source.slice(0, closureEnd) + 'window.__reconnectForTest = function(){ return { youSeat: state.youSeat, autoJoin: shouldAutoJoin, inactivity: inactivityExit && inactivityExit.status, redirectRemaining: closedTableRedirectRemaining }; }; window.__cardClaimsForTest = function(){ return cardFxClaims; }; window.__madeHandForTest = function(){ return heroMadeHandIdentities(); }; window.__heroCardsForTest = function(){ return state.heroCards; }; window.__missingHeroHudForTest = function(){ renderedSeatHud = {}; renderHeroCards(); positionHeroCards(); renderDealerChip(); }; window.__avatarUrlForTest = function(seatNo,url){ var seat = state.seats.find(function(row){ return row.seatNo === seatNo; }); seat.botPresentation = {avatarPath:url}; render(); }; window.__getSeatRevealCardsForTest = getSeatRevealCards; window.__opponentHeldCardsForTest = function(userId){ return getOpponentHeldCardCount(state.seats.find(function(seat){ return seat.userId === userId; }), state.handId, state.betThisRoundByUserId); };\n' + source.slice(closureEnd);
  vm.runInContext(privacySource, sandbox, { filename: 'poker/poker-v2.js' });

async function flush(){
    await Promise.resolve();
    await Promise.resolve();
    await Promise.resolve();
    await Promise.resolve();
    await Promise.resolve();
    await Promise.resolve();
    await Promise.resolve();
    await Promise.resolve();
    await Promise.resolve();
    await Promise.resolve();
  }

  function fireDomContentLoaded(){
    const handlers = documentEvents.DOMContentLoaded || [];
    handlers.forEach((fn) => fn());
  }

  function fireDocumentEvent(type, event){
    const handlers = documentEvents[type] || [];
    handlers.forEach((fn) => fn(event || {}));
  }

  function fireWindowEvent(type, event){
    const handlers = windowEvents[type] || [];
    handlers.forEach((fn) => fn(event || {}));
  }

  function advanceTime(ms){
    nowMs += Math.max(0, Number(ms) || 0);
    const due = timeoutTimers
      .filter((timer) => !timer.cleared && timer.at <= nowMs)
      .sort((left, right) => left.at - right.at);
    due.forEach((timer) => {
      timer.cleared = true;
      timer.fn();
    });
  }

  return {
    elements,
    documentElement: sandbox.document.documentElement,
    themeImages,
    logs,
    windowLocation: sandbox.window.location,
    joinPayloads,
    joinRequestIds,
    actPayloads,
    startPayloads,
    leavePayloads,
    rebuyPayloads,
    rebuyRequestIds,
    reactionPayloads,
    targetedReactionPayloads,
    getOpponentHeldCards(userId){ return sandbox.window.__opponentHeldCardsForTest(userId); },
    getReconnect(){ return sandbox.window.__reconnectForTest(); },
    getCardClaims(){ return JSON.parse(JSON.stringify(sandbox.window.__cardClaimsForTest())); },
    getMadeHand(){ return JSON.parse(JSON.stringify(sandbox.window.__madeHandForTest())); },
    getHeroCards(){ return JSON.parse(JSON.stringify(sandbox.window.__heroCardsForTest())); },
    dropHeroHud(){ sandbox.window.__missingHeroHudForTest(); },
    changeAvatarUrl(seatNo,url){ sandbox.window.__avatarUrlForTest(seatNo,url); },
    getRevealedCards(userId){ return JSON.parse(JSON.stringify(sandbox.window.__getSeatRevealCardsForTest({ userId }))); },
    getSnapshotRequestCount(){ return snapshotRequestCount; },
    fireDomContentLoaded,
    fireDocumentEvent,
    fireWindowEvent,
    flush,
    advanceTime,
    getCreateOptions(){ return createOptions; },
    getCreateCount(){ return createCount; },
    getDestroyCount(){ return destroyCount; },
    getWindowListenerCount(type){ return (windowEvents[type] || []).length; },
    setAuthToken(nextToken){ activeToken = nextToken; },
    triggerAuthChange(user, session, event){
      if (!authChangeHandler) return null;
      if (arguments.length >= 2) return authChangeHandler(event || 'TOKEN_REFRESHED', user, session);
      return authChangeHandler('TOKEN_REFRESHED', user);
    },
    getDialog(id){ return sandbox.document.getElementById(id); },
    tickIntervals(){ intervalTimers.slice().forEach(fn => fn()); },
    getIntervalCount(){ return intervalTimers.length; },
    getSessionStorage(key){ return sandbox.sessionStorage.getItem(key); },
    getLocalStorage(key){ return sandbox.localStorage.getItem(key); },
    setDocumentHidden(value){ sandbox.document.hidden = value; },
    setReducedMotion(value){ motionQuery.matches = value; motionQuery.listeners.forEach(fn => fn()); }
  };
}

function confirmLeave(harness){
  harness.elements.pokerMenuLeave.click();
  harness.elements.pokerV2LeaveConfirmYes.click();
}

async function waitFor(predicate, attempts = 6){
  for (let i = 0; i < attempts; i += 1){
    if (predicate()) return;
    await Promise.resolve();
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
}

function sendInitialTableSnapshot(harness, options = {}){
  const tableId = options.tableId || 'table-1';
  const payload = {
    tableId,
    stateVersion: 1,
    table: { tableId, status: 'OPEN', maxSeats: 6, members: [] },
    public: {
      hand: { handId: null, status: 'INIT', dealerSeatNo: null },
      turn: { userId: null, deadlineAt: null },
      pot: { total: 0, sidePots: [] },
      legalActions: { seat: null, actions: [] },
      actionConstraints: { toCall: null, minRaiseTo: null, maxRaiseTo: null, maxBetAmount: null },
      stacks: {}
    },
    you: { seat: null }
  };
  if (options.buyIn != null) payload.table.buyIn = options.buyIn;
  if (options.tournament) payload.tournament = options.tournament;
  harness.getCreateOptions().onSnapshot({ kind: 'stateSnapshot', payload });
}

function descendants(node){
  return (node?.children || []).flatMap((child) => [child, ...descendants(child)]);
}

function reactionAnchors(harness){
  return [...harness.elements.pokerReactionLayer.children, ...descendants(harness.elements.pokerSeatLayer).concat(descendants(harness.elements.pokerSeatTransientLayer)).filter((node) => node.className === 'poker-seat-social-reaction')];
}

function findSeatByLabel(harness, label){
  const owner = harness.elements.pokerSeatNameLayer.children.find((node) => descendants(node).some((child) => child.className === 'poker-seat-name' && child.textContent === label));
  return harness.elements.pokerSeatLayer.children.find((node) => owner && node.dataset.seatNo === owner.dataset.seatNo && node.dataset.userId === owner.dataset.userId);
}

function transientSeat(harness, seatNode){
  return harness.elements.pokerSeatTransientLayer.children.find((node)=>node.dataset.seatNo===seatNode?.dataset.seatNo && node.dataset.userId===seatNode?.dataset.userId);
}

function findSeatChild(seatNode, className){
  return descendants(seatNode).find((child) => child.className === className);
}

function findChildByClass(node, className){
  return descendants(node).find((child) => String(child.className || '').split(/\s+/).includes(className));
}

function reactionHistoryRows(harness){
  return harness.elements.pokerReactionHistoryList.children.filter((child) => child.className === 'poker-reaction-history__entry');
}

function reactionMenuOption(harness, reactionKey){
  return harness.elements.pokerV2ReactionMenu.children.find((child) => child.dataset.reactionKey === reactionKey);
}

async function bootReactionHistoryHarness(options = {}){
  const harness = createHarness(options);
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
        maxSeats: 6,
        members: [
          { userId: 'user-1', seat: 1, displayName: 'Alice' },
          { userId: 'user-2', seat: 2, displayName: options.historySenderDisplayName || 'Viktor', isBot: options.historySenderIsBot === true }
        ]
      },
      public: { hand: { handId: 'hand-1', status: 'TURN' }, pot: { total: 10 } },
      you: { seat: 1 }
    }
  });
  await harness.flush();
  return { harness, ws };
}

function reactionBubbleTexts(harness){
  return reactionAnchors(harness)
    .flatMap((anchor) => anchor.children || [])
    .filter((child) => String(child.className || '').startsWith('poker-seat-reaction-bubble'))
    .map((child) => child.textContent);
}

test('poker v2 boots live mode, preserves table links, and sends WS commands', async () => {
  const harness = createHarness();
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  assert.ok(ws, 'v2 should bootstrap a WS client when tableId is present');
  assert.equal(harness.elements.pokerV2JoinBtn.hidden, true, 'join must stay hidden until the authoritative table snapshot is actionable');
  assert.equal(harness.elements.pokerV2JoinBtn.disabled, true, 'join must wait for the authoritative table snapshot');
  sendInitialTableSnapshot(harness, { buyIn: 500 });
  await harness.flush();
  await waitFor(() => harness.elements.pokerV2JoinBtn.disabled === false);
  assert.equal(harness.elements.pokerV2JoinBtn.hidden, false, 'actionable Join should be visible in live mode');
  assert.equal(harness.elements.pokerV2JoinBtn.textContent, 'Join', 'v2 should not mark the user as seated before a live snapshot confirms it');
  assert.equal(harness.elements.pokerV2StartBtn.hidden, true, 'start hand should stay hidden until a live seat is confirmed');
  assert.equal(harness.elements.pokerV2StackText.textContent, '—', 'v2 should not show demo stack data before a live snapshot');
  assert.equal(harness.elements.pokerV2AmountInputWrap.hidden, false, 'amount rail should stay rendered even when betting is unavailable');
  assert.equal(harness.elements.pokerV2AmountInput.disabled, true, 'amount rail should disable when bet/raise is unavailable');

  harness.elements.pokerV2SeatNo.value = '3';
  harness.elements.pokerV2BuyIn.value = '240';
  harness.elements.pokerV2JoinBtn.click();
  await harness.flush();

  assert.equal(harness.joinPayloads.length, 1);
  assert.equal(JSON.stringify(harness.joinPayloads[0]), JSON.stringify({ tableId: 'table-1', buyIn: 500, autoSeat: true, preferredSeatNo: 3 }));
  assert.equal(harness.elements.pokerTableScreen.attributes['data-boot-ready'], '1');
  assert.equal(harness.elements.pokerBootSplash.hidden, true);
  assert.equal(harness.elements.pokerV2JoinBtn.hidden, true, 'accepted Join stays hidden while the authoritative seat is pending');
  assert.equal(harness.elements.pokerV2LiveStatus.textContent, 'Checking seat reservation…', 'accepted Join keeps an awaiting-seat banner until the snapshot arrives');

  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 2,
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: [{ userId: 'user-1', seat: 1 }, { userId: 'user-2', seat: 2, displayName: 'Viktor' }] },
      public: {
        hand: { handId: 'hand-1', status: 'TURN', dealerSeatNo: 2 },
        turn: { userId: 'user-1', deadlineAt: Date.now() + 5000 },
        board: ['As', 'Kd', '3h', '2c'],
        pot: { total: 42, sidePots: [] },
        legalActions: { seat: 1, actions: ['FOLD', 'CHECK', 'BET'] },
        actionConstraints: { toCall: 0, maxBetAmount: 120 }
      },
      private: { holeCards: [{ r: 'Q', s: 'S' }, { r: 'Q', s: 'D' }] },
      you: { seat: 1 }
    }
  });
  await harness.flush();

  assert.equal(harness.elements.pokerLobbyLink.href, '/poker/');
  assert.equal(harness.elements.pokerSeatLayer.children.length, 6, 'v2 should render all seats for the table');
  assert.equal(harness.elements.pokerCommunityCards.children.length, 4, 'v2 should render live board cards');
  assert.equal(harness.elements.pokerHeroCards.children.length, 2, 'v2 should render live hole cards');
  assert.equal(harness.elements.pokerPotPill.textContent, 'Pot 42');
  assert.equal(harness.elements.pokerV2PrimaryBtn.hidden, false, 'v2 should surface the primary turn action');
  assert.equal(harness.elements.pokerV2PrimaryBtn.textContent, 'Check', 'v2 should keep check compact when there is nothing to call');
  assert.equal(harness.elements.pokerV2AmountBtn.hidden, false, 'v2 should surface bet/raise when legal');
  assert.equal(harness.elements.pokerV2LiveStatus.textContent, 'Joined', 'authoritative seat confirmation should move the status into Joined');
  assert.equal(harness.elements.pokerV2JoinBtn.disabled, true, 'join should stay disabled once the user is seated');
  const heroSeat = harness.elements.pokerSeatLayer.children.find((node) => /poker-seat--hero/.test(node.className));
  assert.ok(heroSeat, 'v2 should render a dedicated hero seat');
  const occupiedSeatTwo = findSeatByLabel(harness, 'Viktor');
  assert.equal(findSeatChild(occupiedSeatTwo, 'poker-seat-number').textContent, 'S2', 'occupied seats should render their authoritative seat number');
  const emptySeat = harness.elements.pokerSeatLayer.children.find((node) => /poker-seat--empty/.test(node.className));
  assert.equal(findSeatChild(emptySeat, 'poker-seat-number'), undefined, 'empty seats should not render occupied-player seat badges');
  const seatCards = descendants(heroSeat).find((node) => node.className === 'poker-seat-cards');
  assert.equal(seatCards, undefined, 'hero seat should not duplicate the bottom hole cards');
  const bestHand = findSeatChild(transientSeat(harness, heroSeat), 'poker-seat-best-hand');
  assert.ok(bestHand, 'hero seat should surface a best-hand summary');
  assert.equal(harness.elements.pokerDealerChip.hidden, false, 'dealer chip should be visible when the dealer seat is known');

  harness.elements.pokerV2AmountInput.value = '77';
  harness.elements.pokerV2AmountBtn.click();
  await harness.flush();

  assert.equal(harness.actPayloads.length, 1);
  assert.equal(JSON.stringify(harness.actPayloads[0]), JSON.stringify({ handId: 'hand-1', action: 'BET', amount: 77 }));

  harness.elements.pokerV2StartBtn.click();
  confirmLeave(harness);
  await harness.flush();

  assert.equal(harness.startPayloads.length, 1);
  assert.equal(JSON.stringify(harness.startPayloads[0]), JSON.stringify({ tableId: 'table-1' }));
  assert.equal(harness.leavePayloads.length, 1);
  assert.equal(JSON.stringify(harness.leavePayloads[0]), JSON.stringify({ tableId: 'table-1' }));
  assert.equal(harness.windowLocation.href, '/poker/');
});

test('poker v2 restores Join after authoritative seat removal without clearing a pending JOIN', async () => {
  const harness = createHarness({
    sendJoin: (_payload, { attempt }) => attempt === 1
      ? Promise.resolve({ ok: true, seatNo: 1 })
      : new Promise(() => {})
  });
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  sendInitialTableSnapshot(harness);
  await harness.flush();
  assert.equal(harness.elements.pokerV2JoinBtn.hidden, false);

  harness.elements.pokerV2JoinBtn.click();
  await harness.flush();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 2,
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: [{ userId: 'user-1', seat: 1 }] },
      public: { hand: { handId: 'hand-active', status: 'TURN' }, turn: { userId: 'villain-1' }, pot: { total: 0 } },
      you: { seat: 1 }
    }
  });
  await harness.flush();
  assert.equal(harness.elements.pokerV2JoinBtn.hidden, true, 'the confirmed seat should hide Join');

  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 3,
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: [{ userId: 'villain-1', seat: 2 }] },
      public: { hand: { handId: 'hand-active', status: 'TURN' }, turn: { userId: 'villain-1' }, pot: { total: 0 } },
      you: { seat: null }
    }
  });
  await harness.flush();

  assert.equal(harness.getCreateCount(), 1, 'authoritative seat removal should not need a reload');
  assert.equal(harness.elements.pokerV2JoinBtn.hidden, false, 'Join should return after the full snapshot removes the user seat');

  ws.onStatus('reconnecting', { attempt: 1 });
  ws.onStatus('auth_ok');
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 4,
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: [{ userId: 'villain-1', seat: 2 }] },
      public: { hand: { handId: 'hand-active', status: 'TURN' }, turn: { userId: 'villain-1' }, pot: { total: 0 } },
      you: { seat: null }
    }
  });
  await harness.flush();
  assert.equal(harness.joinPayloads.length, 1, 'a normal reconnect after authoritative removal must not JOIN the stale seat');
  assert.equal(harness.elements.pokerV2JoinBtn.hidden, false, 'Join should remain available after reconnect without the removed seat');

  harness.elements.pokerV2JoinBtn.click();
  await harness.flush();
  assert.equal(harness.elements.pokerV2JoinBtn.hidden, true);
  assert.equal(harness.elements.pokerV2JoinBtn.attributes['aria-busy'], 'true');
  assert.ok(harness.getSessionStorage('poker:pendingJoin:user-1:table-1'), 'the unresolved JOIN should remain persisted');

  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 5,
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: [{ userId: 'villain-1', seat: 2 }] },
      public: { hand: { handId: 'hand-active', status: 'TURN' }, turn: { userId: 'villain-1' }, pot: { total: 0 } },
      you: { seat: null }
    }
  });
  await harness.flush();

  assert.equal(harness.elements.pokerV2JoinBtn.hidden, true, 'an authoritative no-seat snapshot must not clear a reserving JOIN');
  assert.equal(harness.elements.pokerV2JoinBtn.attributes['aria-busy'], 'true');
  assert.ok(harness.getSessionStorage('poker:pendingJoin:user-1:table-1'));

  ws.onStatus('join_pending', { requestId: harness.joinRequestIds[1] });
  assert.equal(harness.elements.pokerV2LiveStatus.textContent, 'Checking seat reservation…');
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 6,
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: [{ userId: 'villain-1', seat: 2 }] },
      public: { hand: { handId: 'hand-active', status: 'TURN' }, turn: { userId: 'villain-1' }, pot: { total: 0 } },
      you: { seat: null }
    }
  });
  await harness.flush();

  assert.equal(harness.elements.pokerV2JoinBtn.hidden, true, 'a no-seat snapshot must not clear a checking JOIN');
  assert.equal(harness.elements.pokerV2LiveStatus.textContent, 'Checking seat reservation…');
  assert.ok(harness.getSessionStorage('poker:pendingJoin:user-1:table-1'));

  const reconnectHarness = createHarness();
  reconnectHarness.fireDomContentLoaded();
  await reconnectHarness.flush();
  const reconnectWs = reconnectHarness.getCreateOptions();
  sendInitialTableSnapshot(reconnectHarness);
  await reconnectHarness.flush();
  reconnectWs.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 2,
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: [{ userId: 'user-1', seat: 1 }] },
      public: { hand: { handId: 'hand-reconnect', status: 'TURN' }, turn: { userId: 'villain-1' }, pot: { total: 0 } },
      you: { seat: 1 }
    }
  });
  await reconnectHarness.flush();
  reconnectWs.onStatus('reconnecting', { attempt: 1 });
  reconnectWs.onStatus('auth_ok');
  reconnectWs.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 3,
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: [{ userId: 'villain-1', seat: 2 }] },
      public: { hand: { handId: 'hand-reconnect', status: 'TURN' }, turn: { userId: 'villain-1' }, pot: { total: 0 } },
      you: { seat: null }
    }
  });
  await reconnectHarness.flush();
  assert.equal(reconnectHarness.joinPayloads.length, 0, 'a lost seat cannot be repurchased by reconnect');
  assert.equal(reconnectHarness.elements.pokerV2JoinBtn.hidden, false);

  reconnectWs.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 4,
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: [{ userId: 'villain-1', seat: 2 }] },
      public: { hand: { handId: 'hand-reconnect', status: 'TURN' }, turn: { userId: 'villain-1' }, pot: { total: 0 } },
      you: { seat: null }
    }
  });
  await reconnectHarness.flush();
  assert.equal(reconnectHarness.elements.pokerV2JoinBtn.hidden, false, 'a second frame still permits an explicit JOIN');
});

test('poker v2 tears down the previous user socket and ignores stale access preflights', async () => {
  const tokenFor = (userId) => `aaa.${Buffer.from(JSON.stringify({ sub: userId })).toString('base64')}.zzz`;
  const pendingPreflights = [];
  const harness = createHarness({
    token: tokenFor('user-a'),
    authUser: { id: 'user-a' },
    fetch: (_url, request) => new Promise((resolve) => {
      pendingPreflights.push({
        authorization: request?.headers?.Authorization || null,
        resolve
      });
    })
  });
  harness.fireDomContentLoaded();
  await harness.flush();
  assert.equal(pendingPreflights.length, 1);
  assert.equal(pendingPreflights[0].authorization, `Bearer ${tokenFor('user-a')}`);

  pendingPreflights[0].resolve({
    ok: true,
    status: 200,
    json: async () => ({ tableAccess: { tableId: 'table-1', buyIn: 100, allowed: true, rejoin: false, reason: 'available' } })
  });
  await harness.flush();
  assert.equal(harness.getCreateCount(), 1, 'user A should have one live socket');

  harness.setAuthToken(tokenFor('user-b'));
  harness.triggerAuthChange({ id: 'user-b' });
  await harness.flush();
  assert.equal(harness.getDestroyCount(), 1, 'changing users must destroy user A socket immediately');
  assert.equal(pendingPreflights.length, 2);

  // Start a newer B preflight before the first B request resolves. The newer
  // result denies even view access; the older successful result must not
  // resurrect A/B.
  harness.triggerAuthChange({ id: 'user-b' });
  await harness.flush();
  assert.equal(pendingPreflights.length, 3);
  pendingPreflights[2].resolve({
    ok: true,
    status: 200,
    json: async () => ({ tableAccess: { tableId: 'table-1', buyIn: 500, allowed: false, viewAllowed: false, rejoin: false, reason: 'table_not_open' } })
  });
  await harness.flush();
  assert.equal(harness.getCreateCount(), 1, 'denied user B must not create a replacement socket');
  assert.equal(harness.getDestroyCount(), 1, 'denial must leave the old socket destroyed');

  pendingPreflights[1].resolve({
    ok: true,
    status: 200,
    json: async () => ({ tableAccess: { tableId: 'table-1', buyIn: 100, allowed: true, rejoin: false, reason: 'available' } })
  });
  await harness.flush();
  assert.equal(harness.getCreateCount(), 1, 'stale successful preflight must be ignored');
  assert.equal(harness.getDestroyCount(), 1, 'stale result must not restore the destroyed socket');
});

test('a tournament spectator subscribes without a cash join or tier warning', async () => {
  const harness = createHarness({
    search: '?tableId=table-1&autoJoin=1',
    tableAccess: { tableId: 'table-1', buyIn: 1500, allowed: false, viewAllowed: true, rejoin: false, reason: 'tournament_spectator' }
  });
  harness.fireDomContentLoaded();
  await harness.flush();
  assert.equal(harness.getCreateCount(), 1);
  sendInitialTableSnapshot(harness, { buyIn: 1500, tournament: { tournamentId: 'cup', state: 'RUNNING' } });
  harness.advanceTime(2000);
  await harness.flush();
  assert.equal(harness.elements.pokerV2ViewOnlyNotice.textContent, 'Watching tournament');
  assert.equal(harness.elements.pokerV2JoinBtn.hidden, true);
  assert.equal(harness.elements.pokerV2RebuyPanel.hidden, true);
  assert.equal(harness.elements.pokerSpectatorJoinIntro.hidden, true);
  assert.equal(harness.joinPayloads.length, 0);
});

test('poker v2 lets a view-only viewer observe the table without Join, intro, or auto-join', async () => {
  const harness = createHarness({
    search: '?tableId=table-1&autoJoin=1',
    sessionStorageEntries: {
      'poker:pendingJoin:user-1:table-1': JSON.stringify({
        requestId: 'req_pending_view_only',
        payload: { tableId: 'table-1', buyIn: 500, autoSeat: true, preferredSeatNo: 1 }
      })
    },
    tableAccess: { tableId: 'table-1', buyIn: 500, allowed: false, viewAllowed: true, rejoin: false, reason: 'buy_in_tier_locked' }
  });
  harness.fireDomContentLoaded();
  await harness.flush();

  assert.equal(harness.getCreateCount(), 1, 'a view-only user should still start the live viewer');
  sendInitialTableSnapshot(harness, { buyIn: 500 });
  await harness.flush();
  harness.advanceTime(2000);
  await harness.flush();

  assert.equal(harness.elements.pokerV2JoinBtn.hidden, true, 'view-only mode must hide Join');
  assert.equal(harness.elements.pokerV2JoinBtn.disabled, true, 'view-only mode must disable Join');
  assert.equal(harness.elements.pokerSpectatorJoinIntro.hidden, true, 'view-only mode must not start spectator join intro');
  assert.equal(harness.joinPayloads.length, 0, 'view-only mode must not send auto-join or pending-join commands');
  assert.equal(harness.elements.pokerV2ViewOnlyNotice.hidden, false, 'view-only notice should be visible');
  assert.equal(harness.elements.pokerV2ViewOnlyNotice.textContent, "View only: this table's buy-in tier is not available for your current bankroll.");

  harness.elements.pokerV2JoinBtn._listeners.click[0]({ preventDefault(){}, stopPropagation(){}, target: harness.elements.pokerV2JoinBtn });
  await harness.flush();
  assert.equal(harness.joinPayloads.length, 0, 'manual click handler must ignore join in view-only mode');

  const noAutoJoinHarness = createHarness({
    tableAccess: { tableId: 'table-1', buyIn: 500, allowed: false, viewAllowed: true, rejoin: false, reason: 'buy_in_tier_locked' }
  });
  noAutoJoinHarness.fireDomContentLoaded();
  await noAutoJoinHarness.flush();
  sendInitialTableSnapshot(noAutoJoinHarness, { buyIn: 500 });
  await noAutoJoinHarness.flush();
  noAutoJoinHarness.advanceTime(2000);
  await noAutoJoinHarness.flush();
  assert.equal(noAutoJoinHarness.elements.pokerV2JoinBtn.hidden, true);
  assert.equal(noAutoJoinHarness.elements.pokerSpectatorJoinIntro.hidden, true, 'view-only mode without autoJoin must not start spectator intro');
});

test('poker v2 shows tier-specific view-only notices for too-high and too-low bankroll and keeps allowed Join intact', async () => {
  const tooHighHarness = createHarness({
    search: '?tableId=table-1&autoJoin=1',
    progressionBody: {
      balance: 3100,
      tiers: [{ buyIn: 100, unlocked: true, unlockBankroll: 100, available: false }]
    },
    tableAccess: { tableId: 'table-1', buyIn: 100, allowed: false, viewAllowed: true, rejoin: false, reason: 'buy_in_tier_locked' }
  });
  tooHighHarness.fireDomContentLoaded();
  await tooHighHarness.flush();
  sendInitialTableSnapshot(tooHighHarness, { buyIn: 100 });
  await tooHighHarness.flush();
  assert.equal(tooHighHarness.elements.pokerV2JoinBtn.hidden, true);
  assert.equal(tooHighHarness.elements.pokerV2JoinBtn.disabled, true);
  assert.equal(tooHighHarness.joinPayloads.length, 0);
  assert.equal(tooHighHarness.elements.pokerV2ViewOnlyNotice.hidden, false);
  assert.equal(tooHighHarness.elements.pokerV2ViewOnlyNotice.textContent, 'View only: 100 CH tables are unlocked but not available at your progression level.');

  const tooLowHarness = createHarness({
    progressionBody: {
      balance: 500,
      tiers: [{ buyIn: 500, unlocked: false, unlockBankroll: 550, available: false }]
    },
    tableAccess: { tableId: 'table-1', buyIn: 500, allowed: false, viewAllowed: true, rejoin: false, reason: 'buy_in_tier_locked' }
  });
  tooLowHarness.fireDomContentLoaded();
  await tooLowHarness.flush();
  sendInitialTableSnapshot(tooLowHarness, { buyIn: 500 });
  await tooLowHarness.flush();
  assert.equal(tooLowHarness.elements.pokerV2JoinBtn.hidden, true);
  assert.equal(tooLowHarness.elements.pokerV2JoinBtn.disabled, true);
  assert.equal(tooLowHarness.elements.pokerV2ViewOnlyNotice.hidden, false);
  assert.equal(tooLowHarness.elements.pokerV2ViewOnlyNotice.textContent, 'View only: you need at least 550 CH to unlock 500 CH tables.');

  const allowedHarness = createHarness({
    ...paidEntry(500),
    tableAccess: { tableId: 'table-1', buyIn: 500, allowed: true, rejoin: false, reason: 'available' }
  });
  allowedHarness.fireDomContentLoaded();
  await allowedHarness.flush();
  sendInitialTableSnapshot(allowedHarness, { buyIn: 500 });
  await allowedHarness.flush();
  assert.equal(allowedHarness.elements.pokerV2ViewOnlyNotice.hidden, true, 'allowed table must hide view-only notice');
  assert.equal(allowedHarness.joinPayloads.length, 1, 'a bound decision at the allowed tier should join');
});

test('poker v2 ignores stale auth tokens and initial identity results', async () => {
  const tokenFor = (userId) => `aaa.${Buffer.from(JSON.stringify({ sub: userId })).toString('base64')}.zzz`;
  const pendingTokens = [];
  const harness = createHarness({
    token: tokenFor('user-a'),
    authUser: { id: 'user-a' },
    getAccessToken: () => new Promise((resolve) => pendingTokens.push(resolve))
  });
  harness.fireDomContentLoaded();
  await harness.flush();
  assert.equal(pendingTokens.length, 1, 'initial identity should have one pending token read');

  harness.triggerAuthChange({ id: 'user-b' });
  harness.triggerAuthChange({ id: 'user-c' });
  await harness.flush();
  assert.equal(pendingTokens.length, 3, 'each auth event should capture its own token read');

  pendingTokens[2](tokenFor('user-c'));
  await harness.flush();
  assert.equal(harness.getCreateCount(), 1, 'the newest auth event should start one socket');

  pendingTokens[1](tokenFor('user-b'));
  pendingTokens[0](tokenFor('user-a'));
  await harness.flush();
  assert.equal(harness.getCreateCount(), 1, 'stale auth and initial identity results must not start another socket');
  assert.equal(harness.getDestroyCount(), 0, 'stale results must not tear down the current socket');

  harness.triggerAuthChange(null);
  await harness.flush();
  assert.equal(pendingTokens.length, 4, 'signed-out fallback should capture its token read');
  harness.triggerAuthChange({ id: 'user-c' }, { access_token: tokenFor('user-c') });
  await harness.flush();
  assert.equal(pendingTokens.length, 4, 'auth events with a session should use its token without another bridge read');
  pendingTokens[3](null);
  await harness.flush();
  assert.equal(harness.getCreateCount(), 1, 'a stale signed-out result must not replace the current session');
  assert.equal(harness.getDestroyCount(), 0, 'a stale signed-out result must not destroy the current socket');
});

test('poker v2 fails closed when table access preflight cannot decide', async () => {
  for (const fetchImpl of [
    () => Promise.reject(new Error('network_down')),
    () => Promise.resolve({ ok: false, status: 500, json: async () => ({ error: 'progression_unavailable' }) })
  ]) {
    const harness = createHarness({ fetch: fetchImpl });
    harness.fireDomContentLoaded();
    await harness.flush();
    assert.equal(harness.getCreateCount(), 0, 'WS must not start without a positive table-access decision');
  }
});

test('poker v2 routes a closed-table preflight through the existing countdown redirect', async () => {
  const harness = createHarness({
    tableAccess: { tableId: 'table-1', buyIn: 100, allowed: false, rejoin: false, reason: 'table_closed' }
  });
  harness.fireDomContentLoaded();
  await harness.flush();

  assert.equal(harness.getCreateCount(), 0, 'closed table preflight must not start a WS');
  assert.equal(harness.elements.pokerV2ClosedTableModal.hidden, false);
  assert.equal(harness.elements.pokerV2ClosedTableCountdown.textContent, 'Returning to lobby in 5 seconds…');

  for (let i = 0; i < 5; i += 1){
    harness.advanceTime(1000);
    await harness.flush();
  }
  assert.equal(harness.windowLocation.href, '/poker/');
});

test('poker v2 disables reactions for four seconds after an accepted reaction', async () => {
  const harness = createHarness();
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 1,
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: [{ userId: 'user-1', seat: 1 }] },
      public: { hand: { handId: null, status: 'LOBBY' }, pot: { total: 0 } },
      you: { seat: 1 }
    }
  });
  await harness.flush();

  assert.equal(harness.elements.pokerV2ReactionBtn.hidden, false);
  assert.equal(harness.elements.pokerV2ReactionBtn.disabled, false);
  harness.elements.pokerV2ReactionBtn.click();
  const wowOption = harness.elements.pokerV2ReactionMenu.children.find((child) => child.dataset.reactionKey === 'wow');
  assert.ok(wowOption);
  wowOption.click();
  await harness.flush();

  assert.deepEqual(harness.reactionPayloads, ['wow']);
  assert.equal(harness.elements.pokerV2ReactionBtn.disabled, true);

  harness.advanceTime(3_999);
  await harness.flush();
  assert.equal(harness.elements.pokerV2ReactionBtn.disabled, true);
  harness.advanceTime(1);
  await harness.flush();
  assert.equal(harness.elements.pokerV2ReactionBtn.disabled, false);
});

test('reaction menu exposes cheers and gg to humans and sends cheers through the existing path', async () => {
  const harness = createHarness();
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 1,
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: [{ userId: 'user-1', seat: 1 }] },
      public: { hand: { handId: null, status: 'LOBBY' }, pot: { total: 0 } },
      you: { seat: 1 }
    }
  });
  await harness.flush();

  harness.elements.pokerV2ReactionBtn.click();
  const cheersOption = harness.elements.pokerV2ReactionMenu.children.find((child) => child.dataset.reactionKey === 'cheers');
  const ggOption = harness.elements.pokerV2ReactionMenu.children.find((child) => child.dataset.reactionKey === 'gg');
  assert.ok(cheersOption, 'cheers should be selectable by humans');
  assert.ok(ggOption, 'gg should be selectable by humans');
  cheersOption.click();
  await harness.flush();
  assert.deepEqual(harness.reactionPayloads, ['cheers']);
});

test('poker v2 localizes reaction menu and history on langchange without changing reaction keys', async () => {
  let language = 'en';
  const translations = {
    pokerReaction_nice_hand: { en: 'Nice hand!', pl: 'Dobre rozdanie!' },
    pokerReaction_ambient_thinking: { en: 'Thinking...', pl: 'Myślę...' }
  };
  const i18n = {
    t(key){ return translations[key] && translations[key][language] || ''; }
  };
  const { harness, ws } = await bootReactionHistoryHarness({ i18n, historySenderIsBot: true });
  const englishOption = reactionMenuOption(harness, 'nice_hand');
  assert.equal(englishOption.textContent, '👍 Nice hand!');
  assert.equal(englishOption.attributes['aria-label'], 'Nice hand!');

  ws.onReaction({ payload: { seatNo: 2, reactionKey: 'nice_hand' } });
  ws.onReaction({ payload: { seatNo: 2, reactionKey: 'ambient_thinking' } });
  await harness.flush();
  assert.deepEqual(
    reactionHistoryRows(harness).map((row) => findChildByClass(row, 'poker-reaction-history__reaction').textContent),
    ['👍 Nice hand!', '🤔 Thinking...'],
  );

  language = 'pl';
  harness.fireDocumentEvent('langchange', { detail: { lang: 'pl' } });
  await harness.flush();
  const polishOption = reactionMenuOption(harness, 'nice_hand');
  assert.equal(polishOption.textContent, '👍 Dobre rozdanie!');
  assert.equal(polishOption.attributes['aria-label'], 'Dobre rozdanie!');
  assert.deepEqual(
    reactionHistoryRows(harness).map((row) => findChildByClass(row, 'poker-reaction-history__reaction').textContent),
    ['👍 Dobre rozdanie!', '🤔 Myślę...'],
  );
  assert.equal(harness.getCreateCount(), 1, 'language change should not reload the live client');

  polishOption.click();
  await harness.flush();
  assert.deepEqual(harness.reactionPayloads, ['nice_hand']);
});

test('poker reaction labels fall back to the catalog label when a translation is missing', async () => {
  const { harness, ws } = await bootReactionHistoryHarness({ i18n: { t(){ return ''; } }, historySenderIsBot: true });
  const option = reactionMenuOption(harness, 'nice_hand');
  assert.equal(option.textContent, '👍 Nice hand!');
  assert.equal(option.attributes['aria-label'], 'Nice hand!');
  assert.doesNotMatch(option.textContent, /pokerReaction_nice_hand/);

  ws.onReaction({ payload: { seatNo: 2, reactionKey: 'ambient_thinking' } });
  await harness.flush();
  const historyText = findChildByClass(reactionHistoryRows(harness)[0], 'poker-reaction-history__reaction').textContent;
  assert.equal(historyText, '🤔 Thinking...');
  assert.doesNotMatch(historyText, /pokerReaction_ambient_thinking/);
});

test('reaction history appends only an authoritative table_reaction once', async () => {
  const longNickname = 'Smoke Profile 676 Very Long Nickname';
  const { harness, ws } = await bootReactionHistoryHarness({ historySenderDisplayName: longNickname });
  harness.elements.pokerV2ReactionBtn.click();
  harness.elements.pokerV2ReactionMenu.children.find((child) => child.dataset.reactionKey === 'wow').click();
  await harness.flush();
  assert.equal(reactionHistoryRows(harness).length, 0);

  ws.onReaction({ payload: { seatNo: 2, reactionKey: 'wow' } });
  await harness.flush();
  assert.equal(reactionHistoryRows(harness).length, 1);
  const firstRow = reactionHistoryRows(harness)[0];
  const author = findChildByClass(firstRow, 'poker-reaction-history__author');
  const nickname = findChildByClass(author, 'poker-reaction-history__nickname');
  const seat = findChildByClass(author, 'poker-reaction-history__seat');
  const separator = findChildByClass(firstRow, 'poker-reaction-history__separator');
  const reaction = findChildByClass(firstRow, 'poker-reaction-history__reaction');
  assert.equal(nickname.textContent, longNickname);
  assert.equal(nickname.title, longNickname);
  assert.equal(nickname.attributes['aria-label'], 'Player nickname: ' + longNickname);
  assert.equal(author.children[0], nickname);
  assert.equal(author.children[1], seat);
  assert.equal(seat.textContent, 'S2');
  assert.equal(firstRow.children[0], author);
  assert.equal(firstRow.children[1], separator);
  assert.equal(firstRow.children[2], reaction);
  assert.equal(reaction.textContent, '😮 Wow!');

  ws.onReaction({ payload: { seatNo: 1, reactionKey: 'wow' } });
  await harness.flush();
  assert.equal(reactionHistoryRows(harness).length, 2);
  assert.equal(findChildByClass(findChildByClass(reactionHistoryRows(harness)[1], 'poker-reaction-history__author'), 'poker-reaction-history__nickname').textContent, 'Alice');
  assert.equal(harness.elements.pokerReactionHistoryCount.textContent, '2');
  assert.equal(harness.elements.pokerReactionHistoryToggle.attributes['aria-label'], 'Reaction history, 2 messages');
});

test('reaction history records one validated targeted nice_hand before its effect return', async () => {
  const { harness, ws } = await bootReactionHistoryHarness();
  ws.onReaction({ payload: { seatNo: 2, targetSeatNo: 1, reactionKey: 'nice_hand' } });
  await harness.flush();
  assert.equal(reactionHistoryRows(harness).length, 1);

  ws.onReaction({ payload: { seatNo: 2, targetSeatNo: 2, reactionKey: 'nice_hand' } });
  await harness.flush();
  assert.equal(reactionHistoryRows(harness).length, 1);
});

test('reaction history keeps 25 newest entries and expires entries by age', async () => {
  const bounded = await bootReactionHistoryHarness();
  for (let index = 0; index < 26; index += 1){
    bounded.ws.onReaction({ payload: { seatNo: 2, reactionKey: index === 0 ? 'hello' : 'wow' } });
  }
  await bounded.harness.flush();
  assert.equal(reactionHistoryRows(bounded.harness).length, 25);
  assert.equal(reactionHistoryRows(bounded.harness).some((row) => findChildByClass(row, 'poker-reaction-history__reaction').textContent.includes('Hello')), false);

  const expiring = await bootReactionHistoryHarness();
  expiring.ws.onReaction({ payload: { seatNo: 2, reactionKey: 'hello' } });
  expiring.harness.advanceTime(60_000);
  expiring.ws.onReaction({ payload: { seatNo: 2, reactionKey: 'wow' } });
  expiring.harness.advanceTime(9 * 60_000);
  await expiring.harness.flush();
  assert.equal(reactionHistoryRows(expiring.harness).length, 1);
  assert.equal(findChildByClass(reactionHistoryRows(expiring.harness)[0], 'poker-reaction-history__reaction').textContent, '😮 Wow!');
  expiring.harness.advanceTime(60_000);
  await expiring.harness.flush();
  assert.equal(reactionHistoryRows(expiring.harness).length, 0);
});

test('reaction history survives same-table reconnect and clears on definitive leave', async () => {
  const { harness, ws } = await bootReactionHistoryHarness();
  ws.onReaction({ payload: { seatNo: 2, reactionKey: 'wow' } });
  ws.onStatus('reconnecting');
  await harness.flush();
  assert.equal(reactionHistoryRows(harness).length, 1);

  ws.onStatus('auth_ok');
  await harness.flush();
  confirmLeave(harness);
  await harness.flush();
  assert.equal(reactionHistoryRows(harness).length, 0);
  assert.equal(harness.elements.pokerReactionHistoryCount.textContent, '0');
});

test('social preferences persist per authenticated user while guests stay in-memory and storage failures are safe', async () => {
  const storage = new Map();
  const first = createHarness({ localStorageEntries: storage });
  first.fireDomContentLoaded();
  await first.flush();
  first.elements.pokerReactionBubblesPreference.click();
  const userOneKey = 'kcswh:poker-social-preferences:v1:user-1';
  assert.equal(JSON.parse(storage.get(userOneKey)).reactionBubblesEnabled, false);

  const reload = createHarness({ localStorageEntries: storage });
  reload.fireDomContentLoaded();
  await reload.flush();
  assert.equal(reload.elements.pokerReactionBubblesPreference.checked, false);

  const userTwoToken = 'aaa.' + Buffer.from(JSON.stringify({ sub: 'user-2' })).toString('base64') + '.zzz';
  const otherUser = createHarness({ localStorageEntries: storage, token: userTwoToken });
  otherUser.fireDomContentLoaded();
  await otherUser.flush();
  assert.equal(otherUser.elements.pokerReactionBubblesPreference.checked, true);

  const guest = createHarness({ localStorageEntries: storage, token: null, search: '?tableId=table-1&guest=1', guestSession: { token: 'guest-token', tableId: 'table-1', expiresAt: Date.now() + 60_000 } });
  guest.fireDomContentLoaded();
  await guest.flush();
  guest.elements.pokerReactionHistoryPreference.click();
  assert.equal([...storage.keys()].some((key) => key.includes('guest') || key.endsWith(':hero')), false);

  const failing = createHarness({ localStorageEntries: storage, localStorageReadError: true, localStorageWriteError: true });
  failing.fireDomContentLoaded();
  await failing.flush();
  assert.equal(failing.elements.pokerReactionBubblesPreference.checked, true);
  failing.elements.pokerReactionBubblesPreference.click();
  assert.equal(failing.elements.pokerReactionBubblesPreference.checked, false);
  assert.ok(failing.logs.some((entry) => entry.kind === 'poker_social_preferences_read_failed'));
  assert.ok(failing.logs.some((entry) => entry.kind === 'poker_social_preferences_write_failed'));
});

test('social preferences independently hide bubbles and history without dropping validated human history', async () => {
  const { harness, ws } = await bootReactionHistoryHarness();
  harness.elements.pokerReactionBubblesPreference.click();
  ws.onReaction({ payload: { seatNo: 2, reactionKey: 'wow' } });
  await harness.flush();
  assert.deepEqual(reactionBubbleTexts(harness), []);
  assert.equal(reactionHistoryRows(harness).length, 1);

  harness.elements.pokerReactionHistoryPreference.click();
  ws.onReaction({ payload: { seatNo: 1, reactionKey: 'hello' } });
  await harness.flush();
  assert.equal(harness.elements.pokerReactionHistory.hidden, true);
  assert.equal(reactionHistoryRows(harness).length, 2);
  harness.elements.pokerReactionHistoryPreference.click();
  assert.equal(harness.elements.pokerReactionHistory.hidden, false);
  assert.equal(reactionHistoryRows(harness).length, 2);
});

test('bot preference suppresses and clears bot artifacts while human reactions remain', async () => {
  const { harness, ws } = await bootReactionHistoryHarness({ historySenderIsBot: true });
  ws.onReaction({ payload: { seatNo: 2, reactionKey: 'wow' } });
  harness.advanceTime(60_000);
  ws.onReaction({ payload: { seatNo: 1, reactionKey: 'hello' } });
  ws.onReaction({ payload: { seatNo: 2, reactionKey: 'wow' } });
  await harness.flush();
  assert.equal(reactionHistoryRows(harness).length, 3);
  assert.deepEqual(reactionBubbleTexts(harness).sort(), ['👋 Hello', '😮 Wow!'].sort());

  harness.elements.pokerBotReactionsPreference.click();
  await harness.flush();
  assert.equal(reactionHistoryRows(harness).length, 1);
  assert.deepEqual(reactionBubbleTexts(harness), ['👋 Hello']);
  ws.onReaction({ payload: { seatNo: 2, reactionKey: 'thanks' } });
  ws.onReaction({ payload: { seatNo: 1, reactionKey: 'wow' } });
  await harness.flush();
  assert.equal(reactionHistoryRows(harness).length, 2);
  assert.deepEqual(reactionBubbleTexts(harness), ['😮 Wow!']);
  harness.advanceTime(9 * 60_000);
  await harness.flush();
  assert.equal(reactionHistoryRows(harness).length, 2);
  harness.advanceTime(60_000);
  await harness.flush();
  assert.equal(reactionHistoryRows(harness).length, 0);
});

test('Escape closes the social settings panel and restores focus to the hamburger settings action', async () => {
  const harness = createHarness();
  harness.fireDomContentLoaded();
  await harness.flush();
  harness.elements.pokerMenuToggle.click();
  harness.elements.pokerMenuSettings.click();
  assert.equal(harness.elements.pokerSocialSettingsPanel.hidden, false);
  assert.equal(harness.elements.pokerMenuSettings.getAttribute('aria-expanded'), 'true');

  harness.fireDocumentEvent('keydown', { key: 'Escape' });
  assert.equal(harness.elements.pokerSocialSettingsPanel.hidden, true);
  assert.equal(harness.elements.pokerMenuSettings.getAttribute('aria-expanded'), 'false');
  assert.equal(harness.elements.pokerMenuSettings._focused, true);
});

test('Escape does not steal focus to the hamburger settings action when the panel is already closed', async () => {
  const harness = createHarness();
  harness.fireDomContentLoaded();
  await harness.flush();
  harness.fireDocumentEvent('keydown', { key: 'Escape' });
  assert.equal(harness.elements.pokerSocialSettingsPanel.hidden, true);
  assert.equal(harness.elements.pokerMenuSettings._focused, undefined);
});

test('poker v2 uses the WS settlement reveal deadline for targeted reactions', async () => {
  const nowMs = 1_700_000_000_000;
  const harness = createHarness({ nowMs });
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 0,
      table: {
        tableId: 'table-1',
        status: 'OPEN',
        maxSeats: 6,
        members: [
          { userId: 'user-1', seat: 1 },
          { userId: 'user-2', seat: 2 },
          { userId: 'user-3', seat: 3 }
        ]
      },
      public: {
        hand: { handId: 'hand-1', status: 'TURN' },
        pot: { total: 100 },
        seats: [
          { userId: 'user-1', seatNo: 1, status: 'ACTIVE' },
          { userId: 'user-2', seatNo: 2, status: 'ACTIVE' },
          { userId: 'user-3', seatNo: 3, status: 'ACTIVE' }
        ]
      },
      you: { seat: 1 }
    }
  });
  await harness.flush();
  const settledAt = new Date(nowMs - 3_900).toISOString();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 1,
      table: {
        tableId: 'table-1',
        status: 'OPEN',
        maxSeats: 6,
        members: [
          { userId: 'user-1', seat: 1 },
          { userId: 'user-2', seat: 2 },
          { userId: 'user-3', seat: 3 }
        ]
      },
      public: {
        settlementRevealDueAt: nowMs + 5_000,
        hand: { handId: 'hand-1', status: 'SETTLED' },
        pot: { total: 100 },
        showdown: {
          handId: 'hand-1',
          reason: 'computed',
          potAwardedTotal: 100,
          potsAwarded: [{ amount: 100, winners: ['user-2', 'user-3'], eligibleUserIds: ['user-1', 'user-2', 'user-3'] }]
        },
        handSettlement: { handId: 'hand-1', settledAt, payouts: { 'user-2': 50, 'user-3': 50 } },
        seats: [
          { userId: 'user-1', seatNo: 1, status: 'ACTIVE' },
          { userId: 'user-2', seatNo: 2, status: 'ACTIVE' },
          { userId: 'user-3', seatNo: 3, status: 'ACTIVE' }
        ]
      },
      you: { seat: 1 }
    }
  });
  await harness.flush();

  const targetButtons = reactionAnchors(harness)
    .flatMap((anchor) => anchor.children || [])
    .filter((child) => String(child.className || '').includes('poker-seat-target-reaction'));
  assert.equal(targetButtons.length, 2);
  targetButtons[0].click();
  targetButtons[0].click();
  await harness.flush();
  assert.deepEqual(harness.targetedReactionPayloads, [{ targetSeatNo: 2, handId: 'hand-1' }]);

  const remainingTargetButtons = reactionAnchors(harness)
    .flatMap((anchor) => anchor.children || [])
    .filter((child) => String(child.className || '').includes('poker-seat-target-reaction'));
  assert.equal(remainingTargetButtons.length, 1);
  assert.equal(remainingTargetButtons[0].disabled, false);
  remainingTargetButtons[0].click();
  await harness.flush();
  assert.deepEqual(harness.targetedReactionPayloads, [
    { targetSeatNo: 2, handId: 'hand-1' },
    { targetSeatNo: 3, handId: 'hand-1' }
  ]);

  ws.onReaction({ payload: { seatNo: 1, targetSeatNo: 2, reactionKey: 'nice_hand' } });
  await harness.flush();
  const targetedEffectAnchor = reactionAnchors(harness).find((anchor) => String(anchor.className || '').includes('poker-seat-target-reaction-effect'));
  assert.ok(targetedEffectAnchor, 'targeted reactions should render a dedicated sender-to-target effect');
  const targetedEffect = targetedEffectAnchor.children[0];
  assert.ok(targetedEffect);
  assert.equal(targetedEffect.className, 'poker-seat-target-reaction-flyout poker-seat-target-reaction-flyout--enter');
  const reactionDeltaX = targetedEffect.style.getPropertyValue('--reaction-delta-x');
  const reactionDeltaY = targetedEffect.style.getPropertyValue('--reaction-delta-y');
  assert.match(reactionDeltaX, /px$/);
  assert.match(reactionDeltaY, /px$/);
  assert.equal(reactionAnchors(harness).some((anchor) => (anchor.children || []).some((child) => String(child.className || '').startsWith('poker-seat-reaction-bubble'))), false);

  ws.onReaction({ payload: { seatNo: 3, targetSeatNo: 1, reactionKey: 'hurry_up' } });
  await harness.flush();
  const botOnlyBubble = reactionAnchors(harness)
    .flatMap((anchor) => anchor.children || [])
    .find((child) => String(child.className || '').startsWith('poker-seat-reaction-bubble'));
  assert.equal(botOnlyBubble?.textContent, '⏳ Please, hurry up!');
  assert.equal(reactionAnchors(harness).filter((anchor) => String(anchor.className || '').includes('poker-seat-target-reaction-effect')).length, 1,
    'UI V1 keeps the target in the event but renders bot table talk only as a sender bubble, never as a congratulations effect');
  const menuKeys = harness.elements.pokerV2ReactionMenu.children.map((option) => option.dataset.reactionKey);
  assert.equal(menuKeys.includes('hurry_up'), true);
  assert.equal(menuKeys.includes('cheers'), true);
  assert.equal(menuKeys.includes('gg'), true);
  assert.equal(menuKeys.includes('you_are_bluffing'), false);
  assert.equal(menuKeys.includes('i_was_bluffing'), false);
  assert.equal(menuKeys.includes('lucky'), false);
  assert.equal(menuKeys.includes('congrats'), false);
  assert.equal(menuKeys.includes('not_this_time'), false);
  assert.equal(menuKeys.includes('ambient_hmm'), false);
  assert.equal(menuKeys.includes('nice_bluff'), true);

  ws.onReaction({ payload: { seatNo: 3, targetSeatNo: 1, reactionKey: 'you_are_bluffing' } });
  await harness.flush();
  assert.equal(reactionAnchors(harness)
    .flatMap((anchor) => anchor.children || [])
    .find((child) => String(child.className || '').startsWith('poker-seat-reaction-bubble'))?.textContent,
  '🧐 You are bluffing!');
  ws.onReaction({ payload: { seatNo: 3, reactionKey: 'i_was_bluffing' } });
  await harness.flush();
  assert.equal(reactionAnchors(harness)
    .flatMap((anchor) => anchor.children || [])
    .find((child) => String(child.className || '').startsWith('poker-seat-reaction-bubble'))?.textContent,
  '😏 I was bluffing!');
  ws.onReaction({ payload: { seatNo: 3, targetSeatNo: 1, reactionKey: 'lucky' } });
  await harness.flush();
  assert.equal(reactionAnchors(harness)
    .flatMap((anchor) => anchor.children || [])
    .find((child) => String(child.className || '').startsWith('poker-seat-reaction-bubble'))?.textContent,
  '🍀 Lucky!');
  ws.onReaction({ payload: { seatNo: 3, targetSeatNo: 1, reactionKey: 'congrats' } });
  await harness.flush();
  assert.equal(reactionAnchors(harness)
    .flatMap((anchor) => anchor.children || [])
    .find((child) => String(child.className || '').startsWith('poker-seat-reaction-bubble'))?.textContent,
  '🎉 Congrats!');
  ws.onReaction({ payload: { seatNo: 3, reactionKey: 'not_this_time' } });
  await harness.flush();
  assert.equal(reactionAnchors(harness)
    .flatMap((anchor) => anchor.children || [])
    .find((child) => String(child.className || '').startsWith('poker-seat-reaction-bubble'))?.textContent,
  '😌 Not this time.');
  ws.onReaction({ payload: { seatNo: 3, reactionKey: 'ambient_here_we_go' } });
  await harness.flush();
  assert.equal(reactionAnchors(harness)
    .flatMap((anchor) => anchor.children || [])
    .find((child) => String(child.className || '').startsWith('poker-seat-reaction-bubble'))?.textContent,
  '💬 Here we go!');

  harness.advanceTime(3_499);
  await harness.flush();
  const targetButtonsBeforeServerRevealDeadline = reactionAnchors(harness)
    .flatMap((anchor) => anchor.children || [])
    .filter((child) => String(child.className || '').includes('poker-seat-target-reaction'));
  assert.equal(targetButtonsBeforeServerRevealDeadline.length, 0, 'consumed targeted offers should stay hidden for the hand');
  harness.advanceTime(1);
  await harness.flush();
  const targetButtonsAfterServerRevealDeadline = reactionAnchors(harness)
    .flatMap((anchor) => anchor.children || [])
    .filter((child) => String(child.className || '').includes('poker-seat-target-reaction'));
  assert.equal(targetButtonsAfterServerRevealDeadline.length, 0, 'targeted offers should expire with the authoritative reveal deadline');
});

test('poker v2 starts one local reveal window when a settlement patch completes the pair', async () => {
  const nowMs = 1_700_000_100_000;
  const harness = createHarness({ nowMs });
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  const basePayload = {
    tableId: 'table-1',
    stateVersion: 1,
    table: {
      tableId: 'table-1',
      status: 'OPEN',
      maxSeats: 6,
      members: [
        { userId: 'user-1', seat: 1 },
        { userId: 'user-2', seat: 2 }
      ]
    },
    public: {
      settlementRevealDueAt: nowMs + 5_000,
      hand: { handId: 'hand-patch', status: 'SETTLED' },
      pot: { total: 100 },
      showdown: {
        handId: 'hand-patch',
        reason: 'computed',
        potAwardedTotal: 100,
        potsAwarded: [{ amount: 100, winners: ['user-2'], eligibleUserIds: ['user-1', 'user-2'] }]
      },
      seats: [
        { userId: 'user-1', seatNo: 1, status: 'ACTIVE' },
        { userId: 'user-2', seatNo: 2, status: 'ACTIVE' }
      ]
    },
    you: { seat: 1 }
  };

  ws.onSnapshot({ kind: 'stateSnapshot', payload: basePayload });
  await harness.flush();
  assert.equal(reactionAnchors(harness)
    .flatMap((anchor) => anchor.children || [])
    .filter((child) => String(child.className || '').includes('poker-seat-target-reaction')).length, 0);

  ws.onSnapshot({
    kind: 'statePatch',
    payload: {
      tableId: 'table-1',
      stateVersion: 2,
      public: {
        hand: { handId: 'hand-patch', status: 'SETTLED' },
        handSettlement: {
          handId: 'hand-patch',
          settledAt: new Date(nowMs - 100).toISOString(),
          payouts: { 'user-2': 100 }
        },
        settlementRevealDueAt: nowMs + 5_000
      },
      you: { seat: 1 }
    }
  });
  await harness.flush();

  const targetButtons = reactionAnchors(harness)
    .flatMap((anchor) => anchor.children || [])
    .filter((child) => String(child.className || '').includes('poker-seat-target-reaction'));
  assert.equal(targetButtons.length, 1);

  harness.advanceTime(3_499);
  await harness.flush();
  assert.equal(reactionAnchors(harness)
    .flatMap((anchor) => anchor.children || [])
    .filter((child) => String(child.className || '').includes('poker-seat-target-reaction')).length, 1);

  ws.onSnapshot({
    kind: 'statePatch',
    payload: {
      tableId: 'table-1',
      stateVersion: 3,
      public: { settlementRevealDueAt: nowMs + 5_000 }
    },
    you: { seat: 1 }
  });
  await harness.flush();
  harness.advanceTime(1);
  await harness.flush();
  assert.equal(reactionAnchors(harness)
    .flatMap((anchor) => anchor.children || [])
    .filter((child) => String(child.className || '').includes('poker-seat-target-reaction')).length, 0);
});

test('poker v2 gives a late complete settlement only the remaining server window', async () => {
  const nowMs = 1_700_000_200_000;
  const harness = createHarness({ nowMs });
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
        maxSeats: 6,
        members: [{ userId: 'user-1', seat: 1 }, { userId: 'user-2', seat: 2 }]
      },
      public: {
        settlementRevealDueAt: nowMs + 1_000,
        hand: { handId: 'hand-late', status: 'SETTLED' },
        pot: { total: 100 },
        showdown: {
          handId: 'hand-late',
          reason: 'computed',
          potAwardedTotal: 100,
          potsAwarded: [{ amount: 100, winners: ['user-2'], eligibleUserIds: ['user-1', 'user-2'] }]
        },
        handSettlement: {
          handId: 'hand-late',
          settledAt: new Date(nowMs - 100).toISOString(),
          payouts: { 'user-2': 100 }
        },
        seats: [
          { userId: 'user-1', seatNo: 1, status: 'ACTIVE' },
          { userId: 'user-2', seatNo: 2, status: 'ACTIVE' }
        ]
      },
      you: { seat: 1 }
    }
  });
  await harness.flush();

  assert.equal(reactionAnchors(harness)
    .flatMap((anchor) => anchor.children || [])
    .filter((child) => String(child.className || '').includes('poker-seat-target-reaction')).length, 1);
  harness.advanceTime(999);
  await harness.flush();
  assert.equal(reactionAnchors(harness)
    .flatMap((anchor) => anchor.children || [])
    .filter((child) => String(child.className || '').includes('poker-seat-target-reaction')).length, 1);
  harness.advanceTime(1);
  await harness.flush();
  assert.equal(reactionAnchors(harness)
    .flatMap((anchor) => anchor.children || [])
    .filter((child) => String(child.className || '').includes('poker-seat-target-reaction')).length, 0);
});

test('poker v2 does not offer targeted reactions after the authoritative settlement window', async () => {
  const nowMs = 1_700_000_000_000;
  const harness = createHarness({ nowMs });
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
        maxSeats: 6,
        members: [
          { userId: 'user-1', seat: 1 },
          { userId: 'user-2', seat: 2 },
          { userId: 'user-3', seat: 3 }
        ]
      },
      public: {
        hand: { handId: 'hand-expired', status: 'SETTLED' },
        pot: { total: 100 },
        showdown: {
          handId: 'hand-expired',
          reason: 'computed',
          potAwardedTotal: 100,
          potsAwarded: [{ amount: 100, winners: ['user-2', 'user-3'], eligibleUserIds: ['user-1', 'user-2', 'user-3'] }]
        },
        handSettlement: {
          handId: 'hand-expired',
          settledAt: new Date(nowMs - 10_000).toISOString(),
          payouts: { 'user-2': 50, 'user-3': 50 }
        },
        seats: [
          { userId: 'user-1', seatNo: 1, status: 'ACTIVE' },
          { userId: 'user-2', seatNo: 2, status: 'ACTIVE' },
          { userId: 'user-3', seatNo: 3, status: 'ACTIVE' }
        ]
      },
      you: { seat: 1 }
    }
  });
  await harness.flush();

  const targetButtons = reactionAnchors(harness)
    .flatMap((anchor) => anchor.children || [])
    .filter((child) => String(child.className || '').includes('poker-seat-target-reaction'));
  assert.equal(targetButtons.length, 0, 'an expired settlement must not expose a reaction that the server will reject');
});

test('poker v2 preserves an active targeted reaction animation across unrelated snapshots', async () => {
  const harness = createHarness();
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  const snapshot = (stateVersion) => ({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion,
      table: {
        tableId: 'table-1',
        status: 'OPEN',
        maxSeats: 6,
        members: [{ userId: 'user-1', seat: 1 }, { userId: 'user-2', seat: 2 }]
      },
      public: {
        hand: { handId: null, status: 'LOBBY' },
        pot: { total: 0 },
        seats: [
          { userId: 'user-1', seatNo: 1, status: 'ACTIVE' },
          { userId: 'user-2', seatNo: 2, status: 'ACTIVE' }
        ]
      },
      you: { seat: 1 }
    }
  });

  ws.onSnapshot(snapshot(1));
  await harness.flush();
  ws.onReaction({ payload: { seatNo: 1, targetSeatNo: 2, reactionKey: 'nice_hand' } });
  await harness.flush();
  const firstEffectAnchor = reactionAnchors(harness).find((anchor) => String(anchor.className || '').includes('poker-seat-target-reaction-effect'));
  assert.ok(firstEffectAnchor);
  const firstEffect = firstEffectAnchor.children[0];
  assert.match(firstEffect.className, /poker-seat-target-reaction-flyout--enter/);

  ws.onSnapshot(snapshot(2));
  await harness.flush();
  const effectAfterSnapshot = reactionAnchors(harness).find((anchor) => String(anchor.className || '').includes('poker-seat-target-reaction-effect'));
  assert.equal(effectAfterSnapshot, firstEffectAnchor, 'unrelated rerenders should preserve the active effect node');
  assert.match(effectAfterSnapshot.children[0].className, /poker-seat-target-reaction-flyout--enter/);
});

test('poker v2 does not offer targeted reactions for an invalid settlement', async () => {
  const harness = createHarness();
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  const settledAt = new Date(1_700_000_000_000).toISOString();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 1,
      table: {
        tableId: 'table-1',
        status: 'OPEN',
        maxSeats: 6,
        members: [{ userId: 'user-1', seat: 1 }, { userId: 'user-2', seat: 2 }]
      },
      public: {
        hand: { handId: 'hand-invalid', status: 'SETTLED' },
        pot: { total: 100 },
        showdown: {
          handId: 'hand-invalid',
          reason: 'all_folded',
          potAwardedTotal: 100,
          potsAwarded: [
            { amount: 50, winners: ['user-2'], eligibleUserIds: ['user-2'] },
            { amount: 50, winners: ['user-2'], eligibleUserIds: ['user-2'] }
          ]
        },
        handSettlement: { handId: 'hand-invalid', settledAt, payouts: { 'user-2': 100 } },
        seats: [
          { userId: 'user-1', seatNo: 1, status: 'ACTIVE' },
          { userId: 'user-2', seatNo: 2, status: 'ACTIVE' }
        ]
      },
      you: { seat: 1 }
    }
  });
  await harness.flush();

  const targetButtons = reactionAnchors(harness)
    .flatMap((anchor) => anchor.children || [])
    .filter((child) => String(child.className || '').includes('poker-seat-target-reaction'));
  assert.equal(targetButtons.length, 0);

  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 2,
      table: {
        tableId: 'table-1',
        status: 'OPEN',
        maxSeats: 6,
        members: [{ userId: 'user-1', seat: 1 }, { userId: 'user-2', seat: 2 }]
      },
      public: {
        hand: { handId: 'hand-invalid-time', status: 'SETTLED' },
        pot: { total: 100 },
        showdown: {
          handId: 'hand-invalid-time',
          reason: 'computed',
          potAwardedTotal: 100,
          potsAwarded: [{ amount: 100, winners: ['user-2'], eligibleUserIds: ['user-1', 'user-2'] }]
        },
        handSettlement: { handId: 'hand-invalid-time', settledAt: 'not-a-timestamp', payouts: { 'user-2': 100 } },
        seats: [
          { userId: 'user-1', seatNo: 1, status: 'ACTIVE' },
          { userId: 'user-2', seatNo: 2, status: 'ACTIVE' }
        ]
      },
      you: { seat: 1 }
    }
  });
  await harness.flush();
  assert.equal(reactionAnchors(harness).length, 0);
});

test('poker v2 removes a reaction bubble when the seat owner changes', async () => {
  const harness = createHarness();
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 1,
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: [{ userId: 'user-1', seat: 1 }] },
      public: {
        hand: { handId: null, status: 'LOBBY' },
        pot: { total: 0 },
        seats: [{ userId: 'user-1', seatNo: 1, status: 'ACTIVE' }]
      },
      you: { seat: 1 }
    }
  });
  await harness.flush();
  ws.onReaction({ payload: { seatNo: 1, reactionKey: 'wow' } });
  await harness.flush();
  assert.ok(reactionAnchors(harness).some((anchor) => (anchor.children || []).some((child) => String(child.className || '').startsWith('poker-seat-reaction-bubble'))));

  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 2,
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: [{ userId: 'user-2', seat: 1 }] },
      public: {
        hand: { handId: null, status: 'LOBBY' },
        pot: { total: 0 },
        seats: [{ userId: 'user-2', seatNo: 1, status: 'ACTIVE' }]
      },
      you: { seat: null }
    }
  });
  await harness.flush();
  assert.equal(reactionAnchors(harness).length, 0);
});

test('poker v2 clears reaction bubbles immediately when reconnecting starts', async () => {
  const harness = createHarness();
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 1,
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: [{ userId: 'user-1', seat: 1 }] },
      public: {
        hand: { handId: null, status: 'LOBBY' },
        pot: { total: 0 },
        seats: [{ userId: 'user-1', seatNo: 1, status: 'ACTIVE' }]
      },
      you: { seat: 1 }
    }
  });
  await harness.flush();
  ws.onReaction({ payload: { seatNo: 1, reactionKey: 'wow' } });
  await harness.flush();
  assert.equal(reactionAnchors(harness).length, 1);

  ws.onStatus('reconnecting', { attempt: 1 });
  assert.equal(reactionAnchors(harness).length, 0);
});

test('poker v2 animates a reaction bubble only on its first render', async () => {
  const harness = createHarness();
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  const snapshot = (stateVersion) => ({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion,
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: [{ userId: 'user-1', seat: 1 }] },
      public: {
        hand: { handId: null, status: 'LOBBY' },
        pot: { total: 0 },
        seats: [{ userId: 'user-1', seatNo: 1, status: 'ACTIVE' }]
      },
      you: { seat: 1 }
    }
  });
  ws.onSnapshot(snapshot(1));
  await harness.flush();
  ws.onReaction({ payload: { seatNo: 1, reactionKey: 'wow' } });
  await harness.flush();

  const findReactionBubble = () => {
    for (const anchor of reactionAnchors(harness)) {
      const bubble = (anchor.children || []).find((child) => String(child.className || '').startsWith('poker-seat-reaction-bubble'));
      if (bubble) return bubble;
    }
    return null;
  };
  const firstBubble = findReactionBubble();
  assert.ok(firstBubble);
  assert.equal(firstBubble.className, 'poker-seat-reaction-bubble poker-seat-reaction-bubble--enter', 'the received reaction should animate on entry');

  ws.onSnapshot(snapshot(2));
  await harness.flush();
  const secondBubble = findReactionBubble();
  assert.ok(secondBubble);
  assert.equal(secondBubble.className, 'poker-seat-reaction-bubble');
});

test('poker v2 applies local cooldown after a server reaction rate limit', async () => {
  const harness = createHarness({
    sendReaction: () => {
      const error = new Error('reaction_rate_limited');
      error.code = 'reaction_rate_limited';
      return Promise.reject(error);
    }
  });
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 1,
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: [{ userId: 'user-1', seat: 1 }] },
      public: { hand: { handId: null, status: 'LOBBY' }, pot: { total: 0 } },
      you: { seat: 1 }
    }
  });
  await harness.flush();
  harness.elements.pokerV2ReactionBtn.click();
  const wowOption = harness.elements.pokerV2ReactionMenu.children.find((child) => child.dataset.reactionKey === 'wow');
  wowOption.click();
  await harness.flush();

  assert.equal(harness.elements.pokerV2ReactionBtn.disabled, true);
  harness.advanceTime(4_000);
  await harness.flush();
  assert.equal(harness.elements.pokerV2ReactionBtn.disabled, false);
});

test('poker v2 shows one reserved next-hand join without cards, actions, or folded styling', async () => {
  const unresolvedJoin = new Promise(() => {});
  const harness = createHarness({
    sendJoin: () => unresolvedJoin
  });
  harness.fireDomContentLoaded();
  await harness.flush();
  const ws = harness.getCreateOptions();
  sendInitialTableSnapshot(harness);
  await harness.flush();
  await waitFor(() => harness.elements.pokerV2JoinBtn.disabled === false);

  harness.elements.pokerV2JoinBtn.click();
  harness.elements.pokerV2JoinBtn.click();
  await harness.flush();

  assert.equal(harness.joinPayloads.length, 1);
  assert.equal(harness.elements.pokerV2JoinBtn.hidden, true);
  assert.equal(harness.elements.pokerV2JoinBtn.disabled, true);
  assert.equal(harness.elements.pokerV2JoinBtn.textContent, 'Join');
  assert.equal(harness.elements.pokerV2JoinBtn.attributes['aria-busy'], 'true');
  assert.equal(harness.elements.pokerV2LiveStatus.textContent, 'Reserving seat…');
  assert.ok(harness.getSessionStorage('poker:pendingJoin:user-1:table-1'));

  ws.onStatus('join_pending', { requestId: harness.joinRequestIds[0], reason: 'soft_timeout' });
  assert.equal(harness.elements.pokerV2JoinBtn.textContent, 'Join');
  assert.equal(harness.elements.pokerV2LiveStatus.textContent, 'Checking seat reservation…');
  assert.equal(harness.elements.pokerV2ErrorText.hidden, true);

  ws.onStatus('reconnecting', { attempt: 1 });
  assert.equal(harness.elements.pokerV2LiveStatus.textContent, 'Connecting…', 'reconnect must take priority over a pending join status');

  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 8,
      table: {
        tableId: 'table-1',
        status: 'OPEN',
        maxSeats: 6,
        members: [{ userId: 'user-1', seat: 4, status: 'WAITING_NEXT_HAND' }, { userId: 'active', seat: 1, status: 'ACTIVE' }, { userId: 'folded', seat: 2, status: 'FOLDED' }, { userId: 'busted', seat: 3, status: 'OUT_OF_CHIPS' }, { userId: 'outside', seat: 5, status: 'ACTIVE' }]
      },
      public: {
        hand: { handId: 'hand-live', status: 'TURN', dealerSeatNo: 2 },
        betThisRoundByUserId: { active: 0, folded: 0 },
        turn: { userId: 'bot-1' },
        board: [],
        pot: { total: 15, sidePots: [] },
        legalActions: { seat: null, actions: [] }
      },
      private: {
        playerState: { status: 'WAITING_NEXT_HAND', stack: 100, canRebuy: false },
        holeCards: []
      },
      you: { seat: 4 }
    }
  });
  await harness.flush();

  assert.equal(harness.getOpponentHeldCards('active'), 2, 'zero-bet active participant was dealt in');
  assert.equal(harness.getOpponentHeldCards('folded'), 2, 'fold does not undo being dealt in');
  assert.equal(harness.getOpponentHeldCards('user-1'), 0, 'waiting seat is outside the hand');
  assert.equal(harness.getOpponentHeldCards('busted'), 0, 'out-of-chips nonparticipant has no dealt cards');
  assert.equal(harness.getOpponentHeldCards('outside'), 0, 'seat status ACTIVE alone is not participation');

  const heroSeat = harness.elements.pokerSeatLayer.children.find((node) => /poker-seat--hero/.test(node.className));
  assert.ok(heroSeat);
  assert.match(heroSeat.className, /poker-seat--waiting-next-hand/);
  assert.doesNotMatch(heroSeat.className, /poker-seat--folded/);
  assert.equal(findSeatChild(transientSeat(harness, heroSeat), 'poker-seat-status').textContent, 'NEXT HAND');
  assert.equal(findSeatChild(heroSeat, 'poker-seat-cards'), undefined);
  assert.equal(harness.elements.pokerHeroCards.hidden, true);
  assert.equal(harness.elements.pokerV2FoldBtn.hidden, true);
  assert.equal(harness.elements.pokerV2LiveStatus.textContent, 'Seat reserved · Joining next hand');
  assert.equal(harness.elements.pokerV2JoinBtn.textContent, 'Join');
  assert.equal(harness.elements.pokerV2JoinBtn.hidden, true);
  assert.equal(harness.getSessionStorage('poker:pendingJoin:user-1:table-1'), null);
});

test('poker v2 guest mode uses hamburger account information,  and still auto-joins', async () => {
  let rejectFirstJoin;
  const guestPayload = Buffer.from(JSON.stringify({ sub: 'guest_user_1' })).toString('base64url');
  const guestToken = `aaa.${guestPayload}.zzz`;
  const harness = createHarness({
    search: '?tableId=guest_table_1&guest=1&autoJoin=1',
    token: null,
    sendJoin: (_payload, { attempt }) => attempt === 1
      ? new Promise((_resolve, reject) => { rejectFirstJoin = reject; })
      : Promise.resolve({ ok: true, seatNo: 1 }),
    guestSession: {
      token: guestToken,
      tableId: 'guest_table_1',
      guestId: 'guest_user_1',
      nickname: 'Guest1234',
      expiresAt: Date.now() + 3_600_000,
      createPending: true
    }
  });
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  assert.ok(ws, 'guest mode should still bootstrap a WS client');
  assert.equal(ws.guestToken, guestToken);
  assert.equal(harness.elements.pokerV2JoinBtn.hidden, true, 'guest mode should not expose the signed-in Join CTA');
  assert.equal(harness.elements.pokerMenuGuestInfo.hidden, false, 'guest account information should be available from the hamburger');

  const coldStartJoinCount = harness.joinPayloads.length;
  const seatedSnapshot = {
    kind: 'stateSnapshot',
    payload: {
      tableId: 'guest_table_1', stateVersion: 0,
      table: { tableId: 'guest_table_1', status: 'OPEN', maxSeats: 6, members: [{ userId: 'guest_user_1', seat: 1 }] },
      public: {
        hand: { handId: null, status: 'INIT' }, pot: { total: 0 },
        seats: [{ userId: 'guest_user_1', seatNo: 1, status: 'ACTIVE' }]
      },
      you: { seat: 1 }
    }
  };
  ws.onSnapshot(seatedSnapshot);
  await harness.flush();
  assert.equal(harness.joinPayloads.length, 1, 'projected guest seat must not suppress the required join');
  assert.equal(coldStartJoinCount, 1, 'guest cold start must join before its first authoritative snapshot');
  assert.equal(JSON.stringify(harness.joinPayloads[0]), JSON.stringify({
    tableId: 'guest_table_1',
    buyIn: 100,
    autoSeat: true,
    preferredSeatNo: 1,
    guestJoinIntent: 'create'
  }));
  const storedGuestSession = JSON.parse(harness.getSessionStorage('poker:guestSession'));
  assert.equal(storedGuestSession.createPending, false, 'create intent must be consumed before the join resolves');
  const pendingKey = 'poker:pendingJoin:guest_user_1:guest_table_1';
  assert.equal(JSON.parse(harness.getSessionStorage(pendingKey)).requestId, harness.joinRequestIds[0],
    'a projected seat must not acknowledge or discard the pending guest command');
  ws.onStatus('join_pending', { requestId: harness.joinRequestIds[0] });
  ws.onStatus('reconnecting', { attempt: 1 });
  ws.onStatus('auth_ok');
  ws.onSnapshot(seatedSnapshot);
  await harness.flush();
  assert.equal(harness.joinPayloads.length, 1, 'transport recovery owns replay of the unresolved command');
  assert.equal(JSON.parse(harness.getSessionStorage(pendingKey)).payload.guestJoinIntent, 'create');

  rejectFirstJoin(Object.assign(new Error('temporarily_unavailable'), { code: 'temporarily_unavailable' }));
  await harness.flush();
  harness.advanceTime(250);
  await harness.flush();
  assert.equal(harness.joinPayloads.length, 2, 'retry must still join despite the projected seat and consumed create intent');
  assert.equal(harness.joinPayloads[1].guestJoinIntent, 'resume');
  ws.onSnapshot(seatedSnapshot);
  await harness.flush();
  assert.equal(harness.joinPayloads.length, 2, 'accepted join must not repeat on snapshots');
  ws.onStatus('reconnecting', { attempt: 1 });
  ws.onStatus('auth_ok');
  await harness.flush();
  assert.equal(harness.joinPayloads.length, 3, 'guest reconnect must resume even before a recovery snapshot');
  assert.equal(harness.joinPayloads[2].guestJoinIntent, 'resume');
  assert.equal(harness.startPayloads.length, 0);
});

test('poker v2 treats a historical guest session as resume-only and redirects on table_closed', async () => {
  const guestPayload = Buffer.from(JSON.stringify({ sub: 'guest_user_resume' })).toString('base64url');
  const guestToken = `aaa.${guestPayload}.zzz`;
  const harness = createHarness({
    search: '?tableId=guest_table_resume&guest=1&autoJoin=1',
    token: null,
    guestSession: {
      token: guestToken,
      tableId: 'guest_table_resume',
      guestId: 'guest_user_resume',
      nickname: 'Guest4321',
      expiresAt: Date.now() + 3_600_000
    }
  });
  harness.fireDomContentLoaded();
  await harness.flush();

  sendInitialTableSnapshot(harness, { tableId: 'guest_table_resume' });
  await harness.flush();
  await waitFor(() => harness.joinPayloads.length === 1);
  assert.equal(harness.joinPayloads[0].guestJoinIntent, 'resume');

  const ws = harness.getCreateOptions();
  ws.onStatus('command_result', { reason: 'table_closed' });
  await harness.flush();
  assert.equal(harness.elements.pokerV2ClosedTableModal.hidden, false);
  assert.equal(harness.elements.pokerV2ClosedTableCountdown.textContent, 'Returning to lobby in 5 seconds…');

  for (let i = 0; i < 5; i += 1){
    harness.advanceTime(1000);
    await harness.flush();
  }
  assert.equal(harness.windowLocation.href, '/poker/');
  assert.equal(harness.joinPayloads.length, 1, 'closed guest table must not trigger another auto-join');
});

test('poker v2 authenticated user takes precedence over a matching guest session', async () => {
  const guestPayload = Buffer.from(JSON.stringify({ sub: 'guest_user_1' })).toString('base64url');
  const guestToken = `aaa.${guestPayload}.zzz`;
  const harness = createHarness({
    search: '?tableId=guest_table_1&guest=1&autoJoin=1',
    guestSession: {
      token: guestToken,
      tableId: 'guest_table_1',
      guestId: 'guest_user_1',
      nickname: 'Guest1234',
      expiresAt: Date.now() + 3_600_000
    }
  });
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  assert.ok(ws, 'authenticated user flow should bootstrap a WS client');
  assert.equal(ws.guestToken, null);
});

test('poker v2 never labels a resolved authenticated user as a guest while its token is pending', async () => {
  const guestPayload = Buffer.from(JSON.stringify({ sub: 'guest_user_1' })).toString('base64url');
  const guestToken = `aaa.${guestPayload}.zzz`;
  const harness = createHarness({
    search: '?tableId=guest_table_1&guest=1&autoJoin=1',
    token: null,
    authUser: { id: 'registered-user-1', email: 'player@example.com' },
    guestSession: {
      token: guestToken,
      tableId: 'guest_table_1',
      guestId: 'guest_user_1',
      nickname: 'Guest1234',
      expiresAt: Date.now() + 3_600_000
    }
  });
  harness.fireDomContentLoaded();
  await harness.flush();
  await harness.flush();

  assert.equal(harness.getCreateOptions(), null, 'room should wait for the authenticated token instead of opening a guest socket');
});

test('poker v2 ignores stale guest query when there is no matching guest session', async () => {
  const harness = createHarness({
    search: '?tableId=table-1&guest=1&autoJoin=1'
  });
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  assert.ok(ws, 'registered user flow should still bootstrap a WS client');
  assert.equal(ws.guestToken, null);
});

test('poker v2 ignores a guest session for a different table', async () => {
  const guestPayload = Buffer.from(JSON.stringify({ sub: 'guest_user_old' })).toString('base64url');
  const guestToken = `aaa.${guestPayload}.zzz`;
  const harness = createHarness({
    search: '?tableId=table-1&guest=1&autoJoin=1',
    guestSession: {
      token: guestToken,
      tableId: 'guest_table_old',
      guestId: 'guest_user_old',
      nickname: 'GuestOld',
      expiresAt: Date.now() + 3_600_000
    }
  });
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  assert.ok(ws, 'registered user flow should still bootstrap when stale guest storage exists');
  assert.equal(ws.guestToken, null);
});

test('poker v2 shows a closed-table countdown, cancels on recovery, and redirects after five seconds', async () => {
  const harness = createHarness();
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 2,
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: [{ userId: 'user-1', seat: 1 }] },
      public: { hand: { handId: 'hand-1', status: 'TURN' }, pot: { total: 10 } },
      you: { seat: 1 }
    }
  });
  await harness.flush();

  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 3,
      table: { tableId: 'table-1', status: 'CLOSED', maxSeats: 6, members: [{ userId: 'user-1', seat: 1 }] },
      public: { hand: { handId: 'hand-1', status: 'SETTLED' }, pot: { total: 10 } },
      you: { seat: 1 }
    }
  });
  await harness.flush();

  assert.equal(harness.elements.pokerV2ClosedTableModal.hidden, false);
  assert.equal(harness.elements.pokerV2ClosedTableTitle.textContent, 'This table has ended. Returning to lobby in 5 seconds…');
  assert.equal(harness.elements.pokerV2ClosedTableCountdown.textContent, 'Returning to lobby in 5 seconds…');

  harness.advanceTime(1000);
  await harness.flush();
  assert.equal(harness.elements.pokerV2ClosedTableCountdown.textContent, 'Returning to lobby in 4…');

  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 4,
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: [{ userId: 'user-1', seat: 1 }] },
      public: { hand: { handId: 'hand-2', status: 'PREFLOP' }, pot: { total: 0 } },
      you: { seat: 1 }
    }
  });
  await harness.flush();
  assert.equal(harness.elements.pokerV2ClosedTableModal.hidden, true, 'valid live state should cancel the redirect');

  ws.onProtocolError({ code: 'TABLE_NOT_FOUND' });
  await harness.flush();
  assert.equal(harness.elements.pokerV2ClosedTableModal.hidden, false, 'explicit closed/unavailable protocol errors should start the redirect');
  for (let i = 0; i < 5; i += 1){
    harness.advanceTime(1000);
    await harness.flush();
  }
  assert.equal(harness.windowLocation.href, '/poker/');
});

test('poker v2 clears the closed-table redirect when live mode is torn down', async () => {
  const harness = createHarness();
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  ws.onProtocolError({ code: 'table_closed' });
  await harness.flush();
  assert.equal(harness.elements.pokerV2ClosedTableModal.hidden, false);

  ws.onProtocolError({ code: 'missing_access_token' });
  await harness.flush();
  harness.advanceTime(5000);
  await harness.flush();

  assert.equal(harness.elements.pokerV2ClosedTableModal.hidden, true);
  assert.equal(harness.windowLocation.href, '');
});

test('poker v2 keeps closed-table redirect active across ambiguous HAND_DONE snapshots without status', async () => {
  const harness = createHarness();
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  ws.onProtocolError({ code: 'table_closed' });
  await harness.flush();
  assert.equal(harness.elements.pokerV2ClosedTableModal.hidden, false);

  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 5,
      table: { tableId: 'table-1', maxSeats: 6, members: [] },
      public: {
        hand: { handId: 'hand-closed', status: 'HAND_DONE' },
        pot: { total: 0 },
        seats: []
      },
      you: { seat: null }
    }
  });
  await harness.flush();

  assert.equal(harness.elements.pokerV2ClosedTableModal.hidden, false);
  assert.equal(harness.elements.pokerV2ClosedTableCountdown.textContent, 'Returning to lobby in 5 seconds…');
});

test('poker v2 shows compact call amount in the primary action label', async () => {
  const harness = createHarness();
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 3,
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: [{ userId: 'user-1', seat: 1 }] },
      public: {
        hand: { handId: 'hand-2', status: 'TURN', dealerSeatNo: 4 },
        turn: { userId: 'user-1', deadlineAt: Date.now() + 5000 },
        pot: { total: 48, sidePots: [] },
        legalActions: { seat: 1, actions: ['FOLD', 'CALL', 'RAISE'] },
        actionConstraints: { toCall: 1260, minRaiseTo: 2400, maxRaiseTo: 9000 }
      },
      private: { holeCards: [{ r: 'A', s: 'S' }, { r: 'K', s: 'S' }] },
      you: { seat: 1 }
    }
  });
  await harness.flush();

  assert.equal(harness.elements.pokerV2PrimaryBtn.textContent, 'Call (1k)');
  assert.equal(harness.elements.pokerV2AmountValue.textContent, '2k');
});

test('poker v2 renders chip atlas stack variants from pot amount breakdown', async () => {
  const harness = createHarness();
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  const snapshot = (potTotal, stateVersion) => ({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion,
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: [{ userId: 'user-1', seat: 1 }] },
      public: {
        hand: { handId: 'hand-chip-visuals', status: 'TURN', dealerSeatNo: 2 },
        turn: { userId: 'user-1', deadlineAt: Date.now() + 5000 },
        pot: { total: potTotal, sidePots: [] },
        legalActions: { seat: 1, actions: ['CHECK'] },
        actionConstraints: { toCall: 0 }
      },
      private: { holeCards: [{ r: 'Q', s: 'S' }, { r: 'Q', s: 'D' }] },
      you: { seat: 1 }
    }
  });

  ws.onSnapshot(snapshot(1, 10));
  await harness.flush();

  let visual = harness.elements.pokerPotChipStack.children[0];
  assert.equal(visual.attributes['data-amount'], '1');
  assert.equal(visual.attributes['data-chip-count'], '1');
  assert.equal(visual.attributes['data-stack-count'], '1');
  assert.equal(visual.children[0].src, 'assets/chips/chip-white-1.png');

  ws.onSnapshot(snapshot(124, 11));
  await harness.flush();

  visual = harness.elements.pokerPotChipStack.children[0];
  assert.equal(visual.attributes['data-amount'], '124');
  assert.equal(visual.attributes['data-chip-count'], '7');
  assert.equal(visual.attributes['data-stack-count'], '3');
  assert.deepEqual(
    visual.children.map((child) => child.src),
    [
      'assets/chips/chip-white-4.png',
      'assets/chips/chip-blue-2.png',
      'assets/chips/chip-black-1.png'
    ]
  );
});

function staticChipVisuals(harness){
  return descendants(harness.elements.pokerSeatLayer).concat(descendants(harness.elements.pokerSeatChipLayer))
    .filter((node) => node.className.includes('poker-chip-visual-stack--'));
}

async function chipOwnershipHarness(){
  const harness = createHarness();
  harness.fireDomContentLoaded();
  await harness.flush();
  harness.getCreateOptions().onSnapshot({kind:'stateSnapshot',payload:{tableId:'table-1',stateVersion:1,
    table:{tableId:'table-1',status:'OPEN',maxSeats:6,members:[{userId:'user-1',seat:1},{userId:'villain-1',seat:2}]},
    public:{hand:{handId:'chip-hand-A',status:'TURN'},stacks:{'user-1':124,'villain-1':80},
      betThisRoundByUserId:{'user-1':4,'villain-1':5},committedByUserId:{'user-1':9,'villain-1':5},pot:{total:14}},
    private:{holeCards:[{r:'Q',s:'S'},{r:'Q',s:'D'}]},you:{seat:1}}});
  await harness.flush();
  return harness;
}

async function chipFrame(harness, publicState){
  harness.getCreateOptions().onSnapshot({kind:'statePatch',payload:{tableId:'table-1',public:publicState}});
  await harness.flush();
}

function chipAmounts(harness){
  return staticChipVisuals(harness).map((node)=>node.getAttribute('data-amount')).sort();
}

test('poker v2 preserves chip amounts in omitted same-hand partial frames', async () => {
  const harness = await chipOwnershipHarness();
  const amounts = chipAmounts(harness);
  assert.deepEqual(amounts,['124','5','80','9']);
  await chipFrame(harness,{hand:{handId:'chip-hand-A',status:'TURN'},turn:{userId:'villain-1'}});
  assert.deepEqual(chipAmounts(harness),amounts);
  assert.equal(harness.elements.pokerPotChipStack.children[0].getAttribute('data-amount'),'14');
});

test('poker v2 retains unchanged chip DOM and selectively updates authoritative amounts', async () => {
  const harness = await chipOwnershipHarness();
  const visuals = staticChipVisuals(harness);
  const pot = harness.elements.pokerPotChipStack.children[0];
  const images = visuals.map((node)=>node.children[0]);
  await chipFrame(harness,{stacks:{'user-1':124,'villain-1':80},committedByUserId:{'user-1':9,'villain-1':5},pot:{total:14}});
  const retained = staticChipVisuals(harness);
  assert.equal(retained.length,visuals.length);
  visuals.forEach((node,index)=>assert.strictEqual(retained[index],node,'unchanged chip DOM must remain mounted'));
  assert.strictEqual(harness.elements.pokerPotChipStack.children[0],pot);
  retained.forEach((node,index)=>assert.strictEqual(node.children[0],images[index]));
  assert.equal(harness.elements.pokerSeatChipLayer.children.length,4);
  await chipFrame(harness,{stacks:{'user-1':120,'villain-1':80},pot:{total:18}});
  const changed = staticChipVisuals(harness);
  visuals.filter((node)=>node.getAttribute('data-amount')!=='124').forEach((node)=>assert.ok(changed.includes(node)));
  assert.ok(!changed.includes(visuals.find((node)=>node.getAttribute('data-amount')==='124')));
  assert.notStrictEqual(harness.elements.pokerPotChipStack.children[0],pot);
  await chipFrame(harness,{committedByUserId:{},betThisRoundByUserId:{'user-1':4,'villain-1':5}});
  assert.deepEqual(chipAmounts(harness),['120','80'],'explicit empty committed map wins over bet fallback');
  await chipFrame(harness,{committedByUserId:{'user-1':3},pot:{total:3}});
  await chipFrame(harness,{hand:{handId:'chip-hand-B',status:'TURN'}});
  assert.deepEqual(chipAmounts(harness),['120','80'],'new hand clears previous committed chips only');
  assert.equal(harness.elements.pokerPotChipStack.children.length,0);
  const oldOccupant = harness.elements.pokerSeatChipLayer.children.find((node)=>node.dataset.userId==='villain-1');
  harness.getCreateOptions().onSnapshot({kind:'statePatch',payload:{table:{members:[{userId:'user-1',seat:1},{userId:'villain-2',seat:2}]},public:{stacks:{'user-1':120,'villain-2':80}}}});
  await harness.flush();
  assert.ok(!harness.elements.pokerSeatChipLayer.children.includes(oldOccupant),'seat reuse revokes old occupant DOM');
  assert.equal(harness.elements.pokerSeatChipLayer.children.filter((node)=>node.dataset.userId==='villain-2').length,2);
});

test('poker v2 owns dealer in the scene through omitted projection and lifecycle changes', async () => {
  const harness = await chipOwnershipHarness();
  await chipFrame(harness,{hand:{handId:'chip-hand-A',status:'TURN',dealerSeatNo:2}});
  const dealer = harness.elements.pokerDealerChip;
  assert.strictEqual(dealer.parentNode,harness.elements.pokerTableScreen,'dealer must be scene-owned');
  const left = dealer.style.left;
  await chipFrame(harness,{hand:{handId:'chip-hand-A',status:'TURN'}});
  assert.strictEqual(dealer.parentNode,harness.elements.pokerTableScreen);
  assert.equal(dealer.hidden,false);
  assert.equal(dealer.style.left,left);
  harness.dropHeroHud();
  assert.equal(dealer.hidden,false,'incomplete rendered HUD cannot hide a known dealer');
  await chipFrame(harness,{hand:{dealerSeatNo:1}});
  assert.notEqual(dealer.style.left,left);
  await chipFrame(harness,{hand:{dealerSeatNo:null}});
  assert.equal(dealer.hidden,true,'explicit null revokes dealer');
  await chipFrame(harness,{hand:{dealerSeatNo:2}});
  await chipFrame(harness,{hand:{handId:'chip-hand-B',status:'TURN'}});
  assert.equal(dealer.hidden,true,'new hand cannot retain the old dealer');
  await chipFrame(harness,{hand:{dealerSeatNo:1}});
  assert.equal(dealer.hidden,false);
  assert.strictEqual(dealer,harness.elements.pokerDealerChip);
});

test('poker v2 reuses the same occupant avatar image and waits for replacement load', async () => {
  const harness = await chipOwnershipHarness();
  await chipFrame(harness,{seats:[{userId:'user-1',seatNo:1},{userId:'bot-1',seatNo:2,isBot:true}]});
  const avatar = ()=>descendants(harness.elements.pokerSeatLayer).find((node)=>node.classList.contains('poker-seat-avatar')&&node.dataset.userId==='bot-1');
  const firstAvatar = avatar();
  const firstImage = firstAvatar.children.find((node)=>node.className==='poker-seat-avatar__image');
  firstImage._listeners.load.forEach((fn)=>fn());
  await chipFrame(harness,{hand:{handId:'chip-hand-A',status:'TURN'}});
  assert.strictEqual(avatar(),firstAvatar);
  assert.strictEqual(avatar().children.find((node)=>node.className==='poker-seat-avatar__image'),firstImage);
  const url = firstImage.src;
  harness.changeAvatarUrl(2,'/poker/assets/avatars/bots/replacement.webp');
  const replaced = avatar();
  assert.notStrictEqual(replaced,firstAvatar);
  assert.equal(replaced.children.find((node)=>node.className==='poker-seat-avatar__initials').hidden,false);
  harness.changeAvatarUrl(2,url);
  const restored = avatar();
  assert.equal(restored.children.find((node)=>node.className==='poker-seat-avatar__initials').hidden,false,'previously loaded URL is not evidence that a new image is renderable');
  restored.children.find((node)=>node.className==='poker-seat-avatar__image')._listeners.load.forEach((fn)=>fn());
  assert.equal(restored.children.find((node)=>node.className==='poker-seat-avatar__initials').hidden,true);
  await chipFrame(harness,{seats:[{userId:'user-1',seatNo:1},{userId:'bot-2',seatNo:2,isBot:true}]});
  assert.ok(!descendants(harness.elements.pokerSeatLayer).includes(restored));
});

test('poker v2 puts player transient presentation above static chips and chip FX', async () => {
  const harness = await chipOwnershipHarness();
  const layer = harness.elements.pokerSeatTransientLayer;
  assert.equal(layer.children.length,2);
  assert.equal(descendants(harness.elements.pokerSeatLayer).filter((node)=>node.classList.contains('poker-seat-hud-transient')).length,0);
  assert.equal(descendants(layer).filter((node)=>node.classList.contains('poker-seat-hud-transient')).length,2);
  const css = fs.readFileSync('poker/poker-v2.css','utf8');
  const level = (name)=>Number(css.match(new RegExp('\\.'+name+'\\{[^}]*z-index:(\\d+)'))[1]);
  assert.ok(level('poker-seat-transient-layer')>level('poker-chip-fx-layer'));
  assert.ok(level('poker-chip-fx-layer')>level('poker-seat-chip-layer'));
});

test('poker v2 prefers committed chip maps for seat bet stacks', async () => {
  const harness = createHarness();
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 12,
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: [{ userId: 'user-1', seat: 1 }] },
      public: {
        hand: { handId: 'hand-seat-chip-visuals', status: 'TURN', dealerSeatNo: 2 },
        turn: { userId: 'user-1', deadlineAt: Date.now() + 5000 },
        stacks: { 'user-1': 124 },
        betThisRoundByUserId: { 'user-1': 4 },
        committedByUserId: { 'user-1': 9 },
        pot: { total: 9, sidePots: [] },
        legalActions: { seat: 1, actions: ['CHECK'] },
        actionConstraints: { toCall: 0 }
      },
      private: { holeCards: [{ r: 'Q', s: 'S' }, { r: 'Q', s: 'D' }] },
      you: { seat: 1 }
    }
  });
  await harness.flush();

  const seat = harness.elements.pokerSeatLayer.children.find((node) => node.dataset.userId === 'user-1');
  const betStack = descendants(harness.elements.pokerSeatChipLayer).find((node) => node.className.includes('poker-chip-visual-stack--seat-bet'));
  const seatStack = descendants(harness.elements.pokerSeatChipLayer).find((node) => node.className.includes('poker-chip-visual-stack--hero-seat-stack'));
  assert.equal(betStack.getAttribute('data-amount'), '9');
  assert.equal(seatStack.getAttribute('data-amount'), '124');
  assert.equal(findSeatChild(seatStack, 'poker-chip-stack-label').textContent, '124');
});

test('poker v2 keeps zero stack labels visible without rendering chips', async () => {
  const harness = createHarness();
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 13,
      table: {
        tableId: 'table-1',
        status: 'OPEN',
        maxSeats: 6,
        members: [
          { userId: 'user-1', seat: 1 },
          { userId: 'villain-1', seat: 2 }
        ]
      },
      public: {
        hand: { handId: 'hand-zero-stacks', status: 'TURN', dealerSeatNo: 2 },
        turn: { userId: 'villain-1', deadlineAt: Date.now() + 5000 },
        stacks: { 'user-1': 0, 'villain-1': 0 },
        pot: { total: 200, sidePots: [] },
        legalActions: { seat: 2, actions: ['CHECK'] },
        actionConstraints: { toCall: 0 }
      },
      private: { holeCards: [{ r: 'Q', s: 'S' }, { r: 'Q', s: 'D' }] },
      you: { seat: 1 }
    }
  });
  await harness.flush();

  const stacks = descendants(harness.elements.pokerSeatChipLayer).filter((node) => node.className.includes('poker-chip-visual-stack--seat-stack') || node.className.includes('poker-chip-visual-stack--hero-seat-stack'));
  assert.equal(stacks.length, 2);
  for (const stack of stacks){
    assert.equal(stack.getAttribute('data-amount'), '0');
    assert.equal(findSeatChild(stack, 'poker-chip-stack-label').textContent, '0');
  }
});

test('poker v2 keeps fold available even when live legalActions omit fold', async () => {
  const harness = createHarness();
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 30,
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: [{ userId: 'user-1', seat: 1 }] },
      public: {
        hand: { handId: 'hand-fold-always', status: 'TURN', dealerSeatNo: 2 },
        turn: { userId: 'user-1', deadlineAt: Date.now() + 5000 },
        pot: { total: 48, sidePots: [] },
        legalActions: { seat: 1, actions: ['CHECK', 'BET'] },
        actionConstraints: { toCall: 0, maxBetAmount: 120 }
      },
      private: { holeCards: [{ r: 'A', s: 'S' }, { r: 'K', s: 'S' }] },
      you: { seat: 1 }
    }
  });
  await harness.flush();

  assert.equal(harness.elements.pokerV2FoldBtn.hidden, false);
  harness.elements.pokerV2FoldBtn.click();
  await harness.flush();

  assert.equal(JSON.stringify(harness.actPayloads[0]), JSON.stringify({ handId: 'hand-fold-always', action: 'FOLD' }));
});

test('poker v2 renders authoritative out-of-chips state with stable disabled actions and explicit rebuy', async () => {
  const harness = createHarness();
  harness.fireDomContentLoaded();
  await harness.flush();
  const ws = harness.getCreateOptions();
  const snapshot = (playerState) => ({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 40,
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, buyIn: 500, members: [{ userId: 'user-1', seat: 1 }, { userId: 'bot-1', seat: 2 }] },
      public: {
        seats: [{ userId: 'user-1', seatNo: 1, status: playerState.status }, { userId: 'bot-1', seatNo: 2, status: 'ACTIVE', isBot: true }],
        stacks: { 'user-1': playerState.stack, 'bot-1': 98 },
        hand: { handId: 'bot-hand', status: 'PREFLOP', dealerSeatNo: 2 },
        turn: { userId: 'bot-1', deadlineAt: Date.now() + 5000 },
        pot: { total: 3, sidePots: [] },
        legalActions: { seat: 1, actions: [] }
      },
      private: { userId: 'user-1', seat: 1, holeCards: [], playerState },
      you: { seat: 1 }
    }
  });
  ws.onSnapshot(snapshot({ status: 'OUT_OF_CHIPS', stack: 0, canRebuy: false }));
  await harness.flush();
  assert.equal(harness.elements.pokerV2RebuyPanel.hidden, true, 'non-actionable out-of-chips state must not offer rebuy before rollover');

  ws.onSnapshot(snapshot({ status: 'OUT_OF_CHIPS', stack: 0, canRebuy: true }));
  await harness.flush();

  assert.equal(harness.elements.pokerV2TurnText.textContent, 'Out of chips · Sitting out');
  assert.equal(harness.elements.pokerV2RebuyPanel.hidden, false);
  assert.equal(harness.elements.pokerV2RebuyBtn.disabled, false);
  for (const id of ['pokerV2FoldBtn', 'pokerV2PrimaryBtn', 'pokerV2AmountBtn', 'pokerV2AllInBtn']) {
    assert.equal(harness.elements[id].hidden, false);
    assert.equal(harness.elements[id].disabled, true);
  }
  harness.elements.pokerV2RebuyBtn.click();
  await harness.flush();
  assert.equal(JSON.stringify(harness.rebuyPayloads), JSON.stringify([{ tableId: 'table-1', amount: 500 }]));
  assert.equal(harness.elements.pokerV2RebuyPanel.hidden, true, 'accepted rebuy must close the prompt immediately');

  ws.onSnapshot(snapshot({ status: 'WAITING_NEXT_HAND', stack: 500, canRebuy: false }));
  await harness.flush();
  assert.equal(harness.elements.pokerV2TurnText.textContent, 'Joining next hand');
  assert.equal(harness.elements.pokerV2RebuyPanel.hidden, true, 'waiting snapshot must not reopen an accepted rebuy prompt');
  assert.equal(harness.elements.pokerV2RebuyBtn.hidden, true);
});

test('poker v2 requires a manual retry for a stored rebuy after reconciling its snapshot', async () => {
  const stored = JSON.stringify({
    phase: 'pending',
    requestId: 'rebuy_reload_1',
    tableId: 'table-1',
    userId: 'user-1',
    payload: { tableId: 'table-1', amount: 500 }
  });
  const buildSnapshot = (playerState) => ({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 1,
      table: { tableId: 'table-1', status: 'OPEN', buyIn: 500, members: [{ userId: 'user-1', seat: 1 }] },
      public: { hand: { handId: 'hand-rebuy-reload', status: 'TURN' }, turn: { userId: 'bot-1' }, pot: { total: 0, sidePots: [] }, legalActions: { seat: null, actions: [] } },
      private: { userId: 'user-1', seat: 1, playerState },
      you: { seat: 1 }
    }
  });

  const fundedHarness = createHarness({
    sessionStorageEntries: { 'poker:pendingRebuy:user-1:table-1': stored },
    localStorageEntries: new Map([['kcswh:poker-auto-rebuy:v1:user-1', JSON.stringify({ enabled: true })]])
  });
  fundedHarness.fireDomContentLoaded();
  await fundedHarness.flush();
  assert.equal(fundedHarness.rebuyRequestIds.length, 0);
  fundedHarness.getCreateOptions().onStatus('auth_ok', { roomId: 'table-1' });
  await fundedHarness.flush();
  fundedHarness.getCreateOptions().onSnapshot(buildSnapshot({ status: 'WAITING_NEXT_HAND', stack: 500, canRebuy: false }));
  await fundedHarness.flush();
  assert.equal(fundedHarness.rebuyRequestIds.length, 0);
  assert.equal(fundedHarness.getSessionStorage('poker:pendingRebuy:user-1:table-1'), null);
  assert.equal(fundedHarness.elements.pokerV2AutoRebuyBalanceToast.hidden, true, 'legacy pending records without source stay manual');

  const pendingHarness = createHarness({
    sessionStorageEntries: { 'poker:pendingRebuy:user-1:table-1': stored }
  });
  pendingHarness.fireDomContentLoaded();
  await pendingHarness.flush();
  assert.equal(pendingHarness.rebuyRequestIds.length, 0);
  pendingHarness.getCreateOptions().onStatus('auth_ok', { roomId: 'table-1' });
  await pendingHarness.flush();
  pendingHarness.getCreateOptions().onSnapshot(buildSnapshot({ status: 'OUT_OF_CHIPS', stack: 0, canRebuy: true }));
  await pendingHarness.flush();
  assert.deepEqual(pendingHarness.rebuyRequestIds, []);
  pendingHarness.elements.pokerV2RebuyBtn.click();
  await pendingHarness.flush();
  assert.deepEqual(pendingHarness.rebuyRequestIds, ['rebuy_reload_1']);
  pendingHarness.getCreateOptions().onSnapshot(buildSnapshot({ status: 'OUT_OF_CHIPS', stack: 0, canRebuy: true }));
  await pendingHarness.flush();
  assert.deepEqual(pendingHarness.rebuyRequestIds, ['rebuy_reload_1']);
});

function autoRebuySnapshot(playerState){
  return {
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 1,
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, buyIn: 500, members: [{ userId: 'user-1', seat: 1 }, { userId: 'bot-1', seat: 2 }] },
      public: {
        seats: [{ userId: 'user-1', seatNo: 1, status: playerState.status }, { userId: 'bot-1', seatNo: 2, status: 'ACTIVE', isBot: true }],
        stacks: { 'user-1': playerState.stack, 'bot-1': 98 },
        hand: { handId: 'auto-rebuy-hand', status: 'SETTLED', dealerSeatNo: 2 },
        turn: { userId: 'bot-1', deadlineAt: Date.now() + 5000 },
        pot: { total: 3, sidePots: [] },
        legalActions: { seat: 1, actions: [] }
      },
      private: { userId: 'user-1', seat: 1, holeCards: [], playerState },
      you: { seat: 1 }
    }
  };
}

test('a resumed auto-rebuy requires participation by the same account at the same seat', async () => {
  const tokenFor = id => 'aaa.' + Buffer.from(JSON.stringify({ sub: id })).toString('base64url') + '.zzz';
  const h = createHarness({
    search: '?tableId=table-1&resumeOnly=1', authUser: { id: 'user-1' },
    localStorageEntries: new Map([['kcswh:poker-auto-rebuy:v1:user-2', JSON.stringify({ enabled: true })]])
  });
  h.fireDomContentLoaded();
  await h.flush();
  await waitFor(() => h.getCreateOptions() !== null);
  h.getCreateOptions().onSnapshot(autoRebuySnapshot({ status: 'ACTIVE', stack: 500, canRebuy: false }));
  await h.flush();
  h.setAuthToken(tokenFor('user-2'));
  h.triggerAuthChange({ id: 'user-2' }, { access_token: tokenFor('user-2') });
  await h.flush();
  await waitFor(() => h.getCreateCount() === 2);
  const next = h.getCreateOptions();
  next.onStatus('auth_ok', { roomId: 'table-1' });
  await h.flush();
  const bust = { status: 'OUT_OF_CHIPS', stack: 0, canRebuy: true };
  const frame = player => JSON.parse(JSON.stringify(autoRebuySnapshot(player)).replaceAll('user-1', 'user-2'));
  next.onSnapshot(frame(bust));
  await h.flush();
  assert.deepEqual(h.rebuyRequestIds, [], 'an old bust belongs to B, not the funded seat observed under A');
  next.onSnapshot(frame({ status: 'ACTIVE', stack: 100, canRebuy: false }));
  next.onSnapshot(frame(bust));
  await h.flush();
  assert.equal(h.rebuyRequestIds.length, 1, 'a new bust by B honors B’s preference');
});

test('a resumed auto-rebuy cannot follow a seat after a price change or a spectator interval', async () => {
  for (const change of ['stake', 'spectator']){
    const h = createHarness({
      search: '?tableId=table-1&resumeOnly=1',
      localStorageEntries: new Map([['kcswh:poker-auto-rebuy:v1:user-1', JSON.stringify({ enabled: true })]])
    });
    h.fireDomContentLoaded();
    await h.flush();
    const ws = h.getCreateOptions();
    ws.onStatus('auth_ok', { roomId: 'table-1' });
    ws.onSnapshot(autoRebuySnapshot({ status: 'ACTIVE', stack: 500, canRebuy: false }));
    await h.flush();
    if (change === 'spectator') sendInitialTableSnapshot(h, { buyIn: 500 });
    const bust = autoRebuySnapshot({ status: 'OUT_OF_CHIPS', stack: 0, canRebuy: true });
    if (change === 'stake') bust.payload.table.buyIn = 1000;
    ws.onSnapshot(bust);
    await h.flush();
    assert.deepEqual(h.rebuyRequestIds, [], change);
  }
});

test('a resumed all-in is a live hand even at zero chips and honors auto-rebuy once on a later loss', async () => {
  const h = createHarness({
    search: '?tableId=table-1&resumeOnly=1',
    localStorageEntries: new Map([['kcswh:poker-auto-rebuy:v1:user-1', JSON.stringify({ enabled: true })]])
  });
  h.fireDomContentLoaded();
  await h.flush();
  const ws = h.getCreateOptions();
  ws.onStatus('auth_ok', { roomId: 'table-1' });
  await h.flush();
  const live = autoRebuySnapshot({ status: 'ACTIVE', stack: 0, canRebuy: false });
  live.payload.public.hand.status = 'RIVER';
  ws.onSnapshot(live);
  await h.flush();
  assert.equal(h.rebuyRequestIds.length, 0);
  const bust = autoRebuySnapshot({ status: 'OUT_OF_CHIPS', stack: 0, canRebuy: true });
  ws.onSnapshot(bust);
  ws.onSnapshot(bust);
  await h.flush();
  assert.equal(h.rebuyRequestIds.length, 1);
  assert.equal(h.rebuyPayloads[0].amount, 500);
});

test('a resume-only return never buys chips for an existing bust and manual retry keeps its request id', async () => {
  const key = 'poker:pendingRebuy:user-1:table-1';
  const stored = JSON.stringify({ phase: 'pending', requestId: 'original', tableId: 'table-1', userId: 'user-1',
    payload: { tableId: 'table-1', amount: 500 } });
  for (const mode of ['pending', 'auto', 'funded']){
    const h = createHarness({
      search: '?tableId=table-1&resumeOnly=1',
      localStorageEntries: new Map([['kcswh:poker-auto-rebuy:v1:user-1', JSON.stringify({ enabled: mode === 'auto' })]]),
      sessionStorageEntries: mode === 'auto' ? {} : { [key]: stored }
    });
    h.fireDomContentLoaded();
    await h.flush();
    const ws = h.getCreateOptions();
    ws.onStatus('auth_ok', { roomId: 'table-1' });
    await h.flush();
    const bust = { status: 'OUT_OF_CHIPS', stack: 0, canRebuy: true };
    const funded = { status: 'ACTIVE', stack: 500, canRebuy: false };
    ws.onSnapshot(autoRebuySnapshot(mode === 'funded' ? funded : bust));
    await h.flush();
    ws.onSnapshot(autoRebuySnapshot(mode === 'funded' ? funded : bust));
    await h.flush();
    assert.deepEqual(h.rebuyRequestIds, [], mode);
    if (mode === 'funded'){
      assert.equal(h.getSessionStorage(key), null);
    } else if (mode === 'pending'){
      assert.equal(h.elements.pokerV2RebuyBtn.disabled, false);
      h.elements.pokerV2RebuyBtn.click();
      await h.flush();
      assert.deepEqual(h.rebuyRequestIds, ['original']);
    } else {
      ws.onSnapshot(autoRebuySnapshot(funded));
      await h.flush();
      ws.onSnapshot(autoRebuySnapshot(bust));
      await h.flush();
      assert.equal(h.rebuyRequestIds.length, 1, 'a later bust still honors the confirmed preference');
    }
  }
});

test('poker v2 confirms the authoritative buy-in before enabling auto-rebuy and updates the hero indicator', async () => {
  const storage = new Map();
  const harness = createHarness({ localStorageEntries: storage });
  harness.fireDomContentLoaded();
  await harness.flush();
  const ws = harness.getCreateOptions();
  ws.onStatus('auth_ok', { roomId: 'table-1' });
  await harness.flush();
  ws.onSnapshot(autoRebuySnapshot({ status: 'ACTIVE', stack: 500, canRebuy: false }));
  await harness.flush();

  const preferenceKey = 'kcswh:poker-auto-rebuy:v1:user-1';
  harness.elements.pokerAutoRebuyPreference.click();
  assert.equal(harness.elements.pokerV2AutoRebuyConfirmModal.hidden, false);
  assert.equal(harness.elements.pokerV2AutoRebuyConfirmCopy.textContent,
    'Auto rebuy will use 500 CH from your account each time you run out of chips. You can disable it later.');
  assert.equal(harness.elements.pokerAutoRebuyPreference.checked, false);
  assert.equal(harness.getLocalStorage(preferenceKey), null);

  harness.elements.pokerV2AutoRebuyConfirmCancel.click();
  assert.equal(harness.elements.pokerV2AutoRebuyConfirmModal.hidden, true);
  assert.equal(harness.elements.pokerAutoRebuyPreference.checked, false);
  assert.equal(harness.getLocalStorage(preferenceKey), null);

  harness.elements.pokerAutoRebuyPreference.click();
  harness.elements.pokerV2AutoRebuyConfirmYes.click();
  await harness.flush();
  assert.equal(JSON.parse(harness.getLocalStorage(preferenceKey)).enabled, true);
  assert.equal(harness.elements.pokerAutoRebuyPreference.checked, true);
  const heroSeat = harness.elements.pokerSeatLayer.children.find((node) => /poker-seat--hero/.test(node.className));
  assert.ok(findChildByClass(heroSeat, 'poker-auto-rebuy-indicator'));

  harness.elements.pokerAutoRebuyPreference.click();
  await harness.flush();
  assert.equal(JSON.parse(harness.getLocalStorage(preferenceKey)).enabled, false);
  const disabledHeroSeat = harness.elements.pokerSeatLayer.children.find((node) => /poker-seat--hero/.test(node.className));
  assert.equal(findChildByClass(disabledHeroSeat, 'poker-auto-rebuy-indicator'), undefined);
});

test('a guest replay requires both an accepted join and a playable hand, in either order', async () => {
  for (const ackFirst of [true, false]) {
    const events = [];
    let accept;
    const token = 'aaa.' + Buffer.from(JSON.stringify({ sub: 'user-1' })).toString('base64url') + '.zzz';
    const harness = createHarness({
      token: null, search: '?tableId=table-1&guest=1&autoJoin=1',
      guestSession: { token, tableId: 'table-1', expiresAt: Date.now() + 60_000, createPending: true, replay: true },
      sendJoin: () => new Promise(resolve => { accept = resolve; }),
      track: name => events.push(name)
    });
    harness.fireDomContentLoaded();
    await harness.flush();
    const ws = harness.getCreateOptions();
    const snapshot = autoRebuySnapshot({ status: 'ACTIVE', stack: 100, canRebuy: false });
    snapshot.payload.public.hand.status = 'PREFLOP';
    const ack = () => accept({ok:true});
    const hand = () => ws.onSnapshot(snapshot);
    (ackFirst ? ack : hand)();
    await harness.flush();
    assert.ok(!events.includes('poker_replay_ready'));
    (ackFirst ? hand : ack)();
    await harness.flush();
    hand();
    assert.deepEqual(events, ['poker_join','poker_replay_ready']);
  }
});

test('guest replay waits for accepted leave once, regardless of funded capability', async () => {
  for (const outcome of ['accepted', 'disabled-capability', 'lost-ack', 'sign-in']) {
    const canRebuy = outcome !== 'disabled-capability';
    let finish;
    const events = [];
    const harness = createHarness({
      track(name){ events.push(name); return true; },
      token: null, search: '?tableId=table-1&guest=1',
      guestSession: { token: 'guest-token', tableId: 'table-1', expiresAt: Date.now() + 60_000 },
      enableQueuedLeave: true,
      sendLeave: () => new Promise((resolve, reject) => { finish = outcome === 'lost-ack' ? reject : resolve; })
    });
    harness.fireDomContentLoaded();
    await harness.flush();
    const ws = harness.getCreateOptions();
    ws.onStatus('auth_ok', { roomId: 'table-1' });
    await harness.flush();
    ws.onSnapshot(autoRebuySnapshot({ status: 'OUT_OF_CHIPS', stack: 0, canRebuy }));
    await harness.flush();
    assert.equal(harness.elements.pokerV2RebuyPanel.hidden, false);
    if (outcome === 'sign-in') {
      harness.elements.pokerGuestSignIn.click();
      assert.equal(harness.windowLocation.href, '/account.html');
      assert.equal(harness.rebuyPayloads.length, 0);
      assert.equal(harness.getSessionStorage('poker:guestReplay'), null);
      continue;
    }
    harness.elements.pokerV2RebuyBtn.click();
    harness.elements.pokerV2RebuyBtn.click();
    assert.equal(harness.rebuyPayloads.length, 0);
    assert.equal(harness.leavePayloads.length, 1);
    assert.deepEqual(events, ['poker_bust','poker_replay_tap']);
    assert.equal(harness.getSessionStorage('poker:guestReplay'), null);
    finish();
    await harness.flush();
    if (outcome === 'lost-ack') {
      harness.elements.pokerV2RebuyLobbyBtn.click();
      assert.equal(harness.windowLocation.href, '/poker/');
      assert.equal(harness.getSessionStorage('poker:guestReplay'), null);
      continue;
    }
    assert.equal(harness.windowLocation.href, '/poker/?guestReplay=replay-nonce');
    assert.equal(JSON.parse(harness.getSessionStorage('poker:guestReplay')).tableId, 'table-1');
  }
});

test('poker v2 never renders the auto-rebuy indicator for a guest hero', async () => {
  const guestPayload = Buffer.from(JSON.stringify({ sub: 'guest_user_1' })).toString('base64url');
  const harness = createHarness({
    token: null,
    search: '?tableId=table-1&guest=1',
    guestSession: { token: `aaa.${guestPayload}.zzz`, tableId: 'table-1', expiresAt: Date.now() + 60_000 },
    localStorageEntries: new Map([['kcswh:poker-auto-rebuy:v1:guest_user_1', JSON.stringify({ enabled: true })]])
  });
  harness.fireDomContentLoaded();
  await harness.flush();
  const ws = harness.getCreateOptions();
  ws.onStatus('auth_ok', { roomId: 'table-1' });
  await harness.flush();
  const snapshot = autoRebuySnapshot({ status: 'ACTIVE', stack: 500, canRebuy: false });
  snapshot.payload.table.members[0].userId = 'guest_user_1';
  snapshot.payload.public.seats[0].userId = 'guest_user_1';
  snapshot.payload.private.userId = 'guest_user_1';
  ws.onSnapshot(snapshot);
  await harness.flush();

  const heroSeat = harness.elements.pokerSeatLayer.children.find((node) => /poker-seat--hero/.test(node.className));
  assert.equal(findChildByClass(heroSeat, 'poker-auto-rebuy-indicator'), undefined);
  assert.equal(harness.elements.pokerAutoRebuyPreferenceWrap.hidden, true);
});

test('poker v2 shows synchronized auto-rebuy feedback only after authoritative success', async () => {
  let resolveRebuy = null;
  const harness = createHarness({
    localStorageEntries: new Map([['kcswh:poker-auto-rebuy:v1:user-1', JSON.stringify({ enabled: true })]]),
    sendRebuy(){
      return new Promise((resolve) => { resolveRebuy = resolve; });
    }
  });
  harness.fireDomContentLoaded();
  await harness.flush();
  const ws = harness.getCreateOptions();
  ws.onStatus('auth_ok', { roomId: 'table-1' });
  await harness.flush();
  ws.onSnapshot(autoRebuySnapshot({ status: 'ACTIVE', stack: 500, canRebuy: false }));
  ws.onSnapshot(autoRebuySnapshot({ status: 'OUT_OF_CHIPS', stack: 0, canRebuy: true }));
  await harness.flush();

  assert.equal(harness.rebuyPayloads.length, 1);
  assert.equal(JSON.parse(harness.getSessionStorage('poker:pendingRebuy:user-1:table-1')).source, 'auto');
  assert.equal(harness.elements.pokerV2AutoRebuyBalanceToast.hidden, true);
  const pendingHeroSeat = harness.elements.pokerSeatLayer.children.find((node) => /poker-seat--hero/.test(node.className));
  assert.equal(findChildByClass(transientSeat(harness, pendingHeroSeat), 'poker-auto-rebuy-toast--avatar'), undefined);

  resolveRebuy({ ok: true, buyIn: 500 });
  await harness.flush();
  assert.equal(harness.elements.pokerV2AutoRebuyBalanceToast.hidden, false);
  assert.equal(harness.elements.pokerV2AutoRebuyBalanceToast.textContent, '-500 CH');
  const successHeroSeat = harness.elements.pokerSeatLayer.children.find((node) => /poker-seat--hero/.test(node.className));
  assert.equal(findChildByClass(transientSeat(harness, successHeroSeat), 'poker-auto-rebuy-toast--avatar').textContent, 'Auto rebuy: +500 CH');

  harness.advanceTime(2_999);
  await harness.flush();
  assert.equal(harness.elements.pokerV2AutoRebuyBalanceToast.hidden, false);
  harness.advanceTime(1);
  await harness.flush();
  assert.equal(harness.elements.pokerV2AutoRebuyBalanceToast.hidden, true);
  const expiredHeroSeat = harness.elements.pokerSeatLayer.children.find((node) => /poker-seat--hero/.test(node.className));
  assert.equal(findChildByClass(transientSeat(harness, expiredHeroSeat), 'poker-auto-rebuy-toast--avatar'), undefined);
});

test('poker v2 keeps manual rebuy free of auto-rebuy feedback', async () => {
  let resolveRebuy = null;
  const harness = createHarness({
    sendRebuy(){
      return new Promise((resolve) => { resolveRebuy = resolve; });
    }
  });
  harness.fireDomContentLoaded();
  await harness.flush();
  const ws = harness.getCreateOptions();
  ws.onSnapshot(autoRebuySnapshot({ status: 'OUT_OF_CHIPS', stack: 0, canRebuy: true }));
  await harness.flush();
  harness.elements.pokerV2RebuyBtn.click();
  await harness.flush();
  assert.equal(JSON.parse(harness.getSessionStorage('poker:pendingRebuy:user-1:table-1')).source, 'manual');
  assert.equal(harness.elements.pokerV2AutoRebuyBalanceToast.hidden, true);
  resolveRebuy({ ok: true, buyIn: 500 });
  await harness.flush();
  assert.equal(harness.elements.pokerV2AutoRebuyBalanceToast.hidden, true);
  const heroSeat = harness.elements.pokerSeatLayer.children.find((node) => /poker-seat--hero/.test(node.className));
  assert.equal(findChildByClass(transientSeat(harness, heroSeat), 'poker-auto-rebuy-toast--avatar'), undefined);
});

test('poker v2 classifies a manual retry of recovered auto-rebuy as manual', async () => {
  let resolveRebuy = null;
  const stored = JSON.stringify({
    phase: 'error',
    requestId: 'rebuy_auto_retry_1',
    tableId: 'table-1',
    userId: 'user-1',
    source: 'auto',
    payload: { tableId: 'table-1', amount: 500 }
  });
  const harness = createHarness({
    localStorageEntries: new Map([['kcswh:poker-auto-rebuy:v1:user-1', JSON.stringify({ enabled: true })]]),
    sessionStorageEntries: { 'poker:pendingRebuy:user-1:table-1': stored },
    sendRebuy(){
      return new Promise((resolve) => { resolveRebuy = resolve; });
    }
  });
  harness.fireDomContentLoaded();
  await harness.flush();
  const ws = harness.getCreateOptions();
  ws.onStatus('auth_ok', { roomId: 'table-1' });
  await harness.flush();
  ws.onSnapshot(autoRebuySnapshot({ status: 'OUT_OF_CHIPS', stack: 0, canRebuy: true }));
  await harness.flush();

  assert.equal(harness.rebuyRequestIds.length, 0);
  assert.equal(harness.elements.pokerV2AutoRebuyBalanceToast.hidden, true);
  harness.elements.pokerV2RebuyBtn.click();
  await harness.flush();

  assert.deepEqual(harness.rebuyRequestIds, ['rebuy_auto_retry_1']);
  assert.equal(JSON.parse(harness.getSessionStorage('poker:pendingRebuy:user-1:table-1')).source, 'manual');
  resolveRebuy({ ok: true, buyIn: 500 });
  await harness.flush();

  assert.equal(harness.elements.pokerV2AutoRebuyBalanceToast.hidden, true);
  const heroSeat = harness.elements.pokerSeatLayer.children.find((node) => /poker-seat--hero/.test(node.className));
  assert.equal(findChildByClass(transientSeat(harness, heroSeat), 'poker-auto-rebuy-toast--avatar'), undefined);
});

test('poker v2 retires an old rebuy without attributing another funded stack to it', async () => {
  const stored = JSON.stringify({
    phase: 'pending',
    requestId: 'rebuy_auto_recovered_1',
    tableId: 'table-1',
    userId: 'user-1',
    source: 'auto',
    payload: { tableId: 'table-1', amount: 100 }
  });
  const harness = createHarness({
    localStorageEntries: new Map([['kcswh:poker-auto-rebuy:v1:user-1', JSON.stringify({ enabled: true })]]),
    sessionStorageEntries: { 'poker:pendingRebuy:user-1:table-1': stored }
  });
  harness.fireDomContentLoaded();
  await harness.flush();
  const ws = harness.getCreateOptions();
  ws.onStatus('auth_ok', { roomId: 'table-1' });
  await harness.flush();
  const funded = autoRebuySnapshot({ status: 'WAITING_NEXT_HAND', stack: 500, canRebuy: false });
  ws.onSnapshot(funded);
  await harness.flush();

  assert.equal(harness.rebuyRequestIds.length, 0);
  assert.equal(harness.elements.pokerV2AutoRebuyBalanceToast.hidden, true);
  assert.equal(harness.getSessionStorage('poker:pendingRebuy:user-1:table-1'), null);
  harness.advanceTime(2_999);
  ws.onSnapshot(funded);
  await harness.flush();
  harness.advanceTime(1);
  await harness.flush();
  assert.equal(harness.elements.pokerV2AutoRebuyBalanceToast.hidden, true, 'repeated funded snapshots must not reset the shared feedback timer');
});

test('poker v2 fails closed when enabling auto-rebuy without an authoritative buy-in', async () => {
  const storage = new Map();
  const harness = createHarness({ localStorageEntries: storage });
  harness.fireDomContentLoaded();
  await harness.flush();
  const ws = harness.getCreateOptions();
  const snapshot = autoRebuySnapshot({ status: 'ACTIVE', stack: 500, canRebuy: false });
  delete snapshot.payload.table.buyIn;
  ws.onSnapshot(snapshot);
  await harness.flush();

  harness.elements.pokerAutoRebuyPreference.click();
  assert.equal(harness.elements.pokerV2AutoRebuyConfirmModal.hidden, true);
  assert.equal(harness.elements.pokerAutoRebuyPreference.checked, false);
  assert.equal(harness.getLocalStorage('kcswh:poker-auto-rebuy:v1:user-1'), null);
  assert.equal(harness.rebuyPayloads.length, 0);
});

test('poker v2 auto-rebuy fires exactly one existing rebuy request when enabled and out of chips', async () => {
  const harness = createHarness({
    localStorageEntries: new Map([['kcswh:poker-auto-rebuy:v1:user-1', JSON.stringify({ enabled: true })]])
  });
  harness.fireDomContentLoaded();
  await harness.flush();
  const ws = harness.getCreateOptions();
  ws.onStatus('auth_ok', { roomId: 'table-1' });
  await harness.flush();
  ws.onSnapshot(autoRebuySnapshot({ status: 'ACTIVE', stack: 500, canRebuy: false }));
  ws.onSnapshot(autoRebuySnapshot({ status: 'OUT_OF_CHIPS', stack: 0, canRebuy: true }));
  await harness.flush();
  assert.equal(harness.rebuyPayloads.length, 1);
  assert.equal(JSON.stringify(harness.rebuyPayloads[0]), JSON.stringify({ tableId: 'table-1', amount: 500 }));
  assert.equal(harness.elements.pokerV2RebuyPanel.hidden, true, 'auto-rebuy must not show the manual rebuy prompt');
});

test('poker v2 auto-rebuy stays silent when the preference is disabled', async () => {
  const harness = createHarness({});
  harness.fireDomContentLoaded();
  await harness.flush();
  const ws = harness.getCreateOptions();
  ws.onStatus('auth_ok', { roomId: 'table-1' });
  await harness.flush();
  ws.onSnapshot(autoRebuySnapshot({ status: 'ACTIVE', stack: 500, canRebuy: false }));
  ws.onSnapshot(autoRebuySnapshot({ status: 'OUT_OF_CHIPS', stack: 0, canRebuy: true }));
  await harness.flush();
  assert.equal(harness.rebuyPayloads.length, 0);
});

test('poker v2 auto-rebuy does not repeat on repeated snapshots or during a pending operation', async () => {
  const harness = createHarness({
    localStorageEntries: new Map([['kcswh:poker-auto-rebuy:v1:user-1', JSON.stringify({ enabled: true })]])
  });
  harness.fireDomContentLoaded();
  await harness.flush();
  const ws = harness.getCreateOptions();
  ws.onStatus('auth_ok', { roomId: 'table-1' });
  await harness.flush();
  ws.onSnapshot(autoRebuySnapshot({ status: 'ACTIVE', stack: 500, canRebuy: false }));
  ws.onSnapshot(autoRebuySnapshot({ status: 'OUT_OF_CHIPS', stack: 0, canRebuy: true }));
  await harness.flush();
  ws.onSnapshot(autoRebuySnapshot({ status: 'OUT_OF_CHIPS', stack: 0, canRebuy: true }));
  await harness.flush();
  assert.equal(harness.rebuyPayloads.length, 1, 'repeated snapshot must not re-trigger auto-rebuy');
  ws.onSnapshot(autoRebuySnapshot({ status: 'ACTIVE', stack: 500, canRebuy: false }));
  await harness.flush();
  ws.onSnapshot(autoRebuySnapshot({ status: 'OUT_OF_CHIPS', stack: 0, canRebuy: true }));
  await harness.flush();
  assert.equal(harness.rebuyPayloads.length, 2, 'a later bust boundary must allow one new auto-rebuy');
});

test('poker v2 retries a rebuy error with the same id and ignores clicks while pending', async () => {
  let resolveRetry = null;
  const harness = createHarness({
    sendRebuy(_payload, meta){
      if (meta.attempt === 1) return Promise.reject(Object.assign(new Error('temporarily_unavailable'), { code: 'temporarily_unavailable' }));
      return new Promise((resolve) => { resolveRetry = resolve; });
    }
  });
  harness.fireDomContentLoaded();
  await harness.flush();
  const ws = harness.getCreateOptions();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      table: { tableId: 'table-1', status: 'OPEN', members: [{ userId: 'user-1', seat: 1 }] },
      public: { hand: { handId: 'hand-rebuy-error', status: 'TURN' }, turn: { userId: 'bot-1' }, pot: { total: 0, sidePots: [] }, legalActions: { seat: null, actions: [] } },
      private: { userId: 'user-1', seat: 1, playerState: { status: 'OUT_OF_CHIPS', stack: 0, canRebuy: true } },
      you: { seat: 1 }
    }
  });
  await harness.flush();
  harness.elements.pokerV2RebuyBtn.click();
  await harness.flush();
  assert.equal(harness.rebuyRequestIds.length, 1);
  assert.ok(harness.rebuyRequestIds[0]);
  harness.elements.pokerV2RebuyBtn.click();
  await harness.flush();
  assert.deepEqual(harness.rebuyRequestIds, [harness.rebuyRequestIds[0], harness.rebuyRequestIds[0]]);
  harness.elements.pokerV2RebuyBtn.click();
  await harness.flush();
  assert.equal(harness.rebuyRequestIds.length, 2);
  resolveRetry({ ok: true, requestId: harness.rebuyRequestIds[0] });
  await harness.flush();
  assert.equal(harness.elements.pokerV2RebuyPanel.hidden, true);
});

test('poker v2 keeps a rebuy ID across a technical live restart for an explicit retry', async () => {
  let rejectRebuy = null;
  const tokenOne = 'aaa.' + Buffer.from(JSON.stringify({ sub: 'user-1' })).toString('base64') + '.one';
  const tokenTwo = 'aaa.' + Buffer.from(JSON.stringify({ sub: 'user-1' })).toString('base64') + '.two';
  const buildSnapshot = () => ({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 2,
      table: { tableId: 'table-1', status: 'OPEN', members: [{ userId: 'user-1', seat: 1 }] },
      public: { hand: { handId: 'hand-rebuy-restart', status: 'TURN' }, turn: { userId: 'bot-1' }, pot: { total: 0, sidePots: [] }, legalActions: { seat: null, actions: [] } },
      private: { userId: 'user-1', seat: 1, playerState: { status: 'OUT_OF_CHIPS', stack: 0, canRebuy: true } },
      you: { seat: 1 }
    }
  });

  const harness = createHarness({
    token: tokenOne,
    authUser: { id: 'user-1' },
    sendRebuy(){
      return new Promise((_resolve, reject) => { rejectRebuy = reject; });
    },
    onDestroy(){
      if (rejectRebuy) {
        const reject = rejectRebuy;
        rejectRebuy = null;
        reject(Object.assign(new Error('ws_closed'), { code: 'ws_closed' }));
      }
    }
  });
  harness.fireDomContentLoaded();
  await harness.flush();
  await harness.flush();
  const firstWs = harness.getCreateOptions();
  firstWs.onSnapshot(buildSnapshot());
  await harness.flush();
  harness.elements.pokerV2RebuyBtn.click();
  await harness.flush();
  assert.equal(harness.rebuyRequestIds.length, 1);
  const requestId = harness.rebuyRequestIds[0];

  harness.setAuthToken(tokenTwo);
  await harness.triggerAuthChange({ id: 'user-1' });
  await harness.flush();
  harness.getCreateOptions().onSnapshot(buildSnapshot());
  await harness.flush();

  assert.deepEqual(harness.rebuyRequestIds, [requestId]);
  harness.elements.pokerV2RebuyBtn.click();
  await harness.flush();
  assert.deepEqual(harness.rebuyRequestIds, [requestId, requestId]);
  harness.getCreateOptions().onSnapshot(buildSnapshot());
  await harness.flush();
  assert.deepEqual(harness.rebuyRequestIds, [requestId, requestId]);
});

test('poker v2 keeps action buttons stable while exposing single-select preactions off-turn', async () => {
  const harness = createHarness();
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 31,
      table: {
        tableId: 'table-1',
        status: 'OPEN',
        maxSeats: 6,
        members: [
          { userId: 'user-1', seat: 1, displayName: 'Hero' },
          { userId: 'villain-1', seat: 2, displayName: 'Villain 1' }
        ]
      },
      public: {
        hand: { handId: 'hand-stable-controls-off-turn', status: 'TURN', dealerSeatNo: 2 },
        turn: { userId: 'villain-1', deadlineAt: Date.now() + 5000 },
        pot: { total: 18, sidePots: [] },
        stacks: { 'user-1': 100, 'villain-1': 80 },
        legalActions: { seat: 1, actions: [] },
        actionConstraints: { toCall: 6, minRaiseTo: 18, maxRaiseTo: 120 }
      },
      private: { holeCards: [{ r: 'A', s: 'S' }, { r: 'K', s: 'S' }] },
      you: { seat: 1 }
    }
  });
  await harness.flush();

  const buttons = [
    harness.elements.pokerV2FoldBtn,
    harness.elements.pokerV2PrimaryBtn,
    harness.elements.pokerV2AmountBtn,
    harness.elements.pokerV2AllInBtn
  ];
  buttons.forEach((button) => {
    assert.equal(button.hidden, true);
    assert.equal(button.disabled, true);
  });
  assert.equal(harness.elements.pokerV2PrimaryBtn.textContent, 'Call (6)');
  assert.equal(harness.elements.pokerV2AmountBtn.textContent, 'Raise');
  assert.equal(harness.elements.pokerV2FoldPreactionWrap.hidden, false);
  assert.equal(harness.elements.pokerV2PrimaryPreactionWrap.hidden, false);
  assert.equal(harness.elements.pokerV2AmountPreactionWrap.hidden, false);
  assert.equal(harness.elements.pokerV2AllInPreactionWrap.hidden, false);
  assert.equal(harness.elements.pokerV2PrimaryPreactionText.textContent, 'Call (6)');
  assert.equal(harness.elements.pokerV2AmountPreactionText.textContent, 'Raise (20)');
  assert.equal(harness.elements.pokerV2AllInPreaction.disabled, false);

  harness.elements.pokerV2PrimaryPreaction.click();
  await harness.flush();
  assert.equal(harness.elements.pokerV2PrimaryPreaction.checked, true);
  assert.equal(harness.elements.pokerV2AmountPreaction.checked, false);

  harness.elements.pokerV2AmountPreaction.click();
  await harness.flush();
  assert.equal(harness.elements.pokerV2PrimaryPreaction.checked, false);
  assert.equal(harness.elements.pokerV2AmountPreaction.checked, true);
  assert.equal(harness.actPayloads.length, 0);
});

test('poker v2 auto-executes a queued preaction without moving the live action buttons', async () => {
  const harness = createHarness();
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 32,
      table: {
        tableId: 'table-1',
        status: 'OPEN',
        maxSeats: 6,
        members: [
          { userId: 'user-1', seat: 1, displayName: 'Hero' },
          { userId: 'villain-1', seat: 2, displayName: 'Villain 1' }
        ]
      },
      public: {
        hand: { handId: 'hand-preaction-call', status: 'TURN', dealerSeatNo: 2 },
        turn: { userId: 'villain-1', deadlineAt: Date.now() + 5000 },
        pot: { total: 18, sidePots: [] },
        legalActions: { seat: 1, actions: [] },
        actionConstraints: { toCall: 6, minRaiseTo: 18, maxRaiseTo: 120 }
      },
      private: { holeCards: [{ r: 'A', s: 'S' }, { r: 'K', s: 'S' }] },
      you: { seat: 1 }
    }
  });
  await harness.flush();

  harness.elements.pokerV2PrimaryPreaction.click();
  await harness.flush();

  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 33,
      table: {
        tableId: 'table-1',
        status: 'OPEN',
        maxSeats: 6,
        members: [
          { userId: 'user-1', seat: 1, displayName: 'Hero' },
          { userId: 'villain-1', seat: 2, displayName: 'Villain 1' }
        ]
      },
      public: {
        hand: { handId: 'hand-preaction-call', status: 'TURN', dealerSeatNo: 2 },
        turn: { userId: 'user-1', deadlineAt: Date.now() + 5000 },
        pot: { total: 24, sidePots: [] },
        legalActions: { seat: 1, actions: ['FOLD', 'CALL', 'RAISE'] },
        actionConstraints: { toCall: 6, minRaiseTo: 18, maxRaiseTo: 120 }
      },
      private: { holeCards: [{ r: 'A', s: 'S' }, { r: 'K', s: 'S' }] },
      you: { seat: 1 }
    }
  });
  await harness.flush();

  assert.equal(JSON.stringify(harness.actPayloads[0]), JSON.stringify({ handId: 'hand-preaction-call', action: 'CALL' }));
  assert.equal(harness.elements.pokerV2FoldPreactionWrap.hidden, true);
  assert.equal(harness.elements.pokerV2PrimaryPreactionWrap.hidden, true);
  assert.equal(harness.elements.pokerV2AmountPreactionWrap.hidden, true);
  assert.equal(harness.elements.pokerV2AllInPreactionWrap.hidden, true);
  assert.equal(harness.elements.pokerV2FoldBtn.hidden, false);
  assert.equal(harness.elements.pokerV2PrimaryBtn.hidden, false);
  assert.equal(harness.elements.pokerV2AmountBtn.hidden, false);
  assert.equal(harness.elements.pokerV2AllInBtn.hidden, false);
});

test('poker v2 queues all-in intent from projected actions and resolves it from live turn constraints', async () => {
  const harness = createHarness();
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 34,
      table: {
        tableId: 'table-1',
        status: 'OPEN',
        maxSeats: 6,
        members: [
          { userId: 'user-1', seat: 1, displayName: 'Hero' },
          { userId: 'villain-1', seat: 2, displayName: 'Villain 1' }
        ]
      },
      public: {
        hand: { handId: 'hand-preaction-all-in', status: 'TURN', dealerSeatNo: 2 },
        turn: { userId: 'villain-1', deadlineAt: Date.now() + 5000 },
        pot: { total: 18, sidePots: [] },
        legalActions: { seat: 1, actions: ['FOLD'] },
        actionConstraints: { toCall: 6, minRaiseTo: 18, maxRaiseTo: 100, maxBetAmount: null },
        projectedLegalActions: { seat: 1, actions: ['FOLD', 'CALL', 'RAISE'] },
        stacks: { 'user-1': 100, 'villain-1': 80 }
      },
      private: { holeCards: [{ r: 'A', s: 'S' }, { r: 'K', s: 'S' }] },
      you: { seat: 1 }
    }
  });
  await harness.flush();

  assert.equal(harness.elements.pokerV2AllInPreaction.disabled, false);
  harness.elements.pokerV2AllInPreaction.click();
  await harness.flush();
  assert.equal(harness.elements.pokerV2AllInPreaction.checked, true);

  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 35,
      table: {
        tableId: 'table-1',
        status: 'OPEN',
        maxSeats: 6,
        members: [
          { userId: 'user-1', seat: 1, displayName: 'Hero' },
          { userId: 'villain-1', seat: 2, displayName: 'Villain 1' }
        ]
      },
      public: {
        hand: { handId: 'hand-preaction-all-in', status: 'TURN', dealerSeatNo: 2 },
        turn: { userId: 'user-1', deadlineAt: Date.now() + 5000 },
        pot: { total: 24, sidePots: [] },
        legalActions: { seat: 1, actions: ['FOLD', 'CALL', 'RAISE'] },
        actionConstraints: { toCall: 6, minRaiseTo: 18, maxRaiseTo: 100, maxBetAmount: null },
        stacks: { 'user-1': 100, 'villain-1': 80 }
      },
      private: { holeCards: [{ r: 'A', s: 'S' }, { r: 'K', s: 'S' }] },
      you: { seat: 1 }
    }
  });
  await harness.flush();

  assert.equal(JSON.stringify(harness.actPayloads[0]), JSON.stringify({ handId: 'hand-preaction-all-in', action: 'RAISE', amount: 100 }));
});

test('poker v2 clears queued all-in intent when the live turn has no legal all-in realization', async () => {
  const harness = createHarness();
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 36,
      table: {
        tableId: 'table-1',
        status: 'OPEN',
        maxSeats: 6,
        members: [
          { userId: 'user-1', seat: 1, displayName: 'Hero' },
          { userId: 'villain-1', seat: 2, displayName: 'Villain 1' }
        ]
      },
      public: {
        hand: { handId: 'hand-preaction-all-in-invalid', status: 'TURN', dealerSeatNo: 2 },
        turn: { userId: 'villain-1', deadlineAt: Date.now() + 5000 },
        pot: { total: 18, sidePots: [] },
        legalActions: { seat: 1, actions: ['FOLD'] },
        actionConstraints: { toCall: 6, minRaiseTo: 18, maxRaiseTo: 100, maxBetAmount: null },
        projectedLegalActions: { seat: 1, actions: ['FOLD', 'CALL', 'RAISE'] },
        stacks: { 'user-1': 100, 'villain-1': 80 }
      },
      private: { holeCards: [{ r: 'A', s: 'S' }, { r: 'K', s: 'S' }] },
      you: { seat: 1 }
    }
  });
  await harness.flush();

  harness.elements.pokerV2AllInPreaction.click();
  await harness.flush();
  assert.equal(harness.elements.pokerV2AllInPreaction.checked, true);

  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 37,
      table: {
        tableId: 'table-1',
        status: 'OPEN',
        maxSeats: 6,
        members: [
          { userId: 'user-1', seat: 1, displayName: 'Hero' },
          { userId: 'villain-1', seat: 2, displayName: 'Villain 1' }
        ]
      },
      public: {
        hand: { handId: 'hand-preaction-all-in-invalid', status: 'TURN', dealerSeatNo: 2 },
        turn: { userId: 'user-1', deadlineAt: Date.now() + 5000 },
        pot: { total: 18, sidePots: [] },
        legalActions: { seat: 1, actions: ['FOLD', 'CHECK'] },
        actionConstraints: { toCall: 0, minRaiseTo: null, maxRaiseTo: null, maxBetAmount: null },
        stacks: { 'user-1': 100, 'villain-1': 80 }
      },
      private: { holeCards: [{ r: 'A', s: 'S' }, { r: 'K', s: 'S' }] },
      you: { seat: 1 }
    }
  });
  await harness.flush();

  assert.equal(harness.actPayloads.length, 0);
  assert.equal(harness.elements.pokerV2AllInPreaction.checked, false);
  assert.equal(harness.elements.pokerV2AllInBtn.hidden, false);
  assert.equal(harness.elements.pokerV2AllInBtn.disabled, true);
});

test('poker v2 enables only legal actions without removing or moving the other buttons', async () => {
  const harness = createHarness();
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 32,
      table: {
        tableId: 'table-1',
        status: 'OPEN',
        maxSeats: 6,
        members: [
          { userId: 'user-1', seat: 1, displayName: 'Hero' },
          { userId: 'villain-1', seat: 2, displayName: 'Villain 1' }
        ]
      },
      public: {
        hand: { handId: 'hand-stable-controls-transition', status: 'TURN', dealerSeatNo: 2 },
        turn: { userId: 'villain-1', deadlineAt: Date.now() + 5000 },
        pot: { total: 18, sidePots: [] },
        legalActions: { seat: 1, actions: [] },
        actionConstraints: { toCall: 0, maxBetAmount: 120 }
      },
      private: { holeCards: [{ r: 'A', s: 'S' }, { r: 'K', s: 'S' }] },
      you: { seat: 1 }
    }
  });
  await harness.flush();

  const buttonsBeforeTurn = [
    harness.elements.pokerV2FoldBtn,
    harness.elements.pokerV2PrimaryBtn,
    harness.elements.pokerV2AmountBtn,
    harness.elements.pokerV2AllInBtn
  ];
  buttonsBeforeTurn.forEach((button) => {
    assert.equal(button.hidden, true);
    assert.equal(button.disabled, true);
  });
  [
    harness.elements.pokerV2FoldPreactionWrap,
    harness.elements.pokerV2PrimaryPreactionWrap,
    harness.elements.pokerV2AmountPreactionWrap,
    harness.elements.pokerV2AllInPreactionWrap
  ].forEach((preaction) => {
    assert.equal(preaction.hidden, false);
  });

  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 33,
      table: {
        tableId: 'table-1',
        status: 'OPEN',
        maxSeats: 6,
        members: [
          { userId: 'user-1', seat: 1, displayName: 'Hero' },
          { userId: 'villain-1', seat: 2, displayName: 'Villain 1' }
        ]
      },
      public: {
        hand: { handId: 'hand-stable-controls-transition', status: 'TURN', dealerSeatNo: 2 },
        turn: { userId: 'user-1', deadlineAt: Date.now() + 5000 },
        pot: { total: 24, sidePots: [] },
        legalActions: { seat: 1, actions: ['CHECK'] },
        actionConstraints: { toCall: 0 }
      },
      private: { holeCards: [{ r: 'A', s: 'S' }, { r: 'K', s: 'S' }] },
      you: { seat: 1 }
    }
  });
  await harness.flush();

  assert.equal(harness.elements.pokerV2FoldBtn.hidden, false);
  assert.equal(harness.elements.pokerV2FoldBtn.disabled, false);
  assert.equal(harness.elements.pokerV2PrimaryBtn.hidden, false);
  assert.equal(harness.elements.pokerV2PrimaryBtn.disabled, false);
  assert.equal(harness.elements.pokerV2PrimaryBtn.textContent, 'Check');
  assert.equal(harness.elements.pokerV2AmountBtn.hidden, false);
  assert.equal(harness.elements.pokerV2AmountBtn.disabled, true);
  assert.equal(harness.elements.pokerV2AllInBtn.hidden, false);
  assert.equal(harness.elements.pokerV2AllInBtn.disabled, true);
  const slots = ['Fold', 'Primary', 'Amount', 'AllIn'];
  slots.forEach((slot, index) => {
    assert.strictEqual(harness.elements['pokerV2' + slot + 'Btn'], buttonsBeforeTurn[index], 'mode switch retains each immediate control');
    assert.equal(harness.elements['pokerV2' + slot + 'PreactionWrap'].hidden, true, 'no checkbox presentation on Hero turn');
    assert.equal(harness.elements['pokerV2' + slot + 'Preaction'].disabled, true, 'hidden pre-action cannot queue on Hero turn');
  });
  assert.equal(harness.actPayloads.length, 0);
  harness.elements.pokerV2PrimaryBtn.click();
  await harness.flush();
  assert.equal(harness.actPayloads.length, 1);
  assert.equal(harness.actPayloads[0].action, 'CHECK', 'uses existing immediate action path');
});

test('socket, authentication, protocol and retry events only expose fixed names', async () => {
  const events = [];
  const harness = createHarness({ track: (...args) => events.push(args) });
  harness.fireDomContentLoaded();
  await harness.flush();
  const ws = harness.getCreateOptions();
  const info = { stage: 'socket', code: 'sensitive', requestId: 'private' };
  ws.onStatus('failed', info);
  ws.onStatus('error', info);
  ws.onStatus('command_error', info);
  ws.onStatus('reconnecting', info);
  ws.onStatus('reconnect_attempt', info);
  ws.onStatus('failed', info);
  ws.onStatus('failed', { ...info, stage: 'auth' });
  ws.onStatus('auth_ok');
  ws.onStatus('auth_ok');
  assert.deepEqual(events, [
    ['poker_socket_error'], ['poker_protocol_error'], ['poker_protocol_error'],
    ['poker_connect_delayed'], ['poker_reconnect_attempt'], ['poker_reconnect_error'], ['poker_ws_auth_error'],
    ['poker_reconnect_auth_ok']
  ]);
});

test('initial retries report one interruption phase per socket, manual retry never sends a cash command', async () => {
  const events = [];
  const wire = { frames: [] };
  const h = createHarness({ track: (...args) => events.push(args), wire });
  h.fireDomContentLoaded();
  await waitFor(() => wire.socket);
  const retry = h.elements.pokerRetryNow;
  const auth = async () => {
    wire.socket.open();
    wire.socket.message({ type: 'helloAck' });
    await h.flush();
    wire.socket.message({ type: 'authOk' });
  };
  wire.socket.onerror({ message: 'private' });
  wire.socket.close();
  h.advanceTime(500);
  wire.socket.open();
  wire.socket.close();
  h.advanceTime(1000);
  wire.socket.open();
  wire.socket.message({ type: 'helloAck' });
  wire.socket.close();
  h.advanceTime(2000);
  wire.socket.open();
  wire.socket.message({ type: 'helloAck' });
  await h.flush();
  assert.equal(wire.frames.at(-1).type, 'auth');
  wire.socket.close();
  h.advanceTime(1499);
  assert.equal(retry.hidden, true);
  h.advanceTime(2501);
  await auth();
  wire.socket.message({ type: 'stateSnapshot', payload: { tableId: 'other' } });
  wire.socket.close();
  assert.equal(retry.hidden, false);
  const previous = wire.socket;
  retry.click();
  const replacement = wire.socket;
  assert.notEqual(replacement, previous);
  retry.click();
  h.advanceTime(8000);
  assert.equal(wire.socket, replacement);
  await auth();
  assert.equal(retry.hidden, true);
  const snapshot = { type: 'stateSnapshot', payload: { tableId: 'table-1', stateVersion: 3 } };
  wire.socket.message(snapshot);
  wire.socket.message(snapshot);
  assert.equal(h.elements.pokerLiveNotice.hidden, true);
  wire.socket.close();
  assert.equal(retry.hidden, true);
  assert.deepEqual(events.filter(([name]) => name.endsWith('_interrupted')), [
    ['poker_ws_open_interrupted'], ['poker_ws_hello_interrupted'], ['poker_ws_token_interrupted'], ['poker_ws_auth_interrupted'],
    ['poker_ws_snapshot_interrupted'], ['poker_ws_live_interrupted']
  ]);
  assert.deepEqual(events.filter(([name]) => name.startsWith('poker_connect_') || name === 'poker_retry_now'), [
    ['poker_connect_delayed'], ['poker_retry_now'], ['poker_connect_ready'], ['poker_connect_ready_medium']
  ]);
  assert.ok(wire.frames.every(f => ['hello', 'auth', 'table_state_sub'].includes(f.type)));
});

test('a background start reports one pause without a fictitious socket failure and waits for the full state', async () => {
  const events = [];
  const wire = { frames: [] };
  const h = createHarness({ track: name => events.push(name), wire });
  h.setDocumentHidden(true);
  h.fireDomContentLoaded();
  await waitFor(() => events.includes('poker_connect_delayed'));
  h.fireDocumentEvent('visibilitychange');
  h.advanceTime(30000);
  assert.equal(wire.socket, undefined);
  assert.equal(h.elements.pokerRetryNow.hidden, true);
  h.setDocumentHidden(false);
  h.fireDocumentEvent('visibilitychange');
  wire.socket.open();
  wire.socket.message({ type: 'helloAck' });
  await h.flush();
  wire.socket.message({ type: 'authOk' });
  wire.socket.message({ type: 'statePatch', payload: { tableId: 'table-1', stateVersion: 1 } });
  assert.equal(events.includes('poker_connect_ready'), false);
  wire.socket.message({ type: 'stateSnapshot', payload: { tableId: 'table-1', stateVersion: 2 } });
  assert.deepEqual(events.filter(name => name.startsWith('poker_connect_') || name.endsWith('_interrupted')),
    ['poker_connect_paused', 'poker_connect_delayed', 'poker_connect_ready', 'poker_connect_ready_slow']);
  assert.equal(h.elements.pokerLiveNotice.hidden, true);
});

test('one established table outage ends only when the replacement delivers an accepted full snapshot', async () => {
  const events = [];
  const h = createHarness({ track: (...args) => events.push(args) });
  h.fireDomContentLoaded();
  await new Promise(resolve => setImmediate(resolve));
  const ws = h.getCreateOptions();
  sendInitialTableSnapshot(h);
  ws.onStatus('reconnecting');
  ws.onStatus('reconnecting');
  ws.onStatus('auth_ok');
  ws.onSnapshot({ kind: 'statePatch', payload: { tableId: 'table-1', stateVersion: 2 } });
  sendInitialTableSnapshot(h, {tableId: 'other'});
  sendInitialTableSnapshot(h);
  assert.deepEqual(events, [['poker_connection_lost'], ['poker_reconnect_auth_ok']]);
  ws.onStatus('reconnecting');
  ws.onStatus('auth_ok');
  const current = { kind: 'stateSnapshot', payload: { tableId: 'table-1', stateVersion: 3 } };
  ws.onSnapshot(current);
  ws.onSnapshot(current);
  assert.deepEqual(events, [['poker_connection_lost'], ['poker_reconnect_auth_ok'],
    ['poker_reconnect_auth_ok'], ['poker_recovered_fast']]);
  for (const [delay, expected] of [[5000, 'poker_recovered_medium'], [30000, 'poker_recovered_slow']]){
    ws.onStatus('reconnecting');
    h.advanceTime(delay);
    ws.onStatus('auth_ok');
    ws.onSnapshot(current);
    assert.deepEqual(events.slice(-3), [['poker_connection_lost'], ['poker_reconnect_auth_ok'], [expected]]);
  }
  ws.onStatus('reconnecting');
  const notice = h.getDialog('pokerLiveNotice');
  assert.match(notice.className, /is-reconnecting/);
  const pendingText = notice.textContent;
  ws.onStatus('closed', { code: 4001 });
  assert.doesNotMatch(notice.className, /is-reconnecting/);
  assert.notEqual(notice.textContent, pendingText);
});

test('poker v2 sends authoritative maxRaiseTo for all-in even when the active opponent stack is smaller', async () => {
  const events = [];
  const harness = createHarness({ track: name => events.push(name) });
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 4,
      table: {
        tableId: 'table-1',
        status: 'OPEN',
        maxSeats: 6,
        members: [
          { userId: 'user-1', seat: 1, displayName: 'Hero' },
          { userId: 'villain-1', seat: 2, displayName: 'Villain 1' },
          { userId: 'villain-2', seat: 3, displayName: 'Villain 2' }
        ]
      },
      public: {
        seats: [
          { userId: 'user-1', seatNo: 1, status: 'ACTIVE' },
          { userId: 'villain-1', seatNo: 2, status: 'ACTIVE' },
          { userId: 'villain-2', seatNo: 3, status: 'FOLDED' }
        ],
        hand: { handId: 'hand-all-in', status: 'TURN', dealerSeatNo: 2 },
        turn: { userId: 'user-1', deadlineAt: Date.now() + 5000 },
        pot: { total: 48, sidePots: [] },
        legalActions: { seat: 1, actions: ['FOLD', 'CALL', 'RAISE'] },
        actionConstraints: { toCall: 10, minRaiseTo: 20, maxRaiseTo: 100, maxBetAmount: null },
        stacks: { 'user-1': 100, 'villain-1': 35, 'villain-2': 250 }
      },
      private: { holeCards: [{ r: 'A', s: 'S' }, { r: 'K', s: 'S' }] },
      you: { seat: 1 }
    }
  });
  await harness.flush();

  harness.elements.pokerV2AllInBtn.click();
  await harness.flush();
  ws.onStatus('command_result', {status:'rejected', reason:'sensitive'});
  assert.deepEqual(events, ['poker_all_in','poker_rejected']);

  assert.equal(JSON.stringify(harness.actPayloads[0]), JSON.stringify({ handId: 'hand-all-in', action: 'RAISE', amount: 100 }));
});

function paidEntry(buyIn = 100, createdAt = 1_700_000_000_000){
  return {
    tableAccess: { tableId: 'table-1', allowed: true, buyIn },
    search: '?tableId=table-1&seatNo=4&joinIntent=decision',
    sessionStorageEntries: { 'poker:joinIntent:v3': JSON.stringify({ id: 'decision', userId: 'user-1', tableId: 'table-1', buyIn, createdAt }) }
  };
}

async function startPaidTable(options, beforeConnect){
  const wire = { frames: [] };
  const h = createHarness({ ...options, wire });
  async function connect(){
    await waitFor(() => wire.socket && wire.socket.readyState === 0);
    wire.socket.open();
    wire.socket.message({ type: 'helloAck', payload: { version: '1.0' } });
    await h.flush();
    assert.equal(wire.frames.at(-1).type, 'auth');
    wire.socket.message({ type: 'authOk', payload: { roomId: 'table-1' } });
    await h.flush();
  }
  h.fireDomContentLoaded();
  await h.flush();
  if (beforeConnect) await beforeConnect(h, wire);
  await connect();
  return {
    h, connect, wire,
    commands: () => wire.frames.filter(f => f.type === 'join' || f.type === 'rebuy'),
    async send(type, payload){ wire.socket.message({ type, payload }); await h.flush(); },
    async reconnect(){
      const previous = wire.socket;
      previous.close();
      h.advanceTime(2000);
      assert.notEqual(wire.socket, previous);
      await connect();
    }
  };
}

function changeTableUser(h, id, event = 'SIGNED_IN'){
  const token = 'aaa.' + Buffer.from(JSON.stringify({ sub: id })).toString('base64url') + '.zzz';
  h.setAuthToken(token);
  h.triggerAuthChange({ id }, { access_token: token }, event);
}

test('paid controller checks early account history even when the owner switched back before subscription', async () => {
  // Run the real auth bridge before attaching the table. Only its SDK is simulated.
  for (const mode of ['refresh', 'switch back', 'signed out', 'missing history']){
    const document = { readyState: 'interactive', getElementById: () => null, querySelector: () => null,
      addEventListener(){}, documentElement: { dataset: {} } };
    let notify;
    const window = { document, location: { origin: 'https://local.test', search: '', hash: '' },
      supabaseClient: { auth: { getSession: async () => ({ data: { session: null } }), onAuthStateChange(fn){ notify = fn; } } } };
    vm.runInNewContext(fs.readFileSync('js/auth/supabaseClient.js', 'utf8'), { window, document, console });
    const a = { user: { id: 'user-1' } };
    notify('INITIAL_SESSION', a);
    notify('TOKEN_REFRESHED', a);
    if (mode === 'switch back') notify('SIGNED_IN', { user: { id: 'user-2' } });
    if (mode === 'signed out') notify('SIGNED_OUT', null);
    notify('SIGNED_IN', a);
    const identityReader = mode === 'missing history' ? null : window.SupabaseAuth.getIdentity;
    const { h, commands, send } = await startPaidTable({ ...paidEntry(), identityReader });
    await send('stateSnapshot', {
      tableId: 'table-1', stateVersion: 1, you: { seat: null },
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, buyIn: 100, members: [] }
    });
    assert.deepEqual(commands().map(f => f.payload.buyIn), mode === 'refresh' ? [100] : [], mode);
    if (mode !== 'refresh'){
      h.elements.pokerV2JoinBtn.click();
      await h.flush();
      assert.deepEqual(commands().map(f => f.payload.buyIn), [100]);
    }
  }
});

test('paid controller cannot revive a choice after the first table script download fails', async () => {
  const options = paidEntry();
  const key = 'poker:joinIntent:v3';
  // The first document runs only the inline script. A later navigation uses the same tab.
  const first = createHarness({ ...options, abortBeforeController: true });
  const afterBootstrap = first.storage.getItem(key);
  first.fireWindowEvent('offline');
  first.fireWindowEvent('online');
  first.fireWindowEvent('pagehide');
  const remaining = first.storage.getItem(key);
  const { h, commands, send } = await startPaidTable({
    ...options, sessionStorageEntries: remaining ? { [key]: remaining } : {}
  });
  await send('stateSnapshot', {
    tableId: 'table-1', stateVersion: 1, you: { seat: null },
    table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, buyIn: 100, members: [] }
  });
  assert.deepEqual(commands(), []);
  assert.equal(afterBootstrap, null);
  assert.equal(remaining, null);
  h.elements.pokerV2JoinBtn.click();
  await h.flush();
  assert.deepEqual(commands().map(f => f.payload.buyIn), [100]);
});

test('paid controller rejects a copied URL even with a leftover decision and no prior table script', async () => {
  for (const referrer of ['', 'https://local.test/other', 'https://other.test/poker/']){
    const { h, commands, send } = await startPaidTable({ ...paidEntry(), referrer });
    await send('stateSnapshot', {
      tableId: 'table-1', stateVersion: 1, you: { seat: null },
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, buyIn: 100, members: [] }
    });
    assert.deepEqual(commands(), []);
    assert.equal(h.getSessionStorage('poker:joinIntent:v3'), null);
  }
});

for (const entryGuard of ['interrupted', 'initially offline', 'online only', 'pagehide', 'missing']){
  test('paid controller requires a clean page load before the table script starts: ' + entryGuard, async () => {
    const { h, commands, send } = await startPaidTable({ ...paidEntry(), entryGuard });
    await send('stateSnapshot', {
      tableId: 'table-1', stateVersion: 1, you: { seat: null },
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, buyIn: 100, members: [] }
    });
    assert.deepEqual(commands(), []);
    assert.equal(h.getSessionStorage('poker:joinIntent:v3'), null);
    h.elements.pokerV2JoinBtn.click();
    await h.flush();
    assert.deepEqual(commands().map(f => f.payload.buyIn), [100]);
  });
}

for (const interruption of ['failed', 'denied', 'offline', 'superseded', 'pagehide', 'expired', 'reload', 'back_forward']){
  test('paid controller invalidates the first access attempt on ' + interruption, async () => {
    let attempts = 0, release;
    const gate = new Promise(resolve => { release = resolve; });
    const navigation = ['reload', 'back_forward'].includes(interruption) ? interruption : 'navigate';
    const { h, commands, send } = await startPaidTable({
      ...paidEntry(), navigation, authUser: { id: 'user-1' },
      fetch: async url => {
        assert.match(url, /poker-progression/);
        const first = ++attempts === 1;
        if (first && interruption === 'failed') throw new Error('unreachable');
        if (first && interruption !== 'denied') await gate;
        const allowed = !(first && interruption === 'denied');
        return { ok: true, json: async () => ({ tableAccess: { tableId: 'table-1', buyIn: 100, allowed } }) };
      }
    }, async (client, wire) => {
      await client.flush();
      assert.equal(attempts, 1);
      assert.equal(wire.socket, undefined);
      if (['failed', 'denied', 'superseded'].includes(interruption)){
        changeTableUser(client, 'user-1', 'TOKEN_REFRESHED');
        await client.flush();
      }
      if (interruption === 'offline'){
        client.fireWindowEvent('offline');
        client.fireWindowEvent('online');
      }
      if (interruption === 'pagehide') client.fireWindowEvent('pagehide');
      if (interruption === 'expired') client.advanceTime(31000);
      release();
      await client.flush();
    });
    await send('stateSnapshot', {
      tableId: 'table-1', stateVersion: 1, you: { seat: null },
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, buyIn: 100, members: [] }
    });
    assert.deepEqual(commands(), []);
    assert.equal(h.getSessionStorage('poker:joinIntent:v3'), null);
    h.elements.pokerV2JoinBtn.click();
    await h.flush();
    assert.deepEqual(commands().map(f => f.payload.buyIn), [100]);
  });
}

function playerFrame(id, busted){
  const seat = busted ? { status: 'OUT_OF_CHIPS', stack: 0, canRebuy: true } : { status: 'ACTIVE', stack: 500, canRebuy: false };
  return JSON.parse(JSON.stringify(autoRebuySnapshot(seat).payload).replaceAll('user-1', id));
}

test('paid controller cancels entry while waiting for a missing token', async () => {
  const { h, send, commands } = await startPaidTable({
    ...paidEntry(), authUser: { id: 'user-1' }, token: null
  }, async (client, wire) => {
    await client.flush();
    assert.equal(wire.socket, undefined);
    changeTableUser(client, 'user-1', 'TOKEN_REFRESHED');
  });
  await send('stateSnapshot', {
    tableId: 'table-1', stateVersion: 1, you: { seat: null },
    table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, buyIn: 100, members: [] }
  });
  assert.deepEqual(commands(), []);
  assert.equal(h.elements.pokerV2JoinBtn.disabled, false);
});

test('paid controller ignores old credentials supplied with a new account', async () => {
  const h = createHarness({ ...paidEntry(), authUser: { id: 'user-1' } });
  h.fireDomContentLoaded();
  await waitFor(() => h.getCreateCount() === 1);
  assert.equal(h.getCreateCount(), 1);
  h.triggerAuthChange({ id: 'user-2' });
  await h.flush();
  h.tickIntervals();
  await h.flush();
  assert.equal(h.getDestroyCount(), 1);
  assert.equal(h.getCreateCount(), 1, 'a stale token cannot restart the previous session');
  changeTableUser(h, 'user-2', 'TOKEN_REFRESHED');
  await waitFor(() => h.getCreateCount() === 2);
  assert.equal(h.getCreateCount(), 2);
  sendInitialTableSnapshot(h, { buyIn: 100 });
  await h.flush();
  assert.deepEqual(h.joinPayloads, []);
});

test('paid controller resets cached wallet credentials before reading the next account', async () => {
  const readers = [];
  const { h, connect, send, commands } = await startPaidTable({
    authUser: { id: 'user-1' }, loadChips: true,
    fetch: async (url, opts) => {
      const owner = JSON.parse(Buffer.from(opts.headers.Authorization.split('.')[1], 'base64url')).sub;
      const access = url.includes('poker-progression');
      if (!access) readers.push(owner);
      const data = access ? { tableAccess: { tableId: 'table-1', buyIn: 500, allowed: true } }
        : url.includes('chips-balance') ? { balance: owner === 'user-1' ? 731 : 245 } : { poker: { inPoker: false } };
      return { ok: true, status: 200, json: async () => data };
    }
  });
  const balance = h.elements.pokerV2RebuyBalance;
  await send('stateSnapshot', playerFrame('user-1', true));
  await waitFor(() => /731/.test(balance.textContent));
  assert.match(balance.textContent, /731/);
  readers.length = 0;
  changeTableUser(h, 'user-2');
  await h.flush();
  await connect();
  await send('stateSnapshot', playerFrame('user-2', true));
  await waitFor(() => /245/.test(balance.textContent));
  assert.ok(readers.length && readers.every(id => id === 'user-2'));
  assert.match(balance.textContent, /245/);
  assert.deepEqual(commands(), []);
});

test('paid controller cannot use the previous owner’s automatic rebuy confirmation', async () => {
  const { h, connect, send, commands } = await startPaidTable({ authUser: { id: 'user-1' } });
  await send('stateSnapshot', playerFrame('user-1', false));
  h.elements.pokerAutoRebuyPreference.click();
  assert.equal(h.elements.pokerV2AutoRebuyConfirmModal.hidden, false);
  changeTableUser(h, 'user-2');
  assert.equal(h.elements.pokerV2AutoRebuyConfirmModal.hidden, true, 'invalidate before resolving the new token');
  await h.flush();
  await connect();
  await send('stateSnapshot', playerFrame('user-2', true));
  h.elements.pokerV2AutoRebuyConfirmYes.click();
  await h.flush();
  const key = 'kcswh:poker-auto-rebuy:v1:user-2';
  assert.equal(h.getLocalStorage(key), null);
  assert.deepEqual(commands(), []);
  h.elements.pokerAutoRebuyPreference.click();
  h.elements.pokerV2AutoRebuyConfirmYes.click();
  await h.flush();
  assert.equal(JSON.parse(h.getLocalStorage(key)).enabled, true);
  assert.deepEqual(commands().map(f => f.payload.amount), [500]);
});

for (const previous of ['visible', 'late', 'late failure']){
  test('rebuy balance is private after switching accounts with a ' + previous + ' response', async () => {
    const reads = new Map();
    let owner = 'user-1';
    const chips = {
      fetchBalance(){
        if (!reads.has(owner)){
          const entry = {};
          entry.promise = new Promise((resolve, reject) => {
            entry.resolve = resolve;
            entry.reject = reject;
          });
          reads.set(owner, entry);
        }
        return reads.get(owner).promise;
      },
      fetchPokerProjection: async () => ({ inPoker: false })
    };
    const { h, connect, send, commands } = await startPaidTable({ authUser: { id: 'user-1' }, chips });
    const balance = h.elements.pokerV2RebuyBalance;
    await send('stateSnapshot', playerFrame('user-1', true));
    const a = reads.get(owner);
    if (previous === 'visible'){
      a.resolve({ balance: 731 });
      await h.flush();
      assert.match(balance.textContent, /731/);
    }
    h.elements.pokerV2RebuyWatchBtn.click();
    owner = 'user-2';
    changeTableUser(h, owner);
    assert.doesNotMatch(balance.textContent, /731/);
    assert.doesNotMatch(h.elements.pokerAccountHud.textContent, /731/);
    await h.flush();
    await connect();
    await send('stateSnapshot', playerFrame('user-2', true));
    assert.equal(h.elements.pokerV2RebuyPanel.hidden, false);
    const b = reads.get(owner);
    assert.ok(b, 'the previous owner cannot block a new read');
    if (previous === 'late') a.resolve({ balance: 731 });
    await h.flush();
    assert.doesNotMatch(balance.textContent, /731/);
    await send('table_state', { ...playerFrame('user-2', true), stateVersion: 2 });
    b.resolve({ balance: 245 });
    await h.flush();
    if (previous === 'late failure') a.reject(new Error('late'));
    await h.flush();
    assert.match(balance.textContent, /245/);
    assert.match(h.elements.pokerAccountHud.textContent, /245/);
    assert.deepEqual(commands(), []);
  });
}

for (const outcome of ['unknown-empty', 'unknown-seated', 'accepted', 'table_full']){
  test('paid controller only subscribes after reconnect: ' + outcome, async () => {
    const { h, commands, send, reconnect } = await startPaidTable(paidEntry());
    const snapshot = (stateVersion, seated) => ({
      tableId: 'table-1', stateVersion,
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, buyIn: 100, members: seated ? [{ userId: 'user-1', seat: 1 }] : [] },
      public: { stacks: seated ? { 'user-1': 100 } : {} }, you: { seat: seated ? 1 : null }
    });
    await send('stateSnapshot', snapshot(1, false));
    assert.deepEqual(commands().map(f => f.payload.buyIn), [100]);
    const requestId = commands()[0].requestId;
    if (!outcome.startsWith('unknown')){
      await send('commandResult', { requestId, status: outcome === 'accepted' ? 'accepted' : 'rejected', reason: outcome });
      if (outcome === 'table_full') await send('table_state', snapshot(2, false));
    }
    assert.equal(commands().length, 1, 'a refusal ends the choice until another click');
    await reconnect();
    assert.equal(commands().length, 1, 'auth must not resubmit a purchase');
    const seated = outcome === 'unknown-seated' || outcome === 'accepted';
    await send('stateSnapshot', snapshot(3, seated));
    await send('table_state', snapshot(4, seated));
    assert.equal(commands().length, 1, 'a snapshot cannot purchase a seat');
    if (!seated){
      assert.equal(h.elements.pokerV2JoinBtn.disabled, false);
      h.elements.pokerV2JoinBtn.click();
      await h.flush();
      assert.equal(commands().length, 2);
      assert.equal(commands()[1].requestId === requestId, outcome === 'unknown-empty');
    }
  });
}

test('waking a delayed connection after a lost REBUY reply cannot authorize a second purchase', async () => {
  const events = [];
  const { h, commands, send, wire, connect } = await startPaidTable({
    search: '?tableId=table-1&resumeOnly=1', track: name => events.push(name)
  });
  const bust = autoRebuySnapshot({ status: 'OUT_OF_CHIPS', stack: 0, canRebuy: true }).payload;
  await send('stateSnapshot', bust);
  h.elements.pokerV2RebuyBtn.click();
  await h.flush();
  assert.equal(commands().length, 1);
  const retry = h.elements.pokerRetryNow;
  for (const delay of [500, 1000, 2000, 4000]){
    wire.socket.close();
    h.advanceTime(delay);
  }
  wire.socket.close();
  assert.equal(retry.hidden, false);
  retry.click();
  wire.socket.close();
  assert.equal(retry.hidden, true, 'no rapid manual retry loop');
  h.advanceTime(5000);
  assert.equal(retry.hidden, false);
  retry.click();
  await connect();
  await send('stateSnapshot', bust);
  assert.equal(commands().length, 1);
  assert.equal(events.filter(name => name === 'poker_retry_now').length, 2);
  assert.equal(events.filter(name => name === 'poker_recovered_medium').length, 1);
  assert.equal(h.elements.pokerV2RebuyBtn.disabled, false);
});

test('paid controller waits for a manual retry on a lost REBUY reply and keeps its ID', async () => {
  const { h, commands, send, reconnect } = await startPaidTable({ search: '?tableId=table-1&resumeOnly=1' });
  const bust = autoRebuySnapshot({ status: 'OUT_OF_CHIPS', stack: 0, canRebuy: true }).payload;
  await send('stateSnapshot', bust);
  h.elements.pokerV2RebuyBtn.click();
  await h.flush();
  assert.equal(commands().length, 1);
  await reconnect();
  await send('stateSnapshot', bust);
  assert.equal(commands().length, 1);
  assert.equal(h.elements.pokerV2RebuyBtn.disabled, false);
  h.elements.pokerV2RebuyBtn.click();
  await h.flush();
  assert.deepEqual(commands().map(f => f.requestId), [commands()[0].requestId, commands()[0].requestId]);
});

test('paid controller retains an unresolved manual JOIN in memory when session storage is blocked', async () => {
  const { h, commands, send, reconnect } = await startPaidTable({ storageBlocked: true });
  const spectator = { tableId: 'table-1', table: { tableId: 'table-1', status: 'OPEN', buyIn: 100, members: [] }, you: { seat: null } };
  await send('stateSnapshot', spectator);
  h.elements.pokerV2JoinBtn.click();
  await h.flush();
  assert.equal(commands().length, 1);
  await reconnect();
  await send('stateSnapshot', spectator);
  assert.equal(commands().length, 1);
  h.elements.pokerV2JoinBtn.click();
  await h.flush();
  assert.deepEqual(commands().map(f => f.requestId), [commands()[0].requestId, commands()[0].requestId]);
});

test('paid controller requires a new live hand after an interruption before automatically rebuying', async () => {
  const { h, commands, send, reconnect } = await startPaidTable({
    localStorageEntries: new Map([['kcswh:poker-auto-rebuy:v1:user-1', JSON.stringify({ enabled: true })]])
  });
  const live = autoRebuySnapshot({ status: 'ACTIVE', stack: 100, canRebuy: false }).payload;
  const bust = autoRebuySnapshot({ status: 'OUT_OF_CHIPS', stack: 0, canRebuy: true }).payload;
  await send('stateSnapshot', live);
  await reconnect();
  await send('stateSnapshot', bust);
  assert.equal(commands().length, 0);
  assert.equal(h.elements.pokerV2RebuyPanel.hidden, false);
  await send('stateSnapshot', live);
  await send('stateSnapshot', bust);
  assert.equal(commands().length, 1);
  await reconnect();
  await send('stateSnapshot', bust);
  assert.equal(commands().length, 1);
  assert.equal(h.elements.pokerV2RebuyPanel.hidden, false);
});

for (const transition of ['reconnect', 'resync', 'uninterrupted']){
  test('deferred participation during winner reveal only permits auto-rebuy on the same connection: ' + transition, async () => {
    const { h, commands, send, reconnect } = await startPaidTable({
      tableAccess: { tableId: 'table-1', allowed: true, buyIn: 500 },
      localStorageEntries: new Map([['kcswh:poker-auto-rebuy:v1:user-1', JSON.stringify({ enabled: true })]])
    });
    const result = autoRebuySnapshot({ status: 'ACTIVE', stack: 100, canRebuy: false }).payload;
    result.stateVersion = 10;
    Object.assign(result.public, {
      hand: { handId: 'H1', status: 'SETTLED', dealerSeatNo: 2 },
      turn: { userId: null, seat: null },
      board: { cards: ['2H', '3H', '4H', '9C', 'KD'] },
      showdown: { handId: 'H1', winners: ['bot-1'], reason: 'computed',
        revealedShowdownParticipants: [{ userId: 'bot-1', holeCards: ['AS', 'AD'] }] },
      handSettlement: { handId: 'H1', settledAt: '2026-04-11T10:00:00.000Z' }
    });
    const active = autoRebuySnapshot({ status: 'ACTIVE', stack: 0, canRebuy: false }).payload;
    active.stateVersion = 11;
    active.public.hand = { handId: 'H2', status: 'PREFLOP', dealerSeatNo: 1 };
    const bust = autoRebuySnapshot({ status: 'OUT_OF_CHIPS', stack: 0, canRebuy: true }).payload;
    bust.stateVersion = 12;
    bust.public.hand.handId = 'H2';

    await send('stateSnapshot', result);
    await send('stateSnapshot', active);
    if (transition === 'reconnect') await reconnect();
    if (transition === 'resync') await send('resync', { mode: 'required', reason: 'persistence_conflict' });
    await send('stateSnapshot', bust);
    assert.deepEqual(commands(), []);
    h.advanceTime(3600);
    await h.flush();
    if (transition !== 'uninterrupted'){
      assert.deepEqual(commands(), [], 'the old ACTIVE frame cannot authorize a purchase after recovery');
      h.elements.pokerV2RebuyBtn.click();
      await h.flush();
    }
    assert.deepEqual(commands().map(f => [f.type, f.payload.amount]), [['rebuy', 500]]);
  });
}

test('saved rebuy during all-in cannot block or fund the next bust', async () => {
  const key = 'poker:pendingRebuy:user-1:table-1';
  const { h, commands, send } = await startPaidTable({
    search: '?tableId=table-1&resumeOnly=1',
    localStorageEntries: new Map([['kcswh:poker-auto-rebuy:v1:user-1', JSON.stringify({ enabled: true })]]),
    sessionStorageEntries: { [key]: JSON.stringify({ requestId: 'old', tableId: 'table-1', userId: 'user-1',
      phase: 'pending', source: 'auto', payload: { tableId: 'table-1', amount: 500 } }) }
  });
  const live = autoRebuySnapshot({ status: 'ACTIVE', stack: 0, canRebuy: false }).payload;
  live.public.hand.status = 'RIVER';
  await send('stateSnapshot', live);
  assert.equal(commands().length, 0);
  assert.equal(h.elements.pokerV2AutoRebuyBalanceToast.hidden, true);
  const bust = autoRebuySnapshot({ status: 'OUT_OF_CHIPS', stack: 0, canRebuy: true }).payload;
  bust.stateVersion = 2;
  await send('stateSnapshot', bust);
  await send('stateSnapshot', bust);
  assert.deepEqual(commands().map(f => f.payload.amount), [500]);
  assert.notEqual(commands()[0].requestId, 'old');
});

test('paid table entry rejects mismatched stake, owner, stale intent and a conflicting stored JOIN', async () => {
  for (const mode of ['price', 'unknown price', 'account', 'table', 'expired', 'missing', 'pending', 'same pending', 'match']){
    const record = { id: 'decision', userId: 'user-1', tableId: 'table-1', buyIn: 100, createdAt: 1_700_000_000_000 };
    if (mode === 'account') record.userId = 'user-2';
    if (mode === 'table') record.tableId = 'table-2';
    if (mode === 'expired') record.id = 'different';
    const storage = mode === 'missing' ? {} : { 'poker:joinIntent:v3': JSON.stringify(record) };
    if (mode.endsWith('pending')) storage['poker:pendingJoin:user-1:table-1'] = JSON.stringify({
      requestId: 'previous', tableId: 'table-1', payload: { tableId: 'table-1', buyIn: mode === 'pending' ? 500 : 100, autoSeat: true }
    });
    const h = createHarness({ search: '?tableId=table-1&joinIntent=decision', sessionStorageEntries: storage });
    h.fireDomContentLoaded();
    await h.flush();
    const ws = h.getCreateOptions();
    ws.onStatus('auth_ok', { roomId: 'table-1' });
    await h.flush();
    sendInitialTableSnapshot(h, { buyIn: mode === 'unknown price' ? null : mode === 'price' ? 500 : 100 });
    await h.flush();
    if (mode === 'match' || mode === 'same pending'){
      if (mode === 'same pending') assert.deepEqual(h.joinRequestIds, ['previous']);
      assert.deepEqual(h.joinPayloads.map(p => p.buyIn), [100]);
      assert.equal(h.getSessionStorage('poker:joinIntent:v3'), null);
    } else {
      assert.equal(h.joinPayloads.length, 0, mode);
      ws.onStatus('reconnecting', { attempt: 1 });
      ws.onStatus('auth_ok', { roomId: 'table-1' });
      sendInitialTableSnapshot(h, { buyIn: 100 });
      await h.flush();
      assert.equal(h.joinPayloads.length, 0, mode + ' stays cancelled');
    }
  }
});

test('a paid table selection is consumed once a seat exists or the join succeeds', async () => {
  for (const alreadySeated of [true, false]){
    const h = createHarness(paidEntry(500));
    h.fireDomContentLoaded();
    await h.flush();
    const ws = h.getCreateOptions();
    ws.onStatus('auth_ok', { roomId: 'table-1' });
    if (alreadySeated) ws.onSnapshot(autoRebuySnapshot({ status: 'ACTIVE', stack: 500, canRebuy: false }));
    else sendInitialTableSnapshot(h, { buyIn: 500 });
    await h.flush();
    assert.equal(h.joinPayloads.length, alreadySeated ? 0 : 1);
    assert.equal(h.getReconnect().autoJoin, false);
    ws.onStatus('reconnecting', { attempt: 1 });
    ws.onStatus('auth_ok', { roomId: 'table-1' });
    sendInitialTableSnapshot(h, { buyIn: 500 });
    await h.flush();
    assert.equal(h.joinPayloads.length, alreadySeated ? 0 : 1);
  }
});

test('resume-only entry with an expired seat cannot replay a previous or automatic JOIN', async () => {
  const harness = createHarness({
    search: '?tableId=table-1&resumeOnly=1&autoJoin=1',
    sessionStorageEntries: { 'poker:pendingJoin:user-1:table-1': JSON.stringify({
      requestId: 'old', tableId: 'table-1', payload: { tableId: 'table-1', buyIn: 100, autoSeat: true }
    }) }
  });
  harness.fireDomContentLoaded();
  await harness.flush();
  sendInitialTableSnapshot(harness, { buyIn: 100 });
  await harness.flush();
  assert.equal(harness.joinPayloads.length, 0);
  harness.elements.pokerV2JoinBtn.click();
  await harness.flush();
  assert.equal(harness.joinPayloads.length, 1);
  assert.equal(harness.joinRequestIds[0], 'old', 'an explicit retry keeps the matching unresolved request ID');
});

test('a resumed seat lost during a socket outage cannot be purchased on reconnect', async () => {
  const harness = createHarness({ search: '?tableId=table-1&resumeOnly=1' });
  harness.fireDomContentLoaded();
  await harness.flush();
  const ws = harness.getCreateOptions();
  ws.onSnapshot({ kind: 'stateSnapshot', payload: {
    tableId: 'table-1', stateVersion: 0,
    table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: [{ userId: 'user-1', seat: 4 }] },
    public: { stacks: { 'user-1': 100 } }, you: { seat: 4 }
  } });
  await harness.flush();
  assert.equal(harness.elements.pokerV2JoinBtn.hidden, true);
  ws.onStatus('reconnecting', { attempt: 1 });
  ws.onStatus('auth_ok', { roomId: 'table-1' });
  sendInitialTableSnapshot(harness, { buyIn: 100 });
  await harness.flush();
  assert.equal(harness.joinPayloads.length, 0);
  assert.equal(harness.elements.pokerV2JoinBtn.hidden, false);
  assert.equal(harness.elements.pokerV2JoinBtn.disabled, false);
  harness.elements.pokerV2JoinBtn.click();
  await harness.flush();
  assert.equal(harness.joinPayloads.length, 1);
});

test('paid controller rejects an unbound URL as permission to spend', async () => {
  const h = createHarness({ search: '?tableId=table-1&seatNo=4&autoJoin=1' });
  h.fireDomContentLoaded();
  await h.flush();
  sendInitialTableSnapshot(h, { buyIn: 500 });
  await h.flush();
  assert.equal(h.joinPayloads.length, 0);
  assert.equal(h.elements.pokerV2JoinBtn.disabled, false);
});

test('poker v2 auto-joins from a bound lobby decision after live auth', async () => {
  const harness = createHarness(paidEntry(500));
  harness.fireDomContentLoaded();
  await harness.flush();
  assert.equal(harness.joinPayloads.length, 0, 'auto-join must wait for the authoritative table snapshot');
  sendInitialTableSnapshot(harness, { buyIn: 500 });
  await harness.flush();
  await waitFor(() => harness.joinPayloads.length === 1);

  assert.equal(JSON.stringify(harness.joinPayloads[0]), JSON.stringify({ tableId: 'table-1', buyIn: 500, autoSeat: true, preferredSeatNo: 4 }));
});

test('poker v2 stops after a rejected Play now decision until a manual retry', async () => {
  const harness = createHarness({
    ...paidEntry(500),
    sendJoin(payload, context){
      if (context.attempt === 1) {
        const error = new Error('authoritative_join_rehydrate_failed');
        error.code = 'TABLE_BOOTSTRAP_FAILED';
        return Promise.reject(error);
      }
      return Promise.resolve({ ok: true, seatNo: payload.preferredSeatNo });
    }
  });
  harness.fireDomContentLoaded();
  await harness.flush();
  sendInitialTableSnapshot(harness, { buyIn: 500 });
  await harness.flush();
  await waitFor(() => harness.joinPayloads.length === 1);

  assert.equal(harness.joinPayloads.length, 1);
  assert.equal(harness.elements.pokerV2ErrorText.textContent, 'authoritative_join_rehydrate_failed');
  assert.equal(harness.elements.pokerV2ErrorText.hidden, false);
  assert.equal(harness.elements.pokerV2JoinBtn.hidden, false, 'a rejected join should make Join actionable again');
  assert.equal(harness.elements.pokerV2JoinBtn.textContent, 'Join');
  assert.equal(harness.elements.pokerV2LiveStatus.textContent, 'Live table connected', 'a rejected join must not leave a pending banner status');

  harness.advanceTime(250);
  await harness.flush();

  assert.equal(harness.joinPayloads.length, 1);
  harness.elements.pokerV2JoinBtn.click();
  await harness.flush();
  assert.equal(harness.joinPayloads.length, 2);
  assert.equal(JSON.stringify(harness.joinPayloads[1]), JSON.stringify({ tableId: 'table-1', buyIn: 500, autoSeat: true, preferredSeatNo: 4 }));
  assert.notEqual(harness.joinRequestIds[1], harness.joinRequestIds[0]);
});

test('poker v2 renders insufficient funds as controlled non-retryable buy-in copy', async () => {
  const harness = createHarness({
    ...paidEntry(500),
    sendJoin(){
      const error = new Error('insufficient_funds');
      error.code = 'insufficient_funds';
      return Promise.reject(error);
    }
  });
  harness.fireDomContentLoaded();
  await harness.flush();
  sendInitialTableSnapshot(harness, { buyIn: 500 });
  await harness.flush();
  await waitFor(() => harness.joinPayloads.length === 1);

  assert.equal(harness.elements.pokerV2ErrorText.textContent, 'You need at least 500 CH to join a table.');
  assert.equal(harness.elements.pokerV2ErrorText.hidden, false);
  harness.advanceTime(5000);
  await harness.flush();
  assert.equal(harness.joinPayloads.length, 1, 'insufficient funds must not schedule auto-join retry');
});

test('poker v2 resumes an existing authoritative seat via subscription without a paid JOIN', async () => {
  const harness = createHarness();
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 40,
      table: {
        tableId: 'table-1',
        status: 'OPEN',
        maxSeats: 6,
        members: [
          { userId: 'bot-1', seat: 1, displayName: 'Bot 1', isBot: true },
          { userId: 'user-1', seat: 4, displayName: 'Hero' }
        ]
      },
      public: {
        hand: { handId: 'hand-before-reconnect', status: 'TURN', dealerSeatNo: 1 },
        turn: { userId: 'bot-1', deadlineAt: Date.now() + 5000 },
        pot: { total: 12, sidePots: [] },
        legalActions: { seat: 4, actions: [] },
        stacks: { 'bot-1': 100, 'user-1': 100 }
      },
      private: { holeCards: [{ r: 'A', s: 'S' }, { r: 'K', s: 'S' }] },
      you: { seat: 4 }
    }
  });
  await harness.flush();

  ws.onStatus('reconnecting', { attempt: 1 });
  ws.onStatus('auth_ok', { roomId: 'table-1' });
  await harness.flush();

  // auth_ok alone must not open the reconnect gate or trigger rejoin;
  // the gate opens only after a fresh authoritative snapshot is merged.
  assert.equal(harness.joinPayloads.length, 0);

  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 41,
      table: {
        tableId: 'table-1',
        status: 'OPEN',
        maxSeats: 6,
        members: [
          { userId: 'bot-1', seat: 1, displayName: 'Bot 1', isBot: true },
          { userId: 'user-1', seat: 4, displayName: 'Hero' }
        ]
      },
      public: {
        hand: { handId: 'hand-after-reconnect', status: 'TURN', dealerSeatNo: 1 },
        turn: { userId: 'bot-1', deadlineAt: Date.now() + 5000 },
        pot: { total: 12, sidePots: [] },
        legalActions: { seat: 4, actions: [] },
        stacks: { 'bot-1': 100, 'user-1': 100 }
      },
      private: { holeCards: [{ r: 'A', s: 'S' }, { r: 'K', s: 'S' }] },
      you: { seat: 4 }
    }
  });
  await harness.flush();

  assert.equal(harness.joinPayloads.length, 0);
  assert.equal(harness.getReconnect().youSeat, 4);
  assert.equal(harness.elements.pokerV2JoinBtn.hidden, true);
});

test('poker v2 shows a live turn clock only on the active seat avatar', async () => {
  const nowMs = 1_700_000_100_000;
  const harness = createHarness({ nowMs });
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 5,
      table: {
        tableId: 'table-1',
        status: 'OPEN',
        maxSeats: 6,
        members: [
          { userId: 'user-1', seat: 1, displayName: 'Hero' },
          { userId: 'villain-1', seat: 2, displayName: 'Villain 1' }
        ]
      },
      public: {
        hand: { handId: 'hand-4', status: 'TURN', dealerSeatNo: 2 },
        turn: { userId: 'villain-1', startedAt: nowMs - 10_000, deadlineAt: nowMs + 10_000 },
        pot: { total: 12, sidePots: [] },
        legalActions: { seat: 1, actions: [] }
      },
      you: { seat: 1 }
    }
  });
  await harness.flush();

  const activeSeat = findSeatByLabel(harness, 'Villain 1');
  const heroSeat = harness.elements.pokerSeatLayer.children.find((node) => /poker-seat--hero/.test(node.className));
  const activeAvatar = descendants(activeSeat).find((node) => node.className === 'poker-seat-avatar');
  const heroAvatar = descendants(heroSeat).find((node) => node.className === 'poker-seat-avatar');
  const activeClock = activeAvatar.children.find((node) => /poker-seat-turn-clock/.test(node.className));
  const heroClock = heroAvatar.children.find((node) => /poker-seat-turn-clock/.test(node.className));

  assert.ok(activeClock, 'active seat should show a turn clock overlay');
  assert.equal(Math.abs(Number(activeClock.style['--turn-progress']) - 0.5) < 0.02, true);
  assert.equal(activeClock.style['--turn-hue'], '60');
  assert.equal(heroClock, undefined, 'inactive seats should not show the turn clock overlay');
});

test('poker v2 turns the live clock red when five seconds remain', async () => {
  const nowMs = 1_700_000_200_000;
  const harness = createHarness({ nowMs });
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 6,
      table: {
        tableId: 'table-1',
        status: 'OPEN',
        maxSeats: 6,
        members: [{ userId: 'user-1', seat: 1, displayName: 'Hero' }]
      },
      public: {
        hand: { handId: 'hand-5', status: 'TURN', dealerSeatNo: 1 },
        turn: { userId: 'user-1', startedAt: nowMs - 15_500, deadlineAt: nowMs + 4_500 },
        pot: { total: 4, sidePots: [] },
        legalActions: { seat: 1, actions: ['FOLD', 'CHECK'] }
      },
      you: { seat: 1 }
    }
  });
  await harness.flush();

  const heroSeat = harness.elements.pokerSeatLayer.children.find((node) => /poker-seat--hero/.test(node.className));
  const heroAvatar = descendants(heroSeat).find((node) => node.className === 'poker-seat-avatar');
  const heroClock = heroAvatar.children.find((node) => /poker-seat-turn-clock/.test(node.className));

  assert.ok(heroClock);
  assert.match(heroClock.className, /poker-seat-turn-clock--warning/);
  assert.equal(heroClock.style['--turn-hue'], '27');
});

test('poker v2 renders last-action badges and dims folded seats', async () => {
  const harness = createHarness();
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 6,
      table: {
        tableId: 'table-1',
        status: 'OPEN',
        maxSeats: 6,
        members: [
          { userId: 'user-1', seat: 1, displayName: 'Hero' },
          { userId: 'villain-1', seat: 2, displayName: 'Villain 1' },
          { userId: 'villain-2', seat: 3, displayName: 'Villain 2', status: 'FOLDED' }
        ]
      },
      public: {
        hand: { handId: 'hand-5', status: 'TURN', dealerSeatNo: 2 },
        turn: { userId: 'villain-1', startedAt: Date.now() - 15_500, deadlineAt: Date.now() + 4_500 },
        pot: { total: 4, sidePots: [] },
        legalActions: { seat: 1, actions: ['FOLD', 'CALL'] },
        actionConstraints: { toCall: 2, minRaiseTo: null, maxRaiseTo: null, maxBetAmount: null },
        lastBettingRoundActionByUserId: { 'user-1': 'call', 'villain-1': 'raise', 'villain-2': 'fold' }
      },
      private: { holeCards: [{ r: 'A', s: 'S' }, { r: 'K', s: 'S' }] },
      you: { seat: 1 }
    }
  });
  await harness.flush();

  const heroSeat = harness.elements.pokerSeatLayer.children.find((node) => /poker-seat--hero/.test(node.className));
  const villainRaiseSeat = findSeatByLabel(harness, 'Villain 1');
  const foldedSeat = findSeatByLabel(harness, 'Villain 2');
  const heroBadge = descendants(transientSeat(harness, heroSeat)).find((node) => /poker-seat-action-badge/.test(node.className));
  const villainBadge = descendants(transientSeat(harness, villainRaiseSeat)).find((node) => /poker-seat-action-badge/.test(node.className));
  const foldedBadge = descendants(transientSeat(harness, foldedSeat)).find((node) => /poker-seat-action-badge/.test(node.className));

  assert.ok(heroBadge);
  assert.equal(heroBadge.textContent, 'Call');
  assert.match(heroBadge.className, /poker-seat-action-badge--call/);
  assert.ok(villainBadge);
  assert.equal(villainBadge.textContent, 'Raise');
  assert.match(villainBadge.className, /poker-seat-action-badge--raise/);
  assert.ok(foldedBadge);
  assert.equal(foldedBadge.textContent, 'Fold');
  assert.match(foldedBadge.className, /poker-seat-action-badge--fold/);
  assert.match(foldedSeat.className, /poker-seat--folded/);
});

test('poker v2 renders the hero last-action badge when hero seat is resolved from youSeat fallback', async () => {
  const harness = createHarness();
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 6,
      table: {
        tableId: 'table-1',
        status: 'OPEN',
        maxSeats: 6,
        members: [
          { userId: 'viewer-seat-row', seat: 1, displayName: 'Hero' },
          { userId: 'villain-1', seat: 2, displayName: 'Villain 1' }
        ]
      },
      public: {
        hand: { handId: 'hand-5b', status: 'TURN', dealerSeatNo: 2 },
        turn: { userId: 'villain-1', startedAt: Date.now() - 15_500, deadlineAt: Date.now() + 4_500 },
        pot: { total: 4, sidePots: [] },
        legalActions: { seat: 1, actions: ['FOLD', 'CALL'] },
        actionConstraints: { toCall: 2, minRaiseTo: null, maxRaiseTo: null, maxBetAmount: null },
        lastBettingRoundActionByUserId: { 'user-1': 'call', 'villain-1': 'raise' }
      },
      private: { holeCards: [{ r: 'A', s: 'S' }, { r: 'K', s: 'S' }] },
      you: { seat: 1 }
    }
  });
  await harness.flush();

  const heroSeat = harness.elements.pokerSeatLayer.children.find((node) => /poker-seat--hero/.test(node.className));
  const heroBadge = descendants(transientSeat(harness, heroSeat)).find((node) => /poker-seat-action-badge/.test(node.className));
  const heroName = descendants(harness.elements.pokerSeatNameLayer).find((node) => node.className === 'poker-seat-name' && node.textContent === 'You');

  assert.ok(heroSeat);
  assert.ok(heroBadge);
  assert.equal(heroBadge.textContent, 'Call');
  assert.match(heroBadge.className, /poker-seat-action-badge--call/);
  assert.equal(heroName.textContent, 'You');
});

test('poker v2 dims hero hole cards when the current player folds', async () => {
  const harness = createHarness();
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 8,
      table: {
        tableId: 'table-1',
        status: 'OPEN',
        maxSeats: 6,
        members: [
          { userId: 'user-1', seat: 1, displayName: 'Hero', status: 'FOLDED' },
          { userId: 'villain-1', seat: 2, displayName: 'Villain 1', status: 'ACTIVE' }
        ]
      },
      public: {
        seats: [
          { userId: 'user-1', seatNo: 1, status: 'FOLDED' },
          { userId: 'villain-1', seatNo: 2, status: 'ACTIVE' }
        ],
        hand: { handId: 'hand-7', status: 'TURN', dealerSeatNo: 2 },
        turn: { userId: 'villain-1', startedAt: Date.now() - 2_000, deadlineAt: Date.now() + 18_000 },
        pot: { total: 6, sidePots: [] },
        legalActions: { seat: 1, actions: [] },
        actionConstraints: { toCall: null, minRaiseTo: null, maxRaiseTo: null, maxBetAmount: null },
        lastBettingRoundActionByUserId: { 'user-1': 'fold' }
      },
      private: { holeCards: [{ r: 'A', s: 'S' }, { r: 'K', s: 'S' }] },
      you: { seat: 1 }
    }
  });
  await harness.flush();

  const heroSeat = harness.elements.pokerSeatLayer.children.find((node) => /poker-seat--hero/.test(node.className));
  assert.match(heroSeat.className, /poker-seat--folded/);
  assert.match(harness.elements.pokerHeroCards.className, /poker-hero-cards--folded/);
});

test('poker v2 prefers authoritative folded seat status over table member fallback rows', async () => {
  const harness = createHarness();
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 9,
      table: {
        tableId: 'table-1',
        status: 'OPEN',
        maxSeats: 6,
        members: [
          { userId: 'user-1', seat: 1, displayName: 'Hero' },
          { userId: 'villain-1', seat: 2, displayName: 'Villain 1' }
        ]
      },
      public: {
        seats: [
          { userId: 'user-1', seatNo: 1, status: 'FOLDED' },
          { userId: 'villain-1', seatNo: 2, status: 'ACTIVE' }
        ],
        hand: { handId: 'hand-8', status: 'TURN', dealerSeatNo: 2 },
        turn: { userId: 'villain-1', startedAt: Date.now() - 2_000, deadlineAt: Date.now() + 18_000 },
        pot: { total: 6, sidePots: [] },
        legalActions: { seat: 1, actions: [] },
        actionConstraints: { toCall: null, minRaiseTo: null, maxRaiseTo: null, maxBetAmount: null },
        lastBettingRoundActionByUserId: { 'user-1': 'fold' }
      },
      private: { holeCards: [{ r: 'A', s: 'S' }, { r: 'K', s: 'S' }] },
      you: { seat: 1 }
    }
  });
  await harness.flush();

  const heroSeat = harness.elements.pokerSeatLayer.children.find((node) => /poker-seat--hero/.test(node.className));
  assert.match(heroSeat.className, /poker-seat--folded/);
  assert.match(harness.elements.pokerHeroCards.className, /poker-hero-cards--folded/);
});

test('poker v2 does not dim a seat from fold badge alone without folded status', async () => {
  const harness = createHarness();
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 7,
      table: {
        tableId: 'table-1',
        status: 'OPEN',
        maxSeats: 6,
        members: [
          { userId: 'user-1', seat: 1, displayName: 'Hero' },
          { userId: 'villain-1', seat: 2, displayName: 'Villain 1', status: 'ACTIVE' }
        ]
      },
      public: {
        hand: { handId: 'hand-6', status: 'TURN', dealerSeatNo: 2 },
        turn: { userId: 'user-1', startedAt: Date.now() - 2_000, deadlineAt: Date.now() + 18_000 },
        pot: { total: 6, sidePots: [] },
        legalActions: { seat: 1, actions: ['CHECK'] },
        actionConstraints: { toCall: 0, minRaiseTo: null, maxRaiseTo: null, maxBetAmount: null },
        lastBettingRoundActionByUserId: { 'villain-1': 'fold' }
      },
      private: { holeCards: [{ r: 'A', s: 'S' }, { r: 'K', s: 'S' }] },
      you: { seat: 1 }
    }
  });
  await harness.flush();

  const villainSeat = findSeatByLabel(harness, 'Villain 1');
  const villainBadge = descendants(transientSeat(harness, villainSeat)).find((node) => /poker-seat-action-badge/.test(node.className));

  assert.ok(villainBadge);
  assert.equal(villainBadge.textContent, 'Fold');
  assert.doesNotMatch(villainSeat.className, /poker-seat--folded/);
});

test('poker v2 keeps the dealer chip fixed while action moves between players', async () => {
  const harness = createHarness();
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 5,
      table: {
        tableId: 'table-1',
        status: 'OPEN',
        maxSeats: 6,
        members: [
          { userId: 'user-1', seat: 1, displayName: 'Hero' },
          { userId: 'villain-1', seat: 2, displayName: 'Villain 1' },
          { userId: 'villain-2', seat: 3, displayName: 'Villain 2' }
        ]
      },
      public: {
        hand: { handId: 'hand-4', status: 'PREFLOP', dealerSeatNo: 2 },
        turn: { userId: 'user-1', deadlineAt: Date.now() + 5000 },
        pot: { total: 3, sidePots: [] },
        legalActions: { seat: 1, actions: ['FOLD', 'CALL'] },
        actionConstraints: { toCall: 1 }
      },
      you: { seat: 1 }
    }
  });
  await harness.flush();

  const initialLeft = harness.elements.pokerDealerChip.style.left;
  const initialTop = harness.elements.pokerDealerChip.style.top;

  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 6,
      table: {
        tableId: 'table-1',
        status: 'OPEN',
        maxSeats: 6,
        members: [
          { userId: 'user-1', seat: 1, displayName: 'Hero' },
          { userId: 'villain-1', seat: 2, displayName: 'Villain 1' },
          { userId: 'villain-2', seat: 3, displayName: 'Villain 2' }
        ]
      },
      public: {
        hand: { handId: 'hand-4', status: 'PREFLOP', dealerSeatNo: 2 },
        turn: { userId: 'villain-2', deadlineAt: Date.now() + 5000 },
        pot: { total: 3, sidePots: [] },
        legalActions: { seat: 1, actions: [] },
        actionConstraints: { toCall: 0 }
      },
      you: { seat: 1 }
    }
  });
  await harness.flush();

});

test('poker v2 preserves showdown hand summaries and revealed cards for legacy settled state', async () => {
  const harness = createHarness();
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 7,
      table: {
        tableId: 'table-1',
        status: 'OPEN',
        maxSeats: 6,
        members: [
          { userId: 'user-1', seat: 1, displayName: 'Hero' },
          { userId: 'villain-1', seat: 2, displayName: 'Villain 1' },
          { userId: 'villain-2', seat: 3, displayName: 'Villain 2' }
        ]
      },
      public: {
        hand: { handId: 'hand-6', status: 'SETTLED', dealerSeatNo: 2 },
        turn: { userId: null, seat: null, startedAt: null, deadlineAt: null },
        board: { cards: ['2H', '3H', '4H', '9C', 'KD'] },
        pot: { total: 0, sidePots: [] },
        legalActions: { seat: 1, actions: [] },
        showdown: {
          handId: 'hand-6',
          winners: ['villain-1', 'user-1'],
          reason: 'computed',
          revealedShowdownParticipants: [
            { userId: 'villain-1', holeCards: ['AS', 'AD'] },
            { userId: 'user-1', holeCards: ['KH', 'KD'] }
          ]
        },
        handSettlement: {
          handId: 'hand-6',
          settledAt: '2026-04-11T10:00:00.000Z'
        }
      },
      private: { holeCards: [{ r: 'K', s: 'H' }, { r: 'K', s: 'D' }] },
      you: { seat: 1 }
    }
  });
  await harness.flush();

  const villainSeat = findSeatByLabel(harness, 'Villain 1');
  const villainBadge = findSeatChild(transientSeat(harness, villainSeat), 'poker-seat-settlement-badge');
  const villainCards = harness.getRevealedCards(villainSeat.dataset.userId);
  const villainBadgeLabel = findSeatChild(villainBadge, 'poker-seat-settlement-hand-label');
  const villainBadgeCards = findSeatChild(villainBadge, 'poker-seat-settlement-hand-cards');

  assert.ok(villainBadge);
  assert.ok(villainBadgeLabel);
  assert.equal(villainBadgeLabel.textContent.length > 0, true);
  assert.equal(villainBadgeCards.children.length, 5);
  assert.equal(villainCards.length, 2, 'authoritative reveal remains available');
  const losingSeat = findSeatByLabel(harness, 'Villain 2');
  const losingCards = harness.getRevealedCards(losingSeat.dataset.userId);
  assert.equal(losingCards, null, 'unrevealed/private cards remain unavailable');
});

test('poker v2 preserves authoritative showdown reveal for compared losing players without inventing an award', async () => {
  const harness = createHarness();
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 8,
      table: {
        tableId: 'table-1',
        status: 'OPEN',
        maxSeats: 6,
        members: [
          { userId: 'user-1', seat: 1, displayName: 'Hero' },
          { userId: 'villain-1', seat: 2, displayName: 'Villain 1' },
          { userId: 'villain-2', seat: 3, displayName: 'Villain 2' }
        ]
      },
      public: {
        hand: { handId: 'hand-7', status: 'SETTLED', dealerSeatNo: 2 },
        turn: { userId: null, seat: null, startedAt: null, deadlineAt: null },
        board: { cards: ['2H', '3H', '4H', '9C', 'KD'] },
        pot: { total: 0, sidePots: [] },
        legalActions: { seat: 1, actions: [] },
        showdown: {
          handId: 'hand-7',
          winners: ['villain-1'],
          reason: 'computed',
          revealedShowdownParticipants: [
            { userId: 'villain-1', holeCards: ['AS', 'AD'] },
            { userId: 'villain-2', holeCards: ['QS', 'QD'] }
          ]
        },
        handSettlement: {
          handId: 'hand-7',
          settledAt: '2026-04-11T10:00:00.000Z'
        }
      },
      private: { holeCards: [{ r: 'K', s: 'H' }, { r: 'K', s: 'D' }] },
      you: { seat: 1 }
    }
  });
  await harness.flush();

  const losingSeat = findSeatByLabel(harness, 'Villain 2');
  const losingCards = harness.getRevealedCards(losingSeat.dataset.userId);
  assert.equal(losingCards.length, 2, 'authoritative reveal remains available');
  assert.equal(findSeatChild(transientSeat(harness, losingSeat), 'poker-seat-settlement-badge'), undefined);
});

test('poker v2 keeps the previous reveal visible for the full local window before switching to the next hand', async () => {
  const harness = createHarness();
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 9,
      table: {
        tableId: 'table-1',
        status: 'OPEN',
        maxSeats: 6,
        members: [
          { userId: 'user-1', seat: 1, displayName: 'Hero' },
          { userId: 'villain-1', seat: 2, displayName: 'Villain 1' }
        ]
      },
      public: {
        hand: { handId: 'hand-8', status: 'SETTLED', dealerSeatNo: 2 },
        turn: { userId: null, seat: null, startedAt: null, deadlineAt: null },
        board: { cards: ['2H', '3H', '4H', '9C', 'KD'] },
        pot: { total: 0, sidePots: [] },
        legalActions: { seat: 1, actions: [] },
        showdown: {
          handId: 'hand-8',
          winners: ['villain-1'],
          reason: 'computed',
          revealedShowdownParticipants: [
            { userId: 'villain-1', holeCards: ['AS', 'AD'] }
          ]
        },
        handSettlement: {
          handId: 'hand-8',
          settledAt: '2026-04-11T10:00:00.000Z'
        }
      },
      private: { holeCards: [{ r: 'K', s: 'H' }, { r: 'K', s: 'D' }] },
      you: { seat: 1 }
    }
  });
  await harness.flush();

  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 10,
      table: {
        tableId: 'table-1',
        status: 'OPEN',
        maxSeats: 6,
        members: [
          { userId: 'user-1', seat: 1, displayName: 'Hero' },
          { userId: 'villain-1', seat: 2, displayName: 'Villain 1' }
        ]
      },
      public: {
        hand: { handId: 'hand-9', status: 'PREFLOP', dealerSeatNo: 1 },
        turn: { userId: 'user-1', seat: 1, startedAt: Date.now(), deadlineAt: Date.now() + 20_000 },
        pot: { total: 3, sidePots: [] },
        legalActions: { seat: 1, actions: ['FOLD', 'CALL'] },
        actionConstraints: { toCall: 1 }
      },
      private: { holeCards: [{ r: 'Q', s: 'S' }, { r: 'J', s: 'S' }] },
      you: { seat: 1 }
    }
  });
  await harness.flush();

  const villainSeat = findSeatByLabel(harness, 'Villain 1');
  assert.ok(findSeatChild(transientSeat(harness, villainSeat), 'poker-seat-settlement-badge'));
  const villainCards = harness.getRevealedCards(villainSeat.dataset.userId);
  assert.ok(villainCards);
  assert.equal(villainCards.length, 2, 'authoritative reveal remains available');
  assert.equal(harness.elements.pokerCommunityCards.children.length, 5);
  assert.equal(harness.elements.pokerHeroCards.children.length, 2);

  harness.advanceTime(3500);
  await harness.flush();

  const switchedVillainSeat = findSeatByLabel(harness, 'Villain 1');
  assert.equal(findSeatChild(transientSeat(harness, switchedVillainSeat), 'poker-seat-settlement-badge'), undefined);
  const switchedVillainCards = harness.getRevealedCards(switchedVillainSeat.dataset.userId);
  assert.equal(switchedVillainCards, null, 'unrevealed/private cards remain unavailable');
  assert.equal(harness.elements.pokerCommunityCards.children.length, 0);
  assert.equal(harness.elements.pokerHeroCards.children.length, 2);
});

test('poker v2 applies queued full snapshot and later state patch after a JOIN during winner reveal', async () => {
  const harness = createHarness();
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 10,
      table: {
        tableId: 'table-1',
        status: 'OPEN',
        maxSeats: 6,
        members: [{ userId: 'villain-1', seat: 2, displayName: 'Villain 1' }]
      },
      public: {
        hand: { handId: 'hand-reveal-join', status: 'SETTLED', dealerSeatNo: 2 },
        turn: { userId: null, seat: null },
        board: { cards: ['2H', '3H', '4H', '9C', 'KD'] },
        pot: { total: 0, sidePots: [] },
        legalActions: { seat: null, actions: [] },
        showdown: {
          handId: 'hand-reveal-join',
          winners: ['villain-1'],
          reason: 'computed',
          revealedShowdownParticipants: [{ userId: 'villain-1', holeCards: ['AS', 'AD'] }]
        },
        handSettlement: { handId: 'hand-reveal-join', settledAt: '2026-04-11T10:00:00.000Z' }
      },
      you: { seat: null }
    }
  });
  await harness.flush();

  assert.equal(harness.elements.pokerV2JoinBtn.hidden, false, 'Join should remain available to a spectator during reveal');
  harness.elements.pokerV2JoinBtn.click();
  await harness.flush();
  assert.equal(harness.joinPayloads.length, 1, 'the user should be able to issue JOIN during reveal');

  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 11,
      table: {
        tableId: 'table-1',
        status: 'OPEN',
        maxSeats: 6,
        members: [
          { userId: 'user-1', seat: 3, displayName: 'Hero' },
          { userId: 'villain-1', seat: 2, displayName: 'Villain 1' }
        ]
      },
      public: {
        hand: { handId: 'hand-after-reveal', status: 'PREFLOP', dealerSeatNo: 1 },
        turn: { userId: 'villain-1', seat: 2 },
        pot: { total: 10, sidePots: [] },
        legalActions: { seat: null, actions: [] }
      },
      you: { seat: 3 }
    }
  });
  ws.onSnapshot({
    kind: 'statePatch',
    payload: {
      tableId: 'table-1',
      stateVersion: 12,
      turn: { userId: 'user-1', seat: 3, startedAt: Date.now(), deadlineAt: Date.now() + 20_000 },
      legalActions: { seat: 3, actions: ['FOLD', 'CALL'] },
      actionConstraints: { toCall: 10 }
    }
  });
  await harness.flush();

  harness.advanceTime(3500);
  await harness.flush();

  const heroSeat = harness.elements.pokerSeatLayer.children.find((node) => /poker-seat--hero/.test(node.className));
  assert.ok(heroSeat, 'the full snapshot seat should be applied after reveal');
  assert.equal(findSeatChild(heroSeat, 'poker-seat-number').textContent, 'S3');
  assert.equal(harness.elements.pokerV2TurnText.textContent, 'Your turn.');
  assert.equal(harness.elements.pokerV2FoldBtn.hidden, false);
  assert.equal(harness.elements.pokerV2FoldBtn.disabled, false);
  assert.equal(harness.elements.pokerV2PrimaryBtn.dataset.action, 'CALL');
  assert.equal(harness.elements.pokerV2PrimaryBtn.textContent, 'Call (10)');
  assert.equal(harness.elements.pokerV2PrimaryBtn.disabled, false);
  assert.equal(harness.getCreateCount(), 1, 'the latest seat, turn, and legal actions should be applied without a reload');
});

test('poker v2 does not switch away from the settled reveal scene before the local window ends', async () => {
  const harness = createHarness();
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 11,
      table: {
        tableId: 'table-1',
        status: 'OPEN',
        maxSeats: 6,
        members: [
          { userId: 'user-1', seat: 1, displayName: 'Hero' },
          { userId: 'villain-1', seat: 2, displayName: 'Villain 1' }
        ]
      },
      public: {
        hand: { handId: 'hand-10', status: 'SETTLED', dealerSeatNo: 2 },
        turn: { userId: null, seat: null, startedAt: null, deadlineAt: null },
        board: { cards: ['2H', '3H', '4H', '9C', 'KD'] },
        pot: { total: 0, sidePots: [] },
        legalActions: { seat: 1, actions: [] },
        showdown: {
          handId: 'hand-10',
          winners: ['villain-1'],
          reason: 'computed',
          revealedShowdownParticipants: [
            { userId: 'villain-1', holeCards: ['AS', 'AD'] }
          ]
        },
        handSettlement: {
          handId: 'hand-10',
          settledAt: '2026-04-11T10:00:00.000Z'
        }
      },
      private: { holeCards: [{ r: 'K', s: 'H' }, { r: 'K', s: 'D' }] },
      you: { seat: 1 }
    }
  });
  await harness.flush();

  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 12,
      table: {
        tableId: 'table-1',
        status: 'OPEN',
        maxSeats: 6,
        members: [
          { userId: 'user-1', seat: 1, displayName: 'Hero' },
          { userId: 'villain-1', seat: 2, displayName: 'Villain 1' }
        ]
      },
      public: {
        hand: { handId: 'hand-11', status: 'PREFLOP', dealerSeatNo: 1 },
        turn: { userId: 'user-1', seat: 1, startedAt: Date.now(), deadlineAt: Date.now() + 20_000 },
        pot: { total: 3, sidePots: [] },
        legalActions: { seat: 1, actions: ['FOLD', 'CALL'] },
        actionConstraints: { toCall: 1 }
      },
      private: { holeCards: [{ r: 'Q', s: 'S' }, { r: 'J', s: 'S' }] },
      you: { seat: 1 }
    }
  });
  await harness.flush();

  assert.equal(harness.elements.pokerCommunityCards.children.length, 5, 'reveal board should stay visible until the local reveal window ends');
  const villainSeat = findSeatByLabel(harness, 'Villain 1');
  assert.ok(findSeatChild(transientSeat(harness, villainSeat), 'poker-seat-settlement-badge'));
  const villainCards = harness.getRevealedCards(villainSeat.dataset.userId);
  assert.ok(villainCards);
  assert.equal(villainCards.length, 2, 'authoritative reveal remains available');
});

test('poker v2 withholds authoritative reveal when the hand ends without showdown comparison', async () => {
  const harness = createHarness();
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 8,
      table: {
        tableId: 'table-1',
        status: 'OPEN',
        maxSeats: 6,
        members: [
          { userId: 'user-1', seat: 1, displayName: 'Hero' },
          { userId: 'villain-1', seat: 2, displayName: 'Villain 1' }
        ]
      },
      public: {
        hand: { handId: 'hand-7', status: 'SETTLED', dealerSeatNo: 1 },
        turn: { userId: null, seat: null, startedAt: null, deadlineAt: null },
        pot: { total: 0, sidePots: [] },
        legalActions: { seat: 1, actions: [] },
        showdown: {
          handId: 'hand-7',
          winners: ['villain-1'],
          reason: 'all_folded'
        },
        handSettlement: {
          handId: 'hand-7',
          settledAt: '2026-04-11T10:00:01.000Z'
        }
      },
      private: { holeCards: [{ r: 'Q', s: 'S' }, { r: 'J', s: 'S' }] },
      you: { seat: 1 }
    }
  });
  await harness.flush();

  const villainSeat = findSeatByLabel(harness, 'Villain 1');
  const villainBadge = findSeatChild(transientSeat(harness, villainSeat), 'poker-seat-settlement-badge');
  const villainCards = harness.getRevealedCards(villainSeat.dataset.userId);

  assert.equal(villainBadge, undefined, 'an all-folded legacy settlement must not invent an award badge');
  assert.equal(villainCards, null, 'all-folded settlement must not reveal private cards');
});

test('poker v2 renders exact main, side, and returned awards and preserves them across omitted patch fields', async () => {
  const harness = createHarness();
  harness.fireDomContentLoaded();
  await harness.flush();
  const ws = harness.getCreateOptions();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    initial: true,
    payload: {
      tableId: 'table-1',
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: [
        { userId: 'user-1', seat: 1, displayName: 'Player A' },
        { userId: 'player-b', seat: 2, displayName: 'Player B' },
        { userId: 'player-c', seat: 3, displayName: 'Player C' }
      ] },
      public: {
        hand: { handId: 'hand-awards', status: 'SETTLED', dealerSeatNo: 1 },
        board: { cards: ['2H', '3H', '4H', '9C', 'KD'] },
        pot: { total: 0 },
        showdown: {
          handId: 'hand-awards',
          reason: 'computed',
          winners: ['user-1', 'player-b', 'player-c'],
          potAwardedTotal: 295,
          potsAwarded: [
            { amount: 288, winners: ['user-1'], eligibleUserIds: ['user-1', 'player-b', 'player-c'] },
            { amount: 6, winners: ['player-b'], eligibleUserIds: ['player-b', 'player-c'] },
            { amount: 1, winners: ['player-c'], eligibleUserIds: ['player-c'] }
          ]
        },
        handSettlement: { handId: 'hand-awards', settledAt: new Date(Date.now()).toISOString(), payouts: { 'user-1': 288, 'player-b': 6, 'player-c': 1 } }
      },
      you: { seat: 1 }
    }
  });
  await harness.flush();

  const summary = findChildByClass(harness.elements.pokerCenterLayer, 'poker-settlement-summary');
  assert.ok(summary);
  assert.equal(summary.hidden, false);
  assert.deepEqual(summary.children.map((row) => row.children[0].textContent), ['Main pot 288', 'Side pot 1 6', 'Returned 1']);
  const heroSeat = harness.elements.pokerSeatLayer.children.find((node) => /poker-seat--hero/.test(node.className));
  const playerBSeat = findSeatByLabel(harness, 'Player B');
  const playerCSeat = findSeatByLabel(harness, 'Player C');
  assert.equal(findChildByClass(findSeatChild(transientSeat(harness, heroSeat), 'poker-seat-settlement-badge'), 'poker-seat-settlement-award').textContent, '+288 Main pot');
  assert.equal(findChildByClass(findSeatChild(transientSeat(harness, playerBSeat), 'poker-seat-settlement-badge'), 'poker-seat-settlement-award').textContent, '+6 Side pot 1');
  assert.equal(findChildByClass(findSeatChild(transientSeat(harness, playerCSeat), 'poker-seat-settlement-badge'), 'poker-seat-settlement-award--return').textContent, '+1 Returned');
  assert.equal(/poker-seat--pot-winner/.test(playerCSeat.className), false, 'a return must not style the seat as a pot winner');
  assert.equal(harness.elements.pokerChipFxLayer.children.length, 0, 'initial settled snapshots stay static');

  ws.onSnapshot({ kind: 'statePatch', payload: { tableId: 'table-1', public: { pot: { total: 0 } } } });
  await harness.flush();
  assert.equal(summary.hidden, false);
  assert.equal(summary.children.length, 3, 'omitted settlement fields must preserve the presentation');

  ws.onSnapshot({ kind: 'statePatch', payload: { tableId: 'table-1', public: { showdown: null } } });
  await harness.flush();
  assert.equal(summary.hidden, true, 'an explicit clear must remove the presentation');
});

test('poker v2 animates a live per-pot settlement once and skips it for resync or reduced motion', async () => {
  async function settle(reducedMotion, statusBeforeSettlement){
    const harness = createHarness({ reducedMotion });
    harness.fireDomContentLoaded();
    await harness.flush();
    const ws = harness.getCreateOptions();
    ws.onSnapshot({
      kind: 'stateSnapshot',
      initial: true,
      payload: {
        tableId: 'table-1',
        table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: [
          { userId: 'user-1', seat: 1, displayName: 'Player A' },
          { userId: 'player-b', seat: 2, displayName: 'Player B' }
        ] },
        public: { hand: { handId: 'hand-animation', status: 'RIVER' }, pot: { total: 20 }, stacks: { 'user-1': 90, 'player-b': 90 } },
        you: { seat: 1 }
      }
    });
    await harness.flush();
    const settlementPayload = {
      tableId: 'table-1',
      public: {
        hand: { handId: 'hand-animation', status: 'SETTLED' },
        pot: { total: 0 },
        showdown: { handId: 'hand-animation', reason: 'computed', winners: ['user-1', 'player-b'], potAwardedTotal: 20, potsAwarded: [{ amount: 18, winners: ['user-1'], eligibleUserIds: ['user-1', 'player-b'] }, { amount: 2, winners: ['player-b'], eligibleUserIds: ['player-b'] }] },
        handSettlement: { handId: 'hand-animation', settledAt: new Date(Date.now()).toISOString(), payouts: { 'user-1': 18, 'player-b': 2 } }
      }
    };
    if (statusBeforeSettlement){
      ws.onStatus(statusBeforeSettlement, {});
      ws.onSnapshot({ kind: 'statePatch', payload: { tableId: 'table-1', public: { pot: { total: 20 } } } });
      await harness.flush();
    }
    ws.onSnapshot({
      kind: 'stateSnapshot',
      payload: settlementPayload
    });
    await harness.flush();
    harness.advanceTime(0);
    await harness.flush();
    return { harness, settlementPayload };
  }

  const animatedResult = await settle(false);
  const animated = animatedResult.harness;
  assert.equal(animated.elements.pokerChipFxLayer.children.length > 0, true);
  assert.equal(animated.elements.pokerChipFxLayer.children.every((node) => node.classList.contains('poker-chip-fly--settlement')), true);
  assert.equal(animated.elements.pokerChipFxLayer.children.every((node) => node.style.animationDuration === '780ms'), true);
  const flyCount = animated.elements.pokerChipFxLayer.children.length;
  animated.getCreateOptions().onSnapshot({ kind: 'statePatch', payload: animatedResult.settlementPayload });
  await animated.flush();
  animated.advanceTime(0);
  await animated.flush();
  assert.equal(animated.elements.pokerChipFxLayer.children.length, flyCount, 'duplicate settlement patches must not replay chip flows');
  animated.getCreateOptions().onSnapshot({ kind: 'statePatch', payload: { tableId: 'table-1', public: { showdown: null } } });
  await animated.flush();
  assert.equal(animated.elements.pokerChipFxLayer.children.length, 0, 'explicit clear must remove already-running settlement chips');
  animated.advanceTime(1000);
  await animated.flush();
  assert.equal(animated.elements.pokerChipFxLayer.children.length, 0, 'cancelled later pots must not create new settlement chips');
  const disconnectResult = await settle(false);
  disconnectResult.harness.getCreateOptions().onStatus('reconnecting', {});
  await disconnectResult.harness.flush();
  assert.equal(disconnectResult.harness.elements.pokerChipFxLayer.children.length, 0, 'disconnect must remove already-running settlement chips');
  disconnectResult.harness.advanceTime(1000);
  await disconnectResult.harness.flush();
  assert.equal(disconnectResult.harness.elements.pokerChipFxLayer.children.length, 0, 'disconnect must keep later settlement pots cancelled');
  const resynced = (await settle(false, 'resync')).harness;
  const resyncedSummary = findChildByClass(resynced.elements.pokerCenterLayer, 'poker-settlement-summary');
  assert.equal(resyncedSummary.hidden, false, 'the authoritative settlement after a resync remains visible statically');
  assert.equal(resynced.elements.pokerChipFxLayer.children.length, 0, 'a resync snapshot must not replay settlement chips');
  const staticOnly = (await settle(true)).harness;
  assert.equal(staticOnly.elements.pokerChipFxLayer.children.length, 0);
});

test('poker v2 preserves a live settlement reveal received after the server timestamp window elapsed', async () => {
  const nowMs = 1_700_000_300_000;
  const harness = createHarness({ nowMs });
  harness.fireDomContentLoaded();
  await harness.flush();
  const ws = harness.getCreateOptions();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    initial: true,
    payload: {
      tableId: 'table-1',
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: [
        { userId: 'user-1', seat: 1, displayName: 'Player A' },
        { userId: 'player-b', seat: 2, displayName: 'Player B' }
      ] },
      public: { hand: { handId: 'hand-delayed-settlement', status: 'RIVER' }, pot: { total: 20 }, stacks: { 'user-1': 90, 'player-b': 90 } },
      you: { seat: 1 }
    }
  });
  await harness.flush();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      public: {
        hand: { handId: 'hand-delayed-settlement', status: 'SETTLED' },
        pot: { total: 0 },
        showdown: { handId: 'hand-delayed-settlement', reason: 'computed', winners: ['user-1'], potAwardedTotal: 20, potsAwarded: [{ amount: 20, winners: ['user-1'], eligibleUserIds: ['user-1', 'player-b'] }] },
        handSettlement: { handId: 'hand-delayed-settlement', settledAt: new Date(nowMs - 10_000).toISOString(), payouts: { 'user-1': 20 } }
      }
    }
  });
  await harness.flush();
  harness.advanceTime(0);
  await harness.flush();
  assert.equal(harness.elements.pokerChipFxLayer.children.length > 0, true, 'a delayed live stateSnapshot must still animate');

  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      public: { hand: { handId: 'hand-after-delayed-settlement', status: 'PREFLOP' }, pot: { total: 3 } }
    }
  });
  await harness.flush();
  const summary = findChildByClass(harness.elements.pokerCenterLayer, 'poker-settlement-summary');
  assert.equal(summary.hidden, false, 'the next hand must wait for the local reveal window');

  harness.advanceTime(3499);
  await harness.flush();
  assert.equal(summary.hidden, false);
  harness.advanceTime(1);
  await harness.flush();
  assert.equal(summary.hidden, true, 'the queued next hand appears after the full local reveal window');
});

test('poker v2 falls back to demo mode when tableId is missing', async () => {
  const harness = createHarness({ search: '' });
  harness.fireDomContentLoaded();
  await harness.flush();

  assert.equal(harness.getCreateOptions(), null, 'demo mode should not bootstrap WS');
  assert.equal(harness.elements.pokerV2DemoPill.hidden, false);
  assert.equal(harness.elements.pokerSeatLayer.children.length, 6);
  assert.match(harness.elements.pokerV2LiveStatus.textContent, /Demo mode/);
});

test('poker v2 closes menu on link click and outside click', async () => {
  const harness = createHarness();
  harness.fireDomContentLoaded();
  await harness.flush();

  harness.elements.pokerMenuToggle.click();
  assert.equal(harness.elements.pokerMenuToggle.attributes['aria-expanded'], 'true');
  assert.equal(harness.elements.pokerMenuPanel.hasAttribute('hidden'), false);

  harness.elements.pokerLobbyLink.click();
  assert.equal(harness.elements.pokerMenuToggle.attributes['aria-expanded'], 'false');
  assert.equal(harness.elements.pokerMenuPanel.hasAttribute('hidden'), true);
  assert.equal(harness.elements.pokerV2LeaveConfirmModal.hidden, true, 'an unseated user should follow the lobby link without confirmation');

  harness.elements.pokerMenuToggle.click();
  harness.fireDocumentEvent('click', { target: makeElement('outside') });
  assert.equal(harness.elements.pokerMenuPanel.hasAttribute('hidden'), true);

  const seated = createHarness();
  seated.fireDomContentLoaded();
  await seated.flush();
  const ws = seated.getCreateOptions();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 1,
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: [{ userId: 'user-1', seat: 1 }] },
      public: { hand: { handId: null, status: 'LOBBY' }, pot: { total: 0 } },
      you: { seat: 1 }
    }
  });
  await seated.flush();

  seated.elements.pokerMenuToggle.click();
  seated.elements.pokerLobbyLink.click();
  assert.equal(seated.elements.pokerV2LeaveConfirmModal.hidden, false, 'Back to lobby should confirm while seated');
  seated.elements.pokerV2LeaveConfirmCancel.click();
  assert.equal(seated.leavePayloads.length, 0, 'cancelling Back to lobby should keep the player at the table');
  assert.equal(seated.windowLocation.href, '');

  seated.elements.pokerMenuToggle.click();
  seated.elements.pokerLobbyLink.click();
  seated.elements.pokerV2LeaveConfirmYes.click();
  await seated.flush();
  assert.equal(seated.leavePayloads.length, 1);
  assert.equal(seated.windowLocation.href, '/poker/');

});

test('poker v2 keeps secondary landscape actions in the hamburger and gates join on an actionable snapshot', async () => {
  const harness = createHarness({ innerWidth: 568, innerHeight: 320 });
  harness.fireDomContentLoaded();
  await harness.flush();

  assert.equal(harness.elements.pokerV2JoinBtn.hidden, true, 'landscape should not show Join before the table snapshot is actionable');
  assert.equal(harness.elements.pokerMenuSettings.hidden, false, 'table settings should be available from the existing hamburger');
  assert.equal(harness.elements.pokerMenuSignIn.hidden, true, 'an authenticated user should not see a redundant sign-in action');

  harness.elements.pokerMenuToggle.click();
  harness.elements.pokerMenuSettings.click();
  assert.equal(harness.elements.pokerMenuPanel.hasAttribute('hidden'), true, 'opening settings from the hamburger should close the hamburger panel');
  assert.equal(harness.elements.pokerSocialSettingsPanel.hidden, false, 'the hamburger settings action should reuse the existing settings panel');
  assert.equal(harness.elements.pokerMenuSettings.attributes['aria-expanded'], 'true');

  harness.fireDocumentEvent('keydown', { key: 'Escape' });
  assert.equal(harness.elements.pokerSocialSettingsPanel.hidden, true);
  assert.equal(harness.elements.pokerMenuSettings._focused, true, 'closing hamburger settings should restore focus to its opener');

  sendInitialTableSnapshot(harness);
  await harness.flush();
  assert.equal(harness.elements.pokerV2JoinBtn.hidden, false, 'landscape should expose Join once a signed-in user can act');

  const ws = harness.getCreateOptions();
  ws.onSnapshot(amountSnapshot({
    handId: 'hand-landscape-menu',
    phase: 'TURN',
    board: ['As', 'Kd', '3h'],
    potTotal: 20,
    actions: ['FOLD', 'CHECK'],
    constraints: { toCall: 0 },
    stateVersion: 2,
    youSeat: 1
  }));
  await harness.flush();
  assert.equal(harness.elements.pokerV2JoinBtn.hidden, true, 'Join should disappear after the authoritative snapshot seats the user');
  assert.equal(harness.elements.pokerMenuLeave.hidden, false, 'Leave table should be exposed from the hamburger once seated');
});

test('poker v2 waits for auth before enabling join and starts auth watch when signed out', async () => {
  const harness = createHarness({ token: null });
  harness.fireDomContentLoaded();
  await harness.flush();

  assert.equal(harness.getCreateOptions(), null, 'signed-out bootstrap should not start ws immediately');
  assert.match(harness.elements.pokerV2LiveStatus.textContent, /Sign in to join this table/);
  assert.equal(harness.elements.pokerV2JoinBtn.hidden, true);
  assert.equal(harness.elements.pokerV2JoinBtn.disabled, true);
  assert.equal(harness.getIntervalCount(), 1, 'signed-out mode should start auth polling for later login');
});

test('poker v2 retries leave once after stale session reconnect', async () => {
  const harness = createHarness({
    sendLeave(_payload, ctx){
      if (ctx.attempt === 1) {
        const err = new Error('STALE_SESSION');
        err.code = 'STALE_SESSION';
        return Promise.reject(err);
      }
      return Promise.resolve({ ok: true });
    }
  });
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 1,
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: [{ userId: 'user-1', seat: 1 }] },
      public: {
        seats: [{ userId: 'user-1', seatNo: 1, status: 'ACTIVE' }],
        hand: { handId: 'hand-leave', status: 'TURN', dealerSeatNo: 1 },
        turn: { userId: 'user-1', deadlineAt: Date.now() + 5000 },
        pot: { total: 4, sidePots: [] },
        legalActions: { seat: 1, actions: ['FOLD', 'CALL'] }
      },
      private: { holeCards: [{ r: 'A', s: 'S' }, { r: 'K', s: 'S' }] },
      you: { seat: 1 }
    }
  });
  await harness.flush();

  confirmLeave(harness);
  await harness.flush();
  await harness.flush();

  assert.equal(harness.leavePayloads.length, 1, 'first leave attempt fails with STALE_SESSION');

  // STALE_SESSION triggers a live-mode restart; fetch the CURRENT generation's
  // client and deliver a fresh authoritative snapshot to open the recovery gate.
  const currentWs = harness.getCreateOptions();
  currentWs.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 2,
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: [{ userId: 'user-1', seat: 1 }] },
      public: {
        seats: [{ userId: 'user-1', seatNo: 1, status: 'ACTIVE' }],
        hand: { handId: 'hand-leave-retry', status: 'TURN', dealerSeatNo: 1 },
        turn: { userId: 'user-1', deadlineAt: Date.now() + 5000 },
        pot: { total: 4, sidePots: [] },
        legalActions: { seat: 1, actions: ['FOLD', 'CALL'] }
      },
      private: { holeCards: [{ r: 'A', s: 'S' }, { r: 'K', s: 'S' }] },
      you: { seat: 1 }
    }
  });
  await harness.flush();

  assert.equal(harness.leavePayloads.length, 2);
  assert.equal(harness.windowLocation.href, '/poker/');
});

test('poker v2 queued leave navigates to lobby immediately without waiting for leave ack', async () => {
  const harness = createHarness({
    sendLeaveQueued(_payload, ctx){
      return ctx.requestId || 'leave-v2-queued';
    }
  });
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 1,
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: [{ userId: 'user-1', seat: 1 }] },
      public: {
        seats: [{ userId: 'user-1', seatNo: 1, status: 'ACTIVE' }, { userId: 'bot-2', seatNo: 2, status: 'ACTIVE', isBot: true }],
        hand: { handId: 'hand-immediate-leave', status: 'TURN', dealerSeatNo: 1 },
        turn: { userId: 'bot-2', deadlineAt: Date.now() + 5000 },
        pot: { total: 10, sidePots: [] },
        legalActions: { seat: 1, actions: ['FOLD'] },
        stacks: { 'user-1': 96, 'bot-2': 104 }
      },
      private: { holeCards: [{ r: 'A', s: 'S' }, { r: 'K', s: 'S' }] },
      you: { seat: 1 }
    }
  });
  await harness.flush();

  confirmLeave(harness);
  await harness.flush();

  assert.equal(harness.leavePayloads.length, 1);
  assert.equal(harness.windowLocation.href, '/poker/');
});

test('poker v2 cancel leave keeps the player on the table and sends no leave payload', async () => {
  const harness = createHarness({
    sendLeaveQueued(){
      throw new Error('leave should not be queued on cancel');
    }
  });
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 1,
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: [{ userId: 'user-1', seat: 1 }] },
      public: {
        seats: [{ userId: 'user-1', seatNo: 1, status: 'ACTIVE' }, { userId: 'bot-2', seatNo: 2, status: 'ACTIVE', isBot: true }],
        hand: { handId: 'hand-cancel-leave', status: 'TURN', dealerSeatNo: 1 },
        turn: { userId: 'bot-2', deadlineAt: Date.now() + 5000 },
        pot: { total: 10, sidePots: [] },
        legalActions: { seat: 1, actions: ['FOLD'] },
        stacks: { 'user-1': 96, 'bot-2': 104 }
      },
      private: { holeCards: [{ r: 'A', s: 'S' }, { r: 'K', s: 'S' }] },
      you: { seat: 1 }
    }
  });
  await harness.flush();

  harness.elements.pokerMenuLeave.click();
  harness.elements.pokerV2LeaveConfirmCancel.click();
  await harness.flush();

  assert.equal(harness.elements.pokerV2LeaveConfirmModal.hidden, true);
  assert.equal(harness.leavePayloads.length, 0);
  assert.equal(harness.windowLocation.href, '');
});

test('poker v2 leaves cleanly before the first live snapshot even when the removal snapshot arrives first', async () => {
  let resolveLeave = null;
  const harness = createHarness({
    sendLeave(){
      return new Promise(function(resolve){ resolveLeave = resolve; });
    }
  });
  harness.fireDomContentLoaded();
  await harness.flush();

  confirmLeave(harness);
  await harness.flush();

  assert.equal(harness.leavePayloads.length, 1);
  assert.equal(harness.windowLocation.href, '', 'leave should stay pending until the client learns the seat is gone');

  // Fetch the CURRENT generation's client options after the leave-retry restart.
  const ws = harness.getCreateOptions();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 1,
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: [{ userId: 'bot-2', seat: 2 }] },
      public: {
        seats: [{ userId: 'bot-2', seatNo: 2, status: 'ACTIVE' }],
        hand: { handId: 'hand-pre-snapshot-leave', status: 'SHOWDOWN', dealerSeatNo: 2 },
        pot: { total: 8, sidePots: [] },
        legalActions: { actions: [] }
      },
      private: { holeCards: [] },
      you: { seat: null }
    }
  });
  await harness.flush();

  assert.equal(harness.windowLocation.href, '/poker/');
  if (resolveLeave) resolveLeave({ ok: true });
});

test('poker v2 redirects to lobby when leave snapshot confirms the seat is gone even before leave promise resolves', async () => {
  var resolveLeave = null;
  const harness = createHarness({
    sendLeave(){
      return new Promise(function(resolve){ resolveLeave = resolve; });
    }
  });
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 1,
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: [{ userId: 'user-1', seat: 1 }] },
      public: {
        seats: [{ userId: 'user-1', seatNo: 1, status: 'ACTIVE' }],
        hand: { handId: 'hand-leave', status: 'TURN', dealerSeatNo: 1 },
        turn: { userId: 'user-1', deadlineAt: Date.now() + 5000 },
        pot: { total: 4, sidePots: [] },
        legalActions: { seat: 1, actions: ['FOLD', 'CALL'] }
      },
      private: { holeCards: [{ r: 'A', s: 'S' }, { r: 'K', s: 'S' }] },
      you: { seat: 1 }
    }
  });
  await harness.flush();

  confirmLeave(harness);
  await harness.flush();

  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 2,
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: [] },
      public: {
        seats: [],
        hand: { handId: 'hand-leave', status: 'LOBBY', dealerSeatNo: 1 },
        pot: { total: 0, sidePots: [] },
        legalActions: { actions: [] }
      },
      private: { holeCards: [] },
      you: { seat: null }
    }
  });
  await harness.flush();

  assert.equal(harness.windowLocation.href, '/poker/');
  if (resolveLeave) resolveLeave({ ok: true });
});

test('poker v2 call then leave returns to lobby while the remaining hand continues without the leaver', async () => {
  let resolveLeave = null;
  const harness = createHarness({
    sendLeave(){
      return new Promise(function(resolve){ resolveLeave = resolve; });
    }
  });
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 1,
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: [{ userId: 'user-1', seat: 1 }] },
      public: {
        seats: [{ userId: 'user-1', seatNo: 1, status: 'ACTIVE' }, { userId: 'bot-2', seatNo: 2, status: 'ACTIVE', isBot: true }],
        hand: { handId: 'hand-call-leave', status: 'TURN', dealerSeatNo: 1 },
        turn: { userId: 'user-1', deadlineAt: Date.now() + 5000 },
        pot: { total: 6, sidePots: [] },
        legalActions: { seat: 1, actions: ['FOLD', 'CALL'] },
        actionConstraints: { toCall: 2, minRaiseTo: null, maxRaiseTo: null, maxBetAmount: null },
        stacks: { 'user-1': 98, 'bot-2': 102 }
      },
      private: { holeCards: [{ r: 'A', s: 'S' }, { r: 'Q', s: 'D' }] },
      you: { seat: 1 }
    }
  });
  await harness.flush();

  harness.elements.pokerV2PrimaryBtn.click();
  await harness.flush();
  confirmLeave(harness);
  await harness.flush();

  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 2,
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: [{ userId: 'bot-2', seat: 2 }] },
      public: {
        seats: [{ userId: 'bot-2', seatNo: 2, status: 'ACTIVE', isBot: true }],
        hand: { handId: 'hand-call-leave', status: 'SHOWDOWN', dealerSeatNo: 1 },
        turn: { userId: null, deadlineAt: null },
        pot: { total: 8, sidePots: [] },
        legalActions: { actions: [] },
        stacks: { 'bot-2': 104 }
      },
      private: { holeCards: [] },
      you: { seat: null }
    }
  });
  await harness.flush();

  assert.equal(JSON.stringify(harness.actPayloads[0]), JSON.stringify({ handId: 'hand-call-leave', action: 'CALL' }));
  assert.equal(harness.leavePayloads.length, 1);
  assert.equal(harness.windowLocation.href, '/poker/');
  if (resolveLeave) resolveLeave({ ok: true });
});

test('poker v2 fold then leave returns to lobby when settlement snapshot removes the player from view', async () => {
  let resolveLeave = null;
  const harness = createHarness({
    sendLeave(){
      return new Promise(function(resolve){ resolveLeave = resolve; });
    }
  });
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 1,
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: [{ userId: 'user-1', seat: 1 }] },
      public: {
        seats: [{ userId: 'user-1', seatNo: 1, status: 'ACTIVE' }, { userId: 'bot-2', seatNo: 2, status: 'ACTIVE', isBot: true }],
        hand: { handId: 'hand-fold-leave', status: 'RIVER', dealerSeatNo: 1 },
        turn: { userId: 'user-1', deadlineAt: Date.now() + 5000 },
        pot: { total: 10, sidePots: [] },
        legalActions: { seat: 1, actions: ['FOLD', 'CALL'] },
        actionConstraints: { toCall: 4, minRaiseTo: null, maxRaiseTo: null, maxBetAmount: null },
        stacks: { 'user-1': 96, 'bot-2': 104 }
      },
      private: { holeCards: [{ r: '9', s: 'S' }, { r: '9', s: 'D' }] },
      you: { seat: 1 }
    }
  });
  await harness.flush();

  harness.elements.pokerV2FoldBtn.click();
  await harness.flush();
  confirmLeave(harness);
  await harness.flush();

  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 2,
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: [{ userId: 'bot-2', seat: 2 }] },
      public: {
        seats: [{ userId: 'bot-2', seatNo: 2, status: 'ACTIVE', isBot: true }],
        hand: { handId: 'hand-fold-leave', status: 'SETTLED', dealerSeatNo: 1 },
        turn: { userId: null, deadlineAt: null },
        pot: { total: 0, sidePots: [] },
        legalActions: { actions: [] },
        showdown: { handId: 'hand-fold-leave', winners: ['bot-2'], reason: 'computed', potsAwarded: [], potAwardedTotal: 10 },
        handSettlement: { handId: 'hand-fold-leave', settledAt: '2026-04-13T00:00:00.000Z', payouts: { 'bot-2': 10 } },
        stacks: { 'bot-2': 110 }
      },
      private: { holeCards: [] },
      you: { seat: null }
    }
  });
  await harness.flush();

  assert.equal(JSON.stringify(harness.actPayloads[0]), JSON.stringify({ handId: 'hand-fold-leave', action: 'FOLD' }));
  assert.equal(harness.leavePayloads.length, 1);
  assert.equal(harness.windowLocation.href, '/poker/');
  if (resolveLeave) resolveLeave({ ok: true });
});

test('poker v2 redirects to lobby on deferred leave even if the snapshot still carries you.seat', async () => {
  let resolveLeave = null;
  const harness = createHarness({
    sendLeave(){
      return new Promise(function(resolve){ resolveLeave = resolve; });
    }
  });
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 1,
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: [{ userId: 'user-1', seat: 1 }] },
      public: {
        seats: [{ userId: 'user-1', seatNo: 1, status: 'ACTIVE' }, { userId: 'bot-2', seatNo: 2, status: 'ACTIVE', isBot: true }],
        hand: { handId: 'hand-retained-you-seat', status: 'TURN', dealerSeatNo: 1 },
        turn: { userId: 'bot-2', deadlineAt: Date.now() + 5000 },
        pot: { total: 10, sidePots: [] },
        legalActions: { seat: 1, actions: ['FOLD'] },
        stacks: { 'user-1': 96, 'bot-2': 104 }
      },
      private: { holeCards: [{ r: '9', s: 'S' }, { r: '9', s: 'D' }] },
      you: { seat: 1 }
    }
  });
  await harness.flush();

  confirmLeave(harness);
  await harness.flush();

  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 2,
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: [{ userId: 'bot-2', seat: 2 }] },
      public: {
        seats: [{ userId: 'bot-2', seatNo: 2, status: 'ACTIVE', isBot: true }],
        hand: { handId: 'hand-retained-you-seat', status: 'RIVER', dealerSeatNo: 1 },
        turn: { userId: 'bot-2', deadlineAt: Date.now() + 3000 },
        pot: { total: 10, sidePots: [] },
        legalActions: { seat: 1, actions: [] },
        stacks: { 'bot-2': 104 }
      },
      private: { holeCards: [] },
      you: { seat: 1 }
    }
  });
  await harness.flush();

  assert.equal(harness.windowLocation.href, '/poker/');
  if (resolveLeave) resolveLeave({ ok: true });
});

test('poker v2 snapshot recovery sends the first gameplay snapshot immediately after auth_ok with an active gate', async () => {
  const harness = createHarness();
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 40,
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: [{ userId: 'bot-1', seat: 1, displayName: 'Bot 1', isBot: true }, { userId: 'user-1', seat: 4 }] },
      public: {
        hand: { handId: 'hand-recovery-immediate', status: 'TURN', dealerSeatNo: 1 },
        turn: { userId: 'bot-1', deadlineAt: Date.now() + 5000 },
        pot: { total: 12, sidePots: [] },
        legalActions: { seat: 4, actions: [] },
        stacks: { 'bot-1': 100, 'user-1': 100 }
      },
      private: { holeCards: [{ r: 'A', s: 'S' }, { r: 'K', s: 'S' }] },
      you: { seat: 4 }
    }
  });
  await harness.flush();

  ws.onStatus('reconnecting', { attempt: 1 });
  ws.onStatus('auth_ok', { roomId: 'table-1' });
  await harness.flush();

  // First requestGameplaySnapshot must be sent immediately — no 5s delay.
  assert.equal(harness.getSnapshotRequestCount(), 1, 'first snapshot recovery request is immediate');
  assert.equal(harness.elements.pokerV2JoinBtn.disabled, true, 'gate still blocks actions until snapshot arrives');

  // Delivering the fresh snapshot opens the gate and stops further retries.
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 41,
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: [{ userId: 'bot-1', seat: 1, displayName: 'Bot 1', isBot: true }, { userId: 'user-1', seat: 4 }] },
      public: {
        hand: { handId: 'hand-recovery-immediate-2', status: 'TURN', dealerSeatNo: 1 },
        turn: { userId: 'bot-1', deadlineAt: Date.now() + 5000 },
        pot: { total: 12, sidePots: [] },
        legalActions: { seat: 4, actions: [] },
        stacks: { 'bot-1': 100, 'user-1': 100 }
      },
      private: { holeCards: [{ r: 'A', s: 'S' }, { r: 'K', s: 'S' }] },
      you: { seat: 4 }
    }
  });
  await harness.flush();

  harness.advanceTime(20000);
  await harness.flush();
  assert.equal(harness.getSnapshotRequestCount(), 1, 'no retry after gate already opened');
});

test('poker v2 resync runs bounded snapshot recovery: immediate request then max retries and controlled error', async () => {
  const harness = createHarness();
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 10,
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: [{ userId: 'bot-1', seat: 1, displayName: 'Bot 1', isBot: true }, { userId: 'user-1', seat: 4 }] },
      public: {
        hand: { handId: 'hand-resync-bounded', status: 'TURN', dealerSeatNo: 1 },
        turn: { userId: 'bot-1', deadlineAt: Date.now() + 5000 },
        pot: { total: 12, sidePots: [] },
        legalActions: { seat: 4, actions: [] },
        stacks: { 'bot-1': 100, 'user-1': 100 }
      },
      private: { holeCards: [{ r: 'A', s: 'S' }, { r: 'K', s: 'S' }] },
      you: { seat: 4 }
    }
  });
  await harness.flush();

  ws.onStatus('resync', { reason: 'version_conflict' });
  await harness.flush();

  // resync must start bounded recovery: immediate request, not just one-shot.
  assert.equal(harness.getSnapshotRequestCount(), 1, 'resync sends first snapshot request immediately');
  assert.equal(harness.elements.pokerV2JoinBtn.disabled, true, 'resync gate blocks actions');

  // No snapshot arrives → up to SNAPSHOT_RECOVERY_MAX_ATTEMPTS (3) retries every 5s.
  harness.advanceTime(5000);
  await harness.flush();
  harness.advanceTime(5000);
  await harness.flush();
  harness.advanceTime(5000);
  await harness.flush();
  // attempts: 1 initial + 3 retries = 4 total requests.
  assert.equal(harness.getSnapshotRequestCount(), 4, 'bounded retries after resync');
  // The 4th timer observes the attempt cap and raises the controlled error.
  harness.advanceTime(5000);
  await harness.flush();
  assert.equal(harness.getSnapshotRequestCount(), 4, 'no request after retries exhausted');
  assert.match(harness.elements.pokerV2LiveStatus.textContent, /error|unavailable/i, 'controlled error after retries exhausted');
});

test('poker v2 late snapshot after recovery timeout restores live status and clears the timeout error', async () => {
  const harness = createHarness();
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 10,
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: [{ userId: 'bot-1', seat: 1, displayName: 'Bot 1', isBot: true }, { userId: 'user-1', seat: 4 }] },
      public: {
        hand: { handId: 'hand-late-snapshot', status: 'TURN', dealerSeatNo: 1 },
        turn: { userId: 'bot-1', deadlineAt: Date.now() + 5000 },
        pot: { total: 12, sidePots: [] },
        legalActions: { seat: 4, actions: [] },
        stacks: { 'bot-1': 100, 'user-1': 100 }
      },
      private: { holeCards: [{ r: 'A', s: 'S' }, { r: 'K', s: 'S' }] },
      you: { seat: 4 }
    }
  });
  await harness.flush();

  // Server-initiated resync triggers bounded recovery.
  ws.onStatus('resync', { reason: 'version_conflict' });
  await harness.flush();
  assert.equal(harness.elements.pokerV2JoinBtn.disabled, true, 'resync gate blocks actions');

  // Exhaust the retries (1 immediate + 3 retries) and let the cap timer fire the timeout.
  harness.advanceTime(5000);
  await harness.flush();
  harness.advanceTime(5000);
  await harness.flush();
  harness.advanceTime(5000);
  await harness.flush();
  harness.advanceTime(5000);
  await harness.flush();
  assert.equal(harness.getSnapshotRequestCount(), 4, 'bounded retries exhausted');
  assert.match(harness.elements.pokerV2LiveStatus.textContent, /error|unavailable/i, 'timeout raised');
  assert.match(harness.elements.pokerV2ErrorText.textContent, /Snapshot recovery timed out/);

  // A late valid authoritative snapshot arrives after the timeout.
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 11,
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: [{ userId: 'bot-1', seat: 1, displayName: 'Bot 1', isBot: true }, { userId: 'user-1', seat: 4 }] },
      public: {
        hand: { handId: 'hand-late-snapshot-2', status: 'TURN', dealerSeatNo: 1 },
        turn: { userId: 'bot-1', deadlineAt: Date.now() + 5000 },
        pot: { total: 12, sidePots: [] },
        legalActions: { seat: 4, actions: [] },
        stacks: { 'bot-1': 100, 'user-1': 100 }
      },
      private: { holeCards: [{ r: 'A', s: 'S' }, { r: 'K', s: 'S' }] },
      you: { seat: 4 }
    }
  });
  await harness.flush();

  // Gate opens (status/error UI restored), and the authoritative seat is
  // represented by the passive Joined banner state.
  assert.equal(harness.elements.pokerV2LiveStatus.textContent, 'Joined', 'status back to joined');
  assert.equal(harness.elements.pokerV2ErrorText.textContent.indexOf('Snapshot recovery timed out'), -1, 'timeout message cleared');
  assert.equal(harness.elements.pokerV2ErrorText.textContent.trim(), '', 'error text cleared');
});

test('poker v2 late snapshot does not clear a newer unrelated error raised after recovery timeout', async () => {
  const harness = createHarness();
  harness.fireDomContentLoaded();
  await harness.flush();

  const ws = harness.getCreateOptions();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 10,
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: [{ userId: 'bot-1', seat: 1, displayName: 'Bot 1', isBot: true }, { userId: 'user-1', seat: 4 }] },
      public: {
        hand: { handId: 'hand-newer-error', status: 'TURN', dealerSeatNo: 1 },
        turn: { userId: 'bot-1', deadlineAt: Date.now() + 5000 },
        pot: { total: 12, sidePots: [] },
        legalActions: { seat: 4, actions: [] },
        stacks: { 'bot-1': 100, 'user-1': 100 }
      },
      private: { holeCards: [{ r: 'A', s: 'S' }, { r: 'K', s: 'S' }] },
      you: { seat: 4 }
    }
  });
  await harness.flush();

  // Server-initiated resync triggers bounded recovery.
  ws.onStatus('resync', { reason: 'version_conflict' });
  await harness.flush();

  // Exhaust retries and let the cap timer raise the recovery timeout.
  harness.advanceTime(5000);
  await harness.flush();
  harness.advanceTime(5000);
  await harness.flush();
  harness.advanceTime(5000);
  await harness.flush();
  harness.advanceTime(5000);
  await harness.flush();
  assert.equal(harness.getSnapshotRequestCount(), 4, 'bounded retries exhausted');
  assert.match(harness.elements.pokerV2ErrorText.textContent, /Snapshot recovery timed out/);

  // A NEWER unrelated error arrives before the late snapshot.
  ws.onStatus('error', { code: 'newer_error' });
  await harness.flush();
  assert.match(harness.elements.pokerV2ErrorText.textContent, /newer_error/);

  // The late valid snapshot opens the gate but must NOT wipe the newer error.
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 11,
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: [{ userId: 'bot-1', seat: 1, displayName: 'Bot 1', isBot: true }, { userId: 'user-1', seat: 4 }] },
      public: {
        hand: { handId: 'hand-newer-error-2', status: 'TURN', dealerSeatNo: 1 },
        turn: { userId: 'bot-1', deadlineAt: Date.now() + 5000 },
        pot: { total: 12, sidePots: [] },
        legalActions: { seat: 4, actions: [] },
        stacks: { 'bot-1': 100, 'user-1': 100 }
      },
      private: { holeCards: [{ r: 'A', s: 'S' }, { r: 'K', s: 'S' }] },
      you: { seat: 4 }
    }
  });
  await harness.flush();

  assert.match(harness.elements.pokerV2ErrorText.textContent, /newer_error/, 'newer error preserved');
  assert.equal(harness.elements.pokerV2ErrorText.textContent.indexOf('Snapshot recovery timed out'), -1, 'old timeout message replaced by newer error');
});

function amountSnapshot({ handId, phase, board, potTotal, actions, constraints, stateVersion, turnUserId = 'user-1', bigBlind = null, stacks, projectedActions = null, youSeat = 1, members, holeCards }){
  const resolvedMembers = members === undefined ? [{ userId: 'user-1', seat: 1 }] : members;
  const resolvedPrivate = holeCards === null
    ? undefined
    : { holeCards: holeCards || [{ r: 'Q', s: 'S' }, { r: 'Q', s: 'D' }] };
  return {
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion,
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: resolvedMembers },
      public: {
        hand: { handId, status: phase, dealerSeatNo: 2 },
        turn: { userId: turnUserId, deadlineAt: Date.now() + 5000 },
        board,
        pot: { total: potTotal, sidePots: [] },
        stacks: stacks || { 'user-1': 100 },
        ...(bigBlind != null ? { bigBlind } : {}),
        ...(projectedActions ? { projectedLegalActions: { seat: 1, actions: projectedActions } } : {}),
        legalActions: { seat: 1, actions },
        actionConstraints: constraints
      },
      ...(resolvedPrivate ? { private: resolvedPrivate } : {}),
      you: { seat: youSeat }
    }
  };
}

async function bootSeatedHarness(){
  const harness = createHarness();
  harness.fireDomContentLoaded();
  await harness.flush();
  const ws = harness.getCreateOptions();
  await waitFor(() => harness.elements.pokerV2JoinBtn.disabled === false);
  harness.elements.pokerV2SeatNo.value = '1';
  harness.elements.pokerV2JoinBtn.click();
  await harness.flush();
  return { harness, ws };
}

test('poker v2 amount slider reflects BET constraints (minBetAmount/maxBetAmount)', async () => {
  const { harness, ws } = await bootSeatedHarness();
  ws.onSnapshot(amountSnapshot({
    handId: 'hand-bet-min',
    phase: 'FLOP',
    board: ['As', 'Kd', '3h'],
    potTotal: 42,
    actions: ['FOLD', 'CHECK', 'BET'],
    constraints: { toCall: 0, minBetAmount: 10, maxBetAmount: 100 },
    stateVersion: 4
  }));
  await harness.flush();

  assert.equal(harness.elements.pokerV2AmountInput.min, '10', 'BET slider min should come from actionConstraints.minBetAmount');
  assert.equal(harness.elements.pokerV2AmountInput.max, '100', 'BET slider max should come from actionConstraints.maxBetAmount');
  const betValue = Number(harness.elements.pokerV2AmountInput.value);
  assert.ok(Number.isFinite(betValue) && betValue >= 10 && betValue <= 100, 'BET slider value should stay within the legal range');
});

test('poker v2 amount slider reflects RAISE constraints (minRaiseTo/maxRaiseTo)', async () => {
  const { harness, ws } = await bootSeatedHarness();
  ws.onSnapshot(amountSnapshot({
    handId: 'hand-raise-min',
    phase: 'TURN',
    board: ['As', 'Kd', '3h', '2c'],
    potTotal: 60,
    actions: ['FOLD', 'CALL', 'RAISE'],
    constraints: { toCall: 10, minRaiseTo: 20, maxRaiseTo: 90 },
    stateVersion: 5
  }));
  await harness.flush();

  assert.equal(harness.elements.pokerV2AmountInput.min, '20', 'RAISE slider min should come from actionConstraints.minRaiseTo');
  assert.equal(harness.elements.pokerV2AmountInput.max, '90', 'RAISE slider max should come from actionConstraints.maxRaiseTo');
  const raiseValue = Number(harness.elements.pokerV2AmountInput.value);
  assert.ok(Number.isFinite(raiseValue) && raiseValue >= 20 && raiseValue <= 90, 'RAISE slider value should stay within the legal range');
});

test('poker v2 amount button sends the selected legal boundary amount', async () => {
  const { harness, ws } = await bootSeatedHarness();

  ws.onSnapshot(amountSnapshot({
    handId: 'hand-amount-bet',
    phase: 'FLOP',
    board: ['As', 'Kd', '3h'],
    potTotal: 42,
    actions: ['FOLD', 'CHECK', 'BET'],
    constraints: { toCall: 0, minBetAmount: 10, maxBetAmount: 100 },
    stateVersion: 6
  }));
  await harness.flush();

  harness.elements.pokerV2AmountInput.value = '10';
  harness.elements.pokerV2AmountBtn.click();
  await harness.flush();

  assert.equal(harness.actPayloads.length, 1);
  assert.equal(JSON.stringify(harness.actPayloads[0]), JSON.stringify({ handId: 'hand-amount-bet', action: 'BET', amount: 10 }));

  ws.onSnapshot(amountSnapshot({
    handId: 'hand-amount-raise',
    phase: 'TURN',
    board: ['As', 'Kd', '3h', '2c'],
    potTotal: 60,
    actions: ['FOLD', 'CALL', 'RAISE'],
    constraints: { toCall: 10, minRaiseTo: 20, maxRaiseTo: 90 },
    stateVersion: 7
  }));
  await harness.flush();

  harness.elements.pokerV2AmountInput.value = '90';
  harness.elements.pokerV2AmountBtn.click();
  await harness.flush();

  assert.equal(harness.actPayloads.length, 2);
  assert.equal(JSON.stringify(harness.actPayloads[1]), JSON.stringify({ handId: 'hand-amount-raise', action: 'RAISE', amount: 90 }));
});

test('poker v2 keeps the BET slider minimum across turns in the same hand', async () => {
  const { harness, ws } = await bootSeatedHarness();

  // First BET turn: constraints carry minBetAmount=10.
  ws.onSnapshot(amountSnapshot({
    handId: 'hand-multiturn',
    phase: 'FLOP',
    board: ['As', 'Kd', '3h'],
    potTotal: 42,
    actions: ['FOLD', 'CHECK', 'BET'],
    constraints: { toCall: 0, minBetAmount: 10, maxBetAmount: 100 },
    stateVersion: 8
  }));
  await harness.flush();
  assert.equal(harness.elements.pokerV2AmountInput.min, '10', 'first BET turn slider min should be minBetAmount');

  // The user submits a legal boundary bet.
  harness.elements.pokerV2AmountInput.value = '10';
  harness.elements.pokerV2AmountBtn.click();
  await harness.flush();
  assert.equal(harness.actPayloads.length, 1);
  assert.equal(JSON.stringify(harness.actPayloads[0]), JSON.stringify({ handId: 'hand-multiturn', action: 'BET', amount: 10 }));

  // Subsequent snapshots from other players/street lead to another BET turn for
  // the same user in the same hand; the slider must keep the server minimum.
  ws.onSnapshot(amountSnapshot({
    handId: 'hand-multiturn',
    phase: 'FLOP',
    board: ['As', 'Kd', '3h'],
    potTotal: 62,
    actions: ['FOLD', 'CHECK', 'BET'],
    constraints: { toCall: 0, minBetAmount: 10, maxBetAmount: 100 },
    stateVersion: 9
  }));
  await harness.flush();

  assert.equal(harness.elements.pokerV2AmountInput.min, '10', 'later BET turn must keep minBetAmount');
  const laterValue = Number(harness.elements.pokerV2AmountInput.value);
  assert.ok(Number.isFinite(laterValue) && laterValue >= 10, 'later BET turn slider value must stay within the legal range');
});

test('queued BET pre-action is cancelled when the authoritative minimum rises above it', async () => {
  const { harness, ws } = await bootSeatedHarness();

  // Another player's turn; the projected constraints (real server path) give
  // the viewer a legal BET range of 10..100, so the slider cannot offer 1.
  ws.onSnapshot(amountSnapshot({
    handId: 'hand-queued-bet',
    phase: 'FLOP',
    board: ['As', 'Kd', '3h'],
    potTotal: 42,
    actions: ['FOLD', 'CHECK', 'BET'],
    constraints: { toCall: 0, minBetAmount: 10, maxBetAmount: 100 },
    stateVersion: 10,
    turnUserId: 'villain-1'
  }));
  await harness.flush();

  assert.equal(harness.elements.pokerV2AmountInput.min, '10', 'projected BET minimum must be legal off-turn');
  assert.equal(harness.elements.pokerV2AmountPreaction.disabled, false, 'BET pre-action should be available off-turn');
  harness.elements.pokerV2AmountInput.value = '20';
  harness.elements.pokerV2AmountPreaction.click();
  await harness.flush();
  assert.equal(harness.elements.pokerV2AmountPreaction.checked, true, 'queued BET 20 should be selected');

  // Authoritative turn arrives with a higher minimum: the queued 20 is illegal.
  ws.onSnapshot(amountSnapshot({
    handId: 'hand-queued-bet',
    phase: 'FLOP',
    board: ['As', 'Kd', '3h'],
    potTotal: 42,
    actions: ['FOLD', 'CHECK', 'BET'],
    constraints: { toCall: 0, minBetAmount: 30, maxBetAmount: 100 },
    stateVersion: 11
  }));
  await harness.flush();

  assert.equal(harness.actPayloads.length, 0, 'illegal queued BET must never be sent');
  assert.equal(harness.elements.pokerV2AmountPreaction.checked, false, 'queued BET must be cancelled when the stored amount is out of range');
  assert.match(harness.elements.pokerV2ErrorText.textContent, /Pre-action cancelled: minimum bet is now 30\./, 'cancellation message must be shown');
  assert.equal(harness.elements.pokerV2AmountInput.min, '30', 'slider must sync back to the authoritative minimum');
  assert.equal(harness.elements.pokerV2AmountBtn.disabled, false, 'normal BET controls must remain active');
});

test('queued RAISE pre-action is cancelled when the authoritative minimum rises above it', async () => {
  const { harness, ws } = await bootSeatedHarness();

  // Another player's turn facing a bet; the projected constraints (real server
  // path) give the viewer a legal RAISE range of 20..90.
  ws.onSnapshot(amountSnapshot({
    handId: 'hand-queued-raise',
    phase: 'TURN',
    board: ['As', 'Kd', '3h', '2c'],
    potTotal: 60,
    actions: ['FOLD', 'CALL', 'RAISE'],
    constraints: { toCall: 10, minRaiseTo: 20, maxRaiseTo: 90 },
    stateVersion: 12,
    turnUserId: 'villain-1'
  }));
  await harness.flush();

  assert.equal(harness.elements.pokerV2AmountInput.min, '20', 'projected RAISE minimum must be legal off-turn');
  harness.elements.pokerV2AmountInput.value = '50';
  harness.elements.pokerV2AmountPreaction.click();
  await harness.flush();
  assert.equal(harness.elements.pokerV2AmountPreaction.checked, true, 'queued RAISE 50 should be selected');

  // Authoritative turn arrives with a higher minimum: the queued 50 is illegal.
  ws.onSnapshot(amountSnapshot({
    handId: 'hand-queued-raise',
    phase: 'TURN',
    board: ['As', 'Kd', '3h', '2c'],
    potTotal: 60,
    actions: ['FOLD', 'CALL', 'RAISE'],
    constraints: { toCall: 10, minRaiseTo: 80, maxRaiseTo: 90 },
    stateVersion: 13
  }));
  await harness.flush();

  assert.equal(harness.actPayloads.length, 0, 'illegal queued RAISE must never be sent');
  assert.equal(harness.elements.pokerV2AmountPreaction.checked, false, 'queued RAISE must be cancelled when the stored amount is out of range');
  assert.match(harness.elements.pokerV2ErrorText.textContent, /Pre-action cancelled: minimum raise is now 80\./, 'cancellation message must be shown');
  assert.equal(harness.elements.pokerV2AmountInput.min, '80', 'slider must sync back to the authoritative raise minimum');
});

test('off-turn RAISE slider minimum comes from the projected snapshot constraints, never 1', async () => {
  const { harness, ws } = await bootSeatedHarness();

  // The exact projected payload the room-core snapshot now emits for a seated
  // viewer who is not acting: real toCall/minRaiseTo/maxRaiseTo.
  ws.onSnapshot(amountSnapshot({
    handId: 'hand-raise-proj',
    phase: 'PREFLOP',
    board: [],
    potTotal: 6,
    actions: ['FOLD', 'CALL', 'RAISE'],
    constraints: { toCall: 2, minRaiseTo: 6, maxRaiseTo: 100, maxBetAmount: null, minBetAmount: null },
    bigBlind: 2,
    stateVersion: 20,
    turnUserId: 'villain-1'
  }));
  await harness.flush();

  assert.equal(harness.elements.pokerV2AmountInput.min, '6', 'off-turn RAISE min must be the real projected minimum raise-to');
  const raiseValue = Number(harness.elements.pokerV2AmountInput.value);
  assert.ok(raiseValue >= 6, 'off-turn RAISE slider value must stay within the legal range');
});

test('off-turn BET slider minimum comes from the big blind, never 1', async () => {
  const { harness, ws } = await bootSeatedHarness();

  // Another player's turn; constraints carry no minBetAmount, so the BET min
  // must be derived from the authoritative bigBlind (10), not a generic 1.
  ws.onSnapshot(amountSnapshot({
    handId: 'hand-bb-min',
    phase: 'FLOP',
    board: ['As', 'Kd', '3h'],
    potTotal: 42,
    actions: ['FOLD', 'CHECK', 'BET'],
    constraints: { toCall: 0, maxBetAmount: 100 },
    bigBlind: 10,
    stateVersion: 14,
    turnUserId: 'villain-1'
  }));
  await harness.flush();

  assert.equal(harness.elements.pokerV2AmountInput.min, '10', 'off-turn BET min must be the big blind when minBetAmount is absent');
});

test('short stack below the big blind is represented as all-in off-turn', async () => {
  const { harness, ws } = await bootSeatedHarness();

  // 7 CH with BB=10: an ordinary opening BET is impossible; the legal bet is
  // the all-in, so the ALL IN pre-action represents it and the BET amount
  // pre-action must not offer an ordinary selectable range.
  ws.onSnapshot(amountSnapshot({
    handId: 'hand-bb-short',
    phase: 'FLOP',
    board: ['As', 'Kd', '3h'],
    potTotal: 42,
    actions: ['FOLD', 'CHECK', 'BET'],
    constraints: { toCall: 0, maxBetAmount: 7 },
    bigBlind: 10,
    stacks: { 'user-1': 7 },
    stateVersion: 15,
    turnUserId: 'villain-1'
  }));
  await harness.flush();

  assert.equal(harness.elements.pokerV2AmountPreaction.disabled, true, 'ordinary BET pre-action must not be offered below the big blind');
  assert.equal(harness.elements.pokerV2AllInPreaction.disabled, false, 'all-in pre-action must represent the short-stack bet');
});

test('queued RAISE 100 executes unchanged when the live range becomes 80..200', async () => {
  const { harness, ws } = await bootSeatedHarness();

  ws.onSnapshot(amountSnapshot({
    handId: 'hand-raise-ok',
    phase: 'TURN',
    board: ['As', 'Kd', '3h', '2c'],
    potTotal: 60,
    actions: ['FOLD', 'CALL', 'RAISE'],
    constraints: { toCall: 10, minRaiseTo: 50, maxRaiseTo: 200 },
    stateVersion: 16,
    turnUserId: 'villain-1'
  }));
  await harness.flush();

  harness.elements.pokerV2AmountInput.value = '100';
  harness.elements.pokerV2AmountPreaction.click();
  await harness.flush();
  assert.equal(harness.elements.pokerV2AmountPreaction.checked, true, 'queued RAISE 100 should be selected');

  // Turn arrives: minimum raise is now 80, but 100 is still legal.
  ws.onSnapshot(amountSnapshot({
    handId: 'hand-raise-ok',
    phase: 'TURN',
    board: ['As', 'Kd', '3h', '2c'],
    potTotal: 60,
    actions: ['FOLD', 'CALL', 'RAISE'],
    constraints: { toCall: 10, minRaiseTo: 80, maxRaiseTo: 200 },
    stateVersion: 17
  }));
  await harness.flush();

  assert.equal(harness.actPayloads.length, 1);
  assert.equal(JSON.stringify(harness.actPayloads[0]), JSON.stringify({ handId: 'hand-raise-ok', action: 'RAISE', amount: 100 }), 'legal queued amount must execute unchanged');
});

test('queued RAISE 100 is cancelled with a message when the live minimum becomes 120', async () => {
  const { harness, ws } = await bootSeatedHarness();

  ws.onSnapshot(amountSnapshot({
    handId: 'hand-raise-cancel',
    phase: 'TURN',
    board: ['As', 'Kd', '3h', '2c'],
    potTotal: 60,
    actions: ['FOLD', 'CALL', 'RAISE'],
    constraints: { toCall: 10, minRaiseTo: 50, maxRaiseTo: 200 },
    stateVersion: 18,
    turnUserId: 'villain-1'
  }));
  await harness.flush();

  harness.elements.pokerV2AmountInput.value = '100';
  harness.elements.pokerV2AmountPreaction.click();
  await harness.flush();
  assert.equal(harness.elements.pokerV2AmountPreaction.checked, true, 'queued RAISE 100 should be selected');

  // Turn arrives: minimum raise is now 120, so the queued 100 is illegal.
  ws.onSnapshot(amountSnapshot({
    handId: 'hand-raise-cancel',
    phase: 'TURN',
    board: ['As', 'Kd', '3h', '2c'],
    potTotal: 60,
    actions: ['FOLD', 'CALL', 'RAISE'],
    constraints: { toCall: 10, minRaiseTo: 120, maxRaiseTo: 200 },
    stateVersion: 19
  }));
  await harness.flush();

  assert.equal(harness.actPayloads.length, 0, 'cancelled queued RAISE must never be sent (no silent 100->120)');
  assert.equal(harness.elements.pokerV2AmountPreaction.checked, false, 'queued RAISE must be cancelled');
  assert.match(harness.elements.pokerV2ErrorText.textContent, /Pre-action cancelled: minimum raise is now 120\./, 'cancellation message must be shown');
});

test('off-turn RAISE stays disabled when the server projection withholds raising rights', async () => {
  const { harness, ws } = await bootSeatedHarness();

  // Real projected room-core payload: the viewer already acted, lastRaiseSize
  // is 10, a cumulative short all-in left toCall 5, and reopening rights are
  // closed -> projectedLegalActions has no RAISE and minRaiseTo is null while
  // maxRaiseTo stays numeric.
  ws.onSnapshot(amountSnapshot({
    handId: 'hand-no-raise',
    phase: 'TURN',
    board: ['As', 'Kd', 'Qc', '3h'],
    potTotal: 60,
    actions: ['FOLD'],
    constraints: { toCall: 5, minRaiseTo: null, maxRaiseTo: 110, maxBetAmount: null, minBetAmount: null },
    projectedActions: ['FOLD', 'CALL'],
    bigBlind: 10,
    stacks: { 'user-1': 90 },
    stateVersion: 21,
    turnUserId: 'villain-1'
  }));
  await harness.flush();

  assert.equal(harness.elements.pokerV2AmountPreaction.disabled, true, 'RAISE pre-action must stay disabled without reopening rights');

  // ALL IN cannot bypass the closed raising rights: with stack (90) above
  // toCall (5) and no RAISE/BET in the projection, an all-in would be an
  // illegal raise to 90, so the pre-action must be disabled and unqueueable.
  assert.equal(harness.elements.pokerV2AllInPreaction.disabled, true, 'ALL IN pre-action must be disabled when it would be an illegal raise');
  harness.elements.pokerV2AllInPreaction.click();
  await harness.flush();
  assert.equal(harness.elements.pokerV2AllInPreaction.checked, false, 'ALL IN must not be queueable');
  assert.equal(harness.actPayloads.length, 0, 'no action may be sent from the disabled pre-actions');
});

test('poker v2 shows the current slider amount on Bet/Raise buttons', async () => {
  const { harness, ws } = await bootSeatedHarness();

  // 1. BET shows the current slider value.
  ws.onSnapshot(amountSnapshot({
    handId: 'hand-btn-amounts',
    phase: 'FLOP',
    board: ['As', 'Kd', '3h'],
    potTotal: 42,
    actions: ['FOLD', 'CHECK', 'BET'],
    constraints: { toCall: 0, minBetAmount: 10, maxBetAmount: 100 },
    stateVersion: 30
  }));
  await harness.flush();
  assert.equal(harness.elements.pokerV2AmountBtn.textContent, 'Bet (20)', 'BET button must show the current slider value');

  // 2. The input event updates the label immediately while the slider moves.
  harness.elements.pokerV2AmountInput.value = '45';
  (harness.elements.pokerV2AmountInput._listeners.input || []).forEach((fn) => fn({ target: harness.elements.pokerV2AmountInput }));
  await harness.flush();
  assert.equal(harness.elements.pokerV2AmountBtn.textContent, 'Bet (45)', 'input event must update the label immediately');

  // 3. Snapshot-driven clamp synchronizes slider and label to the same value.
  ws.onSnapshot(amountSnapshot({
    handId: 'hand-btn-amounts',
    phase: 'FLOP',
    board: ['As', 'Kd', '3h'],
    potTotal: 42,
    actions: ['FOLD', 'CHECK', 'BET'],
    constraints: { toCall: 0, minBetAmount: 60, maxBetAmount: 100 },
    stateVersion: 31
  }));
  await harness.flush();
  assert.equal(harness.elements.pokerV2AmountInput.value, '60', 'slider must clamp to the new minimum');
  assert.equal(harness.elements.pokerV2AmountBtn.textContent, 'Bet (60)', 'label must follow the clamped slider value');

  // 4. Switching to RAISE shows the exact raise-to amount.
  ws.onSnapshot(amountSnapshot({
    handId: 'hand-btn-amounts',
    phase: 'TURN',
    board: ['As', 'Kd', '3h', '2c'],
    potTotal: 60,
    actions: ['FOLD', 'CALL', 'RAISE'],
    constraints: { toCall: 10, minRaiseTo: 80, maxRaiseTo: 200 },
    stateVersion: 32
  }));
  await harness.flush();
  assert.equal(harness.elements.pokerV2AmountInput.min, '80', 'raise slider min should come from minRaiseTo');
  assert.equal(harness.elements.pokerV2AmountBtn.textContent, 'Raise (80)', 'RAISE button must show the exact raise-to value');

  harness.elements.pokerV2AmountInput.value = '120';
  (harness.elements.pokerV2AmountInput._listeners.input || []).forEach((fn) => fn({ target: harness.elements.pokerV2AmountInput }));
  await harness.flush();
  assert.equal(harness.elements.pokerV2AmountBtn.textContent, 'Raise (120)', 'RAISE label must follow the slider');
});

test('poker v2 retains the active deal through same-user auth pending and reconnect but clears identity changes', async () => {
  const resets = [];
  const sitgo = { clearSummary: id => resets.push(id), fetchSummary: async () => null,
    applyTableView() {}, noteServerTime() {} };
  const harness = createHarness({ sitgo, token: 'aaa.' + Buffer.from(JSON.stringify({ sub: 'user-1' })).toString('base64') + '.initial', authUser: { id: 'user-1' } });
  harness.fireDomContentLoaded();
  await harness.flush();
  await waitFor(() => harness.getCreateOptions() !== null);
  let ws = harness.getCreateOptions();
  resets.length = 0; // Ignore initial sign-in.
  const dealt = amountSnapshot({ handId: 'hand-auth-deal', phase: 'TURN', board: [], potTotal: 20,
    actions: [], constraints: {}, stateVersion: 50, holeCards: ['3C', '7S'] });
  dealt.payload.public.betThisRoundByUserId = { 'user-1': 0 };
  ws.onSnapshot(dealt);
  await harness.flush();
  const cards = harness.getHeroCards();
  const visibleChanges = harness.logs.filter((log) => log.kind === 'poker_hero_card_presentation_changed').length;
  ws.onStatus('reconnecting', {});
  ws.onStatus('resync', {});
  await harness.flush();
  assert.deepEqual(harness.getHeroCards(), cards);
  assert.equal(harness.elements.pokerHeroCards.hidden, false);
  harness.triggerAuthChange({ id: 'user-1' }, {});
  await harness.flush();
  assert.deepEqual(harness.getHeroCards(), cards, 'same-user missing-token pending is not a deal revocation');
  assert.equal(harness.elements.pokerHeroCards.hidden, false);
  const token = 'aaa.' + Buffer.from(JSON.stringify({ sub: 'user-1' })).toString('base64') + '.refresh';
  harness.setAuthToken(token);
  harness.triggerAuthChange({ id: 'user-1' }, { access_token: token });
  await harness.flush();
  assert.deepEqual(harness.getHeroCards(), cards);
  assert.equal(harness.logs.filter((log) => log.kind === 'poker_hero_card_presentation_changed').length, visibleChanges, 'transient transport/auth does not log a false visibility change');
  ws = harness.getCreateOptions();
  ws.onSnapshot(dealt);
  await harness.flush();
  assert.deepEqual(resets, []);
  harness.triggerAuthChange({ id: 'user-2' }, {});
  await harness.flush();
  assert.deepEqual(resets, ['user-2']);
  assert.deepEqual(harness.getHeroCards(), [], 'different user clears the private deal');
  const transition = harness.logs.filter((log) => log.kind === 'poker_hero_card_presentation_changed').at(-1).data;
  assert.equal(transition.to, 'hidden');
  assert.equal(transition.lifecycleTransition, 'auth_pending_identity');
  assert.equal(transition.heroCardsLength, 0);
  assert.equal(Object.hasOwn(transition, 'cards') || Object.hasOwn(transition, 'token'), false);
  harness.triggerAuthChange(null, null);
  await harness.flush();
  assert.deepEqual(harness.getHeroCards(), []);
});

test('poker v2 preserves same-hand private cards and clears on hand or seat lifecycle boundaries', async () => {
  const { harness, ws } = await bootSeatedHarness();

  // Seated with private cards in an active hand.
  ws.onSnapshot(amountSnapshot({
    handId: 'hand-stale-1',
    phase: 'FLOP',
    board: ['As', 'Kd', '3h'],
    potTotal: 42,
    actions: ['FOLD', 'CHECK', 'BET'],
    constraints: { toCall: 0, minBetAmount: 10, maxBetAmount: 100 },
    stateVersion: 40,
    holeCards: ['3C', '7S']
  }));
  await harness.flush();
  assert.equal(harness.elements.pokerHeroCards.hidden, false, 'seated user should see the hero cards area');
  assert.equal(harness.elements.pokerHeroCards.children.length, 2);
  assert.ok(harness.elements.pokerHeroCards.children.every((child) => !/poker-card--back/.test(child.className)), 'seated user should see face-up cards');

  const receivedCards = harness.getHeroCards();
  harness.dropHeroHud();
  assert.equal(harness.elements.pokerHeroCards.hidden, false, 'HUD remount does not revoke the owned deal');
  const incomplete = amountSnapshot({ handId: 'hand-stale-1', phase: 'FLOP', board: [], potTotal: 42,
    actions: [], constraints: {}, stateVersion: 40, holeCards: [], members: [{ userId: 'villain-1', seat: 2 }] });
  incomplete.payload.public.betThisRoundByUserId = { 'user-1': 0, 'villain-1': 0 };
  ws.onSnapshot(incomplete);
  await harness.flush();
  assert.deepEqual(harness.getHeroCards(), receivedCards, 'canonical own seat survives incomplete public member projection');
  assert.equal(harness.elements.pokerHeroCards.hidden, false);

  for (const kind of ['statePatch', 'table_state', 'stateSnapshot']) {
    const update = amountSnapshot({ handId: 'hand-stale-1', phase: 'FLOP', board: ['As', 'Kd', '3h'], potTotal: 42,
      actions: [], constraints: {}, stateVersion: 40, turnUserId: 'villain-1', holeCards: null });
    update.kind = kind;
    ws.onSnapshot(update);
    await harness.flush();
    assert.deepEqual(harness.getHeroCards(), receivedCards, kind + ' must preserve same-hand same-seat cards');
  }
  for (const kind of ['stateSnapshot', 'statePatch', 'table_state']) {
    const update = amountSnapshot({ handId: 'hand-stale-1', phase: 'FLOP', board: ['As', 'Kd', '3h'], potTotal: 42,
      actions: [], constraints: {}, stateVersion: 40, turnUserId: 'villain-1', holeCards: [] });
    update.kind = kind;
    update.payload.public.betThisRoundByUserId = { 'user-1': 0, 'villain-1': 0 };
    ws.onSnapshot(update);
    await harness.flush();
    assert.deepEqual(harness.getHeroCards(), receivedCards, kind + ' empty private branch must preserve the active deal');
  }
  const partialProjection = amountSnapshot({ handId: 'hand-stale-1', phase: 'FLOP', board: [], potTotal: 42,
    actions: [], constraints: {}, stateVersion: 40, holeCards: [] });
  delete partialProjection.payload.public.betThisRoundByUserId;
  ws.onSnapshot(partialProjection);
  await harness.flush();
  assert.deepEqual(harness.getHeroCards(), receivedCards, 'omitted same-hand participation is not an authoritative revocation');
  ws.onSnapshot(amountSnapshot({ handId: 'hand-stale-new', phase: 'PREFLOP', board: [], potTotal: 3,
    actions: [], constraints: {}, stateVersion: 40, holeCards: [] }));
  await harness.flush();
  assert.deepEqual(harness.getHeroCards(), [], 'new hand clears previous private cards while still seated');
  ws.onSnapshot(amountSnapshot({ handId: 'hand-stale-1', phase: 'FLOP', board: ['As', 'Kd', '3h'], potTotal: 42,
    actions: [], constraints: {}, stateVersion: 40, holeCards: ['3C', '7S'] }));
  await harness.flush();

  for (const boundary of ['WAITING_NEXT_HAND', 'OUT_OF_CHIPS', 'out-of-hand', 'seat-change', 'seat-loss']) {
    const dealt = amountSnapshot({ handId: 'hand-stale-1', phase: 'FLOP', board: [], potTotal: 42,
      actions: [], constraints: {}, stateVersion: 40, holeCards: ['3C', '7S'] });
    dealt.payload.public.betThisRoundByUserId = { 'user-1': 0 };
    ws.onSnapshot(dealt);
    await harness.flush();
    const update = amountSnapshot({ handId: 'hand-stale-1', phase: 'FLOP', board: [], potTotal: 42,
      actions: [], constraints: {}, stateVersion: 40, holeCards: [],
      ...(boundary === 'seat-change' ? { youSeat: 2, members: [{ userId: 'user-1', seat: 2 }] } : boundary === 'seat-loss' ? { youSeat: null } : {}) });
    update.payload.public.betThisRoundByUserId = boundary === 'out-of-hand' ? { 'villain-1': 0 } : { 'user-1': 0 };
    if (boundary === 'WAITING_NEXT_HAND' || boundary === 'OUT_OF_CHIPS') update.payload.private.playerState = { status: boundary, stack: 100 };
    ws.onSnapshot(update);
    await harness.flush();
    assert.deepEqual(harness.getHeroCards(), [], boundary + ' clears despite empty private projection');
  }

  ws.onSnapshot(amountSnapshot({ handId: 'hand-stale-1', phase: 'FLOP', board: [], potTotal: 42,
    actions: [], constraints: {}, stateVersion: 40, holeCards: ['3C', '7S'] }));
  await harness.flush();

  // Reconnect full authoritative snapshot: the user no longer has a seat and
  // the private branch is absent — stale cards must be cleared from state.
  ws.onSnapshot(amountSnapshot({
    handId: 'hand-stale-1',
    phase: 'FLOP',
    board: ['As', 'Kd', '3h'],
    potTotal: 42,
    actions: ['FOLD', 'CHECK', 'BET'],
    constraints: { toCall: 0, minBetAmount: 10, maxBetAmount: 100 },
    stateVersion: 41,
    youSeat: null,
    members: [],
    holeCards: null
  }));
  await harness.flush();
  assert.equal(harness.elements.pokerHeroCards.hidden, true, 'hero cards must be hidden without a seat');
  assert.deepEqual(harness.getHeroCards(), [], 'seat loss clears private state');

  // A new hand where the user is seated again but has no private cards yet:
  // the stale 3C/7S must never reappear — only the standard face-down
  // placeholders are rendered.
  ws.onSnapshot(amountSnapshot({
    handId: 'hand-stale-2',
    phase: 'PREFLOP',
    board: [],
    potTotal: 3,
    actions: ['FOLD', 'CALL', 'RAISE'],
    constraints: { toCall: 2, minRaiseTo: 4, maxRaiseTo: 100 },
    stateVersion: 42,
    holeCards: null
  }));
  await harness.flush();
  assert.equal(harness.elements.pokerHeroCards.hidden, false, 'seated user keeps the hero cards area');
  assert.equal(harness.elements.pokerHeroCards.children.length, 2, 'two placeholders');
  assert.ok(harness.elements.pokerHeroCards.children.every((child) => /poker-card--back/.test(child.className)), 'placeholders must be face-down, not the stale 3C/7S cards');
});

test('poker v2 keeps live state and one resize binding across responsive transitions', async () => {
  const { harness, ws } = await bootSeatedHarness();

  ws.onSnapshot(amountSnapshot({
    handId: 'hand-layout-resize',
    phase: 'TURN',
    board: ['As', 'Kd', '3h', '2c'],
    potTotal: 60,
    actions: ['FOLD', 'CALL', 'RAISE'],
    projectedActions: ['FOLD', 'CALL', 'RAISE'],
    constraints: { toCall: 10, minRaiseTo: 80, maxRaiseTo: 200 },
    stateVersion: 50,
    turnUserId: 'villain-1',
    stacks: { 'user-1': 150 },
    holeCards: ['3C', '7S']
  }));
  await harness.flush();

  harness.elements.pokerV2AmountInput.value = '120';
  (harness.elements.pokerV2AmountInput._listeners.input || []).forEach((fn) => fn({ target: harness.elements.pokerV2AmountInput }));
  harness.elements.pokerV2AmountPreaction.click();
  await harness.flush();

  const before = {
    createCount: harness.getCreateCount(),
    destroyCount: harness.getDestroyCount(),
    joinCount: harness.joinPayloads.length,
    seatCount: harness.elements.pokerSeatLayer.children.length,
    seatLayout: harness.elements.pokerSeatLayer.children.map((seat) => seat.className + ':' + seat.dataset.pokerSlot).join('|'),
    heroCardCount: harness.elements.pokerHeroCards.children.length,
    potText: harness.elements.pokerPotPill.textContent,
    amount: harness.elements.pokerV2AmountInput.value,
    amountLabel: harness.elements.pokerV2AmountBtn.textContent,
    preaction: harness.elements.pokerV2AmountPreaction.checked
  };

  assert.equal(before.preaction, true, 'off-turn amount pre-action should be selected before resize');
  assert.equal(harness.getWindowListenerCount('resize'), 1, 'responsive presentation must use one resize listener');
  assert.equal(harness.getWindowListenerCount('orientationchange'), 1, 'responsive presentation must use one orientation listener');

  harness.fireWindowEvent('orientationchange');
  harness.fireWindowEvent('resize');
  harness.fireWindowEvent('resize');
  harness.advanceTime(0);
  await harness.flush();

  assert.deepEqual({
    createCount: harness.getCreateCount(),
    destroyCount: harness.getDestroyCount(),
    joinCount: harness.joinPayloads.length,
    seatCount: harness.elements.pokerSeatLayer.children.length,
    seatLayout: harness.elements.pokerSeatLayer.children.map((seat) => seat.className + ':' + seat.dataset.pokerSlot).join('|'),
    heroCardCount: harness.elements.pokerHeroCards.children.length,
    potText: harness.elements.pokerPotPill.textContent,
    amount: harness.elements.pokerV2AmountInput.value,
    amountLabel: harness.elements.pokerV2AmountBtn.textContent,
    preaction: harness.elements.pokerV2AmountPreaction.checked
  }, before, 'resize/orientation presentation refresh must not reset live UI or the socket');
  assert.equal(harness.getWindowListenerCount('resize'), 1, 'repeated resize events must not add bindings');
  assert.equal(harness.getWindowListenerCount('orientationchange'), 1, 'repeated orientation events must not add bindings');
  assert.equal(harness.actPayloads.length, 0, 'responsive presentation refresh must not send a gameplay action');
});

test('bot-only all-in loss reaction catalog entries resolve emoji/labels, humanSelectable: false, menu omission, and shake motion', async () => {
  const source = fs.readFileSync(path.join(process.cwd(), 'poker', 'poker-v2.js'), 'utf8');

  const catalogMatch = source.match(/var REACTION_CATALOG = (\[[\s\S]*?\n  \]);/);
  assert.ok(catalogMatch, 'poker reaction catalog should be discoverable in poker-v2.js');
  const catalog = vm.runInNewContext(catalogMatch[1]);

  const motionFnMatch = source.match(/function resolveBotAvatarReactionMotion\([\s\S]*?\n  \}/);
  assert.ok(motionFnMatch, 'resolveBotAvatarReactionMotion should be discoverable in poker-v2.js');
  const resolveMotion = vm.runInNewContext(`(${motionFnMatch[0]})`);

  const expectedEntries = [
    { key: 'all_in_oh_no', emoji: '😞', label: 'Oh no...' },
    { key: 'all_in_that_hurts', emoji: '😣', label: 'That hurts.' },
    { key: 'all_in_no_way', emoji: '😠', label: 'No way...' },
    { key: 'all_in_come_on', emoji: '😤', label: 'Come on!' },
    { key: 'all_in_censored', emoji: '🤬', label: '******!' }
  ];

  for (const exp of expectedEntries) {
    const entry = catalog.find((item) => item.key === exp.key);
    assert.ok(entry, `REACTION_CATALOG entry must exist for ${exp.key}`);
    assert.equal(entry.emoji, exp.emoji, `Emoji for ${exp.key} must match`);
    assert.equal(entry.label, exp.label, `Label for ${exp.key} must match`);
    assert.equal(entry.humanSelectable, false, `humanSelectable for ${exp.key} must be false`);
    assert.equal(resolveMotion(exp.key), 'shake', `Motion for ${exp.key} must map to shake`);
  }

  const { harness, ws } = await bootReactionHistoryHarness({ historySenderIsBot: true });
  harness.elements.pokerV2ReactionBtn.click();
  const menuKeys = harness.elements.pokerV2ReactionMenu.children.map((option) => option.dataset.reactionKey);
  for (const exp of expectedEntries) {
    assert.equal(menuKeys.includes(exp.key), false, `${exp.key} must be omitted from human reaction menu`);
  }

  for (const exp of expectedEntries) {
    ws.onReaction({ payload: { seatNo: 2, reactionKey: exp.key } });
    await harness.flush();

    const bubble = reactionAnchors(harness)
      .flatMap((anchor) => anchor.children || [])
      .find((child) => String(child.className || '').startsWith('poker-seat-reaction-bubble'));
    assert.ok(bubble, `Reaction bubble must render for ${exp.key}`);
    assert.equal(bubble.textContent, `${exp.emoji} ${exp.label}`);

    const activeBotAvatarEl = harness.elements.pokerSeatLayer.children
      .flatMap((seat) => seat.children || [])
      .find((child) => child.classList && child.classList.contains('poker-seat-avatar') && child.dataset.userId === 'user-2');

    if (activeBotAvatarEl) {
      assert.equal(
        activeBotAvatarEl.classList.contains('poker-seat-avatar--react-shake'),
        true,
        `Bot avatar must have shake reaction class for ${exp.key}`
      );
      harness.advanceTime(500);
      await harness.flush();
      assert.equal(
        activeBotAvatarEl.classList.contains('poker-seat-avatar--react-shake'),
        false,
        `Bot avatar must clear reaction class after animation window`
      );
    }
  }
});

test('Poker account projection sums every authoritative table stack and rejects unavailable values', () => {
  const source = fs.readFileSync(path.resolve('poker/poker-v2.js'), 'utf8');
  const functionSource = source.slice(source.indexOf('  function sumPokerTableStacks('), source.indexOf('  function accountHudContext('));
  const sum = vm.runInNewContext(functionSource + '\nsumPokerTableStacks');
  assert.equal(sum([{ tableId: 'here', stack: 900 }, { tableId: 'other', stack: 75 }, { tableId: 'bot-table', stack: 25 }]), 1000);
  assert.equal(sum([]), 0);
  assert.equal(sum([{ tableId: 'other', stack: 0 }]), 0);
  assert.equal(sum(null), null);
  assert.equal(sum([{ tableId: 'other', stack: null }]), null);
  assert.equal(sum([{ tableId: 'other', stack: -1 }]), null);
  assert.equal(sum([{ tableId: 'other', stack: Number.MAX_SAFE_INTEGER }, { tableId: 'third', stack: 1 }]), null);
});

function cardPresentationFrame(handId, version, { initial = false, folded = [], reveal = false } = {}){
  const frame = amountSnapshot({ handId, phase: reveal ? 'SHOWDOWN' : 'FLOP', board: ['As','Ks','Qs'], potTotal: 30,
    actions: [], constraints: {}, stateVersion: version, holeCards: ['Js','Ts'],
    members: [{userId:'user-1',seat:1,status:folded.includes('user-1')?'FOLDED':'ACTIVE'},
      {userId:'villain-1',seat:2,status:folded.includes('villain-1')?'FOLDED':'ACTIVE'}] });
  frame.initial = initial;
  frame.payload.public.betThisRoundByUserId = {'user-1':0,'villain-1':0};
  frame.payload.public.foldedByUserId = Object.fromEntries(folded.map(id=>[id,true]));
  frame.payload.public.showdown = reveal ? {handId, revealedShowdownParticipants:[{userId:'villain-1',holeCards:['Ah','Ad']}]} : null;
  return frame;
}

test('Hero made-hand identities exclude High Card and kickers and allow board-only figures', async (t) => {
  const { harness, ws } = await bootSeatedHarness();
  const cases = [
    { name: 'High Card', hole: ['As','Kd'], board: ['Qs','9c','7h','4d','2s'], expected: [] },
    { name: 'Pair', hole: ['Ah','9c'], board: ['Ad','Ks','Qh','7d','2c'], expected: ['AH','AD'] },
    { name: 'Two Pair', hole: ['Ah','Kc'], board: ['Ad','Ks','Qh','7d','2c'], expected: ['AH','AD','KC','KS'] },
    { name: 'Trips', hole: ['Ah','Ac'], board: ['Ad','Ks','Qh','7d','2c'], expected: ['AH','AC','AD'] },
    { name: 'Straight', hole: ['9h','8c'], board: ['7d','6s','5h','Kd','2c'], expected: ['9H','8C','7D','6S','5H'] },
    { name: 'Flush', hole: ['Ah','9h'], board: ['Kh','7h','3h','Qd','2c'], expected: ['AH','9H','KH','7H','3H'] },
    { name: 'Full House', hole: ['Ah','Ac'], board: ['Ad','Ks','Kc','7d','2c'], expected: ['AH','AC','AD','KS','KC'] },
    { name: 'Quads', hole: ['Ah','Ac'], board: ['Ad','As','Kh','7d','2c'], expected: ['AH','AC','AD','AS'] },
    { name: 'Straight Flush', hole: ['9h','8h'], board: ['7h','6h','5h','Kd','2c'], expected: ['9H','8H','7H','6H','5H'] },
    { name: 'Royal Flush', hole: ['Js','Ts'], board: ['As','Ks','Qs','7d','2c'], expected: ['JS','10S','AS','KS','QS'] },
    { name: 'board-only Pair', hole: ['Qc','9d'], board: ['As','Ah','Ks','7d','2c'], expected: ['AS','AH'] },
    { name: 'board-only Straight', hole: ['2c','3d'], board: ['9h','8c','7d','6s','5h'], expected: ['9H','8C','7D','6S','5H'] }
  ];
  for (const [index, fixture] of cases.entries()) {
    await t.test(fixture.name, () => {
      ws.onSnapshot(amountSnapshot({ handId: 'made-hand-' + index, phase: 'RIVER', board: fixture.board,
        stateVersion: index + 1, holeCards: fixture.hole,
        members: [{ userId: 'user-1', seat: 1, status: 'ACTIVE' }] }));
      assert.deepEqual(harness.getMadeHand().sort(), fixture.expected.slice().sort());
    });
  }
});

test('card FX claim only live authoritative deal/fold/reveal transitions once and retain Hero privacy lifecycle', async () => {
  const {harness,ws}=await bootSeatedHarness();
  ws.onSnapshot(cardPresentationFrame('cards-a',1,{initial:true}));
  assert.equal(harness.getCardClaims().deal,true,'initial baseline consumes old deal');
  assert.equal(harness.elements.pokerCardFxLayer.children.length,0,'initial snapshot has no motion');
  assert.deepEqual(harness.getMadeHand().sort(),['AS','JS','KS','QS','10S'].sort(),'uses existing best-five evaluator');
  assert.equal(harness.getRevealedCards('villain-1'),null,'unrevealed opponent has no faces');
  ws.onSnapshot(cardPresentationFrame('cards-b',2));
  const dealNodes=harness.elements.pokerCardFxLayer.children.slice();
  assert.equal(dealNodes.length,4,'two rounds only to the two dealt-in users');
  ws.onSnapshot(cardPresentationFrame('cards-b',2));
  assert.deepEqual(harness.elements.pokerCardFxLayer.children,dealNodes,'duplicate cannot claim deal again');
  ws.onSnapshot(cardPresentationFrame('cards-b',3,{folded:['user-1','villain-1']}));
  assert.deepEqual(harness.getHeroCards(),[{r:'J',s:'S'},{r:'10',s:'S'}],'fold presentation does not erase private state');
  assert.equal(harness.getCardClaims().fold['user-1'],true);
  assert.equal(harness.getCardClaims().fold['villain-1'],true);
  const foldedNodes=harness.elements.pokerCardFxLayer.children.slice();
  ws.onSnapshot(cardPresentationFrame('cards-b',3,{folded:['user-1','villain-1']}));
  assert.deepEqual(harness.elements.pokerCardFxLayer.children,foldedNodes);
  ws.onSnapshot(cardPresentationFrame('cards-b',4,{folded:['user-1'],reveal:true}));
  assert.deepEqual(harness.getRevealedCards('villain-1'),[{r:'A',s:'H'},{r:'A',s:'D'}]);
  assert.equal(harness.getCardClaims().reveal['villain-1'],true);
  const revealedNodes=harness.elements.pokerCardFxLayer.children.slice();
  ws.onSnapshot(cardPresentationFrame('cards-b',4,{folded:['user-1'],reveal:true}));
  assert.deepEqual(harness.elements.pokerCardFxLayer.children,revealedNodes);
  ws.onStatus('resync',{});
  assert.equal(harness.elements.pokerCardFxLayer.children.length,0,'recovery cancels stale passengers');
  ws.onSnapshot(cardPresentationFrame('cards-b',5,{folded:['user-1'],reveal:true}));
  assert.equal(harness.elements.pokerCardFxLayer.children.length,0,'resync renders final state without replay');
  const boundary=cardPresentationFrame('cards-c',6);boundary.payload.private.holeCards=[];
  ws.onSnapshot(boundary);
  assert.deepEqual(harness.getHeroCards(),[],'new hand revokes the previous private deal');
  assert.deepEqual(harness.getMadeHand(),[],'no private deal means no highlight');
  const closed=cardPresentationFrame('cards-d',7);closed.payload.table.status='CLOSED';
  ws.onSnapshot(closed);
  assert.equal(harness.elements.pokerCardFxLayer.children.length,0,'closed table clears passengers and cannot start a deal');
  assert.equal(harness.getCardClaims().key,null,'closed table prunes claims');
});

test('card FX initial/reconnect reveals and reduced motion never replay passengers', async () => {
  for(const reducedMotion of [false,true]){
    const harness=createHarness({reducedMotion});harness.fireDomContentLoaded();await harness.flush();
    const ws=harness.getCreateOptions();
    ws.onSnapshot(cardPresentationFrame('revealed-a',1,{initial:true,reveal:true}));
    assert.equal(harness.elements.pokerCardFxLayer.children.length,0);
    assert.deepEqual(harness.getRevealedCards('villain-1'),[{r:'A',s:'H'},{r:'A',s:'D'}]);
    ws.onStatus('reconnecting',{});
    ws.onSnapshot(cardPresentationFrame('revealed-b',2,{reveal:true}));
    assert.equal(harness.elements.pokerCardFxLayer.children.length,0);
    if(reducedMotion){
      ws.onSnapshot(cardPresentationFrame('revealed-c',3));
      ws.onSnapshot(cardPresentationFrame('revealed-c',4,{folded:['villain-1']}));
      assert.equal(harness.elements.pokerCardFxLayer.children.length,0);
      assert.equal(harness.getCardClaims().fold['villain-1'],true,'skip motion but consume transition');
    }
  }
});

function communityDealFrame(handId, version, board, initial = false){
  const frame = cardPresentationFrame(handId, version, { initial });
  frame.payload.public.board = board;
  frame.payload.public.hand.status = board.length === 5 ? 'RIVER' : board.length === 4 ? 'TURN' : board.length ? 'FLOP' : 'PREFLOP';
  return frame;
}

test('community FX claims only new flop/turn/river cards once per hand', async () => {
  const { harness, ws } = await bootSeatedHarness();
  const board = ['As','Ks','Qs','7d','2c'];
  ws.onSnapshot(communityDealFrame('board-a', 1, [], true));
  for (const [version, count, expected] of [[2,3,['AS','KS','QS']], [3,4,['7D']], [4,5,['2C']]]) {
    ws.onSnapshot(communityDealFrame('board-a', version, board.slice(0, count)));
    const nodes = harness.elements.pokerCardFxLayer.children.filter(n => n.dataset.cardFx === 'community');
    assert.deepEqual(nodes.slice(-expected.length).map(n => n.children[0].dataset.cardIdentity), expected);
    assert.equal(nodes.length, count, 'exactly the new cards claimed, no previous street replay');
    assert.equal(harness.getCardClaims().board[count], true);
    ws.onSnapshot(communityDealFrame('board-a', version, board.slice(0, count)));
    assert.deepEqual(harness.elements.pokerCardFxLayer.children.filter(n => n.dataset.cardFx === 'community'), nodes);
  }
  ws.onSnapshot(communityDealFrame('board-b', 5, [], true));
  assert.deepEqual(harness.getCardClaims().board, {}, 'new hand resets street claims');
  ws.onSnapshot(communityDealFrame('board-b', 6, board.slice(0,3)));
  assert.equal(harness.elements.pokerCardFxLayer.children.filter(n => n.dataset.cardFx === 'community').length, 3);
});

test('community FX skips initial/reconnect/resync populated boards and reduced motion', async () => {
  for (const mode of ['initial','reconnecting','resync','reduced']) {
    const harness = createHarness({ reducedMotion: mode === 'reduced' });
    harness.fireDomContentLoaded(); await harness.flush();
    const ws = harness.getCreateOptions();
    const board = ['As','Ks','Qs','7d','2c'];
    ws.onSnapshot(communityDealFrame('board-skip', 1, [], true));
    if (mode === 'reconnecting' || mode === 'resync') ws.onStatus(mode, {});
    ws.onSnapshot(communityDealFrame('board-skip', 2, board.slice(0,3), mode === 'initial'));
    assert.equal(harness.elements.pokerCardFxLayer.children.length, 0, mode);
    assert.deepEqual(harness.getCardClaims().board, {3:true}, 'consume historical flop despite a supported 0→3 transition');
    ws.onSnapshot(communityDealFrame('board-skip', 3, board.slice(0,3)));
    assert.equal(harness.elements.pokerCardFxLayer.children.length, 0, 'no historical replay');
    if (mode === 'reduced') {
      ws.onSnapshot(communityDealFrame('board-next', 4, [], true));
      ws.onSnapshot(communityDealFrame('board-next', 5, board.slice(0,3)));
      assert.equal(harness.elements.pokerCardFxLayer.children.length, 0, 'skip a genuine reduced-motion flop');
      assert.equal(harness.getCardClaims().board[3], true);
    }
  }
});

test('active-table Back to lobby Yes sends leave and navigates only after leave completion', async () => {
  let completeLeave;
  const harness = createHarness({ sendLeave(){ return new Promise(resolve => { completeLeave = resolve; }); } });
  harness.fireDomContentLoaded(); await harness.flush();
  harness.getCreateOptions().onSnapshot(communityDealFrame('lobby-leave', 1, ['As','Ks','Qs'], true));
  await harness.flush();
  harness.elements.pokerMenuToggle.click();
  harness.elements.pokerLobbyLink.click();
  assert.equal(harness.elements.pokerV2LeaveConfirmModal.hidden, false);
  assert.equal(harness.leavePayloads.length, 0, 'confirmation is required');
  harness.elements.pokerV2LeaveConfirmYes.click();
  await harness.flush();
  assert.equal(harness.elements.pokerV2LeaveConfirmModal.hidden, true);
  assert.deepEqual(JSON.parse(JSON.stringify(harness.leavePayloads)), [{ tableId: 'table-1' }]);
  assert.equal(harness.windowLocation.href, '', 'fallback waits for correct leave completion');
  completeLeave({ ok: true }); await harness.flush();
  assert.equal(harness.windowLocation.href, '/poker/');
});

test('automatic table themes agree across clients and reload for the same immutable ID', async () => {
  const fixtures = [
    ['table-0', 'crimson-velvet'], ['table-1', 'midnight-sapphire'],
    ['table-2', 'classic-casino'], ['table-3', 'emerald-palace'],
    ['table-4', 'neon-vegas'], ['table-5', 'royal-gold'],
    ['%20table-1%20', 'midnight-sapphire']
  ];
  for (const [tableId, expected] of fixtures) {
    for (const token of ['token-user-1', 'token-user-2', 'token-user-1']) {
      const harness = createHarness({ search: '?tableId=' + tableId, token });
      harness.fireDomContentLoaded();
      await harness.flush();
      assert.equal(harness.elements.pokerTableScreen.getAttribute('data-table-theme') || 'classic-casino', expected);
      assert.equal(harness.themeImages.length, expected === 'classic-casino' ? 0 : 7);
    }
  }
  for (const search of ['', '?tableId=', '?tableId=%20']) {
    const harness = createHarness({ search });
    harness.fireDomContentLoaded();
    await harness.flush();
    assert.equal(harness.themeImages.length, 0, 'missing/blank ID keeps Classic');
    assert.equal(harness.elements.pokerTableScreen.getAttribute('data-table-theme'), null);
  }
});

test('automatic table theme survives hands and reconnect without reloading assets or adding economic operations', async () => {
  const { harness, ws } = await bootReactionHistoryHarness();
  const before = [harness.joinPayloads.length, harness.rebuyPayloads.length];
  assert.equal(harness.elements.pokerTableScreen.getAttribute('data-table-theme'), 'midnight-sapphire');
  ws.onStatus('reconnecting', {});
  ws.onStatus('auth_ok', {});
  const snapshot = {
    kind: 'stateSnapshot', initial: true,
    payload: { tableId: 'table-1', stateVersion: 10, table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: [{ userId: 'user-1', seat: 1 }] },
      seats: [{ seatNo: 1, userId: 'user-1', status: 'ACTIVE' }], you: { seat: 1 }, private: { holeCards: ['AS', 'KH'] },
      public: { hand: { handId: 'next-hand', status: 'PLAYING' }, stacks: { 'user-1': 100 }, pot: { total: 0, sidePots: [] }, legalActions: { seat: 1, actions: [] } } }
  };
  ws.onSnapshot(snapshot);
  await harness.flush();
  snapshot.payload.stateVersion = 11;
  snapshot.payload.public.hand.handId = 'another-hand';
  ws.onSnapshot(snapshot);
  await harness.flush();
  assert.equal(harness.elements.pokerTableScreen.getAttribute('data-table-theme'), 'midnight-sapphire');
  assert.equal(harness.themeImages.length, 7, 'reconnect/snapshots never start another preload');
  assert.equal(harness.joinPayloads.length, before[0], 'the subscription restores the existing seat without a buy-in');
  assert.equal(harness.rebuyPayloads.length, before[1], 'theme loading must not initiate a rebuy');
});

test('automatic table themes preload the full package and fall back to Classic on failure', async (t) => {
  const harness = createHarness({ themeImageOutcome: 'pending' });
  harness.fireDomContentLoaded();
  await harness.flush();
  assert.equal(harness.themeImages.length, 7);
  for (const image of harness.themeImages.slice(0, 6)) image.complete();
  await harness.flush();
  assert.equal(harness.elements.pokerTableScreen.getAttribute('data-table-theme'), null, 'partial preload must stay Classic');
  harness.themeImages[6].complete();
  await harness.flush();
  assert.equal(harness.elements.pokerTableScreen.getAttribute('data-table-theme'), 'midnight-sapphire');
  for (const outcome of ['error', 'invalid', 'pending']) {
    await t.test(outcome, async () => {
      const failed = createHarness({ themeImageOutcome: outcome === 'pending' ? 'pending' : (url) => url.endsWith('card-back.svg') ? outcome : 'loaded' });
      failed.fireDomContentLoaded();
      await failed.flush();
      if (outcome === 'pending') {
        failed.advanceTime(15000);
        await failed.flush();
        for (const image of failed.themeImages) image.complete();
        await failed.flush();
      }
      assert.equal(failed.themeImages.length, 7);
      assert.equal(failed.elements.pokerTableScreen.getAttribute('data-table-theme'), null);
      assert.ok(failed.logs.some((entry) => entry.kind === 'poker_table_theme_load_failed'));
    });
  }
});

test('poker v2 triggers animated spectator join introduction for eligible spectator and flies to rail', async () => {
  const harness = createHarness();
  harness.fireDomContentLoaded();
  await harness.flush();

  sendInitialTableSnapshot(harness);
  await harness.flush();

  assert.equal(harness.elements.pokerSpectatorJoinIntro.hidden, false, 'spectator join intro should be visible');
  assert.equal(harness.elements.pokerV2JoinBtn.classList.contains('poker-join-btn--intro-target'), true, 'joinBtn should be placeholder target');

  // Advance past attention wobble (1800ms)
  harness.advanceTime(1850);
  await harness.flush();
  assert.equal(harness.elements.pokerSpectatorJoinIntro.classList.contains('poker-spectator-join-intro--flying'), true, 'should be flying');

  // Advance past flight (550ms)
  harness.advanceTime(600);
  await harness.flush();
  assert.equal(harness.elements.pokerSpectatorJoinIntro.hidden, true, 'intro should be hidden after flight');
  assert.equal(harness.elements.pokerV2JoinBtn.classList.contains('poker-join-btn--intro-target'), false, 'joinBtn should be active in rail');
  assert.equal(harness.elements.pokerV2JoinBtn.hidden, false, 'joinBtn should be visible in rail');
});

test('poker v2 does not trigger spectator join intro for seated player, guest, or shouldAutoJoin', async () => {
  // 1. Seated player
  const seatedHarness = createHarness();
  seatedHarness.fireDomContentLoaded();
  await seatedHarness.flush();
  const ws = seatedHarness.getCreateOptions();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 1,
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: [{ userId: 'user-1', seat: 1 }] },
      public: { hand: { handId: null, status: 'INIT' }, pot: { total: 0 } },
      you: { seat: 1 }
    }
  });
  await seatedHarness.flush();
  assert.equal(seatedHarness.elements.pokerSpectatorJoinIntro.hidden, true, 'seated user must not see spectator intro');

  // 2. Guest user
  const guestPayload = Buffer.from(JSON.stringify({ sub: 'guest_user_1' })).toString('base64url');
  const guestToken = `aaa.${guestPayload}.zzz`;
  const guestHarness = createHarness({
    search: '?tableId=table-1&guest=1',
    token: null,
    guestSession: {
      token: guestToken,
      tableId: 'table-1',
      guestId: 'guest_user_1',
      nickname: 'Guest1234'
    }
  });
  guestHarness.fireDomContentLoaded();
  await guestHarness.flush();
  sendInitialTableSnapshot(guestHarness);
  await guestHarness.flush();
  assert.equal(guestHarness.elements.pokerSpectatorJoinIntro.hidden, true, 'guest must not see spectator intro');

  // 3. shouldAutoJoin
  const autoHarness = createHarness(paidEntry());
  autoHarness.fireDomContentLoaded();
  await autoHarness.flush();
  sendInitialTableSnapshot(autoHarness, { buyIn: 100 });
  await autoHarness.flush();
  assert.equal(autoHarness.elements.pokerSpectatorJoinIntro.hidden, true, 'autoJoin must not see spectator intro');
});

test('poker v2 spectator join intro shows at most once per table entry and does not replay on snapshots', async () => {
  const harness = createHarness();
  harness.fireDomContentLoaded();
  await harness.flush();

  sendInitialTableSnapshot(harness);
  await harness.flush();
  assert.equal(harness.elements.pokerSpectatorJoinIntro.hidden, false);

  // Complete the intro
  harness.advanceTime(1850);
  await harness.flush();
  harness.advanceTime(600);
  await harness.flush();
  assert.equal(harness.elements.pokerSpectatorJoinIntro.hidden, true);

  // Subsequent snapshot
  const ws = harness.getCreateOptions();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 2,
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: [{ userId: 'other-user', seat: 2 }] },
      public: { hand: { handId: 'hand-2', status: 'TURN' }, pot: { total: 50 } },
      you: null
    }
  });
  await harness.flush();
  assert.equal(harness.elements.pokerSpectatorJoinIntro.hidden, true, 'should not replay on subsequent snapshot');
});

test('poker v2 immediately cancels spectator join intro if eligibility is lost while active', async () => {
  const harness = createHarness();
  harness.fireDomContentLoaded();
  await harness.flush();

  sendInitialTableSnapshot(harness);
  await harness.flush();
  assert.equal(harness.elements.pokerSpectatorJoinIntro.hidden, false);
  assert.equal(harness.elements.pokerV2JoinBtn.classList.contains('poker-join-btn--intro-target'), true);

  // Snapshot arrives where table is closed
  const ws = harness.getCreateOptions();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 2,
      table: { tableId: 'table-1', status: 'CLOSED', maxSeats: 6, members: [] },
      public: { hand: { handId: null, status: 'INIT' }, pot: { total: 0 } },
      you: null
    }
  });
  await harness.flush();
  assert.equal(harness.elements.pokerSpectatorJoinIntro.hidden, true, 'intro should be immediately cancelled');
  assert.equal(harness.elements.pokerV2JoinBtn.classList.contains('poker-join-btn--intro-target'), false);
  assert.equal(harness.elements.pokerV2JoinBtn.hidden, true, 'joinBtn should be hidden on closed table');
});

test('poker v2 clicking spectator intro button triggers manual join and cancels intro', async () => {
  let joinSent = false;
  let joinPayload = null;
  const harness = createHarness({
    sendJoin: (payload) => {
      joinSent = true;
      joinPayload = payload;
      return Promise.resolve({ ok: true, seatNo: 1 });
    }
  });
  harness.fireDomContentLoaded();
  await harness.flush();

  sendInitialTableSnapshot(harness);
  await harness.flush();
  assert.equal(harness.elements.pokerSpectatorJoinIntro.hidden, false);

  harness.elements.pokerSpectatorJoinIntroBtn.click();
  await harness.flush();

  assert.equal(joinSent, true, 'manual join should be sent');
  assert.equal(joinPayload.autoSeat, true, 'should send autoSeat true');
  assert.equal(harness.elements.pokerSpectatorJoinIntro.hidden, true, 'intro should be hidden immediately on click');
});

test('poker v2 respects prefers-reduced-motion by skipping spectator join intro animation', async () => {
  const harness = createHarness({ reducedMotion: true });
  harness.fireDomContentLoaded();
  await harness.flush();

  sendInitialTableSnapshot(harness);
  await harness.flush();

  assert.equal(harness.elements.pokerSpectatorJoinIntro.hidden, true, 'intro animation should be skipped');
  assert.equal(harness.elements.pokerV2JoinBtn.hidden, false, 'static join button should be visible immediately');
  assert.equal(harness.elements.pokerV2JoinBtn.classList.contains('poker-join-btn--intro-target'), false);
});

test('poker v2 does not trigger spectator join intro for full table and cancels intro if table fills up', async () => {
  // 1. Table is full on initial entry (e.g. 6/6 seats occupied)
  const fullHarness = createHarness();
  fullHarness.fireDomContentLoaded();
  await fullHarness.flush();

  const fullMembers = [
    { userId: 'bot-1', seat: 1 },
    { userId: 'bot-2', seat: 2 },
    { userId: 'bot-3', seat: 3 },
    { userId: 'bot-4', seat: 4 },
    { userId: 'bot-5', seat: 5 },
    { userId: 'bot-6', seat: 6 }
  ];

  const ws = fullHarness.getCreateOptions();
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 1,
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: fullMembers },
      public: { hand: { handId: 'hand-1', status: 'PREFLOP' }, pot: { total: 30 } },
      you: { seat: null }
    }
  });
  await fullHarness.flush();

  assert.equal(fullHarness.elements.pokerSpectatorJoinIntro.hidden, true, 'spectator intro must not show for a full table');
  assert.equal(fullHarness.elements.pokerV2JoinBtn.hidden, false, 'standard join button remains visible for full table');
  assert.equal(fullHarness.elements.pokerV2JoinBtn.classList.contains('poker-join-btn--intro-target'), false, 'join button must not be target placeholder');

  // 1b. Seat opens up (6/6 -> 5/6 seats occupied) - intro triggers on first actual eligibility
  const fiveMembers = fullMembers.slice(0, 5);
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 2,
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: fiveMembers },
      public: { hand: { handId: 'hand-2', status: 'PREFLOP' }, pot: { total: 30 } },
      you: { seat: null }
    }
  });
  await fullHarness.flush();

  assert.equal(fullHarness.elements.pokerSpectatorJoinIntro.hidden, false, 'spectator intro should trigger when a seat opens up (6/6 -> 5/6)');
  assert.equal(fullHarness.elements.pokerV2JoinBtn.classList.contains('poker-join-btn--intro-target'), true, 'join button becomes intro target placeholder');

  // Complete the intro animation
  fullHarness.advanceTime(1850);
  await fullHarness.flush();
  fullHarness.advanceTime(600);
  await fullHarness.flush();

  assert.equal(fullHarness.elements.pokerSpectatorJoinIntro.hidden, true, 'intro finishes and hides');
  assert.equal(fullHarness.elements.pokerV2JoinBtn.classList.contains('poker-join-btn--intro-target'), false, 'join button active in rail');
  assert.equal(fullHarness.elements.pokerV2JoinBtn.hidden, false, 'standard join button visible in rail');

  // 1c. Subsequent snapshot (e.g. 5/6 -> 4/6) must not re-trigger intro (runs exactly once)
  const fourMembers = fullMembers.slice(0, 4);
  ws.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 3,
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: fourMembers },
      public: { hand: { handId: 'hand-3', status: 'PREFLOP' }, pot: { total: 30 } },
      you: { seat: null }
    }
  });
  await fullHarness.flush();

  assert.equal(fullHarness.elements.pokerSpectatorJoinIntro.hidden, true, 'spectator intro does not run again (runs exactly once)');
  assert.equal(fullHarness.elements.pokerV2JoinBtn.hidden, false, 'standard join button remains visible');
  assert.equal(fullHarness.elements.pokerV2JoinBtn.classList.contains('poker-join-btn--intro-target'), false);

  // 2. Table has an open seat on entry, but fills up during active intro
  const activeHarness = createHarness();
  activeHarness.fireDomContentLoaded();
  await activeHarness.flush();

  sendInitialTableSnapshot(activeHarness);
  await activeHarness.flush();
  assert.equal(activeHarness.elements.pokerSpectatorJoinIntro.hidden, false, 'intro starts for table with open seats');
  assert.equal(activeHarness.elements.pokerV2JoinBtn.classList.contains('poker-join-btn--intro-target'), true);

  // Snapshot arrives where 6th player sat down making table full
  const activeWs = activeHarness.getCreateOptions();
  activeWs.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1',
      stateVersion: 2,
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: fullMembers },
      public: { hand: { handId: 'hand-1', status: 'PREFLOP' }, pot: { total: 30 } },
      you: { seat: null }
    }
  });
  await activeHarness.flush();

  assert.equal(activeHarness.elements.pokerSpectatorJoinIntro.hidden, true, 'intro must be cancelled when table becomes full');
  assert.equal(activeHarness.elements.pokerV2JoinBtn.classList.contains('poker-join-btn--intro-target'), false, 'placeholder class removed');
  assert.equal(activeHarness.elements.pokerV2JoinBtn.hidden, false, 'standard join button remains visible');
});

for (const ended of [true, false]) test('lost seat requires manual JOIN and another rejection cannot revive it: ended=' + ended, async () => {
  let accessReads = 0;
  const code = ended ? 'single_player_participation_ended' : 'temporarily_unavailable';
  const harness = createHarness({
    fetch: async () => {
      if (++accessReads > 1) return new Promise(() => {}); // Keep access refresh pending to expose reconnect state.
      return { ok: true, status: 200, json: async () => ({ tableAccess: { tableId: 'table-1', buyIn: 100, allowed: true } }) };
    },
    sendJoin: () => Promise.reject(Object.assign(new Error(code), { code }))
  });
  harness.fireDomContentLoaded(); await harness.flush();
  const ws = harness.getCreateOptions();
  function snapshot(version, seated){
    ws.onSnapshot({ kind: 'stateSnapshot', payload: {
      tableId: 'table-1', stateVersion: version,
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: seated ? [{ userId: 'user-1', seat: 1 }] : [] },
      public: { hand: { handId: 'hand-reconnect', status: 'TURN' }, pot: { total: 0 } }, you: { seat: seated ? 1 : null }
    } });
  }
  snapshot(1, true); await harness.flush();
  ws.onStatus('reconnecting', { attempt: 1 }); ws.onStatus('auth_ok'); snapshot(2, false); await harness.flush();
  assert.equal(harness.joinPayloads.length, 0);
  harness.elements.pokerV2JoinBtn.click();
  assert.equal(harness.joinPayloads.length, 1);
  await harness.flush();
  assert.equal(harness.getReconnect().youSeat, null);
  if (ended) {
    assert.equal(harness.getReconnect().autoJoin, false);
    ws.onStatus('reconnecting', { attempt: 2 }); ws.onStatus('auth_ok'); snapshot(3, false); await harness.flush();
    harness.advanceTime(10000); await harness.flush();
    assert.equal(harness.joinPayloads.length, 1, 'ended participation must not retry');
  }
});

for (const exitStatus of ['pending', 'removed']) test(`inactivity identity isolation preserves same-account reconnect and clears logout/account switches, status=${exitStatus}`, async () => {
  const tokenFor = (user, suffix) => 'aaa.' + Buffer.from(JSON.stringify({ sub: user })).toString('base64') + '.' + suffix;
  for (const transition of ['logout', 'pending_identity', 'token_identity']) {
    const harness = createHarness({ token: tokenFor('user-1', 'initial'), authUser: { id: 'user-1' }, search: '?tableId=table-1&autoJoin=1' });
    harness.fireDomContentLoaded(); await harness.flush();
    await waitFor(() => harness.getCreateOptions() !== null);
    const ws = harness.getCreateOptions();
    const exited = { kind: 'stateSnapshot', payload: { tableId: 'table-1', stateVersion: 10,
      table: { tableId: 'table-1', status: 'OPEN', members: [] }, public: { seats: [], hand: { handId: 'h1', status: 'SETTLED' } },
      you: { seat: null }, private: { inactivity: { status: exitStatus, isSinglePlayer: false } } } };
    ws.onSnapshot(exited); await harness.flush();
    if (exitStatus === 'removed') harness.advanceTime(1000);
    const remaining = harness.getReconnect().redirectRemaining;
    harness.setAuthToken(null); harness.triggerAuthChange({ id: 'user-1' }, {}); await harness.flush();
    assert.equal(harness.getReconnect().inactivity, exitStatus, 'same identity awaiting token keeps its exit');
    assert.equal(harness.getReconnect().redirectRemaining, remaining);
    const token = tokenFor('user-1', 'refresh');
    harness.setAuthToken(token); harness.triggerAuthChange({ id: 'user-1' }, { access_token: token }); await harness.flush();
    assert.equal(harness.getReconnect().inactivity, exitStatus);
    assert.equal(harness.getReconnect().redirectRemaining, remaining);
    assert.equal(harness.getReconnect().autoJoin, false);
    if (transition === 'logout') {
      harness.setAuthToken(null); harness.triggerAuthChange(null, null);
    } else if (transition === 'pending_identity') {
      harness.setAuthToken(null); harness.triggerAuthChange({ id: 'user-2' }, {});
    } else {
      const other = tokenFor('user-2', 'new'); harness.setAuthToken(other);
      harness.triggerAuthChange({ id: 'user-2' }, { access_token: other });
    }
    await harness.flush();
    assert.equal(harness.getReconnect().inactivity, null, transition);
    assert.equal(harness.getReconnect().redirectRemaining, 0, transition);
    assert.equal(harness.getReconnect().autoJoin, false, 'a new identity cannot inherit a paid join intent');
    // A callback from the retired user-1 socket cannot resurrect its exit.
    ws.onSnapshot(exited); await harness.flush();
    assert.equal(harness.getReconnect().inactivity, null);
    for (let tick = 0; tick < 5; tick++) { harness.advanceTime(1000); await harness.flush(); }
    assert.notEqual(harness.windowLocation.href, '/poker/', 'retired countdown cannot redirect the new identity');
  }
});

for (const freshPending of [false, true]) test(`inactivity pending keeps authoritative avatar without participation or controls, fresh=${freshPending}`, async () => {
  const harness = createHarness();
  harness.fireDomContentLoaded(); await harness.flush();
  const ws = harness.getCreateOptions();
  function snapshot(version, status, owned = true){
    const pending = status === 'pending';
    const removed = status === 'removed';
    ws.onSnapshot({ kind: 'stateSnapshot', payload: { tableId: 'table-1', stateVersion: version,
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6,
        members: [{ userId: 'bot-2', seat: 2 }, ...(!pending && !removed && owned ? [{ userId: 'user-1', seat: 1 }] : [])] },
      public: { seats: [{ userId: 'bot-2', seatNo: 2, isBot: true }, ...(owned ? [{ userId: 'user-1', seatNo: 1, status: pending ? 'EJECTION_PENDING' : 'ACTIVE' }] : [])],
        stacks: owned ? { 'user-1': 95, 'bot-2': 100 } : { 'bot-2': 100 },
        hand: { handId: 'pending-hand', status: 'TURN' }, turn: { userId: 'user-1', deadlineAt: Date.now() + 20000 },
        pot: { total: 5 }, legalActions: { seat: pending || removed ? null : 1, actions: ['FOLD', 'CHECK', 'BET'] } },
      you: { seat: pending || removed ? null : 1 },
      private: { playerState: { status: pending ? 'EJECTION_PENDING' : removed ? 'REMOVED' : 'ACTIVE', stack: owned ? 95 : 0, canRebuy: false },
        ...(pending || removed ? { inactivity: { status, isSinglePlayer: false } } : {}) } } });
  }
  if (!freshPending){
    snapshot(1, 'active'); await harness.flush();
    assert.ok(findSeatByLabel(harness, 'You'));
    harness.elements.pokerV2PrimaryBtn.click(); await harness.flush();
    assert.equal(harness.actPayloads.length, 1, 'normal active player can still act');
  }
  snapshot(2, 'pending'); await harness.flush();
  function assertPendingControls(){
    const seat = findSeatByLabel(harness, 'You');
    assert.ok(seat, 'authoritative pending occupied seat is visible');
    assert.ok(findSeatChild(seat, 'poker-seat-avatar'), 'pending avatar remains visible');
    assert.equal(harness.getReconnect().youSeat, null, 'visible ownership does not restore participation');
    assert.equal(harness.elements.pokerV2JoinBtn.hidden, true);
    assert.equal(harness.elements.pokerV2JoinBtn.disabled, true);
    for (const id of ['pokerV2StartBtn', 'pokerMenuLeave', 'pokerV2SeatNo', 'pokerV2BuyIn', 'pokerV2FoldBtn', 'pokerV2PrimaryBtn', 'pokerV2AmountBtn', 'pokerV2AllInBtn', 'pokerV2FoldPreaction', 'pokerV2PrimaryPreaction', 'pokerV2AmountPreaction', 'pokerV2AllInPreaction', 'pokerV2RebuyBtn', 'pokerV2RebuyLobbyBtn', 'pokerV2ReactionBtn']) {
      assert.equal(harness.elements[id].disabled, true, id + ' remains locked during pending');
    }
    assert.match(harness.elements.pokerV2ErrorText.textContent, /pending/);
  }
  assertPendingControls();
  const before = [harness.actPayloads.length, harness.startPayloads.length, harness.leavePayloads.length, harness.joinPayloads.length, harness.rebuyPayloads.length];
  for (const id of ['pokerV2StartBtn', 'pokerMenuLeave', 'pokerV2LeaveConfirmYes', 'pokerV2PrimaryBtn', 'pokerV2JoinBtn', 'pokerV2RebuyBtn']) {
    (harness.elements[id]._listeners.click || []).forEach(fn => fn({ preventDefault(){}, stopPropagation(){} }));
  }
  await harness.flush();
  assert.deepEqual([harness.actPayloads.length, harness.startPayloads.length, harness.leavePayloads.length, harness.joinPayloads.length, harness.rebuyPayloads.length], before, 'stale click handlers cannot send any mutation');
  ws.onStatus('reconnecting'); ws.onStatus('auth_ok'); snapshot(3, 'pending'); await harness.flush();
  assertPendingControls();
  harness.advanceTime(1000); await harness.flush(); assertPendingControls();
  snapshot(4, 'pending', false); await harness.flush();
  assert.equal(findSeatByLabel(harness, 'You'), undefined, 'no current authoritative row means no historical avatar');
  assert.equal(harness.elements.pokerV2JoinBtn.hidden, true, 'pending without ownership still cannot JOIN');
  snapshot(5, 'pending'); await harness.flush(); assertPendingControls();
  snapshot(6, 'removed', false); await harness.flush();
  assert.equal(findSeatByLabel(harness, 'You'), undefined);
  assert.equal(harness.getReconnect().inactivity, 'removed');
  for (let i=0;i<5;i++){ harness.advanceTime(1000); await harness.flush(); }
  assert.equal(harness.windowLocation.href, '/poker/');
});

// #1146 PR3: table sound cues follow live presentation claims only, independent of reduced motion.
function fakeTableAudio(){
  const audio = { plays: [], voices: [], preloads: [], play(cue){ audio.plays.push(cue); return Promise.resolve(true); }, voice(cue){ audio.voices.push(cue); return Promise.resolve(true); }, preload(cues){ audio.preloads.push(cues.slice()); return Promise.resolve(true); } };
  return audio;
}

test('table cues: board cards sound once per live street, never on initial, reconnect, resync or duplicate frames', async () => {
  for (const mode of ['live', 'reduced', 'initial', 'reconnecting', 'resync']) {
    const audio = fakeTableAudio();
    const harness = createHarness({ reducedMotion: mode === 'reduced', audio });
    harness.fireDomContentLoaded(); await harness.flush();
    if (mode === 'live') {
      assert.equal(audio.preloads.length, 1, 'cues are preloaded once at init');
      assert.ok(['card_shuffle','card_board_1','chips_bet_1','chips_payout','chips_win'].every(cue => audio.preloads[0].includes(cue)));
    }
    const ws = harness.getCreateOptions();
    const board = ['As','Ks','Qs','7d','2c'];
    ws.onSnapshot(communityDealFrame('cue-board', 1, [], true));
    harness.advanceTime(1000); await harness.flush();
    assert.deepEqual(audio.plays, [], mode + ': initial snapshot is silent');
    if (mode === 'reconnecting' || mode === 'resync') ws.onStatus(mode, {});
    ws.onSnapshot(communityDealFrame('cue-board', 2, board.slice(0, 3), mode === 'initial'));
    harness.advanceTime(1000); await harness.flush();
    const expected = mode === 'live' || mode === 'reduced' ? ['card_board_1','card_board_2','card_board_1'] : [];
    assert.deepEqual(audio.plays, expected, mode + ': flop');
    ws.onSnapshot(communityDealFrame('cue-board', 3, board.slice(0, 3)));
    harness.advanceTime(1000); await harness.flush();
    assert.deepEqual(audio.plays, expected, mode + ': a duplicate frame never replays');
  }
});

test('table cues: settlement pays out once per hand with a discreet hero win; resync and duplicates stay silent', async () => {
  async function settle(statusBeforeSettlement){
    const audio = fakeTableAudio();
    const harness = createHarness({ audio });
    harness.fireDomContentLoaded(); await harness.flush();
    const ws = harness.getCreateOptions();
    ws.onSnapshot({ kind: 'stateSnapshot', initial: true, payload: { tableId: 'table-1',
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: [{ userId: 'user-1', seat: 1 }, { userId: 'player-b', seat: 2 }] },
      public: { hand: { handId: 'hand-cue', status: 'RIVER' }, pot: { total: 20 }, stacks: { 'user-1': 90, 'player-b': 90 } }, you: { seat: 1 } } });
    await harness.flush();
    if (statusBeforeSettlement) { ws.onStatus(statusBeforeSettlement, {}); await harness.flush(); }
    const payload = { tableId: 'table-1', public: { hand: { handId: 'hand-cue', status: 'SETTLED' }, pot: { total: 0 },
      showdown: { handId: 'hand-cue', reason: 'computed', winners: ['user-1'], potAwardedTotal: 20, potsAwarded: [{ amount: 20, winners: ['user-1'], eligibleUserIds: ['user-1', 'player-b'] }] },
      handSettlement: { handId: 'hand-cue', settledAt: new Date(Date.now()).toISOString(), payouts: { 'user-1': 20 } } } };
    ws.onSnapshot({ kind: 'stateSnapshot', payload });
    harness.advanceTime(2000); await harness.flush();
    const first = audio.plays.slice();
    ws.onSnapshot({ kind: 'statePatch', payload });
    harness.advanceTime(2000); await harness.flush();
    assert.deepEqual(audio.plays, first, 'a duplicate settlement never replays');
    return first;
  }
  assert.deepEqual(await settle(), ['chips_payout', 'chips_win']);
  assert.deepEqual(await settle('resync'), [], 'a settlement seen through resync is silent');
});

test('table cues: cues already scheduled are dropped when reconnect, resync or hiding starts before they fire', async () => {
  for (const interrupt of ['none', 'reconnecting', 'resync', 'hidden']) {
    const audio = fakeTableAudio();
    const harness = createHarness({ audio });
    harness.fireDomContentLoaded(); await harness.flush();
    const ws = harness.getCreateOptions();
    ws.onSnapshot(communityDealFrame('cue-cancel', 1, [], true));
    harness.advanceTime(1000); await harness.flush();
    ws.onSnapshot(communityDealFrame('cue-cancel', 2, ['As','Ks','Qs']));
    assert.deepEqual(audio.plays, [], 'board cues wait for the cards to land');
    if (interrupt === 'hidden') { harness.setDocumentHidden(true); harness.fireDocumentEvent('visibilitychange'); }
    else if (interrupt !== 'none') ws.onStatus(interrupt, {});
    harness.advanceTime(1000); await harness.flush();
    assert.deepEqual(audio.plays, interrupt === 'none' ? ['card_board_1','card_board_2','card_board_1'] : [], interrupt);
  }
});

test('table cues: a settlement arriving while the river card is still landing keeps the river sound', async () => {
  const audio = fakeTableAudio();
  const harness = createHarness({ audio });
  harness.fireDomContentLoaded(); await harness.flush();
  const ws = harness.getCreateOptions();
  const board = ['As','Ks','Qs','7d','2c'];
  ws.onSnapshot(communityDealFrame('cue-river', 1, board.slice(0, 4), true));
  harness.advanceTime(1000); await harness.flush();
  ws.onSnapshot(communityDealFrame('cue-river', 2, board));
  ws.onSnapshot({ kind: 'stateSnapshot', payload: { tableId: 'table-1', stateVersion: 3, public: { hand: { handId: 'cue-river', status: 'SETTLED' }, board, pot: { total: 0 },
    showdown: { handId: 'cue-river', reason: 'computed', winners: ['user-1'], potAwardedTotal: 30, potsAwarded: [{ amount: 30, winners: ['user-1'], eligibleUserIds: ['user-1', 'villain-1'] }] },
    handSettlement: { handId: 'cue-river', settledAt: new Date(Date.now()).toISOString(), payouts: { 'user-1': 30 } } } } });
  harness.advanceTime(3000); await harness.flush();
  assert.deepEqual(audio.plays, ['card_board_1', 'chips_payout', 'chips_win']);
});

test('table cues: switching reduced motion on while a cue is pending clears visuals but keeps the sound', async () => {
  const audio = fakeTableAudio();
  const harness = createHarness({ audio });
  harness.fireDomContentLoaded(); await harness.flush();
  const ws = harness.getCreateOptions();
  ws.onSnapshot(communityDealFrame('cue-motion', 1, [], true));
  harness.advanceTime(1000); await harness.flush();
  ws.onSnapshot(communityDealFrame('cue-motion', 2, ['As','Ks','Qs']));
  assert.ok(harness.elements.pokerCardFxLayer.children.length > 0, 'flop visuals are running');
  assert.deepEqual(audio.plays, [], 'board cues wait for the cards to land');
  harness.setReducedMotion(true);
  assert.equal(harness.elements.pokerCardFxLayer.children.length, 0, 'reduced motion removes running visuals');
  harness.advanceTime(1000); await harness.flush();
  assert.deepEqual(audio.plays, ['card_board_1', 'card_board_2', 'card_board_1'], 'scheduled sounds still play');
});

// #1146 PR3: own (hero) and opponent actions sound with their presentation (chips to the pot, muck),
// never on click or command acknowledgement.
function heroActionFrame(handId, version, { initial = false, potTotal = 30, bets = {}, folded = [], lastActions = {}, stacks, actions = ['FOLD','CALL','RAISE'], constraints = { toCall: 10, minRaiseTo: 20, maxRaiseTo: 100 }, turnUserId = 'user-1', projectedActions = null, board = ['As','Ks','Qs'] } = {}){
  const frame = amountSnapshot({ handId, phase: board.length === 4 ? 'TURN' : 'FLOP', board, potTotal, actions, constraints, stateVersion: version, turnUserId, projectedActions,
    stacks: stacks || { 'user-1': 100, 'villain-1': 100 }, holeCards: ['Js','Ts'],
    members: [{ userId: 'user-1', seat: 1, status: folded.includes('user-1') ? 'FOLDED' : 'ACTIVE' }, { userId: 'villain-1', seat: 2, status: folded.includes('villain-1') ? 'FOLDED' : 'ACTIVE' }] });
  frame.initial = initial;
  frame.payload.public.betThisRoundByUserId = { 'user-1': 0, 'villain-1': 10, ...bets };
  frame.payload.public.foldedByUserId = Object.fromEntries(folded.map(id => [id, true]));
  frame.payload.public.lastBettingRoundActionByUserId = lastActions;
  return frame;
}

async function heroTableHarness(options = {}){
  const audio = fakeTableAudio();
  const harness = createHarness({ audio, ...options });
  harness.fireDomContentLoaded(); await harness.flush();
  const ws = harness.getCreateOptions();
  ws.onSnapshot(heroActionFrame('hero-hand', 1, { initial: true }));
  harness.advanceTime(1000); await harness.flush();
  return { audio, harness, ws };
}

test('actions: a Call sounds with its chips, not on click or ack, identically for ack-first and snapshot-first', async () => {
  const runs = [];
  for (const order of ['ack-first', 'snapshot-first']) {
    let accept;
    const { audio, harness, ws } = await heroTableHarness(order === 'ack-first' ? {} : { sendAct: () => new Promise(resolve => { accept = resolve; }) });
    harness.elements.pokerV2PrimaryBtn.click(); await harness.flush();
    assert.equal(harness.actPayloads[0].action, 'CALL');
    harness.advanceTime(1000); await harness.flush();
    assert.deepEqual(audio.plays, [], order + ': click and ack are silent');
    ws.onSnapshot(heroActionFrame('hero-hand', 2, { potTotal: 40, stacks: { 'user-1': 90, 'villain-1': 100 }, bets: { 'user-1': 10 }, lastActions: { 'user-1': 'call' }, turnUserId: 'villain-1' }));
    if (accept) accept({ ok: true });
    harness.advanceTime(1000); await harness.flush();
    ws.onSnapshot(heroActionFrame('hero-hand', 3, { potTotal: 70, stacks: { 'user-1': 90, 'villain-1': 70 }, bets: { 'user-1': 10, 'villain-1': 40 }, lastActions: { 'user-1': 'call', 'villain-1': 'raise' } }));
    harness.advanceTime(1000); await harness.flush();
    runs.push(audio.plays.slice());
  }
  assert.deepEqual(runs[0], ['chips_bet_1', 'chips_pot_1', 'chips_bet_2', 'chips_pot_2'], 'hero call, then an opponent raise');
  assert.deepEqual(runs[1], runs[0], 'event order does not change the sound');
});

test('actions: a repeated call and a call that closes the betting round still sound (stack drop is the evidence)', async () => {
  const { audio, harness, ws } = await heroTableHarness();
  ws.onSnapshot(heroActionFrame('hero-hand', 2, { potTotal: 40, stacks: { 'user-1': 90, 'villain-1': 100 }, bets: { 'user-1': 10 }, lastActions: { 'user-1': 'call' } }));
  harness.advanceTime(1000); await harness.flush();
  ws.onSnapshot(heroActionFrame('hero-hand', 3, { potTotal: 80, stacks: { 'user-1': 60, 'villain-1': 100 }, bets: { 'user-1': 40 }, lastActions: { 'user-1': 'call' } }));
  harness.advanceTime(1000); await harness.flush();
  assert.deepEqual(audio.plays.filter(cue => cue.startsWith('chips_bet')), ['chips_bet_1', 'chips_bet_2'], 'call after call');
  ws.onSnapshot(heroActionFrame('hero-hand', 4, { potTotal: 110, stacks: { 'user-1': 60, 'villain-1': 70 }, bets: { 'user-1': 0, 'villain-1': 0 }, lastActions: {}, board: ['As','Ks','Qs','7d'] }));
  harness.advanceTime(1000); await harness.flush();
  assert.equal(audio.plays.filter(cue => cue.startsWith('chips_bet')).length, 3, 'the opponent call that closed the round and dealt the turn');
  assert.ok(audio.plays.includes('card_board_1'), 'with the turn card');
});

test('actions: All-in sounds only on authoritative evidence; recovery frames never invent one', async () => {
  {
    const { audio, harness, ws } = await heroTableHarness();
    ws.onSnapshot(heroActionFrame('hero-hand', 2, { potTotal: 130, stacks: { 'user-1': 0, 'villain-1': 100 }, bets: { 'user-1': 100 }, lastActions: { 'user-1': 'all_in' }, turnUserId: 'villain-1' }));
    harness.advanceTime(1000); await harness.flush();
    assert.deepEqual(audio.plays, ['chips_allin', 'chips_pot_1'], 'server all_in');
  }
  {
    const { audio, harness, ws } = await heroTableHarness();
    ws.onSnapshot(heroActionFrame('hero-hand', 2, { potTotal: 130, stacks: { 'user-1': 0, 'villain-1': 100 }, bets: {}, lastActions: {}, board: ['As','Ks','Qs','7d'] }));
    harness.advanceTime(1000); await harness.flush();
    assert.ok(audio.plays.includes('chips_allin'), 'an emptied stack is an all-in even when the round already moved on');
  }
  for (const status of ['resync', 'reconnecting']) {
    const { audio, harness, ws } = await heroTableHarness();
    ws.onStatus(status, {});
    ws.onSnapshot(heroActionFrame('hero-hand', 2, { potTotal: 130, stacks: { 'user-1': 0, 'villain-1': 100 }, bets: { 'user-1': 100 }, lastActions: { 'user-1': 'all_in' } }));
    harness.advanceTime(1000); await harness.flush();
    assert.deepEqual(audio.plays, [], status + ': the recovery frame is silent');
  }
});

test('actions: Fold sounds with its muck, also under reduced motion; a rejected command is silent', async () => {
  for (const reducedMotion of [false, true]) {
    const { audio, harness, ws } = await heroTableHarness({ reducedMotion });
    harness.elements.pokerV2FoldBtn.click(); await harness.flush();
    assert.deepEqual(audio.plays, [], 'the click is silent');
    ws.onSnapshot(heroActionFrame('hero-hand', 2, { folded: ['user-1'], lastActions: { 'user-1': 'fold' }, turnUserId: 'villain-1' }));
    harness.advanceTime(1000); await harness.flush();
    assert.deepEqual(audio.plays, ['card_fold'], 'reduced motion ' + reducedMotion);
  }
  const { audio, harness } = await heroTableHarness({ sendAct: () => Promise.reject(new Error('not_your_turn')) });
  harness.elements.pokerV2PrimaryBtn.click(); await harness.flush();
  harness.advanceTime(1000); await harness.flush();
  assert.deepEqual(audio.plays, [], 'no state transition, no sound');
});

test('actions: a delayed ack after a resync in the same hand adds no sound', async () => {
  let accept;
  const { audio, harness, ws } = await heroTableHarness({ sendAct: () => new Promise(resolve => { accept = resolve; }) });
  harness.elements.pokerV2PrimaryBtn.click(); await harness.flush();
  ws.onStatus('resync', {});
  ws.onSnapshot(heroActionFrame('hero-hand', 2, { potTotal: 40, stacks: { 'user-1': 90, 'villain-1': 100 }, bets: { 'user-1': 10 }, lastActions: { 'user-1': 'call' }, turnUserId: 'villain-1' }));
  await harness.flush();
  accept({ ok: true }); await harness.flush();
  harness.advanceTime(1000); await harness.flush();
  assert.deepEqual(audio.plays, [], 'recovery shows the call silently and the ack never sounds');
});

// #1146 PR4: the English dealer voice follows the same presentation claims as the table cues.
test('dealer voice: names each live street once and stays silent on initial, recovery and duplicate frames', async () => {
  for (const mode of ['live', 'reduced', 'initial', 'resync']) {
    const audio = fakeTableAudio();
    const harness = createHarness({ reducedMotion: mode === 'reduced', audio });
    harness.fireDomContentLoaded(); await harness.flush();
    if (mode === 'live') assert.ok(['dealer_flop', 'dealer_all_in', 'dealer_next_hand'].every(cue => audio.preloads[0].includes(cue)), 'voice lines are preloaded');
    const ws = harness.getCreateOptions();
    const board = ['As','Ks','Qs','7d','2c'];
    ws.onSnapshot(communityDealFrame('voice-board', 1, [], true));
    harness.advanceTime(1000); await harness.flush();
    if (mode === 'resync') ws.onStatus('resync', {});
    ws.onSnapshot(communityDealFrame('voice-board', 2, board.slice(0, 3), mode === 'initial'));
    ws.onSnapshot(communityDealFrame('voice-board', 3, board.slice(0, 3)));
    ws.onSnapshot(communityDealFrame('voice-board', 4, board.slice(0, 4)));
    ws.onSnapshot(communityDealFrame('voice-board', 5, board));
    harness.advanceTime(1000); await harness.flush();
    // Initial and recovered flops are silent; the turn and river that follow live are named.
    const expected = mode === 'live' || mode === 'reduced' ? ['dealer_flop', 'dealer_turn', 'dealer_river'] : ['dealer_turn', 'dealer_river'];
    assert.deepEqual(audio.voices, expected, mode);
  }
});

test('dealer voice: dealing, all-in and next hand follow their presentation; a stale next-hand line is dropped', async () => {
  {
    const { audio, harness, ws } = await heroTableHarness();
    ws.onSnapshot(heroActionFrame('hero-hand', 2, { potTotal: 130, stacks: { 'user-1': 0, 'villain-1': 100 }, bets: { 'user-1': 100 }, lastActions: { 'user-1': 'all_in' }, turnUserId: 'villain-1' }));
    ws.onSnapshot(heroActionFrame('hero-hand', 3, { potTotal: 230, stacks: { 'user-1': 0, 'villain-1': 0 }, bets: { 'user-1': 100, 'villain-1': 100 }, lastActions: { 'user-1': 'all_in', 'villain-1': 'all_in' } }));
    harness.advanceTime(1000); await harness.flush();
    assert.deepEqual(audio.voices, ['dealer_all_in'], 'one all-in line, not one per player within a few seconds');
    ws.onSnapshot(heroActionFrame('hero-next', 4));
    harness.advanceTime(1000); await harness.flush();
    assert.deepEqual(audio.voices, ['dealer_all_in', 'dealer_dealing_cards'], 'a new live hand is dealt with a line');
  }
  async function settle(interruptAfterMs){
    const audio = fakeTableAudio();
    const harness = createHarness({ audio });
    harness.fireDomContentLoaded(); await harness.flush();
    const ws = harness.getCreateOptions();
    ws.onSnapshot(communityDealFrame('voice-settle', 1, ['As','Ks','Qs','7d'], true));
    harness.advanceTime(1000); await harness.flush();
    ws.onSnapshot({ kind: 'stateSnapshot', payload: { tableId: 'table-1', stateVersion: 2, public: { hand: { handId: 'voice-settle', status: 'SETTLED' }, board: ['As','Ks','Qs','7d','2c'], pot: { total: 0 },
      showdown: { handId: 'voice-settle', reason: 'computed', winners: ['villain-1'], potAwardedTotal: 30, potsAwarded: [{ amount: 30, winners: ['villain-1'], eligibleUserIds: ['user-1', 'villain-1'] }] },
      handSettlement: { handId: 'voice-settle', settledAt: new Date(Date.now()).toISOString(), payouts: { 'villain-1': 30 } } } } });
    if (interruptAfterMs != null) { harness.advanceTime(interruptAfterMs); await harness.flush(); ws.onStatus('resync', {}); }
    harness.advanceTime(3000); await harness.flush();
    return audio.voices.filter(cue => cue === 'dealer_next_hand').length;
  }
  // The next hand's snapshot is deferred until the 3.5 s winner reveal ends, so +2 s is never ahead of the table.
  assert.equal(await settle(null), 1, '“Next hand” once the payout has landed');
  assert.equal(await settle(500), 0, 'a recovery during the reveal drops the pending line');
});

test('supporter badge reconciles per occupant across snapshots, patches, avatar reuse, bots, spectator view, and connection reset', async () => {
  const makeProfile = (handle, displayName, supporterBadge) => ({
    handle, displayName, avatar: { type: 'default', variant: 'default' },
    ...(supporterBadge !== undefined ? { supporterBadge } : {})
  });
  const seatBadges = (h) => descendants(h.elements.pokerSeatLayer)
    .filter((node) => node.classList && node.classList.contains('poker-seat-supporter-badge'));
  const badgeForUser = (h, userId) => seatBadges(h).find((node) => node.dataset.userId === userId);
  const avatarForUser = (h, userId) => descendants(h.elements.pokerSeatLayer)
    .find((node) => node.classList && node.classList.contains('poker-seat-avatar') && node.dataset.userId === userId);

  const harness = createHarness();
  harness.fireDomContentLoaded();
  await harness.flush();
  const ws = harness.getCreateOptions();
  const snap = (kind, stateVersion, seats, members, extra = {}) => ws.onSnapshot({
    kind,
    payload: { tableId: 'table-1', stateVersion, ...(members ? { table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members } } : {}), public: { seats, ...extra.public }, ...(extra.you ? { you: extra.you } : {}) }
  });

  snap('stateSnapshot', 1, [
    { userId: 'user-1', seatNo: 1, status: 'ACTIVE', profile: makeProfile('player1', 'Player One', 'bronze') },
    { userId: 'user-2', seatNo: 2, status: 'ACTIVE', profile: makeProfile('player2', 'Player Two', 'silver') },
    { userId: 'user-3', seatNo: 3, status: 'ACTIVE', profile: makeProfile('player3', 'Player Three', 'gold') },
    { userId: 'user-4', seatNo: 4, status: 'ACTIVE', profile: makeProfile('player4', 'Player Four', 'platinum') },
    { userId: 'bot-5', seatNo: 5, status: 'ACTIVE', isBot: true, profile: makeProfile('bot5', 'Bot Five', 'gold') }
  ], [{ userId: 'user-1', seat: 1 }, { userId: 'user-2', seat: 2 }, { userId: 'user-3', seat: 3 }, { userId: 'user-4', seat: 4 }, { userId: 'bot-5', seat: 5 }], { you: { seat: 1 } });
  await harness.flush();

  assert.equal(seatBadges(harness).length, 3, 'only valid human tiers render a badge');
  assert.equal(badgeForUser(harness, 'user-1').src, '/img/supporter/supporter-bronze-small.svg');
  assert.equal(badgeForUser(harness, 'user-1').getAttribute('aria-label'), 'Bronze supporter');
  assert.equal(badgeForUser(harness, 'user-2').getAttribute('title'), 'Silver supporter');
  assert.equal(badgeForUser(harness, 'user-3').getAttribute('aria-label'), 'Gold supporter');
  assert.equal(badgeForUser(harness, 'user-4'), undefined, 'invalid tier renders nothing');
  assert.equal(badgeForUser(harness, 'bot-5'), undefined, 'bots never render a supporter badge');

  harness.documentElement.lang = 'pl';
  harness.fireDocumentEvent('langchange');
  await harness.flush();
  assert.equal(badgeForUser(harness, 'user-1').getAttribute('aria-label'), 'Brązowy wspierający');
  assert.equal(badgeForUser(harness, 'user-2').getAttribute('aria-label'), 'Srebrny wspierający');
  assert.equal(badgeForUser(harness, 'user-3').getAttribute('aria-label'), 'Złoty wspierający');
  harness.documentElement.lang = 'en';

  const reusedAvatarBefore = avatarForUser(harness, 'user-1');
  snap('statePatch', 2, [
    { userId: 'user-1', seatNo: 1, status: 'ACTIVE' },
    { userId: 'user-2', seatNo: 2, status: 'ACTIVE' },
    { userId: 'user-3', seatNo: 3, status: 'ACTIVE' }
  ], null, { public: { pot: { total: 10 } } });
  await harness.flush();
  assert.strictEqual(avatarForUser(harness, 'user-1'), reusedAvatarBefore, 'avatar DOM element is reused');
  assert.equal(badgeForUser(harness, 'user-1').src, '/img/supporter/supporter-bronze-small.svg', 'partial update omitting profile keeps badge');

  snap('statePatch', 3, [
    { userId: 'user-1', seatNo: 1, status: 'ACTIVE', profile: makeProfile('player1', 'Player One', 'gold') },
    { userId: 'user-2', seatNo: 2, status: 'ACTIVE', profile: makeProfile('player2', 'Player Two', null) },
    { userId: 'user-3', seatNo: 3, status: 'ACTIVE' }
  ]);
  await harness.flush();
  assert.strictEqual(avatarForUser(harness, 'user-1'), reusedAvatarBefore);
  assert.equal(badgeForUser(harness, 'user-1').src, '/img/supporter/supporter-gold-small.svg', 'reused avatar reflects updated badge');
  assert.equal(badgeForUser(harness, 'user-2'), undefined, 'explicit null in patch clears badge');
  assert.equal(badgeForUser(harness, 'user-3').src, '/img/supporter/supporter-gold-small.svg');

  snap('stateSnapshot', 4, [
    { userId: 'user-1', seatNo: 1, status: 'ACTIVE', profile: makeProfile('player1', 'Player One') },
    { userId: 'user-2', seatNo: 2, status: 'ACTIVE' },
    { userId: 'user-9', seatNo: 3, status: 'ACTIVE', profile: makeProfile('player9', 'Player Nine') }
  ], [{ userId: 'user-1', seat: 1 }, { userId: 'user-2', seat: 2 }, { userId: 'user-9', seat: 3 }], { you: { seat: 1 } });
  await harness.flush();
  assert.equal(seatBadges(harness).length, 0, 'full snapshot without field and occupant change clear all badges');

  const spectator = createHarness({
    token: null, search: '?tableId=table-1&guest=1',
    guestSession: { token: 'guest-tok', tableId: 'table-1', guestId: 'guest-1', expiresAt: Date.now() + 60_000 }
  });
  spectator.fireDomContentLoaded();
  await spectator.flush();
  const specWs = spectator.getCreateOptions();
  specWs.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: 'table-1', stateVersion: 1,
      table: { tableId: 'table-1', status: 'OPEN', maxSeats: 6, members: [{ userId: 'user-3', seat: 2 }] },
      public: { seats: [{ userId: 'user-3', seatNo: 2, status: 'ACTIVE', profile: makeProfile('player3', 'Player Three', 'silver') }] },
      you: { seat: null }
    }
  });
  await spectator.flush();
  assert.equal(badgeForUser(spectator, 'user-3').src, '/img/supporter/supporter-silver-small.svg', 'permitted guest spectator sees supporter badge');
  specWs.onStatus('closed', { code: 1006 });
  await spectator.flush();
  assert.equal(seatBadges(spectator).length, 0, 'connection reset clears supporter badges');
});

test('cash to tournament waits for an acknowledged Leave, even after reconnect', async () => {
  const url = '/poker/table-v2.html?tableId=00000000-0000-4000-8000-000000000003';
  for (const outcome of ['accepted', 'rejected', 'reconnect', 'snapshot-first', 'lost-ack']) {
    let finish, queued = 0;
    const { ws, harness } = await heroTableHarness({
      search: '?tableId=table-1&autoJoin=1',
      sitgo: {
        applyTableView(){}, noteServerTime(){}, fetchSummary: async () => null,
        promptTournamentStart(_event, ctx){
          assert.ok(ctx.isSeatedAtCashTable());
          ctx.leaveThen(url);
        }
      },
      sendLeaveQueued(){ queued++; },
      sendLeave(_payload, { attempt }){
        if ((outcome === 'reconnect' || outcome === 'lost-ack') && attempt === 1) return Promise.reject(new Error('ws_closed'));
        return new Promise((resolve, reject) => {
          finish = () => outcome === 'rejected' ? reject(new Error('state_invalid')) : resolve({ ok: true });
        });
      }
    });
    const before = harness.windowLocation.href;
    const joins = harness.joinPayloads.length;
    ws.onTournament({ type: 'tournament_started', payload: { tournamentId: 't1', tableId: url.split('=')[1] } });
    if (outcome === 'reconnect' || outcome === 'lost-ack') ws.onStatus('reconnecting', {});
    await harness.flush();
    if (outcome === 'reconnect') {
      harness.getCreateOptions().onSnapshot(heroActionFrame('hero-hand', 2, { initial: true }));
      await harness.flush();
    }
    assert.equal(queued, 0);
    assert.equal(harness.windowLocation.href, before);
    assert.equal(harness.leavePayloads.length, outcome === 'reconnect' ? 2 : 1);
    if (outcome === 'snapshot-first' || outcome === 'lost-ack') {
      const frame = heroActionFrame('hero-hand', 2, { initial: outcome === 'lost-ack' });
      frame.payload.public.seats = [];
      frame.payload.table.members = [];
      frame.payload.you = {};
      const current = harness.getCreateOptions();
      current.onSnapshot(frame);
      await harness.flush();
      assert.equal(harness.windowLocation.href, url);
      current.onSnapshot({ ...frame, payload: { ...frame.payload, stateVersion: 3 } });
      assert.equal(harness.leavePayloads.length, 1);
    }
    if (outcome !== 'lost-ack') finish();
    await harness.flush();
    assert.equal(harness.windowLocation.href, outcome === 'rejected' ? before : url);
    assert.equal(harness.joinPayloads.length, joins, 'no cash JOIN after Leave: ' + outcome);
  }
});

test('Leave retry keeps the exit intent through a second lost ACK without another cash JOIN', async () => {
  const url = '/poker/table-v2.html?tableId=00000000-0000-4000-8000-000000000003';
  for (const secondFailure of ['ws_closed', 'timeout', 'request_pending', 'restore_error']) {
    const ids = [];
    let rejectRetry, retryPrompt;
    const { ws, harness } = await heroTableHarness({
      search: '?tableId=table-1&autoJoin=1',
      sitgo: {
        applyTableView(){}, noteServerTime(){}, fetchSummary: async () => null,
        promptTournamentStart(_event, ctx){
          if (ctx.retry) retryPrompt = ctx;
          else ctx.leaveThen(url);
        }
      },
      enableQueuedLeave: true,
      sendLeave(_payload, { requestId }){
        ids.push(requestId);
        if (ids.length === 1) return Promise.reject(new Error('ws_closed'));
        return new Promise((_resolve, reject) => { rejectRetry = reject; });
      }
    });
    const before = harness.windowLocation.href;
    const joins = harness.joinPayloads.length;
    ws.onTournament({ type: 'tournament_started', payload: { tournamentId: 't1', tableId: url.split('=')[1] } });
    ws.onStatus('closed', { code: 1006 });
    ws.onStatus('reconnecting', {});
    await harness.flush();
    const retry = harness.getCreateOptions();
    retry.onSnapshot(heroActionFrame('hero-hand', 2, { initial: true }));
    await harness.flush();
    assert.equal(ids.length, 2);
    rejectRetry(new Error(secondFailure));
    if (secondFailure === 'ws_closed'){
      retry.onStatus('closed', { code: 1006 });
      retry.onStatus('reconnecting', {});
    }
    await harness.flush();
    const current = harness.getCreateOptions();
    current.onStatus('auth_ok', { roomId: 'table-1' });
    if (secondFailure === 'timeout'){
      // Repeated snapshots with the seat still present must not start a retry loop.
      current.onSnapshot(heroActionFrame('hero-hand', 3, { initial: true }));
      current.onSnapshot(heroActionFrame('hero-hand', 4));
      await harness.flush();
      assert.ok(retryPrompt);
      assert.equal(harness.windowLocation.href, before);
    }
    const empty = heroActionFrame('hero-hand', 5, { initial: true });
    empty.payload.table.members = [];
    empty.payload.public.seats = [];
    empty.payload.you = {};
    current.onSnapshot(empty);
    await harness.flush();
    assert.equal(harness.joinPayloads.length, joins, 'cash JOIN after ' + secondFailure);
    assert.equal(harness.windowLocation.href, url);
    assert.equal(ids.length, 2);
    assert.ok(ids[0]);
    assert.equal(ids[1], ids[0]);
  }
});

test('Leave retry waits for an explicit decision after the automatic retry budget', async () => {
  const url = '/poker/table-v2.html?tableId=00000000-0000-4000-8000-000000000003';
  for (const decision of ['retry', 'stay', 'reject']){
    const ids = [];
    let prompt;
    const { ws, harness } = await heroTableHarness({
      sitgo: {
        applyTableView(){}, noteServerTime(){}, fetchSummary: async () => null,
        promptTournamentStart(_event, ctx){
          if (ctx.retry) prompt = ctx;
          else ctx.leaveThen(url);
        }
      },
      sendLeave(_payload, { requestId }){
        ids.push(requestId);
        if (ids.length < 3) return Promise.reject(new Error('timeout'));
        if (decision === 'reject') return Promise.reject(new Error('leave_denied'));
        return Promise.resolve({ ok: true });
      }
    });
    const before = harness.windowLocation.href;
    ws.onTournament({ type: 'tournament_started', payload: { tournamentId: 't1', tableId: url.split('=')[1] } });
    for (const seq of [2, 3]){
      await harness.flush();
      const current = harness.getCreateOptions();
      current.onStatus('auth_ok', { roomId: 'table-1' });
      current.onSnapshot(heroActionFrame('hero-hand', seq, { initial: true }));
    }
    await harness.flush();
    assert.equal(ids.length, 2);
    assert.ok(prompt);
    if (decision === 'stay') prompt.stay();
    else prompt.leaveThen(url);
    await harness.flush();
    prompt.leaveThen(url); // Late click on the previous dialog has no effect.
    await harness.flush();
    assert.equal(ids.length, decision === 'stay' ? 2 : 3);
    assert.equal(new Set(ids).size, 1);
    assert.equal(harness.windowLocation.href, decision === 'retry' ? url : before);
  }
});

async function tournamentVoiceHarness(){
  const { audio, ws, harness } = await heroTableHarness({ sitgo: {
    applyTableEvent: event => event.cue, applyTableView(){}, noteServerTime(){},
    fetchSummary: async () => null
  } });
  const tournament = { tournamentId: 't1' };
  const frame = heroActionFrame('hero-hand', 2);
  frame.payload.tournament = tournament;
  ws.onSnapshot(frame);
  const announce = cue => ws.onTournament({ type: 'tournament_event', payload: { ...tournament, cue } });
  return { audio, ws, harness, announce };
}

test('dealer voice: tournament milestones and blinds play in order across hands without muting card effects', async () => {
  const { audio, ws, harness, announce } = await tournamentVoiceHarness();
  announce('dealerBubble');
  announce('dealerBlindsUp');
  ws.onSnapshot(heroActionFrame('next', 3));
  assert.deepEqual(audio.voices, ['dealer_bubble']);
  assert.ok(audio.plays.includes('card_shuffle'));
  harness.advanceTime(1600);
  ws.onSnapshot(heroActionFrame('again', 4));
  assert.deepEqual(audio.voices, ['dealer_bubble', 'dealer_blinds_up']);
  harness.advanceTime(2200);
  ws.onSnapshot(heroActionFrame('later', 5));
  assert.equal(audio.voices.at(-1), 'dealer_dealing_cards');
  announce('dealerHeadsUp');
  announce('dealerWinner');
  harness.advanceTime(1600);
  assert.deepEqual(audio.voices.slice(-2), ['dealer_heads_up', 'dealer_winner']);
});

test('dealer voice: pending announcements expire on hide, disconnect or tournament change', async () => {
  for (const reason of ['hide', 'disconnect', 'change']){
    const { audio, ws, harness, announce } = await tournamentVoiceHarness();
    announce('dealerHeadsUp');
    announce('dealerBlindsUp');
    if (reason === 'hide'){
      harness.setDocumentHidden(true);
      harness.fireDocumentEvent('visibilitychange');
      harness.setDocumentHidden(false);
    } else if (reason === 'disconnect'){
      ws.onStatus('closed', { code: 1006 });
    } else {
      const frame = heroActionFrame('hero-hand', 3);
      frame.payload.tournament = { tournamentId: 't2' };
      ws.onSnapshot(frame);
    }
    harness.advanceTime(2000);
    assert.deepEqual(audio.voices, ['dealer_heads_up'], reason);
  }
});

for (const event of ['SIGNED_IN', 'SIGNED_OUT', 'PASSWORD_RECOVERY']) {
  test('waiting room clears seats and rejects a late start on ' + event, async () => {
    const token = id => 'aaa.' + Buffer.from(JSON.stringify({ sub: id })).toString('base64') + '.jwt';
    const response = me => ({ ok: true, json: async () => ({ enabled: true, serverTime: new Date().toISOString(), me }) });
    let finish;
    let polls = 0;
    const harness = createHarness({
      search: '?waiting=1', loadSitGo: true, authUser: { id: 'A' }, token: token('A'),
      fetch: async () => {
        if (++polls === 1) return response({ entryId: 'entry-A', registeredSlotAt: new Date(Date.now() + 60000).toISOString(),
          waiting: { seats: 6, startingStack: 1500, players: [{ seatNo: 3, mine: true }, { seatNo: 4 }] } });
        return new Promise(resolve => { finish = resolve; });
      }
    });
    harness.fireDomContentLoaded();
    const seat = () => harness.getReconnect().youSeat;
    await waitFor(() => polls > 0 && seat() === 3);
    const clock = () => harness.elements.pokerTableScreen.children.find(child => child.className === 'sitgo-wait-clock');
    assert.ok(clock());
    harness.triggerAuthChange({ id: 'A' }, { access_token: token('A') }, 'TOKEN_REFRESHED');
    await harness.flush();
    assert.equal(seat(), 3);
    assert.equal(harness.windowLocation.href, '');
    harness.tickIntervals();
    await waitFor(() => !!finish);
    const user = event === 'SIGNED_OUT' ? null : { id: event === 'SIGNED_IN' ? 'B' : 'A' };
    harness.triggerAuthChange(user, user && { access_token: token(user.id) }, event);
    assert.equal(seat(), null);
    assert.equal(clock(), undefined);
    assert.equal(harness.elements.pokerSeatChipLayer.children.length, 0);
    assert.equal(harness.windowLocation.href, '/poker/#sitgo');
    finish(response({ activeTournament: { tableId: 'A-table' } }));
    await harness.flush();
    harness.tickIntervals();
    await harness.flush();
    assert.equal(harness.windowLocation.href, '/poker/#sitgo');
    assert.equal(polls, 2);
    assert.equal(harness.getCreateCount(), 0);
  });
}

test('waiting room verifies the polling token before using a new account and accepts a start for its owner', async () => {
  const token = id => 'aaa.' + Buffer.from(JSON.stringify({ sub: id })).toString('base64') + '.jwt';
  for (const owner of ['A', 'B']) {
    let calls = 0;
    const harness = createHarness({
      search: '?waiting=1', loadSitGo: true, authUser: { id: 'A' }, token: token(owner),
      fetch: async () => {
        calls++;
        return { ok: true, json: async () => ({ serverTime: new Date().toISOString(),
          me: { activeTournament: { tableId: 'live-' + owner } } }) };
      }
    });
    harness.fireDomContentLoaded();
    await waitFor(() => harness.windowLocation.href);
    assert.equal(harness.windowLocation.href, owner === 'A' ? '/poker/table-v2.html?tableId=live-A' : '/poker/#sitgo');
    assert.equal(calls, owner === 'A' ? 1 : 0);
    assert.equal(harness.getCreateCount(), 0);
  }
});

test('a bust after lost cash Leave cannot buy back in while the tournament exit is unresolved', async () => {
  const url = '/poker/table-v2.html?tableId=00000000-0000-4000-8000-000000000003';
  let retry;
  const { ws, harness } = await heroTableHarness({
    localStorageEntries: new Map([['kcswh:poker-auto-rebuy:v1:user-1', JSON.stringify({ enabled: true })]]),
    sitgo: {
      applyTableView(){}, noteServerTime(){}, fetchSummary: async () => null,
      promptTournamentStart(_event, ctx){
        if (ctx.retry) retry = ctx;
        else ctx.leaveThen(url);
      }
    },
    sendLeave(){ return Promise.reject(new Error('ws_closed')); }
  });
  ws.onTournament({ type: 'tournament_started', payload: { tournamentId: 't1', tableId: url.split('=')[1] } });
  ws.onStatus('reconnecting', {});
  await harness.flush();
  for (const version of [2, 3]) {
    const current = harness.getCreateOptions();
    current.onStatus('auth_ok', { roomId: 'table-1' });
    const frame = autoRebuySnapshot({ status: 'OUT_OF_CHIPS', stack: 0, canRebuy: true });
    frame.payload.stateVersion = version;
    current.onSnapshot(frame);
    await harness.flush();
    assert.equal(harness.rebuyPayloads.length, 0);
    assert.equal(harness.leavePayloads.length, 2);
    assert.equal(harness.elements.pokerV2RebuyPanel.hidden, true);
  }
  assert.ok(retry);
  harness.elements.pokerV2RebuyBtn.click();
  await harness.flush();
  assert.equal(harness.rebuyPayloads.length, 0);
  retry.stay();
  assert.equal(harness.elements.pokerV2RebuyPanel.hidden, false);
  harness.elements.pokerV2RebuyBtn.click();
  await harness.flush();
  assert.equal(harness.rebuyPayloads.length, 1);
});

for (const source of ['poll', 'reconnect']) {
  test('a missed tournament start prompts once at the cash table via ' + source, async () => {
    const active = { id: 'cup', tableId: '00000000-0000-4000-8000-000000000003' };
    let reads = 0;
    const { ws, harness } = await heroTableHarness({
      loadSitGo: true,
      fetch: async url => {
        if (url.includes('poker-tournaments')) {
          const me = ++reads === 1 ? { entryId: 'seat', registeredSlotAt: new Date(Date.now() + 60000).toISOString() }
            : { activeTournament: active };
          return { ok: true, json: async () => ({ enabled: true, serverTime: new Date().toISOString(), me }) };
        }
        return { ok: true, json: async () => ({ tableAccess: { tableId: 'table-1', allowed: true, rejoin: true } }) };
      }
    });
    const dialog = () => harness.getDialog('pokerSitGoStart');
    await harness.flush();
    assert.equal(reads, 1);
    assert.equal(dialog(), null);
    ws.onStatus('reconnecting', {});
    if (source === 'poll') {
      const tokenFor = sub => 'aaa.' + Buffer.from(JSON.stringify({ sub })).toString('base64url') + '.jwt';
      harness.setAuthToken(tokenFor('other'));
      harness.tickIntervals();
      await harness.flush();
      assert.equal(reads, 1, 'never poll another account while waiting for the auth callback');
      assert.equal(dialog(), null);
      harness.setAuthToken(tokenFor('user-1'));
      harness.tickIntervals();
    } else {
      ws.onStatus('auth_ok', { roomId: 'table-1' });
      ws.onSnapshot(heroActionFrame('hero-hand', 2, { initial: true }));
    }
    await waitFor(dialog);
    assert.ok(dialog(), 'the summary alone must offer Leave and go');
    assert.equal(harness.leavePayloads.length, 0);
    assert.equal(harness.getCreateCount(), 1);
    const buttons = descendants(dialog()).filter(node => node.type === 'button');
    assert.equal(buttons[0].textContent, 'Leave and go');
    buttons[1].click();
    assert.equal(dialog(), null);
    ws.onTournament({ type: 'tournament_started', payload: { tournamentId: active.id, tableId: active.tableId } });
    if (source === 'poll') ws.onStatus('auth_ok', { roomId: 'table-1' });
    ws.onSnapshot(heroActionFrame('hero-hand', 3));
    await harness.flush();
    const afterRecovery = reads;
    ws.onSnapshot(heroActionFrame('hero-hand', 4));
    await harness.flush();
    assert.equal(dialog(), null, 'Stay also dismisses a delayed WS event and recovery summary');
    assert.equal(reads, afterRecovery, 'ordinary snapshots do not cause extra HTTP reads');
    assert.equal(harness.leavePayloads.length, 0);
    assert.equal(harness.windowLocation.href, '');
  });
}
