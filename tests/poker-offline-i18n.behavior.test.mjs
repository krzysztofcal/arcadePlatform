import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createHash } from 'node:crypto';
import { parse } from 'acorn';
import { createOfflineGame, STORAGE_KEY } from '../poker/offline/offline-game.mjs';

const root = process.cwd();

function loadGeneratedI18n(lang = 'pl', fileRel = 'poker/offline/i18n.generated.js'){
  const source = fs.readFileSync(path.join(root, fileRel), 'utf8');
  const listeners = {};
  const sandbox = {
    window: {},
    document: {
      readyState: 'complete',
      documentElement: { lang },
      addEventListener(type, fn){ listeners[type] = listeners[type] || []; listeners[type].push(fn); },
      querySelectorAll: () => [],
      dispatchEvent(event){ (listeners[event.type || event.name] || []).forEach((fn) => fn(event)); }
    },
    navigator: { language: lang === 'pl' ? 'pl-PL' : 'en-US' },
    location: {
      search: `?lang=${lang}`,
      hash: '',
      href: `https://example.com/poker/offline/play.html?lang=${lang}`,
      pathname: '/poker/offline/play.html',
      assign(){}
    },
    history: { replaceState(){} },
    localStorage: { getItem: () => lang, setItem(){} },
    URL,
    URLSearchParams,
    CustomEvent: function CustomEvent(name, init){ this.type = name; this.name = name; this.detail = init && init.detail; },
    requestAnimationFrame: (fn) => fn()
  };
  sandbox.window.document = sandbox.document;
  sandbox.window.navigator = sandbox.navigator;
  sandbox.window.location = sandbox.location;
  sandbox.window.history = sandbox.history;
  sandbox.window.localStorage = sandbox.localStorage;
  sandbox.window.URL = URL;
  sandbox.window.URLSearchParams = URLSearchParams;
  sandbox.window.CustomEvent = sandbox.CustomEvent;
  sandbox.window.requestAnimationFrame = sandbox.requestAnimationFrame;
  vm.createContext(sandbox);
  vm.runInContext(source, sandbox, { filename: fileRel });
  return sandbox.window.I18N;
}

function collectAstStringCalls(source, fnNames, options = {}){
  const keys = new Set();
  const ast = parse(source, { ecmaVersion: 'latest', ...(options.module ? { sourceType: 'module' } : {}) });
  function visit(node){
    if (!node || typeof node !== 'object') return;
    if (node.type === 'CallExpression'){
      const calleeName = node.callee?.type === 'Identifier'
        ? node.callee.name
        : (node.callee?.type === 'MemberExpression' && node.callee.property?.type === 'Identifier' ? node.callee.property.name : null);
      if (calleeName && fnNames.has(calleeName)){
        const first = node.arguments[0];
        if (first?.type === 'Literal' && typeof first.value === 'string') keys.add(first.value);
      }
    }
    for (const val of Object.values(node)){
      if (Array.isArray(val)) val.forEach(visit);
      else if (val && typeof val === 'object') visit(val);
    }
  }
  visit(ast);
  return keys;
}

test('offline play.html CSP and SRI hashes match generated scripts with i18n first and no network access', () => {
  const html = fs.readFileSync(path.join(root, 'poker/offline/play.html'), 'utf8');
  const csp = html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/i)?.[1];
  assert.ok(csp, 'play.html must declare a meta CSP');
  assert.match(csp, /connect-src 'none'/);
  const scriptSrc = csp.match(/script-src\s+([^;]+)/)?.[1] || '';
  assert.ok(!scriptSrc.includes("'self'") && !scriptSrc.includes("'unsafe-inline'") && !scriptSrc.includes('https:'));

  const tags = [...html.matchAll(/<script\s+src="\/poker\/offline\/([^"]+)"\s+integrity="([^"]+)"\s+defer><\/script>/g)];
  assert.deepEqual(
    tags.map((m) => m[1]),
    ['i18n.generated.js', 'avatar-catalog.generated.js', 'christmas.generated.js', 'game.generated.js', 'renderer.generated.js']
  );

  for (const [, file, integrity] of tags){
    const bytes = fs.readFileSync(path.join(root, 'poker/offline', file));
    const expected = 'sha256-' + createHash('sha256').update(bytes).digest('base64');
    assert.equal(integrity, expected, `SRI mismatch for ${file}`);
    assert.ok(scriptSrc.includes(`'${expected}'`), `CSP script-src missing hash for ${file}`);
  }
});

