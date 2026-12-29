import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import test from 'node:test';

const root = process.cwd();
const source = fs.readFileSync(path.join(root, 'poker/poker.js'), 'utf8');

function makeElement(id){
  const element = {
    id,
    hidden: false,
    textContent: '',
    value: '0',
    className: '',
    classList: { add(){}, remove(){}, toggle(){}, contains(){ return false; } },
    disabled: false,
    dataset: {},
    style: {},
    children: [],
    parentNode: null,
    appendChild(child){ this.children.push(child); child.parentNode = this; return child; },
    append(...nodes){ nodes.forEach((child) => this.appendChild(child)); },
    prepend(...nodes){ nodes.reverse().forEach((child) => { this.children.unshift(child); child.parentNode = this; }); },
    removeChild(child){ this.children = this.children.filter((it) => it !== child); },
    attributes: {},
    setAttribute(name, value){ this.attributes[name] = String(value); },
    getAttribute(name){ return Object.hasOwn(this.attributes, name) ? this.attributes[name] : null; },
    removeAttribute(name){ delete this.attributes[name]; },
    focus(){},
    blur(){},
    _listeners: {},
    addEventListener(type, fn){ this._listeners[type] = this._listeners[type] || []; this._listeners[type].push(fn); },
    removeEventListener(){},
    click(){
      const handlers = this._listeners.click || [];
      handlers.forEach((fn) => fn({ preventDefault(){}, stopPropagation(){}, target: this }));
    }
  };
  Object.defineProperty(element, 'childElementCount', { get(){ return this.children.length; } });
  let innerHtmlValue = '';
  Object.defineProperty(element, 'innerHTML', {
    get(){ return innerHtmlValue; },
    set(value){
      innerHtmlValue = String(value == null ? '' : value);
      if (innerHtmlValue === '') {
        this.children = [];
      }
    }
  });
  return element;
}

function loadHooks(overrides){
  const localStorageStub = {
    getItem: () => null,
    setItem: () => {},
    removeItem: () => {},
  };
  const sandbox = {
    Buffer,
    window: {
      location: { pathname: '/poker/', search: '' },
      addEventListener: () => {},
      removeEventListener: () => {},
      __RUNNING_POKER_UI_TESTS__: true,
      KLog: overrides && overrides.klog,
    },
    document: {
      readyState: 'loading',
      addEventListener: () => {},
      getElementById: () => null,
      body: { innerHTML: '', appendChild: () => {}, removeChild: () => {} },
      visibilityState: 'visible',
      createElement: () => ({
        value: '',
        style: {},
        setAttribute: () => {},
        focus: () => {},
        select: () => {},
        setSelectionRange: () => {},
        remove: () => {},
        parentNode: null,
      }),
      execCommand: () => true,
    },
    URLSearchParams,
    Date,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    navigator: overrides && overrides.navigator ? overrides.navigator : { userAgent: 'node' },
    localStorage: localStorageStub,
    fetch: async () => { throw new Error('fetch not available in unit test'); },
    atob: (value) => Buffer.from(String(value), 'base64').toString('binary'),
    btoa: (value) => Buffer.from(String(value), 'binary').toString('base64'),
  };

  sandbox.window.document = sandbox.document;
  sandbox.window.navigator = sandbox.navigator;
  sandbox.window.localStorage = sandbox.localStorage;
  sandbox.window.fetch = sandbox.fetch;
  sandbox.window.atob = sandbox.atob;
  sandbox.window.btoa = sandbox.btoa;

  vm.createContext(sandbox);
  vm.runInContext(source, sandbox, { filename: 'poker/poker.js' });
  return { hooks: sandbox.window.__POKER_UI_TEST_HOOKS__, sandbox };
}

const base = loadHooks();
assert.ok(base.hooks, 'poker UI should expose test hooks when explicitly enabled');

const countdown = base.hooks.computeRemainingTurnSeconds(Date.now() + 30000, Date.now());
assert.ok(countdown > 0, 'countdown should be positive for future deadline in ms');

const countdownFromSeconds = base.hooks.computeRemainingTurnSeconds(Math.floor(Date.now() / 1000) + 30, Date.now());
assert.ok(countdownFromSeconds > 0, 'countdown should normalize second-based deadline values');

const showActions = base.hooks.shouldShowTurnActions({
  phase: 'PREFLOP',
  turnUserId: 'user-1',
  currentUserId: 'user-1',
  legalActions: ['FOLD', 'CALL'],
});
assert.equal(showActions, true, 'actions should render when it is the current user turn and legal actions exist');

const hideActions = base.hooks.shouldShowTurnActions({
  phase: 'PREFLOP',
  turnUserId: 'user-2',
  currentUserId: 'user-1',
  legalActions: ['FOLD', 'CALL'],
});
assert.equal(hideActions, true, 'action row should stay visible when fold is legal outside the current turn');

const hideActionsWithoutFold = base.hooks.shouldShowTurnActions({
  phase: 'PREFLOP',
  turnUserId: 'user-2',
  currentUserId: 'user-1',
  legalActions: ['CALL'],
});
assert.equal(hideActionsWithoutFold, false, 'non-acting player should still hide action row when fold is not legal');

const mixedLogs = [
  '[t] poker_join_click {"tableId":"1"}',
  '[t] poker_rt_event {"event":"insert"}',
  '[t] ws_open {}',
  '[t] poker_ws_auth_error {"code":"mint_failed"}',
  '[t] analytics_event {"message":"poker night starts"}',
  '[t] arcade_sidebar_open {}',
].join('\n');

const withLogs = loadHooks({
  klog: { getText: () => mixedLogs }
});
const dumpText = withLogs.hooks.getPokerDumpText();
assert.ok(dumpText.includes('poker_join_click'), 'dump should include poker UI log lines');
assert.ok(dumpText.includes('poker_rt_event'), 'dump should include realtime log lines');
assert.ok(dumpText.includes('ws_open'), 'dump should include websocket lifecycle lines');
assert.ok(!dumpText.includes('arcade_sidebar_open'), 'dump should exclude unrelated arcade lines');
assert.ok(!dumpText.includes('poker night starts'), 'dump should exclude non-diagnostic lines that only contain the plain word poker');
assert.equal(withLogs.hooks.getPokerDumpText(), dumpText, 'dump output should be idempotent when source logs are unchanged');

const emptyDump = loadHooks({ klog: { getText: () => 'arcade_only_line {}' } }).hooks.getPokerDumpText();
assert.equal(emptyDump, '', 'dump should be empty when no poker lines match');

let startedCount = 0;
const hookWithRecorder = loadHooks({
  klog: {
    start: () => { startedCount += 1; },
    status: () => ({ startedAt: 0 }),
  },
});
assert.equal(hookWithRecorder.hooks.ensurePokerRecorder(), true, 'recorder should start when available and not started');
assert.equal(startedCount, 1, 'recorder start should be invoked once');
assert.equal(hookWithRecorder.hooks.ensurePokerRecorder(), true, 'recorder ensure should be idempotent and safe when called repeatedly');
assert.equal(startedCount, 2, 'ensure should call start on repeated calls when status does not indicate started');

const alreadyStarted = loadHooks({
  klog: {
    start: () => { throw new Error('should not start when already started'); },
    status: () => ({ startedAt: Date.now() }),
  },
});
assert.equal(alreadyStarted.hooks.ensurePokerRecorder(), true, 'recorder ensure should no-op when already started');
assert.equal(loadHooks({ klog: null }).hooks.ensurePokerRecorder(), false, 'missing recorder should be handled safely');


const availability = base.hooks.resolveDevLogActionAvailability;
assert.ok(availability, 'dev action availability helper should be exposed for UI behavior tests');

const baseFlags = {
  devActionsEnabled: true,
  tableId: 'table-1',
  joinPending: false,
  leavePending: false,
  startHandPending: false,
  actPending: false,
  dumpLogsPending: false,
  copyLogPending: false,
};
assert.equal(availability(baseFlags).canDumpLogs, true, 'dump logs should be enabled when no action is pending');
assert.equal(availability(baseFlags).canCopyLog, true, 'copy log should be enabled when no action is pending');
assert.equal(
  base.hooks.buildPokerTableUrl('table-1', { seatNo: 3, autoJoin: true }),
  '/poker/table-v2.html?tableId=table-1&seatNo=3&autoJoin=1',
  'lobby routing helper should default user flows to v2 table url'
);
assert.match(source, /window\.location\.href = '\/account\.html';/, 'poker auth fallback should route to account page on the current deploy');

const dumpPendingFlags = Object.assign({}, baseFlags, { dumpLogsPending: true, copyLogPending: false });
assert.equal(availability(dumpPendingFlags).canDumpLogs, false, 'dump logs should be disabled when dump action is pending');
assert.equal(availability(dumpPendingFlags).canCopyLog, true, 'copy log should remain enabled when only dump action is pending');

const copyPendingFlags = Object.assign({}, baseFlags, { dumpLogsPending: false, copyLogPending: true });
assert.equal(availability(copyPendingFlags).canDumpLogs, true, 'dump logs should remain enabled when only copy action is pending');
assert.equal(availability(copyPendingFlags).canCopyLog, false, 'copy log should be disabled when copy action is pending');

let asyncClipboardText = null;
const asyncClipboardResult = loadHooks({
  navigator: { clipboard: { writeText: async (txt) => { asyncClipboardText = txt; } } },
});
assert.equal(await asyncClipboardResult.hooks.copyTextToClipboard('hello poker'), true, 'async clipboard path should succeed');
assert.equal(asyncClipboardText, 'hello poker', 'async clipboard path should copy exact text');

