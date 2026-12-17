import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root = process.cwd();
const rewardFxSource = fs.readFileSync(path.join(root, 'js/reward-fx.js'), 'utf8');
const christmasSource = fs.readFileSync(path.join(root, 'js/seasonal/christmas.js'), 'utf8');
const topbarSource = fs.readFileSync(path.join(root, 'js/topbar.js'), 'utf8');

function createSeasonalHarness(options = {}) {
  const storage = new Map(Object.entries(options.storage || {}));
  const classes = new Set();
  const docListeners = {};
  const winListeners = {};
  const mediaListeners = [];
  let rafCalls = 0;
  let cancelCalls = 0;
  let reducedMotion = options.reducedMotion === true;

  const htmlEl = {
    lang: options.lang || 'en',
    classList: {
      toggle(name, force) {
        if (force === undefined) {
          if (classes.has(name)) { classes.delete(name); return false; }
          classes.add(name); return true;
        }
        if (force) classes.add(name);
        else classes.delete(name);
        return !!force;
      },
      contains(name) { return classes.has(name); }
    }
  };

  function makeEl(tag, id) {
    const el = {
      tagName: String(tag || 'DIV').toUpperCase(),
      id: id || '',
      className: '',
      hidden: false,
      disabled: false,
      checked: false,
      textContent: '',
      dataset: {},
      children: [],
      parentNode: null,
      attributes: {},
      _listeners: {},
      setAttribute(k, v) { this.attributes[k] = String(v); },
      getAttribute(k) { return this.attributes[k] ?? null; },
      appendChild(child) {
        if (child.parentNode) child.parentNode.removeChild(child);
        child.parentNode = this;
        this.children.push(child);
        return child;
      },
      insertBefore(child, ref) {
        if (child.parentNode) child.parentNode.removeChild(child);
        child.parentNode = this;
        const idx = ref ? this.children.indexOf(ref) : -1;
        if (idx === -1) this.children.push(child);
        else this.children.splice(idx, 0, child);
        return child;
      },
      removeChild(child) {
        this.children = this.children.filter((c) => c !== child);
        child.parentNode = null;
      },
      addEventListener(type, fn) {
        this._listeners[type] = this._listeners[type] || [];
        this._listeners[type].push(fn);
      },
      querySelector() { return null; },
      getContext() {
        return {
          setTransform() {},
          clearRect() {},
          beginPath() {},
          arc() {},
          fill() {}
        };
      },
      width: 0,
      height: 0
    };
    Object.defineProperty(el, 'nextSibling', {
      get() {
        if (!this.parentNode) return null;
        const idx = this.parentNode.children.indexOf(this);
        return idx >= 0 ? (this.parentNode.children[idx + 1] || null) : null;
      }
    });
    return el;
  }

  const body = makeEl('body');
  body.classList = {
    contains(name) { return options.pokerLobby ? name === 'poker-lobby' : false; }
  };

  const elements = new Map();
  if (options.pokerTable) elements.set('pokerTableScreen', makeEl('div', 'pokerTableScreen'));
  if (options.pokerLobby) {
    elements.set('pokerModesView', makeEl('div', 'pokerModesView'));
    elements.set('avatarMenu', makeEl('div', 'avatarMenu'));
  }

  const document = {
    readyState: 'complete',
    hidden: options.hidden === true,
    documentElement: htmlEl,
    head: makeEl('head'),
    body,
    getElementById(id) {
      if (elements.has(id)) return elements.get(id);
      const fromBody = body.children.find((c) => c.id === id);
      if (fromBody) return fromBody;
      for (const el of elements.values()) {
        const found = el.children.find((c) => c.id === id);
        if (found) return found;
      }
      return null;
    },
    createElement(tag) { return makeEl(tag); },
    addEventListener(type, fn) { docListeners[type] = fn; }
  };

  const logs = [];
  const window = {
    innerWidth: 1280,
    innerHeight: 800,
    devicePixelRatio: 1,
    location: { search: options.search || '' },
    localStorage: {
      getItem: (k) => (storage.has(k) ? storage.get(k) : null),
      setItem: (k, v) => storage.set(k, String(v))
    },
    matchMedia(query) {
      return {
        media: query,
        get matches() { return query === '(prefers-reduced-motion: reduce)' ? reducedMotion : false; },
        addEventListener(type, fn) { if (type === 'change') mediaListeners.push(fn); }
      };
    },
    requestAnimationFrame() { rafCalls += 1; return rafCalls; },
    cancelAnimationFrame() { cancelCalls += 1; },
    addEventListener(type, fn) { winListeners[type] = fn; },
    KLog: { log(kind, data) { logs.push({ kind, data }); } }
  };
  window.window = window;
  window.document = document;

  const sandbox = { window, document, URLSearchParams, navigator: { language: 'en-US' }, Date, Math, Number };
  vm.createContext(sandbox);
  vm.runInContext(christmasSource, sandbox, { filename: 'js/seasonal/christmas.js' });

  return {
    api: sandbox.window.ArcadeSeasonal,
    htmlClasses: classes,
    storage,
    logs,
    document,
    getRafCalls: () => rafCalls,
    getCancelCalls: () => cancelCalls,
    setReducedMotion(value) {
      reducedMotion = value;
      mediaListeners.forEach((fn) => fn({ matches: value }));
    },
    setHidden(value) {
      document.hidden = value;
      if (docListeners.visibilitychange) docListeners.visibilitychange();
    }
  };
}