test('generated offline dictionary removes CH chip unit and defines every key used by renderer, page, and entry in en & pl', () => {
  const playHtml = fs.readFileSync(path.join(root, 'poker/offline/play.html'), 'utf8');
  const rendererSrc = fs.readFileSync(path.join(root, 'poker/offline/renderer.generated.js'), 'utf8');
  const entrySrc = fs.readFileSync(path.join(root, 'poker/offline/browser-entry.mjs'), 'utf8');
  const i18nGenSrc = fs.readFileSync(path.join(root, 'poker/offline/i18n.generated.js'), 'utf8');

  const keys = new Set();
  for (const m of playHtml.matchAll(/data-i18n(?:-[a-z]+)?="([^"]+)"/g)) keys.add(m[1]);
  for (const k of collectAstStringCalls(rendererSrc, new Set(['t', 'tf']))) keys.add(k);
  for (const k of collectAstStringCalls(entrySrc, new Set(['tr', 't', 'format']), { module: true })) keys.add(k);

  const errMapMatch = rendererSrc.match(/var OFFLINE_ERROR_KEYS = \{([\s\S]*?)\n  \};/);
  assert.ok(errMapMatch, 'OFFLINE_ERROR_KEYS must exist in renderer.generated.js');
  for (const m of errMapMatch[1].matchAll(/'(pokerOffErr[^']+)'/g)) keys.add(m[1]);

  const entryErrMatch = entrySrc.match(/const key=\{([\s\S]*?)\}\[raw\];/);
  assert.ok(entryErrMatch, 'error key map must exist in fail()');
  for (const m of entryErrMatch[1].matchAll(/'(pokerOffErr[^']+)'/g)) keys.add(m[1]);

  for (const handKey of ['pokerHandStraight', 'pokerHandFlush', 'pokerHandFullHouse', 'pokerHandQuads', 'pokerHandStraightFlush', 'pokerHandRoyalFlush']) keys.add(handKey);
  for (const pluralKey of ['pokerReactionHistoryAriaOne', 'pokerReactionHistoryAriaFew', 'pokerReactionHistoryAriaMany', 'pokerCardsHeldOneAria', 'pokerCardsHeldFewAria', 'pokerCardsHeldManyAria']) keys.add(pluralKey);
  const reactionCatalogMatch = rendererSrc.match(/var REACTION_CATALOG = \[([\s\S]*?)\n  \];/);
  assert.ok(reactionCatalogMatch);
  for (const m of reactionCatalogMatch[1].matchAll(/\{\s*key:\s*'([^']+)'/g)) keys.add(`pokerReaction_${m[1]}`);

  const genEn = loadGeneratedI18n('en');
  const genPl = loadGeneratedI18n('pl');
  const mainEn = loadGeneratedI18n('en', 'js/i18n.js');
  const mainPl = loadGeneratedI18n('pl', 'js/i18n.js');

  const onlineContrastKeys = new Set(['pokerOffResetCopy', 'pokerOffSettingsHint', 'offlineChipsNotice']);
  for (const key of keys){
    for (const [label, api] of [['generated en', genEn], ['generated pl', genPl], ['main en', mainEn], ['main pl', mainPl]]){
      const val = api.t(key);
      assert.equal(typeof val, 'string', `${label} missing ${key}`);
      assert.ok(val.trim().length > 0, `${label} empty ${key}`);
      if (label.startsWith('generated') && !onlineContrastKeys.has(key)){
        assert.doesNotMatch(val, /\bCH\b/, `${label} key ${key} must not contain CH unit: ${val}`);
      }
    }
  }

  // Verify every dictionary entry in i18n.generated.js satisfies the chip wording rule.
  const ast = parse(i18nGenSrc, { ecmaVersion: 'latest' });
  const dictEntries = [];
  (function visit(node){
    if (!node || typeof node !== 'object') return;
    if (node.type === 'Property' && node.value?.type === 'ObjectExpression'){
      const k = node.key?.name || node.key?.value;
      const props = Object.fromEntries(node.value.properties.map((p) => [p.key?.name || p.key?.value, p.value]));
      if (typeof k === 'string' && (props.en || props.pl)) dictEntries.push([k, props.en?.value, props.pl?.value]);
    }
    for (const v of Object.values(node)){
      if (Array.isArray(v)) v.forEach(visit);
      else if (v && typeof v === 'object') visit(v);
    }
  })(ast);
  assert.ok(dictEntries.length > 100);
  for (const [k, enVal, plVal] of dictEntries){
    if (onlineContrastKeys.has(k)) continue;
    if (typeof enVal === 'string') assert.doesNotMatch(enVal, / CH\b/, `en entry ${k} still has CH unit`);
    if (typeof plVal === 'string') assert.doesNotMatch(plVal, / CH\b/, `pl entry ${k} still has CH unit`);
  }

  assert.equal(genEn.format('pokerHandHistoryPot', { amount: '100' }), 'Pot 100 Offline Chips');
  assert.equal(genPl.format('pokerHandHistoryPot', { amount: '100' }), 'Pula 100');
  assert.equal(genEn.format('pokerCelebrationWinAmount', { amount: '250' }), 'WIN 250 Offline Chips');
  assert.equal(genPl.format('pokerCelebrationWinAmount', { amount: '250' }), 'WYGRANA 250');
});

function makeEl(id){
  const attrs = {};
  const listeners = {};
  const style = { setProperty(){}, getPropertyValue: () => '', removeProperty(){} };
  const el = {
    id, hidden: false, disabled: false, checked: false, open: false, textContent: '', value: '', type: '', title: '', className: '', dataset: {}, style, children: [], parentNode: null, attributes: attrs,
    appendChild(child){ if (child.parentNode) child.parentNode.removeChild(child); child.parentNode = this; this.children.push(child); return child; },
    removeChild(child){ this.children = this.children.filter((c) => c !== child); child.parentNode = null; },
    replaceChild(next, prev){ const idx = this.children.indexOf(prev); if (idx !== -1){ prev.parentNode = null; next.parentNode = this; this.children[idx] = next; } },
    remove(){ if (this.parentNode) this.parentNode.removeChild(this); },
    closest(){ return null; },
    contains(target){ return target === this || this.children.some((c) => c.contains(target)); },
    addEventListener(t, fn){ listeners[t] = listeners[t] || []; listeners[t].push(fn); },
    setAttribute(k, v){ attrs[k] = String(v); if (k === 'title') this.title = String(v); },
    getAttribute(k){ return Object.prototype.hasOwnProperty.call(attrs, k) ? attrs[k] : null; },
    hasAttribute(k){ return Object.prototype.hasOwnProperty.call(attrs, k); },
    removeAttribute(k){ delete attrs[k]; if (k === 'title') this.title = ''; },
    querySelector(selector){
      const attrMatch = selector.match(/^\[([^=]+)="([^"]+)"\]$/);
      if (attrMatch){
        const [, attr, val] = attrMatch;
        const prop = attr.startsWith('data-') ? attr.slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase()) : null;
        return this.children.find((c) => c.getAttribute(attr) === val || (prop && String(c.dataset[prop]) === val)) || null;
      }
      if (selector === 'button') return this.children.find((c) => c.id === 'button') || this.children[0] || null;
      return null;
    },
    querySelectorAll: () => [],
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 320, height: 640, right: 320, bottom: 640 }),
    focus(){},
    click(){ (listeners.click || []).forEach((fn) => fn({ preventDefault(){}, stopPropagation(){}, target: this })); }
  };
  el.classList = {
    add(...names){ const cur = String(el.className || '').split(/\s+/).filter(Boolean); names.forEach((n) => { if (n && !cur.includes(n)) cur.push(n); }); el.className = cur.join(' '); },
    remove(...names){ const rm = new Set(names); el.className = String(el.className || '').split(/\s+/).filter((n) => n && !rm.has(n)).join(' '); },
    contains(n){ return String(el.className || '').split(/\s+/).includes(n); },
    toggle(n, force){ const next = force === undefined ? !this.contains(n) : !!force; if (next) this.add(n); else this.remove(n); return next; }
  };
  Object.defineProperty(el, 'firstChild', { get(){ return this.children[0] || null; } });
  Object.defineProperty(el, 'lastChild', { get(){ return this.children[this.children.length - 1] || null; } });
  let innerHTML = '';
  Object.defineProperty(el, 'innerHTML', { get(){ return innerHTML; }, set(v){ innerHTML = String(v ?? ''); if (innerHTML === '') this.children = []; } });
  return el;
}

