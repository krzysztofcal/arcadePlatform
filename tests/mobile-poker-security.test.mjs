import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const security = require('../mobile/poker/security.cjs');
const config = JSON.parse(readFileSync(new URL('../mobile/poker/stage-public.json', import.meta.url), 'utf8'));
const prodConfig = JSON.parse(readFileSync(new URL('../mobile/poker/production-public.json', import.meta.url), 'utf8'));

test('mobile cannot target Production, foreign Preview or credential-bearing origins', () => {
  assert.equal(config.apiOrigin, 'https://deploy-preview-1155--playkcswh.netlify.app');
  const anon = JSON.parse(Buffer.from(config.supabaseAnonKey.split('.')[1], 'base64url').toString());
  assert.equal(anon.ref, 'krydukthwdvccggbyjfw');
  assert.equal(anon.role, 'anon');
  assert.equal(security.validate(config).apiOrigin, config.apiOrigin);
  assert.equal(security.publicProfileUrl(config, 'alice'), config.apiOrigin + '/u/alice');
  assert.equal(security.publicProfileUrl(config, '../?x'), config.apiOrigin + '/u/..%2F%3Fx');
  assert.equal(security.publicProfileUrl(prodConfig, 'alice'), 'https://play.kcswh.pl/u/alice');
  assert.equal(security.publicProfileUrl(prodConfig, '../?x'), 'https://play.kcswh.pl/u/..%2F%3Fx');
  assert.throws(() => security.publicProfileUrl({ ...config, apiOrigin: 'https://play.kcswh.pl' }, 'alice'));
  assert.throws(() => security.publicProfileUrl({ ...prodConfig, apiOrigin: 'https://evil.netlify.app' }, 'alice'));
  for (const apiOrigin of ['https://play.kcswh.pl', 'https://evil.netlify.app', 'https://user@deploy-preview-1155--playkcswh.netlify.app', config.apiOrigin + '/path']) {
    assert.throws(() => security.validate({ ...config, apiOrigin }));
  }
  assert.throws(() => security.validate({ ...config, wsUrl: 'wss://ws.kcswh.pl/ws' }));
  assert.throws(() => security.validate({ ...config, supabaseUrl: 'https://other.supabase.co' }));
});

test('callback accepts only exact mobile redirect and one PKCE code; never bearer tokens', () => {
  // Stage callback with default channel or explicit channel
  assert.equal(security.callbackCode('arcadepoker-stage://auth/callback?code=abc'), 'abc');
  assert.equal(security.callbackCode('arcadepoker-stage://auth/callback?code=abc', 'stage'), 'abc');
  for (const url of ['https://evil.test/?code=abc', 'arcadepoker-stage://auth/other?code=abc', 'arcadepoker-stage://evil/callback?code=abc', 'arcadepoker-stage://auth/callback#access_token=secret', 'arcadepoker-stage://auth/callback?code=a&code=b', 'arcadepoker-stage://auth/callback?error=denied']) {
    assert.throws(() => security.callbackCode(url));
  }

  // Production callback without channel defaults to stage and throws
  assert.throws(() => security.callbackCode('https://play.kcswh.pl/app/auth/callback?code=abc'), /Invalid auth callback/);

  // Production callback with channel 'production'
  assert.equal(security.callbackCode('https://play.kcswh.pl/app/auth/callback?code=abc', 'production'), 'abc');

  // Rejects Stage scheme, other host/subdomain/port, other path, hash, multiple/empty codes, error param, credentials
  for (const url of [
    'arcadepoker-stage://auth/callback?code=abc',
    'http://play.kcswh.pl/app/auth/callback?code=abc',
    'https://evil.test/app/auth/callback?code=abc',
    'https://play.kcswh.pl.evil.com/app/auth/callback?code=abc',
    'https://sub.play.kcswh.pl/app/auth/callback?code=abc',
    'https://play.kcswh.pl:8443/app/auth/callback?code=abc',
    'https://play.kcswh.pl/app/auth/callback/?code=abc',
    'https://play.kcswh.pl/app/auth/callbackx?code=abc',
    'https://play.kcswh.pl/other?code=abc',
    'https://play.kcswh.pl/app/auth/callback#access_token=secret',
    'https://play.kcswh.pl/app/auth/callback?code=a&code=b',
    'https://play.kcswh.pl/app/auth/callback?code=',
    'https://play.kcswh.pl/app/auth/callback?error=access_denied',
    'https://user:pass@play.kcswh.pl/app/auth/callback?code=abc',
    'https://user@play.kcswh.pl/app/auth/callback?code=abc'
  ]) {
    assert.throws(() => security.callbackCode(url, 'production'));
  }

  // Unknown channel throws
  assert.throws(() => security.callbackCode('https://play.kcswh.pl/app/auth/callback?code=abc', 'unknown'), /Unknown channel/);
});

test('native PKCE callback uses injected plugins and preserves recovery document', async () => {
  const { readFile } = await import('node:fs/promises');
  const vm = await import('node:vm');
  const source = await readFile(new URL('../mobile/poker/runtime.js', import.meta.url), 'utf8');
  const listeners = {};
  let ready;
  let exchanged;
  let exchangeCount = 0;
  const connectivity = { onLine: false };
  const events = [];
  const pageListeners = {};
  const barCalls = [];
  let refreshStarts = 0;
  const storage = new Map();
  let navigated = false;
  const node = { textContent: '' };
  const document = { addEventListener(name, fn) { if (name === 'DOMContentLoaded') ready = fn; }, getElementById() { return node; } };
  const window = {
    MobilePokerSecurity: security, MOBILE_POKER_CONFIG: { ...config, sha: '12345678' },
    Capacitor: { Plugins: {
      Browser: { close: async () => {} },
      SystemBars: { hide: async () => { barCalls.push('hide'); }, show: async () => { barCalls.push('show'); } },
      App: { addListener(name, fn) { listeners[name] = fn; }, getLaunchUrl: async () => null }
    } },
    supabaseClient: { auth: { startAutoRefresh() { refreshStarts++; }, stopAutoRefresh() {}, exchangeCodeForSession: async code => { exchanged = code; exchangeCount++; return { data: { session: {} } }; } } },
    location: { pathname: '/account.html', replace() { navigated = true; } }, addEventListener(name, fn) { pageListeners[name] = fn; }, dispatchEvent(event) { events.push(event.type); }
  };
  vm.runInNewContext(source, { window, document, URL, Event, navigator: connectivity, sessionStorage: { getItem(key) { return storage.get(key) || null; }, setItem(key, value) { storage.set(key, value); }, removeItem(key) { storage.delete(key); } }, setTimeout });
  ready();
  assert.equal(node.textContent, '', 'normal boot has no developer/connectivity status');
  if (pageListeners.offline) pageListeners.offline();
  if (pageListeners.online) pageListeners.online();
  assert.equal(node.textContent, '', 'connectivity changes create no diagnostic banner');
  assert.deepEqual(barCalls, ['show'], 'Account is never immersive');
  listeners.appStateChange({ isActive: true });
  assert.deepEqual(events, [], 'offline resume must not emit online');
  assert.equal(refreshStarts, 1);
  connectivity.onLine = true;
  listeners.appStateChange({ isActive: true });
  assert.deepEqual(events, ['online']);
  await listeners.appUrlOpen({ url: 'arcadepoker-stage://auth/callback?code=recovery-code' });
  // Listener deliberately schedules asynchronous completion; drain promise chain.
  await new Promise(resolve => setTimeout(resolve, 5));
  assert.equal(exchanged, 'recovery-code');
  assert.equal(navigated, false, 'do not discard shared PASSWORD_RECOVERY state');
  await listeners.appUrlOpen({ url: 'arcadepoker-stage://auth/callback?code=recovery-code' });
  await new Promise(resolve => setTimeout(resolve, 5));
  assert.equal(exchangeCount, 1, 'ignore a repeated launch callback after successful consumption');
  // Table-only lifecycle routing, independent of Auth availability; no layout assertions.
  barCalls.length = 0;
  window.location.pathname = '/poker/table-v2.html';
  window.supabaseClient = null;
  ready();
  listeners.appStateChange({ isActive: false });
  listeners.appStateChange({ isActive: true });
  window.location.pathname = '/poker/index.html';
  ready();
  window.location.pathname = '/poker/table-v2.html';
  ready();
  window.location.pathname = '/account.html';
  ready();
  assert.deepEqual(barCalls, ['hide','show','hide','show','hide','show']);
  await listeners.appUrlOpen({ url: 'https://evil.test/?code=invalid' });
  await new Promise(resolve => setTimeout(resolve, 5));
  assert.match(node.textContent, /Sign-in return failed/);
  assert.equal(node.hidden, false);
  window.Capacitor.Plugins = {};
  ready();
  assert.match(node.textContent, /Mobile sign-in is unavailable/);
});