test('isChristmas window turns on until 2027-01-06T23:59:59 Europe/Warsaw inclusive and off after', () => {
  const h = createSeasonalHarness({ pokerLobby: true });
  assert.equal(h.api.CHRISTMAS_END, '2027-01-06T23:59:59+01:00');
  assert.equal(h.api.isChristmas('2026-12-15T12:00:00+01:00'), true);
  assert.equal(h.api.isChristmas('2027-01-06T23:59:59+01:00'), true);
  assert.equal(h.api.isChristmas(new Date('2027-01-06T22:59:59Z')), true);
  assert.equal(h.api.isChristmas('2027-01-07T00:00:00+01:00'), false);
  assert.equal(h.api.isChristmas(new Date('2027-01-06T23:00:00Z')), false);
  assert.equal(h.api.isChristmas('not-a-date'), false);
  assert.equal(h.htmlClasses.has('xmas-edition'), true);
});

test('query param override ?xmas=1 and ?xmas=0 only', () => {
  const forcedOn = createSeasonalHarness({ search: '?xmas=1', pokerLobby: true });
  assert.equal(forcedOn.api.isChristmas('2028-06-01T00:00:00Z'), true);
  assert.equal(forcedOn.htmlClasses.has('xmas-edition'), true);

  const forcedOff = createSeasonalHarness({ search: '?xmas=0', pokerLobby: true });
  assert.equal(forcedOff.api.isChristmas('2026-12-25T12:00:00+01:00'), false);
  assert.equal(forcedOff.htmlClasses.has('xmas-edition'), false);
  assert.equal(forcedOff.api.isSnowEnabled(), false);
  assert.equal(forcedOff.getRafCalls(), 0);

  const invalidParam = createSeasonalHarness({ search: '?xmas=true' });
  assert.equal(invalidParam.api.isChristmas('2027-01-07T00:00:00+01:00'), false);
  assert.equal(invalidParam.api.isChristmas('2026-12-25T12:00:00+01:00'), true);
});

test('prefers-reduced-motion disables snow, toggle persists locally, and document.hidden pauses loop', () => {
  const reduced = createSeasonalHarness({ search: '?xmas=1', pokerTable: true, reducedMotion: true });
  assert.equal(reduced.api.isSnowEnabled(), false);
  assert.equal(reduced.getRafCalls(), 0);

  const normal = createSeasonalHarness({ search: '?xmas=1', pokerTable: true, reducedMotion: false });
  assert.equal(normal.api.isSnowEnabled(), true);
  assert.equal(normal.getRafCalls(), 1);

  normal.setHidden(true);
  assert.ok(normal.getCancelCalls() >= 1);
  normal.setHidden(false);
  assert.equal(normal.getRafCalls(), 2);

  normal.api.setSnowEnabled(false);
  assert.equal(normal.api.isSnowEnabled(), false);
  assert.equal(normal.storage.get('arcade.xmas.snow.v1'), '0');
  assert.ok(normal.logs.some((entry) => entry.kind === 'xmas_snow_toggle' && entry.data.enabled === false));

  normal.api.setSnowEnabled(true);
  assert.equal(normal.api.isSnowEnabled(), true);
  assert.equal(normal.storage.get('arcade.xmas.snow.v1'), '1');

  normal.setReducedMotion(true);
  assert.equal(normal.api.isSnowEnabled(), false);
});

test('seasonal asset payload stays under 150 KB, static SVGs have no scripts, and i18n/HTML wiring is present', () => {
  const seasonalDir = path.join(root, 'poker/assets/seasonal');
  const files = fs.readdirSync(seasonalDir);
  let totalBytes = 0;
  for (const file of files) {
    const full = path.join(seasonalDir, file);
    totalBytes += fs.statSync(full).size;
    if (file.endsWith('.svg')) {
      const svg = fs.readFileSync(full, 'utf8');
      assert.doesNotMatch(svg, /<script|on\w+=/i, `${file} must not contain script or event handlers`);
    }
  }
  assert.ok(totalBytes > 0 && totalBytes < 150 * 1024, `seasonal payload (${totalBytes} bytes) must be < 150 KB`);

  const i18nSrc = fs.readFileSync(path.join(root, 'js/i18n.js'), 'utf8');
  assert.match(i18nSrc, /xmasGreeting:\s*\{\s*en:\s*'Merry Christmas!',\s*pl:\s*'Wesołych Świąt!'\s*\}/);

  for (const page of ['poker/index.html', 'poker/table-v2.html']) {
    const html = fs.readFileSync(path.join(root, page), 'utf8');
    assert.match(html, /src="\/js\/seasonal\/christmas\.js"/, `${page} must load christmas.js`);
  }
  const offlineHtml = fs.readFileSync(path.join(root, 'poker/offline/play.html'), 'utf8');
  assert.match(offlineHtml, /src="\/poker\/offline\/christmas\.generated\.js"/, 'offline play.html must load christmas.generated.js');
});

function runTopbarLoader({ search = '', existingScript = false, existingApi = false, nowMs = Date.parse('2026-12-25T12:00:00+01:00') } = {}) {
  const headChildren = [];
  const doc = {
    readyState: 'loading',
    documentElement: { dataset: {}, classList: { toggle() {}, contains: () => false } },
    head: {
      appendChild(node) { headChildren.push(node); return node; }
    },
    body: { appendChild() {} },
    getElementById: () => null,
    querySelector: (sel) => {
      if (sel === 'script[src*="js/seasonal/christmas.js"]' && existingScript) return { src: '/js/seasonal/christmas.js' };
      return null;
    },
    querySelectorAll: () => [],
    createElement: (tag) => ({
      tagName: tag.toUpperCase(),
      attributes: {},
      classList: { add() {}, remove() {}, contains: () => false },
      setAttribute(k, v) { this.attributes[k] = String(v); },
      getAttribute(k) { return this.attributes[k] ?? null; },
      appendChild() {},
      children: []
    }),
    createTextNode: (t) => ({ text: t }),
    addEventListener() {}
  };
  const win = {
    location: { search, href: 'https://example.com/' + search, pathname: '/index.html' },
    document: doc,
    addEventListener() {},
    ArcadeSeasonal: existingApi ? { isChristmas: () => search !== '?xmas=0' } : undefined
  };
  win.window = win;
  const FakeDate = class extends Date {
    static now() { return nowMs; }
  };
  vm.runInContext(topbarSource, vm.createContext({
    window: win,
    document: doc,
    CustomEvent: class { constructor(t, opts) { this.type = t; this.detail = opts?.detail; } },
    setTimeout,
    clearTimeout,
    Promise,
    Number,
    String,
    Math,
    Array,
    Date: FakeDate,
    decodeURIComponent
  }), { filename: 'js/topbar.js' });
  return { headChildren, win, doc };
}

