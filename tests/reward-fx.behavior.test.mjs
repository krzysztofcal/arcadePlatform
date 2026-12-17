import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.join(__dirname, '..');

const rewardFxSource = await readFile(path.join(repoRoot, 'js', 'reward-fx.js'), 'utf8');
const topbarSource = await readFile(path.join(repoRoot, 'js', 'topbar.js'), 'utf8');
const homeBonusesSource = await readFile(path.join(repoRoot, 'js', 'home-bonuses.js'), 'utf8');
const accountSource = await readFile(path.join(repoRoot, 'js', 'account-page.js'), 'utf8');
const pokerSource = await readFile(path.join(repoRoot, 'poker', 'poker.js'), 'utf8');

function createDomEnv(options = {}) {
  let nowMs = 0;
  let nextTimerId = 1;
  let rafQueue = [];
  const timers = new Map();
  const storage = new Map(Object.entries(options.localStorage || {}));
  const sessionStorage = new Map(Object.entries(options.sessionStorage || {}));
  const docListeners = {};
  const winListeners = {};
  const logs = [];
  let reducedMotion = options.reducedMotion === true;

  function makeEl(tag, id) {
    const el = {
      tagName: String(tag || 'DIV').toUpperCase(),
      id: id || '',
      className: '',
      textContent: '',
      href: '',
      type: '',
      hidden: false,
      disabled: false,
      src: '',
      alt: '',
      width: 0,
      height: 0,
      decoding: '',
      dataset: {},
      attributes: {},
      children: [],
      parentNode: null,
      style: {
        setProperty(k, v) { this[k] = v; },
      },
      _listeners: {},
      classList: {
        _set: new Set(),
        add(...names) { names.forEach((n) => this._set.add(n)); },
        remove(...names) { names.forEach((n) => this._set.delete(n)); },
        contains(n) { return this._set.has(n); },
        toggle(n, f) {
          if (f === undefined) {
            if (this._set.has(n)) { this._set.delete(n); return false; }
            this._set.add(n);
            return true;
          }
          if (f) this._set.add(n); else this._set.delete(n);
          return !!f;
        },
      },
      setAttribute(k, v) { this.attributes[k] = String(v); },
      getAttribute(k) { return k in this.attributes ? this.attributes[k] : null; },
      removeAttribute(k) { delete this.attributes[k]; },
      hasAttribute(k) { return k in this.attributes; },
      appendChild(child) {
        if (child && child.isFragment && Array.isArray(child.children)) {
          child.children.forEach((fc) => { el.appendChild(fc); });
          return child;
        }
        if (child.parentNode) child.parentNode.removeChild(child);
        child.parentNode = el;
        el.children.push(child);
        return child;
      },
      insertBefore(child, ref) {
        if (child.parentNode) child.parentNode.removeChild(child);
        child.parentNode = el;
        const idx = ref ? el.children.indexOf(ref) : -1;
        if (idx === -1) el.children.push(child);
        else el.children.splice(idx, 0, child);
        return child;
      },
      removeChild(child) {
        el.children = el.children.filter((c) => c !== child);
        child.parentNode = null;
      },
      remove() {
        if (el.parentNode) el.parentNode.removeChild(el);
      },
      addEventListener(type, fn) {
        el._listeners[type] = el._listeners[type] || [];
        el._listeners[type].push(fn);
      },
      removeEventListener(type, fn) {
        el._listeners[type] = (el._listeners[type] || []).filter((f) => f !== fn);
      },
      dispatchEvent(ev) {
        const event = ev || {};
        if (!event.target) event.target = el;
        event.preventDefault = event.preventDefault || (() => {});
        event.stopPropagation = event.stopPropagation || (() => {});
        let curr = el;
        while (curr) {
          event.currentTarget = curr;
          (curr._listeners[event.type] || []).forEach((fn) => fn(event));
          if (event.type !== 'click') break;
          curr = curr.parentNode;
        }
      },
      click() {
        el.dispatchEvent({ type: 'click', target: el });
      },
      closest(selector) {
        let curr = el;
        while (curr) {
          if (selector === 'button[data-code]' && curr.tagName === 'BUTTON' && curr.dataset && curr.dataset.code) return curr;
          if (selector === '[data-bonus-code]' && curr.dataset && curr.dataset.bonusCode) return curr;
          if (selector === '.profile-daily' && ((curr.className || '').includes('profile-daily') || (curr.classList && curr.classList.contains('profile-daily')))) return curr;
          curr = curr.parentNode;
        }
        return null;
      },
      focus() {},
      querySelector() { return null; },
      querySelectorAll() { return []; },
      getBoundingClientRect() {
        if (el.id === 'chipBadgeAmount' || el.id === 'chipBadge') {
          return { left: options.innerWidth === 390 ? 270 : 1120, top: 18, width: 72, height: 28 };
        }
        return { left: 260, top: 320, width: 140, height: 42 };
      },
    };
    Object.defineProperty(el, 'innerHTML', {
      get() { return ''; },
      set(val) { if (val === '') el.children.length = 0; },
    });
    return el;
  }

  function findById(node, id) {
    if (!node) return null;
    if (node.id === id) return node;
    for (const c of node.children || []) {
      const f = findById(c, id);
      if (f) return f;
    }
    return null;
  }

  const head = makeEl('head');
  const body = makeEl('body');
  const extraIds = new Map();

  let chipBadge = null;
  let chipBadgeAmount = null;
  if (options.hasChipBadge !== false) {
    chipBadge = makeEl('a', 'chipBadge');
    chipBadge.hidden = options.chipBadgeHidden === true;
    chipBadgeAmount = makeEl('span', 'chipBadgeAmount');
    chipBadgeAmount.textContent = options.initialBalanceText ?? '1,200';
    chipBadge.appendChild(chipBadgeAmount);
    body.appendChild(chipBadge);
  }
  if (options.hasAccountBalance) {
    const accountBal = makeEl('span', 'chipBalanceValue');
    accountBal.textContent = options.initialBalanceText ?? '1,200';
    body.appendChild(accountBal);
  }

  const document = {
    readyState: 'complete',
    hidden: false,
    visibilityState: 'visible',
    activeElement: null,
    documentElement: {
      lang: options.lang || 'en',
      clientWidth: options.innerWidth || 1280,
      dataset: {},
      classList: { toggle() {}, contains() { return false; } },
    },
    head,
    body,
    createElement: (tag) => makeEl(tag),
    createDocumentFragment: () => Object.assign(makeEl('#fragment'), { isFragment: true }),
    getElementById: (id) => findById(body, id) || findById(head, id) || extraIds.get(id) || null,
    querySelector: () => null,
    querySelectorAll: () => [],
    addEventListener(type, fn) {
      docListeners[type] = docListeners[type] || [];
      docListeners[type].push(fn);
    },
    removeEventListener(type, fn) {
      docListeners[type] = (docListeners[type] || []).filter((f) => f !== fn);
    },
    dispatchEvent(event) {
      const ev = event || {};
      (docListeners[ev.type] || []).forEach((fn) => fn(ev));
    },
  };

  const windowObj = {
    innerWidth: options.innerWidth || 1280,
    innerHeight: 800,
    document,
    location: { pathname: options.pathname || '/index.html', search: options.search || '', hash: '' },
    navigator: { language: options.lang === 'pl' ? 'pl-PL' : 'en-US' },
    matchMedia: (q) => ({
      media: q,
      get matches() { return q === '(prefers-reduced-motion: reduce)' ? reducedMotion : false; },
      addEventListener() {},
    }),
    localStorage: {
      getItem: (k) => (storage.has(String(k)) ? storage.get(String(k)) : null),
      setItem: (k, v) => storage.set(String(k), String(v)),
      removeItem: (k) => storage.delete(String(k)),
    },
    sessionStorage: {
      getItem: (k) => (sessionStorage.has(String(k)) ? sessionStorage.getItem ? sessionStorage.get(String(k)) : null : null),
      setItem: (k, v) => sessionStorage.set(String(k), String(v)),
      removeItem: (k) => sessionStorage.delete(String(k)),
    },
    setTimeout(fn, ms) {
      const id = nextTimerId++;
      timers.set(id, { fn, ms: Math.max(0, Number(ms) || 0), runAt: nowMs + Math.max(0, Number(ms) || 0) });
      return id;
    },
    clearTimeout(id) {
      timers.delete(id);
    },
    requestAnimationFrame(fn) {
      if (options.disableRaf) return undefined;
      rafQueue.push(fn);
      return rafQueue.length;
    },
    cancelAnimationFrame(id) {
      if (typeof id === 'number' && rafQueue[id - 1]) rafQueue[id - 1] = null;
    },
    addEventListener(type, fn) {
      winListeners[type] = winListeners[type] || [];
      winListeners[type].push(fn);
    },
    removeEventListener() {},
    KLog: { log(kind, data) { logs.push({ kind, data }); } },
  };
  windowObj.window = windowObj;
  windowObj.sessionStorage = {
    getItem: (k) => (sessionStorage.has(String(k)) ? sessionStorage.get(String(k)) : null),
    setItem: (k, v) => sessionStorage.set(String(k), String(v)),
    removeItem: (k) => sessionStorage.delete(String(k)),
  };

  function makeSpy() {
    const spy = { starts: [], confirms: [], cancels: [], toasts: [], cleanups: 0 };
    windowObj.ArcadeRewardFx = {
      start(origin, opts) {
        const handle = {
          active: true,
          confirm(payload) { spy.confirms.push(payload); },
          cancel(reason) { spy.cancels.push(reason || 'cancelled'); },
        };
        spy.starts.push({ origin, options: opts || {}, handle });
        return handle;
      },
      showToast(message, opts) {
        spy.toasts.push({ message, options: opts || {} });
        return makeEl('div', 'rewardToast');
      },
      cleanup() { spy.cleanups += 1; },
    };
    return spy;
  }

  return {
    windowObj,
    document,
    head,
    body,
    extraIds,
    chipBadge,
    chipBadgeAmount,
    storage,
    timers,
    logs,
    makeEl,
    makeSpy,
    setReducedMotion(val) { reducedMotion = !!val; },
    runTimersUpTo(advanceMs) {
      nowMs += advanceMs;
      let progressed = true;
      while (progressed) {
        progressed = false;
        const due = [...timers.entries()]
          .filter(([, t]) => t.runAt <= nowMs)
          .sort((a, b) => a[1].runAt - b[1].runAt);
        for (const [id, entry] of due) {
          if (timers.has(id)) {
            timers.delete(id);
            entry.fn();
            progressed = true;
          }
        }
      }
    },
    flushRaf(ts) {
      const q = rafQueue;
      rafQueue = [];
      q.forEach((fn) => { if (typeof fn === 'function') fn(ts); });
    },
  };
}