test('production native PKCE callback uses HTTPS App Link, rejects Stage scheme, and scrubs codes', async () => {
  const { readFile } = await import('node:fs/promises');
  const vm = await import('node:vm');
  const source = await readFile(new URL('../mobile/poker/runtime.js', import.meta.url), 'utf8');
  const listeners = {};
  let ready;
  let exchanged;
  let exchangeCount = 0;
  const openedUrls = [];
  let closedBrowser = false;
  const klogEntries = [];
  const connectivity = { onLine: true };
  const events = [];
  const pageListeners = {};
  const barCalls = [];
  const storage = new Map();
  let navigated = false;
  const node = { textContent: '', hidden: true };
  const document = {
    addEventListener(name, fn) { if (name === 'DOMContentLoaded') ready = fn; },
    getElementById() { return node; }
  };
  const window = {
    MobilePokerSecurity: security,
    MOBILE_POKER_CONFIG: { ...prodConfig, sha: '12345678' },
    KLog: { log(kind, data) { klogEntries.push({ kind, data }); } },
    Capacitor: { Plugins: {
      Browser: {
        open: async (options) => { openedUrls.push(options.url); return {}; },
        close: async () => { closedBrowser = true; }
      },
      SystemBars: { hide: async () => { barCalls.push('hide'); }, show: async () => { barCalls.push('show'); } },
      App: { addListener(name, fn) { listeners[name] = fn; }, getLaunchUrl: async () => null }
    } },
    supabaseClient: { auth: {
      startAutoRefresh() {},
      stopAutoRefresh() {},
      exchangeCodeForSession: async code => {
        exchanged = code;
        exchangeCount++;
        return { data: { session: {} } };
      }
    } },
    location: { pathname: '/account.html', replace() { navigated = true; } },
    addEventListener(name, fn) { pageListeners[name] = fn; },
    dispatchEvent(event) { events.push(event.type); }
  };

  vm.runInNewContext(source, {
    window,
    document,
    URL,
    Event,
    navigator: connectivity,
    sessionStorage: {
      getItem(key) { return storage.get(key) || null; },
      setItem(key, value) { storage.set(key, value); },
      removeItem(key) { storage.delete(key); }
    },
    setTimeout
  });

  ready();

  // Verify redirectTo is the Production HTTPS callback
  assert.equal(window.MobilePoker.redirectTo, 'https://play.kcswh.pl/app/auth/callback');

  // openOAuth rejects Stage redirect_to
  const stageRedirectOAuth = `https://otbqfijerkieoxwpxjnm.supabase.co/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent('arcadepoker-stage://auth/callback')}`;
  await assert.rejects(() => window.MobilePoker.openOAuth(stageRedirectOAuth), /google_failed/);

  // openOAuth rejects Stage supabaseUrl
  const wrongOriginOAuth = `https://krydukthwdvccggbyjfw.supabase.co/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent('https://play.kcswh.pl/app/auth/callback')}`;
  await assert.rejects(() => window.MobilePoker.openOAuth(wrongOriginOAuth), /google_failed/);

  // openOAuth rejects duplicated redirect_to (both orders: good+evil, evil+good)
  const goodEvilOAuth = `https://otbqfijerkieoxwpxjnm.supabase.co/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent('https://play.kcswh.pl/app/auth/callback')}&redirect_to=${encodeURIComponent('https://evil.com')}`;
  await assert.rejects(() => window.MobilePoker.openOAuth(goodEvilOAuth), /google_failed/);

  const evilGoodOAuth = `https://otbqfijerkieoxwpxjnm.supabase.co/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent('https://evil.com')}&redirect_to=${encodeURIComponent('https://play.kcswh.pl/app/auth/callback')}`;
  await assert.rejects(() => window.MobilePoker.openOAuth(evilGoodOAuth), /google_failed/);

  // openOAuth rejects duplicated provider
  const dupProviderOAuth = `https://otbqfijerkieoxwpxjnm.supabase.co/auth/v1/authorize?provider=google&provider=github&redirect_to=${encodeURIComponent('https://play.kcswh.pl/app/auth/callback')}`;
  await assert.rejects(() => window.MobilePoker.openOAuth(dupProviderOAuth), /google_failed/);

  const dupProviderOAuth2 = `https://otbqfijerkieoxwpxjnm.supabase.co/auth/v1/authorize?provider=github&provider=google&redirect_to=${encodeURIComponent('https://play.kcswh.pl/app/auth/callback')}`;
  await assert.rejects(() => window.MobilePoker.openOAuth(dupProviderOAuth2), /google_failed/);

  // openOAuth rejects unsupported provider and mismatched github redirect/origin
  const facebookOAuth = `https://otbqfijerkieoxwpxjnm.supabase.co/auth/v1/authorize?provider=facebook&redirect_to=${encodeURIComponent('https://play.kcswh.pl/app/auth/callback')}`;
  await assert.rejects(() => window.MobilePoker.openOAuth(facebookOAuth), /google_failed/);

  const stageGithubOAuth = `https://otbqfijerkieoxwpxjnm.supabase.co/auth/v1/authorize?provider=github&redirect_to=${encodeURIComponent('arcadepoker-stage://auth/callback')}`;
  await assert.rejects(() => window.MobilePoker.openOAuth(stageGithubOAuth), /google_failed/);

  const wrongOriginGithubOAuth = `https://krydukthwdvccggbyjfw.supabase.co/auth/v1/authorize?provider=github&redirect_to=${encodeURIComponent('https://play.kcswh.pl/app/auth/callback')}`;
  await assert.rejects(() => window.MobilePoker.openOAuth(wrongOriginGithubOAuth), /google_failed/);

  // browser.open was never called for any rejected OAuth URL
  assert.equal(openedUrls.length, 0);

  // Production GitHub must never fall back to a plain tab (even with a valid URL).
  const validOAuth = `https://otbqfijerkieoxwpxjnm.supabase.co/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent('https://play.kcswh.pl/app/auth/callback')}`;
  await window.MobilePoker.openOAuth(validOAuth);
  assert.equal(openedUrls.length, 1);
  assert.equal(openedUrls[0], validOAuth);

  const validGithubOAuth = `https://otbqfijerkieoxwpxjnm.supabase.co/auth/v1/authorize?provider=github&redirect_to=${encodeURIComponent('https://play.kcswh.pl/app/auth/callback')}`;
  await assert.rejects(window.MobilePoker.openOAuth(validGithubOAuth));
  assert.equal(openedUrls.length, 1);

  // HTTPS callback exchanges code
  const prodSecretCode = 'prod-auth-code-12345';
  await listeners.appUrlOpen({ url: `https://play.kcswh.pl/app/auth/callback?code=${prodSecretCode}` });
  await new Promise(resolve => setTimeout(resolve, 5));
  assert.equal(exchanged, prodSecretCode);
  assert.equal(exchangeCount, 1);
  assert.equal(closedBrowser, true);
  assert.match(node.textContent, /Signed in/);

  // Stage-scheme URL is rejected in Production (notice shown, no exchange)
  const strayStageCode = 'stray-stage-code-67890';
  node.textContent = '';
  await listeners.appUrlOpen({ url: `arcadepoker-stage://auth/callback?code=${strayStageCode}` });
  await new Promise(resolve => setTimeout(resolve, 5));
  assert.equal(exchangeCount, 1, 'rejected callback must not exchange code');
  assert.match(node.textContent, /Sign-in return failed or expired/);
  assert.equal(node.textContent.includes(strayStageCode), false, 'notice text must never contain auth code');

  // Callback with error= shows generic notice and no exchange
  const leakCode = 'leak-code-99999';
  node.textContent = '';
  await listeners.appUrlOpen({ url: `https://play.kcswh.pl/app/auth/callback?error=access_denied&code=${leakCode}` });
  await new Promise(resolve => setTimeout(resolve, 5));
  assert.equal(exchangeCount, 1, 'error callback must not exchange code');
  assert.match(node.textContent, /Sign-in return failed or expired/);
  assert.equal(node.textContent.includes(leakCode), false, 'notice text must never contain code');
  assert.equal(node.textContent.includes('access_denied'), false, 'notice text must never contain error detail');

  // Verify klog payloads never contain the codes
  for (const entry of klogEntries) {
    const raw = JSON.stringify(entry);
    assert.equal(raw.includes(prodSecretCode), false);
    assert.equal(raw.includes(strayStageCode), false);
    assert.equal(raw.includes(leakCode), false);
  }
});

test('production runtime recovery handoff from non-account page to account.html', async () => {
  const { readFile } = await import('node:fs/promises');
  const vm = await import('node:vm');
  const source = await readFile(new URL('../mobile/poker/runtime.js', import.meta.url), 'utf8');

  const storage = new Map();
  const sessionStorage = {
    getItem(key) { return storage.get(key) || null; },
    setItem(key, value) { storage.set(key, value); },
    removeItem(key) { storage.delete(key); }
  };

  // Phase 1: Boot on /poker/index.html
  const listeners1 = {};
  let ready1;
  let exchanged1 = null;
  let exchangeCount1 = 0;
  let replacedUrl1 = null;
  const node1 = { textContent: '', hidden: true };
  const document1 = {
    addEventListener(name, fn) { if (name === 'DOMContentLoaded') ready1 = fn; },
    getElementById() { return node1; }
  };
  const window1 = {
    MobilePokerSecurity: security,
    MOBILE_POKER_CONFIG: { ...prodConfig, sha: '12345678' },
    KLog: { log() {} },
    Capacitor: { Plugins: {
      Browser: { close: async () => {} },
      SystemBars: { hide: async () => {}, show: async () => {} },
      App: { addListener(name, fn) { listeners1[name] = fn; }, getLaunchUrl: async () => null }
    } },
    supabaseClient: { auth: {
      exchangeCodeForSession: async (code) => {
        exchanged1 = code;
        exchangeCount1++;
        return { data: { session: {} } };
      }
    } },
    location: {
      pathname: '/poker/index.html',
      replace(url) { replacedUrl1 = url; }
    },
    addEventListener() {},
    dispatchEvent() {}
  };

  vm.runInNewContext(source, {
    window: window1,
    document: document1,
    URL,
    Event,
    navigator: { onLine: true },
    sessionStorage,
    setTimeout
  });
  ready1();

  // Trigger appUrlOpen with recovery callback while on lobby
  await listeners1.appUrlOpen({ url: 'https://play.kcswh.pl/app/auth/callback?code=rec-1' });
  await new Promise(resolve => setTimeout(resolve, 5));

  assert.equal(sessionStorage.getItem('mobilePokerAuthCode'), 'rec-1');
  assert.equal(replacedUrl1, '/account.html');
  assert.equal(exchangeCount1, 0, 'no exchange on lobby; deferred to account.html');
  assert.equal(exchanged1, null);

  // Phase 2: Boot again on /account.html with the same storage
  const listeners2 = {};
  let ready2;
  let exchanged2 = null;
  let exchangeCount2 = 0;
  let launchUrlCalls2 = 0;
  const node2 = { textContent: '', hidden: true };
  const document2 = {
    addEventListener(name, fn) { if (name === 'DOMContentLoaded') ready2 = fn; },
    getElementById() { return node2; }
  };
  const window2 = {
    MobilePokerSecurity: security,
    MOBILE_POKER_CONFIG: { ...prodConfig, sha: '12345678' },
    KLog: { log() {} },
    Capacitor: { Plugins: {
      Browser: { close: async () => {} },
      SystemBars: { hide: async () => {}, show: async () => {} },
      App: { addListener(name, fn) { listeners2[name] = fn; }, getLaunchUrl: async () => { launchUrlCalls2++; return { url: 'https://play.kcswh.pl/app/auth/callback?code=older-launch' }; } }
    } },
    supabaseClient: { auth: {
      exchangeCodeForSession: async (code) => {
        exchanged2 = code;
        exchangeCount2++;
        return { data: { session: {} } };
      }
    } },
    location: {
      pathname: '/account.html',
      replace() {}
    },
    addEventListener() {},
    dispatchEvent() {}
  };

  vm.runInNewContext(source, {
    window: window2,
    document: document2,
    URL,
    Event,
    navigator: { onLine: true },
    sessionStorage,
    setTimeout
  });
  ready2();

  // Allow setTimeout and async callback to complete
  await new Promise(resolve => setTimeout(resolve, 20));

  assert.equal(exchanged2, 'rec-1');
  assert.equal(exchangeCount2, 1);
  assert.equal(launchUrlCalls2, 0, 'pending handoff code wins over an older launch URL');
  assert.equal(sessionStorage.getItem('mobilePokerAuthCode'), null, 'mobilePokerAuthCode consumed and removed');
  assert.equal(sessionStorage.getItem('mobilePokerConsumedAuthCode'), 'rec-1');
  assert.match(node2.textContent, /Signed in/);
  assert.equal(node2.textContent.includes('rec-1'), false, 'notice must not leak auth code');
});

test('pending handoff code starts before an appUrlOpen delivered at listener registration (T2A-07)', async () => {
  const { readFile } = await import('node:fs/promises');
  const vm = await import('node:vm');
  const source = await readFile(new URL('../mobile/poker/runtime.js', import.meta.url), 'utf8');
  const store = new Map([['mobilePokerAuthCode', 'handoff-1']]);
  const exchanged = [];
  let ready;
  const node = { textContent: '', hidden: true };
  const window = {
    MobilePokerSecurity: security, MOBILE_POKER_CONFIG: { ...prodConfig, sha: '12345678' }, KLog: { log() {} },
    Capacitor: { Plugins: {
      Browser: { close: async () => {} },
      SystemBars: { hide: async () => {}, show: async () => {} },
      // Deliver a different callback synchronously while the listener registers, before the handoff timer.
      App: { addListener(name, fn) { if (name === 'appUrlOpen') fn({ url: 'https://play.kcswh.pl/app/auth/callback?code=later-2' }); }, getLaunchUrl: async () => null }
    } },
    supabaseClient: { auth: { exchangeCodeForSession: async code => { exchanged.push(code); return { data: { session: {} } }; } } },
    location: { pathname: '/account.html', replace() {} }, addEventListener() {}, dispatchEvent() {}
  };
  const sessionStorage = { getItem: key => store.get(key) || null, setItem: (key, value) => { store.set(key, value); }, removeItem: key => { store.delete(key); } };
  vm.runInNewContext(source, { window, document: { addEventListener(name, fn) { if (name === 'DOMContentLoaded') ready = fn; }, getElementById: () => node }, URL, Event, navigator: { onLine: true }, sessionStorage, setTimeout });
  ready();
  await new Promise(resolve => setTimeout(resolve, 20));
  assert.deepEqual(exchanged, ['handoff-1'], 'only the handed-over code is exchanged; the later callback cannot pre-empt it');
  assert.equal(store.get('mobilePokerAuthCode'), undefined);
  assert.equal(store.get('mobilePokerConsumedAuthCode'), 'handoff-1');
  assert.equal(node.textContent.includes('handoff-1') || node.textContent.includes('later-2'), false);

  // Variant (T2A-08): nothing pending, the same synchronous delivery, and the shared client is created
  // only after the runtime boot (as supabaseClient.js does later in DOMContentLoaded).
  store.clear();
  exchanged.length = 0;
  const client = window.supabaseClient;
  window.supabaseClient = null;
  vm.runInNewContext(source, { window, document: { addEventListener(name, fn) { if (name === 'DOMContentLoaded') ready = fn; }, getElementById: () => node }, URL, Event, navigator: { onLine: true }, sessionStorage, setTimeout });
  ready();
  window.supabaseClient = client;
  await new Promise(resolve => setTimeout(resolve, 20));
  assert.deepEqual(exchanged, ['later-2'], 'a callback delivered during boot waits for the shared client');
  assert.equal(store.get('mobilePokerConsumedAuthCode'), 'later-2');

  // Variant (T2A-09): nothing pending and an older launch URL resolves at once; the callback delivered
  // during registration still starts first.
  store.clear();
  exchanged.length = 0;
  window.Capacitor.Plugins.App.getLaunchUrl = async () => ({ url: 'https://play.kcswh.pl/app/auth/callback?code=older-0' });
  vm.runInNewContext(source, { window, document: { addEventListener(name, fn) { if (name === 'DOMContentLoaded') ready = fn; }, getElementById: () => node }, URL, Event, navigator: { onLine: true }, sessionStorage, setTimeout });
  ready();
  await new Promise(resolve => setTimeout(resolve, 20));
  assert.deepEqual(exchanged, ['later-2'], 'the fresh callback wins and the older launch URL is not replayed');
});