let fallbackCopied = false;
const fallback = loadHooks({
  navigator: {},
});
fallback.sandbox.document.execCommand = (cmd) => {
  fallbackCopied = cmd === 'copy';
  return true;
};
assert.equal(await fallback.hooks.copyTextToClipboard('fallback poker logs'), true, 'fallback copy should succeed when async clipboard is unavailable');
assert.equal(fallbackCopied, true, 'fallback path should use execCommand copy');

function loadLobbyHarness(options = {}){
  const elements = {
    pokerError: makeElement('pokerError'),
    pokerAuthMsg: makeElement('pokerAuthMsg'),
    pokerLobbyContent: makeElement('pokerLobbyContent'),
    pokerTableList: makeElement('pokerTableList'),
    pokerRefresh: makeElement('pokerRefresh'),
    pokerQuickSeat: makeElement('pokerQuickSeat'),
    pokerResumeBannerBtn: makeElement('pokerResumeBannerBtn'),
    pokerSinglePlay: makeElement('pokerSinglePlay'),
    pokerSingleResume: makeElement('pokerSingleResume'),
    pokerCreate: makeElement('pokerCreate'),
    pokerProgressRoadmap: makeElement('pokerProgressRoadmap'),
    pokerProgressBankroll: makeElement('pokerProgressBankroll'),
    pokerProgressCelebration: makeElement('pokerProgressCelebration'),
    pokerSb: makeElement('pokerSb'),
    pokerBb: makeElement('pokerBb'),
    pokerBuyIn: makeElement('pokerBuyIn'),
    pokerMaxPlayers: makeElement('pokerMaxPlayers'),
    pokerSignIn: makeElement('pokerSignIn'),
    pokerGuestPlay: makeElement('pokerGuestPlay'),
  };
  // Shared web/Android progress markup from poker/index.html (#1557).
  ['progressToggle', 'progressGoal', 'pokerProgressBankrollSub', 'progressAvailable', 'progressOptions', 'progressNextAmount', 'pokerProgressBar', 'pokerProgressBarFill', 'pokerProgressTitle', 'progressOthers', 'pokerProgressionContent'].forEach((id) => { elements[id] = makeElement(id); });
  elements.pokerProgressRoadmap.parentNode = makeElement('roadmapCard');
  elements.pokerProgressBankroll.parentNode = makeElement('bankrollCard');
  if (options.fetchWelcomeBonusStatus || options.chips){
    elements.pokerWelcomeBonusBanner = makeElement('pokerWelcomeBonusBanner');
    const welcomeHeading = makeElement('welcomeHeading');
    elements.pokerWelcomeBonusBanner.querySelector = (selector) => selector === 'strong' ? welcomeHeading : null;
    elements.pokerWelcomeBonusStatus = makeElement('pokerWelcomeBonusStatus');
    elements.pokerWelcomeBonusClaim = makeElement('pokerWelcomeBonusClaim');
    elements.welcomeFlyin = makeElement('welcomeFlyin');
    const flyinStrong = makeElement('welcomeFlyinStrong');
    elements.welcomeFlyin.querySelector = (selector) => selector === 'strong' ? flyinStrong : null;
  }
  if (options.chips?.fetchPokerRescue) {
    elements.rescueCard = makeElement('rescueCard');
    elements.rescueStatus = makeElement('rescueStatus');
  }
  if (options.missions) {
    for (const id of ['missionCard','missionRows','missionReset','missionStatus','missionHint','pokerBonusDot']) elements[id] = makeElement(id);
    elements.missionRows.querySelectorAll = () => elements.missionRows.children.flatMap(row => row.children[1].children.filter(el => el.id === 'button'));
  }
  if (options.mobileNav || options.dailyPanel) {
    for (const id of ['pokerModesView','pokerTablesView','pokerProgressionView','pokerBonusView','pokerTabModes','pokerTabBonus','dailyClaim','dailyProgress','dailyReset','dailySuccess','dailySignIn','dailyDisclaimer']) elements[id] = makeElement(id);
    for (const id of ['pokerTablesLocked','pokerTablesContent','pokerProgressionLocked','pokerProgressionContent']) elements[id] = makeElement(id);
    elements.pokerTablesContent.querySelector = () => null;
    elements.pokerBonusView.hidden = true;
    elements.pokerBonusView.querySelectorAll = () => [];
    elements.pokerTabModes.dataset.view = 'modes';
    elements.pokerTabBonus.dataset.view = 'bonus';
  }
  elements.pokerSb.value = '1';
  elements.pokerBb.value = '2';
  elements.pokerBuyIn.value = '100';
  elements.pokerMaxPlayers.value = '6';
  elements.pokerLobbyContent.dataset.requiredBuyIn = '100';

  const fetchCalls = [];
  const fetchRequests = [];
  const wsCreates = [];
  let requestLobbySnapshotCalls = 0;
  const lobbyClients = [];
  const windowEvents = {};
  const documentEvents = {};
  const timeoutTimers = [];
  const intervalTimers = new Map();
  const mobileNavEvents = [];
  const sessionStorageEntries = new Map(options.storage);
  let nextTimeoutId = 1;
  let nextIntervalId = 1;
  let nowMs = 0;

  function registerEvent(store, type, fn){
    store[type] = store[type] || [];
    store[type].push(fn);
  }

  function clearTimer(id){
    const timer = timeoutTimers.find((entry) => entry.id === id);
    if (timer) timer.cleared = true;
  }

  function flushTimers(){
    const due = timeoutTimers
      .filter((timer) => !timer.cleared && timer.at <= nowMs)
      .sort((left, right) => left.at - right.at);
    due.forEach((timer) => {
      timer.cleared = true;
      timer.fn();
    });
  }

  const sandbox = {
    Buffer,
    window: {
      location: { pathname: '/poker/', search: options.search || '', href: '' },
      I18N: { t: () => '', format: () => '', getLang: () => 'en' },
      performance: { getEntriesByType: () => [{ type: options.navigation || 'navigate' }] },
      addEventListener: (type, fn) => { registerEvent(windowEvents, type, fn); },
      removeEventListener: () => {},
      __RUNNING_POKER_UI_TESTS__: false,
      matchMedia: () => ({ matches: true }),
      KLog: { log: () => {} },
      sessionStorage: {
        getItem(key){ return sessionStorageEntries.has(String(key)) ? sessionStorageEntries.get(String(key)) : null; },
        setItem(key, value){ if (options.storageBlocked) throw new Error('storage blocked'); sessionStorageEntries.set(String(key), String(value)); },
        removeItem(key){ sessionStorageEntries.delete(String(key)); }
      },
      SupabaseAuth: options.authClient,
      PokerLobbyNetwork: options.lobbyNetwork,
      ArcadeRewardFx: options.rewardFx,
      ChipsClient: options.fetchWelcomeBonusStatus
        ? { fetchBonusCampaigns: () => options.fetchWelcomeBonusStatus().then(status => ({ items: [{ ...status, campaignType: 'welcome' }], dailyBonus: null })), fetchWelcomeBonusStatus: async payload => payload.items[0] }
        : options.balanceError
        ? { fetchBalance: async () => { throw new Error('balance_failed'); } }
        : (options.balanceResult ? { fetchBalance: async () => options.balanceResult } : null),
      SupabaseAuthBridge: { getAccessToken: options.getAccessToken || (async () => 'token') },
      PokerWsClient: {
        create: (options) => {
          const record = {
            options,
            ready: true,
            requestLobbySnapshotCalls: 0,
            startCalls: 0,
            destroyCalls: 0,
          };
          const client = {
            start(){ record.startCalls += 1; wsCreates.push('start'); },
            destroy(){ record.destroyCalls += 1; record.ready = false; wsCreates.push('destroy'); },
            isReady(){ return record.ready; },
            requestLobbySnapshot(){
              record.requestLobbySnapshotCalls += 1;
              requestLobbySnapshotCalls += 1;
              return record.ready;
            }
          };
          record.client = client;
          lobbyClients.push(record);
          wsCreates.push(client);
          return client;
        }
      }
    },
    document: {
      readyState: 'complete',
      visibilityState: 'visible',
      querySelector: () => null,
      querySelectorAll: selector => options.dailyPanel && selector === '[data-view]' ? [elements.pokerTabModes, elements.pokerTabBonus] : [],
      addEventListener: (type, fn) => { registerEvent(documentEvents, type, fn); },
      getElementById: (id) => elements[id] || null,
      createElement: (tag) => makeElement(tag),
      body: makeElement('body'),
    },
    URLSearchParams,
    Date,
    setTimeout: (fn, delay) => {
      const timer = { id: nextTimeoutId++, fn, at: nowMs + Math.max(0, Number(delay) || 0), cleared: false };
      timeoutTimers.push(timer);
      return timer.id;
    },
    clearTimeout: clearTimer,
    setInterval: (fn, delay) => { const id = nextIntervalId++; intervalTimers.set(id, {fn, delay}); return id; },
    clearInterval: id => intervalTimers.delete(id),
    navigator: { userAgent: 'node' },
    localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
    fetch: async (url, requestOptions) => {
      fetchCalls.push(String(url));
      fetchRequests.push({ url: String(url), options: requestOptions || {} });
      if (typeof options.fetchResponse === 'function') return options.fetchResponse(String(url));
      return { ok: true, json: async () => ({ ok: true }) };
    },
    atob: (value) => Buffer.from(String(value), 'base64').toString('binary'),
    btoa: (value) => Buffer.from(String(value), 'binary').toString('base64'),
  };

  sandbox.window.document = sandbox.document;
  sandbox.window.navigator = sandbox.navigator;
  sandbox.window.localStorage = sandbox.localStorage;
  sandbox.window.fetch = sandbox.fetch;
  sandbox.window.atob = sandbox.atob;
  sandbox.window.btoa = sandbox.btoa;

  if (options.mobileNav || options.dailyPanel || options.chips) {
    if (options.mobileNav) sandbox.window.MOBILE_POKER_CONFIG = {};
    sandbox.window.location.hash = options.hash || '#modes';
    sandbox.document.dispatchEvent = event => {
      if (event.type === 'poker:lobby-view') mobileNavEvents.push(event.detail.view);
      (documentEvents[event.type] || []).forEach(fn => fn(event));
    };
    sandbox.CustomEvent = function(type, init){ this.type = type; this.detail = init && init.detail; };
    if (options.chips) sandbox.window.ChipsClient = options.chips;
  }
  if (options.storage) {
    const localMap = new Map(options.localStorage || []);
    sandbox.localStorage = {
      getItem: (k) => localMap.has(String(k)) ? localMap.get(String(k)) : null,
      setItem: (k, v) => localMap.set(String(k), String(v)),
      removeItem: (k) => localMap.delete(String(k)),
    };
    sandbox.window.localStorage = sandbox.localStorage;
  }
  vm.createContext(sandbox);
  vm.runInContext(source, sandbox, { filename: 'poker/poker.js' });

  return {
    elements,
    fetchCalls,
    fetchRequests,
    wsCreates,
    getLobbyOptions: () => lobbyClients.length ? lobbyClients[lobbyClients.length - 1].options : null,
    getLobbyClient: (index) => lobbyClients[index == null ? lobbyClients.length - 1 : index] || null,
    getRequestLobbySnapshotCalls: () => requestLobbySnapshotCalls,
    getSessionStorage: (key) => sandbox.window.sessionStorage.getItem(key),
    getLocationHref: () => sandbox.window.location.href,
    mobileView: () => sandbox.document.body.dataset.mobileLobbyView,
    mobileNavEventCount: () => mobileNavEvents.length,
    fireInterval(delay){ [...intervalTimers.values()].filter(timer => timer.delay === delay).forEach(timer => timer.fn()); },
    beforeUnload(){ (windowEvents.beforeunload || []).forEach(fn => fn()); },
    navigateMobile(view){ sandbox.window.location.hash = '#' + view; (windowEvents.hashchange || []).forEach(fn => fn()); },
    advanceTime(ms){
      nowMs += Math.max(0, Number(ms) || 0);
      flushTimers();
    },
    fireVisibilityChange(state){
      sandbox.document.visibilityState = state;
      (documentEvents.visibilitychange || []).forEach((fn) => fn({ target: sandbox.document }));
    },
    fireDocumentEvent(type, detail){
      (documentEvents[type] || []).forEach((fn) => fn({ type, detail }));
    }
  };
}