function attachRewardFx(env) {
  const ctx = vm.createContext({
    window: env.windowObj,
    document: env.document,
    navigator: env.windowObj.navigator,
    setTimeout: env.windowObj.setTimeout,
    clearTimeout: env.windowObj.clearTimeout,
    Date,
    Math,
    Number,
    String,
    Object,
  });
  vm.runInContext(rewardFxSource, ctx, { filename: 'js/reward-fx.js' });
  return env.windowObj.ArcadeRewardFx;
}

test('reward-fx start begins flight optimistically before confirm, pulses & counts up on landing, and cleans up', () => {
  for (const width of [1280, 390]) {
    const env = createDomEnv({ innerWidth: width, hasChipBadge: true, hasAccountBalance: true, initialBalanceText: '1,200' });
    const fxApi = attachRewardFx(env);

    const originBtn = env.makeEl('button', 'claimBtn');
    const handle = fxApi.start(originBtn);
    assert.equal(handle.active, true);
    assert.equal(env.chipBadgeAmount.dataset.rewardCountLock, '1', 'lock acquired immediately on optimistic start');

    const layer = env.document.getElementById('rewardFxLayer');
    assert.ok(layer);
    const chips = layer.children.filter((c) => c.className.includes('reward-fly-chip'));
    assert.equal(chips.length, 16, '16 chips spawned immediately before confirm');
    assert.ok(chips.every((c) => c.children.some((k) => k.tagName === 'IMG' && /^\/poker\/assets\/chips\/chip-.*\.png$/.test(k.src))));

    // Mid-flight before confirm: no pulse/float/count change yet.
    env.flushRaf(0);
    env.flushRaf(360);
    assert.equal(env.chipBadge.classList.contains('reward-chip-badge-pulse'), false);
    assert.equal(env.document.getElementById('rewardChipFloat'), null);
    assert.equal(env.chipBadgeAmount.textContent, '1,200');

    // Confirm while mid-flight: waits for first chip landing.
    handle.confirm({ amount: 500, balance: 1700 });
    assert.equal(env.chipBadge.classList.contains('reward-chip-badge-pulse'), false, 'waits until first chip lands');

    env.flushRaf(800);
    assert.equal(env.chipBadge.classList.contains('reward-chip-badge-pulse'), true, 'pulses when first chip lands');
    const floatEl = env.document.getElementById('rewardChipFloat');
    assert.ok(floatEl && floatEl.textContent === '+500 CH');

    // Count-up finishes smoothly and unlocks.
    env.flushRaf(800);
    assert.equal(env.chipBadgeAmount.textContent, '1200');
    env.flushRaf(1400);
    assert.equal(env.chipBadgeAmount.textContent, '1700');
    assert.equal(env.document.getElementById('chipBalanceValue').textContent, (1700).toLocaleString());
    assert.equal(env.chipBadgeAmount.dataset.rewardCountLock, undefined);

    env.flushRaf(1650);
    assert.equal(layer.children.filter((c) => c.className.includes('reward-fly-chip')).length, 0);
  }
});