test('js/api-url resolves netlify functions per channel and fails safely on invalid config', async () => {
  const { readFile } = await import('node:fs/promises');
  const vm = await import('node:vm');
  const apiUrlSource = await readFile(new URL('../js/api-url.js', import.meta.url), 'utf8');

  function makeContext(cfg) {
    const win = {
      MOBILE_POKER_CONFIG: cfg,
      MobilePokerSecurity: security
    };
    vm.runInNewContext(apiUrlSource, { window: win });
    return win;
  }

  // Production config
  const prodWin = makeContext(prodConfig);
  assert.equal(prodWin.ArcadeApi.url('/.netlify/functions/poker-state'), 'https://play.kcswh.pl/.netlify/functions/poker-state');
  assert.equal(prodWin.ArcadeApi.url('/poker/index.html'), '/poker/index.html', 'non-function path unchanged');
  assert.equal(prodWin.ArcadeApi.url('/.netlify/functions/poker-state\\escape'), '/.netlify/functions/poker-state\\escape', 'backslash guard');
  assert.equal(prodWin.ArcadeApi.url('/.netlify/functions/poker-state\r\n'), '/.netlify/functions/poker-state\r\n', 'CRLF guard');

  // Stage config
  const stageWin = makeContext(config);
  assert.equal(stageWin.ArcadeApi.url('/.netlify/functions/poker-state'), config.apiOrigin + '/.netlify/functions/poker-state');
  assert.equal(stageWin.ArcadeApi.url('/account.html'), '/account.html', 'non-function path unchanged');

  // No config (web environment)
  const webWin = makeContext(null);
  assert.equal(webWin.ArcadeApi.url('/.netlify/functions/poker-state'), '/.netlify/functions/poker-state');

  // Invalid config throws
  const invalidWin = makeContext({ ...prodConfig, apiOrigin: 'https://evil.netlify.app' });
  assert.throws(() => invalidWin.ArcadeApi.url('/.netlify/functions/poker-state'));

  // Missing security module throws
  const noSecWin = { MOBILE_POKER_CONFIG: prodConfig };
  vm.runInNewContext(apiUrlSource, { window: noSecWin });
  assert.throws(() => noSecWin.ArcadeApi.url('/.netlify/functions/poker-state'), /Mobile security configuration missing/);
});

test('verified binding pins own PR/SHA/site and never reuses parent or Production origin', () => {
  const sha = 'a'.repeat(40);
  const binding = { prNumber: 1160, sourceSha: sha, apiOrigin: 'https://deploy-preview-1160--playkcswh.netlify.app', netlify: { deployId: '6ae3c8f8dfcc32f97a6aba47', sourceSha: sha, reviewId: 1160, context: 'deploy-preview', state: 'ready', siteId: 'f7e19a84-28f7-41f7-978a-f3b4552a404d', siteName: 'playkcswh', origin: 'https://deploy-preview-1160--playkcswh.netlify.app' } };
  assert.equal(security.forPreview(config, binding, 1160, sha).apiOrigin, binding.apiOrigin);
  for (const patch of [{ apiOrigin: config.apiOrigin }, { apiOrigin: 'https://play.kcswh.pl' }, { sourceSha: 'b'.repeat(40) }, { prNumber: 1155 }, { netlify: { ...binding.netlify, siteId: 'other' } }, { netlify: { ...binding.netlify, context: 'production' } }]) {
    assert.throws(() => security.forPreview(config, { ...binding, ...patch }, 1160, sha));
  }
});