function descendants(node){
  return (node?.children || []).flatMap((c) => [c, ...descendants(c)]);
}

async function runOfflineRenderer(lang, { bust = false } = {}){
  const playHtml = fs.readFileSync(path.join(root, 'poker/offline/play.html'), 'utf8');
  const i18nSrc = fs.readFileSync(path.join(root, 'poker/offline/i18n.generated.js'), 'utf8');
  const rendererSrc = fs.readFileSync(path.join(root, 'poker/offline/renderer.generated.js'), 'utf8');

  const storeMap = new Map();
  const storage = { getItem: (k) => storeMap.get(k) ?? null, setItem: (k, v) => storeMap.set(k, v) };
  const game = createOfflineGame({ storage, prepare: async () => {}, random: () => 0.2 });
  await game.newGame(100);
  if (bust){
    for (let n = 0; n < 300 && game.read().session.state.phase !== 'SETTLED'; n++){
      const s = game.read().session.state;
      if (s.turnUserId === 'offline-human'){
        const a = game.legal();
        game.act({ type: a.actions.includes('CHECK') ? 'CHECK' : a.actions.includes('CALL') ? 'CALL' : 'FOLD' });
      } else game.botStep();
    }
    const raw = game.read();
    raw.session.state.stacks['offline-human'] = 0;
    raw.session.state.stacks['bot-offline-1'] += 100;
    storage.setItem(STORAGE_KEY, JSON.stringify(raw));
  } else {
    for (let n = 0; n < 20 && game.read().session.state.turnUserId !== 'offline-human'; n++) game.botStep();
  }

  const elements = {};
  const ids = [
    'pokerAccountHud', 'pokerV2AutoRebuyBalanceToast', 'pokerMenuToggle', 'pokerMenuPanel', 'pokerLobbyLink', 'pokerMenuLeave', 'pokerMenuSettings', 'pokerMenuSignIn', 'pokerMenuGuestInfo',
    'pokerSocialSettingsPanel', 'pokerSocialSettingsClose', 'pokerReactionBubblesPreference', 'pokerReactionHistoryPreference', 'pokerBotReactionsPreference', 'pokerCelebrationsPreference', 'pokerCelebrationsPreferenceLabel',
    'pokerAutoRebuyPreference', 'pokerAutoRebuyPreferenceWrap', 'pokerAutoRebuyPreferenceHint', 'pokerAutoRebuyPreferenceLabel',
    'pokerCardFxLayer', 'pokerRoomDealer', 'pokerSeatLayer', 'pokerSeatNameLayer', 'pokerSeatTransientLayer', 'pokerSeatChipLayer', 'pokerChipFxLayer', 'pokerReactionLayer', 'pokerPotPill', 'pokerPotChipStack', 'pokerCommunityCards', 'pokerDealerChip',
    'pokerHeroCards', 'pokerV2LiveStatus', 'pokerV2TableMeta', 'pokerV2TurnText', 'pokerRoomEvent', 'pokerRoomStatus', 'pokerV2StackText', 'pokerV2ErrorText', 'pokerLiveNotice', 'pokerV2ViewOnlyNotice',
    'pokerV2SeatNo', 'pokerV2BuyIn', 'pokerV2JoinBtn', 'pokerV2StartBtn', 'pokerV2LeaveConfirmModal', 'pokerV2LeaveConfirmYes', 'pokerV2LeaveConfirmCancel',
    'pokerV2AutoRebuyConfirmModal', 'pokerV2AutoRebuyConfirmTitle', 'pokerV2AutoRebuyConfirmCopy', 'pokerV2AutoRebuyConfirmYes', 'pokerV2AutoRebuyConfirmCancel',
    'pokerV2ReactionControl', 'pokerV2ReactionBtn', 'pokerV2ReactionMenu', 'pokerReactionHistory', 'pokerReactionHistoryToggle', 'pokerReactionHistoryCount', 'pokerReactionHistoryPanel', 'pokerReactionHistoryList',
    'pokerHandInfoToggle', 'pokerHandInfoPanel', 'pokerHandInfoClose', 'pokerHandHistoryToggle', 'pokerHandHistoryPanel', 'pokerHandHistoryClose', 'pokerHandHistoryList', 'pokerHandHistoryEmpty',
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
    'pokerTableScreen', 'pokerCenterLayer', 'pokerBootSplash', 'pokerSpectatorJoinIntro', 'pokerSpectatorJoinIntroBtn',
    'offlineRebuy', 'offlineError', 'offlineReset'
  ];
  ids.forEach((id) => { elements[id] = makeEl(id); });
  elements.title = makeEl('title');
  elements.title.dataset = { i18n: 'pokerOffPageTitle' };
  elements.settingsHint = makeEl('settingsHint');
  elements.settingsHint.dataset = { i18n: 'pokerOffSettingsHint' };
  elements.offlineReset.dataset = { i18n: 'pokerOffResetTitle' };
  elements.offlineRebuy.dataset = { i18n: 'pokerOffRebuy' };
  elements.pokerV2FoldBtn.textContent = 'Fold';
  elements.pokerV2AllInBtn.textContent = 'All in';
  const i18nNodes = [elements.title, elements.settingsHint, elements.offlineReset, elements.offlineRebuy];

  // Ensure every data-i18n attribute tested on static controls matches play.html.
  assert.match(playHtml, /<title data-i18n="pokerOffPageTitle">Poker Offline — Offline Chips<\/title>/);
  assert.match(playHtml, /data-i18n="pokerOffSettingsHint"/);
  assert.match(playHtml, /id="offlineReset"[^>]*data-i18n="pokerOffResetTitle"/);

  const docEvents = {};
  let snapshotListener = null;
  const sandbox = {
    Image: class { set src(_v){ queueMicrotask(() => this.onload?.()); } decode(){ return Promise.resolve(); } },
    window: {
      location: { origin: 'https://local.test', href: `https://local.test/poker/offline/play.html?lang=${lang}`, pathname: '/poker/offline/play.html', search: `?lang=${lang}`, replace(){}, assign(){} },
      history: { replaceState(){} },
      navigator: { language: lang === 'pl' ? 'pl-PL' : 'en-US' },
      innerWidth: 390,
      innerHeight: 844,
      addEventListener(){},
      removeEventListener(){},
      matchMedia: () => ({ matches: false, addEventListener(){} }),
      getComputedStyle: (n) => n.style,
      setInterval: () => 1,
      clearInterval(){},
      setTimeout: () => 1,
      clearTimeout(){},
      requestAnimationFrame: (fn) => fn(),
      URL,
      URLSearchParams,
      CustomEvent: function CustomEvent(name, init){ this.type = name; this.name = name; this.detail = init && init.detail; },
      PokerOffline: {
        human: 'offline-human',
        read: () => game.read(),
        avatarVariant: () => 'comet-blue',
        isActive: () => true,
        start(onSnapshot, _onReaction, _onPause, ready){
          snapshotListener = onSnapshot;
          onSnapshot(game.snapshot());
          Promise.resolve(ready()).catch(() => {});
        },
        act: () => Promise.resolve(true),
        leave: () => Promise.resolve(game.leave()),
        rebuy: () => Promise.resolve(game.rebuy()),
        backToLobby: () => Promise.resolve()
      }
    },
    localStorage: { getItem: () => lang, setItem(){} },
    sessionStorage: { getItem: () => null, setItem(){}, removeItem(){} },
    document: {
      readyState: 'loading',
      documentElement: { lang },
      body: makeEl('body'),
      addEventListener(t, fn){ docEvents[t] = docEvents[t] || []; docEvents[t].push(fn); },
      dispatchEvent(e){ (docEvents[e.type || e.name] || []).forEach((fn) => fn(e)); },
      getElementById: (id) => elements[id] || null,
      querySelector: (sel) => sel === '.poker-scene' ? elements.pokerTableScreen : sel === '.poker-center-layer' ? elements.pokerCenterLayer : null,
      querySelectorAll: (sel) => sel.includes('data-i18n') ? i18nNodes : [],
      createElement: (tag) => makeEl(tag)
    },
    URL,
    URLSearchParams,
    CustomEvent: function CustomEvent(name, init){ this.type = name; this.name = name; this.detail = init && init.detail; },
    Date,
    console
  };
  sandbox.window.document = sandbox.document;
  sandbox.window.localStorage = sandbox.localStorage;
  sandbox.window.sessionStorage = sandbox.sessionStorage;
  sandbox.navigator = sandbox.window.navigator;
  sandbox.location = sandbox.window.location;
  sandbox.history = sandbox.window.history;
  sandbox.requestAnimationFrame = sandbox.window.requestAnimationFrame;

  vm.createContext(sandbox);
  vm.runInContext(i18nSrc, sandbox, { filename: 'poker/offline/i18n.generated.js' });
  const closureEnd = rendererSrc.lastIndexOf('})();');
  assert.notEqual(closureEnd, -1);
  const instrumented = rendererSrc.slice(0, closureEnd)
    + '\nwindow.__offlineTest = { getState: function(){ return state; }, setError: setError };\n'
    + rendererSrc.slice(closureEnd);
  vm.runInContext(instrumented, sandbox, { filename: 'poker/offline/renderer.generated.js' });
  (docEvents.DOMContentLoaded || []).forEach((fn) => fn());
  for (let i = 0; i < 8; i++) await Promise.resolve();
  return { elements, get state(){ return sandbox.window.__offlineTest.getState(); }, setError: sandbox.window.__offlineTest.setError, pushSnapshot: (s) => snapshotListener(s), game };
}