test('reward-fx confirm after chips already landed fires pulse, float, and count-up immediately using prevBalance + amount fallback', () => {
  const env = createDomEnv({ hasChipBadge: true, initialBalanceText: '2k' });
  const fxApi = attachRewardFx(env);

  const handle = fxApi.start({ x: 300, y: 400 });
  env.flushRaf(0);
  env.flushRaf(1700);
  assert.equal(env.document.getElementById('rewardFxLayer').children.filter((c) => c.className.includes('reward-fly-chip')).length, 0);
  assert.equal(env.chipBadgeAmount.textContent, '2k');

  handle.confirm({ amount: 250 });
  assert.equal(env.chipBadge.classList.contains('reward-chip-badge-pulse'), true);
  assert.equal(env.document.getElementById('rewardChipFloat').textContent, '+250 CH');
  env.flushRaf(1800);
  env.flushRaf(2400);
  assert.equal(env.chipBadgeAmount.textContent, '2250');
  assert.equal(env.chipBadgeAmount.dataset.rewardCountLock, undefined);
});

test('reward-fx cancel fades remaining chips out without balance change and ignores later confirm', () => {
  const env = createDomEnv({ hasChipBadge: true, hasAccountBalance: true, initialBalanceText: '1,200' });
  const fxApi = attachRewardFx(env);

  const handle = fxApi.start({ x: 400, y: 360 });
  env.flushRaf(0);
  env.flushRaf(300);
  assert.equal(env.chipBadgeAmount.dataset.rewardCountLock, '1');

  handle.cancel('rejected');
  assert.equal(env.chipBadgeAmount.dataset.rewardCountLock, undefined, 'cancel releases lock immediately');
  assert.equal(env.chipBadgeAmount.textContent, '1,200');
  assert.equal(env.document.getElementById('chipBalanceValue').textContent, '1,200');
  assert.equal(env.chipBadge.classList.contains('reward-chip-badge-pulse'), false);
  assert.equal(env.document.getElementById('rewardChipFloat'), null);

  // Confirm after cancel is ignored.
  handle.confirm({ amount: 500, balance: 1700 });
  assert.equal(env.chipBadgeAmount.textContent, '1,200');

  // Fade animation runs cleanly and removes nodes.
  env.flushRaf(400);
  env.flushRaf(530);
  const layer = env.document.getElementById('rewardFxLayer');
  const midFadeChips = layer.children.filter((c) => c.className.includes('reward-fly-chip'));
  assert.ok(midFadeChips.length > 0 && Number(midFadeChips[0].style.opacity) < 1);
  env.flushRaf(720);
  assert.equal(layer.children.filter((c) => c.className.includes('reward-fly-chip')).length, 0);
});