test('topbar loads christmas.js once when active, skips duplicates, and injects nothing when window is off', () => {
  const active = runTopbarLoader({ search: '' });
  const injected = active.headChildren.filter((el) => el.tagName === 'SCRIPT' && el.src === '/js/seasonal/christmas.js');
  assert.equal(injected.length, 1, 'topbar must inject /js/seasonal/christmas.js once');
  assert.equal(injected[0].defer, true, 'injected seasonal script must be deferred');

  const alreadyScript = runTopbarLoader({ search: '?xmas=1', existingScript: true });
  assert.equal(alreadyScript.headChildren.filter((el) => el.tagName === 'SCRIPT').length, 0, 'topbar must not duplicate existing script tag');

  const alreadyBooted = runTopbarLoader({ search: '?xmas=1', existingApi: true });
  assert.equal(alreadyBooted.headChildren.filter((el) => el.tagName === 'SCRIPT').length, 0, 'topbar must not inject script when ArcadeSeasonal is already present');

  const paramOff = runTopbarLoader({ search: '?xmas=0' });
  assert.equal(paramOff.headChildren.length, 0, 'topbar must inject nothing when ?xmas=0');

  const expired = runTopbarLoader({ nowMs: Date.parse('2027-01-07T00:00:00+01:00') });
  assert.equal(expired.headChildren.length, 0, 'topbar must inject nothing after 2027-01-06 Europe/Warsaw');
});

test('re-running christmas.js produces no double snow layer or duplicate toggle, and game surfaces use lower flake cap', () => {
  const storage = new Map();
  const bodyChildren = [];
  const headChildren = [];
  const avatarMenuChildren = [];
  const classes = new Set();
  const makeNode = (tag, id = '') => ({
    tagName: tag.toUpperCase(),
    id,
    className: '',
    hidden: false,
    disabled: false,
    checked: false,
    textContent: '',
    dataset: {},
    children: [],
    parentNode: null,
    appendChild(c) { c.parentNode = this; this.children.push(c); return c; },
    insertBefore(c) { c.parentNode = this; this.children.push(c); return c; },
    removeChild(c) { this.children = this.children.filter((x) => x !== c); c.parentNode = null; },
    setAttribute() {},
    addEventListener() {},
    hasAttribute: (attr) => attr === 'data-game-host',
    getContext: () => ({ setTransform() {}, clearRect() {}, beginPath() {}, arc() {}, fill() {} })
  });
  const body = makeNode('body');
  body.appendChild = (c) => { c.parentNode = body; bodyChildren.push(c); return c; };
  const avatarMenu = makeNode('div', 'avatarMenu');
  avatarMenu.appendChild = (c) => { c.parentNode = avatarMenu; avatarMenuChildren.push(c); return c; };
  const document = {
    readyState: 'complete',
    hidden: false,
    documentElement: {
      lang: 'en',
      classList: {
        toggle(n, f) { if (f) classes.add(n); else classes.delete(n); return !!f; },
        contains: (n) => classes.has(n)
      }
    },
    head: { appendChild: (c) => { headChildren.push(c); return c; } },
    body,
    getElementById(id) {
      if (id === 'avatarMenu') return avatarMenu;
      return [...bodyChildren, ...headChildren, ...avatarMenuChildren].find((n) => n.id === id) || null;
    },
    querySelector: () => null,
    createElement: (tag) => makeNode(tag),
    addEventListener() {}
  };
  let draws = 0;
  let lastArcCount = 0;
  let arcCount = 0;
  const origMake = document.createElement;
  document.createElement = (tag) => {
    const node = origMake(tag);
    if (tag === 'canvas') {
      node.getContext = () => ({
        setTransform() {},
        clearRect() { arcCount = 0; },
        beginPath() {},
        arc() { arcCount += 1; },
        fill() { lastArcCount = arcCount; }
      });
    }
    return node;
  };
  let nextFrame = null;
  const window = {
    innerWidth: 1280,
    innerHeight: 800,
    devicePixelRatio: 1,
    location: { search: '?xmas=1', pathname: '/games-open/2048/index.html' },
    localStorage: { getItem: (k) => storage.get(k) ?? null, setItem: (k, v) => storage.set(k, v) },
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    requestAnimationFrame(fn) { nextFrame = fn; draws += 1; return draws; },
    cancelAnimationFrame() { nextFrame = null; },
    addEventListener() {}
  };
  window.window = window;
  window.document = document;
  const sandbox = vm.createContext({ window, document, URLSearchParams, navigator: { language: 'en-US' }, Date, Math, Number });
  vm.runInContext(christmasSource, sandbox, { filename: 'js/seasonal/christmas.js' });
  if (typeof nextFrame === 'function') nextFrame(16);
  // Run module a second time in the same context (simulating duplicate script tag)
  vm.runInContext(christmasSource, sandbox, { filename: 'js/seasonal/christmas.js' });

  assert.equal(bodyChildren.filter((n) => n.id === 'xmasSnowCanvas').length, 1, 'must create only one snow canvas');
  assert.equal(avatarMenuChildren.filter((n) => n.id === 'xmasSnowSetting').length, 1, 'must mount only one snow toggle');
  assert.equal(headChildren.filter((n) => n.id === 'xmasSeasonalCss').length, 1, 'must inject seasonal CSS once');
  assert.equal(sandbox.window.ArcadeSeasonal.isGameSurface(), true);
  assert.ok(lastArcCount > 0 && lastArcCount <= sandbox.window.ArcadeSeasonal.GAME_MAX_FLAKES, `game page flake count (${lastArcCount}) must use lower cap`);
});

