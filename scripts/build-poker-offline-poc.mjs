import { readFile, writeFile, readdir } from 'node:fs/promises';
import { build } from 'esbuild';
import { parse } from 'acorn';
import { createHash } from 'node:crypto';

// Generated artifacts are checked in so normal Netlify builds need no extra setup.
// Replace only explicit function bodies; fail closed if renderer seams drift.
let renderer = await readFile('poker/poker-v2.js', 'utf8');
const replacements = {
  init: `
    selectElements();
    preloadTableCues();
    try {
    var offline = window.PokerOffline;
    var session = offline.read().session;
    if (!session) { window.location.replace('/poker/index.html'); return; }
    tableId = session.tableId;
    state = createEmptyLiveState(tableId, offline.human);
    state.wsReady = true; state.reconnectGate = false;
    socialPreferencesIdentity = 'offline-human';
    var themeReady = Promise.resolve(applyTableTheme(resolveTableThemeId(tableId)));
    bindControls();
    bindMenu();
    startTurnClock();
    [els.menuLeave, els.rebuyLobbyBtn].forEach(function(el){ if (el) el.addEventListener('click', function(){ resetQueuedPreactionState(); renderControls(); }); });
    if (els.sceneViewport && window.ResizeObserver) new ResizeObserver(scheduleLayoutPresentationRefresh).observe(els.sceneViewport);
    window.addEventListener('resize', scheduleLayoutPresentationRefresh);
    offline.start(function(payload){
      var frame = {kind:'stateSnapshot', initial:!state.hasAppliedAuthoritativeSnapshot, cardFxEligible:!!state.hasAppliedAuthoritativeSnapshot};
      var previousVisual = captureVisualSnapshot(), previousHandId = state.handId;
      observeCelebrationSnapshot(payload, frame);
      if(payload.seats)payload.seats.forEach(function(seat){if(seat.userId===offline.human)seat.profile={handle:'offline-player',displayName:'You',avatar:{type:'default',variant:offline.avatarVariant()}};});
      mergeSnapshot(payload, frame);
      if (previousHandId && previousHandId !== state.handId) resetQueuedPreactionState();
      state.hasAppliedAuthoritativeSnapshot = true;
      if (offline.isActive()) maybeExecuteQueuedPreaction();
      state.statusText = 'OFFLINE · Offline Chips';
      render();
      var nextVisual = captureVisualSnapshot();
      animateChipDiff(previousVisual, nextVisual, frame);
      animateCardDiff(previousVisual, nextVisual, frame);
      [els.menuSignIn, els.joinBtn].forEach(function(el){ if(el) el.hidden = true; });
    }, handleTableReaction, function(){ resetQueuedPreactionState(); renderControls(); }, function(){ return prepareOfflineFrame(themeReady); });
    } catch(error) { if(error.code === 'OFFLINE_STORAGE_INVALID'){window.location.replace('/poker/index.html');return;} document.getElementById('offlineError').textContent = offlineErrorText(error && error.message ? error.message : ''); }
  `,
  bindDestinationLink: `if (link) link.addEventListener('click', function(event){ event.preventDefault(); closeMenu(); window.PokerOffline.backToLobby().catch(function(error){ setError(error.message); }); });`,
  isWsReady: 'return window.PokerOffline.isActive();',
  sendCommand: `if (methodName !== 'sendAct') return Promise.reject(new Error('Unavailable offline')); return window.PokerOffline.act({type:payload.action, amount:payload.amount, handId:payload.handId});`,
  leaveAndReturnToLobby: `return window.PokerOffline.leave().then(function(){ window.location.assign('/poker/index.html'); }).catch(function(error){setError(error.message);});`,
  requestManualRebuy: `return window.PokerOffline.rebuy().catch(function(error){setError(error.message);});`,
  sendReaction: `if (Date.now() < reactionControlUntilMs || !deriveCurrentSeat()) return Promise.resolve(); closeReactionMenu(); window.PokerOffline.reaction(reactionKey); startReactionCooldown(); return Promise.resolve({ok:true});`,
  sendTargetedReaction: `if (Date.now() < reactionControlUntilMs || !deriveCurrentSeat() || targetSeatNo === 1) return Promise.resolve(); window.PokerOffline.reaction('nice_hand', targetSeatNo); startReactionCooldown(); return Promise.resolve({ok:true});`,
  syncAccountHud: `if (els.accountHud) { var data = window.PokerOffline.read(); els.accountHud.hidden = false; els.accountHud.textContent = tf('pokerOffHud', { amount: formatNumber(data.wallet) }, 'OFFLINE · ' + formatNumber(data.wallet) + ' Offline Chips'); els.accountHud.title = t('pokerOffHudTitle', 'Device-local Offline Chips'); }`,
  renderAccountHud: 'return;',
  refreshAccountHud: 'syncAccountHud();',
  renderRebuyPanel: `
    if (!els.rebuyPanel) return;
    var data = window.PokerOffline.read(), session = data.session;
    var show = !!session && session.state.phase === 'SETTLED' && session.state.stacks['offline-human'] < 2;
    els.rebuyPanel.hidden = !show;
    if (!show) return;
    if (els.rebuyTitle) els.rebuyTitle.textContent = t('pokerOffOutOfChips', 'Out of Offline Chips');
    if (els.rebuyCopy) els.rebuyCopy.textContent = t('pokerOffRebuyCopy', 'Rebuy uses your Offline Chips. No automatic rebuy.');
    if (els.rebuyBalance) els.rebuyBalance.textContent = tf('pokerOffRebuyBalance', { wallet: data.wallet, buyIn: session.buyIn }, data.wallet + ' Offline Chips · Buy-in ' + session.buyIn);
    if (els.rebuyBtn) { els.rebuyBtn.disabled = data.wallet < session.buyIn - session.state.stacks['offline-human']; els.rebuyBtn.textContent = t('pokerOffRebuy', 'Rebuy'); }
    if (els.rebuyLobbyBtn) els.rebuyLobbyBtn.textContent = t('pokerOffLeave', 'Leave');
    if (els.rebuyWatchBtn) els.rebuyWatchBtn.hidden = true;
    if (els.rebuyAccountLink) els.rebuyAccountLink.hidden = true;
  `,
  replayGuest: 'return;',
  takeLobbyJoin: 'return null;',
  persistSocialPreferences: 'return;',
  klog: 'return;'
};
const createAccountBonus = "t('pokerCreateAccountBonus', 'Create account and get 500 CH Welcome Bonus')";
if (!renderer.includes(createAccountBonus)) throw new Error('Offline create account seam changed');
const winnerAmountSeam = "amount.textContent = '+' + formatNumber(winner.amount) + ' CH';";
if (!renderer.includes(winnerAmountSeam)) throw new Error('Offline winner amount seam changed');
const errorTextSeam = "var errorText = state.errorText === SNAPSHOT_RECOVERY_TIMEOUT_COPY\n        ? t('pokerSnapshotRecoveryTimeout', SNAPSHOT_RECOVERY_TIMEOUT_COPY)\n        : (state.errorText || '');";
if (!renderer.includes(errorTextSeam)) throw new Error('Offline error text seam changed');
renderer = renderer
  .replace(createAccountBonus, "t('pokerOffTitle', 'Poker Offline')")
  .replace(winnerAmountSeam, "amount.textContent = '+' + formatNumber(winner.amount) + (currentPokerLang() === 'pl' ? '' : ' Offline Chips');")
  .replace(errorTextSeam, "var errorText = state.errorText === SNAPSHOT_RECOVERY_TIMEOUT_COPY\n        ? t('pokerSnapshotRecoveryTimeout', SNAPSHOT_RECOVERY_TIMEOUT_COPY)\n        : offlineErrorText(state.errorText || '');")
  .replace(/ CH\b/g, ' Offline Chips');
