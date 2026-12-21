import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {
  CHRISTMAS_BOT_START_MS,
  CHRISTMAS_BOT_END_MS,
  CHRISTMAS_BOT_CHARACTERS,
  resolveChristmasBotCharacters
} from '../ws-server/poker/shared/christmas-bot-characters.mjs';
import { settledHandFacts } from '../ws-server/poker/persistence/settled-hand-progress.mjs';

function loadClientHooks({ nowMs = Date.parse('2026-12-21T12:00:00Z'), lang = 'en', i18n = null } = {}) {
  const source = fs.readFileSync(path.join(process.cwd(), 'poker', 'poker-v2.js'), 'utf8');
  const FakeDate = class extends Date {
    constructor(...args) {
      if (args.length) super(...args);
      else super(nowMs);
    }
    static now() { return nowMs; }
  };
  FakeDate.parse = Date.parse;
  FakeDate.UTC = Date.UTC;

  const sandbox = {
    window: {
      __RUNNING_POKER_UI_TESTS__: true,
      location: { search: '' },
      I18N: i18n || undefined
    },
    document: {
      readyState: 'loading',
      documentElement: { lang },
      addEventListener() {},
      getElementById() { return null; },
      querySelector() { return null; }
    },
    URLSearchParams,
    Date: FakeDate,
    console
  };
  sandbox.window.document = sandbox.document;
  vm.createContext(sandbox);
  vm.runInContext(source, sandbox, { filename: 'poker/poker-v2.js' });
  return sandbox.window.__POKER_V2_TEST_HOOKS__;
}

test('client and server resolvers agree byte-for-byte across shared test vectors', () => {
  const client = loadClientHooks();
  const vectors = [
    {
      tableId: 'table-alpha',
      seats: [
        { seatNo: 1, userId: 'bot-a' },
        { seatNo: 2, userId: 'bot-b' },
        { seatNo: 3, userId: 'bot-c' }
      ],
      nowMs: Date.parse('2026-12-01T00:00:00+01:00')
    },
    {
      tableId: '11111111-2222-4333-8444-555555555555',
      seats: [
        { seatNo: 6, userId: 'bot-6' },
        { seatNo: 2, userId: 'bot-2' },
        { seatNo: 4, userId: 'bot-4' },
        { seatNo: 5, userId: 'bot-5' }
      ],
      nowMs: Date.parse('2026-12-24T18:30:00+01:00')
    },
    {
      tableId: 'sitgo-table-99',
      seats: [
        { seatNo: 1, userId: 'bot_1' },
        { seatNo: 2, userId: 'bot_2' },
        { seatNo: 3, userId: 'bot_3' }
      ],
      nowMs: Date.parse('2027-01-06T23:59:59.999+01:00')
    },
    {
      tableId: '   ',
      seats: [{ seatNo: 1, userId: 'bot-empty-table' }],
      nowMs: Date.parse('2026-12-21T12:00:00Z')
    },
    {
      tableId: 'outside-before',
      seats: [{ seatNo: 1, userId: 'bot-a' }],
      nowMs: Date.parse('2026-11-30T23:59:59+01:00')
    },
    {
      tableId: 'outside-after',
      seats: [{ seatNo: 1, userId: 'bot-a' }],
      nowMs: Date.parse('2027-01-07T00:00:00+01:00')
    }
  ];

  for (const vec of vectors) {
    const serverRes = JSON.parse(JSON.stringify(resolveChristmasBotCharacters(vec.tableId, vec.seats, vec.nowMs)));
    const clientRes = JSON.parse(JSON.stringify(client.resolveChristmasBotCharacters(vec.tableId, vec.seats, vec.nowMs)));
    assert.deepEqual(clientRes, serverRes, `Parity mismatch for ${vec.tableId} at ${vec.nowMs}`);
  }
});