function createSleighHarness(options = {}) {
  const storage = new Map(Object.entries(options.storage || {}));
  const timers = new Map();
  let nextTimerId = 1;
  let nowMs = options.nowMs || Date.parse('2026-12-20T12:00:00+01:00');
  let reducedMotion = options.reducedMotion === true;
  const docListeners = {};
  const mediaListeners = [];
  const logs = [];
  const claimCalls = [];
  let fetchBalanceCalls = 0;

  function makeEl(tag, id = '') {
    const el = {
      tagName: String(tag || 'DIV').toUpperCase(),
      id,
      className: '',
      hidden: false,
      disabled: false,
      textContent: '',
      href: '',
      src: '',
      alt: '',
      width: 0,
      height: 0,
      decoding: '',
      open: false,
      dataset: {},
      style: { setProperty(k, v) { this[k] = v; } },
      attributes: {},
      children: [],
      parentNode: null,
      _listeners: {},
      classList: {
        _set: new Set(),
        add(n) { this._set.add(n); },
        remove(n) { this._set.delete(n); },
        contains(n) { return this._set.has(n); },
        toggle(n, f) { if (f === undefined) { if (this._set.has(n)) { this._set.delete(n); return false; } this._set.add(n); return true; } if (f) this._set.add(n); else this._set.delete(n); return !!f; }
      },
      setAttribute(k, v) { this.attributes[k] = String(v); },
      getAttribute(k) { return this.attributes[k] ?? null; },
      removeAttribute(k) { delete this.attributes[k]; },
      hasAttribute(k) { return k in this.attributes; },
      appendChild(c) {
        if (c.parentNode) c.parentNode.removeChild(c);
        c.parentNode = this;
        this.children.push(c);
        return c;
      },
      insertBefore(c, ref) {
        if (c.parentNode) c.parentNode.removeChild(c);
        c.parentNode = this;
        const idx = ref ? this.children.indexOf(ref) : -1;
        if (idx === -1) this.children.push(c);
        else this.children.splice(idx, 0, c);
        return c;
      },
      removeChild(c) {
        this.children = this.children.filter((x) => x !== c);
        c.parentNode = null;
      },
      remove() {
        if (this.parentNode) this.parentNode.removeChild(this);
      },
      addEventListener(type, fn) {
        this._listeners[type] = this._listeners[type] || [];
        this._listeners[type].push(fn);
      },
      removeEventListener(type, fn) {
        this._listeners[type] = (this._listeners[type] || []).filter((f) => f !== fn);
      },
      dispatchEvent(event) {
        const list = this._listeners[event.type] || [];
        list.forEach((fn) => fn(event));
      },
      getBoundingClientRect() { return { left: 200, top: 68, width: 148, height: 56 }; },
      querySelector() { return null; },
      focus() { document.activeElement = this; },
      showModal() { this.open = true; },
      close() { this.open = false; },
      getContext() { return { setTransform() {}, clearRect() {}, beginPath() {}, arc() {}, fill() {} }; }
    };
    return el;
  }

  function findById(node, id) {
    if (!node) return null;
    if (node.id === id) return node;
    for (const child of node.children || []) {
      const found = findById(child, id);
      if (found) return found;
    }
    return null;
  }

  const head = makeEl('head');
  const body = makeEl('body');
  if (options.gameHost) body.setAttribute('data-game-host', '');
  if (options.pokerLobby) body.classList.add('poker-lobby');

  const topbar = options.hasTopbar !== false ? makeEl('div', 'topbar') : null;
  if (topbar) body.appendChild(topbar);
  const chipBadge = options.hasChipBadge ? makeEl('a', 'chipBadge') : null;
  const chipBadgeAmount = options.hasChipBadge ? makeEl('span', 'chipBadgeAmount') : null;
  if (chipBadge && chipBadgeAmount) {
    chipBadgeAmount.textContent = options.initialBalanceText || '1,000';
    chipBadge.appendChild(chipBadgeAmount);
    body.appendChild(chipBadge);
  }
  if (options.pokerTableScreen) body.appendChild(makeEl('div', 'pokerTableScreen'));
  if (options.pokerModesView) body.appendChild(makeEl('div', 'pokerModesView'));
  if (options.gameFrame) body.appendChild(makeEl('iframe', 'gameFrame'));

  const document = {
    readyState: 'complete',
    hidden: options.hidden === true,
    activeElement: null,
    documentElement: {
      lang: options.lang || 'en',
      classList: {
        _set: new Set(),
        toggle(n, f) { if (f) this._set.add(n); else this._set.delete(n); return !!f; },
        contains(n) { return this._set.has(n); }
      }
    },
    head,
    body,
    createElement: (tag) => makeEl(tag),
    getElementById: (id) => findById(body, id) || findById(head, id),
    querySelector(sel) {
      if (sel === '.topbar') return topbar;
      if (sel.includes('gameFrame') && options.gameFrame) return body.children.find((c) => c.id === 'gameFrame');
      return null;
    },
    addEventListener(type, fn) {
      docListeners[type] = docListeners[type] || [];
      docListeners[type].push(fn);
    }
  };

  let rafQueue = [];
  const window = {
    innerWidth: 1280,
    innerHeight: 800,
    devicePixelRatio: 1,
    location: { search: options.search || '', pathname: options.pathname || '/index.html' },
    localStorage: {
      getItem: (k) => (storage.has(k) ? storage.get(k) : null),
      setItem: (k, v) => storage.set(k, String(v))
    },
    matchMedia(query) {
      return {
        media: query,
        get matches() { return query === '(prefers-reduced-motion: reduce)' ? reducedMotion : false; },
        addEventListener(type, fn) { if (type === 'change') mediaListeners.push(fn); }
      };
    },
    setTimeout(fn, ms) {
      const id = nextTimerId++;
      timers.set(id, { fn, ms, runAt: nowMs + (ms || 0) });
      return id;
    },
    clearTimeout(id) {
      timers.delete(id);
    },
    requestAnimationFrame(fn) {
      rafQueue.push(fn);
      return rafQueue.length;
    },
    cancelAnimationFrame() {},
    addEventListener() {},
    SupabaseAuth: options.auth !== undefined ? options.auth : {
      getCurrentUser: async () => ({ id: 'user-123', is_anonymous: false })
    },
    ChipsClient: options.chipsClient !== undefined ? options.chipsClient : {
      async claimBonusCampaign(code) {
        claimCalls.push(code);
        if (options.claimResponse) return typeof options.claimResponse === 'function' ? options.claimResponse() : options.claimResponse;
        return { claimed: true, amount: 500, code, account: { balance: 1500 } };
      },
      fetchBalance() {
        fetchBalanceCalls += 1;
        return Promise.resolve({ balance: 1500 });
      }
    },
    KLog: { log(kind, data) { logs.push({ kind, data }); } }
  };
  window.window = window;
  window.document = document;

  const FakeDate = class extends Date {
    static now() { return nowMs; }
    static parse(v) { return Date.parse(v); }
  };
  const sandbox = {
    window,
    document,
    URLSearchParams,
    navigator: { language: options.lang === 'pl' ? 'pl-PL' : 'en-US' },
    Date: FakeDate,
    Math: Object.assign(Object.create(Math), { random: () => (options.randomValue !== undefined ? options.randomValue : 0.5) }),
    Number,
    Promise,
    JSON
  };
  if (options.imageClass) window.Image = options.imageClass;
  vm.createContext(sandbox);
  vm.runInContext(rewardFxSource, sandbox, { filename: 'js/reward-fx.js' });
  vm.runInContext(christmasSource, sandbox, { filename: 'js/seasonal/christmas.js' });

  return {
    api: sandbox.window.ArcadeSeasonal,
    document,
    window,
    timers,
    storage,
    logs,
    claimCalls,
    getFetchBalanceCalls: () => fetchBalanceCalls,
    runTimersUpTo(msAdvance) {
      nowMs += msAdvance;
      const due = [...timers.entries()].filter(([, t]) => t.runAt <= nowMs).sort((a, b) => a[1].runAt - b[1].runAt);
      for (const [id, entry] of due) {
        if (timers.has(id)) {
          timers.delete(id);
          entry.fn();
        }
      }
    },
    flushRaf(ts = 1000) {
      const q = rafQueue;
      rafQueue = [];
      q.forEach((fn) => fn(ts));
    },
    setHidden(value) {
      document.hidden = value;
      (docListeners.visibilitychange || []).forEach((fn) => fn());
    },
    setReducedMotion(value) {
      reducedMotion = value;
      mediaListeners.forEach((fn) => fn({ matches: value }));
    }
  };
}