const rebuyBack = "if (els.rebuyLobbyBtn) els.rebuyLobbyBtn.addEventListener('click', leaveAndReturnToLobby);";
if (!renderer.includes(rebuyBack)) throw new Error('Offline rebuy Back seam changed');
renderer = renderer.replace(rebuyBack, "if (els.rebuyLobbyBtn) els.rebuyLobbyBtn.addEventListener('click', function(){ openLeaveConfirm('/poker/index.html'); });");
// Offline awaits the common theme loader; Online source behavior remains unchanged.
const sceneAssets = (await readdir('poker/assets/scene')).filter(name=>/\.(webp|svg|png)$/.test(name)).sort().map(name=>'/poker/assets/scene/'+name);
function offlineThemeBody(body){
  const changes = [
    ["if (!theme || !theme.assets || theme.id === 'classic-casino') return;", "if (!theme || !theme.assets) return Promise.resolve();"],
    ['Promise.all(theme.assets.map(function(file){', 'return Promise.all(theme.assets.map(function(file){ return \'/poker/assets/themes/\' + theme.id + \'/\' + file; }).concat(' + JSON.stringify(sceneAssets) + ').map(function(file){'],
    ['new Promise(function(resolve, reject){', 'new Promise(function(resolve){'],
    ["if (loaded) resolve();", "resolve(loaded);"],
    ["          else reject(new Error('Theme artwork unavailable'));", ""],
    ['image.onload = function(){ finish(image.naturalWidth > 0); };', 'image.onload = function(){ if(image.decode) image.decode().then(function(){ finish(image.naturalWidth > 0); },function(){ finish(false); }); else finish(image.naturalWidth > 0); };'],
    ["image.src = '/poker/assets/themes/' + theme.id + '/' + file;", 'image.src = file;'],
    ['})).then(function(){', '})).then(function(loaded){'],
    ["els.screen.setAttribute('data-table-theme', theme.id);", "if(loaded.every(Boolean) && theme.id !== 'classic-casino') els.screen.setAttribute('data-table-theme', theme.id); else if(!loaded.every(Boolean)) klog('poker_table_theme_load_failed', {themeId:theme.id});"]
  ];
  for(const [from,to] of changes){if(!body.includes(from))throw new Error('Offline theme loader seam changed: '+from);body=body.replace(from,to);}
  return body;
}
renderer = renderer.replace('  function init(){', `  var OFFLINE_ERROR_KEYS = {
    'This browser cannot safely save Offline play': 'pokerOffErrNoLocks',
    'Not enough Offline Chips for this buy-in': 'pokerOffErrBuyInFunds',
    'Not enough Offline Chips for Rebuy': 'pokerOffErrRebuyFunds',
    'Offline storage is corrupt; reset local offline data to continue': 'pokerOffErrStorageCorrupt',
    'Unsupported offline storage': 'pokerOffErrStorageUnsupported',
    'Invalid offline storage session': 'pokerOffErrStorageSession',
    'Invalid offline storage roster': 'pokerOffErrStorageRoster',
    'Invalid offline storage clock': 'pokerOffErrStorageClock',
    'Invalid offline storage bot timer': 'pokerOffErrStorageBotTimer',
    'Offline session changed in another tab; resume it': 'pokerOffErrSessionChanged',
    'No offline session': 'pokerOffErrNoSession',
    'Not your turn': 'pokerOffErrNotYourTurn',
    'Invalid Offline Chips buy-in': 'pokerOffErrInvalidBuyIn',
    'Leave the current session before New Game': 'pokerOffErrLeaveFirst',
    'Offline deal failed': 'pokerOffErrDealFailed',
    'Hand is not settled': 'pokerOffErrNotSettled',
    'Rebuy or Leave to continue': 'pokerOffErrRebuyOrLeave',
    'Offline rollover failed': 'pokerOffErrRolloverFailed',
    'Offline hand cannot finish': 'pokerOffErrHandUnfinished',
    'Offline hand did not settle': 'pokerOffErrHandNotSettled',
    'Rebuy requires settled hand': 'pokerOffErrRebuySettled',
    'Offline confirmation unavailable': 'pokerOffErrConfirmUnavailable',
    'Unavailable offline': 'pokerOffErrUnavailable'
  };
  function offlineErrorText(message){
    if (!message) return '';
    var key = Object.prototype.hasOwnProperty.call(OFFLINE_ERROR_KEYS, message) ? OFFLINE_ERROR_KEYS[message] : '';
    return key ? t(key, message) : message;
  }
  function prepareOfflineFrame(themeReady){
    return themeReady.then(function(){
      render();
      var images = Array.prototype.map.call(els.screen.querySelectorAll('img'), function(image){
        return new Promise(function(resolve){
          var timeout = window.setTimeout(resolve, 15000);
          Promise.resolve(image.decode ? image.decode() : undefined).catch(function(){}).then(function(){ window.clearTimeout(timeout); resolve(); });
        });
      });
      return Promise.all(images.concat(document.fonts ? document.fonts.ready : Promise.resolve()));
    }).then(function(){
      return new Promise(function(resolve){
        window.requestAnimationFrame(function(){
          render();fitTableScene();
          window.requestAnimationFrame(function(){fitTableScene();markBootReady();resolve();});
        });
      });
    });
  }
  function init(){`);