test('window boundaries: inclusive start and end, empty outside', () => {
  const client = loadClientHooks();
  let insideVec = null;
  for (let i = 0; i < 50; i += 1) {
    const seats = [
      { seatNo: 1, userId: `bot-${i}-1` },
      { seatNo: 2, userId: `bot-${i}-2` },
      { seatNo: 3, userId: `bot-${i}-3` }
    ];
    const tableId = `boundary-${i}`;
    if (Object.keys(resolveChristmasBotCharacters(tableId, seats, CHRISTMAS_BOT_START_MS)).length > 0
      && Object.keys(resolveChristmasBotCharacters(tableId, seats, CHRISTMAS_BOT_END_MS - 1)).length > 0) {
      insideVec = { tableId, seats };
      break;
    }
  }
  assert.ok(insideVec, 'Expected at least one table with active characters on both boundary instants');

  const plain = (v) => JSON.parse(JSON.stringify(v));
  for (const fn of [resolveChristmasBotCharacters, client.resolveChristmasBotCharacters]) {
    assert.deepEqual(plain(fn(insideVec.tableId, insideVec.seats, CHRISTMAS_BOT_START_MS - 1)), {});
    assert.ok(Object.keys(fn(insideVec.tableId, insideVec.seats, CHRISTMAS_BOT_START_MS)).length > 0);
    assert.ok(Object.keys(fn(insideVec.tableId, insideVec.seats, CHRISTMAS_BOT_END_MS - 1)).length > 0);
    assert.deepEqual(plain(fn(insideVec.tableId, insideVec.seats, CHRISTMAS_BOT_END_MS)), {});
    assert.deepEqual(plain(fn(insideVec.tableId, insideVec.seats, NaN)), {});
  }
});

test('determinism, seatNo processing order, and uniqueness per table', () => {
  const nowMs = Date.parse('2026-12-25T15:00:00+01:00');
  const seats = [
    { seatNo: 5, userId: 'bot-5' },
    { seatNo: 1, userId: 'bot-1' },
    { seatNo: 3, userId: 'bot-3' },
    { seatNo: 2, userId: 'bot-2' },
    { seatNo: 4, userId: 'bot-4' }
  ];
  const first = resolveChristmasBotCharacters('table-unique', seats, nowMs);
  const reversed = resolveChristmasBotCharacters('table-unique', seats.slice().reverse(), nowMs);
  assert.deepEqual(first, reversed, 'Result must be independent of input array order');

  for (let i = 0; i < 200; i += 1) {
    const res = resolveChristmasBotCharacters(`uniq-${i}`, seats, nowMs);
    const values = Object.values(res);
    assert.equal(new Set(values).size, values.length, 'Each character can appear at most once per table');
    for (const v of values) {
      assert.ok(CHRISTMAS_BOT_CHARACTERS.includes(v));
    }
  }
});

test('SC-001: >=80% of 1000 sampled 3-bot tables show at least one Christmas character', () => {
  const nowMs = Date.parse('2026-12-21T12:00:00+01:00');
  let tablesWithCharacter = 0;
  for (let i = 0; i < 1000; i += 1) {
    const seats = [
      { seatNo: 2, userId: `bot-a-${i}` },
      { seatNo: 4, userId: `bot-b-${i}` },
      { seatNo: 6, userId: `bot-c-${i}` }
    ];
    const assigned = resolveChristmasBotCharacters(`sample-table-${i}`, seats, nowMs);
    if (Object.keys(assigned).length > 0) tablesWithCharacter += 1;
  }
  assert.ok(tablesWithCharacter >= 800, `Expected >=800/1000 tables with a character, got ${tablesWithCharacter}`);
});