const lobbyHarness = loadLobbyHarness();
await new Promise((resolve) => setTimeout(resolve, 0));
assert.equal(lobbyHarness.wsCreates.length > 0, true, 'lobby should bootstrap websocket client when authenticated');

const guestLobbyHarness = loadLobbyHarness({
  getAccessToken: async () => null,
  fetchResponse: async (url) => {
    if (url.includes('/.netlify/functions/poker-guest-session')) {
      return {
        ok: true,
        json: async () => ({
          ok: true,
          token: 'guest-token',
          tableId: 'guest_table_new',
          guestId: 'guest_new',
          nickname: 'Guest1234',
          expiresInSec: 1800
        })
      };
    }
    return { ok: true, json: async () => ({ ok: true }) };
  }
});
guestLobbyHarness.elements.pokerGuestPlay.click();
await new Promise((resolve) => setTimeout(resolve, 0));
const createdGuestSession = JSON.parse(guestLobbyHarness.getSessionStorage('poker:guestSession'));
assert.equal(createdGuestSession.createPending, true, 'lobby must mark a newly minted guest table as pending initial creation');
assert.match(guestLobbyHarness.getLocationHref(), /tableId=guest_table_new/);

for (const scenario of ['fresh', 'reload', 'back_forward', 'expired', 'account', 'mismatch', 'failure',
  'recovered-before-init', 'recovered-during-request', 'missing-network']){
  const network = { offline: false, epoch: scenario === 'recovered-before-init' ? 1 : 0 };
  const replay = loadLobbyHarness({
    lobbyNetwork: scenario === 'missing-network' ? undefined : network,
    search: '?guestReplay=one',
    navigation: ['reload', 'back_forward'].includes(scenario) ? scenario : 'navigate',
    storage: [
      ['poker:guestReplay', JSON.stringify({ tableId: 'old', nonce: 'one', until: scenario === 'expired' ? 1 : Date.now() + 30000 })],
      ['poker:guestSession', JSON.stringify({ tableId: scenario === 'mismatch' ? 'other' : 'old', token: 'old', expiresAt: Date.now() + 60000 })]
    ],
    getAccessToken: async () => scenario === 'account' ? 'token' : null,
    fetchResponse: async (url) => {
      if (scenario === 'recovered-during-request' && url.includes('poker-guest-session')) network.epoch += 2;
      return { ok: scenario !== 'failure', json: async () => ({ ok: true, token: 'fresh', tableId: 'new' }) };
    }
  });
  await new Promise(resolve => setTimeout(resolve, 0));
  assert.equal(replay.getSessionStorage('poker:guestReplay'), null, scenario);
  const requested = ['fresh', 'failure', 'recovered-during-request'].includes(scenario);
  assert.equal(replay.fetchCalls.filter(url => url.includes('poker-guest-session')).length, requested ? 1 : 0, scenario);
  assert.equal(replay.getLocationHref().includes('tableId=new'), scenario === 'fresh', scenario);
  if (scenario.startsWith('recovered-')){
    assert.equal(JSON.parse(replay.getSessionStorage('poker:guestSession')).tableId, 'old', scenario);
    assert.equal(replay.elements.pokerGuestPlay.disabled, false, scenario);
  }
  if (scenario === 'failure') assert.equal(replay.elements.pokerGuestPlay.disabled, false);
}


const lobbyOptions = lobbyHarness.getLobbyOptions();
assert.ok(lobbyOptions, 'lobby should provide websocket callbacks');
assert.equal(lobbyOptions.mode, 'lobby', 'lobby websocket client should run in lobby mode');

lobbyOptions.onLobbySnapshot({
  kind: 'lobby_snapshot',
  initial: true,
  payload: {
    tables: [
      { tableId: 'table_lobby_ws', status: 'LOBBY', seatCount: 1, maxPlayers: 6, stakes: { sb: 1, bb: 2 } }
    ]
  }
});
assert.equal(lobbyHarness.elements.pokerTableList.children.length, 1, 'lobby should render rows from websocket snapshot payloads');
assert.equal(lobbyHarness.elements.pokerTableList.children[0].children[0].textContent, 'table_lo', 'lobby row should render table id from runtime snapshot');

lobbyHarness.elements.pokerRefresh.click();
await new Promise((resolve) => setTimeout(resolve, 0));
assert.equal(lobbyHarness.getRequestLobbySnapshotCalls(), 1, 'lobby refresh should request a fresh websocket lobby snapshot');

test('resuming a funded seat never authorizes matching or a new buy-in', async () => {
  for (const id of ['pokerQuickSeat', 'pokerResumeBannerBtn']){
    for (const availableBuyIns of [[], [100, 500]]){
      const h = loadLobbyHarness({
        fetchResponse: async url => ({ ok: true, json: async () => url.includes('poker-progression')
          ? { rejoinableTableIds: ['funded-table'], availableBuyIns, tiers: [], pokerAccess: { effectiveClass: 'NORMAL' } }
          : { ok: true, tableId: 'other-table' } })
      });
      await new Promise(resolve => setImmediate(resolve));
      assert.equal(h.elements.pokerQuickSeat.disabled, false);
      h.elements[id].click();
      await new Promise(resolve => setImmediate(resolve));
      assert.equal(h.fetchCalls.some(url => url.includes('poker-quick-seat')), false);
      assert.equal(h.getLocationHref(), '/poker/table-v2.html?tableId=funded-table&resumeOnly=1');
    }
  }
});

test('a changing seat cannot redirect a held resume press or switch it to paid play', async () => {
  const settle = () => new Promise(resolve => setImmediate(resolve));
  for (const id of ['pokerQuickSeat', 'pokerResumeBannerBtn']){
    for (const next of [[], ['other-table']]){
      let seats = ['original'];
      const h = loadLobbyHarness({
        fetchResponse: async () => ({ ok: true, json: async () => ({
          rejoinableTableIds: seats, availableBuyIns: [100], tiers: [], pokerAccess: { effectiveClass: 'NORMAL' }
        }) })
      });
      await settle();
      h.elements[id]._listeners.pointerdown[0]();
      seats = next;
      h.elements.pokerRefresh.click();
      await settle();
      h.elements[id].click();
      await settle();
      assert.equal(h.getLocationHref(), '');
      assert.equal(h.fetchCalls.some(url => url.includes('poker-quick-seat')), false);
    }
  }
});