const ast = parse(renderer, { ecmaVersion: 'latest' });
const edits = [];
function visit(node) {
  if (!node || typeof node !== 'object') return;
  if (node.type === 'FunctionDeclaration' && node.id?.name === 'applyTableTheme') replacements.applyTableTheme = offlineThemeBody(renderer.slice(node.body.start+1,node.body.end-1));
  if (node.type === 'FunctionDeclaration' && Object.hasOwn(replacements, node.id?.name)) {
    edits.push({ start: node.body.start + 1, end: node.body.end - 1, value: replacements[node.id.name], name: node.id.name });
  }
  for (const value of Object.values(node)) {
    if (Array.isArray(value)) value.forEach(visit);
    else if (value && typeof value === 'object') visit(value);
  }
}
visit(ast);
if (edits.length !== Object.keys(replacements).length) throw new Error('Offline renderer seams changed');
for (const edit of edits.sort((a,b) => b.start-a.start)) renderer = renderer.slice(0,edit.start) + edit.value + renderer.slice(edit.end);
await writeFile('poker/offline/renderer.generated.js', '// GENERATED from poker/poker-v2.js by scripts/build-poker-offline-poc.mjs; do not edit.\n' + renderer);
await build({ entryPoints: ['poker/offline/browser-entry.mjs'], outfile: 'poker/offline/game.generated.js', bundle: true, format: 'iife', platform: 'browser', target: 'es2020', define: { 'process.env.WS_POKER_TURN_MS': 'undefined' }, alias: { 'node:crypto': './poker/offline/browser-crypto.mjs' }, banner: { js: '// GENERATED from shared accepted WS rules and strategy. Do not edit.' } });