test('client assignBotPresentations overrides character bots (PL/EN) without consuming normal bot keys and clears outside window', () => {
  let tableIdWithAllThree = null;
  const botSeats = [
    { seatNo: 2, userId: 'bot-1', isBot: true },
    { seatNo: 3, userId: 'bot-2', isBot: true },
    { seatNo: 4, userId: 'bot-3', isBot: true },
    { seatNo: 5, userId: 'bot-4', isBot: true }
  ];
  const insideMs = Date.parse('2026-12-21T12:00:00+01:00');
  for (let i = 0; i < 500; i += 1) {
    const candidate = `assign-table-${i}`;
    const res = resolveChristmasBotCharacters(candidate, botSeats, insideMs);
    if (Object.keys(res).length === 3) {
      tableIdWithAllThree = candidate;
      break;
    }
  }
  assert.ok(tableIdWithAllThree, 'Expected a 4-bot table with 3 Christmas bots and 1 normal bot');

  const enHooks = loadClientHooks({ nowMs: insideMs, lang: 'en' });
  const enSeats = botSeats.map((s) => ({ ...s }));
  enHooks.assignBotPresentations(enSeats, tableIdWithAllThree);
  const enXmas = enSeats.filter((s) => s.christmas);
  const enNormal = enSeats.filter((s) => !s.christmas);
  assert.equal(enXmas.length, 3);
  assert.equal(enNormal.length, 1);
  assert.deepEqual(
    enXmas.map((s) => s.displayName).sort(),
    ['Elf Helper', 'Rudolph', 'Santa Claus']
  );
  for (const s of enXmas) {
    assert.equal(s.botPresentation.key, `xmas-${s.christmas}`);
    assert.equal(s.botPresentation.avatarPath, `/poker/assets/avatars/bots/xmas-${s.christmas}-v1.webp`);
  }
  assert.match(enNormal[0].botPresentation.avatarPath, /^\/poker\/assets\/avatars\/bots\/bot-(male|female)-\d{2}-v\d+\.webp$/);

  const plHooks = loadClientHooks({ nowMs: insideMs, lang: 'pl' });
  const plSeats = botSeats.map((s) => ({ ...s }));
  plHooks.assignBotPresentations(plSeats, tableIdWithAllThree);
  assert.deepEqual(
    plSeats.filter((s) => s.christmas).map((s) => s.displayName).sort(),
    ['Elf Pomocnik', 'Rudolf', 'Święty Mikołaj']
  );

  const afterHooks = loadClientHooks({ nowMs: CHRISTMAS_BOT_END_MS + 1000, lang: 'en' });
  afterHooks.assignBotPresentations(enSeats, tableIdWithAllThree);
  assert.equal(enSeats.filter((s) => s.christmas).length, 0);
  for (const s of enSeats) {
    assert.equal(s.christmas, undefined);
    assert.match(s.botPresentation.avatarPath, /^\/poker\/assets\/avatars\/bots\/bot-/);
  }
});

test('i18n defines >=6 PL and EN lines per Christmas character', () => {
  const i18nSource = fs.readFileSync(path.join(process.cwd(), 'js', 'i18n.js'), 'utf8');
  const sandbox = {
    window: {},
    document: { readyState: 'loading', addEventListener() {}, querySelectorAll() { return []; }, dispatchEvent() {} },
    navigator: { language: 'en-US' },
    location: { search: '', hash: '', href: 'https://example.com/poker/table-v2.html', pathname: '/poker/table-v2.html', assign() {} },
    history: { replaceState() {} },
    localStorage: { getItem() { return null; }, setItem() {} },
    URL,
    URLSearchParams,
    CustomEvent: function CustomEvent() {},
    requestAnimationFrame: (fn) => fn()
  };
  sandbox.window.document = sandbox.document;
  sandbox.window.navigator = sandbox.navigator;
  sandbox.window.location = sandbox.location;
  sandbox.window.history = sandbox.history;
  sandbox.window.localStorage = sandbox.localStorage;
  sandbox.window.URL = URL;
  sandbox.window.URLSearchParams = URLSearchParams;
  vm.createContext(sandbox);
  vm.runInContext(i18nSource, sandbox, { filename: 'js/i18n.js' });

  for (const lang of ['en', 'pl']) {
    sandbox.window.I18N.setLang(lang);
    for (const char of CHRISTMAS_BOT_CHARACTERS) {
      let count = 0;
      for (let idx = 0; idx < 10; idx += 1) {
        const val = sandbox.window.I18N.t(`xmasBot.${char}.${idx}`);
        if (val) count += 1;
      }
      assert.ok(count >= 6, `Expected >=6 phrases for ${char} in ${lang}, got ${count}`);
    }
  }
});