test('reward-fx with a known amount counts up on landing before the server answers; server balance wins; cancel restores', () => {
  const env = createDomEnv({ hasChipBadge: true, hasAccountBalance: true, initialBalanceText: '1,200' });
  const sounds = [];
  env.windowObj.MobilePokerAudio = { play: (cue) => sounds.push(cue) };
  const fxApi = attachRewardFx(env);

  const handle = fxApi.start({ x: 300, y: 400 }, { amount: 500, sound: 'bonus_coins' });
  env.flushRaf(0);
  env.flushRaf(800);
  assert.equal(env.chipBadge.classList.contains('reward-chip-badge-pulse'), true, 'lands without waiting for the server');
  assert.equal(env.document.getElementById('rewardChipFloat').textContent, '+500 CH');
  assert.deepEqual(sounds, ['bonus_coins'], 'cash register sound on landing');
  for (const ts of [1700, 2400, 3100]) env.flushRaf(ts);
  assert.equal(env.chipBadgeAmount.textContent, '1700', 'provisional balance shown');
  assert.equal(env.chipBadgeAmount.dataset.rewardCountLock, '1', 'lock held until the server answers');

  handle.confirm({ amount: 500, balance: 1750 });
  assert.equal(env.document.getElementById('chipBalanceValue').textContent, (1750).toLocaleString(), 'server balance is authoritative');
  assert.equal(env.chipBadgeAmount.dataset.rewardCountLock, undefined);
  assert.deepEqual(sounds, ['bonus_coins'], 'no second sound on confirm');

  const env2 = createDomEnv({ hasChipBadge: true, hasAccountBalance: true, initialBalanceText: '1,200' });
  const fx2 = attachRewardFx(env2);
  const refused = fx2.start({ x: 300, y: 400 }, { amount: 500 });
  for (const ts of [0, 800, 1700, 2400, 3100]) env2.flushRaf(ts);
  assert.equal(env2.chipBadgeAmount.textContent, '1700');
  refused.cancel('already_claimed');
  assert.equal(env2.document.getElementById('chipBalanceValue').textContent, (1200).toLocaleString(), 'refusal restores the previous balance');
  assert.equal(env2.chipBadgeAmount.dataset.rewardCountLock, undefined);
});

test('reward-fx ref-counts concurrent locks, respects reduced motion, no-ops cleanly without badge, and cleans up', () => {
  const env = createDomEnv({ hasChipBadge: true, initialBalanceText: '500' });
  const fxApi = attachRewardFx(env);

  const h1 = fxApi.start({ x: 100, y: 200 });
  const h2 = fxApi.start({ x: 200, y: 200 });
  assert.equal(env.chipBadgeAmount.dataset.rewardCountLock, '1');
  h1.cancel('err');
  assert.equal(env.chipBadgeAmount.dataset.rewardCountLock, '1', 'lock remains held while second flight active');
  fxApi.cleanup();
  assert.equal(env.chipBadgeAmount.dataset.rewardCountLock, undefined, 'cleanup releases all locks');
  assert.equal(env.document.getElementById('rewardFxLayer'), null, 'cleanup removes FX layer');

  // Reduced motion: no chips, badge glow + instant balance update.
  const rmEnv = createDomEnv({ hasChipBadge: true, initialBalanceText: '500', reducedMotion: true });
  const rmApi = attachRewardFx(rmEnv);
  const rmHandle = rmApi.start({ x: 100, y: 200 }, { burst: true });
  assert.equal(rmEnv.document.getElementById('rewardFxLayer').children.length, 0);
  rmHandle.confirm({ amount: 300, balance: 800 });
  assert.equal(rmEnv.chipBadge.classList.contains('reward-chip-badge-glow'), true);
  assert.equal(rmEnv.chipBadgeAmount.textContent, '800');
  assert.equal(rmEnv.chipBadgeAmount.dataset.rewardCountLock, undefined);

  // Missing or hidden badge: safe no-op.
  for (const cfg of [{ hasChipBadge: false }, { hasChipBadge: true, chipBadgeHidden: true }]) {
    const noBadgeEnv = createDomEnv(cfg);
    const noBadgeApi = attachRewardFx(noBadgeEnv);
    const h = noBadgeApi.start({ x: 100, y: 100 });
    assert.equal(h.active, false);
    h.confirm({ amount: 100, balance: 200 });
    h.cancel('noop');
    assert.equal(noBadgeEnv.document.getElementById('rewardFxLayer'), null);
  }
});

test('reward-fx toast has status role, auto-closes at ~2.5s, and dismisses early on tap or close click', () => {
  const env = createDomEnv();
  const fxApi = attachRewardFx(env);

  const toast = fxApi.showToast('+250 CH added to your account.');
  assert.ok(toast);
  assert.equal(toast.getAttribute('role'), 'status');
  assert.equal(toast.getAttribute('aria-live'), 'polite');

  env.runTimersUpTo(2400);
  assert.ok(env.document.getElementById('rewardToast'), 'toast still visible before 2500ms');
  env.runTimersUpTo(200);
  assert.equal(env.document.getElementById('rewardToast'), null, 'toast auto-closes after 2500ms');

  const earlyToast = fxApi.showToast('Tap to dismiss');
  assert.ok(env.document.getElementById('rewardToast'));
  earlyToast.click();
  assert.equal(env.document.getElementById('rewardToast'), null, 'tap dismisses toast immediately');

  const btnToast = fxApi.showToast('Close button dismiss');
  const closeBtn = btnToast.children.find((c) => c.tagName === 'BUTTON');
  assert.ok(closeBtn);
  closeBtn.click();
  assert.equal(env.document.getElementById('rewardToast'), null, 'close button dismisses toast immediately');
});