{
  const progression = {
    availableBuyIns: [100],
    tiers: [{ buyIn: 100, available: true, unlocked: true, stakes: { sb: 1, bb: 2 } }],
    balance: 100,
    highestUnlockedBuyIn: 100,
    highestUnlockedIndex: 0
  };
  const quickSeatHarness = loadLobbyHarness({
    fetchResponse: async (url) => {
      if (url.includes('poker-progression')) return { ok: true, status: 200, json: async () => progression };
      if (url.includes('poker-quick-seat')) return { ok: true, status: 200, json: async () => ({ ok: true, tableId: 'table-quick-seat' }) };
      return { ok: true, status: 200, json: async () => ({ ok: true }) };
    }
  });
  await new Promise((resolve) => setTimeout(resolve, 0));
  await new Promise((resolve) => setTimeout(resolve, 0));
  quickSeatHarness.elements.pokerMaxPlayers.value = '10';
  quickSeatHarness.elements.pokerQuickSeat.click();
  await new Promise((resolve) => setTimeout(resolve, 0));
  const quickSeatRequest = quickSeatHarness.fetchRequests.find((entry) => entry.url.includes('poker-quick-seat'));
  assert.ok(quickSeatRequest, 'quick-seat should issue a request');
  assert.equal(JSON.parse(quickSeatRequest.options.body).maxPlayers, 6, 'quick-seat should clamp oversized frontend input to 6 players');

  const createHarness = loadLobbyHarness({
    fetchResponse: async (url) => {
      if (url.includes('poker-progression')) return { ok: true, status: 200, json: async () => progression };
      if (url.includes('poker-create-table')) return { ok: true, status: 200, json: async () => ({ tableId: 'table-create' }) };
      return { ok: true, status: 200, json: async () => ({ ok: true }) };
    }
  });
  await new Promise((resolve) => setTimeout(resolve, 0));
  await new Promise((resolve) => setTimeout(resolve, 0));
  createHarness.elements.pokerMaxPlayers.value = '1';
  createHarness.elements.pokerCreate.click();
  await new Promise((resolve) => setTimeout(resolve, 0));
  const createRequest = createHarness.fetchRequests.find((entry) => entry.url.includes('poker-create-table'));
  assert.ok(createRequest, 'create-table should issue a request');
  assert.equal(JSON.parse(createRequest.options.body).maxPlayers, 2, 'create-table should clamp undersized frontend input to 2 players');
}

{
  const lockedProgression = {
    availableBuyIns: [],
    pokerAccess: {
      automaticClass: 'NORMAL',
      override: 'AUTO',
      effectiveClass: 'NORMAL',
      revision: 1,
    },
    tiers: [
      { buyIn: 100, available: false, unlocked: false, stakes: { sb: 1, bb: 2 } },
      { buyIn: 500, available: false, unlocked: false, stakes: { sb: 5, bb: 10 } }
    ],
    balance: 99,
    highestUnlockedBuyIn: null,
    highestUnlockedIndex: -1
  };
  const lockedCreateHarness = loadLobbyHarness({
    fetchResponse: async (url) => {
      if (url.includes('poker-progression')) return { ok: true, status: 200, json: async () => lockedProgression };
      if (url.includes('poker-create-table')) return { ok: true, status: 200, json: async () => ({ tableId: 'table-create-locked-tier' }) };
      return { ok: true, status: 200, json: async () => ({ ok: true }) };
    }
  });
  await new Promise((resolve) => setTimeout(resolve, 0));
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(lockedCreateHarness.elements.pokerCreate.disabled, false, 'create-table should remain enabled when every tier is progression-locked');
  assert.equal(lockedCreateHarness.elements.pokerBuyIn.children.every((option) => option.disabled !== true), true, 'configured tiers should remain selectable for table creation');
  lockedCreateHarness.elements.pokerBuyIn.value = '500';
  lockedCreateHarness.elements.pokerRefresh.click();
  await new Promise((resolve) => setTimeout(resolve, 0));
  await new Promise((resolve) => setTimeout(resolve, 0));
  const refreshedSelectedTier = lockedCreateHarness.elements.pokerBuyIn.children.find((option) => option.selected === true);
  assert.equal(refreshedSelectedTier.value, '500', 'progression refresh should preserve a configured locked tier selection');

  lockedCreateHarness.getLobbyOptions().onLobbySnapshot({
    kind: 'lobby_snapshot',
    initial: true,
    payload: {
      tables: [
        { tableId: 'table-view-locked', status: 'OPEN', buyIn: 500, seatCount: 0, maxPlayers: 6, stakes: { sb: 5, bb: 10 } }
      ]
    }
  });
  const lockedTableRow = lockedCreateHarness.elements.pokerTableList.children[0];
  const lockedOpenButton = lockedTableRow.children[5];
  const lockedNote = lockedTableRow.children[6];
  assert.equal(lockedTableRow.dataset.access, 'view', 'a valid locked-tier table row should be classified as view');
  assert.match(lockedTableRow.className, /\bpoker-table-row--view-only\b/, 'a view-only row should carry the view-only modifier class');
  assert.equal(lockedOpenButton.textContent, 'Watch', 'a valid locked-tier table should display Watch');
  assert.equal(lockedOpenButton.dataset.access, 'view', 'a valid locked-tier button should mark data-access=view');
  assert.match(lockedOpenButton.className, /\bpoker-btn--secondary\b/, 'a view-only button should use secondary styling');
  assert.equal(lockedOpenButton.disabled, false, 'viewing a locked-tier table must not require bankroll progression');
  assert.ok(lockedNote && lockedNote.className === 'poker-table-row__note', 'view-only row should include a reason note');
  assert.equal(lockedNote.textContent, 'View only: this tier is locked.');
  lockedCreateHarness.elements.pokerTableList._listeners.click[0]({ target: lockedOpenButton });
  assert.match(lockedCreateHarness.getLocationHref(), /tableId=table-view-locked/, 'locked-tier Watch should route to the table viewer');

  lockedCreateHarness.elements.pokerCreate.click();
  await new Promise((resolve) => setTimeout(resolve, 0));
  const lockedCreateRequest = lockedCreateHarness.fetchRequests.find((entry) => entry.url.includes('poker-create-table'));
  assert.ok(lockedCreateRequest, 'create-table should reach the endpoint for a locked tier');
  assert.equal(JSON.parse(lockedCreateRequest.options.body).buyIn, 500);
}

{
  const mixedProgression = {
    availableBuyIns: [1000, 500],
    rejoinableTableIds: ['table-rejoin-100'],
    pokerAccess: {
      automaticClass: 'NORMAL',
      override: 'AUTO',
      effectiveClass: 'NORMAL',
      revision: 1,
    },
    tiers: [
      { buyIn: 100, available: false, unlocked: true, unlockBankroll: 100, stakes: { sb: 1, bb: 2 } },
      { buyIn: 500, available: true, unlocked: true, unlockBankroll: 550, stakes: { sb: 5, bb: 10 } },
      { buyIn: 1000, available: true, unlocked: true, unlockBankroll: 1100, stakes: { sb: 10, bb: 20 } },
      { buyIn: 5000, available: false, unlocked: false, unlockBankroll: 5500, stakes: { sb: 50, bb: 100 } }
    ],
    balance: 3100,
    highestUnlockedBuyIn: 1000,
    highestUnlockedIndex: 2
  };
  const accessHarness = loadLobbyHarness({
    fetchResponse: async (url) => {
      if (url.includes('poker-progression')) return { ok: true, status: 200, json: async () => mixedProgression };
      return { ok: true, status: 200, json: async () => ({ ok: true }) };
    }
  });
  await new Promise((resolve) => setTimeout(resolve, 0));
  await new Promise((resolve) => setTimeout(resolve, 0));

  accessHarness.getLobbyOptions().onLobbySnapshot({
    kind: 'lobby_snapshot',
    initial: true,
    payload: {
      tables: [
        { tableId: 'table-join-500', status: 'OPEN', buyIn: 500, seatCount: 1, maxPlayers: 6, stakes: { sb: 5, bb: 10 } },
        { tableId: 'table-view-too-high', status: 'OPEN', buyIn: 100, seatCount: 2, maxPlayers: 6, stakes: { sb: 1, bb: 2 } },
        { tableId: 'table-view-too-low', status: 'OPEN', buyIn: 5000, seatCount: 0, maxPlayers: 6, stakes: { sb: 50, bb: 100 } },
        { tableId: 'table-rejoin-100', status: 'OPEN', buyIn: 100, seatCount: 3, maxPlayers: 6, stakes: { sb: 1, bb: 2 } },
        { tableId: 'table-unavailable-slow', status: 'OPEN', buyIn: 500, slowOnly: true, seatCount: 0, maxPlayers: 6, stakes: { sb: 5, bb: 10 } }
      ]
    }
  });

  const rows = accessHarness.elements.pokerTableList.children;
  assert.equal(rows.length, 5);

  const joinRow = rows[0];
  const joinBtn = joinRow.children[5];
  assert.equal(joinRow.dataset.access, 'join');
  assert.equal(joinBtn.dataset.access, 'join');
  assert.equal(joinBtn.textContent, 'Join');
  assert.match(joinBtn.className, /\bpoker-btn--primary\b/);
  assert.equal(joinBtn.disabled, false);
  assert.equal(joinRow.children.length, 6, 'joinable row should not render a view-only note');
  accessHarness.elements.pokerTableList._listeners.click[0]({ target: joinBtn });
  assert.match(accessHarness.getLocationHref(), /tableId=table-join-500/);

  const tooHighRow = rows[1];
  const tooHighBtn = tooHighRow.children[5];
  assert.equal(tooHighRow.dataset.access, 'view');
  assert.match(tooHighRow.className, /\bpoker-table-row--view-only\b/);
  assert.equal(tooHighBtn.dataset.access, 'view');
  assert.equal(tooHighBtn.textContent, 'Watch');
  assert.match(tooHighBtn.className, /\bpoker-btn--secondary\b/);
  assert.equal(tooHighBtn.disabled, false);
  assert.equal(tooHighRow.children[6].className, 'poker-table-row__note');
  assert.equal(tooHighRow.children[6].textContent, 'View only: your bankroll is above this tier.');
  accessHarness.elements.pokerTableList._listeners.click[0]({ target: tooHighBtn });
  assert.match(accessHarness.getLocationHref(), /tableId=table-view-too-high/);

  const tooLowRow = rows[2];
  const tooLowBtn = tooLowRow.children[5];
  assert.equal(tooLowRow.dataset.access, 'view');
  assert.equal(tooLowBtn.textContent, 'Watch');
  assert.equal(tooLowBtn.disabled, false);
  assert.equal(tooLowRow.children[6].textContent, 'View only: unlock 5500 CH bankroll to join.');

  const rejoinRow = rows[3];
  const rejoinBtn = rejoinRow.children[5];
  assert.equal(rejoinRow.dataset.access, 'join', 'rejoinable table in non-available tier should classify as join');
  assert.equal(rejoinBtn.dataset.access, 'join');
  assert.equal(rejoinBtn.textContent, 'Join');
  assert.match(rejoinBtn.className, /\bpoker-btn--primary\b/);
  assert.equal(rejoinBtn.disabled, false);
  assert.equal(rejoinRow.children.length, 6);
  accessHarness.elements.pokerTableList._listeners.click[0]({ target: rejoinBtn });
  assert.match(accessHarness.getLocationHref(), /tableId=table-rejoin-100/);

  const unavailableRow = rows[4];
  const unavailableBtn = unavailableRow.children[5];
  assert.equal(unavailableRow.dataset.access, 'unavailable');
  assert.match(unavailableRow.className, /\bpoker-table-row--locked\b/);
  assert.equal(unavailableBtn.dataset.access, 'unavailable');
  assert.equal(unavailableBtn.textContent, 'Unavailable');
  assert.equal(unavailableBtn.disabled, true);
}

