// #797 Scheduled Sit & Go: client state, API calls and UI (lobby card, Arcade Hub strip, table bar, banners,
// result and start dialogs). Contract: specs/797-sit-and-go/plan.md. Plain browser script (no modules).
(function(){
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (window.PokerSitGo) return;

  var ENDPOINT = '/.netlify/functions/poker-tournaments';
  var KEY_RE = /^[A-Za-z0-9_-]{8,128}$/;
  var RESULT_SEEN_PREFIX = 'poker:sitgo:result-seen:';
  // session: bumped when the signed-in identity changes; replies of an older session are dropped.
  var state = { summary: null, offsetMs: 0, listeners: [], busy: false, error: null, lastWsAt: 0, lastWsClockAt: 0, session: 0, expectMe: false };

  function klog(kind, data){
    try { if (window.KLog && typeof window.KLog.log === 'function') window.KLog.log(kind, data || {}); } catch (_err){}
  }
  function t(key, fallback){
    try {
      var value = window.I18N && typeof window.I18N.t === 'function' ? window.I18N.t(key) : null;
      return value && value !== key ? value : fallback;
    } catch (_err){ return fallback; }
  }
  function tf(key, values, fallback){
    var text = t(key, fallback);
    return String(text).replace(/\{([a-zA-Z0-9_]+)\}/g, function(match, name){
      return values && values[name] != null ? String(values[name]) : match;
    });
  }
  function lang(){
    try { return window.I18N && typeof window.I18N.getLang === 'function' && window.I18N.getLang() === 'pl' ? 'pl' : 'en'; } catch (_err){ return 'en'; }
  }
  function num(value){
    var n = Number(value);
    if (!isFinite(n)) return '—';
    var text = Math.trunc(n).toLocaleString('en-US');
    return lang() === 'pl' ? text.replace(/,/g, ' ') : text;
  }
  function placeText(place, shared){
    var p = Number(place);
    if (!p) return '';
    var range = shared && Number(shared) > 1 ? p + '–' + (p + Number(shared) - 1) : String(p);
    if (lang() === 'pl') return range + '.';
    if (shared && Number(shared) > 1) return range;
    var mod100 = p % 100;
    var suffix = mod100 >= 11 && mod100 <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[p % 10] || 'th');
    return p + suffix;
  }
  function el(tag, className, text){
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }
  function inView3d(){
    var screen = document.getElementById('pokerTableScreen');
    return !!(screen && screen.classList && screen.classList.contains('poker-view-3d'));
  }
  function seatDisplayName(seatNo, fallback){
    var node = document.querySelector('#pokerSeatNameLayer [data-seat-no="' + Number(seatNo) + '"] .poker-seat-name');
    var text = node && typeof node.textContent === 'string' ? node.textContent.trim() : '';
    return text || fallback;
  }
  function isVisibleElement(node){
    if (!node) return false;
    var cur = node;
    while (cur && typeof cur === 'object'){
      if (cur.hidden === true) return false;
      cur = cur.parentNode;
    }
    if (typeof window.getComputedStyle === 'function'){
      var cs = window.getComputedStyle(node);
      if (cs && (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0')) return false;
    }
    var box = typeof node.getBoundingClientRect === 'function' ? node.getBoundingClientRect() : null;
    return !!(box && box.width > 0 && box.height > 0);
  }
  function offerHasAtMost6Seats(offer){
    if (!offer) return true;
    var count = offer.seats != null ? offer.seats : offer.maxSeats;
    if (count == null) return true;
    var n = Number(count);
    return Number.isFinite(n) && n <= 6;
  }
  function createBgPreloader(isBusyFn){
    var ctrl = null;
    var done = false; // loaded, or failed: the table loads its files itself in any case
    function abort(){
      if (ctrl){
        try { ctrl.abort(); } catch (_err){}
        ctrl = null;
      }
    }
    function sync(active){
      var api = window.PokerTable3D;
      var avail = !!(api && typeof api.available === 'function' && api.available());
      var on = !!(avail && typeof api.choice === 'function' && api.choice());
      if (!active || !avail || !on){
        abort();
        return;
      }
      // A download that cannot be stopped is not started: the table loads its files itself.
      if (ctrl || done || typeof api.preload !== 'function' || typeof AbortController !== 'function') return;
      if (typeof isBusyFn === 'function' && isBusyFn()) return;
      var nextCtrl = new AbortController();
      ctrl = nextCtrl;
      try {
        Promise.resolve(api.preload({ signal: nextCtrl.signal })).then(function(){
          if (ctrl === nextCtrl){
            done = true;
            ctrl = null;
          }
        }, function(err){
          if (ctrl === nextCtrl){
            done = true;
            ctrl = null;
            if (!(err && err.name === 'AbortError') && !nextCtrl.signal.aborted){
              klog('sitgo_3d_preload_error', { message: err && err.message ? String(err.message) : 'unknown' });
            }
          }
        });
      } catch (err){
        done = true;
        ctrl = null;
        klog('sitgo_3d_preload_error', { message: err && err.message ? String(err.message) : 'unknown' });
      }
    }
    return { sync: sync, abort: abort };
  }

  // ---- clock and freshness ---------------------------------------------------------------------------------

  function nowMs(){ return Date.now() + state.offsetMs; }
  // WS frame times win; an HTTP time is used only while no WS frame arrived recently.
  function noteServerTime(iso, ageSeconds, fromWs){
    var ms = Date.parse(iso || '');
    if (!isFinite(ms)) return;
    if (fromWs) {
      // An older frame never moves the clock back past a newer one.
      if (state.lastWsServerMs && ms < state.lastWsServerMs) return;
      state.lastWsServerMs = ms;
      state.lastWsClockAt = Date.now();
    } else if (Date.now() - state.lastWsClockAt < 30000) return;
    state.offsetMs = ms + (Number(ageSeconds) > 0 ? Number(ageSeconds) * 1000 : 0) - Date.now();
  }
  function msUntil(iso){ return Date.parse(iso || '') - nowMs(); }
  function countdown(iso){
    var ms = Date.parse(iso || '') - nowMs();
    if (!isFinite(ms)) return '--:--';
    var total = Math.max(0, Math.ceil(ms / 1000));
    var h = Math.floor(total / 3600);
    var m = Math.floor((total % 3600) / 60);
    var s = total % 60;
    var mm = (m < 10 ? '0' : '') + m;
    var ss = (s < 10 ? '0' : '') + s;
    return h ? h + ':' + mm + ':' + ss : mm + ':' + ss;
  }

  function notify(){
    for (var i = 0; i < state.listeners.length; i += 1){
      try { state.listeners[i](state.summary); } catch (_err){}
    }
  }
  function subscribe(fn){
    if (typeof fn !== 'function') return function(){};
    state.listeners.push(fn);
    return function(){ var i = state.listeners.indexOf(fn); if (i >= 0) state.listeners.splice(i, 1); };
  }

  // Keeps the newest summary by its own serverTime (contract: not by the frame time).
  function applySummary(summary, source){
    if (!summary || typeof summary !== 'object' || typeof summary.serverTime !== 'string') return false;
    var incoming = Date.parse(summary.serverTime);
    var current = state.summary ? Date.parse(state.summary.serverTime) : -Infinity;
    if (!isFinite(incoming) || incoming < current) return false;
    // HTTP and WS share this boundary. Old servers send only the flat fields.
    var registration = summary.me && summary.me.registration;
    if (registration){
      summary = Object.assign({}, summary, { me: Object.assign({}, summary.me, {
        registeredKind: registration.kind, registeredSlotAt: registration.slotAt, entryId: registration.entryId
      }) });
    }
    // A signed-in view keeps its last good `me` when a newer summary arrives without one (contract).
    if (!Object.prototype.hasOwnProperty.call(summary, 'me') && state.expectMe && state.summary && state.summary.me){
      var merged = {};
      for (var k in summary) if (Object.prototype.hasOwnProperty.call(summary, k)) merged[k] = summary[k];
      merged.me = state.summary.me;
      summary = merged;
    }
    if (summary.me) state.expectMe = true;
    var previousMe = state.summary && state.summary.me;
    state.summary = summary;
    if (state.error && !failedOffer(summary)) state.error = null;
    if (previousMe && previousMe.entryId && summary.me && summary.me.activeTournament &&
        Math.abs(msUntil(previousMe.registeredSlotAt)) < 30000 && !state.waiting){
      announceStart(summary.me.activeTournament.tableId);
    }
    maybeShowLobbyResult(summary);
    if (source === 'ws') state.lastWsAt = Date.now();
    notify();
    return true;
  }
  // WS lobby frame: `tournaments` absent means "no change".
  function applyLobbyFrame(payload, ts){
    if (ts) noteServerTime(ts, 0, true);
    if (payload && payload.tournaments) applySummary(payload.tournaments, 'ws');
  }
  // Identity change (sign-in, sign-out, other account): forget everything of the previous session.
  function clearSummary(ownerId){
    state.session += 1;
    if (state.waiting) state.waiting.dispose();
    state.refreshCash = null;
    if (countdownNode) countdownNode.hidden = true;
    state.ownerId = ownerId || null;
    table.view = null;
    table.ctx = {};
    table.snapshotMs = 0;
    table.seenEvents = {};
    table.startChecked = null;
    table.detailsFor = null;
    table.prizesOpen = false;
    if (table.bannerTimer) clearTimeout(table.bannerTimer);
    if (table.root) {
      table.root.line.setAttribute('aria-expanded', 'false');
      renderTable();
    }
    var awards = document.getElementById('sitgoAwards');
    if (awards) awards.remove();
    // A start prompt of the previous account is closed without running its action.
    var open = document.getElementById('pokerSitGoStart');
    if (open && open.dispose) open.dispose();
    if (open && open.parentNode) open.parentNode.removeChild(open);
    var result = document.getElementById('pokerSitGoResult');
    if (result && result.dispose) result.dispose();
    if (result && result.parentNode) result.parentNode.removeChild(result);
    startPromptShown = {};
    state.summary = null;
    state.busy = false;
    state.error = null;
    state.expectMe = false;
    notify();
  }

  // ---- API -------------------------------------------------------------------------------------------------

  function apiUrl(){ return window.ArcadeApi && typeof window.ArcadeApi.url === 'function' ? window.ArcadeApi.url(ENDPOINT) : ENDPOINT; }
  function accessToken(){
    try {
      var bridge = window.SupabaseAuthBridge;
      if (!bridge || typeof bridge.getAccessToken !== 'function') return Promise.resolve(null);
      return Promise.resolve(bridge.getAccessToken()).then(function(token){ return token || null; }, function(){ return null; });
    } catch (_err){ return Promise.resolve(null); }
  }
  // UI identity only. The server verifies the token and authorizes every action.
  // The token bridge can switch accounts before the auth listener runs.
  function tokenBelongsTo(token, owner){
    if (!owner || typeof token !== 'string') return false;
    try {
      var parts = token.split('.');
      if (parts.length !== 3) return false;
      var claims = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
      return typeof claims.sub === 'string' && claims.sub === owner;
    } catch (_err){ return false; }
  }
  function resetMismatchedIdentity(){
    clearSummary(null);
    if (state.lobby && state.lobby.onIdentityMismatch) state.lobby.onIdentityMismatch();
  }
  function newRequestKey(){
    var bytes = new Uint8Array(16);
    if (!window.crypto || typeof window.crypto.getRandomValues !== 'function') return '';
    window.crypto.getRandomValues(bytes);
    var out = '';
    for (var j = 0; j < bytes.length; j += 1) out += (bytes[j] < 16 ? '0' : '') + bytes[j].toString(16);
    return out;
  }
  function failure(code, status){
    var error = new Error(code);
    error.code = code;
    error.status = status || 0;
    return error;
  }
  function call(method, token, body){
    var headers = {};
    if (token) headers.Authorization = 'Bearer ' + token;
    if (body) headers['Content-Type'] = 'application/json';
    // A cached public summary is not evidence that the network has recovered.
    var fresh = method === 'GET' && window.PokerLobbyNetwork && window.PokerLobbyNetwork.offline;
    return fetch(apiUrl() + (state.waiting && method === 'GET' ? '?waiting=1' : ''), { method: method, headers: headers, body: body ? JSON.stringify(body) : undefined, credentials: 'omit', cache: fresh ? 'no-store' : 'default' })
      .then(function(res){
        return res.json().then(null, function(){
          // A body that cannot be read is a transport failure (retried like one), never a success.
          throw failure(res.ok || res.status >= 500 ? 'network_error' : 'unavailable', res.ok ? 0 : res.status);
        }).then(function(data){
          if (!res.ok) throw failure(data && typeof data.error === 'string' ? data.error : 'unavailable', res.status);
          return { data: data, age: Number(res.headers && res.headers.get ? res.headers.get('age') : 0) || 0 };
        });
      }, function(){ throw failure('network_error', 0); });
  }
  function fetchSummary(){
    var session = state.session;
    var network = window.PokerLobbyNetwork;
    var check = network && network.watchRead();
    return accessToken().then(function(token){
      if (session !== state.session) return state.summary;
      // Before lobby hydration only request public data. Never adopt another
      // account's private summary under the current identity.
      if (state.lobby && !state.ownerId) token = null;
      // Cash auth belongs to the table. Ignore a mismatched read until it rebinds.
      if (state.refreshCash && !tokenBelongsTo(token, state.ownerId)) return null;
      if ((state.waiting || (state.lobby && state.ownerId)) && !tokenBelongsTo(token, state.ownerId)){
        resetMismatchedIdentity();
        return null;
      }
      if (token) state.expectMe = true;
      return call('GET', token).then(function(result){
        if (session !== state.session) return state.summary;
        if (result.data && result.data.serverTime) noteServerTime(result.data.serverTime, token ? 0 : result.age, false);
        applySummary(result.data, 'http');
        if (check) check(result.age && !network.offline ? null : !!result.data.serverTime);
        return state.summary;
      });
    }).catch(function(error){
      if (check) check(!!error.status);
      throw error;
    });
  }
  // One user decision = one request key; the same key is used once more for a network error or 503.
  // `session` is the identity the user decided under; any change stops the operation before a request.
  function post(body, session, owner){
    var network = window.PokerLobbyNetwork;
    var connection = network && network.epoch;
    function same(){
      if (session !== state.session) throw failure('session_changed', 0);
      if (network && (network.offline || connection !== network.epoch)) throw failure('network_error', 0);
    }
    function send(){
      return accessToken().then(function(token){
        same();
        if (!tokenBelongsTo(token, owner)){
          resetMismatchedIdentity();
          throw failure('session_changed', 0);
        }
        if (!KEY_RE.test(body.requestKey)) throw failure('invalid_request', 400);
        return call('POST', token, body);
      });
    }
    return send().catch(function(error){
      same();
      if (error.code === 'network_error' || error.status === 503) return send();
      throw error;
    }).then(function(result){
      same();
      if (!result.data || result.data.ok !== true) throw failure('unavailable', 0);
      return result.data;
    });
  }
  function openForRegistration(offer){
    return !!offer && offer.registrationOpen === true && !offer.paused && offer.remaining !== 0 &&
      msUntil(offer.slotAt) > 0;
  }
  function act(action, offer, join){
    var summary = state.summary;
    if (state.busy || !summary || (window.PokerLobbyNetwork && window.PokerLobbyNetwork.offline)) return Promise.resolve(null);
    var body = null;
    var selected = offer || summary.next;
    if (action === 'register' && summary.enabled && openForRegistration(selected)) body = { action: 'register', slotAt: selected.slotAt,
      kind: selected.kind, entryCh: selected.entryCh, requestKey: newRequestKey() };
    if (action === 'unregister' && summary.me && summary.me.entryId) body = { action: 'unregister', entryId: summary.me.entryId, requestKey: newRequestKey() };
    if (!body) return Promise.resolve(null);
    var session = state.session;
    var owner = state.ownerId;
    state.busy = { kind: selected && selected.kind, slotAt: selected && selected.slotAt, action: action, join: !!join };
    state.error = null;
    notify();
    return post(body, session, owner).then(function(result){
      if (session !== state.session) return null;
      klog('poker_sitgo_' + action, { ok: true });
      // Refreshes the topbar balance (it listens for chips:balance).
      if (window.ChipsClient && typeof window.ChipsClient.fetchBalance === 'function'){
        try { window.ChipsClient.fetchBalance().catch(function(){}); } catch (_err){}
      }
      return result;
    }, function(error){
      if (session !== state.session) return null;
      var code = error && error.code ? error.code : 'error';
      state.error = { code: code, kind: state.busy.kind, slotAt: state.busy.slotAt, until: Date.now() + 8000 };
      klog('poker_sitgo_' + action + '_failed', { code: code, status: error && error.status || 0 });
      notify();
      return null;
    }).then(function(result){
      if (session !== state.session) return null;
      // A confirmed register-and-join can navigate now. The waiting room reads its own roster.
      if (result && join){
        state.busy = false;
        window.location.href = waitingUrl();
        return result;
      }
      return fetchSummary().catch(function(){ return null; }).then(function(){
        if (session !== state.session) return null;
        state.busy = false;
        notify();
        return result;
      });
    });
  }

  function errorText(code){
    var map = {
      qualification_required: ['sitgoNotQualified', 'No qualifying win before registration opened.'],
      unauthorized: ['sitgoErrUnauthorized', 'Sign in again to continue.'],
      access_restricted: ['sitgoErrRestricted', 'Your account cannot join tournaments right now.'],
      tournament_closed: ['sitgoErrClosed', 'Registration for this start is closed.'],
      tournament_on_hold: ['sitgoErrOnHold', 'Tournaments are paused for maintenance. Back soon.'],
      already_registered: ['sitgoErrAlreadyRegistered', 'You are already registered.'],
      already_playing: ['sitgoErrAlreadyPlaying', 'Finish your current tournament first.'],
      insufficient_funds: ['sitgoErrFunds', 'Not enough CH for the entry.'],
      rate_limited: ['sitgoErrRateLimited', 'Too many tries. Wait a moment.'],
      tournament_busy: ['sitgoErrTryAgain', 'Could not complete it. Try again.'],
      unavailable: ['sitgoErrTryAgain', 'Could not complete it. Try again.'],
      network_error: ['sitgoErrTryAgain', 'Could not complete it. Try again.']
    };
    var entry = map[code] || ['sitgoErrGeneric', 'Something went wrong. Try again.'];
    return t(entry[0], entry[1]);
  }

  // ---- shared view model -------------------------------------------------------------------------------------

  function lobbyUrl(){ return window.MOBILE_POKER_CONFIG ? '/poker/index.html#sitgo' : '/poker/#sitgo'; }
  function waitingUrl(){ return '/poker/table-v2.html?waiting=1'; }
  function tableUrl(tableId){ return '/poker/table-v2.html?tableId=' + encodeURIComponent(tableId); }
  function recentResult(me){
    var r = me && me.lastResult;
    if (!r || !r.tournamentId) return null;
    var finished = Date.parse(r.finishedAt || '');
    return isFinite(finished) && nowMs() - finished >= 24 * 3600 * 1000 ? null : r;
  }
  function resultText(r){
    var prize = r.prizeCh > 0 ? ' · +' + num(r.prizeCh) + ' CH' : '';
    return tf('sitgoPlace', { place: placeText(r.place, r.sharedPlaces) }, '{place} place') + prize;
  }
  var classic = 'SIT_AND_GO';
  function offers(summary){
    if (!summary) return [];
    return summary.events || (summary.next ? [summary.next] : []);
  }
  function failedOffer(summary){
    var error = state.error;
    if (!error || Date.now() >= error.until) return null;
    return offers(summary).find(function(offer){
      return offer.kind === error.kind && offer.slotAt === error.slotAt;
    });
  }
  function registeredOffer(summary){
    var me = summary && summary.me;
    return me && offers(summary).find(function(e){
      return (e.kind || classic) === (me.registeredKind || classic) && me.registeredSlotAt === e.slotAt;
    });
  }
  function nextOffer(summary){
    return registeredOffer(summary) || offers(summary).slice().sort(function(a,b){
      return Date.parse(a.slotAt) - Date.parse(b.slotAt);
    })[0];
  }
  function seriesTitle(series){
    return ({ christmas: '❄', midnight: '☾', royal: '♛', champions: '🏆' }[series.theme] || '♠') + ' ' + series.name;
  }

  function offerLabel(offer){
    if (offer && offer.series) return seriesTitle(offer.series);
    if (offer && offer.kind === 'SPECIAL') return 'Special · ' + ({500:'Silver',1000:'Gold',2500:'Platinum',5000:'High Roller'}[offer.entryCh] || 'Sit & Go');
    return 'Sit & Go · Classic';
  }
  function restriction(me, offer){
    if (offer && offer.remaining === 0 && (!me || !me.entryId)) return t('sitgoFull', 'All tables are full.');
    if (!me || !offer) return '';
    if (!me.entryId && !me.activeTournament && offer.series && offer.series.qualifyingDays){
      var check = me.eligibility && me.eligibility[offer.kind];
      if (!check || check.slotAt !== offer.slotAt) return t('sitgoVerifying', 'Checking qualification…');
      if (!check.eligible) return t('sitgoNotQualified', 'No qualifying win before registration opened.');
    }
    if (me.entryId && ((me.registeredKind || classic) !== (offer.kind || classic) || me.registeredSlotAt !== offer.slotAt)){
      return t('sitgoSwitch', 'Unregister first to switch tournaments.');
    }
    if (!me.entryId && !me.activeTournament && Number.isFinite(me.balanceCh) && me.balanceCh < offer.entryCh){
      return tf('sitgoMissing', { amount: num(offer.entryCh - me.balanceCh) }, 'You need {amount} more CH.');
    }
    return '';
  }

  function headline(summary){
    var next = summary && summary.next;
    var me = summary && summary.me;
    if (me && me.activeTournament && !next) return { text: t('sitgoRunning', 'Your tournament is running'), live: true };
    if (!summary || !summary.enabled || !next) return { text: t('sitgoNone', 'No tournament scheduled right now') };
    if (me && me.entryId && me.registeredSlotAt === next.slotAt && (me.registeredKind || classic) === (next.kind || classic) && next.paused)
      return { text: t('sitgoPaused', 'Back soon: short maintenance'), registered: true };
    if (next.paused) return { text: t('sitgoPaused', 'Back soon: short maintenance') };
    if (me && me.registeredSlotAt === next.slotAt && (me.registeredKind || classic) === (next.kind || classic)) return { text: tf('sitgoRegisteredStarts', { time: countdown(next.slotAt) }, 'Registered · starts in {time}'), registered: true };
    if (!next.registrationOpen && Date.parse(next.registrationOpensAt) > nowMs()) {
      return { text: tf('sitgoOpensIn', { time: countdown(next.registrationOpensAt) }, 'Registration opens in {time}') };
    }
    return { text: tf('sitgoStartsIn', { time: countdown(next.slotAt) }, 'Starts in {time}') };
  }
  function eventDetails(next){
    var date = new Date(next.slotAt).toLocaleString(lang() === 'pl' ? 'pl-PL' : 'en-GB',
      { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZoneName: 'short' });
    return date + (next.series && next.series.qualifyingDays ? ' · ' + t('sitgoWinRule', 'First place in the 30 days before registration opens') : '');
  }

  function prizeLine(next){
    if (!next) return '';
    var details = next.series ? eventDetails(next) + ' · ' : '';
    var prizes = (next.prizes || []).map(function(p){ return placeText(p.place) + ' ' + num(p.ch); }).join(' · ');
    return details + tf('sitgoEntryPool', { entry: num(next.entryCh), pool: num(next.prizePoolPerTableCh) }, 'Entry {entry} CH · Prize pool {pool} CH') + (prizes ? ' (' + prizes + ')' : '');
  }

  // ---- lobby card --------------------------------------------------------------------------------------------

  // The live table has its own destination. Offers of the same kind are future editions.
  function drawActiveGame(link, active){
    link.hidden = !active || !active.tableId;
    if (link.hidden) return;
    link.href = tableUrl(active.tableId);
    link.textContent = offerLabel(active) + ' · ' + t('sitgoGoToTable', 'Go to the table');
  }

  function mountLobbyCard(root, options){
    if (!root) return null;
    state.lobby = options || {};
    enableCountdown();
    var loading = document.getElementById('pokerSitGoLoading');
    var extras = document.getElementById('pokerTournamentExtras') || el('div', 'sitgo-offers');
    var feedback = document.getElementById('pokerSitGoFeedback') || el('div', 'poker-error');
    // A cached lobby document can predate the two slots.
    if (!extras.isConnected) document.querySelector('.poker-modes-grid').after(extras);
    if (!feedback.isConnected){
      feedback.setAttribute('role', 'status');
      extras.after(feedback);
    }
    var waitStarted = 0;
    var revealed = false;
    var available = null;
    // A display hint only. Offers and actions always come from a fresh summary.
    try { available = window.localStorage.getItem('poker:sitgo:available'); } catch (_err){}
    function endReveal(event){
      if (event.target === root && event.animationName === 'sitgo-gold') root.classList.remove('sitgo-reveal');
    }
    root.addEventListener('animationend', endReveal);
    root.addEventListener('animationcancel', endReveal);
    function updateLoading(summary){
      if (!loading) return;
      if (summary && typeof summary.enabled === 'boolean' && available !== String(summary.enabled)){
        available = String(summary.enabled);
        try { window.localStorage.setItem('poker:sitgo:available', available); } catch (_err){}
      }
      loading.hidden = !!summary || available === 'false';
      if (loading.hidden){ waitStarted = 0; return; }
      if (!waitStarted) waitStarted = Date.now();
      var slow = Date.now() - waitStarted >= 8000;
      var message = loading.querySelector('[role="status"]');
      if (slow && message.hidden) message.textContent = t('sitgoLoadingSlow', 'Still waiting for tournament data…');
      message.hidden = !slow;
      loading.setAttribute('aria-busy', String(!slow));
    }
    var container = el('div', 'sitgo-offers');
    root.before(container);
    var feature = el('div', 'sitgo-feature');
    feature.appendChild(root);
    var live = el('a', 'sitgo-current btn');
    var result = el('button', 'sitgo-recent');
    result.type = 'button';
    result.addEventListener('click', function(){ openLastResult(result.dataset.tournamentId); });
    var calendarOpen = false;
    var more = el('details', 'sitgo-more');
    var toggle = el('summary');
    var details = el('p', 'sitgo-details');
    more.append(toggle, details);
    feature.appendChild(more);
    container.appendChild(feature);
    // A rapid second tap can land on a different card when a registration moves up.
    var lastDecision = 0;
    function repeatedTap(){
      var now = Date.now();
      if (now - lastDecision < 600) return true;
      lastDecision = now;
      return false;
    }
    var preloader = createBgPreloader(options && options.isPreloadBusy);
    var cards = [];
    var cardOptions = Object.assign({}, options, { onView3dChange: function(){ render(); } });
    function render(){
      updateLoading(state.summary);
      var first = nextOffer(state.summary);
      var events = first ? [first].concat(offers(state.summary).filter(function(offer){ return offer !== first; })) : [];
      var me = state.summary && state.summary.me;
      var active = me && me.activeTournament;
      var last = recentResult(me);
      var signedIn = !!(options && typeof options.isSignedIn === 'function' && options.isSignedIn());
      var registered = !!(me && (me.entryId || active));
      var regOffer = registeredOffer(state.summary);
      var waitingSeats = me && me.waiting && me.waiting.seats;
      var preloadSeatsOk = offerHasAtMost6Seats(regOffer) && (waitingSeats == null || (Number.isFinite(Number(waitingSeats)) && Number(waitingSeats) <= 6));
      preloader.sync(signedIn && registered && preloadSeatsOk);
      // Only an offer belongs above the modes. Standalone links live below the grid.
      if (first && result.parentNode !== more) more.insertBefore(result, toggle.nextSibling);
      if (!first && result.parentNode !== extras) extras.appendChild(result);
      var failed = failedOffer(state.summary);
      var message = failed ? offerLabel(failed) + ' · ' + errorText(state.error.code) : '';
      if (feedback.textContent !== message) feedback.textContent = message;
      feedback.hidden = !message;
      // The collapsed offer has three rows. Show variable-length terms and payouts here.
      if (!first) more.open = false;
      else {
        if (calendarOpen) more.open = true;
        var start = calendarOpen && !first.series ? eventDetails(first) + ' · ' : '';
        var description = start + offerLabel(first) + ' · ' + prizeLine(first) + ' · ' +
          tf('sitgoRegisteredCount', { count: num(first.registeredTotal) }, 'Registered players: {count}');
        if (details.textContent !== description) details.textContent = description;
        var extra = events.length - 1;
        var labels = [t('sitgoDetails', 'Tournament details')];
        if (extra) labels.push(t('sitgoMore', 'More tournaments') + ' (' + extra + ')');
        if (last) labels.push(t('sitgoHistory', 'Last result'));
        var label = labels.join(' · ');
        if (toggle.title !== label){
          toggle.title = label;
          toggle.setAttribute('aria-label', label);
          toggle.textContent = extra ? '+' + extra : last ? '🏅' : 'ⓘ';
        }
      }
      drawActiveGame(live, active);
      if (!first && live.parentNode !== extras) extras.prepend(live);
      extras.hidden = !!first || (live.hidden && !last);
      result.hidden = !last;
      result.disabled = !last || !last.settled || !!state.busy;
      result.dataset.tournamentId = last ? last.tournamentId : '';
      if (last) result.textContent = offerLabel(last) + ' · ' + tf('sitgoLastResult', { result: resultText(last) }, 'Last result: {result}');
      var size = Math.max(1, events.length);
      while (cards.length < size){
        var node = cards.length ? el('article', 'card mc tile--sitgo') : root;
        if (cards.length) more.appendChild(node);
        cards.push({ node: node, draw: createCard(node, cardOptions, cards.length, repeatedTap, cards.length ? null : live) });
      }
      while (cards.length > size) cards.pop().node.remove();
      cards.forEach(function(card, index){ card.draw(events[index], calendarOpen); });
      if (!events.length) root.hidden = true;
      container.hidden = root.hidden;
      if (!revealed && !root.hidden && events.length){
        revealed = true;
        root.classList.add('sitgo-reveal');
      }
    }
    var unsubscribe = subscribe(render);
    var unsubscribe3d = window.PokerTable3D && typeof window.PokerTable3D.onChange === 'function'
      ? window.PokerTable3D.onChange(function(){ render(); })
      : function(){};
    startTicker();
    render();
    function showCalendar(open){
      calendarOpen = open;
      more.open = open;
      render();
    }
    return { render: render, showCalendar: showCalendar, destroy: function(){
      preloader.abort();
      unsubscribe3d();
      unsubscribe();
      while (cards.length > 1) cards.pop().node.remove();
      root.removeEventListener('animationend', endReveal);
      root.removeEventListener('animationcancel', endReveal);
      if (loading) loading.hidden = true;
      live.remove();
      result.remove();
      extras.hidden = feedback.hidden = true;
      feedback.textContent = '';
      container.replaceWith(root);
    } };
  }

  function createCard(root, options, index, repeatedTap, live){
    var opts = options || {};
    root.textContent = '';
    var media = el('div', 'im sitgo-card__media');
    var body = el('div', 'bd');
    var title = el('h3', '', t('sitgoTitle', 'Sit & Go'));
    title.id = 'pokerSitGoTitle' + (index || '');
    root.setAttribute('aria-labelledby', title.id);
    var head = el('p', 'sitgo-card__head');
    head.setAttribute('role', 'timer');
    var toggle3d = el('button', 'sitgo-card__3d', '3D');
    toggle3d.type = 'button';
    toggle3d.hidden = true;
    toggle3d.addEventListener('click', function(){
      if (root.hidden || toggle3d.hidden || toggle3d.disabled) return;
      var api = window.PokerTable3D;
      if (!api || typeof api.choose !== 'function') return;
      var current = typeof api.choice === 'function' && !!api.choice();
      api.choose(!current);
      if (typeof opts.onView3dChange === 'function') opts.onView3dChange();
      else render(selected, calendarOpen);
    });
    var heading = el('div', 'sitgo-card__heading');
    heading.append(title, toggle3d, head);
    var calendar = el('p', 'sitgo-card__calendar');
    var meta = el('div', 'sitgo-card__meta');
    meta.setAttribute('role', 'group');
    function stat(icon, name){
      var item = el('span', 'sitgo-stat--' + name);
      var mark = el('span', '', icon);
      mark.setAttribute('aria-hidden', 'true');
      var value = el('span');
      item.setAttribute('role', 'img');
      item.append(mark, value);
      meta.appendChild(item);
      return function(text, label){
        item.hidden = !text;
        value.textContent = text;
        item.title = label;
        item.setAttribute('aria-label', label);
      };
    }
    var fee = stat('🎟️', 'fee'), pool = stat('🏆', 'pool');
    var gold = stat('🥇', 'prize'), silver = stat('🥈', 'prize');
    var players = stat('👥', 'players');
    var rule = el('span', 'sitgo-card__rule');
    meta.appendChild(rule);
    var action = el('button', 'tile-action btn');
    action.type = 'button';
    var secondary = el('button', 'btn sm gh sitgo-card__secondary');
    secondary.type = 'button';
    var lock = el('p', 'sitgo-card__lock');
    lock.setAttribute('role', 'timer');
    var status = el('p', 'sitgo-card__status');
    status.setAttribute('role', 'status');
    var controls = el('div', 'sitgo-actions');
    controls.append(lock, action, secondary);
    body.append(heading, meta, controls, calendar, status);
    root.appendChild(media); root.appendChild(body);
    var mode = '';
    var selected;
    // A refresh can turn a free seat link into a purchase while Space is down.
    function decision(){
      var me = state.summary && state.summary.me;
      return JSON.stringify([state.session, mode, me && me.entryId, selected && selected.kind,
        selected && selected.slotAt, selected && selected.entryCh]);
    }
    function guardPress(button, activate){
      var keyboard, pointer;
      button.addEventListener('pointerdown', function(){ pointer = decision(); });
      button.addEventListener('keydown', function(event){
        if (event.key !== ' ' && event.key !== 'Enter') return;
        if (event.repeat){
          if (event.key === 'Enter') event.preventDefault();
          return;
        }
        keyboard = decision();
      });
      button.addEventListener('click', function(event){
        var fromPointer = event.detail > 0 || event.pointerType;
        var before = fromPointer ? pointer : keyboard;
        if (fromPointer) pointer = null;
        else keyboard = null;
        if (root.hidden || button.hidden || button.disabled || (before && before !== decision())) return;
        if (!repeatedTap()) activate();
      });
    }
    function render(offer, calendarOpen){
      selected = offer;
      var summary = state.summary && Object.assign({}, state.summary, { next: offer });
      var signedIn = typeof opts.isSignedIn === 'function' ? !!opts.isSignedIn() : false;
      var next = summary && summary.next;
      var me = summary && summary.me;
      root.hidden = !summary || (!summary.enabled && !(me && me.activeTournament) && !recentResult(me));
      if (root.hidden) return;
      root.dataset.kind = offer && offer.kind || classic;
      root.dataset.series = offer && offer.series ? offer.series.theme : '';
      title.textContent = offerLabel(offer);
      title.title = title.textContent;
      var api3d = window.PokerTable3D;
      var show3d = !!(api3d && typeof api3d.available === 'function' && api3d.available() && signedIn && offerHasAtMost6Seats(offer));
      var on3d = show3d && typeof api3d.choice === 'function' && !!api3d.choice();
      toggle3d.hidden = !show3d;
      toggle3d.setAttribute('aria-pressed', on3d ? 'true' : 'false');
      var label3d = t('pokerMenu3dView', '3D view');
      toggle3d.setAttribute('aria-label', label3d);
      toggle3d.title = label3d;
      var h = headline(me && me.activeTournament ? Object.assign({}, summary, { me: null }) : summary);
      var closed = !h.registered && !openForRegistration(next);
      var pending = state.busy && state.busy.action === 'register' && next &&
        state.busy.kind === next.kind && state.busy.slotAt === next.slotAt;
      var playing = live && next && !live.hidden;
      if (playing && live.parentNode !== controls) controls.appendChild(live);
      var locked = closed && next && !pending && !playing;
      lock.hidden = !locked;
      if (locked){
        var opens = msUntil(next.registrationOpensAt) > 0 && msUntil(next.slotAt) > 0;
        lock.textContent = '🔒 ' + (next.paused ? h.text : next.remaining === 0 ? t('sitgoFull', 'All tables are full.') :
          opens ? t('sitgoOpensShort', 'Sign-up in') + ' ' + countdown(next.registrationOpensAt) :
          t('sitgoClosed', 'Registration closed'));
      }
      head.textContent = h.text;
      head.title = h.text;
      head.setAttribute('aria-label', h.text);
      if (next){
        head.textContent = (h.registered ? '✓ ' : '') + (next.paused ? '⏸' : '⏱ ' + countdown(next.slotAt));
        if (locked && !next.paused) head.title = tf('sitgoStartsIn', { time: countdown(next.slotAt) }, 'Starts in {time}');
        head.setAttribute('aria-label', head.title);
      }
      root.classList.toggle('sitgo-card--live', !!h.live || !!h.registered);
      meta.hidden = !next;
      calendar.hidden = !index || !next || (!next.series && !calendarOpen);
      var reason = pending || locked || playing ? '' : restriction(me, offer);
      var showFee = closed || !signedIn || reason || (me && me.activeTournament);
      // The full qualification rule stays in Details. Repeat it beside every paid entry.
      rule.hidden = !!index || showFee || !next || !next.series || !next.series.qualifyingDays;
      if (!rule.hidden){
        rule.textContent = t('sitgoQualifyShort', '🥇 30 days before sign-up');
        rule.title = t('sitgoWinRule', 'First place in the 30 days before registration opens');
        rule.setAttribute('role', 'img');
        rule.setAttribute('aria-label', rule.title);
      }
      if (next){
        var entry = num(next.entryCh) + ' CH';
        var total = num(next.prizePoolPerTableCh) + ' CH';
        var prizes = next.prizes || [];
        // Keep the entry visible when the priced controls are absent.
        fee(showFee ? entry : '', t('sitgoEntryShort', 'Entry') + ' ' + entry);
        pool(total, t('sitgoPoolShort', 'Prize pool') + ' ' + total);
        [gold, silver].forEach(function(draw, i){
          var prize = prizes[i];
          draw(prize ? num(prize.ch) : '', prize ? placeText(prize.place) + ' ' + num(prize.ch) + ' CH' : '');
        });
        players(num(next.registeredTotal), tf('sitgoRegisteredCount', { count: num(next.registeredTotal) }, 'Registered players: {count}'));
        if (!calendar.hidden) calendar.textContent = '📅 ' + eventDetails(next);
      }
      action.hidden = false;
      secondary.hidden = true;
      action.disabled = secondary.disabled = !!state.busy;
      action.classList.toggle('sitgo-submitting', !!pending && !state.busy.join);
      secondary.classList.toggle('sitgo-submitting', !!pending && state.busy.join);
      if (pending){
        mode = 'submitting';
        var submitting = state.busy.join ? secondary : action;
        action.hidden = state.busy.join;
        secondary.hidden = !state.busy.join;
        submitting.textContent = t('sitgoRegistering', 'Registering…');
      } else if (closed || (me && me.activeTournament)){
        mode = 'closed';
        action.hidden = true;
        action.disabled = secondary.disabled = true;
      } else if (!signedIn){
        mode = 'signin';
        action.textContent = t('signInOrCreateAccount', 'Create account or sign in');
      } else if (h.registered){
        mode = 'waiting';
        action.textContent = t('sitgoJoinSeat', 'Join table');
        secondary.hidden = false;
        secondary.textContent = tf('sitgoRefund', { entry: num(next.entryCh) }, 'Unregister · +{entry} CH');
        secondary.disabled = !!state.busy || msUntil(next.slotAt) <= 0;
      } else {
        mode = 'register';
        action.textContent = tf('sitgoRegister', { entry: num(next.entryCh) }, 'Register\n{entry} CH');
        secondary.hidden = false;
        secondary.textContent = tf('sitgoRegisterJoin', { entry: num(next.entryCh) }, 'Register and join\n{entry} CH');
      }
      // A blocked offer uses the same slot as the two priced controls.
      if (mode === 'register' && reason){
        action.disabled = secondary.disabled = true;
        action.hidden = secondary.hidden = true;
      }
      if (status.textContent !== reason) status.textContent = reason;
      status.hidden = !status.textContent;
    }

    guardPress(action, function(){
      if (mode === 'signin'){ if (typeof opts.onSignIn === 'function') opts.onSignIn(); return; }
      if (mode === 'waiting') window.location.href = waitingUrl();
      if (mode === 'register') act('register', selected);
    });
    guardPress(secondary, function(){
      if (mode === 'waiting') { act('unregister', selected); return; }
      if (mode !== 'register' || state.busy) return;
      act('register', selected, true);
    });
    return render;
  }

  // Only the authenticated server response selects a room or a running table.
  // This page never connects to a cash table or posts an entry.
  function mountWaitingRoom(draw, clearRoom){
    state.waiting = { dispose: dispose };
    enableCountdown();
    document.body.classList.add('sitgo-waiting');
    var scene = document.querySelector('.poker-scene');
    var center = el('section', 'sitgo-wait-clock');
    var title = el('strong', '', '🏆 SIT & GO');
    var clock = el('div', '', '–:––');
    var count = el('span', '', '');
    var back = el('a', 'sitgo-wait-back', '‹ ' + t('sitgoBackToLobby', 'Back to lobby'));
    back.href = lobbyUrl();
    center.append(title, clock, count);
    scene.appendChild(center);
    document.getElementById('pokerTableScreen').appendChild(back);
    var lastRoom = '';
    var polling = false;
    var leaving = false;
    var waitPreloader = createBgPreloader();
    function dispose(){
      state.waiting = null;
      waitPreloader.abort();
      clearInterval(poll);
      unsubscribe3d();
      unsubscribe();
      scene.removeChild(center);
      document.body.dataset.series = '';
      clearRoom();
      leave(lobbyUrl());
    }
    function leave(url){
      leaving = true;
      waitPreloader.abort();
      window.location.replace(url);
    }
    function render(summary){
      var me = summary && summary.me;
      if (!me || leaving || document.hidden) return;
      var room = me.waiting;
      var waitSeatsOk = !room || room.seats == null || (Number.isFinite(Number(room.seats)) && Number(room.seats) <= 6);
      waitPreloader.sync(!!((me.entryId || me.activeTournament) && waitSeatsOk));
      if (me.activeTournament && me.activeTournament.tableId){
        if (lastRoom){
          try { window.sessionStorage.setItem('sitgo:start:' + me.activeTournament.tableId, String(Date.now())); } catch (_err){}
        }
        leave(tableUrl(me.activeTournament.tableId));
        return;
      }
      if (!room) {
        if (!me.entryId) leave(lobbyUrl());
        else count.textContent = t('sitgoConnecting', 'Connecting…');
        return;
      }
      var key = JSON.stringify(room);
      if (lastRoom !== key) {
        if (!lastRoom && msUntil(me.registeredSlotAt) > 12500 && !wasSeen(me.entryId, 'welcome')){
          markSeen(me.entryId, 'welcome');
          if (window.MobilePokerAudio && window.MobilePokerAudio.voice) window.MobilePokerAudio.voice('dealer_welcome');
        }
        document.body.dataset.series = room.series ? room.series.theme : '';
        title.textContent = room.series ? seriesTitle(room.series) : '🏆 SIT & GO';
        draw(room);
        lastRoom = key;
      }
      count.textContent = tf('sitgoPlayersLeft', { count: room.players.length }, 'Players {count}') + '/' + room.seats;
      clock.textContent = countdown(me.registeredSlotAt);
      center.hidden = finalSeconds(summary) !== null;
    }
    function refresh(){
      if (polling || leaving || document.hidden) return;
      polling = true;
      fetchSummary().then(function(summary){
        if (!leaving && summary && !summary.me) leave(lobbyUrl());
      }).catch(function(err){
        if (leaving) return;
        if (err.status === 401) leave(lobbyUrl());
        else count.textContent = t('sitgoConnecting', 'Connecting…');
      }).finally(function(){ polling = false; });
    }
    var unsubscribe = subscribe(render);
    var unsubscribe3d = window.PokerTable3D && typeof window.PokerTable3D.onChange === 'function'
      ? window.PokerTable3D.onChange(function(){ render(state.summary); })
      : function(){};
    startTicker();
    var poll = setInterval(refresh, 3000);
    refresh();
  }

  // ---- Arcade Hub strip --------------------------------------------------------------------------------------

  function mountHubStrip(root){
    if (!root) return null;
    enableCountdown();
    // Same card as the Game of the Day: one tournament up front, the others as chips. Fees and rules stay in the lobby.
    var card = el('a', 'card hero-card sitgo-hub');
    var copy = el('div', 'hero-copy');
    var kicker = el('span', 'hero-kicker');
    var title = el('h2');
    var info = el('p');
    var time = el('strong', 'sitgo-hub__time');
    var pool = el('span');
    var action = el('span', 'hero-action');
    var others = el('div', 'sitgo-hub__others');
    info.append(time, pool);
    copy.append(kicker, title, info);
    card.append(el('div', 'hero-art sitgo-hub__art'), copy, action, others);
    root.textContent = '';
    root.appendChild(card);
    function notOpenYet(offer){ return !offer.paused && !offer.registrationOpen && Date.parse(offer.registrationOpensAt) > nowMs(); }
    function startText(offer, chip){
      if (notOpenYet(offer)) return new Date(offer.slotAt).toLocaleString(lang() === 'pl' ? 'pl-PL' : 'en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
      return chip ? countdown(offer.slotAt) : headline(Object.assign({}, state.summary, { next: offer })).text;
    }
    function render(){
      var summary = state.summary;
      var active = summary && summary.me && summary.me.activeTournament;
      if (active && !active.tableId) active = null;
      root.hidden = !summary || (!summary.enabled && !active);
      if (root.hidden) return;
      var events = offers(summary).slice().sort(function(x, y){ return Date.parse(x.slotAt) - Date.parse(y.slotAt); });
      var main = active || registeredOffer(summary) || events[0];
      card.href = active ? tableUrl(active.tableId) : '/poker/#tournaments';
      kicker.textContent = t('sitgoHubKicker', 'Tournament');
      title.textContent = main ? offerLabel(main) : t('sitgoTitle', 'Sit & Go');
      time.textContent = active ? t('sitgoRunning', 'Your tournament is running') : main ? startText(main) : headline(summary).text;
      pool.textContent = !active && main ? ' · ' + t('sitgoPoolShort', 'Prize pool') + ' ' + num(main.prizePoolPerTableCh) + ' CH' : '';
      action.textContent = active ? t('sitgoGoToTable', 'Go to the table') : t('sitgoHubAction', 'See tournaments');
      others.textContent = '';
      events.forEach(function(offer){
        if (offer === main) return;
        var chip = el('span', 'sitgo-hub__chip', offerLabel(offer) + ' ');
        chip.appendChild(el('b', '', startText(offer, true)));
        others.appendChild(chip);
      });
    }
    subscribe(render);
    startTicker();
    startPolling(15000);
    render();
    return { render: render };
  }

  // The slot clock never starts a hand. After zero we wait for the server's
  // activeTournament before navigating or playing the start announcement.
  var countdownNode = null;
  var lastSecondKey = '';
  function finalSeconds(summary){
    var me = summary && summary.me;
    var next = registeredOffer(summary);
    if (!me || !next || !me.entryId || me.activeTournament || next.paused ||
        !summary.enabled || me.registeredSlotAt !== next.slotAt) return null;
    var seconds = Math.ceil(msUntil(next.slotAt) / 1000);
    return seconds >= 0 && seconds <= 10 ? seconds : null;
  }

  function announceStart(tableId){
    if (!tableId || document.hidden || wasSeen(tableId, 'play')) return;
    markSeen(tableId, 'play');
    if (countdownNode) countdownNode.hidden = true;
    var start = el('strong', 'sitgo-play', t('sitgoPlay', 'LET’S PLAY!'));
    document.body.appendChild(start);
    setTimeout(function(){ start.remove(); }, 2600);
    var audio = window.MobilePokerAudio;
    if (audio && audio.voice) audio.voice('dealer_play');
  }

  function enableCashCountdown(refresh){
    state.refreshCash = refresh;
    enableCountdown();
    startTicker();
    // The pending slot can be withdrawn elsewhere or start during a WS outage.
    if (!state.cashTimer) state.cashTimer = setInterval(function(){
      var me = state.summary && state.summary.me;
      if (!document.hidden && !table.view && me && me.entryId && state.refreshCash) state.refreshCash();
    }, 10000);
  }

  function tickCountdown(summary){
    var seconds = window.PokerLobbyNetwork && window.PokerLobbyNetwork.offline ? null : finalSeconds(summary);
    if (seconds === null || document.hidden || (state.refreshCash && (table.view || document.getElementById('pokerSitGoStart')))){
      if (countdownNode) countdownNode.hidden = true;
      return;
    }
    var key = summary.me.entryId + ':' + seconds;
    if (!countdownNode){
      countdownNode = el('aside', 'sitgo-final-clock');
      countdownNode.appendChild(el('span', '', t('sitgoStarting', 'Tournament starts')));
      countdownNode.appendChild(el('strong'));
      if (state.refreshCash) countdownNode.classList.add('sitgo-cash-clock');
      if (!state.waiting && !state.refreshCash){
        var join = el('a', '', t('sitgoJoinSeat', 'Join table'));
        join.href = waitingUrl();
        countdownNode.appendChild(join);
      }
      document.body.appendChild(countdownNode);
    }
    countdownNode.hidden = false;
    countdownNode.classList.toggle('is-last', seconds <= 3);
    countdownNode.querySelector('strong').textContent = String(seconds);
    if (lastSecondKey === key) return;
    lastSecondKey = key;
    var audio = window.MobilePokerAudio;
    if (audio && seconds > 0) audio.play(seconds <= 3 ? 'chips_bet_1' : 'card_board_1');
    if (state.waiting && seconds === 10 && audio && audio.voice) audio.voice('dealer_ten');
  }

  function enableCountdown(){
    if (state.countdownEnabled) return;
    state.countdownEnabled = true;
    subscribe(tickCountdown);
    if (window.MobilePokerAudio && window.MobilePokerAudio.preload) window.MobilePokerAudio.preload(['card_board_1', 'chips_bet_1']);
  }

  // ---- timers ------------------------------------------------------------------------------------------------

  var ticker = null;
  function startTicker(){
    if (ticker) return;
    ticker = setInterval(function(){ if (!document.hidden) notify(); }, 1000);
  }
  var poller = null;
  // HTTP refresh while visible; skipped while the lobby WS delivers summaries.
  function startPolling(intervalMs){
    if (poller) return;
    function tick(){
      if (document.hidden || Date.now() - state.lastWsAt < intervalMs * 2) return;
      fetchSummary().catch(function(){});
    }
    poller = setInterval(tick, intervalMs);
    document.addEventListener('visibilitychange', function(){ if (!document.hidden) tick(); }); // xp-lifecycle-allow:poker-sitgo-visibility(2027-01-01)
    fetchSummary().catch(function(){});
  }

  // ---- table -------------------------------------------------------------------------------------------------

  var table = { view: null, root: null, seenEvents: {}, prizesOpen: false, bannerTimer: null, appliedAt: 0, ctx: {} };

  function ensureTableUi(){
    if (table.root) return table.root;
    var host = document.getElementById('pokerSitGoTableUi');
    if (!host) return null;
    var bar = el('div', 'sitgo-bar');
    bar.id = 'pokerSitGoBar';
    bar.hidden = true;
    var line = el('button', 'sitgo-bar__line');
    line.type = 'button';
    line.setAttribute('aria-expanded', 'false');
    var prizes = el('div', 'sitgo-bar__prizes');
    prizes.hidden = true;
    bar.appendChild(line); bar.appendChild(prizes);
    var banner = el('div', 'sitgo-banner');
    banner.setAttribute('role', 'status');
    banner.setAttribute('aria-live', 'polite');
    banner.hidden = true;
    host.appendChild(bar); host.appendChild(banner);
    line.addEventListener('click', function(){
      table.prizesOpen = !table.prizesOpen;
      line.setAttribute('aria-expanded', table.prizesOpen ? 'true' : 'false');
      renderTable();
    });
    table.root = { host: host, bar: bar, line: line, prizes: prizes, banner: banner };
    subscribe(function(){ if (table.view) renderTable(); });
    startTicker();
    return table.root;
  }

  function renderTable(){
    var ui = ensureTableUi();
    var v = table.view;
    if (!ui) return;
    document.body.classList.toggle('sitgo-table', !!v);
    document.body.dataset.series = v && v.series ? v.series.theme : '';
    document.body.classList.toggle('sitgo-ended', !!v && v.state !== 'RUNNING');
    ui.bar.hidden = !v;
    if (!v) { ui.banner.hidden = true; return; }
    var running = v.state === 'RUNNING';
    var end = v.levelEndsAt || v.timeLimitAt;
    var left = msUntil(end);
    var pool = (v.prizes || []).reduce(function(sum, p){ return sum + p.ch; }, 0);
    var level = tf('sitgoLevel', { level: v.level }, 'Level {level}');
    var stats = tf('sitgoPlayersLeft', { count: v.playersLeft }, 'Players {count}') + '/' + v.seats +
      ' · ' + tf('sitgoAverage', { amount: num(v.averageStack) }, 'Avg {amount}');
    var next = v.nextBlinds ? '↗ ' + v.nextBlinds.sb + '/' + v.nextBlinds.bb : t('sitgoEnd', 'End');
    ui.line.textContent = '';
    ui.line.appendChild(el('strong', '', '🏆 ' + num(pool) + ' CH · ' + level + ' · ' + v.blinds.sb + '/' + v.blinds.bb));
    if (running) {
      ui.line.appendChild(el('span', '', stats + (v.bubble ? ' · ' + t('sitgoBubbleShort', 'Bubble') : '')));
      ui.line.appendChild(el('span', left > 0 && left <= 15000 ? 'sitgo-urgent' : '', next + ' · ' +
        (left <= 0 ? t('sitgoAfterHand', 'After hand') : countdown(end))));
    } else ui.line.appendChild(el('span', '', t('sitgoFinished', 'The tournament is over')));
    ui.bar.classList.toggle('sitgo-bar--bubble', !!v.bubble);
    ui.prizes.hidden = !table.prizesOpen;
    if (table.prizesOpen && table.detailsFor !== v){
      table.detailsFor = v;
      ui.prizes.textContent = '';
      (v.prizes || []).forEach(function(p){
        ui.prizes.appendChild(el('strong', '', placeText(p.place) + ' · ' + num(p.ch) + ' CH'));
      });
      (v.levels || []).forEach(function(blind, index){
        ui.prizes.appendChild(el('span', index + 1 === v.level ? 'is-current' : '',
          tf('sitgoLevel', { level: index + 1 }, 'Level {level}') + ' · ' + blind.sb + '/' + blind.bb));
      });
    }
  }

  // The actual action bar height varies with preactions, viewport and safe areas.
  function positionTools(){
    if (!table.view) return;
    var rail = document.querySelector('.poker-top-right-rail');
    var actions = document.getElementById('pokerActionBar');
    if (!rail || !actions) return;
    var is3d = inView3d();
    var box = actions.getBoundingClientRect();
    var tools = rail.getBoundingClientRect();
    var ui = table.root;
    // Over the 3D table nothing but the height counts: the seats of the normal view are hidden, and without the action bar the tools go to the bottom.
    var top = (is3d && !box.height ? window.innerHeight - 8 : box.top) - tools.height - 6;
    var blocked = top < 110 || (!is3d && (!box.height || Array.from(document.querySelectorAll('.poker-seat-avatar,.poker-seat-name,.poker-hero-cards')).some(function(node){
      var rect = node.getBoundingClientRect();
      return rect.width && rect.right > tools.left - 4 && rect.bottom > top - 4 && rect.top < box.top;
    })));
    rail.classList.toggle('sitgo-tools-high', blocked);
    rail.style.setProperty('--sitgo-tools-top', Math.round(top) + 'px');
    // The upper rail shares the row below the header with announcements.
    if (ui && !ui.banner.hidden){
      var header = ui.host.getBoundingClientRect();
      var beside = blocked && tools.left < header.right + 6;
      ui.banner.classList.toggle('sitgo-banner--beside', beside);
      if (beside) ui.banner.style.setProperty('--sitgo-banner-room', Math.floor(tools.left - header.left - 6) + 'px');
    }
  }

  function showBanner(text, dealer){
    var ui = ensureTableUi();
    if (!ui || !text) return;
    ui.banner.textContent = '';
    ui.banner.appendChild(el('strong', 'sitgo-banner__text', text));
    if (dealer) ui.banner.appendChild(el('span', 'sitgo-banner__dealer', tf('sitgoDealerSays', { line: dealer }, 'Dealer: “{line}”')));
    ui.banner.hidden = false;
    positionTools();
    if (table.bannerTimer) clearTimeout(table.bannerTimer);
    table.bannerTimer = setTimeout(function(){ ui.banner.hidden = true; }, 5000);
  }

  // Table snapshot field `tournament` (present only on tournament tables).
  // `ts` is the server time of the frame; events older than the applied snapshot are ignored.
  function applyTableView(view, ctx, ts){
    var previous = table.view;
    table.ctx = ctx || table.ctx || {};
    table.view = view && typeof view === 'object' ? view : null;
    var frameMs = Date.parse(ts || '');
    if (isFinite(frameMs)) table.snapshotMs = Math.max(table.snapshotMs || 0, frameMs);
    renderTable();
    if (!table.view) return;
    var v = table.view;
    if (v.state === 'RUNNING' && ctx && ctx.tableId && table.startChecked !== ctx.tableId){
      table.startChecked = ctx.tableId;
      try {
        var key = 'sitgo:start:' + ctx.tableId;
        var started = Number(window.sessionStorage.getItem(key));
        window.sessionStorage.removeItem(key);
        if (started > 0 && Date.now() - started < 15000 && !document.hidden){
          showBanner(t('sitgoPlay', 'LET’S PLAY!'));
          if (ctx.announce) ctx.announce('dealerPlay');
        }
      } catch (_err){}
    }
    if (v.state === 'FINISHED'){
      settleView(v, previous);
      return;
    }
    if (!v.myPlace) return;
    // A bust while others play: the place, without claiming a prize (amounts are known only at the end).
    if (v.state === 'RUNNING' && v.myPlace > v.playersLeft) {
      showResult(v.tournamentId, 'bust', { series: v.series, place: v.myPlace, sharedPlaces: v.mySharedPlaces, prizeCh: null });
      return;
    }
  }

  // A finished event may precede the ledger commit. Only the settled snapshot owns the ceremony.
  function settleView(v, previous){
    var id = v.tournamentId;
    if (!id || wasSeen(id, 'awards')) return;
    var personal = v.myPlace && v.myPrizeCh != null;
    var podium = (v.standings || []).filter(function(row){ return row.place <= 3 || row.prizeCh > 0; });
    if (!personal && !podium.length) return;
    markSeen(id, 'awards');
    var session = state.session;
    var owner = table.ctx.userId;
    function present(){
      if (session !== state.session || owner !== table.ctx.userId) return;
      showResult(id, 'final', { series: v.series, spectator: !personal, place: v.myPlace, sharedPlaces: v.mySharedPlaces,
        prizeCh: v.myPrizeCh, entryCh: v.entryCh, podium: podium });
    }
    if ((personal && !v.myPrizeCh && wasSeen(id, 'bust')) ||
        !previous || previous.tournamentId !== id || previous.state === 'FINISHED' ||
        document.hidden || !podium.length || table.ctx.effects === false ||
        (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)){
      present();
      return;
    }
    var layer = el('div', 'sitgo-awards');
    layer.id = 'sitgoAwards';
    layer.setAttribute('aria-hidden', 'true');
    document.body.appendChild(layer);
    setTimeout(function(){
      layer.remove();
      if (table.view && table.view.tournamentId === id) present();
    }, 2900);
    // The seat layer is rebuilt after applyTableView in this frame.
    window.requestAnimationFrame(function(){
      if (!layer.isConnected || document.hidden) return;
      var is3d = inView3d();
      var winners = podium.filter(function(row){ return row.prizeCh > 0; });
      winners.forEach(function(row){
        var anchor = is3d
          ? document.querySelector('#pokerTable3dLayer .table3d-plate[data-seat-no="' + Number(row.seatNo) + '"]')
          : document.querySelector('#pokerSeatLayer [data-seat-no="' + Number(row.seatNo) + '"] .poker-seat-avatar');
        if (!anchor || (is3d && !isVisibleElement(anchor))) return;
        var box = anchor.getBoundingClientRect();
        var x = box.left + box.width / 2, y = box.top + box.height / 2;
        var ring = el('div', 'sitgo-medal' + (row.place === 1 ? ' is-gold' : ''));
        ring.style.left = x + 'px';
        ring.style.top = y + 'px';
        ring.style.width = (is3d ? 56 : box.width) + 'px';
        var amount = el('b', '', '0 CH');
        ring.appendChild(amount);
        layer.appendChild(ring);
        setTimeout(function(){
          if (ring.isConnected && window.ArcadeRewardFx) window.ArcadeRewardFx.burst(ring, 14);
        }, 1840);
        for (var n = 0; n < 10; n++){
          var coin = el('span', 'sitgo-coin', 'CH');
          layer.appendChild(coin);
          var dx = x - window.innerWidth / 2, dy = y - window.innerHeight / 2;
          coin.animate([{ opacity: 1, transform: 'scale(.5)' },
            { opacity: 1, transform: 'translate(' + (dx / 2 + (n - 5) * 7) + 'px,' + (dy / 2 - 60) + 'px) rotate(180deg)' },
            { opacity: 1, transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(360deg) scale(.5)' }],
            { duration: 720, delay: 270 + n * 90, easing: 'ease-in-out' });
          setTimeout(function(value){ amount.textContent = '+' + num(value) + ' CH'; }, 990 + n * 90, Math.round(row.prizeCh * (n + 1) / 10));
        }
      });
      if (table.ctx.cue && winners.length){
        table.ctx.cue('payout', 360);
        table.ctx.cue('tournamentAward', 1280);
      }
      for (var n = 0; n < 46; n++){
        var flake = el('i');
        flake.style.left = Math.random() * 100 + '%';
        layer.appendChild(flake);
        flake.animate([{ opacity: 1, transform: 'translateY(-10vh)' }, { opacity: 1, transform: 'translateY(110vh) rotate(640deg)' }],
          { duration: 1150 + Math.random() * 700, delay: 850 + Math.random() * 400 });
      }
    });
  }
  function isTournamentTable(){ return !!table.view; }

  // Events are sent just before the snapshot of the same hand, so only clearly older ones (5 s) are dropped.
  function applyTableEvent(payload, ts){
    if (!payload || !payload.eventId) return;
    var seenKey = payload.tournamentId + ':' + payload.eventId;
    if (table.seenEvents[seenKey]) return;
    table.seenEvents[seenKey] = true;
    var eventMs = Date.parse(ts || '');
    if (isFinite(eventMs) && table.snapshotMs && eventMs < table.snapshotMs - 5000) return;
    if (ts) noteServerTime(ts, 0, true);
    var kind = payload.kind;
    if (kind === 'blinds_up' && payload.blinds){
      showBanner(tf('sitgoBlindsUp', { blinds: num(payload.blinds.sb) + '/' + num(payload.blinds.bb) }, 'Blinds up: {blinds}'), t('sitgoDealerBlinds', 'Blinds are going up'));
      return 'dealerBlindsUp';
    } else if (kind === 'bubble'){
      showBanner(t('sitgoBubble', 'One more out and you’re in the money'), t('sitgoDealerBubble', 'We are on the bubble'));
      return 'dealerBubble';
    } else if (kind === 'heads_up'){
      showBanner(t('sitgoHeadsUp', 'Heads-up!'), t('sitgoDealerHeadsUp', 'Final two'));
      return 'dealerHeadsUp';
    } else if (kind === 'eliminated'){
      var me = (payload.participants || []).filter(function(p){ return p.userId && p.userId === table.ctx.userId; })[0];
      if (me) return; // the result dialog follows from the snapshot
      var useNames = inView3d();
      var seats = (payload.participants || []).map(function(p){
        var label = useNames ? seatDisplayName(p.seatNo, '#' + p.seatNo) : ('#' + p.seatNo);
        return label + ' ' + placeText(p.place, p.sharedPlaces);
      }).join(', ');
      showBanner(tf('sitgoEliminated', { players: seats }, 'Out: {players}'));
    } else if (kind === 'finished'){
      showBanner(t('sitgoFinished', 'The tournament is over'), t('sitgoDealerWinner', 'We have a winner'));
      return 'dealerWinner';
    }
  }

  // ---- dialogs (native <dialog>, like the account deletion dialog: focus trap, Escape and Android Back) -------

  function modal(id, titleText, bodyLines, buttons, onDismiss){
    var old = document.getElementById(id);
    if (old && old.dispose) old.dispose();
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var dialog = document.createElement('dialog');
    dialog.className = 'sitgo-dialog';
    dialog.id = id;
    dialog.setAttribute('aria-labelledby', id + 'Title');
    var title = el('h2', 'sitgo-dialog__title', titleText);
    title.id = id + 'Title';
    dialog.appendChild(title);
    (bodyLines || []).forEach(function(line){ if (line) dialog.appendChild(el('p', 'sitgo-dialog__copy', line)); });
    var actions = el('div', 'sitgo-dialog__actions');
    var chosen = null;
    var native = typeof dialog.showModal === 'function' && typeof dialog.close === 'function';
    var opener = document.activeElement;
    var done = false;
    function finish(){
      if (done) return;
      done = true;
      if (dialog.unsubscribe) dialog.unsubscribe();
      document.removeEventListener('keydown', onKey, true);
      if (dialog.parentNode) dialog.parentNode.removeChild(dialog);
      try { if (opener && typeof opener.focus === 'function') opener.focus(); } catch (_err){}
      if (chosen && typeof chosen.run === 'function') chosen.run();
      else if (!chosen && typeof onDismiss === 'function') onDismiss();
    }
    function closeIt(){ if (native) { try { dialog.close(); return; } catch (_err){} } finish(); }
    // Without native dialogs: Escape closes, Tab stays inside.
    function onKey(event){
      if (native) return;
      if (event.key === 'Escape'){ event.preventDefault(); closeIt(); return; }
      if (event.key !== 'Tab') return;
      var nodes = actions.querySelectorAll('button');
      var first = nodes[0];
      var last = nodes[nodes.length - 1];
      if (event.shiftKey && document.activeElement === first){ event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last){ event.preventDefault(); first.focus(); }
    }
    buttons.forEach(function(b){
      var button = el('button', 'btn' + (b.accent ? '' : ' gh'), b.label);
      button.type = 'button';
      button.addEventListener('click', function(){ chosen = b; closeIt(); });
      actions.appendChild(button);
    });
    dialog.appendChild(actions);
    dialog.dispose = function(){ chosen = null; onDismiss = null; finish(); };
    dialog.addEventListener('close', finish);
    document.body.appendChild(dialog);
    if (native) {
      try { dialog.showModal(); } catch (_err){ native = false; }
    }
    if (!native) {
      dialog.setAttribute('open', '');
      dialog.setAttribute('role', 'dialog');
      dialog.setAttribute('aria-modal', 'true');
      document.addEventListener('keydown', onKey, true);
      var firstButton = actions.querySelector('button');
      if (firstButton) firstButton.focus();
    }
    return dialog;
  }

  var seenMemory = {};
  // Per player: several accounts can use the same tab.
  function seenKey(tournamentId, stage){
    return RESULT_SEEN_PREFIX + (table.ctx && table.ctx.userId || state.ownerId || 'anon') + ':' + tournamentId + ':' + stage;
  }
  // Persist one identifier per player, never the prize, balance or standings.
  function lastSeenKey(){
    var owner = table.ctx && table.ctx.userId || state.ownerId;
    return owner && RESULT_SEEN_PREFIX + owner + ':last-final';
  }
  function wasSeen(tournamentId, stage){
    var key = seenKey(tournamentId, stage);
    if (stage === 'final' && lastSeenKey()){
      try { if (window.localStorage.getItem(lastSeenKey()) === tournamentId) return true; } catch (_err){}
    }
    try { if (window.sessionStorage.getItem(key)) return true; } catch (_err){}
    return !!seenMemory[key];
  }
  function markSeen(tournamentId, stage){
    var key = seenKey(tournamentId, stage);
    seenMemory[key] = true;
    if (stage === 'final' && lastSeenKey()){
      try { window.localStorage.setItem(lastSeenKey(), tournamentId); } catch (_err){}
    }
    try { window.sessionStorage.setItem(key, '1'); } catch (_err){}
  }

  function showResult(tournamentId, stage, r, history){
    if (!tournamentId || (!history && wasSeen(tournamentId, stage))) return;
    var lines = [];
    if (history){
      var when = Date.parse(r.finishedAt);
      lines.push(offerLabel(r) + (isFinite(when) ? ' · ' + new Date(when).toLocaleString(lang() === 'pl' ? 'pl-PL' : 'en-GB') : ''));
    }
    if (r.prizeCh > 0) lines.push(tf('sitgoWon', { amount: num(r.prizeCh) }, 'You won {amount} CH'));
    else if (r.prizeCh === 0) lines.push(t('sitgoNoPrize', 'No prize this time. Next tournament soon.'));
    var final = stage === 'final';
    if (final && !r.spectator && Number.isFinite(r.entryCh)){
      var net = r.prizeCh - r.entryCh;
      lines.push(tf('sitgoNet', { prize: num(r.prizeCh), entry: num(r.entryCh),
        net: (net > 0 ? '+' : net < 0 ? '−' : '') + num(Math.abs(net)) }, 'Prize {prize} − entry {entry} = {net} CH net'));
    }
    var back = { label: t('sitgoBackToLobby', 'Back to lobby'), accent: !final,
      run: function(){ window.location.href = lobbyUrl().split('#')[0]; } };
    var buttons = final ? [
      { label: t('sitgoAgain', 'Play again'), accent: true, run: function(){ window.location.href = lobbyUrl(); } }, back
    ] : [back, { label: t('sitgoKeepWatching', 'Keep watching') }];
    var title = r.spectator ? t('sitgoFinished', 'The tournament is over') :
      tf('sitgoYouFinished', { place: placeText(r.place, r.sharedPlaces) }, 'You finished {place}');
    if (history) buttons = [{ label: t('sitgoClose', 'Close'), accent: true }];
    var dialog = modal('pokerSitGoResult', title, lines, r.spectator ? [back] : buttons);
    markSeen(tournamentId, stage);
    if (r.series){
      dialog.dataset.series = r.series.theme;
      dialog.insertBefore(el('div', 'sitgo-cup-title', seriesTitle(r.series)), dialog.firstChild);
    }
    var actions = dialog.lastChild;
    if (r.podium && r.podium.length){
      var list = el('div', 'sitgo-podium');
      r.podium.forEach(function(row){
        var label = seatDisplayName(row.seatNo, tf('sitgoSeat', { seat: row.seatNo }, 'Seat {seat}'));
        var item = el('div', '', placeText(row.place, row.sharedPlaces) + '  ' + label);
        item.appendChild(el('strong', '', num(row.prizeCh) + ' CH'));
        list.appendChild(item);
      });
      dialog.insertBefore(list, actions);
    }
    if (history) return;
    var next = el('p', 'sitgo-dialog__copy');
    dialog.insertBefore(next, actions);
    function refresh(summary){
      var slot = nextOffer(summary);
      next.textContent = slot && !slot.paused && msUntil(slot.slotAt) > 0 ?
        tf('sitgoNextIn', { time: countdown(slot.slotAt) }, 'Next tournament in {time}') : '';
    }
    refresh(state.summary);
    dialog.unsubscribe = subscribe(refresh);
    startTicker();
    fetchSummary().catch(function(){});
  }

  function openLastResult(tournamentId){
    var r = recentResult(state.summary && state.summary.me);
    if (!state.ownerId || !r || r.tournamentId !== tournamentId || !r.settled || r.prizeCh == null) return;
    showResult(tournamentId, 'final', r, true);
  }

  // Only a freshly settled game may interrupt the lobby, including a short reconnect.
  function maybeShowLobbyResult(summary){
    var me = summary && summary.me;
    if (!state.lobbyResults || !state.ownerId || !me || me.activeTournament || me.entryId ||
        document.hidden || state.busy || state.error) return;
    var r = recentResult(me);
    if (!r || !r.settled || r.prizeCh == null) return;
    var age = nowMs() - Date.parse(r.finishedAt);
    if (!isFinite(age) || age < 0 || age > 90000) return;
    showResult(r.tournamentId, 'final', r);
  }

  // `tournament_started` (or me.activeTournament) while the player sits at a cash table: ask to leave it.
  var startPromptShown = {};
  function promptTournamentStart(payload, ctx){
    var retry = ctx && ctx.retry;
    if (!payload || !payload.tableId || (!retry && startPromptShown[payload.tournamentId])) return;
    if (ctx && ctx.currentTableId === payload.tableId) return;
    startPromptShown[payload.tournamentId] = true;
    if (!ctx || !ctx.recovery) announceStart(payload.tableId);
    var url = tableUrl(payload.tableId);
    var session = state.session;
    // Whether the player sits at this cash table is checked again on the click: a seated player always Leaves.
    var seated = function(){ return !!(ctx && typeof ctx.isSeatedAtCashTable === 'function' && ctx.isSeatedAtCashTable()); };
    var go = function(){
      if (session !== state.session) return;
      if ((retry || seated()) && typeof ctx.leaveThen === 'function') ctx.leaveThen(url);
      else window.location.href = url;
    };
    var atTable = !!(ctx && typeof ctx.leaveThen === 'function');
    var title = t('sitgoStartedTitle', 'Your Sit & Go has started');
    if (!ctx || !ctx.recovery) title = t('sitgoPlay', 'LET’S PLAY!') + ' · ' + title;
    modal('pokerSitGoStart', retry ? t('sitgoRetryLeave', 'Cash table exit unconfirmed. Try again?') : title,
      atTable ? [t('sitgoStartedLeave', 'Leave this table and go to the tournament? Until you come, your tournament hands are folded.')] : [], [
      { label: atTable ? t('sitgoLeaveAndGo', 'Leave and go') : t('sitgoGoToTable', 'Go to the table'), accent: true, run: go },
      { label: atTable ? t('sitgoStay', 'Stay here') : t('sitgoLater', 'Later'), run: ctx && ctx.stay }
    ], ctx && ctx.stay);
  }

  window.PokerSitGo = {
    applySummary: applySummary,
    applyLobbyFrame: applyLobbyFrame,
    clearSummary: clearSummary,
    fetchSummary: fetchSummary,
    register: function(){ return act('register'); },
    unregister: function(){ return act('unregister'); },
    subscribe: subscribe,
    summary: function(){ return state.summary; },
    noteServerTime: noteServerTime,
    countdown: countdown,
    finalSeconds: finalSeconds,
    nextOffer: nextOffer,
    enableCashCountdown: enableCashCountdown,
    msUntil: msUntil,
    headline: headline,
    placeText: placeText,
    errorText: errorText,
    mountLobbyCard: mountLobbyCard,
    mountWaitingRoom: mountWaitingRoom,
    enableLobbyResults: function(){ state.lobbyResults = true; if (state.summary) maybeShowLobbyResult(state.summary); },
    mountHubStrip: mountHubStrip,
    startPolling: startPolling,
    tableUrl: tableUrl,
    positionTools: positionTools,
    applyTableView: applyTableView,
    applyTableEvent: applyTableEvent,
    isTournamentTable: isTournamentTable,
    promptTournamentStart: promptTournamentStart,
    openLastResult: openLastResult,
    recentResult: recentResult,
    resultText: resultText
  };
})();