test('settledHandFacts attaches sorted unique achievement.christmas for humans, [] for bots, respects settledAt and window', () => {
  const humanId = '11111111-1111-4111-8111-111111111111';
  const botUuid = '22222222-2222-4222-8222-222222222222';
  const insideIso = '2026-12-21T12:00:00.000Z';
  const insideMs = Date.parse(insideIso);
  const botSeats = [
    { userId: botUuid, seatNo: 2, isBot: true },
    { userId: 'bot-3', seatNo: 3, isBot: true },
    { userId: 'bot-4', seatNo: 4, isBot: true },
    { userId: 'bot-non-participant', seatNo: 5, isBot: true }
  ];
  let chosenTableId = null;
  for (let i = 0; i < 500; i += 1) {
    const candidate = `facts-table-${i}`;
    const res = resolveChristmasBotCharacters(candidate, botSeats.slice(0, 3), insideMs);
    if (Object.keys(res).length >= 2) {
      chosenTableId = candidate;
      break;
    }
  }
  assert.ok(chosenTableId);
  const expectedChars = [...new Set(Object.values(
    resolveChristmasBotCharacters(chosenTableId, botSeats.slice(0, 3), insideMs)
  ))].sort();

  const state = {
    seats: [{ userId: humanId, seatNo: 1, isBot: false }, ...botSeats],
    handSettlement: { handId: 'h1', settledAt: insideIso },
    showdown: { handId: 'h1', reason: 'computed', potsAwarded: [{ amount: 100, winners: [humanId] }] }
  };
  const auditMeta = {
    tableId: chosenTableId,
    handId: 'h1',
    reason: 'computed',
    participants: [
      { userId: humanId, folded: false, payout: 100, contribution: 50 },
      { userId: botUuid, folded: true, payout: 0, contribution: 50 },
      { userId: 'bot-3', folded: true, payout: 0, contribution: 0 },
      { userId: 'bot-4', folded: true, payout: 0, contribution: 0 }
    ]
  };

  const facts = settledHandFacts({ auditMeta, state });
  const humanFact = facts.find((f) => f.userId === humanId);
  const botFact = facts.find((f) => f.userId === botUuid);
  assert.deepEqual(humanFact.achievement.christmas, expectedChars);
  assert.deepEqual(botFact.achievement.christmas, []);

  // Outside window: settledAt after 2027-01-06T23:59:59+01:00 -> []
  const afterState = {
    ...state,
    handSettlement: { handId: 'h2', settledAt: '2027-01-07T00:00:00.000Z' }
  };
  const afterFacts = settledHandFacts({ auditMeta, state: afterState });
  assert.deepEqual(afterFacts.find((f) => f.userId === humanId).achievement.christmas, []);
});

test('settledHandFacts resolves over every seated bot like the client, then keeps hand participants only', () => {
  const humanId = '11111111-1111-4111-8111-111111111111';
  const insideIso = '2026-12-21T12:00:00.000Z';
  const insideMs = Date.parse(insideIso);
  // Seat 1 bot sits out this hand; seat 2 bot plays. Find a table where both want the same character, so the
  // sitting-out bot shows it (client) and the playing bot stays a normal bot.
  const seats = [{ userId: 'bot-out', seatNo: 1, isBot: true }, { userId: 'bot-in', seatNo: 2, isBot: true }];
  let tableId = null;
  for (let i = 0; i < 5000 && !tableId; i += 1) {
    const candidate = `parity-table-${i}`;
    const all = resolveChristmasBotCharacters(candidate, seats, insideMs);
    const alone = resolveChristmasBotCharacters(candidate, seats.slice(1), insideMs);
    if (all[1] && !all[2] && alone[2] === all[1]) tableId = candidate;
  }
  assert.ok(tableId);
  const facts = settledHandFacts({
    tableId,
    auditMeta: { handId: 'h1', participants: [{ userId: humanId }, { userId: 'bot-in' }] },
    state: { seats: [{ userId: humanId, seatNo: 3, isBot: false }, ...seats], handSettlement: { settledAt: insideIso } }
  });
  assert.deepEqual(facts.find((f) => f.userId === humanId).achievement.christmas, []);
});