{
  const fallbackHarness = loadLobbyHarness({
    balanceError: true,
    fetchResponse: async (url) => {
      if (url.includes('poker-progression')) return {
        ok: true,
        status: 200,
        json: async () => ({
          userId: 'user-1',
          balance: 110,
          highestUnlockedBuyIn: 100,
          availableBuyIns: [100],
          tiers: [{ buyIn: 100, available: true, unlocked: true, stakes: { sb: 1, bb: 2 } }]
        })
      };
      return {
        ok: true,
        status: 200,
        json: async () => url.includes('poker-create-table') ? { tableId: 'table-after-fallback' } : { ok: true }
      };
    },
  });
  await new Promise((resolve) => setTimeout(resolve, 0));
  fallbackHarness.elements.pokerCreate.click();
  await new Promise((resolve) => setTimeout(resolve, 0));
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(fallbackHarness.fetchCalls.some((url) => url.includes('poker-create-table')), true, 'balance lookup failure should fall through to guarded create endpoint');
}

{
  const reconnectHarness = loadLobbyHarness();
  await new Promise((resolve) => setTimeout(resolve, 0));
  const firstClient = reconnectHarness.getLobbyClient(0);
  assert.ok(firstClient, 'lobby should create an initial websocket client');
  assert.equal(firstClient.options.autoReconnect, false, 'only the authenticated lobby controller may replace this socket');
  firstClient.options.onLobbySnapshot({
    kind: 'lobby_snapshot',
    initial: true,
    payload: {
      tables: [
        { tableId: 'table_before_reconnect', status: 'LOBBY', seatCount: 2, maxPlayers: 6, stakes: { sb: 1, bb: 2 } }
      ]
    }
  });

  firstClient.options.onStatus('closed', { code: 1006 });
  assert.equal(reconnectHarness.elements.pokerError.hidden, false, 'lobby should surface reconnecting state after close');
  assert.equal(reconnectHarness.elements.pokerTableList.children[0].children[0].textContent, 'table_be', 'lobby should preserve the last rendered snapshot while reconnecting');
  reconnectHarness.advanceTime(999);
  assert.equal(reconnectHarness.wsCreates.filter((entry) => entry && typeof entry === 'object').length, 1, 'lobby should wait for reconnect backoff before creating another socket');
  reconnectHarness.advanceTime(1);
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(reconnectHarness.wsCreates.filter((entry) => entry && typeof entry === 'object').length, 2, 'lobby should automatically reconnect after the backoff');

  const secondClient = reconnectHarness.getLobbyClient(1);
  secondClient.options.onLobbySnapshot({
    kind: 'lobby_snapshot',
    initial: true,
    payload: {
      tables: [
        { tableId: 'table_reconnected', status: 'LOBBY', seatCount: 3, maxPlayers: 6, stakes: { sb: 2, bb: 4 } }
      ]
    }
  });
  assert.equal(reconnectHarness.elements.pokerError.hidden, true, 'lobby should clear reconnect state after recovering a snapshot');
  assert.equal(reconnectHarness.elements.pokerTableList.children[0].children[0].textContent, 'table_re', 'lobby should render the recovered snapshot after reconnect');
}

{
  const network = { offline: false, suspect(){}, connected(){} };
  const h = loadLobbyHarness({ lobbyNetwork: network });
  await new Promise(resolve => setTimeout(resolve, 0));
  h.getLobbyClient(0).options.onStatus('closed', { code: 1006 });
  network.offline = true;
  h.advanceTime(1000);
  await new Promise(resolve => setTimeout(resolve, 0));
  assert.equal(h.getLobbyClient(1) == null, true);
  network.offline = false;
  network.onReturn();
  await new Promise(resolve => setTimeout(resolve, 0));
  assert.ok(h.getLobbyClient(1), 'network return should create a single replacement');
  assert.equal(h.getLobbyClient(2) == null, true);
}

{
  const dedupeHarness = loadLobbyHarness();
  await new Promise((resolve) => setTimeout(resolve, 0));
  const firstClient = dedupeHarness.getLobbyClient(0);
  firstClient.options.onStatus('closed', { code: 1006 });
  dedupeHarness.elements.pokerRefresh.click();
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(dedupeHarness.wsCreates.filter((entry) => entry && typeof entry === 'object').length, 2, 'manual refresh should trigger only one replacement socket while reconnect is pending');
  dedupeHarness.advanceTime(1000);
  assert.equal(dedupeHarness.wsCreates.filter((entry) => entry && typeof entry === 'object').length, 2, 'pending reconnect timer should be cancelled once refresh reconnects immediately');
}

{
  const gatedHarness = loadLobbyHarness();
  await new Promise((resolve) => setTimeout(resolve, 0));
  gatedHarness.fireVisibilityChange('hidden');
  const firstClient = gatedHarness.getLobbyClient(0);
  firstClient.options.onStatus('closed', { code: 1006 });
  gatedHarness.advanceTime(1000);
  assert.equal(gatedHarness.wsCreates.filter((entry) => entry && typeof entry === 'object').length, 1, 'hidden lobby should not reconnect while the page is inactive');
  gatedHarness.fireVisibilityChange('visible');
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(gatedHarness.wsCreates.filter((entry) => entry && typeof entry === 'object').length, 2, 'visible lobby should reconnect again after returning to the page');
}

{
  const authState = { token: 'token' };
  const authHarness = loadLobbyHarness({
    getAccessToken: async () => authState.token
  });
  await new Promise((resolve) => setTimeout(resolve, 0));
  const firstClient = authHarness.getLobbyClient(0);
  authState.token = null;
  firstClient.options.onStatus('closed', { code: 1006 });
  authHarness.advanceTime(1000);
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(authHarness.wsCreates.filter((entry) => entry && typeof entry === 'object').length, 1, 'lobby should not reconnect once auth is no longer available');
}

// Account-bound async isolation: an obsolete response must neither reveal a
// previous account's eligibility nor prevent refreshing the current account.
for (const scenario of ['A-B', 'A-B-A', 'logout', 'A-B-reject']){
  let account = 'A';
  let authListener;
  const pending = [];
  const harness = loadLobbyHarness({
    authClient: { onAuthChange(fn){ authListener = fn; return () => {}; } },
    getAccessToken: async () => account ? 'header.' + Buffer.from(JSON.stringify({ sub: account })).toString('base64url') + '.signature' : null,
    fetchWelcomeBonusStatus: () => new Promise((resolve, reject) => pending.push({ account, resolve, reject })),
  });
  const settle = () => new Promise((resolve) => setTimeout(resolve, 0));
  await settle();
  assert.equal(pending.length, 1, scenario + ': initial status request');
  assert.equal(harness.elements.pokerWelcomeBonusBanner.hidden, true, scenario + ': no status before response');
  for (const next of scenario === 'A-B-A' ? ['B', 'A'] : [scenario === 'logout' ? null : 'B']){
    account = next;
    authListener(next ? 'SIGNED_IN' : 'SIGNED_OUT', next ? { id: next } : null);
    harness.advanceTime(0);
    await settle();
  }
  if (scenario === 'A-B-reject') pending[0].reject(new Error('obsolete_request_failed'));
  else pending[0].resolve({ eligible: true, alreadyClaimed: false });
  await settle();
  assert.equal(harness.elements.pokerWelcomeBonusBanner.hidden, true, scenario + ': old eligibility must never be displayed');
  if (scenario === 'logout'){
    assert.equal(pending.length, 1, 'logout: no follow-up request without account');
    assert.equal(harness.elements.pokerLobbyContent.hidden, true, 'logout: account content remains hidden');
  } else {
    assert.equal(pending.length, scenario === 'A-B-A' ? 3 : 2, scenario + ': new identities must start an isolated shared request immediately');
    const latest = pending[pending.length - 1];
    assert.equal(latest.account, account, scenario + ': fetch latest identity only');
    const eligible = scenario !== 'A-B-A';
    latest.resolve({ eligible, alreadyClaimed: false });
    await settle();
    assert.equal(harness.elements.pokerWelcomeBonusBanner.hidden, !eligible, scenario + ': only fresh eligibility is applied');
  }
}