test('topbar respects rewardCountLock and plays automatic Welcome Bonus fx once on terms granted', async () => {
  const userId = '00000000-0000-4000-8000-000000000321';
  const env = createDomEnv({ hasChipBadge: true, initialBalanceText: '0' });
  const fxSpy = env.makeSpy();

  const header = env.makeEl('header');
  header.className = 'topbar';
  const nav = env.makeEl('nav');
  nav.className = 'tb-nav';
  header.appendChild(nav);
  env.body.insertBefore(header, env.body.children[0]);
  env.document.querySelector = (sel) => (sel === '.topbar' ? header : sel === '.topbar .tb-nav' ? nav : null);

  const authCbs = [];
  env.windowObj.SupabaseAuth = {
    getCurrentUser: async () => ({ id: userId, is_anonymous: false, user_metadata: { name: 'Player' } }),
    onAuthChange: (cb) => authCbs.push(cb),
  };
  env.windowObj.UserUiState = {
    readActiveSlice: () => ({ balance: 0 }),
    subscribe: () => () => {},
    publish: () => {},
    getActiveContext: () => ({ userId }),
    setActiveContext: () => {},
    resetToGuest: () => {},
  };
  env.windowObj.ChipsClient = {
    fetchTopbarSnapshot: async () => ({ balance: 0, poker: null }),
    fetchBalance: async () => ({ balance: 0 }),
    fetchWelcomeBonusStatus: async () => ({ eligible: false, alreadyClaimed: false }),
  };
  env.windowObj.ArcadeFormat = { formatCompactNumber: (n) => String(Math.round(n)) };

  vm.runInContext(topbarSource, vm.createContext({
    window: env.windowObj,
    document: env.document,
    navigator: env.windowObj.navigator,
    setTimeout: env.windowObj.setTimeout,
    clearTimeout: env.windowObj.clearTimeout,
    localStorage: env.windowObj.localStorage,
    URLSearchParams,
    Date,
    Math,
    Number,
    String,
    Object,
  }), { filename: 'js/topbar.js' });

  await new Promise(setImmediate);
  await new Promise(setImmediate);

  // Respect rewardCountLock on external badge writes.
  env.chipBadgeAmount.dataset.rewardCountLock = '1';
  env.chipBadgeAmount.textContent = '999';
  env.document.dispatchEvent({ type: 'chips:balance', detail: { balance: 100 } });
  assert.equal(env.chipBadgeAmount.textContent, '999', 'locked topbar chipBadgeAmount must not be overwritten');
  delete env.chipBadgeAmount.dataset.rewardCountLock;

  // Non-granted outcomes must NOT trigger celebration.
  for (const outcome of ['pending_recovery', 'not_eligible', 'already_claimed']) {
    env.document.dispatchEvent({ type: 'profile:terms-accepted', detail: { userId, welcome: { outcome, amount: 500, balance: 500 } } });
    assert.equal(fxSpy.starts.length, 0, `${outcome} must never trigger Welcome Bonus celebration`);
  }

  // Granted outcome starts centre-top, confirms immediately, and shows toast once per account.
  env.document.dispatchEvent({ type: 'profile:terms-accepted', detail: { userId, welcome: { outcome: 'granted', amount: 500, balance: 500 } } });
  assert.equal(fxSpy.starts.length, 1);
  assert.equal(fxSpy.starts[0].origin, null, 'automatic welcome bonus starts from centre-top');
  assert.equal(fxSpy.confirms.length, 1);
  assert.equal(fxSpy.confirms[0].amount, 500);
  assert.equal(fxSpy.confirms[0].balance, 500);
  assert.equal(fxSpy.toasts.length, 1);
  assert.match(fxSpy.toasts[0].message, /500 CH/);
  assert.equal(env.storage.get('arcade:welcome-fx:' + userId), '1');

  // Repeating terms-accepted for same user never replays celebration.
  env.document.dispatchEvent({ type: 'profile:terms-accepted', detail: { userId, welcome: { outcome: 'granted', amount: 500, balance: 500 } } });
  assert.equal(fxSpy.starts.length, 1);
  assert.equal(fxSpy.toasts.length, 1);
});