test('christmas bot lines: greeting once per (tableId, userId), 8s throttle, reaction replacement, win line, and botReactionsEnabled guard', async () => {
  const insideMs = Date.parse('2026-12-21T12:00:00+01:00');
  let nowMs = insideMs;
  const botSeats = [
    { userId: 'bot-1', seatNo: 2, isBot: true },
    { userId: 'bot-2', seatNo: 3, isBot: true },
    { userId: 'bot-3', seatNo: 4, isBot: true }
  ];
  let tableWithSanta = null;
  for (let i = 0; i < 500; i += 1) {
    const candidate = `lines-table-${i}`;
    const map = resolveChristmasBotCharacters(candidate, botSeats, insideMs);
    if (Object.values(map).includes('santa') && Object.keys(map).length >= 2) {
      tableWithSanta = { tableId: candidate, map };
      break;
    }
  }
  assert.ok(tableWithSanta);
  const santaSeatNo = Number(Object.keys(tableWithSanta.map).find((k) => tableWithSanta.map[k] === 'santa'));
  const santaUserId = botSeats.find((b) => b.seatNo === santaSeatNo).userId;
  const otherSeatNo = Number(Object.keys(tableWithSanta.map).find((k) => Number(k) !== santaSeatNo));

  function makeNode(tag) {
    const classes = new Set();
    const attrs = new Map();
    const listeners = new Map();
    const node = {
      tagName: String(tag || 'div').toUpperCase(),
      children: [],
      dataset: {},
      style: { setProperty() {} },
      classList: {
        add(...cs) { cs.forEach((c) => classes.add(c)); },
        remove(...cs) { cs.forEach((c) => classes.delete(c)); },
        contains(c) { return classes.has(c); }
      },
      set className(v) { classes.clear(); String(v || '').split(/\s+/).filter(Boolean).forEach((c) => classes.add(c)); },
      get className() { return [...classes].join(' '); },
      appendChild(child) { child.parentNode = node; node.children.push(child); return child; },
      removeChild(child) { node.children = node.children.filter((c) => c !== child); child.parentNode = null; return child; },
      setAttribute(k, v) { attrs.set(k, String(v)); },
      getAttribute(k) { return attrs.has(k) ? attrs.get(k) : null; },
      removeAttribute(k) { attrs.delete(k); },
      addEventListener(type, fn) { listeners.set(type, (listeners.get(type) || []).concat(fn)); },
      removeEventListener() {},
      contains(target) { return target === node || node.children.includes(target); },
      querySelector() { return null; },
      querySelectorAll() { return []; },
      insertBefore(child) { return node.appendChild(child); },
      getBoundingClientRect() { return { left: 0, top: 0, width: 800, height: 600 }; },
      set innerHTML(_v) { node.children = []; },
      get innerHTML() { return ''; }
    };
    node.listeners = listeners;
    return node;
  }
  const allNodes = (root) => [root, ...(root.children || []).flatMap(allNodes)];

  const elements = {};
  for (const id of [
    'pokerSeatLayer', 'pokerSeatTransientLayer', 'pokerSeatNameLayer', 'pokerSeatChipLayer',
    'pokerReactionLayer', 'pokerBotReactionsPreference', 'pokerReactionBubblesPreference',
    'pokerReactionHistoryPreference', 'pokerReactionHistory', 'pokerReactionHistoryList',
    'pokerTableScreen', 'pokerCenterLayer', 'pokerCommunityCards', 'pokerPotPill', 'pokerPotChipStack'
  ]) elements[id] = makeNode('div');
  elements.pokerBotReactionsPreference.type = 'checkbox';
  elements.pokerReactionBubblesPreference.type = 'checkbox';
  elements.pokerReactionHistoryPreference.type = 'checkbox';

  const docListeners = {};
  let wsOpts = null;
  const FakeDate = class extends Date {
    constructor(...a) { if (a.length) super(...a); else super(nowMs); }
    static now() { return nowMs; }
  };
  FakeDate.parse = Date.parse;
  FakeDate.UTC = Date.UTC;

  const source = fs.readFileSync(path.join(process.cwd(), 'poker', 'poker-v2.js'), 'utf8');
  const sandbox = {
    window: {
      __RUNNING_POKER_UI_TESTS__: true,
      innerWidth: 1280,
      innerHeight: 800,
      addEventListener() {},
      removeEventListener() {},
      location: { origin: 'https://local.test', search: `?tableId=${tableWithSanta.tableId}`, replace() {} },
      SupabaseAuthBridge: { getAccessToken: async () => 'aaa.' + Buffer.from(JSON.stringify({ sub: 'human-1' })).toString('base64') + '.zzz' },
      PokerWsClient: { create(opts) { wsOpts = opts; return { start() { opts.onStatus('auth_ok', { roomId: tableWithSanta.tableId }); }, destroy() {}, isReady() { return true; } }; } },
      matchMedia() { return { matches: false, addEventListener() {} }; },
      getComputedStyle(n) { return n.style; },
      setInterval() { return 1; },
      clearInterval() {},
      setTimeout() { return 1; },
      clearTimeout() {}
    },
    document: {
      readyState: 'loading',
      hidden: false,
      documentElement: { lang: 'en' },
      addEventListener(t, fn) { (docListeners[t] = docListeners[t] || []).push(fn); },
      getElementById(id) { return elements[id] || null; },
      querySelector(sel) { return sel === '.poker-scene' ? elements.pokerTableScreen : null; },
      createElement(tag) { return makeNode(tag); }
    },
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    fetch: async () => ({ ok: true, status: 200, json: async () => ({ tableAccess: { tableId: tableWithSanta.tableId, buyIn: 100, allowed: true } }) }),
    URLSearchParams,
    Date: FakeDate,
    atob: (v) => Buffer.from(v, 'base64').toString('binary'),
    console
  };
  sandbox.window.document = sandbox.document;
  sandbox.window.localStorage = sandbox.localStorage;
  sandbox.window.sessionStorage = sandbox.sessionStorage;
  sandbox.window.fetch = sandbox.fetch;
  vm.createContext(sandbox);
  vm.runInContext(source, sandbox, { filename: 'poker/poker-v2.js' });
  (docListeners.DOMContentLoaded || []).forEach((fn) => fn());
  for (let i = 0; i < 16; i += 1) await Promise.resolve();

  const snapshot = (stateVersion, extraPublic = {}) => wsOpts.onSnapshot({
    kind: 'stateSnapshot',
    payload: {
      tableId: tableWithSanta.tableId,
      stateVersion,
      table: { tableId: tableWithSanta.tableId, status: 'OPEN', maxSeats: 6, members: [{ userId: 'human-1', seat: 1 }, ...botSeats.map((b) => ({ userId: b.userId, seat: b.seatNo, isBot: true }))] },
      public: {
        hand: { handId: 'h1', status: 'PREFLOP' },
        pot: { total: 20 },
        seats: [{ userId: 'human-1', seatNo: 1, status: 'ACTIVE' }, ...botSeats.map((b) => ({ ...b, status: 'ACTIVE' }))],
        ...extraPublic
      },
      you: { seat: 1 }
    }
  });

  const activeBubbles = () => allNodes(elements.pokerSeatLayer).concat(allNodes(elements.pokerSeatTransientLayer))
    .filter((n) => n.classList.contains('poker-seat-reaction-bubble'));

  // 1) First snapshot: first character bot greets (only 1 bubble emitted due to 8s throttle).
  snapshot(1);
  await Promise.resolve();
  const firstBubbles = activeBubbles();
  assert.equal(firstBubbles.length, 1);
  assert.match(firstBubbles[0].textContent, /Merry Christmas/);

  // 2) Within 8s: another bot reaction uses normal label (does not bypass 8s throttle with a Christmas phrase).
  nowMs += 2000;
  wsOpts.onReaction({ payload: { seatNo: santaSeatNo, reactionKey: 'wow' } });
  const throttledBubble = activeBubbles().find((b) => b.textContent.includes('Wow!'));
  assert.ok(throttledBubble, 'Throttled reaction within 8s keeps regular reaction label');

  // 3) After 8s: character bot reaction replaces label with persona emoji + Christmas phrase.
  nowMs += 8000;
  wsOpts.onReaction({ payload: { seatNo: santaSeatNo, reactionKey: 'wow' } });
  const santaReaction = activeBubbles().find((b) => b.textContent.startsWith('🎅 '));
  assert.ok(santaReaction, 'Character bot reaction after 8s uses Santa emoji and phrase');
  assert.equal(santaReaction.textContent.includes('Wow!'), false);

  // 4) After another 8s: second character bot greets once; third snapshot does not repeat greeted bots.
  nowMs += 8000;
  snapshot(2);
  const afterSecondGreet = activeBubbles();
  assert.ok(afterSecondGreet.some((b) => b.textContent.includes('Merry Christmas')));

  // 5) Win line on live settlement transition after 8s when Santa wins a contested pot.
  nowMs += 10000;
  snapshot(3, {
    hand: { handId: 'h1', status: 'SETTLED' },
    showdown: { handId: 'h1', reason: 'computed', potAwardedTotal: 100, potsAwarded: [{ amount: 100, winners: [santaUserId], eligibleUserIds: ['human-1', santaUserId] }] },
    handSettlement: { handId: 'h1', settledAt: new Date(nowMs).toISOString(), payouts: { [santaUserId]: 100 } }
  });
  const winBubbles = activeBubbles().filter((b) => b.textContent.startsWith('🎅 '));
  assert.equal(winBubbles.length, 1);

  // 6) Disabling botReactionsEnabled clears character bot bubbles and prevents new ones.
  elements.pokerBotReactionsPreference.checked = false;
  (elements.pokerBotReactionsPreference.listeners.get('change') || []).forEach((fn) => fn());
  assert.equal(activeBubbles().length, 0, 'Turning botReactionsEnabled off clears active character bot bubbles');
  nowMs += 10000;
  wsOpts.onReaction({ payload: { seatNo: otherSeatNo, reactionKey: 'wow' } });
  assert.equal(activeBubbles().length, 0, 'No character bot lines appear when botReactionsEnabled is false');
});