test('offline table shows Polish seats, pot, wallet, and rebuy in pl while keeping English actions, statusText, and English output unchanged', async () => {
  const pl = await runOfflineRenderer('pl');
  assert.equal(pl.elements.title.textContent, 'Poker Offline — Żetony offline');
  assert.equal(pl.elements.settingsHint.textContent, 'Żetony offline i gra są zapisane na tym urządzeniu, niezależnie od CH online. Wyczyszczenie danych aplikacji usuwa postęp offline.');
  assert.equal(pl.elements.offlineReset.textContent, 'Wyzeruj postęp offline');
  assert.equal(pl.elements.offlineRebuy.textContent, 'Dokup żetony');
  assert.equal(pl.elements.pokerAccountHud.textContent, `OFFLINE · Żetony: ${(4900).toLocaleString()}`);
  assert.match(pl.elements.pokerPotPill.textContent, /^Pula \d+/);
  assert.equal(pl.state.statusText, 'OFFLINE · Offline Chips');
  assert.equal(pl.elements.pokerV2LiveStatus.textContent, 'OFFLINE · Offline Chips');
  const heroPl = pl.elements.pokerSeatNameLayer.children.find((n) => n.dataset.userId === 'offline-human');
  assert.equal(descendants(heroPl).find((n) => n.className === 'poker-seat-name').textContent, 'Ty');
  const openSnapPl = pl.game.snapshot();
  openSnapPl.table.maxSeats = 6;
  pl.pushSnapshot(openSnapPl);
  const openPl = pl.elements.pokerSeatLayer.children.find((n) => /poker-seat--empty/.test(n.className));
  assert.equal(descendants(openPl).find((n) => n.className === 'poker-seat-avatar poker-seat-avatar--open').textContent, 'WOLNE');
  assert.equal(pl.elements.pokerV2FoldBtn.textContent, 'Fold');
  assert.match(pl.elements.pokerV2PrimaryBtn.textContent, /^(Check|Call\b)/);
  assert.match(pl.elements.pokerV2AmountBtn.textContent, /^(Bet|Raise)\b/);
  assert.equal(pl.elements.pokerV2AllInBtn.textContent, 'All in');

  const plBust = await runOfflineRenderer('pl', { bust: true });
  assert.equal(plBust.elements.pokerV2RebuyPanel.hidden, false);
  assert.equal(plBust.elements.pokerV2RebuyTitle.textContent, 'Skończyły się żetony offline');
  assert.equal(plBust.elements.pokerV2RebuyCopy.textContent, 'Dokupienie pobiera Twoje żetony offline. Bez automatycznego dokupienia.');
  assert.equal(plBust.elements.pokerV2RebuyBalance.textContent, 'Żetony offline: 4900 · Wpisowe 100');
  assert.equal(plBust.elements.pokerV2RebuyBtn.textContent, 'Dokup żetony');
  assert.equal(plBust.elements.pokerV2RebuyLobbyBtn.textContent, 'Wyjdź');

  // Renderer error display translates known offline errors while keeping state.errorText English and unmapped messages intact.
  pl.setError('Not your turn');
  assert.equal(pl.state.errorText, 'Not your turn');
  assert.equal(pl.elements.pokerV2ErrorText.textContent, 'To nie Twoja kolej');
  pl.setError('Unmapped diagnostic error');
  assert.equal(pl.elements.pokerV2ErrorText.textContent, 'Unmapped diagnostic error');

  const en = await runOfflineRenderer('en');
  assert.equal(en.elements.title.textContent, 'Poker Offline — Offline Chips');
  assert.equal(en.elements.pokerAccountHud.textContent, `OFFLINE · ${(4900).toLocaleString()} Offline Chips`);
  assert.match(en.elements.pokerPotPill.textContent, /^Pot \d+/);
  const heroEn = en.elements.pokerSeatNameLayer.children.find((n) => n.dataset.userId === 'offline-human');
  assert.equal(descendants(heroEn).find((n) => n.className === 'poker-seat-name').textContent, 'You');
  const openSnapEn = en.game.snapshot();
  openSnapEn.table.maxSeats = 6;
  en.pushSnapshot(openSnapEn);
  const openEn = en.elements.pokerSeatLayer.children.find((n) => /poker-seat--empty/.test(n.className));
  assert.equal(descendants(openEn).find((n) => n.className === 'poker-seat-avatar poker-seat-avatar--open').textContent, 'OPEN');

  const enBust = await runOfflineRenderer('en', { bust: true });
  assert.equal(enBust.elements.pokerV2RebuyTitle.textContent, 'Out of Offline Chips');
  assert.equal(enBust.elements.pokerV2RebuyCopy.textContent, 'Rebuy uses your Offline Chips. No automatic rebuy.');
  assert.equal(enBust.elements.pokerV2RebuyBalance.textContent, '4900 Offline Chips · Buy-in 100');
  assert.equal(enBust.elements.pokerV2RebuyBtn.textContent, 'Rebuy');
  assert.equal(enBust.elements.pokerV2RebuyLobbyBtn.textContent, 'Leave');
});