test('#1300 native Google sign-in: Production only, SHA-256 nonce pairing, cancel, no double call, no secrets in logs, WWW routing unchanged', async () => {
  const { readFile } = await import('node:fs/promises');
  const vm = await import('node:vm');
  const { webcrypto, createHash } = await import('node:crypto');
  const runtimeSource = await readFile(new URL('../mobile/poker/runtime.js', import.meta.url), 'utf8');
  const clientSource = await readFile(new URL('../js/auth/supabaseClient.js', import.meta.url), 'utf8');
  function boot(config, google, cryptoImpl = webcrypto) {
    const logs = [];
    const window = {
      MobilePokerSecurity: security, MOBILE_POKER_CONFIG: { ...config, sha: '12345678' }, KLog: { log(kind, data) { logs.push(JSON.stringify([kind, data])); } },
      crypto: cryptoImpl,
      Capacitor: { Plugins: { Browser: { open: async () => {}, close: async () => {} }, SystemBars: { hide: async () => {}, show: async () => {} },
        App: { addListener() {}, getLaunchUrl: async () => null }, PokerGoogleSignIn: google } },
      location: { pathname: '/account.html', replace() {} }, addEventListener() {}, dispatchEvent() {}
    };
    const document = { addEventListener() {}, getElementById: () => ({ textContent: '', hidden: true }) };
    vm.runInNewContext(runtimeSource, { window, document, URL, Event, TextEncoder, navigator: { onLine: true }, sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} }, setTimeout });
    return { window, logs };
  }
  const sha256Hex = value => createHash('sha256').update(value).digest('hex');
  const until = async check => { for (let i = 0; i < 100 && !check(); i++) await new Promise(resolve => setTimeout(resolve, 2)); assert.ok(check()); };

  // Production: Google gets only SHA-256(raw nonce); Supabase gets the raw nonce and the ID token.
  const seenNonces = [], idTokenCalls = [];
  let release;
  const google = { signIn: ({ nonce }) => { seenNonces.push(nonce); return new Promise(resolve => { release = () => resolve({ idToken: 'secret-id-token' }); }); }, clearCredential: async () => {} };
  const prod = boot(prodConfig, google);
  assert.equal(prod.window.MobilePoker.nativeGoogle, true);
  const client = { auth: { signInWithIdToken: async args => { idTokenCalls.push(args); return { data: { session: { user: { id: 'u1' } } } }; } } };
  const first = prod.window.MobilePoker.signInWithGoogle(client);
  for (let i = 0; i < 50 && !release; i++) await new Promise(resolve => setTimeout(resolve, 2));
  assert.equal(typeof release, 'function', 'native picker opened');
  await assert.rejects(prod.window.MobilePoker.signInWithGoogle(client), /google_in_progress/);
  release();
  await first;
  assert.equal(seenNonces.length, 1, 'no parallel native picker');
  assert.equal(idTokenCalls.length, 1);
  assert.equal(idTokenCalls[0].provider, 'google');
  assert.equal(idTokenCalls[0].token, 'secret-id-token');
  assert.match(idTokenCalls[0].nonce, /^[0-9a-f]{64}$/);
  assert.equal(seenNonces[0], sha256Hex(idTokenCalls[0].nonce), 'Google receives SHA-256 hex of the raw nonce');

  // Cancel and native failures stay retryable and never reach Supabase.
  for (const [code, expected] of [['canceled', /google_canceled/], ['no_credential', /google_unavailable/], ['failed', /google_failed/]]) {
    const failing = boot(prodConfig, { signIn: async () => { const e = new Error('native'); e.code = code; throw e; }, clearCredential: async () => {} });
    const calls = [];
    await assert.rejects(failing.window.MobilePoker.signInWithGoogle({ auth: { signInWithIdToken: async a => { calls.push(a); return {}; } } }), expected);
    assert.equal(calls.length, 0);
  }
  const rejected = boot(prodConfig, { signIn: async () => ({ idToken: 'secret-id-token' }), clearCredential: async () => {} });
  await assert.rejects(rejected.window.MobilePoker.signInWithGoogle({ auth: { signInWithIdToken: async () => ({ error: { message: 'secret-id-token invalid' } }) } }), /google_failed/);
  for (const line of [...prod.logs, ...rejected.logs]) {
    assert.doesNotMatch(line, /secret-id-token/);
    assert.doesNotMatch(line, new RegExp(idTokenCalls[0].nonce));
  }

  // Stage keeps browser OAuth: no native sign-in and no plugin call.
  let stageCalls = 0;
  const stage = boot(config, { signIn: async () => { stageCalls++; return { idToken: 'x' }; }, clearCredential: async () => {} });
  assert.equal(stage.window.MobilePoker.nativeGoogle, false);
  await assert.rejects(stage.window.MobilePoker.signInWithGoogle(client), /google_unavailable/);
  assert.equal(stageCalls, 0);

  // js/auth/supabaseClient.js routes to the native method only when MobilePoker.nativeGoogle is true.
  function loadAuth(mobilePoker) {
    const oauthCalls = [], idCalls = [], signOuts = [];
    const fakeClient = { auth: {
      signInWithOAuth: async args => { oauthCalls.push(args); return { data: { url: 'https://otbqfijerkieoxwpxjnm.supabase.co/auth/v1/authorize?provider=google' } }; },
      signInWithIdToken: async args => { idCalls.push(args); return { data: { session: {} } }; },
      signOut: async () => { signOuts.push(1); return {}; },
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }), getSession: async () => ({ data: { session: null } })
    } };
    const window = { SUPABASE_CONFIG: { SUPABASE_URL: 'https://otbqfijerkieoxwpxjnm.supabase.co', SUPABASE_ANON_KEY: 'anon', AUTH_GOOGLE_ENABLED: true },
      supabase: { createClient: () => fakeClient }, MobilePoker: mobilePoker, location: { origin: 'https://play.kcswh.pl', protocol: 'https:', assign() {} } };
    const document = { readyState: 'loading', addEventListener() {}, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [] };
    vm.runInNewContext(clientSource, { window, document, URL, fetch: async () => ({ ok: true, json: async () => ({ external: { google: true } }) }), setTimeout, console: { log() {}, warn() {}, error() {} } });
    return { auth: window.SupabaseAuth, client: fakeClient, oauthCalls, idCalls, signOuts };
  }
  let nativeArg = null, cleared = 0;
  const native = loadAuth({ nativeGoogle: true, signInWithGoogle: async c => { nativeArg = c; return { data: { session: {} } }; }, clearGoogleCredential: async () => { cleared++; return true; } });
  await native.auth.signInWithGoogle();
  assert.ok(nativeArg && nativeArg.auth, 'native method receives the shared Supabase client');
  assert.equal(native.oauthCalls.length, 0, 'no browser OAuth in the Production APK');
  const canceled = loadAuth({ nativeGoogle: true, signInWithGoogle: async () => { throw new Error('google_canceled'); } });
  await assert.rejects(canceled.auth.signInWithGoogle(), /auth_cancelled/, 'cancel reuses the Account page cancel message');
  await native.auth.signOut();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(native.signOuts.length, 1);
  assert.equal(cleared, 1, 'explicit sign-out clears the native Google account choice');
  const www = loadAuth(undefined);
  await www.auth.signInWithGoogle();
  assert.equal(www.oauthCalls.length, 1, 'WWW keeps browser OAuth');
  assert.equal(www.idCalls.length, 0);
  // GOOGLE-07: Supabase sign-out runs only after a running native exchange settles; its result reaches the caller.
  let settle;
  const ordering = loadAuth({ nativeGoogle: true, signInWithGoogle: async () => ({}), clearGoogleCredential: async () => true, googleSettled: () => new Promise(resolve => { settle = resolve; }) });
  const signOutError = { error: { message: 'network' } };
  ordering.client.auth.signOut = async () => { ordering.signOuts.push(1); return signOutError; };
  const orderingSignOut = ordering.auth.signOut();
  await new Promise(resolve => setTimeout(resolve, 10));
  assert.equal(ordering.signOuts.length, 0, 'Supabase sign-out waits for the exchange');
  settle(true);
  assert.equal(await orderingSignOut, signOutError, 'the caller receives the Supabase sign-out result unchanged');
  assert.equal(ordering.signOuts.length, 1);
  ordering.client.auth.signOut = async () => { throw new Error('offline'); };
  const previousSettle = settle;
  const rejectedSignOut = ordering.auth.signOut();
  await until(() => settle !== previousSettle);
  settle(true);
  await assert.rejects(rejectedSignOut, /offline/, 'a rejected Supabase sign-out reaches the caller');
  // GOOGLE-03: nativeGoogle without the native method never falls back to the browser callback.
  const broken = loadAuth({ nativeGoogle: true });
  await assert.rejects(broken.auth.signInWithGoogle(), /google_unavailable/);
  assert.equal(broken.oauthCalls.length, 0);

  // GOOGLE-01a: sign-out while the picker is open discards its result.
  let openPicker;
  const pickerBoot = boot(prodConfig, { signIn: () => new Promise(resolve => { openPicker = resolve; }), clearCredential: async () => {} });
  const pickerExchange = [];
  const pickerAttempt = pickerBoot.window.MobilePoker.signInWithGoogle({ auth: { signInWithIdToken: async a => { pickerExchange.push(a); return { data: { session: {} } }; }, signOut: async () => ({}) } });
  await until(() => openPicker);
  await pickerBoot.window.MobilePoker.clearGoogleCredential();
  openPicker({ idToken: 'secret-id-token' });
  await assert.rejects(pickerAttempt, /google_canceled/);
  assert.equal(pickerExchange.length, 0);
  // GOOGLE-11: a picker that returns after the sign-out's clear finished triggers another clear; the next sign-in waits.
  let resolvePicker11; const clears11 = []; let picker11 = 0;
  const boot11 = boot(prodConfig, { signIn: () => { picker11++; return picker11 === 1 ? new Promise(resolve => { resolvePicker11 = resolve; }) : Promise.resolve({ idToken: 'secret-id-token' }); }, clearCredential: () => new Promise(resolve => { clears11.push(resolve); }) });
  const attempt11 = boot11.window.MobilePoker.signInWithGoogle({ auth: { signInWithIdToken: async () => ({ data: { session: {} } }) } });
  await until(() => resolvePicker11);
  const firstClear11 = boot11.window.MobilePoker.clearGoogleCredential();
  await until(() => clears11.length === 1);
  clears11[0]();
  await firstClear11;
  resolvePicker11({ idToken: 'secret-id-token' });
  await assert.rejects(attempt11, /google_canceled/);
  await until(() => clears11.length === 2);
  const next11 = boot11.window.MobilePoker.signInWithGoogle({ auth: { signInWithIdToken: async () => ({ data: { session: {} } }) } });
  await new Promise(resolve => setTimeout(resolve, 10));
  assert.equal(picker11, 1, 'next sign-in waits for the clear after the late account choice');
  clears11[1]();
  await next11;
  assert.equal(picker11, 2);
  // GOOGLE-12: the same holds when the invalidated picker ends with an error instead of a result.
  let rejectPicker12; const clears12 = []; let picker12 = 0;
  const boot12 = boot(prodConfig, { signIn: () => { picker12++; return picker12 === 1 ? new Promise((_, reject) => { rejectPicker12 = reject; }) : Promise.resolve({ idToken: 'secret-id-token' }); }, clearCredential: () => new Promise(resolve => { clears12.push(resolve); }) });
  const attempt12 = boot12.window.MobilePoker.signInWithGoogle({ auth: { signInWithIdToken: async () => ({ data: { session: {} } }) } });
  await until(() => rejectPicker12);
  const firstClear12 = boot12.window.MobilePoker.clearGoogleCredential();
  await until(() => clears12.length === 1);
  clears12[0]();
  await firstClear12;
  rejectPicker12(Object.assign(new Error('native'), { code: 'failed' }));
  await assert.rejects(attempt12, /google_canceled/);
  await until(() => clears12.length === 2);
  const next12 = boot12.window.MobilePoker.signInWithGoogle({ auth: { signInWithIdToken: async () => ({ data: { session: {} } }) } });
  await new Promise(resolve => setTimeout(resolve, 10));
  assert.equal(picker12, 1, 'next sign-in waits for the clear after the late picker error');
  clears12[1]();
  await next12;
  assert.equal(picker12, 2);
  // GOOGLE-09: a sign-out queued as the very next microtask after the picker resolves still prevents the exchange.
  let resolvePicker09; const exchange09 = [];
  const boot09 = boot(prodConfig, { signIn: () => new Promise(resolve => { resolvePicker09 = resolve; }), clearCredential: async () => {} });
  const attempt09 = boot09.window.MobilePoker.signInWithGoogle({ auth: { signInWithIdToken: async a => { exchange09.push(a); return { data: { session: {} } }; }, signOut: async () => ({}) } });
  await until(() => resolvePicker09);
  resolvePicker09({ idToken: 'secret-id-token' });
  // Two microtasks later lands exactly between the post-picker check and the queued exchange (Node/V8 job order;
  // the picker promise comes from another realm). The previous code sent the token in this window.
  queueMicrotask(() => queueMicrotask(() => { boot09.window.MobilePoker.clearGoogleCredential(); }));
  await assert.rejects(attempt09, /google_canceled/);
  assert.equal(exchange09.length, 0, 'no token reaches Supabase after the sign-out');
  // GOOGLE-01b: sign-out during the token exchange ends with a final Supabase sign-out.
  let finishExchange; const lateSignOuts = [];
  const exchangeBoot = boot(prodConfig, { signIn: async () => ({ idToken: 'secret-id-token' }), clearCredential: async () => {} });
  const exchangeAttempt = exchangeBoot.window.MobilePoker.signInWithGoogle({ auth: {
    signInWithIdToken: () => new Promise(resolve => { finishExchange = () => resolve({ data: { session: {} } }); }),
    signOut: async () => { lateSignOuts.push(1); return {}; } } });
  await until(() => finishExchange);
  await exchangeBoot.window.MobilePoker.clearGoogleCredential();
  let settled = false;
  exchangeBoot.window.MobilePoker.googleSettled().then(() => { settled = true; });
  await new Promise(resolve => setTimeout(resolve, 10));
  assert.equal(settled, false, 'a sign-out waits for the running ID-token exchange');
  finishExchange();
  await assert.rejects(exchangeAttempt, /google_canceled/);
  await until(() => settled);
  assert.equal(lateSignOuts.length, 0, 'the user sign-out (not the runtime) removes the exchanged session');
  // GOOGLE-04/08: a sign-out while the nonce digest is still running never opens the picker.
  let releaseDigest, digestStarted = false, hashingPicker = 0;
  const slowCrypto = { getRandomValues: a => webcrypto.getRandomValues(a), subtle: { digest: (alg, data) => { digestStarted = true; return new Promise(resolve => { releaseDigest = () => resolve(webcrypto.subtle.digest(alg, data)); }); } } };
  const hashingBoot = boot(prodConfig, { signIn: async () => { hashingPicker++; return { idToken: 'secret-id-token' }; }, clearCredential: async () => {} }, slowCrypto);
  const hashingAttempt = hashingBoot.window.MobilePoker.signInWithGoogle({ auth: { signInWithIdToken: async () => ({ data: { session: {} } }) } });
  await until(() => digestStarted);
  await hashingBoot.window.MobilePoker.clearGoogleCredential();
  releaseDigest();
  await assert.rejects(hashingAttempt, /google_canceled/);
  assert.equal(hashingPicker, 0);
  // GOOGLE-02: the next native sign-in waits until the credential-state clear has finished.
  let finishClear; let pickerCalls = 0;
  const clearBoot = boot(prodConfig, { signIn: async () => { pickerCalls++; return { idToken: 'secret-id-token' }; }, clearCredential: () => new Promise(resolve => { finishClear = resolve; }) });
  clearBoot.window.MobilePoker.clearGoogleCredential();
  const afterClear = clearBoot.window.MobilePoker.signInWithGoogle({ auth: { signInWithIdToken: async () => ({ data: { session: {} } }) } });
  await until(() => finishClear);
  await new Promise(resolve => setTimeout(resolve, 10));
  assert.equal(pickerCalls, 0, 'picker stays closed while the previous account is being cleared');
  finishClear();
  await afterClear;
  assert.equal(pickerCalls, 1);
  // GOOGLE-05: two sign-outs chain their clears; the next sign-in waits for both.
  const clears = []; let chainPicker = 0;
  const chainBoot = boot(prodConfig, { signIn: async () => { chainPicker++; return { idToken: 'secret-id-token' }; }, clearCredential: () => new Promise(resolve => { clears.push(resolve); }) });
  chainBoot.window.MobilePoker.clearGoogleCredential();
  chainBoot.window.MobilePoker.clearGoogleCredential();
  const chained = chainBoot.window.MobilePoker.signInWithGoogle({ auth: { signInWithIdToken: async () => ({ data: { session: {} } }) } });
  await until(() => clears.length === 1);
  clears[0]();
  await until(() => clears.length === 2);
  await new Promise(resolve => setTimeout(resolve, 10));
  assert.equal(chainPicker, 0, 'second clear still pending');
  clears[1]();
  await chained;
  assert.equal(chainPicker, 1);

  // #1427 T016: takeGoogleIdToken returns the token from the last successful sign-in once, clears on sign-out,
  // and googleIdTokenProof runs the picker with a fresh nonce without a Supabase exchange.
  let proofTokenCount = 0;
  const proofNonces = [];
  const tokenBoot = boot(prodConfig, {
    signIn: async ({ nonce }) => {
      proofNonces.push(nonce);
      proofTokenCount += 1;
      return { idToken: `id-token-${proofTokenCount}` };
    },
    clearCredential: async () => {},
  });
  const exchangeCalls = [];
  const tokenClient = {
    auth: {
      signInWithIdToken: async (args) => {
        exchangeCalls.push(args);
        return { data: { session: { user: { id: 'u1' } } } };
      },
    },
  };
  assert.equal(tokenBoot.window.MobilePoker.takeGoogleIdToken(), null);
  await tokenBoot.window.MobilePoker.signInWithGoogle(tokenClient);
  assert.equal(tokenBoot.window.MobilePoker.takeGoogleIdToken(), 'id-token-1');
  assert.equal(tokenBoot.window.MobilePoker.takeGoogleIdToken(), null, 'takeGoogleIdToken is one-shot');

  await tokenBoot.window.MobilePoker.signInWithGoogle(tokenClient);
  await tokenBoot.window.MobilePoker.clearGoogleCredential();
  assert.equal(tokenBoot.window.MobilePoker.takeGoogleIdToken(), null, 'clearGoogleCredential clears the cached ID token');

  const exchangesBeforeProof = exchangeCalls.length;
  const proof = await tokenBoot.window.MobilePoker.googleIdTokenProof();
  assert.equal(proof, 'id-token-3');
  assert.equal(exchangeCalls.length, exchangesBeforeProof, 'googleIdTokenProof makes no Supabase exchange');
  assert.equal(tokenBoot.window.MobilePoker.takeGoogleIdToken(), null, 'googleIdTokenProof does not populate takeGoogleIdToken');
  assert.equal(new Set(proofNonces).size, 3, 'each picker call uses a fresh nonce');

  const stageProofBoot = boot(config, { signIn: async () => ({ idToken: 'x' }), clearCredential: async () => {} });
  await assert.rejects(stageProofBoot.window.MobilePoker.googleIdTokenProof(), /google_unavailable/);
});