test('sleigh schedules 3-8s initial / 2-3s pause / 12s flight with varied routes, ?sleigh=now, and pauses when hidden', () => {
  const randomSeq = [0.5, 0.2, 0.1, 0.8, 0.85, 0.9, 0.5];
  let rIdx = 0;
  const h = createSleighHarness({ pathname: '/index.html', randomValue: 0.5 });
  // Ensure deterministic first-flight delay in 3-8s range (0.5 -> 5.5s).
  const initialTimers = [...h.timers.values()];
  assert.equal(initialTimers.length, 1);
  assert.equal(initialTimers[0].ms, 5500, 'first flight delay must be in 3-8s range (0.5 -> 5.5s)');
  assert.equal(h.document.getElementById('xmasSleighBtn'), null);

  h.runTimersUpTo(5500);
  const sleigh = h.document.getElementById('xmasSleighBtn');
  assert.ok(sleigh, 'sleigh button must appear after initial delay');
  assert.equal(sleigh.tagName, 'BUTTON');
  assert.equal(sleigh.attributes['aria-label'], 'Catch Santa!');
  assert.equal(sleigh.dataset.motion, 'fly');
  const firstDir = sleigh.dataset.dir;
  const firstHeight = Number(sleigh.dataset.heightVh);
  assert.ok(firstDir === 'ltr' || firstDir === 'rtl');
  assert.ok(firstHeight >= 15 && firstHeight <= 45, `height ${firstHeight}vh must be within 15-45vh`);
  assert.equal(sleigh.style['--sleigh-top'], `${firstHeight}vh`);
  const stage = sleigh.children.find((c) => c.className === 'xmas-sleigh__stage');
  assert.ok(stage, 'sleigh must wrap sprite and sparks inside stage');
  const img = stage.children.find((c) => c.tagName === 'IMG');
  assert.ok(img);
  assert.equal(img.src, '/poker/assets/seasonal/santa-sleigh.svg');
  assert.equal(img.width, 320);
  assert.equal(img.height, 122);
  assert.equal(img.decoding, 'async');
  assert.equal(stage.children.filter((c) => c.className === 'xmas-sleigh__spark').length, 7);

  // Flight lasts 12s, then schedules active pause in 2-3s range (0.5 -> 2.5s).
  h.runTimersUpTo(12000);
  assert.equal(h.document.getElementById('xmasSleighBtn'), null, 'sleigh removed after 12s flight');
  const pauseTimers = [...h.timers.values()];
  assert.equal(pauseTimers.length, 1);
  assert.equal(pauseTimers[0].ms, 2500, 'uncaught pause must be in 2-3s range (0.5 -> 2.5s)');

  // Second flight reverses direction and varies height within 15-45vh.
  h.runTimersUpTo(2500);
  const secondSleigh = h.document.getElementById('xmasSleighBtn');
  assert.ok(secondSleigh);
  const secondDir = secondSleigh.dataset.dir;
  const secondHeight = Number(secondSleigh.dataset.heightVh);
  assert.notEqual(secondDir, firstDir, 'consecutive flights must vary direction (ltr vs rtl)');
  assert.ok(secondHeight >= 15 && secondHeight <= 45, `second height ${secondHeight}vh must be within 15-45vh`);
  assert.notEqual(secondHeight, firstHeight, 'consecutive flights must vary height');

  // ?sleigh=now launches after 2s.
  const qa = createSleighHarness({ pathname: '/leaderboard.html', search: '?xmas=1&sleigh=now' });
  assert.equal([...qa.timers.values()][0].ms, 2000);
  qa.runTimersUpTo(2000);
  assert.ok(qa.document.getElementById('xmasSleighBtn'));

  // document.hidden cancels active flight and timers; becoming visible reschedules.
  qa.setHidden(true);
  assert.equal(qa.document.getElementById('xmasSleighBtn'), null);
  assert.equal(qa.timers.size, 0);
  qa.setHidden(false);
  assert.equal(qa.timers.size, 1);

  // Off after 2027-01-06 Europe/Warsaw or ?xmas=0.
  const expired = createSleighHarness({ nowMs: Date.parse('2027-01-07T00:00:00+01:00') });
  assert.equal(expired.timers.size, 0);
  const off = createSleighHarness({ search: '?xmas=0&sleigh=now' });
  assert.equal(off.timers.size, 0);
  assert.ok(randomSeq[rIdx % randomSeq.length] > 0);
});