test('browser-entry dialogs, wallet, and fail() translate in pl while offline-game.mjs keeps throwing English messages', async () => {
  const entrySrc = fs.readFileSync(path.join(root, 'poker/offline/browser-entry.mjs'), 'utf8');
  const body = (name) => {
    const node = parse(entrySrc, { ecmaVersion: 'latest', sourceType: 'module' }).body.find((n) => n.type === 'FunctionDeclaration' && n.id?.name === name);
    assert.ok(node, `missing function ${name}`);
    return entrySrc.slice(node.start, node.end);
  };

  for (const lang of ['pl', 'en']){
    const i18n = loadGeneratedI18n(lang);
    const storeMap = new Map();
    const g = createOfflineGame({ storage: { getItem: (k) => storeMap.get(k) ?? null, setItem: (k, v) => storeMap.set(k, v) }, prepare: async () => {}, random: () => 0.2 });
    await assert.rejects(() => g.newGame(999), (err) => err.message === 'Invalid Offline Chips buy-in');

    const balanceEl = makeEl('balance');
    const playEl = makeEl('offlinePlay');
    const nodes = {
      offlineConfirmTitle: makeEl('offlineConfirmTitle'),
      offlineConfirmCopy: makeEl('offlineConfirmCopy'),
      offlineConfirmCancel: makeEl('offlineConfirmCancel'),
      offlineConfirmYes: makeEl('offlineConfirmYes'),
      offlineError: makeEl('offlineError'),
      offlineRecoveryReset: makeEl('offlineRecoveryReset'),
      offlinePlay: playEl
    };
    const dialog = {
      open: false,
      showModal(){ this.open = true; },
      close(v){ this.open = false; queueMicrotask(() => { const r = ctx.resolveConfirmation; ctx.resolveConfirmation = null; if (r) r(v === 'confirm'); }); }
    };
    nodes.offlineConfirm = dialog;
    const ctx = vm.createContext({
      STORAGE_KEY,
      game: g,
      navigator: { locks: { request: async (_k, fn) => fn() } },
      epoch: 0,
      active: true,
      timer: null,
      clearTimeout(){},
      clearPreactions: null,
      park: async () => {},
      activate: async () => {},
      window: { I18N: i18n, localStorage: { removeItem(){} }, location: { assign(){} } },
      document: {
        getElementById: (id) => nodes[id] || null,
        querySelectorAll: (sel) => sel === '[data-offline-balance]' ? [balanceEl] : []
      }
    });
    vm.runInContext(
      'var backNavigation=null,resolveConfirmation;\n' + ['ask', 'cancelDialog', 'backToLobby', 'resetOfflineProgress', 'updateWallet', 'fail'].map(body).join('\n'),
      ctx
    );

    ctx.updateWallet();
    assert.equal(playEl.textContent, 'PLAY NOW');
    assert.equal(balanceEl.textContent, lang === 'pl' ? `Żetony offline: ${(5000).toLocaleString()}` : `${(5000).toLocaleString()} Offline Chips`);

    const backPromise = ctx.backToLobby();
    await new Promise(setImmediate);
    assert.equal(nodes.offlineConfirmTitle.textContent, lang === 'pl' ? 'Wrócić do lobby?' : 'Return to lobby?');
    assert.equal(nodes.offlineConfirmCopy.textContent, lang === 'pl' ? 'Gra offline zostanie zapisana. Wrócisz do niej przyciskiem „Wznów grę”.' : 'Your Offline game will be saved. You can continue later using Resume.');
    assert.equal(nodes.offlineConfirmCancel.textContent, lang === 'pl' ? 'Graj dalej' : 'Keep playing');
    assert.equal(nodes.offlineConfirmYes.textContent, lang === 'pl' ? 'Wróć do lobby' : 'Return to lobby');
    dialog.close('cancel');
    await backPromise;

    const resetPromise = ctx.resetOfflineProgress();
    await new Promise(setImmediate);
    assert.equal(nodes.offlineConfirmTitle.textContent, lang === 'pl' ? 'Wyzeruj postęp offline' : 'Reset Offline Progress');
    assert.equal(nodes.offlineConfirmCopy.textContent, lang === 'pl' ? 'Usunąć żetony offline i zapisaną grę z tego urządzenia? Żetony CH online się nie zmienią.' : 'Discard only this device’s Offline Chips and Offline session? Online CH is unaffected.');
    assert.equal(nodes.offlineConfirmCancel.textContent, lang === 'pl' ? 'Anuluj' : 'Cancel');
    assert.equal(nodes.offlineConfirmYes.textContent, lang === 'pl' ? 'Potwierdź' : 'Confirm');
    dialog.close('cancel');
    await resetPromise;

    ctx.fail(new Error('This browser cannot safely save Offline play'));
    assert.equal(nodes.offlineError.textContent, lang === 'pl' ? 'Ta przeglądarka nie może bezpiecznie zapisać gry offline' : 'This browser cannot safely save Offline play');
    ctx.fail(new Error('Not enough Offline Chips for this buy-in'));
    assert.equal(nodes.offlineError.textContent, lang === 'pl' ? 'Za mało żetonów offline na to wpisowe' : 'Not enough Offline Chips for this buy-in');
    ctx.fail(new Error('quota'));
    assert.equal(nodes.offlineError.textContent, 'quota');
  }
});