test('a late table response cannot authorize navigation or guest storage after reconnect', async () => {
  const settle = () => new Promise(resolve => setImmediate(resolve));
  for (const id of ['pokerQuickSeat', 'pokerSinglePlay', 'pokerSingleResume', 'pokerGuestPlay', 'pokerCreate']){
    const network = { offline: false, epoch: 0 };
    const decisions = [];
    const h = loadLobbyHarness({
      lobbyNetwork: network,
      getAccessToken: async () => id === 'pokerGuestPlay' ? null : 'token',
      fetchResponse: async url => ({ ok: true, json: async () => {
        if (url.includes('poker-progression')) return {
          availableBuyIns: [100], singlePlayerAvailableBuyIns: [100], tiers: [],
          singlePlayerRejoinableTableIds: ['saved'], pokerAccess: { effectiveClass: 'NORMAL' }
        };
        if (!/poker-(quick-seat|guest-session|create-table)/.test(url)) return {};
        return new Promise(resolve => decisions.push(resolve));
      } })
    });
    await settle();
    const reply = { ok: true, tableId: id === 'pokerSingleResume' ? 'saved' : 'target', seatNo: 1, token: 'guest' };
    h.elements[id].click();
    await settle();
    assert.equal(decisions.length, 1, id);
    network.epoch += 2; // The connection dropped and returned before the body arrived.
    decisions[0](reply);
    await settle();
    assert.equal(h.getLocationHref(), '', id);
    assert.equal(h.getSessionStorage('poker:guestSession'), null, id);
    assert.equal(decisions.length, 1, id);
    h.elements[id].click();
    await settle();
    assert.equal(decisions.length, 2, id);
    decisions[1](reply);
    await settle();
    if (id === 'pokerSingleResume'){
      assert.equal(h.getLocationHref(), '/poker/table-v2.html?tableId=saved&resumeOnly=1');
    } else assert.match(h.getLocationHref(), /tableId=target/, id);
  }
});

const lobbyToken = owner => 'header.' + Buffer.from(JSON.stringify({ sub: owner })).toString('base64url') + '.signature';

for (const transition of ['switch', 'silent', 'away-and-back']){
  test('paid lobby requests validate ownership after token lookup: ' + transition, async () => {
    const settle = () => new Promise(resolve => setImmediate(resolve));
    for (const id of ['pokerQuickSeat', 'pokerSinglePlay', 'pokerSingleResume', 'pokerCreate']){
      let change, finish, delay = false;
      const h = loadLobbyHarness({
        authClient: { onAuthChange(fn){ change = fn; return () => {}; } },
        getAccessToken: () => delay ? new Promise(resolve => { finish = resolve; }) : Promise.resolve(lobbyToken('A')),
        fetchResponse: async url => ({ ok: true, json: async () => url.includes('poker-progression')
          ? { availableBuyIns: [100], singlePlayerAvailableBuyIns: [100], singlePlayerRejoinableTableIds: ['saved'],
              tiers: [], pokerAccess: { effectiveClass: 'NORMAL' } }
          : { ok: true, tableId: 'saved' } })
      });
      await settle();
      delay = true;
      h.elements[id].click();
      await settle();
      assert.equal(typeof finish, 'function', id);
      if (transition !== 'silent') change('SIGNED_IN', { id: 'B' });
      if (transition === 'away-and-back') change('SIGNED_IN', { id: 'A' });
      finish(lobbyToken(transition === 'away-and-back' ? 'A' : 'B'));
      await settle();
      assert.equal(h.fetchRequests.filter(r => r.options.method === 'POST').length, 0, id);
      assert.equal(h.getLocationHref(), '', id);
    }
  });
}

test('paid lobby entry binds the selected stake to the owner, with no purchase for a seat found on another device', async () => {
  for (const mode of ['online','solo','already-seated','no-storage','no-guard','interrupted','switch']){
    const network = { offline: false, epoch: 0, onOffline: null };
    let change;
    const h = loadLobbyHarness({
      lobbyNetwork: mode === 'no-guard' ? undefined : network,
      authClient: { onAuthChange(fn){ change = fn; return () => { change = null; }; } },
      storageBlocked: mode === 'no-storage',
      getAccessToken: async () => lobbyToken('A'),
      fetchResponse: async url => ({ ok: true, json: async () => url.includes('poker-progression')
        ? { availableBuyIns: [100], singlePlayerAvailableBuyIns: [100], tiers: [], pokerAccess: { effectiveClass: 'NORMAL' } }
        : { ok: true, tableId: 'dest', seatNo: 3, alreadySeated: mode === 'already-seated' } })
    });
    await new Promise(resolve => setImmediate(resolve));
    const beforeClick = Date.now();
    h.elements[mode === 'solo' ? 'pokerSinglePlay' : 'pokerQuickSeat'].click();
    await new Promise(resolve => setImmediate(resolve));
    const query = new URL(h.getLocationHref(), 'https://local/').searchParams;
    assert.equal(query.get('tableId'), 'dest');
    const record = h.getSessionStorage('poker:joinIntent:v3');
    if (mode === 'already-seated' || mode === 'no-storage' || mode === 'no-guard'){
      assert.equal(query.get('resumeOnly'), '1');
      assert.equal(query.has('autoJoin'), false);
      assert.equal(record, null);
    } else {
      assert.equal(query.has('autoJoin'), false, 'a legacy client must not bypass the stake check');
      assert.ok(query.get('joinIntent'));
      const { createdAt, ...decision } = JSON.parse(record);
      assert.ok(createdAt >= beforeClick && createdAt <= Date.now());
      assert.deepEqual(decision, { id: query.get('joinIntent'), userId: 'A', tableId: 'dest', buyIn: 100 });
      assert.equal(record.includes(lobbyToken('A')), false);
      if (mode === 'interrupted') network.onOffline();
      if (mode === 'switch'){
        h.beforeUnload();
        change?.('SIGNED_IN', { id: 'B' });
        change?.('SIGNED_IN', { id: 'A' });
      }
      if (mode === 'interrupted' || mode === 'switch') assert.equal(h.getSessionStorage('poker:joinIntent:v3'), null);
    }
  }
});

test('an interrupted Solo retry cannot transfer its key or stake to the next account', async () => {
  const network = { offline: false, epoch: 0 };
  const settle = () => new Promise(resolve => setImmediate(resolve));
  let account = 'A', change;
  const h = loadLobbyHarness({
    lobbyNetwork: network,
    authClient: { onAuthChange(fn){ change = fn; return () => {}; } },
    getAccessToken: async () => 'header.' + Buffer.from(JSON.stringify({ sub: account })).toString('base64url') + '.signature',
    fetchResponse: async url => ({ ok: true, json: async () => {
      if (url.includes('poker-progression')) return {
        availableBuyIns: [100], singlePlayerAvailableBuyIns: account === 'A' ? [100] : [1000],
        tiers: [], pokerAccess: { effectiveClass: 'NORMAL' }
      };
      if (url.includes('poker-quick-seat')) network.epoch += 2;
      return { ok: true, tableId: 'late' };
    } })
  });
  await settle();
  h.elements.pokerSinglePlay.click();
  await settle();
  account = 'B';
  change('SIGNED_IN', { id: account });
  h.advanceTime(0);
  await settle();
  h.elements.pokerSinglePlay.click();
  await settle();
  const starts = h.fetchRequests.filter(r => r.url.includes('poker-quick-seat')).map(r => JSON.parse(r.options.body));
  assert.deepEqual(starts.map(start => start.buyIn), [100, 1000]);
  assert.notEqual(starts[0].requestId, starts[1].requestId);
  assert.equal(h.getLocationHref(), '');
});

test('a progression refresh cannot authorize a different quick-seat buy-in during a held press', async () => {
  const settle = () => new Promise(resolve => setImmediate(resolve));
  for (const id of ['pokerQuickSeat', 'pokerSinglePlay']){
    let buyIn = 100;
    const h = loadLobbyHarness({
      fetchResponse: async url => ({ ok: true, status: 200, json: async () => url.includes('poker-progression')
        ? { availableBuyIns: [buyIn], singlePlayerAvailableBuyIns: [buyIn], tiers: [], pokerAccess: { effectiveClass: 'NORMAL' } }
        : { ok: true } })
    });
    const requests = () => h.fetchRequests.filter(r => r.url.includes('poker-quick-seat'));
    await settle();
    const button = h.elements[id];
    button._listeners.pointerdown[0]();
    buyIn = 1000;
    h.elements.pokerRefresh.click();
    await settle();
    button.click();
    await settle();
    assert.equal(requests().length, 0, id);
    button._listeners.pointerdown[0]();
    button.click();
    await settle();
    assert.deepEqual(requests().map(r => JSON.parse(r.options.body).buyIn), [1000], id);
  }
});