test('home-bonuses starts reward fx optimistically on click, confirms + toasts on success, and cancels on refusal', async () => {
  const env = createDomEnv({ hasChipBadge: true, initialBalanceText: '1,000' });
  const fxSpy = env.makeSpy();

  const panel = env.makeEl('section', 'homeBonuses');
  panel.hidden = true;
  const list = env.makeEl('div', 'homeBonusesList');
  const status = env.makeEl('p', 'homeBonusesStatus');
  panel.appendChild(list);
  panel.appendChild(status);
  env.body.appendChild(panel);

  let resolveClaim;
  let items = [{ code: 'spring-gift', title: 'Spring Gift', amount: 250, eligible: true, alreadyClaimed: false }];
  env.windowObj.SupabaseAuth = {
    getCurrentUser: async () => ({ id: 'u-home', is_anonymous: false }),
    onAuthChange() {},
  };
  env.windowObj.ChipsClient = {
    fetchBonusCampaigns: async () => ({ items }),
    claimBonusCampaign: () => new Promise((resolve) => { resolveClaim = resolve; }),
  };

  vm.runInContext(homeBonusesSource, vm.createContext({
    window: env.windowObj,
    document: env.document,
    setTimeout: env.windowObj.setTimeout,
    clearTimeout: env.windowObj.clearTimeout,
    Number,
    String,
    Object,
    Array,
    Promise,
  }), { filename: 'js/home-bonuses.js' });

  await new Promise(setImmediate);
  await new Promise(setImmediate);
  assert.equal(panel.hidden, false);
  const claimBtn = list.children[0].children.find((c) => c.tagName === 'BUTTON');
  assert.ok(claimBtn);

  // Click starts flight IMMEDIATELY before claimBonusCampaign resolves.
  claimBtn.click();
  assert.equal(fxSpy.starts.length, 1, 'home-bonuses must call ArcadeRewardFx.start immediately on click');
  assert.equal(fxSpy.starts[0].origin, claimBtn);
  assert.equal(fxSpy.confirms.length, 0);

  resolveClaim({ claimed: true, amount: 250, account: { balance: 1250 } });
  await new Promise(setImmediate);
  await new Promise(setImmediate);

  assert.equal(fxSpy.confirms.length, 1);
  assert.equal(fxSpy.confirms[0].amount, 250);
  assert.equal(fxSpy.confirms[0].balance, 1250);
  assert.equal(fxSpy.toasts.length, 1);
  assert.match(fxSpy.toasts[0].message, /250 CH/);

  // Test refusal cancels cleanly.
  const refuseEnv = createDomEnv({ hasChipBadge: true, initialBalanceText: '1,000' });
  const refuseSpy = refuseEnv.makeSpy();
  const rPanel = refuseEnv.makeEl('section', 'homeBonuses');
  const rList = refuseEnv.makeEl('div', 'homeBonusesList');
  const rStatus = refuseEnv.makeEl('p', 'homeBonusesStatus');
  rPanel.appendChild(rList);
  rPanel.appendChild(rStatus);
  refuseEnv.body.appendChild(rPanel);
  refuseEnv.windowObj.SupabaseAuth = { getCurrentUser: async () => ({ id: 'u-home-2', is_anonymous: false }), onAuthChange() {} };
  refuseEnv.windowObj.ChipsClient = {
    fetchBonusCampaigns: async () => ({ items }),
    claimBonusCampaign: async () => ({ claimed: false, reason: 'not_eligible' }),
  };
  vm.runInContext(homeBonusesSource, vm.createContext({
    window: refuseEnv.windowObj,
    document: refuseEnv.document,
    setTimeout: refuseEnv.windowObj.setTimeout,
    clearTimeout: refuseEnv.windowObj.clearTimeout,
    Number,
    String,
    Object,
    Array,
    Promise,
  }), { filename: 'js/home-bonuses.js' });
  await new Promise(setImmediate);
  await new Promise(setImmediate);
  const refuseBtn = rList.children[0].children.find((c) => c.tagName === 'BUTTON');
  refuseBtn.click();
  await new Promise(setImmediate);
  assert.equal(refuseSpy.starts.length, 1);
  assert.equal(refuseSpy.confirms.length, 0);
  assert.deepEqual(refuseSpy.cancels, ['not_eligible']);
  assert.equal(refuseSpy.toasts.length, 0);
});

