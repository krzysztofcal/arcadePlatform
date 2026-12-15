import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root = process.cwd();
const christmasSource = fs.readFileSync(path.join(root, 'js/seasonal/christmas.js'), 'utf8');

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