test('mobile lobby destinations use actual auth-gated view and Bonus opening never claims', async () => {
  assert.doesNotMatch(fs.readFileSync(path.join(root, 'poker/index.html'), 'utf8'), /id="dailyDialog"/, 'no hidden Bonus modal may make the lobby inert');
  const settle = () => new Promise(resolve => setImmediate(resolve));
  for (const authenticated of [false, true]) {
    let claims = 0;
    const h = loadLobbyHarness({mobileNav:true, hash:'#tables', getAccessToken:async()=>authenticated?'token':null,
      chips:{fetchWelcomeBonusStatus:async()=>null,fetchBonusCampaigns:async()=>({items:[],dailyBonus:{eligible:true,alreadyClaimed:false,code:'daily',serverNow:new Date().toISOString(),nextEligibleAt:new Date(Date.now()+60000).toISOString()}}), claimBonusCampaign:async()=>{claims++;return {alreadyClaimed:true};}}});
    await settle();
    assert.equal(h.mobileView(), 'tables');
    assert.equal(h.elements.pokerTablesContent.hidden, !authenticated);
    assert.equal(h.elements.pokerTablesLocked.hidden, authenticated);
    h.navigateMobile('progression');
    assert.equal(h.mobileView(), 'progression');
    assert.equal(h.elements.pokerProgressionContent.hidden, !authenticated);
    assert.equal(h.elements.pokerProgressionLocked.hidden, authenticated);
    h.navigateMobile('bonus');await settle();
    assert.equal(h.elements.pokerBonusView.hidden,false,'Bonus view is visible');assert.equal(h.elements.pokerModesView.hidden,true,'Lobby is hidden behind Bonus');
    assert.equal(h.mobileView(),'bonus');assert.equal(claims,0,'opening Bonus never claims');
    assert.equal(h.elements.dailyClaim.disabled,!authenticated);
    if(authenticated){ h.elements.dailyClaim.click(); await settle(); assert.equal(claims,1); }
    h.navigateMobile(authenticated?'tables':'modes');await settle();assert.equal(h.mobileView(),authenticated?'tables':'modes');
    h.navigateMobile('bonus');await settle();assert.equal(h.elements.pokerBonusView.hidden,false);
    h.navigateMobile('modes');assert.equal(h.mobileView(),'modes');
    assert.equal(h.elements.pokerModesView.hidden,false,'return to Lobby shows Lobby');assert.equal(h.elements.pokerBonusView.hidden,true);
    h.navigateMobile('invalid');assert.equal(h.mobileView(),'modes');assert.equal(claims,authenticated?1:0);
  }
});


test('WWW Daily Bonus entry reads status; only explicit Claim writes', async()=>{
  let claims=0, reads=0, releaseClaim;
  const h=loadLobbyHarness({dailyPanel:true,chips:{
    fetchWelcomeBonusStatus:async()=>null,
    fetchBonusCampaigns:async()=>{reads++;return {items:[],dailyBonus:{eligible:true,alreadyClaimed:false,code:'daily',serverNow:new Date().toISOString(),nextEligibleAt:new Date(Date.now()+60000).toISOString()}};},
    claimBonusCampaign:()=>{claims++;return new Promise(resolve=>{releaseClaim=resolve;});}
  }});
  await new Promise(resolve=>setImmediate(resolve));
  h.elements.pokerTabBonus.click();await new Promise(resolve=>setImmediate(resolve));
  assert.equal(h.elements.pokerBonusView.hidden,false);assert.equal(h.elements.pokerModesView.hidden,true);assert.equal(claims,0);assert.equal(h.elements.dailyClaim.disabled,false);
  h.elements.dailyClaim.click();await new Promise(resolve=>setImmediate(resolve));assert.equal(claims,1);
  const before=reads;h.elements.pokerTabModes.click();assert.equal(h.elements.pokerModesView.hidden,false);assert.equal(h.elements.pokerBonusView.hidden,true);
  h.elements.pokerTabBonus.click();await new Promise(resolve=>setImmediate(resolve));assert.equal(reads,before);assert.equal(claims,1);
  releaseClaim({alreadyClaimed:true});await new Promise(resolve=>setImmediate(resolve));
});


test('guest auth polling preserves Bonus and never republishes unchanged navigation', async()=>{
  const settle=()=>new Promise(resolve=>setImmediate(resolve));
  let authChecks=0;
  const h=loadLobbyHarness({mobileNav:true,getAccessToken:async()=>{authChecks++;return null;}});
  await settle();
  const initialEvents=h.mobileNavEventCount();
  h.fireInterval(3000);await settle();
  assert.equal(h.mobileView(),'modes');assert.equal(h.mobileNavEventCount(),initialEvents);
  h.navigateMobile('bonus');await settle();
  const bonusEvents=h.mobileNavEventCount(),beforePolls=authChecks;
  for(let i=0;i<3;i++){h.fireInterval(3000);await settle();}
  assert.equal(authChecks,beforePolls+3,'the real registered auth timer must execute');
  assert.equal(h.elements.pokerBonusView.hidden,false);assert.equal(h.mobileView(),'bonus');
  assert.equal(h.mobileNavEventCount(),bonusEvents,'no event means the shared bar is not rebuilt');
  assert.equal(h.elements.dailyClaim.disabled,true,'guest cannot claim');
  h.navigateMobile('tables');await settle();
  assert.equal(h.mobileView(),'tables');
  assert.equal(h.elements.pokerTablesLocked.hidden,false);
  assert.equal(h.elements.pokerTablesContent.hidden,true,'guest cannot browse tables');
  const deniedEvents=h.mobileNavEventCount();h.fireInterval(3000);await settle();
  assert.equal(h.mobileNavEventCount(),deniedEvents);
  assert.equal(h.elements.pokerTablesContent.hidden,true,'auth poll keeps the list locked');
});

test('poker lobby welcome bonus handles pending, one-time granted confirmation with balance/progression refresh, stale identity, and recovery via GET', async () => {
  const settle = () => new Promise(resolve => setImmediate(resolve));
  const userId = '00000000-0000-4000-8000-000000000777';
  const token = 'h.' + Buffer.from(JSON.stringify({ sub: userId })).toString('base64url') + '.s';
  let campaignItems = [];
  let balanceCalls = 0;
  let claimCalls = 0;
  let progressionCalls = 0;

  const h = loadLobbyHarness({
    storage: [],
    getAccessToken: async () => token,
    fetchResponse: async (url) => {
      if (String(url).includes('poker-progression')) {
        progressionCalls += 1;
        return { ok: true, json: async () => ({ balance: 500, availableBuyIns: [100], tiers: [{ buyIn: 100, available: true, unlocked: true, stakes: { sb: 1, bb: 2 } }] }) };
      }
      return { ok: true, json: async () => ({ ok: true }) };
    },
    chips: {
      fetchBonusCampaigns: async () => ({ items: campaignItems, dailyBonus: null }),
      fetchWelcomeBonusStatus: async (payload) => {
        const items = payload && Array.isArray(payload.items) ? payload.items : [];
        return items.find((i) => i && i.eligible && !i.alreadyClaimed) || { eligible: false, alreadyClaimed: false, code: null };
      },
      fetchBalance: async () => { balanceCalls += 1; return { balance: 500 }; },
      claimBonusCampaign: async () => { claimCalls += 1; return { claimed: true, amount: 500 }; },
    },
  });
  await settle();

  // 1. Pending state while onboarding POST is in flight.
  h.fireDocumentEvent('profile:welcome-pending', { userId, pending: true });
  assert.equal(h.elements.pokerWelcomeBonusBanner.hidden, true);
  assert.equal(h.elements.pokerWelcomeBonusStatus.hidden, false);
  assert.match(h.elements.pokerWelcomeBonusStatus.textContent, /Checking your Welcome Bonus/i);

  // 2. Stale identity event is ignored.
  h.fireDocumentEvent('profile:terms-accepted', { userId: 'other-user', welcome: { outcome: 'granted', code: 'welcome-2026', amount: 500 } });
  await settle();
  assert.match(h.elements.pokerWelcomeBonusStatus.textContent, /Checking your Welcome Bonus/i);

  // 3. Matching identity granted outcome updates bankroll immediately from welcome.balance and refreshes balance + progression in background.
  const progBefore = progressionCalls;
  const balBefore = balanceCalls;
  h.fireDocumentEvent('profile:terms-accepted', { userId, welcome: { outcome: 'granted', code: 'welcome-2026', amount: 500, balance: 500 } });
  assert.equal(h.elements.pokerWelcomeBonusBanner.hidden, true);
  assert.equal(h.elements.pokerProgressBankroll.textContent, '500');
  assert.equal(h.elements.pokerProgressBankroll.children.at(-1).textContent, ' CH');
  await settle();
  assert.equal(h.elements.pokerWelcomeBonusStatus.textContent, 'Welcome Bonus: +500 CH added to your account.');
  assert.ok(progressionCalls > progBefore);
  assert.ok(balanceCalls > balBefore);
  assert.equal(claimCalls, 0);

  // Repeated granted event does not repeat celebration/status override.
  h.elements.pokerWelcomeBonusStatus.textContent = 'Steady';
  h.fireDocumentEvent('profile:terms-accepted', { userId, welcome: { outcome: 'granted', code: 'welcome-2026', amount: 500 } });
  await settle();
  assert.equal(h.elements.pokerWelcomeBonusStatus.textContent, 'Steady');

  // 4. pending_recovery checks GET /bonus-campaigns and exposes existing manual Claim recovery without auto-claiming.
  campaignItems = [{ code: 'welcome-2026', campaignType: 'welcome', eligible: true, alreadyClaimed: false, amount: 500 }];
  h.fireDocumentEvent('profile:terms-accepted', { userId, welcome: { outcome: 'pending_recovery' } });
  await settle();
  assert.equal(h.elements.pokerWelcomeBonusBanner.hidden, false);
  assert.match(h.elements.pokerWelcomeBonusStatus.textContent, /claim it manually/i);
  assert.equal(claimCalls, 0);

  // 5. unknown outcome when already claimed hides banner and reconciles balance without false win.
  campaignItems = [];
  const balBeforeUnknown = balanceCalls;
  h.fireDocumentEvent('profile:terms-accepted', { userId, welcome: { outcome: 'unknown' } });
  await settle();
  assert.equal(h.elements.pokerWelcomeBonusBanner.hidden, true);
  assert.equal(h.elements.pokerWelcomeBonusStatus.textContent, '');
  assert.ok(balanceCalls > balBeforeUnknown);
  assert.equal(claimCalls, 0);
});