let html = await readFile('poker/table-v2.html','utf8');
html = html.replace('id="pokerLobbyLink" href="/poker/"', 'id="pokerLobbyLink" href="/poker/index.html"');
// This is a transformation of a checked-in source format, not an HTML sanitizer.
// The online-only handoff is the one multi-line script in the table shell.
html = html.replace(/^  <script data-poker-entry>[\s\S]*?<\/script>\n/m, '');
// All remaining scripts must be single-line elements.
html = html.split('\n').filter(line => !line.trimStart().startsWith('<script ')).join('\n');
if (/<script/i.test(html)) throw new Error('Unsupported script markup in V2 source');
// The local game has no tournament feed or paid entry.
html = html.split('\n').filter(line => !line.includes('href="/css/poker-sitgo.css"') && !line.includes('id="pokerSitGoTableUi"')).join('\n');
html = html.split('\n').filter(line => !(line.trimStart().startsWith('<link ') && line.includes('https://'))).join('\n');
function buildOfflineI18n(i18nSource){
  const i18nAst = parse(i18nSource, { ecmaVersion: 'latest' });
  const i18nEdits = [];
  const preserveChKeys = new Set(['offlineChipsNotice', 'pokerOffResetCopy', 'pokerOffSettingsHint']);
  function visitI18n(node){
    if (!node || typeof node !== 'object') return;
    if (node.type === 'Property' && node.value?.type === 'ObjectExpression'){
      const keyName = node.key?.name || node.key?.value;
      if (typeof keyName === 'string' && !preserveChKeys.has(keyName)){
        for (const prop of node.value.properties){
          const lang = prop.key?.name || prop.key?.value;
          if ((lang === 'en' || lang === 'pl') && prop.value?.type === 'Literal' && typeof prop.value.value === 'string'){
            const orig = prop.value.value;
            const next = lang === 'en'
              ? orig.replace(/ CH\b/g, ' Offline Chips')
              : orig.replace(/(\{[a-zA-Z0-9_]+\}) CH\b/g, '$1').replace(/ CH\b/g, ' żetonów offline');
            if (next !== orig) i18nEdits.push({ start: prop.value.start, end: prop.value.end, value: JSON.stringify(next) });
          }
        }
      }
    }
    for (const value of Object.values(node)){
      if (Array.isArray(value)) value.forEach(visitI18n);
      else if (value && typeof value === 'object') visitI18n(value);
    }
  }
  visitI18n(i18nAst);
  let out = i18nSource;
  for (const edit of i18nEdits.sort((a, b) => b.start - a.start)) out = out.slice(0, edit.start) + edit.value + out.slice(edit.end);
  return '// GENERATED from js/i18n.js by scripts/build-poker-offline-poc.mjs; do not edit.\n' + out;
}
const scriptPaths = ['i18n.generated.js', 'avatar-catalog.generated.js', 'christmas.generated.js', 'game.generated.js', 'renderer.generated.js'];
await writeFile('poker/offline/i18n.generated.js', buildOfflineI18n(await readFile('js/i18n.js', 'utf8')));
await writeFile('poker/offline/avatar-catalog.generated.js',await readFile('js/profile-avatar-catalog.js'));
await writeFile('poker/offline/christmas.generated.js',await readFile('js/seasonal/christmas.js'));
const scriptHashes = await Promise.all(scriptPaths.map(async name => 'sha256-' + createHash('sha256').update(await readFile('poker/offline/' + name)).digest('base64')));
// Scoped to this isolated page: also excludes Netlify's injected Preview toolbar.
const policy = "default-src 'none'; script-src " + scriptHashes.map(hash => "'" + hash + "'").join(' ') + "; style-src 'self' 'unsafe-inline'; img-src 'self' data:; base-uri 'self'; connect-src 'none'; frame-src 'none'; form-action 'none'";
html = html.replace('<head>', '<head><meta http-equiv="Content-Security-Policy" content="' + policy + '"><base href="/poker/">');
const chips = await readdir('poker/assets/chips');
html = html.replace('</head>', chips.filter(name => /\.(png|webp|svg)$/.test(name)).map(name => '<link rel="preload" as="image" href="/poker/assets/chips/' + name + '">').join('') + '</head>');
html = html.replace('</head>', '<link rel="stylesheet" href="/poker/offline/offline.css"></head>');
// Local controls live inside the shared menu, never before the 100dvh table.
html = html.replace('<nav class="poker-menu-panel" id="pokerMenuPanel" hidden>', '<nav class="poker-menu-panel" id="pokerMenuPanel" hidden><section id="offlineSessionControls" class="offline-session" aria-label="Local offline session" data-i18n-aria="pokerOffSessionAria"><strong data-offline-balance></strong><button id="offlineRebuy" class="poker-menu-action" type="button" data-i18n="pokerOffRebuy">Rebuy</button><p id="offlineError" role="alert"></p></section>');
const lobbyHtml = await readFile('poker/index.html','utf8');
const confirmation = lobbyHtml.split('<!-- offline-confirm:start -->')[1]?.split('<!-- offline-confirm:end -->')[0];
if (!confirmation) throw new Error('Offline confirmation source missing');
html = html.replace('</body>', confirmation + '</body>');
html = html.replace('</head>', scriptPaths.map((name, i) => '<script src="/poker/offline/' + name + '" integrity="' + scriptHashes[i] + '" defer></script>').join('\n') + '</head>');
html = html.replace(/ CH\b/g, ' Offline Chips');
const htmlSeams = [
  ['data-i18n="pokerTablePageTitle">Poker Table v2 - Arcade Hub', 'data-i18n="pokerOffPageTitle">Poker Offline — Offline Chips'],
  ['data-i18n="pokerGuestInfoPractice">Practice poker', 'data-i18n="pokerOffGuestPractice">Poker Offline'],
  ['data-i18n="pokerGuestInfoBonus">Create an account to unlock 500 Offline Chips, multiplayer, XP and persistent chips.', 'data-i18n="pokerOffGuestBonus">Offline Chips stay on this device.'],
  ['id="pokerV2RebuyTitle" data-i18n="pokerOutOfChips">Out of chips', 'id="pokerV2RebuyTitle" data-i18n="pokerOffOutOfChips">Out of Offline Chips'],
  ['id="pokerV2RebuyCopy" data-i18n="pokerOutOfChipsCopy">The table will keep playing. Buy in to join the next hand.', 'id="pokerV2RebuyCopy" data-i18n="pokerOffRebuyCopy">Rebuy uses your Offline Chips. No automatic rebuy.'],
  ['id="pokerV2RebuyBtn" data-i18n="pokerBuyInAction">Buy in', 'id="pokerV2RebuyBtn" data-i18n="pokerOffRebuy">Rebuy'],
  ['data-i18n="pokerReturnToLobby" id="pokerV2RebuyLobbyBtn">Return to lobby', 'data-i18n="pokerOffLeave" id="pokerV2RebuyLobbyBtn">Leave'],
  ['aria-label="Close table settings">×</button></div>', 'aria-label="Close table settings">×</button></div><p class="poker-social-settings__hint" data-i18n="pokerOffSettingsHint">Offline Chips and your game are saved on this device, independently of online CH. Clearing app data removes Offline progress.</p><button id="offlineReset" class="poker-live-btn" type="button" data-i18n="pokerOffResetTitle">Reset Offline Progress</button>']
];
for (const [from, to] of htmlSeams) {
  if (!html.includes(from)) throw new Error('Offline HTML seam changed: ' + from);
  html = html.replace(from, to);
}
await writeFile('poker/offline/play.html', '<!-- GENERATED from poker/table-v2.html; isolated local session -->\n' + html.replace(/[ \t]+$/gm, ''));