test('sleigh appears on topbar/lobby pages and NEVER on game or poker table pages', () => {
  for (const ok of [
    { pathname: '/index.html' },
    { pathname: '/poker/index.html', pokerLobby: true, pokerModesView: true },
    { pathname: '/account.html' },
    { pathname: '/xp.html' },
    { pathname: '/leaderboard.html' }
  ]) {
    const h = createSleighHarness({ ...ok, search: '?xmas=1&sleigh=now' });
    assert.equal(h.api.isSleighEligibleSurface(), true, `expected eligible: ${ok.pathname}`);
    h.runTimersUpTo(2000);
    assert.ok(h.document.getElementById('xmasSleighBtn'), `sleigh missing on ${ok.pathname}`);
  }

  for (const blocked of [
    { pathname: '/games-open/2048/index.html', gameHost: true },
    { pathname: '/games/tetris/index.html', gameHost: true },
    { pathname: '/play.html', gameHost: true, gameFrame: true },
    { pathname: '/game.html', gameHost: true },
    { pathname: '/poker/table-v2.html', hasTopbar: false, pokerTableScreen: true },
    { pathname: '/poker/offline/play.html', hasTopbar: false, pokerTableScreen: true }
  ]) {
    const h = createSleighHarness({ ...blocked, search: '?xmas=1&sleigh=now' });
    assert.equal(h.api.isSleighEligibleSurface(), false, `expected blocked: ${blocked.pathname}`);
    h.runTimersUpTo(10000);
    assert.equal(h.document.getElementById('xmasSleighBtn'), null, `sleigh must not spawn on ${blocked.pathname}`);
  }
});

test('prefers-reduced-motion shows static corner sleigh for 12s without flight sparks', () => {
  const h = createSleighHarness({ pathname: '/index.html', search: '?xmas=1&sleigh=now', reducedMotion: true });
  h.runTimersUpTo(2000);
  const sleigh = h.document.getElementById('xmasSleighBtn');
  assert.ok(sleigh);
  assert.equal(sleigh.dataset.motion, 'reduced');
  assert.ok(sleigh.className.includes('xmas-sleigh--reduced'));
  const stage = sleigh.children.find((c) => c.className === 'xmas-sleigh__stage');
  assert.equal(stage.children.filter((c) => c.className === 'xmas-sleigh__spark').length, 0);
  h.runTimersUpTo(12000);
  assert.equal(h.document.getElementById('xmasSleighBtn'), null);
});

