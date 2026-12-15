import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root = process.cwd();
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