test('JS diagnostics forwards only bounded categories and local source coordinates', async () => {
  const { runInNewContext } = await import('node:vm');
  const events = {};
  const reports = [];
  const window = {
    location: { origin: 'https://localhost', pathname: '/poker/offline/play.html' },
    addEventListener(name, listener) { events[name] = listener; },
    Capacitor: { Plugins: { PokerDiagnostics: { report(payload) {
      reports.push({ ...payload });
      events.unhandledrejection({ reason: 'nested private detail' });
      return Promise.reject(new Error('bridge unavailable'));
    } } } },
  };
  runInNewContext(readFileSync(new URL('../mobile/poker/diagnostics.js', import.meta.url), 'utf8'), { window, URL });
  events.error({ filename: 'https://other.test/private.js', lineno: 2 });
  events.error({ filename: 'https://localhost/path/runtime.js?token=private', lineno: 23, message: 'private' });
  await new Promise(setImmediate);
  events.error({ filename: 'https://localhost/account.html#private', lineno: 9 });
  await new Promise(setImmediate);
  events.unhandledrejection({ reason: 'private' });
  await new Promise(setImmediate);
  assert.deepEqual(reports, [
    { code: 'js_uncaught', stage: 'offline', js_file: 'runtime.js', js_line: 23 },
    { code: 'js_uncaught', stage: 'offline', js_line: 9 },
    { code: 'js_unhandled_rejection', stage: 'offline' },
  ]);
});