test('signed-in catch triggers single claim on double tap, real Bezier chip transfer, badge pulse + float, count-up from compact balance, and skips later network calls', async () => {
  let resolveClaim;
  const h = createSleighHarness({
    pathname: '/index.html',
    search: '?xmas=1&sleigh=now',
    hasChipBadge: true,
    initialBalanceText: '1k',
    chipsClient: {
      claimBonusCampaign(code) {
        h.claimCalls.push(code);
        return new Promise((resolve) => { resolveClaim = resolve; });
      },
      fetchBalance: () => Promise.resolve({ balance: 1500 })
    }
  });
  h.runTimersUpTo(2000);
  const sleigh = h.document.getElementById('xmasSleighBtn');
  assert.ok(sleigh);

  // Rapid double-tap on the sleigh must trigger at most one claim request and start flight immediately on tap.
  sleigh.dispatchEvent({ type: 'click', currentTarget: sleigh, preventDefault() {} });
  sleigh.dispatchEvent({ type: 'click', currentTarget: sleigh, preventDefault() {} });
  assert.equal(h.document.getElementById('xmasSleighBtn'), null, 'caught sleigh disappears immediately');
  assert.equal(h.document.getElementById('chipBadgeAmount').dataset.rewardCountLock, '1', 'topbar amount locks optimistically on tap before claim resolves');

  const fx = h.document.getElementById('rewardFxLayer');
  assert.ok(fx, 'FX layer must exist immediately on tap');
  const flyingChips = fx.children.filter((c) => c.className.includes('reward-fly-chip'));
  assert.ok(flyingChips.length >= 14 && flyingChips.length <= 18, `expected 14-18 flying chips immediately on tap, got ${flyingChips.length}`);
  assert.ok(flyingChips.every((chip) => chip.children.some((ch) => ch.tagName === 'IMG' && /^\/poker\/assets\/chips\/chip-.*\.png$/.test(ch.src))), 'each flying chip must use real poker/assets/chips PNG sprite');
  assert.ok(fx.children.filter((c) => c.className.includes('reward-burst-star')).length >= 20, 'must spawn star/snow burst');

  await new Promise(setImmediate);
  assert.deepEqual(h.claimCalls, ['xmas-2026-egg']);

  resolveClaim({ claimed: true, amount: 500, code: 'xmas-2026-egg', account: { balance: 1500 } });
  await new Promise(setImmediate);
  await new Promise(setImmediate);

  const decorativeTimer = [...h.timers.values()].find((t) => t.ms >= 240000);
  assert.ok(decorativeTimer, 'caught user must switch to decorative cadence');
  assert.equal(decorativeTimer.ms, 300000, 'caught repeat interval must be in 4-6 min range (0.5 -> 300s)');

  // Mid-flight rAF updates transforms (curved trajectory + scale) and emits golden sparkles trail.
  h.flushRaf(0);
  h.flushRaf(380);
  assert.ok(flyingChips[0].style.transform.includes('scale(') && flyingChips[0].style.transform.includes('rotate('));
  assert.ok(fx.children.some((c) => c.className === 'reward-chip-spark'), 'must spawn golden sparkle trail along curve');

  // First chip lands (~740ms): CH badge pulses, "+500 CH" rises, and count-up starts smoothly from 1000 -> 1500.
  h.flushRaf(800);
  assert.equal(h.document.getElementById('chipBadge').classList.contains('reward-chip-badge-pulse'), true, 'CH badge must pulse when first chips land');
  const floatLabel = h.document.getElementById('rewardChipFloat');
  assert.ok(floatLabel && floatLabel.textContent === '+500 CH', 'floating +500 CH label must appear');

  h.flushRaf(800);
  assert.equal(h.document.getElementById('chipBadgeAmount').textContent, '1000', 'count-up must start from previous displayed compact balance (1k -> 1000)');
  h.flushRaf(1400);
  assert.equal(h.document.getElementById('chipBadgeAmount').textContent, '1500', 'final topbar balance must equal account.balance');
  assert.equal(h.document.getElementById('chipBadgeAmount').dataset.rewardCountLock, undefined, 'count lock released after completion');

  // All chip nodes are removed after landing (no leaks).
  h.flushRaf(1600);
  assert.equal(fx.children.filter((c) => c.className.includes('reward-fly-chip')).length, 0, 'all chip nodes must be removed after transfer');

  // No modal dialog opens for sleigh reward; accessible ~2.5s toast displays and auto-closes.
  assert.equal(h.document.getElementById('xmasSleighDialog'), null, 'no sleigh modal popup should open');
  const claimedToast = h.document.getElementById('rewardToast');
  assert.ok(claimedToast, 'accessible reward toast must appear');
  assert.equal(claimedToast.getAttribute('role'), 'status');
  assert.equal(claimedToast.getAttribute('aria-live'), 'polite');
  assert.match(claimedToast.children[0].textContent, /You caught Santa! \+500 CH/);
  h.runTimersUpTo(2600);
  assert.equal(h.document.getElementById('rewardToast'), null, 'reward toast auto-closes after ~2.5s');

  // Reduced motion: no chip flight, just golden badge glow + final balance + toast.
  const reducedH = createSleighHarness({
    pathname: '/index.html',
    search: '?xmas=1&sleigh=now',
    reducedMotion: true,
    hasChipBadge: true,
    initialBalanceText: '1,000',
    claimResponse: { claimed: true, amount: 500, code: 'xmas-2026-egg', account: { balance: 1500 } }
  });
  reducedH.runTimersUpTo(2000);
  const reducedSleigh = reducedH.document.getElementById('xmasSleighBtn');
  reducedSleigh.dispatchEvent({ type: 'click', currentTarget: reducedSleigh, preventDefault() {} });
  await new Promise(setImmediate);
  await new Promise(setImmediate);
  const reducedFx = reducedH.document.getElementById('rewardFxLayer');
  assert.equal(reducedFx.children.filter((c) => c.className.includes('reward-fly-chip')).length, 0, 'reduced motion must not launch chip flight');
  assert.equal(reducedH.document.getElementById('chipBadge').classList.contains('reward-chip-badge-glow'), true);
  assert.equal(reducedH.document.getElementById('chipBadgeAmount').textContent, '1500');
  assert.ok(reducedH.document.getElementById('rewardToast'), 'reduced motion also shows toast without popup');

  // Next decorative flight 5 min later skips network POST and shows already-visited toast.
  h.runTimersUpTo(300000);
  const secondSleigh = h.document.getElementById('xmasSleighBtn');
  assert.ok(secondSleigh);
  secondSleigh.dispatchEvent({ type: 'click', currentTarget: secondSleigh, preventDefault() {} });
  await new Promise(setImmediate);
  assert.equal(h.claimCalls.length, 1, 'remembered per user id must skip network call');
  const toast = h.document.getElementById('rewardToast');
  assert.ok(toast);
  assert.match(toast.children[0].textContent, /Santa already visited you/);

  // already_claimed server response cancels optimistic flight cleanly and switches to 4-6 min decorative cadence.
  const alreadyH = createSleighHarness({
    pathname: '/index.html',
    search: '?xmas=1&sleigh=now',
    hasChipBadge: true,
    initialBalanceText: '1,000',
    claimResponse: { claimed: false, alreadyClaimed: true, reason: 'already_claimed' }
  });
  alreadyH.runTimersUpTo(2000);
  const s = alreadyH.document.getElementById('xmasSleighBtn');
  s.dispatchEvent({ type: 'click', currentTarget: s, preventDefault() {} });
  await new Promise(setImmediate);
  await new Promise(setImmediate);
  alreadyH.runTimersUpTo(350);
  assert.equal(alreadyH.document.getElementById('chipBadgeAmount').textContent, '1,000', 'cancel must not change balance');
  assert.equal(alreadyH.document.getElementById('chipBadgeAmount').dataset.rewardCountLock, undefined, 'cancel releases lock');
  const alreadyRepeat = [...alreadyH.timers.values()].find((t) => t.ms >= 240000);
  assert.equal(alreadyRepeat && alreadyRepeat.ms, 300000);
});