test('account-page starts reward fx optimistically before bonus claim resolves, confirms + toasts, and cancels on refusal', async () => {
  const userId = '00000000-0000-4000-8000-000000000999';
  const env = createDomEnv({ pathname: '/account.html', hasChipBadge: true, hasAccountBalance: true, initialBalanceText: '1,000' });
  const fxSpy = env.makeSpy();

  for (const id of [
    'accountStatus', 'authForms', 'accountPanel', 'accountEmail', 'accountName', 'signOutButton',
    'deleteAccountButton', 'deleteAccountNote', 'accountDeletionDialog', 'accountDeletionCancel',
    'accountDeletionConfirmButton', 'accountDeletionClose', 'signinForm', 'signupForm', 'signinEmail',
    'signinPassword', 'signupEmail', 'signupPassword', 'signupPasswordConfirm', 'signupConfirmation',
    'signupConfirmationMessage', 'signupConfirmationBack', 'forgotPasswordButton', 'passwordResetForm',
    'passwordResetEmail', 'passwordResetBack', 'passwordRecoveryForm', 'recoveryPassword',
    'recoveryPasswordConfirm', 'chipPanel', 'chipStatus', 'chipLedgerScroll', 'chipLedgerSpacer',
    'chipLedgerList', 'chipLedgerEmpty', 'welcomeBonusPanel', 'welcomeBonusTitle', 'bonusCampaignList',
    'welcomeBonusClaimButton', 'welcomeBonusStatus',
  ]) {
    const node = env.makeEl('div', id);
    if (id === 'welcomeBonusClaimButton') node.dataset.bonusCode = 'welcome-2026';
    env.body.appendChild(node);
  }

  let releaseClaim;
  env.windowObj.SupabaseAuth = {
    getCurrentUser: async () => ({ id: userId, user_metadata: { name: 'Tester' }, email: 't@example.com' }),
    onAuthChange() {},
  };
  env.windowObj.ChipsClient = {
    fetchBalance: async () => ({ balance: 1300 }),
    fetchLedger: async () => ({ items: [], nextCursor: null }),
    fetchBonusCampaigns: async () => ({
      items: [{ code: 'welcome-2026', title: 'Welcome Bonus', campaignType: 'welcome', amount: 300, eligible: true, alreadyClaimed: false }],
    }),
    claimBonusCampaign: () => new Promise((resolve) => { releaseClaim = resolve; }),
  };

  vm.runInContext(accountSource, vm.createContext({
    window: env.windowObj,
    document: env.document,
    requestAnimationFrame: env.windowObj.requestAnimationFrame,
    setTimeout: env.windowObj.setTimeout,
    clearTimeout: env.windowObj.clearTimeout,
    localStorage: env.windowObj.localStorage,
    CustomEvent: function () {},
    Number,
    String,
    Object,
    Array,
    Promise,
  }), { filename: 'js/account-page.js' });

  await new Promise(setImmediate);
  await new Promise(setImmediate);
  await new Promise(setImmediate);

  const bonusBtn = env.document.getElementById('bonusCampaignList').children[0].children.find((c) => c.tagName === 'BUTTON');
  assert.ok(bonusBtn);
  bonusBtn.click();

  assert.equal(fxSpy.starts.length, 1, 'account bonus click starts reward fx before claim resolves');
  assert.equal(fxSpy.starts[0].origin, bonusBtn);
  assert.equal(fxSpy.confirms.length, 0);

  releaseClaim({ claimed: true, amount: 300, account: { balance: 1300 } });
  await new Promise(setImmediate);
  await new Promise(setImmediate);

  assert.equal(fxSpy.confirms.length, 1);
  assert.equal(fxSpy.confirms[0].amount, 300);
  assert.equal(fxSpy.confirms[0].balance, 1300);
  assert.equal(fxSpy.toasts.length, 1);
  assert.match(fxSpy.toasts[0].message, /300 CH/);
  assert.equal(env.storage.get('arcade:welcome-fx:' + userId), '1');

  // Refusal on daily button click cancels without confirm/toast.
  const dailyBtn = env.makeEl('button', 'dailyClaimBtn');
  dailyBtn.dataset.bonusCode = 'daily';
  dailyBtn.dataset.bonusAmount = '100';
  const dailyWrap = env.makeEl('div');
  dailyWrap.className = 'profile-daily';
  dailyWrap.appendChild(dailyBtn);
  env.document.getElementById('bonusCampaignList').appendChild(dailyWrap);
  let refuseResolve;
  env.windowObj.ChipsClient.claimBonusCampaign = () => new Promise((resolve) => { refuseResolve = resolve; });
  dailyBtn.click();
  assert.equal(fxSpy.starts.length, 2, 'account daily button starts fx before claim resolves');
  refuseResolve({ claimed: false, reason: 'already_claimed' });
  await new Promise(setImmediate);
  await new Promise(setImmediate);
  assert.equal(fxSpy.confirms.length, 1);
  assert.deepEqual(fxSpy.cancels, ['already_claimed']);
  assert.equal(fxSpy.toasts.length, 1);
});