test('JS diagnostics exposes PokerDiagnosticsQa only on Stage (stripped in Production) and forwards consent/fault calls', async () => {
  const { runInNewContext } = await import('node:vm');
  const diagnosticsSrc = readFileSync(new URL('../mobile/poker/diagnostics.js', import.meta.url), 'utf8');
  const boot = (src, channel) => {
    const docEvents = {};
    const calls = [];
    const window = {
      location: { origin: 'https://localhost', pathname: '/account.html' },
      addEventListener() {},
      document: { addEventListener(name, fn) { docEvents[name] = fn; } },
      Capacitor: {
        Plugins: {
          PokerDiagnostics: {
            async setConsent(payload) { calls.push(['setConsent', { ...payload }]); return { eligible: true, state: 'granted', firebaseInitialized: true }; },
            async getConsent() { calls.push(['getConsent']); return { eligible: true, state: 'granted', firebaseInitialized: true }; },
            async setQaFault(payload) { calls.push(['setQaFault', { ...payload }]); },
            async setRunMarker(payload) { calls.push(['setRunMarker', { ...payload }]); },
          },
        },
      },
    };
    runInNewContext(src, { window, URL });
    assert.equal(window.PokerDiagnosticsQa, undefined, 'QA hook stays absent before config loads');
    window.MobilePokerSecurity = { bind: () => ({ channel }) };
    window.MOBILE_POKER_CONFIG = {};
    if (docEvents.DOMContentLoaded) docEvents.DOMContentLoaded();
    return { window, calls };
  };

  const stage = boot(diagnosticsSrc, 'stage');
  assert.ok(stage.window.PokerDiagnosticsQa);
  assert.deepEqual(await stage.window.PokerDiagnosticsQa.setConsent(true), { eligible: true, state: 'granted', firebaseInitialized: true });
  assert.deepEqual(await stage.window.PokerDiagnosticsQa.setConsent({ granted: false }), { eligible: true, state: 'granted', firebaseInitialized: true });
  assert.deepEqual(await stage.window.PokerDiagnosticsQa.getConsent(), { eligible: true, state: 'granted', firebaseInitialized: true });
  await stage.window.PokerDiagnosticsQa.setFault('crash_after_cutoff');
  await stage.window.PokerDiagnosticsQa.clearFaults();
  await stage.window.PokerDiagnosticsQa.setRunMarker('47067673597-core');
  assert.deepEqual(stage.calls, [
    ['setConsent', { granted: true }],
    ['setConsent', { granted: false }],
    ['getConsent'],
    ['setQaFault', { fault: 'crash_after_cutoff', enabled: true }],
    ['setQaFault', { fault: 'clear', enabled: false }],
    ['setRunMarker', { marker: '47067673597-core' }],
  ]);

  const prod = boot(diagnosticsSrc, 'production');
  assert.equal(prod.window.PokerDiagnosticsQa, undefined, 'QA hook stays absent on Production');

  const stripped = diagnosticsSrc.replace(/\n?\s*\/\* STAGE_QA_START \*\/[\s\S]*?\/\* STAGE_QA_END \*\//g, '');
  assert.equal(stripped.includes('PokerDiagnosticsQa'), false, 'Production package strips Stage QA block');
  assert.equal(stripped.includes('setRunMarker'), false, 'Production package strips setRunMarker');
  const strippedBoot = boot(stripped, 'production');
  assert.equal(strippedBoot.window.PokerDiagnosticsQa, undefined);
});

test('JS diagnostics consent UI: consent screen, Account toggle in #privacyRowCrash, saveFailed note, and non-dismissable withdrawal progress', async () => {
  const { runInNewContext } = await import('node:vm');
  const diagnosticsSrc = readFileSync(new URL('../mobile/poker/diagnostics.js', import.meta.url), 'utf8');
  const i18nSrc = readFileSync(new URL('../js/i18n.js', import.meta.url), 'utf8');

  function makeElement(tag, ownerDoc) {
    const listeners = {};
    const attrs = {};
    const el = {
      tagName: tag.toUpperCase(),
      id: '',
      className: '',
      type: '',
      textContent: '',
      hidden: false,
      disabled: false,
      checked: false,
      open: false,
      returnValue: '',
      dataset: {},
      children: [],
      isConnected: false,
      style: {},
      setAttribute(name, val) {
        attrs[name] = String(val);
        if (name === 'id') el.id = String(val);
      },
      getAttribute(name) { return Object.prototype.hasOwnProperty.call(attrs, name) ? attrs[name] : null; },
      appendChild(child) {
        el.children.push(child);
        child.parentNode = el;
        if (el === ownerDoc.body || el.isConnected) markConnected(child, true);
        if (child.id) ownerDoc._byId.set(child.id, child);
        return child;
      },
      addEventListener(name, fn) { (listeners[name] = listeners[name] || []).push(fn); },
      dispatchEvent(event) {
        let notPrevented = true;
        const wrapped = Object.assign({
          defaultPrevented: false,
          preventDefault() { this.defaultPrevented = true; notPrevented = false; },
        }, event);
        for (const fn of listeners[wrapped.type] || []) fn.call(el, wrapped);
        return notPrevented && !wrapped.defaultPrevented;
      },
      click() { el.dispatchEvent({ type: 'click', target: el }); },
      focus() { ownerDoc.activeElement = el; },
      showModal() { el.open = true; },
      close(val) {
        el.open = false;
        if (val !== undefined) el.returnValue = String(val);
        el.dispatchEvent({ type: 'close' });
      },
      querySelector() { return null; },
      querySelectorAll() { return []; },
    };
    function markConnected(node, val) {
      node.isConnected = val;
      if (node.id) ownerDoc._byId.set(node.id, node);
      for (const ch of node.children || []) markConnected(ch, val);
    }
    return el;
  }

  function createHarness({ pathname, lang = 'en', consentState, setConsentImpl, analytics, storage, localMap, fetchImpl, supabaseClient, arcadeApi = true, includePrivacyRow = true }) {
    const store = storage || new Map();
    const localStore = localMap || new Map([['lang', lang]]);
    const navTargets = [];
    const docListeners = {};
    const byId = new Map();
    const document = {
      readyState: 'loading',
      documentElement: { lang },
      activeElement: null,
      _byId: byId,
      createElement: (tag) => makeElement(tag, document),
      createTextNode: (text) => ({ nodeType: 3, textContent: text, children: [] }),
      getElementById: (id) => byId.get(id) || null,
      querySelector: (sel) => (sel === 'dialog[open]' ? [...byId.values()].find(e => e.tagName === 'DIALOG' && e.open) || null : null),
      querySelectorAll: () => [],
      addEventListener: (name, fn) => { (docListeners[name] = docListeners[name] || []).push(fn); },
      dispatchEvent: (event) => { for (const fn of docListeners[event.type] || []) fn(event); },
      body: null,
    };
    document.body = makeElement('body', document);
    document.body.isConnected = true;
    if (pathname === '/account.html') {
      if (includePrivacyRow) {
        const crashHost = makeElement('div', document);
        crashHost.id = 'privacyRowCrash';
        crashHost.hidden = true;
        document.body.appendChild(crashHost);
      }
      const more = makeElement('section', document);
      more.id = 'accountMore';
      document.body.appendChild(more);
    }

    const calls = [];
    const sessionStorage = {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => { store.set(k, String(v)); },
    };
    const localStorage = {
      getItem: (k) => (localStore.has(k) ? localStore.get(k) : null),
      setItem: (k, v) => { localStore.set(k, String(v)); },
      removeItem: (k) => { localStore.delete(k); },
    };
    const window = {
      location: {
        origin: 'https://localhost',
        pathname,
        search: '',
        href: 'https://localhost' + pathname,
        assign(target) { navTargets.push(target); this.href = target; },
      },
      navigator: { language: lang },
      localStorage,
      sessionStorage,
      document,
      setTimeout,
      clearTimeout,
      addEventListener() {},
      ArcadeApi: arcadeApi ? { url: (p) => 'https://api.stage.test' + p } : undefined,
      supabaseClient,
      fetch: fetchImpl,
      Capacitor: {
        Plugins: {
          PokerAnalytics: analytics,
          PokerDiagnostics: {
            async getConsent() { return { ...consentState }; },
            async setConsent(payload) {
              calls.push({ ...payload });
              if (setConsentImpl) return setConsentImpl(payload);
              return { eligible: true, state: payload.granted ? 'granted' : 'denied', version: 1, firebaseInitialized: !!payload.granted, saveFailed: false, restarting: false };
            },
          },
        },
      },
    };
    runInNewContext(i18nSrc, {
      window,
      document,
      location: window.location,
      navigator: window.navigator,
      localStorage: window.localStorage,
      URL,
      URLSearchParams,
      CustomEvent: class { constructor(type, opts) { this.type = type; this.detail = opts?.detail; } },
      history: { replaceState() {} },
    });
    runInNewContext(diagnosticsSrc, { window, URL, URLSearchParams, AbortController, setTimeout, clearTimeout });
    document.readyState = 'interactive';
    for (const fn of docListeners.DOMContentLoaded || []) fn();
    return { window, document, calls, store, localStore, navTargets };
  }

  const flush = async () => {
    for (let i = 0; i < 6; i += 1) await new Promise(setImmediate);
  };

  // The analytics grant is native and independent of existing crash and photo consent.
  const analyticsCalls = [];
  let analyticsState = 'unset';
  const analytics = {
    async getConsent() { return { granted: analyticsState === 'granted', state: analyticsState }; },
    async setConsent({ granted }) {
      analyticsCalls.push(granted);
      analyticsState = granted ? 'granted' : 'denied';
      return this.getConsent();
    },
  };
  const existing = new Map([['arcade.consentScreen.v1', 'done']]);
  // Upgrading after a refusal must not re-prompt or create an analytics choice.
  const refused = { analytics, localMap: existing, consentState: { eligible: true, state: 'denied' } };
  const quietUpgrade = createHarness({ ...refused, pathname: '/poker/index.html' });
  await flush();
  assert.equal(quietUpgrade.window.PokerAnalyticsAllowed, false);
  assert.equal(quietUpgrade.document.getElementById('diagnosticsConsentDialog'), null);
  assert.deepEqual(analyticsCalls, []);
  const accountAfterRefusal = createHarness({ ...refused, pathname: '/account.html' });
  await flush();
  const manual = accountAfterRefusal.document.getElementById('consentAnalytics');
  assert.equal(manual.checked, false);
  manual.checked = true;
  manual.dispatchEvent({ type: 'change' });
  await flush();
  assert.equal(accountAfterRefusal.window.PokerAnalyticsAllowed, true);
  assert.deepEqual(accountAfterRefusal.calls, []);
  assert.deepEqual(analyticsCalls, [true]);

  analyticsState = 'unset';
  analyticsCalls.length = 0;
  const upgrade = createHarness({ pathname: '/poker/index.html', analytics, localMap: existing, consentState: { eligible: true, state: 'granted' } });
  await flush();
  assert.equal(upgrade.window.PokerAnalyticsAllowed, false);
  assert.equal(upgrade.document.getElementById('consentAnalytics').checked, false);
  upgrade.document.getElementById('consentAcceptAll').click();
  await flush();
  assert.equal(upgrade.window.PokerAnalyticsAllowed, true);
  assert.deepEqual(upgrade.calls, [], 'upgrade never rewrites crash consent');
  assert.equal(existing.has('arcade.photoConsent.v1'), false);

  const table = createHarness({ pathname: '/poker/table-v2.html', analytics });
  assert.equal(table.window.PokerAnalyticsAllowed, false, 'no event before native confirmation');
  await flush();
  assert.equal(table.window.PokerAnalyticsAllowed, true);
  const settings = createHarness({ pathname: '/account.html', analytics, consentState: { eligible: false } });
  await flush();
  const analyticsToggle = settings.document.getElementById('consentAnalytics');
  analyticsToggle.checked = false;
  analyticsToggle.dispatchEvent({ type: 'change' });
  assert.equal(settings.window.PokerAnalyticsAllowed, false, 'withdrawal cuts off events immediately');
  await flush();
  assert.deepEqual(analyticsCalls, [true, false]);
  assert.deepEqual(settings.calls, []);
  const afterRevoke = createHarness({ pathname: '/poker/index.html', analytics, localMap: existing });
  await flush();
  assert.equal(afterRevoke.window.PokerAnalyticsAllowed, false);
  assert.equal(afterRevoke.document.getElementById('diagnosticsConsentDialog'), null);

  const optIn = createHarness({ pathname: '/poker/index.html', analytics, consentState: { eligible: true, state: 'unset' } });
  await flush();
  optIn.document.getElementById('consentAnalytics').checked = true;
  optIn.document.getElementById('consentSave').click();
  await flush();
  assert.deepEqual(optIn.calls, [{ granted: false }]);
  assert.equal(optIn.window.PokerAnalyticsAllowed, true);
  const reject = createHarness({ pathname: '/poker/index.html', analytics, consentState: { eligible: true, state: 'granted' },
    setConsentImpl: async () => { throw new Error('crash_save_failed'); } });
  await flush();
  reject.document.getElementById('consentRejectAll').click();
  assert.equal(reject.window.PokerAnalyticsAllowed, false);
  await flush();
  assert.equal(analyticsState, 'denied', 'crash consent failure cannot prevent analytics withdrawal');
  const failed = createHarness({ pathname: '/poker/index.html', analytics: {
    async getConsent() { return { granted: false, state: 'unset' }; },
    async setConsent() { throw new Error('failed'); },
  } });
  await flush();
  failed.document.getElementById('consentAcceptAll').click();
  await flush();
  assert.equal(failed.window.PokerAnalyticsAllowed, false);
  assert.equal(failed.localStore.has('arcade.consentScreen.v1'), false);

  // 1. Consent screen shown on /poker/index.html when unfinished, once per cold start; Back/Privacy/Escape leave choices unset.
  const sharedStorage = new Map();
  const lobby = createHarness({
    pathname: '/poker/index.html',
    lang: 'pl',
    consentState: { eligible: true, state: 'unset', version: 1, firebaseInitialized: false, saveFailed: false },
    storage: sharedStorage,
    fetchImpl: async () => ({ status: 200, json: async () => ({ noticeVersion: '2026-11-21-g4', scope: 'web-leaderboard-poker-signed-in', importEnabled: true }) }),
  });
  await flush();
  const dialog = lobby.document.getElementById('diagnosticsConsentDialog');
  assert.ok(dialog && dialog.open, 'consent screen opens on Lobby when unfinished');
  assert.equal(lobby.document.getElementById('consentAcceptAll').textContent, 'Akceptuj wszystko');
  assert.equal(lobby.document.getElementById('consentRejectAll').textContent, 'Odrzuć wszystko');
  assert.equal(lobby.document.getElementById('consentSave').textContent, 'Zapisz wybory');
  assert.equal(lobby.document.getElementById('consentAcceptAll').className, lobby.document.getElementById('consentRejectAll').className, 'buttons have equal visual weight');
  assert.equal(lobby.document.getElementById('consentSave').className, lobby.document.getElementById('consentRejectAll').className, 'save button has equal visual weight');
  assert.equal(lobby.document.getElementById('diagnosticsPromptPrivacy').getAttribute('href'), '/legal/privacy.pl.html');
  assert.equal(lobby.document.getElementById('consentCrash').checked, false);
  assert.equal(lobby.document.getElementById('consentPhoto').checked, false);

  // Privacy link does not markPrompted.
  lobby.document.getElementById('diagnosticsPromptPrivacy').click();
  assert.equal(sharedStorage.get('mobilePokerDiagnosticsPrompted'), undefined, 'Privacy link does not call markPrompted');

  // Dismiss via cancel (Android Back) -> marks prompted only; no setConsent, no photoConsent, no consentScreen.
  assert.equal(dialog.dispatchEvent({ type: 'cancel' }), true);
  dialog.close();
  assert.equal(sharedStorage.get('mobilePokerDiagnosticsPrompted'), '1', 'Back marks session prompted');
  assert.equal(lobby.calls.length, 0, 'Back/close leaves crash consent unset');
  assert.equal(lobby.localStore.get('arcade.photoConsent.v1'), undefined);
  assert.equal(lobby.localStore.get('arcade.consentScreen.v1'), undefined);

  // Same cold start navigating to Offline does not re-prompt.
  const offlineSecond = createHarness({
    pathname: '/poker/offline/play.html',
    consentState: { eligible: true, state: 'unset', version: 1, firebaseInitialized: false, saveFailed: false },
    storage: sharedStorage,
  });
  await flush();
  assert.equal(offlineSecond.document.getElementById('diagnosticsConsentDialog'), null, 'screen shown at most once per cold start');

  // 2. Offline entry opened first on a fresh cold start DOES show crash row (no photo row), and setConsent failure stops save.
  const offlineLocal = new Map([['lang', 'en']]);
  const offlineFirst = createHarness({
    pathname: '/poker/offline/play.html',
    lang: 'en',
    localMap: offlineLocal,
    arcadeApi: false,
    consentState: { eligible: true, state: 'unset', version: 1, firebaseInitialized: false, saveFailed: false },
    setConsentImpl: async () => { throw new Error('persist_failed'); },
  });
  await flush();
  const offlineDialog = offlineFirst.document.getElementById('diagnosticsConsentDialog');
  assert.ok(offlineDialog && offlineDialog.open, 'Offline entry shows screen if opened first');
  assert.equal(offlineFirst.document.getElementById('consentPhoto'), null, 'no photo row when loadPhotoNotice returns null');
  offlineFirst.document.getElementById('consentAcceptAll').click();
  await flush();
  assert.equal(offlineDialog.open, true, 'dialog stays open when setConsent fails');
  assert.equal(offlineFirst.document.getElementById('diagnosticsPromptError').hidden, false);
  assert.equal(offlineFirst.document.getElementById('diagnosticsPromptError').textContent, 'Could not save your choice. Try again.');
  assert.equal(offlineLocal.get('arcade.consentScreen.v1'), undefined);

  // 3. Ineligible build + null photo notice shows neither screen nor Account toggle.
  const ineligibleLobby = createHarness({
    pathname: '/poker/index.html',
    consentState: { eligible: false, state: 'unset', version: 1, firebaseInitialized: false, saveFailed: false },
    fetchImpl: async () => ({ status: 404, json: async () => ({ error: 'not_found' }) }),
  });
  await flush();
  assert.equal(ineligibleLobby.document.getElementById('diagnosticsConsentDialog'), null);
  const ineligibleAccount = createHarness({
    pathname: '/account.html',
    consentState: { eligible: false, state: 'unset', version: 1, firebaseInitialized: false, saveFailed: false },
  });
  await flush();
  assert.equal(ineligibleAccount.document.getElementById('diagnosticsConsentSetting'), null);

  // 4. Account toggle mounts in #privacyRowCrash (unhidden), with fallback to #accountMore; keeps saveFailed note & withdrawal dialogs.
  const accountFailedSave = createHarness({
    pathname: '/account.html',
    lang: 'pl',
    consentState: { eligible: true, state: 'denied', version: 1, firebaseInitialized: false, saveFailed: true },
  });
  await flush();
  assert.equal(accountFailedSave.document.getElementById('privacyRowCrash').hidden, false, '#privacyRowCrash is unhidden');
  assert.equal(accountFailedSave.document.getElementById('diagnosticsConsentSetting').parentNode, accountFailedSave.document.getElementById('privacyRowCrash'));
  assert.equal(accountFailedSave.document.getElementById('diagnosticsConsentToggle').checked, false);
  assert.equal(accountFailedSave.document.getElementById('diagnosticsConsentNote').hidden, false);

  const accountFallback = createHarness({
    pathname: '/account.html',
    lang: 'en',
    includePrivacyRow: false,
    consentState: { eligible: true, state: 'denied', version: 1, firebaseInitialized: false, saveFailed: false },
  });
  await flush();
  assert.equal(accountFallback.document.getElementById('diagnosticsConsentSetting').parentNode, accountFallback.document.getElementById('accountMore'), 'falls back to #accountMore');

  const accountGranted = createHarness({
    pathname: '/account.html',
    lang: 'pl',
    consentState: { eligible: true, state: 'granted', version: 1, firebaseInitialized: true, saveFailed: false },
    setConsentImpl: async (payload) => ({ eligible: true, state: 'denied', version: 1, firebaseInitialized: true, saveFailed: false, restarting: !payload.granted }),
  });
  await flush();
  const toggle = accountGranted.document.getElementById('diagnosticsConsentToggle');
  assert.equal(toggle.checked, true);
  toggle.checked = false;
  toggle.dispatchEvent({ type: 'change' });
  const withdrawDialog = accountGranted.document.getElementById('diagnosticsWithdrawDialog');
  assert.ok(withdrawDialog && withdrawDialog.open, 'turning off opens confirmation dialog first');
  assert.equal(accountGranted.calls.length, 0, 'withdrawal does not start before confirmation');

  // Confirm withdrawal -> opens non-dismissable "Wyłączanie raportów…" progress dialog.
  accountGranted.document.getElementById('diagnosticsWithdrawConfirm').click();
  await flush();
  assert.deepEqual(accountGranted.calls, [{ granted: false }]);
  const progressDialog = accountGranted.document.getElementById('diagnosticsProgressDialog');
  assert.ok(progressDialog && progressDialog.open, 'progress dialog opens on confirm');
  assert.equal(accountGranted.document.getElementById('diagnosticsProgressTitle').textContent, 'Wyłączanie raportów…');
  assert.equal(progressDialog.dispatchEvent({ type: 'cancel' }), false, 'progress dialog prevents Android Back / cancel');
  assert.equal(progressDialog.open, true);

  // 5. T004 consent screen matrix: Accept all, Reject all, Save, skip rules, setConsent failure atomicity, guest vs signed-in.
  // 5a. Guest Accept all (g4) writes pending granted + completion, calls setConsent once, and suppresses next lobby show.
  const guestAcceptMap = new Map([['lang', 'en']]);
  const guestAccept = createHarness({
    pathname: '/poker/index.html',
    localMap: guestAcceptMap,
    consentState: { eligible: true, state: 'unset', version: 1 },
    fetchImpl: async () => ({ status: 200, json: async () => ({ noticeVersion: '2026-11-21-g4', scope: 'web-leaderboard-poker-signed-in', importEnabled: true }) }),
  });
  await flush();
  guestAccept.document.getElementById('consentAcceptAll').click();
  await flush();
  assert.deepEqual(guestAccept.calls, [{ granted: true }]);
  assert.deepEqual(JSON.parse(guestAcceptMap.get('arcade.photoConsent.v1')), {
    decision: 'granted',
    noticeVersion: '2026-11-21-g4',
    scope: 'web-leaderboard-poker-signed-in',
  });
  assert.equal(guestAcceptMap.get('arcade.consentScreen.v1'), 'done');
  assert.deepEqual(guestAccept.navTargets, []);

  const afterDone = createHarness({
    pathname: '/poker/index.html',
    localMap: guestAcceptMap,
    consentState: { eligible: true, state: 'unset', version: 1 },
  });
  await flush();
  assert.equal(afterDone.document.getElementById('diagnosticsConsentDialog'), null, 'completed screen does not return');

  // 5b. Guest Reject all (g2) writes declined without scope; Save on unset always calls setConsent({granted:false}).
  const guestRejectMap = new Map([['lang', 'en']]);
  const guestReject = createHarness({
    pathname: '/poker/index.html',
    localMap: guestRejectMap,
    consentState: { eligible: true, state: 'unset', version: 1 },
    fetchImpl: async () => ({ status: 200, json: async () => ({ noticeVersion: '2026-11-17-g2', importEnabled: true }) }),
  });
  await flush();
  guestReject.document.getElementById('consentRejectAll').click();
  await flush();
  assert.deepEqual(guestReject.calls, [{ granted: false }]);
  assert.deepEqual(JSON.parse(guestRejectMap.get('arcade.photoConsent.v1')), {
    decision: 'declined',
    noticeVersion: '2026-11-17-g2',
  });
  assert.equal(guestRejectMap.get('arcade.consentScreen.v1'), 'done');

  const unsetSaveMap = new Map([['lang', 'en']]);
  const unsetSave = createHarness({
    pathname: '/poker/index.html',
    localMap: unsetSaveMap,
    consentState: { eligible: true, state: 'unset', version: 1 },
    fetchImpl: async () => ({ status: 200, json: async () => ({ noticeVersion: '2026-11-17-g2', importEnabled: true }) }),
  });
  await flush();
  unsetSave.document.getElementById('consentSave').click();
  await flush();
  assert.deepEqual(unsetSave.calls, [{ granted: false }], 'unset always calls setConsent even when switch stays off');

  // 5c. Stored state equal to choice skips setConsent; failure writes nothing else.
  const grantedSkipMap = new Map([['lang', 'en']]);
  const grantedSkip = createHarness({
    pathname: '/poker/index.html',
    localMap: grantedSkipMap,
    consentState: { eligible: true, state: 'granted', version: 1 },
    fetchImpl: async () => ({ status: 200, json: async () => ({ noticeVersion: '2026-11-17-g2', importEnabled: true }) }),
  });
  await flush();
  assert.equal(grantedSkip.document.getElementById('consentCrash').checked, true);
  grantedSkip.document.getElementById('consentAcceptAll').click();
  await flush();
  assert.equal(grantedSkip.calls.length, 0, 'Accept all skips setConsent when crash already granted');
  assert.equal(grantedSkipMap.get('arcade.consentScreen.v1'), 'done');

  const failAtomicityMap = new Map([['lang', 'en']]);
  const failAtomicity = createHarness({
    pathname: '/poker/index.html',
    localMap: failAtomicityMap,
    consentState: { eligible: true, state: 'unset', version: 1 },
    setConsentImpl: async () => { throw new Error('write_failed'); },
    fetchImpl: async () => ({ status: 200, json: async () => ({ noticeVersion: '2026-11-21-g4', scope: 'web-leaderboard-poker-signed-in', importEnabled: true }) }),
  });
  await flush();
  failAtomicity.document.getElementById('consentAcceptAll').click();
  await flush();
  assert.equal(failAtomicityMap.get('arcade.photoConsent.v1'), undefined, 'setConsent failure writes no photoConsent');
  assert.equal(failAtomicityMap.get('arcade.consentScreen.v1'), undefined, 'setConsent failure writes no consentScreen');
  assert.equal(failAtomicity.document.getElementById('diagnosticsPromptError').textContent, 'Could not save your choice. Try again.');

  // 5d. Close button / Escape call markPrompted only; signed-in player never writes photoConsent and navigates only on change.
  const escStorage = new Map();
  const escHarness = createHarness({
    pathname: '/poker/index.html',
    storage: escStorage,
    consentState: { eligible: true, state: 'unset', version: 1 },
  });
  await flush();
  escHarness.document.getElementById('diagnosticsConsentDialog').dispatchEvent({ type: 'keydown', key: 'Escape' });
  assert.equal(escStorage.get('mobilePokerDiagnosticsPrompted'), '1');
  assert.equal(escHarness.calls.length, 0);
  assert.equal(escHarness.localStore.get('arcade.consentScreen.v1'), undefined);

  const signedInGrantMap = new Map([['lang', 'en']]);
  const signedInGrant = createHarness({
    pathname: '/poker/index.html',
    localMap: signedInGrantMap,
    consentState: { eligible: true, state: 'denied', version: 1 },
    supabaseClient: { auth: { getSession: async () => ({ data: { session: { access_token: 'tok' } } }) } },
    fetchImpl: async () => ({ status: 200, json: async () => ({ noticeVersion: '2026-11-21-g4', importEnabled: true, googleLinked: true, consent: null }) }),
  });
  await flush();
  signedInGrant.document.getElementById('consentAcceptAll').click();
  await flush();
  assert.deepEqual(signedInGrant.calls, [{ granted: true }]);
  assert.equal(signedInGrantMap.get('arcade.photoConsent.v1'), undefined, 'signed-in player never writes photoConsent');
  assert.equal(signedInGrantMap.get('arcade.consentScreen.v1'), 'done');
  assert.deepEqual(signedInGrant.navTargets, ['/account.html?photo=grant#privacyCenter']);

  const signedInWithdrawMap = new Map([['lang', 'en']]);
  const signedInWithdraw = createHarness({
    pathname: '/poker/index.html',
    localMap: signedInWithdrawMap,
    consentState: { eligible: true, state: 'denied', version: 1 },
    supabaseClient: { auth: { getSession: async () => ({ data: { session: { access_token: 'tok' } } }) } },
    fetchImpl: async () => ({ status: 200, json: async () => ({ noticeVersion: '2026-11-21-g4', importEnabled: true, googleLinked: true, consent: { decision: 'granted' } }) }),
  });
  await flush();
  assert.equal(signedInWithdraw.document.getElementById('consentPhoto').checked, true);
  signedInWithdraw.document.getElementById('consentRejectAll').click();
  await flush();
  assert.equal(signedInWithdraw.calls.length, 0, 'Reject all skips setConsent when already denied');
  assert.equal(signedInWithdrawMap.get('arcade.photoConsent.v1'), undefined);
  assert.deepEqual(signedInWithdraw.navTargets, ['/account.html?photo=withdraw#privacyCenter']);

  const signedInUnchanged = createHarness({
    pathname: '/poker/index.html',
    consentState: { eligible: true, state: 'denied', version: 1 },
    supabaseClient: { auth: { getSession: async () => ({ data: { session: { access_token: 'tok' } } }) } },
    fetchImpl: async () => ({ status: 200, json: async () => ({ noticeVersion: '2026-11-21-g4', importEnabled: true, googleLinked: true, consent: { decision: 'granted' } }) }),
  });
  await flush();
  signedInUnchanged.document.getElementById('consentSave').click();
  await flush();
  assert.deepEqual(signedInUnchanged.navTargets, [], 'no navigation when signed-in photo switch is unchanged');
});

test('#1306 consent prompt is marked handled only on an explicit choice or dismissal, not when shown', () => {
  const src = readFileSync(new URL('../mobile/poker/diagnostics.js', import.meta.url), 'utf8');
  const start = src.indexOf('function showConsentScreen(');
  const createAt = src.indexOf("doc.createElement('dialog')", start);
  assert.ok(start > 0 && createAt > start, 'showConsentScreen found');
  // Opening the Privacy link leaves the page; marking before user action would hide the prompt on return.
  assert.equal(src.slice(start, createAt).includes('markPrompted()'), false, 'prompt must not be marked when it is shown');
  const dismiss = src.slice(src.indexOf('function dismiss(event){', start), src.indexOf('wireModalTrap(dialog, closeBtn', start));
  assert.match(dismiss, /markPrompted\(\);[\s\S]*dialog\.close\('dismiss'\)/, 'dismiss (close button / Back) marks the prompt handled');
});

async function authTabHarness({ stage = false, mode = 'default', approve = true, facebook } = {}) {
  const { runInNewContext } = await import('node:vm');
  const redirect = stage ? 'arcadepoker-stage://auth/callback' : 'https://play.kcswh.pl/app/auth/callback';
  const channel = stage ? config : prodConfig;
  const url = channel.supabaseUrl + '/auth/v1/authorize?provider=github&redirect_to=' +
    encodeURIComponent(redirect) + '&code_challenge_method=s256&code_challenge=' + 'A'.repeat(43);
  const logs = [], opens = [], exchanges = [], prompts = [];
  const listeners = {}, storage = new Map();
  const native = {
    async browser() { return { mode }; },
    async open(options) { opens.push(options.mode); return { url: redirect + '?code=single' }; },
  };
  const auth = {
    async exchangeCodeForSession(code, options) { assert.equal(options.flowId, 'flow-1'); exchanges.push(code); return { data: { session: {} } }; },
  };
  let ready;
  function element(tag) {
    const children = [], events = {};
    return {
      tag, children, setAttribute() {}, focus() {}, remove() {}, close() {},
      appendChild(child) { children.push(child); },
      addEventListener(name, fn) { events[name] = fn; },
      click() { events.click(); },
      showModal() {
        prompts.push(tag);
        const buttons = children.flatMap(el => [el, ...el.children]).filter(el => el.tag === 'button');
        buttons[approve ? 1 : 0].click();
      },
    };
  }
  const document = {
    body: element('body'), documentElement: { lang: 'pl' }, createElement: element,
    addEventListener(name, fn) { if (name === 'DOMContentLoaded') ready = fn; }, getElementById() { return {}; },
  };
  const window = {
    MobilePokerSecurity: security, MOBILE_POKER_CONFIG: { ...channel, sha: '12345678' },
    location: { pathname: '/account.html' }, addEventListener() {}, supabaseClient: { auth },
    SUPABASE_CONFIG: { SUPABASE_URL: channel.supabaseUrl },
    KLog: { log(...data) { logs.push(data); } },
    Capacitor: { Plugins: {
      App: { addListener(name, fn) { listeners[name] = fn; }, getLaunchUrl: async () => null },
      Browser: { open: async () => opens.push('plain'), close: async () => {} },
      SystemBars: { show: async () => {} }, PokerAuthTab: native, PokerFacebook: facebook,
    } },
  };
  runInNewContext(readFileSync(new URL('../mobile/poker/runtime.js', import.meta.url), 'utf8'), {
    window, document, navigator: { onLine: true }, URL, setTimeout,
    sessionStorage: {
      setItem(k, v) { storage.set(k, v); }, getItem(k) { return storage.get(k); }, removeItem(k) { storage.delete(k); },
    },
  });
  ready();
  return { window, mobile: window.MobilePoker, url, request: { url, flowId: 'flow-1' }, native, redirect, prompts, opens, auth, exchanges, logs, listeners };
}

test('Stage Facebook accepts only the native Auth0 result, supports repeat login and never redirects', async () => {
  const facebook = { signIn: async () => ({ idToken: 'legacy', accessToken: 'ignored' }) };
  const h = await authTabHarness({ stage: true, facebook });
  const attempts = [];
  h.auth.getSession = async () => ({ data: { session: null } });
  h.auth.signInWithIdToken = async params => {
    attempts.push({ ...params });
    return { data: { session: { user: { id: 'existing' } } } };
  };
  const signIn = () => h.mobile.signInWithFacebook(async () => true);
  await assert.rejects(signIn(), { message: 'FB03' });
  facebook.signIn = async () => { throw { code: 'auth_cancelled' }; };
  await assert.rejects(signIn(), { message: 'auth_cancelled' });
  facebook.signIn = async () => { throw new Error('private SDK details'); };
  await assert.rejects(signIn(), { message: 'FB02' });
  for (const code of ['FB01', 'FB04', 'FB06', 'FB07', 'FB08', 'FB09']) {
    facebook.signIn = async () => { throw { code, message: 'private SDK details' }; };
    await assert.rejects(signIn(), { message: code });
  }
  assert.equal(attempts.length, 0);
  facebook.signIn = async () => ({ auth0IdToken: 'first', accessToken: 'ignored' });
  await signIn();
  facebook.signIn = async () => ({ auth0IdToken: 'fresh' });
  await signIn();
  assert.deepEqual(attempts, [
    { provider: 'custom:auth0-facebook', token: 'first' },
    { provider: 'custom:auth0-facebook', token: 'fresh' },
  ]);
  h.auth.signInWithIdToken = async () => ({ error: { message: 'private SDK details' } });
  await assert.rejects(signIn(), { message: 'FB05' });
  assert.deepEqual([...h.opens, ...h.prompts], []);
  assert.doesNotMatch(JSON.stringify(h.logs), /fresh|ignored|private SDK/);
  assert.equal((await authTabHarness({ facebook })).mobile.signInWithFacebook, undefined);
  assert.equal((await authTabHarness({ stage: true })).mobile.signInWithFacebook, undefined);
});

test('Stage Facebook excludes duplicate attempts and discards results on sign-out or session change', async () => {
  let release, entered, session = null;
  const launched = new Promise(resolve => { entered = resolve; });
  const facebook = { signIn: () => new Promise(resolve => { release = resolve; entered(); }) };
  const h = await authTabHarness({ stage: true, facebook });
  h.auth.getSession = async () => ({ data: { session } });
  let exchanges = 0;
  h.auth.signInWithIdToken = async () => { exchanges++; };
  const signIn = () => h.mobile.signInWithFacebook(async () => true);
  const first = signIn();
  await Promise.race([launched, first]);
  await assert.rejects(signIn(), /facebook_unavailable/);
  await h.mobile.cancelAuthTab();
  release({ auth0IdToken: 'late' });
  await assert.rejects(first, /auth_cancelled/);
  facebook.signIn = async () => { session = { user: { id: 'other' } }; return { auth0IdToken: 'late' }; };
  await assert.rejects(signIn(), /auth_cancelled/);
  assert.equal(exchanges, 0);

  session = null;
  let identity = { generation: 1 };
  h.window.SupabaseAuth = { getIdentity: () => identity };
  facebook.signIn = async () => { identity = { generation: 3 }; return { auth0IdToken: 'late' }; };
  await assert.rejects(signIn(), /auth_cancelled/);
  assert.equal(exchanges, 0);
  facebook.signIn = async () => ({ auth0IdToken: 'fresh' });
  const sent = new Promise(resolve => { entered = resolve; });
  h.auth.signInWithIdToken = () => new Promise(resolve => { release = resolve; entered(); });
  const exchange = signIn();
  await Promise.race([sent, exchange]);
  const cancelled = h.mobile.cancelAuthTab();
  assert.equal(typeof cancelled.then, 'function');
  release({ data: { session: { user: { id: 'existing' } } } });
  await cancelled;
  await assert.rejects(exchange, /auth_cancelled/);
});

test('Auth Tab owns a single PKCE attempt from URL creation through callback, Stage keeps its browser', async () => {
  const { mobile, url, opens, exchanges, listeners, redirect, logs } = await authTabHarness();
  let requests = 0;
  const signIn = () => mobile.openAuthTab(() => { requests++; return { url, flowId: 'flow-1' }; });
  const first = signIn();
  await assert.rejects(signIn(), { message: 'auth_failed', authTabCode: 'AT01' });
  await first;
  assert.equal(requests, 1);
  assert.deepEqual(opens, ['default']);
  listeners.appUrlOpen({ url: redirect + '?code=single' });
  await new Promise(resolve => setTimeout(resolve, 5));
  assert.deepEqual(exchanges, ['single']);
  assert.doesNotMatch(JSON.stringify(logs), /single|challenge|supabase/);

  const stage = await authTabHarness({ stage: true });
  assert.equal(typeof stage.mobile.openAuthTab, 'undefined');
  await stage.mobile.openOAuth(stage.url);
  assert.deepEqual(stage.opens, ['plain']);
});

test('Facebook is Auth Tab only and shares the single active attempt with GitHub', async () => {
  const h = await authTabHarness();
  const facebook = { ...h.request, url: h.url.replace('provider=github', 'provider=facebook') };
  await assert.rejects(h.mobile.openOAuth(facebook.url));
  const stage = await authTabHarness({ stage: true });
  await assert.rejects(stage.mobile.openOAuth(stage.url.replace('provider=github', 'provider=facebook')));
  assert.deepEqual(stage.opens, []);
  await assert.rejects(h.mobile.openAuthTab(() => { throw new Error('facebook_unavailable'); }), /facebook_unavailable/);
  const signIn = h.mobile.openAuthTab(() => facebook);
  await assert.rejects(h.mobile.openAuthTab(() => h.request), { message: 'auth_failed', authTabCode: 'AT01' });
  await signIn;
  assert.deepEqual(h.opens, ['default']);
  assert.deepEqual(h.exchanges, ['single']);
});

test('Auth Tab offers Chrome only with consent and never falls back to a plain tab', async () => {
  for (const approve of [false, true]) {
    const h = await authTabHarness({ mode: 'chrome', approve });
    const result = h.mobile.openAuthTab(() => h.request);
    if (approve) await result;
    else await assert.rejects(result, /auth_cancelled/);
    assert.deepEqual(h.prompts, ['dialog']);
    assert.deepEqual(h.opens, approve ? ['chrome'] : []);
  }
  const missing = await authTabHarness({ mode: 'unavailable' });
  await assert.rejects(missing.mobile.openAuthTab(() => missing.request), /auth_browser_unavailable/);
  assert.deepEqual(missing.opens, []);
});

test('Auth Tab rejects foreign providers, invalid returns and stale results, sanitizes errors and permits retry', async () => {
  const h = await authTabHarness();
  const open = h.native.open;
  const signIn = () => h.mobile.openAuthTab(() => h.request);
  for (const url of [h.url.replace('github', 'other'), h.url.replace('github', 'google'), h.url + '&provider=facebook',
    h.url + '&provider=github', h.url.replace('https://', 'https://bad@'), h.url.split('&code_challenge')[0]]) {
    await assert.rejects(h.mobile.openAuthTab(() => ({ ...h.request, url })));
  }
  await assert.rejects(h.mobile.openAuthTab(() => ({ url: h.url })), { message: 'auth_failed', authTabCode: 'AT04-D' });
  assert.deepEqual(h.opens, []);
  for (const url of [h.redirect + '?code=a&code=b', h.redirect + '?error=x&code=a',
    h.redirect + '?code=a#token', 'arcadepoker-stage://auth/callback?code=a', 'https://elsewhere.test/?code=a']) {
    h.native.open = async () => ({ url });
    await assert.rejects(signIn());
  }
  h.native.open = async () => { throw Object.assign(new Error('private data'), { code: 'auth_cancelled' }); };
  await assert.rejects(signIn(), /^Error: auth_cancelled$/);
  h.native.open = async () => { throw new Error('private data'); };
  await assert.rejects(signIn(), /^Error: auth_failed$/);
  h.native.open = async () => { await h.mobile.cancelAuthTab(); return { url: h.redirect + '?code=late' }; };
  await assert.rejects(signIn(), /auth_cancelled/);
  assert.deepEqual(h.exchanges, []);
  h.native.open = open;
  await signIn();
  assert.deepEqual(h.exchanges, ['single']);
  assert.doesNotMatch(JSON.stringify(h.logs), /private data|code=|single|late/);
});

test('Auth Tab sign-out invalidates the pending return and waits for an exchange already sent', async () => {
  const h = await authTabHarness();
  let start, finish;
  const started = new Promise(resolve => { start = resolve; });
  h.auth.exchangeCodeForSession = () => new Promise(resolve => { finish = resolve; start(); });
  const signIn = h.mobile.openAuthTab(() => h.request);
  await started;
  let settled = false;
  const wait = h.mobile.cancelAuthTab().then(() => { settled = true; });
  await Promise.resolve();
  assert.equal(settled, false);
  finish({ data: { session: {} } });
  await assert.rejects(signIn, /auth_cancelled/);
  await wait;
  assert.equal(settled, true);
});

test('Auth Tab never reports an empty or failed exchange as success', async () => {
  const h = await authTabHarness();
  for (const result of [{ data: {} }, { error: new Error('private data') }]) {
    h.auth.exchangeCodeForSession = async () => result;
    await assert.rejects(h.mobile.openAuthTab(() => h.request), /^Error: auth_failed$/);
  }
  assert.doesNotMatch(JSON.stringify(h.logs), /private data/);
});

test('Auth Tab classifies each failure locally without reflecting native, provider or SDK data', async () => {
  const h = await authTabHarness();
  const initialLogs = JSON.stringify(h.logs);
  const launch = h.native.open;
  const browser = h.native.browser;
  const signIn = () => h.mobile.openAuthTab(() => h.request);
  const privateText = 'private-data?code=private-code';
  async function check(expected) {
    await assert.rejects(signIn(), error => {
      assert.equal(error.message, 'auth_failed');
      assert.equal(error.authTabCode, expected);
      assert.doesNotMatch(JSON.stringify(error), /private|code=/);
      return true;
    });
  }
  h.native.browser = async () => { throw new Error(privateText); };
  await check('AT02');
  h.native.browser = browser;
  await assert.rejects(h.mobile.openAuthTab(() => { throw new Error(privateText); }), { message: 'auth_failed', authTabCode: 'AT03-D' });
  for (const code of ['AT11', 'AT12', 'AT13', 'AT14', 'AT15', 'AT16', 'AT17', 'AT18', 'AT19', 'AT20', 'AT21', 'AT22', 'AT25']) {
    h.native.open = async () => { throw { code, message: privateText }; };
    await check(code + '-D');
  }
  h.native.open = async () => { throw { code: 'AT14-' + privateText, message: privateText }; };
  await check('AT10-D');
  h.native.open = async () => ({ url: 'https://elsewhere.test/' + privateText });
  await check('AT23-D');
  h.native.open = async () => { throw { code: 'auth_cancelled', message: privateText }; };
  await assert.rejects(signIn(), e => e.message === 'auth_cancelled' && e.authTabCode === undefined);
  assert.deepEqual(h.exchanges, []);
  h.native.open = launch;
  for (const [error, code] of [
    [{ code: 'pkce_code_verifier_not_found' }, 'AT31'],
    [{ name: 'AuthRetryableFetchError' }, 'AT32'],
    [{ name: 'AuthApiError' }, 'AT33'],
    [{ name: 'AuthInvalidTokenResponseError' }, 'AT34'],
    [{ name: privateText, code: 'AT14' }, 'AT30'],
  ]) {
    h.auth.exchangeCodeForSession = async () => ({ error: { ...error, message: privateText } });
    await check(code + '-D');
    h.auth.exchangeCodeForSession = async () => { throw { ...error, message: privateText }; };
    await check(code + '-D');
  }
  h.auth.exchangeCodeForSession = async () => ({ data: { session: null } });
  await check('AT34-D');
  h.auth.exchangeCodeForSession = async () => ({ data: { session: {} } });
  await signIn();
  await check('AT24-D');
  assert.equal(JSON.stringify(h.logs), initialLogs);

  const chrome = await authTabHarness({ mode: 'chrome', approve: true });
  chrome.native.open = async () => { throw { code: 'AT14', message: privateText }; };
  await assert.rejects(chrome.mobile.openAuthTab(() => chrome.request), { message: 'auth_failed', authTabCode: 'AT14-C' });
});