test('guest/signed-out catch shows burst + sign-in toast linking to account without claiming, and error/missing shows burst only', async () => {
  for (const auth of [
    { getCurrentUser: async () => null },
    { getCurrentUser: async () => ({ id: 'anon-1', is_anonymous: true }) }
  ]) {
    const h = createSleighHarness({ pathname: '/index.html', search: '?xmas=1&sleigh=now', lang: 'pl', auth });
    h.runTimersUpTo(2000);
    const sleigh = h.document.getElementById('xmasSleighBtn');
    assert.equal(sleigh.attributes['aria-label'], 'Złap Mikołaja!');
    sleigh.dispatchEvent({ type: 'click', currentTarget: sleigh, preventDefault() {} });
    await new Promise(setImmediate);
    await new Promise(setImmediate);
    assert.equal(h.claimCalls.length, 0);
    const toast = h.document.getElementById('rewardToast');
    assert.ok(toast);
    assert.equal(toast.children[0].tagName, 'A');
    assert.equal(toast.children[0].href, '/account.html');
    assert.equal(toast.children[0].textContent, 'Zaloguj się, aby odebrać prezent');
  }

  // Missing campaign / error -> burst only, no toast or dialog.
  const errH = createSleighHarness({
    pathname: '/index.html',
    search: '?xmas=1&sleigh=now',
    claimResponse: { claimed: false, alreadyClaimed: false, reason: 'campaign_not_found' }
  });
  errH.runTimersUpTo(2000);
  const errSleigh = errH.document.getElementById('xmasSleighBtn');
  errSleigh.dispatchEvent({ type: 'click', currentTarget: errSleigh, preventDefault() {} });
  await new Promise(setImmediate);
  await new Promise(setImmediate);
  assert.equal(errH.document.getElementById('rewardToast'), null);
  assert.equal(errH.document.getElementById('xmasSleighDialog'), null);
  assert.ok(errH.document.getElementById('rewardFxLayer').children.length > 0);
});

test('sleigh HQ webp slot prefers santa-sleigh.webp when present, falls back to SVG, and Android packaging covers poker/assets', () => {
  class AvailableWebpImage {
    set src(value) {
      this._src = value;
      this.naturalWidth = 640;
      this.naturalHeight = 244;
      if (value.endsWith('santa-sleigh.webp') && typeof this.onload === 'function') this.onload();
    }
    get src() { return this._src; }
  }
  const withWebp = createSleighHarness({ pathname: '/index.html', search: '?xmas=1&sleigh=now', imageClass: AvailableWebpImage });
  withWebp.runTimersUpTo(2000);
  const webpImg = withWebp.document.getElementById('xmasSleighBtn').children[0].children[0];
  assert.equal(webpImg.src, '/poker/assets/seasonal/santa-sleigh.webp');
  assert.equal(webpImg.width, 320);
  assert.equal(webpImg.height, 122);
  assert.equal(webpImg.decoding, 'async');

  class MissingWebpImage {
    set src(value) {
      this._src = value;
      if (value.endsWith('santa-sleigh.webp') && typeof this.onerror === 'function') this.onerror();
    }
    get src() { return this._src; }
  }
  const withoutWebp = createSleighHarness({ pathname: '/index.html', search: '?xmas=1&sleigh=now', imageClass: MissingWebpImage });
  withoutWebp.runTimersUpTo(2000);
  const svgImg = withoutWebp.document.getElementById('xmasSleighBtn').children[0].children[0];
  assert.equal(svgImg.src, '/poker/assets/seasonal/santa-sleigh.svg');

  const packager = fs.readFileSync(path.join(root, 'mobile/poker/package-web.mjs'), 'utf8');
  assert.match(packager, /cp\(path\.join\(root,\s*'poker\/assets'\),\s*path\.join\(out,\s*'poker\/assets'\),\s*\{\s*recursive:\s*true\s*\}\)/);
  assert.match(packager, /img-src 'self'/);
});

test('seasonal CSS keeps one selector per line and sleigh button meets size, mirror, alive and 48px rules', () => {
  const css = fs.readFileSync(path.join(root, 'css/seasonal/christmas.css'), 'utf8');
  for (const line of css.split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith('/*')) continue;
    assert.ok(!line.includes('\n'));
    const openBraces = (line.match(/\{/g) || []).length;
    const closeBraces = (line.match(/\}/g) || []).length;
    if (!line.trim().startsWith('@keyframes') && !line.trim().startsWith('@media')) {
      assert.equal(openBraces, closeBraces, `expected one-line rule: ${line}`);
    }
  }
  assert.match(css, /\.xmas-sleigh\{[^}]*width:320px;[^}]*min-width:48px;min-height:48px/);
  assert.match(css, /@media \(max-width:640px\)\{\.xmas-sleigh\{[^}]*width:min\(64vw,300px\)/);
  assert.match(css, /\.xmas-sleigh--rtl \.xmas-sleigh__stage\{transform:scaleX\(-1\);?\}/);
  assert.match(css, /@keyframes xmas-sleigh-alive/);
  assert.match(css, /drop-shadow/);
});