function rescueLobby(chips, options = {}){
  return loadLobbyHarness({
    getAccessToken: async () => 'h.' + Buffer.from(JSON.stringify({ sub: 'player' })).toString('base64url') + '.s',
    fetchResponse: async () => ({ ok: true, json: async () => ({ balance: 15, tiers: [], availableBuyIns: [] }) }),
    chips, ...options
  });
}

const rescueQuote = { enabled: true, reason: 'ready', offerId: 'a'.repeat(64), amount: 85, target: 100, remaining: 3 };
const settleRescue = () => new Promise(resolve => setImmediate(resolve));

test('rescue automatically submits a fresh offer once and reconciles an unknown outcome without replay', async () => {
  const submitted = [];
  let release, reads = 0, reconciled = 0;
  const h = rescueLobby({
    fetchPokerRescue: async () => { reads++; return rescueQuote; },
    claimPokerRescue: async (id, owner) => {
      submitted.push([id, owner]);
      await new Promise(resolve => { release = resolve; });
      throw new Error('receipt lost');
    },
    fetchBalance: async () => { reconciled++; }
  });
  await settleRescue();
  h.fireDocumentEvent('chips:tx-complete');
  await settleRescue();
  assert.deepEqual(submitted, [[rescueQuote.offerId, 'player']]);
  release();
  await settleRescue();
  assert.equal(reconciled, 1);
  assert.equal(reads, 1);
  assert.equal(submitted.length, 1);
});

test('rescue discards a late offer after logout, hiding the lobby or going offline', async () => {
  for (const change of ['logout', 'hidden', 'offline']){
    let release, authChange, writes = 0;
    const network = { epoch: 0, offline: false, resume(){} };
    const h = rescueLobby({
      fetchPokerRescue: () => new Promise(resolve => { release = resolve; }),
      claimPokerRescue: async () => { writes++; }
    }, { authClient: { onAuthChange(fn){ authChange = fn; } }, lobbyNetwork: network });
    await settleRescue();
    if (change === 'logout') authChange('SIGNED_OUT', null);
    if (change === 'hidden') h.fireVisibilityChange('hidden');
    if (change === 'offline') { network.offline = true; network.epoch++; }
    release(rescueQuote);
    await settleRescue();
    assert.equal(writes, 0, change);
  }
});

test('rescue never spends a claim on a disabled, malformed or time-locked quote', async () => {
  const submitted = [];
  for (const offer of [
    { ...rescueQuote, enabled: false }, { ...rescueQuote, offerId: '' }, { ...rescueQuote, amount: 101 },
    ...['cooldown', 'limit'].map(reason => ({ ...rescueQuote, reason,
      serverNow: '2026-12-29T23:59:30Z', nextEligibleAt: '2026-12-30T00:00:00Z' }))
  ]){
    rescueLobby({
      fetchPokerRescue: async () => offer,
      claimPokerRescue: async id => { submitted.push(id); }
    });
    await settleRescue();
  }
  assert.deepEqual(submitted, []);
});

test('rescue rechecks at cooldown expiry and defers the write until the welcome reward finishes', async () => {
  let reads = 0;
  const submitted = [];
  const h = rescueLobby({
    fetchPokerRescue: async () => ++reads === 1
      ? { enabled: true, reason: 'cooldown', serverNow: '2026-12-29T23:59:30Z', nextEligibleAt: '2026-12-30T00:00:00Z' }
      : rescueQuote,
    claimPokerRescue: async id => { submitted.push(id); return { claimed: true, amount: 85, account: { balance: 100 } }; }
  });
  await settleRescue();
  h.fireDocumentEvent('profile:welcome-pending', { userId: 'player', pending: true });
  h.advanceTime(30000);
  await settleRescue();
  assert.equal(submitted.length, 0);
  h.fireDocumentEvent('profile:welcome-pending', { userId: 'player', pending: false });
  await settleRescue();
  assert.equal(reads, 2);
  assert.deepEqual(submitted, [rescueQuote.offerId]);
});

test('rescue waits for settlement and only acts on a new enabled quote', async () => {
  let reads = 0;
  const writes = [];
  const h = rescueLobby({
    fetchPokerRescue: async () => ++reads === 1 ? { enabled: true, reason: 'pending' } : rescueQuote,
    claimPokerRescue: async id => { writes.push(id); return { claimed: true, amount: 85, account: { balance: 100 } }; }
  });
  await settleRescue();
  assert.equal(writes.length, 0);
  h.advanceTime(5000);
  await settleRescue();
  assert.deepEqual(writes, [rescueQuote.offerId]);
});

test('rescue bounds both settlement reads and fresh quotes after a stale wallet refusal', async () => {
  let reads = 0;
  const submitted = [];
  const h = rescueLobby({
    fetchPokerRescue: async () => { reads++; return { enabled: true, reason: 'pending' }; }
  });
  await settleRescue();
  for (const delay of [5000, 15000, 40000, 60000]){
    h.advanceTime(delay);
    await settleRescue();
  }
  assert.equal(reads, 4);
  let quote = 0;
  rescueLobby({
    fetchPokerRescue: async () => ({ ...rescueQuote, offerId: String(++quote).repeat(64) }),
    claimPokerRescue: async id => { submitted.push(id); throw { status: 409, code: 'offer_changed' }; },
    fetchBalance: async () => ({ balance: 15 })
  });
  await settleRescue();
  assert.deepEqual(submitted, ['1'.repeat(64), '2'.repeat(64)]);
});

test('Mission claims suppress duplicate writes, cancel refusals and discard late payouts after account changes', async () => {
  const settle = () => new Promise(resolve => setImmediate(resolve));
  const data = {
    enabled: true, day: '2026-12-16', resetsAt: new Date(Date.now() + 60000).toISOString(),
    missions: ['hands_won','showdowns','big_pot'].map((kind, i) => ({
      slot: i + 1, kind, param: 20, target: 2, progress: i ? 2 : 1,
      completed: i > 0, claimed: false, reward: (i + 1) * 50
    })),
    allBonus: { reward: 100, claimed: false, claimable: false }
  };
  const effects = [], requests = [];
  let release, authChange;
  let refuse = false;
  const h = loadLobbyHarness({
    dailyPanel: true, missions: true,
    authClient: { onAuthChange(fn){ authChange = fn; return () => {}; } },
    getAccessToken: async () => 'h.' + Buffer.from(JSON.stringify({ sub: 'mission-user' })).toString('base64url') + '.s',
    rewardFx: { cleanup(){ effects.push('cleanup'); }, start(button, opts){
      effects.push(opts.sound);
      return { confirm: result => effects.push(result.balance), cancel: () => effects.push('cancel') };
    } },
    chips: {
      fetchPokerMissions: async () => data,
      claimPokerMission: async slot => {
        requests.push(slot);
        if (refuse) throw new Error('mission_not_complete');
        await new Promise(resolve => { release = resolve; });
        data.missions[1].claimed = true;
        return { claimed: true, amount: 100, account: { balance: 499 } };
      }
    }
  });
  await settle();
  h.elements.pokerTabBonus.click();
  await settle();
  const claimButton = () => h.elements.missionRows.querySelectorAll('button')[0];
  const claim = claimButton();
  claim.click();
  claim.click();
  assert.deepEqual(requests, [2]);
  release();
  await settle();
  assert.deepEqual(effects, ['bonus_coins', 499]);
  refuse = true;
  claimButton().click();
  await settle();
  assert.deepEqual(effects, ['bonus_coins', 499, 'bonus_coins', 'cancel']);
  refuse = false;
  claimButton().click();
  authChange('SIGNED_IN', { id: 'other-user' });
  assert.equal(effects.at(-1), 'cleanup');
  release();
  await settle();
  assert.equal(effects.at(-1), 'cleanup', 'late response must neither confirm nor restore the old balance');
});

test('progress never offers a disabled tier as the next goal (tier policy "coming soon")', async () => {
  const userId = '11111111-1111-4111-8111-111111111111';
  const token = 'header.' + Buffer.from(JSON.stringify({ sub: userId })).toString('base64url') + '.signature';
  const run = async (tiers) => {
    const h = loadLobbyHarness({
      storage: [],
      getAccessToken: async () => token,
      fetchResponse: async (url) => String(url).includes('poker-progression')
        ? { ok: true, json: async () => ({ balance: 2000, availableBuyIns: [1000, 500], tiers }) }
        : { ok: true, json: async () => ({ ok: true }) },
      chips: { fetchBonusCampaigns: async () => ({ items: [], dailyBonus: null }), fetchBalance: async () => ({ balance: 2000 }) },
    });
    await new Promise((resolve) => setTimeout(resolve, 0));
    await new Promise((resolve) => setTimeout(resolve, 0));
    return h;
  };
  const tier = (buyIn, unlocked, available, enabled) => ({ buyIn, unlocked, available, enabled, unlockBankroll: buyIn + buyIn / 10, progressPercent: unlocked ? 100 : 36, remaining: unlocked ? 0 : 3500, stakes: { sb: 1, bb: 2 } });
  const disabled = await run([tier(100, true, false, true), tier(500, true, true, true), tier(1000, true, true, true), tier(5000, false, false, false)]);
  assert.equal(disabled.elements.progressGoal.hidden, true, 'a disabled 5,000 CH tier is not presented as reachable');
  const enabled = await run([tier(100, true, false, true), tier(500, true, true, true), tier(1000, true, true, true), tier(5000, false, false, true)]);
  assert.equal(enabled.elements.progressGoal.hidden, false, 'an enabled locked tier stays the next goal');
  assert.equal(enabled.elements.progressNextAmount.textContent, '5,000 CH');
});