test('poker lobby starts reward fx optimistically on welcome & daily claims, shows toast (no flyin popup), and never runs during table view', async () => {
  async function runPokerCase({ hasTableScreen }) {
    const env = createDomEnv({ pathname: hasTableScreen ? '/poker/table-v2.html' : '/poker/index.html', hasChipBadge: true, initialBalanceText: '1,000' });
    const fxSpy = env.makeSpy();
    const ids = [
      'pokerError', 'pokerAuthMsg', 'pokerLobbyContent', 'pokerTableList', 'pokerRefresh', 'pokerQuickSeat',
      'pokerCreate', 'pokerProgressRoadmap', 'pokerProgressBankroll', 'pokerProgressCelebration', 'pokerSb',
      'pokerBb', 'pokerBuyIn', 'pokerMaxPlayers', 'pokerSignIn', 'pokerGuestPlay',
      'pokerWelcomeBonusBanner', 'pokerWelcomeBonusStatus', 'pokerWelcomeBonusClaim',
      'pokerModesView', 'pokerTablesView', 'pokerProgressionView', 'pokerBonusView', 'pokerTabModes', 'pokerTabBonus',
      'dailyClaim', 'dailyProgress', 'dailyReset', 'dailySuccess', 'dailySignIn', 'dailyDisclaimer',
      'pokerTablesLocked', 'pokerTablesContent', 'pokerProgressionLocked', 'pokerProgressionContent',
    ];
    for (const id of ids) env.body.appendChild(env.makeEl('div', id));
    if (hasTableScreen) env.body.appendChild(env.makeEl('div', 'pokerTableScreen'));

    const welcomeHeading = env.makeEl('strong');
    env.document.getElementById('pokerWelcomeBonusBanner').querySelector = () => welcomeHeading;
    env.document.getElementById('pokerBonusView').hidden = true;
    env.document.getElementById('pokerTabModes').dataset.view = 'modes';
    env.document.getElementById('pokerTabBonus').dataset.view = 'bonus';
    env.document.getElementById('pokerSb').value = '1';
    env.document.getElementById('pokerBb').value = '2';
    env.document.getElementById('pokerBuyIn').value = '100';
    env.document.getElementById('pokerMaxPlayers').value = '6';
    env.document.getElementById('pokerLobbyContent').dataset.requiredBuyIn = '100';
    env.document.querySelectorAll = (sel) => (sel === '[data-view]' ? [env.document.getElementById('pokerTabModes'), env.document.getElementById('pokerTabBonus')] : []);

    let releaseWelcomeClaim;
    let releaseDailyClaim;
    let welcomeAvailable = true;
    let dailyClaimed = false;
    const userId = '00000000-0000-4000-8000-000000000777';
    const token = 'h.' + Buffer.from(JSON.stringify({ sub: userId })).toString('base64url') + '.s';

    env.windowObj.performance = { getEntriesByType: () => [{ type: 'navigate' }] };
    env.windowObj.SupabaseAuthBridge = { getAccessToken: async () => token };
    env.windowObj.PokerWsClient = { create: () => ({ start() {}, destroy() {}, isReady: () => true, requestLobbySnapshot: () => true }) };
    env.windowObj.fetch = async (url) => {
      if (String(url).includes('poker-progression')) {
        return { ok: true, json: async () => ({ balance: 1000, availableBuyIns: [100], tiers: [] }) };
      }
      return { ok: true, json: async () => ({ ok: true }) };
    };
    env.windowObj.ChipsClient = {
      fetchBalance: async () => ({ balance: 1500 }),
      fetchBonusCampaigns: async () => ({
        items: welcomeAvailable ? [{ code: 'welcome-2026', campaignType: 'welcome', eligible: true, alreadyClaimed: false, amount: 500 }] : [],
        dailyBonus: !dailyClaimed ? { eligible: true, alreadyClaimed: false, code: 'daily', amount: 150, streakDay: 2, serverNow: new Date().toISOString(), nextEligibleAt: new Date(Date.now() + 60000).toISOString() } : { eligible: false, alreadyClaimed: true, code: 'daily' },
      }),
      fetchWelcomeBonusStatus: async (payload) => payload.items[0] || { eligible: false, alreadyClaimed: false, code: null },
      claimBonusCampaign: (code) => new Promise((resolve) => {
        if (code === 'welcome-2026') releaseWelcomeClaim = resolve;
        else releaseDailyClaim = resolve;
      }),
    };

    vm.runInContext(pokerSource, vm.createContext({
      Buffer,
      window: env.windowObj,
      document: env.document,
      navigator: { userAgent: 'node' },
      URLSearchParams,
      Date,
      setTimeout: env.windowObj.setTimeout,
      clearTimeout: env.windowObj.clearTimeout,
      setInterval: () => 1,
      clearInterval: () => {},
      localStorage: env.windowObj.localStorage,
      fetch: env.windowObj.fetch,
      atob: (v) => Buffer.from(String(v), 'base64').toString('binary'),
      btoa: (v) => Buffer.from(String(v), 'binary').toString('base64'),
      CustomEvent: function (type, init) { this.type = type; this.detail = init && init.detail; },
    }), { filename: 'poker/poker.js' });

    await new Promise(setImmediate);
    await new Promise(setImmediate);

    // 1. Welcome bonus claim
    env.document.getElementById('pokerWelcomeBonusClaim').click();
    if (!hasTableScreen) {
      assert.equal(fxSpy.starts.length, 1, 'lobby welcome claim starts fx immediately before claim resolves');
    } else {
      assert.equal(fxSpy.starts.length, 0, 'table view must never trigger reward fx');
    }
    await new Promise(setImmediate);
    welcomeAvailable = false;
    releaseWelcomeClaim({ claimed: true, amount: 500, balance: 1500 });
    await new Promise(setImmediate);
    await new Promise(setImmediate);

    if (!hasTableScreen) {
      assert.equal(fxSpy.confirms.length, 1);
      assert.equal(fxSpy.confirms[0].amount, 500);
      assert.equal(fxSpy.confirms[0].balance, 1500);
      assert.equal(fxSpy.toasts.length, 1);
      assert.match(fxSpy.toasts[0].message, /500 CH/);
    } else {
      assert.equal(fxSpy.starts.length, 0);
      assert.equal(fxSpy.toasts.length, 0);
    }

    // 2. Daily bonus claim
    env.document.getElementById('pokerTabBonus').click();
    await new Promise(setImmediate);
    await new Promise(setImmediate);
    env.document.getElementById('dailyClaim').click();
    if (!hasTableScreen) {
      assert.equal(fxSpy.starts.length, 2, 'lobby daily claim starts fx immediately before claim resolves');
    } else {
      assert.equal(fxSpy.starts.length, 0);
    }
    await new Promise(setImmediate);
    dailyClaimed = true;
    releaseDailyClaim({ claimed: true, amount: 150, streakDay: 2, balance: 1650 });
    await new Promise(setImmediate);
    await new Promise(setImmediate);

    if (!hasTableScreen) {
      assert.equal(fxSpy.confirms.length, 2);
      assert.equal(fxSpy.confirms[1].amount, 150);
      assert.equal(fxSpy.confirms[1].balance, 1650);
      assert.equal(fxSpy.toasts.length, 2);
      assert.match(fxSpy.toasts[1].message, /150 CH/);
    } else {
      assert.equal(fxSpy.starts.length, 0);
      assert.equal(fxSpy.toasts.length, 0);
    }
  }

  await runPokerCase({ hasTableScreen: false });
  await runPokerCase({ hasTableScreen: true });
});
