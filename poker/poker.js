(function(){
  if (typeof window === 'undefined') return;

  var CREATE_URL = '/.netlify/functions/poker-create-table';
  var QUICK_SEAT_URL = '/.netlify/functions/poker-quick-seat';
  var LOBBY_MIN_PLAYERS = 2;
  var LOBBY_MAX_PLAYERS = 6;
  var PROGRESSION_URL = '/.netlify/functions/poker-progression';
  var GUEST_SESSION_URL = '/.netlify/functions/poker-guest-session';
  var WS_JOIN_ENDPOINT = 'ws:join';
  var WS_LEAVE_ENDPOINT = 'ws:leave';
  var WS_START_HAND_ENDPOINT = 'ws:start_hand';
  var WS_ACT_ENDPOINT = 'ws:act';
  var EXPORT_LOG_URL = '/.netlify/functions/poker-export-log';
  var PENDING_RETRY_DELAYS = [150, 300, 600, 900];
  var PENDING_RETRY_BUDGET_MS = 2000;
  var UI_VERSION = '2025-02-19';
  var SHOWDOWN_FLYOUT_VISIBLE_MS = 4500;
  var SHOWDOWN_FLYOUT_EXIT_MS = 280;
  var POKER_DUMP_PATTERNS = [/\bpoker_[a-z0-9_]+\b/i, /\bpoker_rt_[a-z0-9_]+\b/i, /\bpoker_ws_[a-z0-9_]+\b/i, /\bws_[a-z0-9_]+\b/i, /\"\/.netlify\/functions\/poker-[^\"\s]+/i, /\/poker\//i];

  var state = { token: null };
  var showdownFlyoutHideTimer = null;
  var showdownFlyoutExitTimer = null;
  var lastShowdownFlyoutKey = '';

  function klog(kind, data){
    try {
      if (window.KLog && typeof window.KLog.log === 'function'){
        window.KLog.log(kind, data || {});
      }
    } catch (_err){}
  }

  function ensurePokerRecorder(){
    try {
      if (!window.KLog || typeof window.KLog !== 'object') return false;
      if (typeof window.KLog.start !== 'function') return false;
      var info = null;
      if (typeof window.KLog.status === 'function'){
        try {
          info = window.KLog.status();
        } catch (_statusErr){
          info = null;
        }
      }
      if (info && typeof info.startedAt === 'number' && info.startedAt > 0){
        return true;
      }
      window.KLog.start(1);
      return true;
    } catch (_err){
      return false;
    }
  }

  function isPokerLogLine(line){
    if (typeof line !== 'string') return false;
    var text = line.trim();
    if (!text) return false;
    for (var i = 0; i < POKER_DUMP_PATTERNS.length; i++){
      if (POKER_DUMP_PATTERNS[i].test(text)) return true;
    }
    return false;
  }

  function getPokerDumpText(){
    try {
      if (!window.KLog || typeof window.KLog.getText !== 'function') return '';
      var raw = String(window.KLog.getText() || '');
      if (!raw) return '';
      var lines = raw.split(/\r?\n/);
      var filtered = [];
      for (var i = 0; i < lines.length; i++){
        if (isPokerLogLine(lines[i])) filtered.push(lines[i]);
      }
      return filtered.join('\n');
    } catch (_err){
      return '';
    }
  }

  async function copyTextToClipboard(text){
    var value = typeof text === 'string' ? text : String(text || '');
    if (!value) return false;
    var nav = typeof navigator !== 'undefined' ? navigator : null;
    if (nav && nav.clipboard && typeof nav.clipboard.writeText === 'function'){
      try {
        await nav.clipboard.writeText(value);
        return true;
      } catch (_clipErr){}
    }
    var doc = typeof document !== 'undefined' ? document : null;
    if (!doc || !doc.body || typeof doc.createElement !== 'function') return false;
    var area = doc.createElement('textarea');
    area.value = value;
    area.setAttribute('readonly', 'readonly');
    area.setAttribute('aria-hidden', 'true');
    area.style.position = 'fixed';
    area.style.top = '-9999px';
    area.style.left = '-9999px';
    area.style.opacity = '0';
    doc.body.appendChild(area);
    var ok = false;
    try {
      area.focus();
      area.select();
      area.setSelectionRange(0, area.value.length);
      ok = typeof doc.execCommand === 'function' ? doc.execCommand('copy') : false;
    } catch (_err){
      ok = false;
    }
    try { area.remove(); } catch (_removeErr){ if (area.parentNode) area.parentNode.removeChild(area); }
    return !!ok;
  }

  function getAuthBridge(){
    if (window.SupabaseAuthBridge && typeof window.SupabaseAuthBridge.getAccessToken === 'function'){
      return window.SupabaseAuthBridge;
    }
    try {
      if (window.parent && window.parent !== window && window.parent.SupabaseAuthBridge && typeof window.parent.SupabaseAuthBridge.getAccessToken === 'function'){
        return window.parent.SupabaseAuthBridge;
      }
    } catch (_err){}
    try {
      if (window.opener && window.opener.SupabaseAuthBridge && typeof window.opener.SupabaseAuthBridge.getAccessToken === 'function'){
        return window.opener.SupabaseAuthBridge;
      }
    } catch (_err2){}
    return null;
  }

  async function getAccessToken(){
    var bridge = getAuthBridge();
    if (!bridge) return null;
    try {
      return await bridge.getAccessToken();
    } catch (_err){
      return null;
    }
  }

  function getSignInBridge(){
    if (window.SupabaseAuthBridge) return window.SupabaseAuthBridge;
    try {
      if (window.parent && window.parent !== window && window.parent.SupabaseAuthBridge){
        return window.parent.SupabaseAuthBridge;
      }
    } catch (_err){}
    try {
      if (window.opener && window.opener.SupabaseAuthBridge){
        return window.opener.SupabaseAuthBridge;
      }
    } catch (_err2){}
    return null;
  }

  function openSignIn(){
    var bridge = getSignInBridge();
    if (bridge){
      var methods = ['signIn', 'openSignIn', 'showAuth', 'startLogin'];
      for (var i = 0; i < methods.length; i++){
        var name = methods[i];
        if (typeof bridge[name] === 'function'){
          try {
            bridge[name]();
            return;
          } catch (_err){
            break;
          }
        }
      }
    }
    window.location.href = '/account.html';
  }

  async function authedFetch(url, options, isCurrent){
    var network = window.PokerLobbyNetwork;
    var epoch = network && network.epoch;
    var token = await getAccessToken();
    if (network && options && options.method === 'POST' && (network.offline || epoch !== network.epoch)) throw new Error('network_error');
    // Session lookup may have crossed an auth event, or already see a new
    // account before its event reaches the lobby. Check both before dispatch.
    if (!token || !isCurrent(token)){
      var err = new Error('not_authenticated');
      err.code = 'not_authenticated';
      throw err;
    }
    state.token = token;
    var opts = options || {};
    var headers = Object.assign({}, opts.headers || {});
    headers.Authorization = 'Bearer ' + token;
    if (opts.body && !headers['Content-Type']){
      headers['Content-Type'] = 'application/json';
    }
    return fetch(window.ArcadeApi ? window.ArcadeApi.url(url) : url, Object.assign({}, opts, { headers: headers }));
  }

  async function parseResponse(res){
    var body = {};
    try { body = await res.json(); } catch (_err){}
    if (res.ok) return body;
    var err = new Error(body.error || 'request_failed');
    err.status = res.status;
    err.code = body.error || 'request_failed';
    if (Number.isSafeInteger(body.balance) && body.balance >= 0) err.balance = body.balance;
    if (Number.isSafeInteger(body.buyIn) && body.buyIn > 0) err.buyIn = body.buyIn;
    if (Number.isSafeInteger(body.requiredBankroll) && body.requiredBankroll >= 0) err.requiredBankroll = body.requiredBankroll;
    if (Number.isSafeInteger(body.requiredBuyIn) && body.requiredBuyIn > 0) err.requiredBuyIn = body.requiredBuyIn;
    throw err;
  }

  function isAuthError(err){
    return !!(err && (err.code === 'not_authenticated' || err.status === 401));
  }

  function handleAuthExpired(opts){
    if (!opts) return;
    if (typeof opts.stopPolling === 'function'){
      opts.stopPolling();
    }
    if (typeof opts.stopHeartbeat === 'function'){
      opts.stopHeartbeat();
    }
    if (opts.authMsg) opts.authMsg.hidden = false;
    if (opts.content) opts.content.hidden = true;
    if (opts.errorEl){
      setError(opts.errorEl, t('pokerAuthExpired', 'Session expired. Please sign in again.'));
    }
    if (typeof opts.onAuthExpired === 'function'){
      opts.onAuthExpired();
    }
  }

  async function apiGet(url, isCurrent){
    var res = await authedFetch(url, { method: 'GET' }, isCurrent);
    return await parseResponse(res);
  }

  async function apiPost(url, data, isCurrent){
    var res = await authedFetch(url, { method: 'POST', body: JSON.stringify(data || {}) }, isCurrent);
    return await parseResponse(res);
  }

  function shortId(id){
    if (!id || typeof id !== 'string') return '';
    return id.substring(0, 8);
  }

  function isPlainObject(value){
    return !!(value && typeof value === 'object' && !Array.isArray(value));
  }

  function formatChips(amount){
    if (amount == null) return '—';
    var num = typeof amount === 'number' ? amount : parseInt(amount, 10);
    if (!isFinite(num)) return '—';
    num = Math.trunc(num);
    if (num < 0) return '—';
    return String(num);
  }

  function getStakesUiHelper(){
    if (window.PokerStakesUi && typeof window.PokerStakesUi.format === 'function'){
      return window.PokerStakesUi;
    }
    return null;
  }

  function parseStakesUi(stakes){
    var helper = getStakesUiHelper();
    if (helper && typeof helper.parse === 'function') return helper.parse(stakes);
    if (!stakes || typeof stakes !== 'object' || Array.isArray(stakes)) return null;
    var sb = parseInt(stakes.sb, 10);
    var bb = parseInt(stakes.bb, 10);
    if (!isFinite(sb) || !isFinite(bb)) return null;
    if (Math.floor(sb) !== sb || Math.floor(bb) !== bb) return null;
    if (sb < 0 || bb <= 0 || sb >= bb) return null;
    return { sb: sb, bb: bb };
  }

  function formatStakesUi(stakes){
    var helper = getStakesUiHelper();
    if (helper && typeof helper.format === 'function') return helper.format(stakes);
    var parsed = parseStakesUi(stakes);
    if (!parsed) return '—';
    return parsed.sb + '/' + parsed.bb;
  }

  function toFiniteOrNull(value){
    if (value == null) return null;
    if (typeof value === 'string' && !value.trim()) return null;
    var n = Number(value);
    if (!Number.isFinite(n)) return null;
    if (Math.floor(n) !== n) return null;
    if (n < 0) return null;
    return n;
  }

  function normalizeActionTypeValue(value){
    if (typeof value !== 'string') return '';
    return value.trim().toUpperCase();
  }

  function normalizeDeadlineMs(deadline){
    if (deadline == null) return null;
    var num = Number(deadline);
    if (!isFinite(num) || num <= 0) return null;
    if (num < 5e10){
      return num * 1000;
    }
    return num;
  }

  function computeRemainingTurnSeconds(deadline, nowMs){
    var deadlineMs = normalizeDeadlineMs(deadline);
    if (!deadlineMs) return 0;
    var now = Number(nowMs);
    if (!isFinite(now)) now = Date.now();
    return Math.max(0, Math.ceil((deadlineMs - now) / 1000));
  }

  function getConstraintsFromResponse(data){
    if (data && isPlainObject(data.actionConstraints)) return data.actionConstraints;
    var gameState = data && data.state && data.state.state;
    if (gameState && isPlainObject(gameState.actionConstraints)) return gameState.actionConstraints;
    return null;
  }

  function getLegalActionsFromResponse(data){
    if (data && Array.isArray(data.legalActions)) return data.legalActions;
    var gameState = data && data.state && data.state.state;
    if (gameState && Array.isArray(gameState.legalActions)) return gameState.legalActions;
    return [];
  }

  function getSafeConstraints(data){
    var constraints = getConstraintsFromResponse(data);
    return {
      toCall: toFiniteOrNull(constraints ? constraints.toCall : null),
      minRaiseTo: toFiniteOrNull(constraints ? constraints.minRaiseTo : null),
      maxRaiseTo: toFiniteOrNull(constraints ? constraints.maxRaiseTo : null),
      maxBetAmount: toFiniteOrNull(constraints ? constraints.maxBetAmount : null)
    };
  }

  function normalizeActionConstraints(constraints){
    var source = isPlainObject(constraints) ? constraints : null;
    return {
      toCall: toFiniteOrNull(source ? source.toCall : null),
      minRaiseTo: toFiniteOrNull(source ? source.minRaiseTo : null),
      maxRaiseTo: toFiniteOrNull(source ? source.maxRaiseTo : null),
      maxBetAmount: toFiniteOrNull(source ? source.maxBetAmount : null)
    };
  }

  function sanitizeAllowedActions(allowedSet, constraints){
    var sanitized = new Set();
    if (allowedSet && typeof allowedSet.forEach === 'function'){
      allowedSet.forEach(function(type){
        var normalizedType = normalizeActionTypeValue(type);
        if (normalizedType) sanitized.add(normalizedType);
      });
    }
    var safeConstraints = normalizeActionConstraints(constraints);
    if (safeConstraints.toCall != null){
      if (safeConstraints.toCall > 0){
        sanitized.delete('CHECK');
        sanitized.delete('BET');
      } else {
        sanitized.delete('CALL');
        sanitized.delete('RAISE');
      }
    }
    if (safeConstraints.maxBetAmount != null && safeConstraints.maxBetAmount < 1){
      sanitized.delete('BET');
    }
    if (safeConstraints.maxRaiseTo != null && safeConstraints.maxRaiseTo < 1){
      sanitized.delete('RAISE');
    }
    return {
      allowed: sanitized,
      needsAmount: sanitized.has('BET') || sanitized.has('RAISE'),
      constraints: safeConstraints
    };
  }

  function buildNormalizedAllowedActions(actions){
    var normalized = new Set();
    if (!Array.isArray(actions)) return normalized;
    for (var i = 0; i < actions.length; i++){
      var type = normalizeActionTypeValue(actions[i]);
      if (type) normalized.add(type);
    }
    return normalized;
  }

  function validateAmountActionPayload(actionType, amountValue, allowedInfo){
    var normalizedType = normalizeActionTypeValue(actionType);
    if (normalizedType !== 'BET' && normalizedType !== 'RAISE'){
      return { ok: true, amount: null };
    }
    if (!allowedInfo || !allowedInfo.allowed || !allowedInfo.allowed.has(normalizedType)){
      return { error: t('pokerErrActionNotAllowed', 'Action not allowed right now') };
    }
    var amount = parseInt(amountValue, 10);
    if (!isFinite(amount) || amount <= 0){
      return { error: t('pokerActAmountRequired', 'Enter an amount for bet/raise') };
    }
    var constraints = normalizeActionConstraints(allowedInfo.constraints);
    if (normalizedType === 'BET'){
      if (constraints.maxBetAmount != null && constraints.maxBetAmount >= 1 && amount > constraints.maxBetAmount){
        return { error: t('pokerErrActAmount', 'Invalid amount') };
      }
    } else if (normalizedType === 'RAISE'){
      var raiseMin = constraints.minRaiseTo;
      var raiseMax = constraints.maxRaiseTo;
      var hasValidRaiseRange = raiseMin != null && raiseMax != null && raiseMax >= raiseMin && raiseMax >= 1;
      if (hasValidRaiseRange && (amount < raiseMin || amount > raiseMax)){
        return { error: t('pokerErrActAmount', 'Invalid amount') };
      }
    }
    return { ok: true, amount: Math.trunc(amount) };
  }

  function clampAmountValue(value, min, max){
    var num = parseInt(value, 10);
    if (!isFinite(num)) num = min;
    num = Math.trunc(num);
    if (num < min) num = min;
    if (max != null && num > max) num = max;
    return num;
  }

  function resolveAmountActionModel(allowedInfo, preferredAmount, selectedActionType){
    var info = allowedInfo || {};
    var allowed = info.allowed;
    var constraints = normalizeActionConstraints(info.constraints);
    var hasBet = !!(allowed && allowed.has('BET'));
    var hasRaise = !!(allowed && allowed.has('RAISE'));
    var selected = normalizeActionTypeValue(selectedActionType);
    var actionType = null;
    var min = 1;
    var max = null;
    if (hasRaise && !hasBet){
      actionType = 'RAISE';
      min = constraints.minRaiseTo != null && constraints.minRaiseTo >= 1 ? constraints.minRaiseTo : 1;
      max = constraints.maxRaiseTo != null && constraints.maxRaiseTo >= min ? constraints.maxRaiseTo : null;
    } else if (hasBet && !hasRaise){
      actionType = 'BET';
      max = constraints.maxBetAmount != null && constraints.maxBetAmount >= 1 ? constraints.maxBetAmount : null;
    } else if (hasBet && hasRaise){
      if (selected === 'BET'){
        actionType = 'BET';
        max = constraints.maxBetAmount != null && constraints.maxBetAmount >= 1 ? constraints.maxBetAmount : null;
      } else if (selected === 'RAISE'){
        actionType = 'RAISE';
        min = constraints.minRaiseTo != null && constraints.minRaiseTo >= 1 ? constraints.minRaiseTo : 1;
        max = constraints.maxRaiseTo != null && constraints.maxRaiseTo >= min ? constraints.maxRaiseTo : null;
      } else {
        min = 1;
        max = null;
      }
    }
    if (!hasBet && !hasRaise) return { visible: false, actionType: null, hasBet: false, hasRaise: false, min: null, max: null, defaultValue: null, hintLabel: '' };
    var preferred = parseInt(preferredAmount, 10);
    if (!isFinite(preferred)) preferred = 20;
    preferred = Math.trunc(preferred);
    var defaultValue = clampAmountValue(preferred, min, max);
    var hint = '';
    if (actionType === 'RAISE'){
      var raiseRangeLabel = max == null ? String(min) + '+' : String(min) + '-' + String(max);
      hint = t('pokerRaiseRangeCompact', 'RAISE: {range}').replace('{range}', raiseRangeLabel);
    } else if (actionType === 'BET'){
      var betRangeLabel = max == null ? '1+' : '1-' + String(max);
      hint = t('pokerBetRangeCompact', 'BET: {range}').replace('{range}', betRangeLabel);
    } else {
      var betMax = constraints.maxBetAmount != null && constraints.maxBetAmount >= 1 ? constraints.maxBetAmount : null;
      var betLabel = betMax == null ? '1+' : '1-' + String(betMax);
      var raiseMin = constraints.minRaiseTo != null && constraints.minRaiseTo >= 1 ? constraints.minRaiseTo : 1;
      var raiseMax = constraints.maxRaiseTo != null && constraints.maxRaiseTo >= raiseMin ? constraints.maxRaiseTo : null;
      var raiseLabel = raiseMax == null ? String(raiseMin) + '+' : String(raiseMin) + '-' + String(raiseMax);
      hint = t('pokerAmountActionPickHint', 'BET: {bet} • RAISE: {raise} • Click BET or RAISE').replace('{bet}', betLabel).replace('{raise}', raiseLabel);
    }
    return { visible: true, actionType: actionType, hasBet: hasBet, hasRaise: hasRaise, min: min, max: max, defaultValue: defaultValue, hintLabel: hint };
  }

  function resolveCurrentUserStackAmount(data, userId){
    if (!data || !userId) return null;
    var stateObj = data && data.state ? data.state : null;
    var gameState = stateObj && stateObj.state ? stateObj.state : null;
    var stacks = gameState && typeof gameState.stacks === 'object' && !Array.isArray(gameState.stacks) ? gameState.stacks : null;
    if (!stacks || stacks[userId] == null) return null;
    var stackAmount = parseInt(stacks[userId], 10);
    if (!isFinite(stackAmount)) return null;
    stackAmount = Math.trunc(stackAmount);
    if (stackAmount < 0) return 0;
    return stackAmount;
  }

  function isContestableOpponentSeat(seat, currentUserId){
    if (!seat || typeof seat.userId !== 'string' || !seat.userId) return false;
    if (seat.userId === currentUserId) return false;
    if (typeof seat.status === 'string' && /FOLD/i.test(seat.status)) return false;
    return true;
  }

  function resolveMaxContestableOpponentBehindAmount(data, currentUserId){
    if (!data || !currentUserId) return null;
    var seats = Array.isArray(data.seats) ? data.seats : [];
    var stateObj = data && data.state ? data.state : null;
    var gameState = stateObj && stateObj.state ? stateObj.state : null;
    var stacks = gameState && typeof gameState.stacks === 'object' && !Array.isArray(gameState.stacks) ? gameState.stacks : null;
    if (!stacks) return null;
    var max = null;
    seats.forEach(function(seat){
      if (!isContestableOpponentSeat(seat, currentUserId)) return;
      var raw = stacks[seat.userId];
      var amount = parseInt(raw, 10);
      if (!isFinite(amount)) return;
      amount = Math.trunc(amount);
      if (amount <= 0) return;
      max = max == null ? amount : Math.max(max, amount);
    });
    return max;
  }

  function resolveAllInPlan(allowedInfo, data, userId){
    var info = allowedInfo || {};
    var allowed = info.allowed;
    if (!allowed || typeof allowed.has !== 'function') return null;
    var stackAmount = resolveCurrentUserStackAmount(data, userId);
    if (stackAmount == null || stackAmount < 1) return null;
    var constraints = normalizeActionConstraints(info.constraints);
    var toCall = constraints.toCall != null ? Math.max(0, Math.trunc(constraints.toCall)) : null;
    var contestableOpponentBehind = resolveMaxContestableOpponentBehindAmount(data, userId);
    var cappedTotalContribution = contestableOpponentBehind == null
      ? stackAmount
      : Math.max(0, Math.min(stackAmount, (toCall || 0) + Math.trunc(contestableOpponentBehind)));
    if (allowed.has('CALL') && toCall != null && toCall > 0 && stackAmount <= toCall){
      return { type: 'CALL', amount: null };
    }
    if (allowed.has('RAISE')){
      var raiseTo = constraints.maxRaiseTo != null ? Math.trunc(constraints.maxRaiseTo) : null;
      if (raiseTo != null && raiseTo >= 1){
        var minRaiseTo = constraints.minRaiseTo != null ? Math.max(1, Math.trunc(constraints.minRaiseTo)) : 1;
        var currentUserBet = Math.max(0, raiseTo - stackAmount);
        var cappedRaiseTo = Math.min(raiseTo, Math.max(currentUserBet + cappedTotalContribution, minRaiseTo));
        if (toCall != null && toCall > 0 && cappedRaiseTo <= currentUserBet + toCall){
          return { type: 'CALL', amount: null };
        }
        return { type: 'RAISE', amount: cappedRaiseTo };
      }
    }
    if (allowed.has('BET')){
      var betAmount = constraints.maxBetAmount != null ? Math.trunc(constraints.maxBetAmount) : stackAmount;
      if (betAmount >= 1){
        return { type: 'BET', amount: Math.max(1, Math.min(betAmount, cappedTotalContribution || betAmount)) };
      }
    }
    return null;
  }

  function getSeatDisplayName(seat){
    if (!seat) return '';
    return seat.displayName || seat.name || seat.username || seat.userName || seat.handle || '';
  }

  function buildPlayersById(seats){
    var map = {};
    if (!Array.isArray(seats)) return map;
    seats.forEach(function(seat){
      if (!seat || !seat.userId) return;
      var uid = typeof seat.userId === 'string' ? seat.userId.trim() : '';
      if (!uid) return;
      var name = getSeatDisplayName(seat);
      if (name) map[uid] = name;
    });
    return map;
  }

  function navigateToPokerLobby(){
    if (!window || !window.location) return;
    window.location.href = window.MOBILE_POKER_CONFIG ? '/poker/index.html' : '/poker/';
  }

  function shouldShowTurnActions(params){
    var phaseValue = params && params.phase;
    var phase = typeof phaseValue === 'string' ? phaseValue.trim().toUpperCase() : '';
    var isActionPhase = phase === 'PREFLOP' || phase === 'FLOP' || phase === 'TURN' || phase === 'RIVER';
    if (!isActionPhase) return false;
    var legalActions = Array.isArray(params && params.legalActions) ? params.legalActions : [];
    for (var i = 0; i < legalActions.length; i++){
      if (typeof legalActions[i] === 'string' && legalActions[i].trim().toUpperCase() === 'FOLD') return true;
    }
    var turnUserId = params && typeof params.turnUserId === 'string' ? params.turnUserId.trim() : '';
    var currentUserId = params && typeof params.currentUserId === 'string' ? params.currentUserId.trim() : '';
    if (!turnUserId || !currentUserId || turnUserId !== currentUserId) return false;
    return legalActions.length > 0;
  }
  function resolveDevLogActionAvailability(flags){
    var info = flags || {};
    var baseEnabled = !!(info.devActionsEnabled && info.tableId && !info.joinPending && !info.leavePending && !info.startHandPending && !info.actPending);
    return {
      baseEnabled: baseEnabled,
      canDumpLogs: baseEnabled && !info.dumpLogsPending,
      canCopyLog: baseEnabled && !info.copyLogPending
    };
  }

  function resolveTurnActionUiState(params){
    var info = params || {};
    var availableActions = Array.isArray(info.availableActions) ? info.availableActions : [];
    var rawLegalActions = Array.isArray(info.rawLegalActions) ? info.rawLegalActions : [];
    var showActions = shouldShowTurnActions({
      phase: info.phase,
      turnUserId: info.turnUserId,
      currentUserId: info.currentUserId,
      legalActions: availableActions
    });
    var isUsersTurn = !!info.isUsersTurn;
    var status = null;
    if (isUsersTurn && availableActions.length === 0){
      status = rawLegalActions.length > 0 ? 'no_actionable_moves' : 'contract_mismatch';
    }
    return { showActions: showActions, status: status };
  }

  function buildPokerTableUrl(tableId, options){
    var opts = options || {};
    var path = '/poker/table-v2.html';
    var query = [];
    if (tableId){
      query.push('tableId=' + encodeURIComponent(tableId));
    }
    if (opts.seatNo != null){
      query.push('seatNo=' + encodeURIComponent(opts.seatNo));
    }
    if (opts.resumeOnly === true){
      query.push('resumeOnly=1');
    } else if (opts.joinIntent){
      query.push('joinIntent=' + encodeURIComponent(opts.joinIntent));
    } else if (opts.autoJoin === true){
      query.push('autoJoin=1');
    }
    if (opts.autoStart === true){
      query.push('autoStart=1');
    }
    if (opts.guest === true){
      query.push('guest=1');
    }
    if (opts.view === '3d' || opts.view === '2d'){
      query.push('view=' + opts.view);
    }
    return path + (query.length ? ('?' + query.join('&')) : '');
  }

  function navigateToPokerTable(tableId, options){
    window.location.href = buildPokerTableUrl(tableId, options);
  }

  if (window.__RUNNING_POKER_UI_TESTS__ === true){
    window.__POKER_UI_TEST_HOOKS__ = {
      normalizeDeadlineMs: normalizeDeadlineMs,
      computeRemainingTurnSeconds: computeRemainingTurnSeconds,
      shouldShowTurnActions: shouldShowTurnActions,
      getConstraintsFromResponse: getConstraintsFromResponse,
      getLegalActionsFromResponse: getLegalActionsFromResponse,
      sanitizeAllowedActions: sanitizeAllowedActions,
      validateAmountActionPayload: validateAmountActionPayload,
      resolveAmountActionModel: resolveAmountActionModel,
      resolveTurnActionUiState: resolveTurnActionUiState,
      resolveAllInPlan: resolveAllInPlan,
      evaluateViewerBestHand: evaluateViewerBestHand,
      formatViewerHandCategory: formatViewerHandCategory,
      ensurePokerRecorder: ensurePokerRecorder,
      getPokerDumpText: getPokerDumpText,
      copyTextToClipboard: copyTextToClipboard,
      isPokerLogLine: isPokerLogLine,
      resolveDevLogActionAvailability: resolveDevLogActionAvailability,
      buildPokerTableUrl: buildPokerTableUrl
    };
  }

  function resolveUserLabel(entry, playersById){
    var userId = null;
    if (typeof entry === 'string'){
      userId = entry.trim();
    } else if (entry && typeof entry === 'object'){
      userId = entry.userId || entry.id || entry.uid;
    }
    if (typeof userId !== 'string'){
      userId = null;
    } else {
      userId = userId.trim();
    }
    if (!userId) return t('pokerUnknownUser', 'Unknown');
    if (playersById && playersById[userId]) return playersById[userId];
    var short = shortId(userId);
    return short || t('pokerUnknownUser', 'Unknown');
  }

  function formatWinnerList(winners, playersById){
    if (!Array.isArray(winners) || winners.length === 0) return '—';
    var labels = winners.map(function(winner){
      return resolveUserLabel(winner, playersById);
    }).filter(function(label){ return !!label; });
    return labels.length ? labels.join(', ') : '—';
  }

  function formatWinnerHeadline(winners, playersById){
    var labels = Array.isArray(winners)
      ? winners.map(function(winner){ return resolveUserLabel(winner, playersById); }).filter(function(label){ return !!label; })
      : [];
    if (!labels.length) return t('pokerShowdownFlyoutTitle', 'Hand settled');
    if (labels.length === 1) return labels[0] + ' ' + t('pokerShowdownWinnerSingleSuffix', 'won');
    return t('pokerShowdownWinnerMultiPrefix', 'Winners') + ': ' + labels.join(', ');
  }

  function resolveWinnerUserId(entry){
    var userId = null;
    if (typeof entry === 'string'){
      userId = entry.trim();
    } else if (entry && typeof entry === 'object'){
      userId = entry.userId || entry.id || entry.uid || '';
      if (typeof userId === 'string') userId = userId.trim();
    }
    return userId || '';
  }

  function buildShowdownWinnerPayoutMap(showdown, handSettlement){
    var payouts = {};
    var winnerSet = new Set();
    var winners = showdown && Array.isArray(showdown.winners) ? showdown.winners : [];
    winners.forEach(function(winner){
      var winnerUserId = resolveWinnerUserId(winner);
      if (winnerUserId) winnerSet.add(winnerUserId);
    });

    if (handSettlement && isPlainObject(handSettlement.payouts)){
      Object.keys(handSettlement.payouts).forEach(function(userId){
        var normalizedUserId = typeof userId === 'string' ? userId.trim() : '';
        if (!normalizedUserId || (winnerSet.size > 0 && !winnerSet.has(normalizedUserId))) return;
        var amount = toFiniteOrNull(handSettlement.payouts[userId]);
        if (amount == null || amount <= 0) return;
        payouts[normalizedUserId] = (payouts[normalizedUserId] || 0) + amount;
      });
      if (Object.keys(payouts).length > 0){
        return payouts;
      }
    }

    var pots = showdown && Array.isArray(showdown.potsAwarded) ? showdown.potsAwarded : [];
    pots.forEach(function(pot){
      var amount = toFiniteOrNull(pot && pot.amount);
      if (amount == null || amount <= 0) return;
      var potWinnersRaw = pot && Array.isArray(pot.winners) ? pot.winners : [];
      var potWinners = [];
      var seenWinnerIds = new Set();
      potWinnersRaw.forEach(function(entry){
        var winnerUserId = resolveWinnerUserId(entry);
        if (!winnerUserId || seenWinnerIds.has(winnerUserId)) return;
        seenWinnerIds.add(winnerUserId);
        potWinners.push(winnerUserId);
      });
      if (!potWinners.length) return;
      var baseShare = Math.floor(amount / potWinners.length);
      var remainder = amount - (baseShare * potWinners.length);
      potWinners.forEach(function(userId, idx){
        var share = baseShare + (idx < remainder ? 1 : 0);
        if (share <= 0) return;
        payouts[userId] = (payouts[userId] || 0) + share;
      });
    });
    return payouts;
  }

  function hideShowdownFlyout(){
    var flyoutEl = document.getElementById('pokerShowdownFlyout');
    if (!flyoutEl) return;
    if (showdownFlyoutHideTimer){
      clearTimeout(showdownFlyoutHideTimer);
      showdownFlyoutHideTimer = null;
    }
    if (showdownFlyoutExitTimer){
      clearTimeout(showdownFlyoutExitTimer);
      showdownFlyoutExitTimer = null;
    }
    flyoutEl.classList.remove('poker-showdown-flyout--visible');
    flyoutEl.classList.add('poker-showdown-flyout--exiting');
    showdownFlyoutExitTimer = setTimeout(function(){
      flyoutEl.classList.remove('poker-showdown-flyout--exiting');
      flyoutEl.hidden = true;
      showdownFlyoutExitTimer = null;
    }, SHOWDOWN_FLYOUT_EXIT_MS);
  }

  function renderShowdownFlyout(opts){
    var flyoutEl = document.getElementById('pokerShowdownFlyout');
    if (!flyoutEl) return;
    var viewState = opts && opts.state ? opts.state : {};
    var showdown = viewState && isPlainObject(viewState.showdown) ? viewState.showdown : null;
    if (!showdown){
      hideShowdownFlyout();
      return;
    }

    var winners = Array.isArray(showdown.winners) ? showdown.winners : [];
    var winnersSignature = winners.map(function(entry){ return resolveWinnerUserId(entry) || '?'; }).join(',');
    var handId = typeof showdown.handId === 'string' ? showdown.handId.trim() : '';
    var awardedAt = typeof showdown.awardedAt === 'string' ? showdown.awardedAt.trim() : '';
    var tableIdValue = opts && typeof opts.tableId === 'string' ? opts.tableId.trim() : '';
    var dedupeCore = handId || (awardedAt + '|' + winnersSignature + '|' + String(showdown.reason || ''));
    var dedupeKey = (tableIdValue || '-') + '|' + dedupeCore;
    if (!dedupeCore) return;
    if (lastShowdownFlyoutKey && lastShowdownFlyoutKey === dedupeKey) return;
    lastShowdownFlyoutKey = dedupeKey;

    var playersById = opts && opts.playersById ? opts.playersById : {};
    var winnerPayouts = buildShowdownWinnerPayoutMap(showdown, viewState && isPlainObject(viewState.handSettlement) ? viewState.handSettlement : null);
    var viewerHoleCards = opts && Array.isArray(opts.viewerHoleCards) ? opts.viewerHoleCards.slice(0, 2) : [];
    var viewerId = opts && typeof opts.currentUserId === 'string' ? opts.currentUserId.trim() : '';
    var viewerWon = !!(viewerId && winners.some(function(entry){ return resolveWinnerUserId(entry) === viewerId; }));
    flyoutEl.textContent = '';
    flyoutEl.classList.toggle('poker-showdown-flyout--won', viewerWon);

    var titleEl = document.createElement('div');
    titleEl.className = 'poker-showdown-flyout__title';
    titleEl.textContent = viewerWon
      ? t('pokerShowdownFlyoutTitleYouWon', 'Congratulations, you won!')
      : formatWinnerHeadline(winners, playersById);
    flyoutEl.appendChild(titleEl);

    var winnersLabelEl = document.createElement('div');
    winnersLabelEl.className = 'poker-showdown-flyout__label';
    winnersLabelEl.textContent = t('pokerShowdownWinnersLabel', 'Winners');
    flyoutEl.appendChild(winnersLabelEl);

    var winnersValueEl = document.createElement('div');
    winnersValueEl.className = 'poker-showdown-flyout__value';
    winnersValueEl.textContent = formatWinnerList(winners, playersById);
    flyoutEl.appendChild(winnersValueEl);

    var payoutsLabelEl = document.createElement('div');
    payoutsLabelEl.className = 'poker-showdown-flyout__label';
    payoutsLabelEl.textContent = t('pokerShowdownFlyoutPayouts', 'Payouts');
    flyoutEl.appendChild(payoutsLabelEl);

    var payoutsListEl = document.createElement('div');
    payoutsListEl.className = 'poker-showdown-flyout__list';
    var payoutUserIds = Object.keys(winnerPayouts);
    if (!payoutUserIds.length){
      var emptyPayoutEl = document.createElement('div');
      emptyPayoutEl.className = 'poker-showdown-flyout__row';
      emptyPayoutEl.textContent = t('pokerShowdownNoPots', 'No pot award data');
      payoutsListEl.appendChild(emptyPayoutEl);
    } else {
      payoutUserIds.forEach(function(userId){
        var payoutRow = document.createElement('div');
        payoutRow.className = 'poker-showdown-flyout__row';
        payoutRow.textContent = '+' + formatChips(winnerPayouts[userId]);
        payoutsListEl.appendChild(payoutRow);
      });
    }
    flyoutEl.appendChild(payoutsListEl);

    var reason = typeof showdown.reason === 'string' ? showdown.reason.trim().toLowerCase() : '';
    var canShowCards = reason !== 'all_folded';
    if (canShowCards && viewerWon && viewerHoleCards.length === 2){
      var cardsLabelEl = document.createElement('div');
      cardsLabelEl.className = 'poker-showdown-flyout__label';
      cardsLabelEl.textContent = t('pokerShowdownFlyoutCards', 'Winner cards');
      flyoutEl.appendChild(cardsLabelEl);

      var cardsWrapEl = document.createElement('div');
      cardsWrapEl.className = 'poker-showdown-flyout__cards';
      cardsWrapEl.appendChild(buildCardElement(viewerHoleCards[0] || {}));
      cardsWrapEl.appendChild(buildCardElement(viewerHoleCards[1] || {}));
      flyoutEl.appendChild(cardsWrapEl);
    }

    if (showdownFlyoutHideTimer){
      clearTimeout(showdownFlyoutHideTimer);
      showdownFlyoutHideTimer = null;
    }
    if (showdownFlyoutExitTimer){
      clearTimeout(showdownFlyoutExitTimer);
      showdownFlyoutExitTimer = null;
    }
    flyoutEl.hidden = false;
    flyoutEl.classList.remove('poker-showdown-flyout--exiting');
    void flyoutEl.offsetWidth;
    flyoutEl.classList.add('poker-showdown-flyout--visible');
    showdownFlyoutHideTimer = setTimeout(function(){
      flyoutEl.classList.remove('poker-showdown-flyout--visible');
      flyoutEl.classList.add('poker-showdown-flyout--exiting');
      if (showdownFlyoutExitTimer){
        clearTimeout(showdownFlyoutExitTimer);
      }
      showdownFlyoutExitTimer = setTimeout(function(){
        flyoutEl.classList.remove('poker-showdown-flyout--exiting');
        flyoutEl.hidden = true;
        showdownFlyoutExitTimer = null;
      }, SHOWDOWN_FLYOUT_EXIT_MS);
      showdownFlyoutHideTimer = null;
    }, SHOWDOWN_FLYOUT_VISIBLE_MS);
  }

  function generateRequestId(){
    return 'ui-' + Date.now() + '-' + Math.random().toString(36).substring(2, 8);
  }

  function getValidRequestId(value){
    if (typeof value !== 'string') return null;
    var trimmed = value.trim();
    if (!trimmed) return null;
    if (trimmed === '[object PointerEvent]') return null;
    if (trimmed.length > 200) return null;
    return trimmed;
  }

  function normalizeRequestId(value){
    var trimmed = getValidRequestId(value);
    return trimmed || String(generateRequestId());
  }

  function buildWsUnavailableError(action, fallbackMessage){
    var message = fallbackMessage || t('pokerErrWsUnavailable', 'Live table connection unavailable. Please wait for WebSocket reconnect and try again.');
    var err = new Error(message);
    err.code = 'ws_unavailable';
    err.action = action || null;
    return err;
  }

  function isStaleSessionError(err){
    var code = err && (err.code || err.message) ? String(err.code || err.message) : '';
    return code === 'STALE_SESSION' || code === 'session_rebound';
  }

  function isRetryableLeaveError(err){
    var code = err && (err.code || err.message) ? String(err.code || err.message) : '';
    return code === 'STALE_SESSION' || code === 'session_rebound' || code === 'ws_closed' || code === 'timeout' || code === 'ws_unavailable';
  }

  function getGameplayWsSender(client, methodName, action, fallbackMessage){
    if (!client || typeof client.isReady !== 'function' || !client.isReady()) return null;
    if (typeof client[methodName] !== 'function') return null;
    return function(payload, requestId){
      return client[methodName](payload, requestId);
    };
  }

  function getGameplayWsQueuedSender(client, methodName){
    if (!client || typeof client.isReady !== 'function' || !client.isReady()) return null;
    if (typeof client[methodName] !== 'function') return null;
    return function(payload, requestId){
      return client[methodName](payload, requestId);
    };
  }

  function resolveGameplayWsSender(client, methodName, action, fallbackMessage){
    var sender = getGameplayWsSender(client, methodName, action, fallbackMessage);
    if (sender) return sender;
    throw buildWsUnavailableError(action, fallbackMessage);
  }

  function resolveRequestId(pendingValue, overrideValue){
    var override = getValidRequestId(overrideValue);
    if (override) return { requestId: override, nextPending: null };
    var pending = getValidRequestId(pendingValue);
    if (pending) return { requestId: pending, nextPending: pending };
    var generated = normalizeRequestId(generateRequestId());
    return { requestId: generated, nextPending: generated };
  }

  function t(key, fallback){
    if (window.I18N && typeof window.I18N.t === 'function'){
      var val = window.I18N.t(key);
      if (val) return val;
    }
    return fallback || key;
  }

  function tf(key, values, fallback){
    if (window.I18N && typeof window.I18N.format === 'function'){
      var formatted = window.I18N.format(key, values);
      if (formatted) return formatted;
    }
    return (fallback || key).replace(/\{([a-zA-Z0-9_]+)\}/g, function(match, name){
      return values && values[name] != null ? String(values[name]) : match;
    });
  }

  function decodeBase64Url(str){
    var base64 = str.replace(/-/g, '+').replace(/_/g, '/');
    var pad = base64.length % 4;
    if (pad){ base64 += '===='.substring(pad); }
    return atob(base64);
  }

  function decodeJwtPayload(token){
    if (!token || typeof token !== 'string') return null;
    var parts = token.split('.');
    if (parts.length < 2) return null;
    try {
      var decoded = decodeBase64Url(parts[1]);
      return JSON.parse(decoded);
    } catch (_err){
      return null;
    }
  }

  function getUserIdFromToken(token){
    var payload = decodeJwtPayload(token);
    return payload && payload.sub ? payload.sub : null;
  }

  // #1140: a 409 terms_required opens the existing Terms dialog (js/profile-onboarding.js) instead of a raw code.
  function handleTermsRequired(el, err){
    if (!err || err.code !== 'terms_required') return false;
    setError(el, t('pokerTermsRequired', 'Accept the current Terms to start a new game.'));
    document.dispatchEvent(new CustomEvent('profile:terms-required'));
    return true;
  }

  function setError(el, msg){
    if (!el) return;
    if (msg){
      el.textContent = msg;
      el.hidden = false;
    } else {
      el.hidden = true;
    }
  }

  function setInlineStatus(el, msg, tone){
    if (!el) return;
    if (msg){
      el.textContent = msg;
      el.hidden = false;
      el.classList.remove('poker-inline-status--error', 'poker-inline-status--success');
      if (tone === 'error') el.classList.add('poker-inline-status--error');
      if (tone === 'success') el.classList.add('poker-inline-status--success');
    } else {
      el.textContent = '';
      el.hidden = true;
      el.classList.remove('poker-inline-status--error', 'poker-inline-status--success');
    }
  }

  function setLoading(el, loading){
    if (!el) return;
    el.disabled = loading;
  }

  function setDisabled(el, disabled){
    if (!el) return;
    el.disabled = !!disabled;
  }

  function renderPhaseLabel(state){
    var phaseLabelEl = document.getElementById('pokerPhaseLabel');
    if (!phaseLabelEl) return;
    var phase = state && typeof state.phase === 'string' && state.phase ? state.phase : 'UNKNOWN';
    phaseLabelEl.textContent = 'Phase: ' + phase;
  }

  function getSuitSymbol(suit){
    var key = typeof suit === 'string' ? suit.toUpperCase() : '';
    if (key === 'S') return '♠';
    if (key === 'H') return '♥';
    if (key === 'D') return '♦';
    if (key === 'C') return '♣';
    return '?';
  }

  function formatRank(r){
    if (r == null) return '?';
    if (typeof r === 'string'){
      var upper = r.toUpperCase();
      if (upper === 'A' || upper === 'K' || upper === 'Q' || upper === 'J') return upper;
    }
    var n = Number(r);
    if (!Number.isFinite(n)) return String(r) || '?';
    n = Math.trunc(n);
    if (n === 14) return 'A';
    if (n === 13) return 'K';
    if (n === 12) return 'Q';
    if (n === 11) return 'J';
    if (n >= 2 && n <= 10) return String(n);
    return '?';
  }

  function isRedSuit(suit){
    var key = typeof suit === 'string' ? suit.toUpperCase() : '';
    return key === 'H' || key === 'D';
  }

  function buildCardElement(card){
    var rank = formatRank(card && card.r != null ? card.r : null);
    var suitKey = card && card.s != null ? String(card.s).toUpperCase() : '';
    var suit = getSuitSymbol(suitKey);
    var cardEl = document.createElement('div');
    cardEl.className = 'poker-card' + (isRedSuit(suitKey) ? ' poker-card--red' : '');
    var rankEl = document.createElement('span');
    rankEl.className = 'poker-card__rank';
    rankEl.textContent = rank;
    var suitEl = document.createElement('span');
    suitEl.className = 'poker-card__suit';
    suitEl.textContent = suit;
    cardEl.appendChild(rankEl);
    cardEl.appendChild(suitEl);
    return cardEl;
  }

  var VIEWER_HAND_CATEGORY = {
    HIGH_CARD: 1,
    PAIR: 2,
    TWO_PAIR: 3,
    TRIPS: 4,
    STRAIGHT: 5,
    FLUSH: 6,
    FULL_HOUSE: 7,
    QUADS: 8,
    STRAIGHT_FLUSH: 9
  };

  function normalizeEvalRank(rank){
    if (typeof rank === 'number' && Number.isInteger(rank) && rank >= 2 && rank <= 14) return rank;
    if (typeof rank !== 'string') return null;
    var value = rank.trim().toUpperCase();
    if (value === 'A') return 14;
    if (value === 'K') return 13;
    if (value === 'Q') return 12;
    if (value === 'J') return 11;
    if (value === 'T') return 10;
    if (/^\d+$/.test(value)) {
      var numeric = Number(value);
      if (Number.isInteger(numeric) && numeric >= 2 && numeric <= 10) return numeric;
    }
    return null;
  }

  function normalizeEvalSuit(suit){
    if (typeof suit !== 'string') return null;
    var value = suit.trim().toUpperCase();
    if (!value) return null;
    if (value !== 'S' && value !== 'H' && value !== 'D' && value !== 'C') return null;
    return value;
  }

  function normalizeEvalCards(cards){
    if (!Array.isArray(cards)) return null;
    if (cards.length < 5) return null;
    var out = [];
    var seen = new Set();
    for (var i = 0; i < cards.length; i++){
      var card = cards[i];
      if (!card || typeof card !== 'object') return null;
      var rank = normalizeEvalRank(card.r);
      var suit = normalizeEvalSuit(card.s);
      if (!rank || !suit) return null;
      var key = String(rank) + '-' + suit;
      if (seen.has(key)) return null;
      seen.add(key);
      out.push({ rank: rank, suit: suit, raw: card });
    }
    return out;
  }

  function compareRankVectors(left, right){
    var a = Array.isArray(left) ? left : [];
    var b = Array.isArray(right) ? right : [];
    var maxLen = Math.max(a.length, b.length);
    for (var i = 0; i < maxLen; i++){
      var diff = (a[i] || 0) - (b[i] || 0);
      if (diff !== 0) return diff > 0 ? 1 : -1;
    }
    return 0;
  }

  function sortByRankDescThenSuit(left, right){
    if (left.rank !== right.rank) return right.rank - left.rank;
    return left.suit.localeCompare(right.suit);
  }

  function findStraightRanks(ranksDesc){
    var rankSet = new Set(Array.isArray(ranksDesc) ? ranksDesc : []);
    if (rankSet.has(14)) rankSet.add(1);
    for (var high = 14; high >= 5; high--){
      var ok = true;
      for (var i = 0; i < 5; i++){
        if (!rankSet.has(high - i)){
          ok = false;
          break;
        }
      }
      if (ok){
        var ranks = [];
        for (var j = 0; j < 5; j++) ranks.push(high - j);
        return { high: high, ranks: ranks };
      }
    }
    return null;
  }

  function pickStraightCards(ranks, cardsByRank){
    var result = [];
    for (var i = 0; i < ranks.length; i++){
      var current = ranks[i];
      var actual = current === 1 ? 14 : current;
      var list = cardsByRank.get(actual) || [];
      result.push(list[0]);
    }
    return result;
  }

  function evaluateViewerBestHand(cards){
    var normalized = normalizeEvalCards(cards);
    if (!normalized) return null;
    var allSorted = normalized.slice().sort(sortByRankDescThenSuit);
    var cardsByRank = new Map();
    var cardsBySuit = new Map();
    for (var i = 0; i < normalized.length; i++){
      var card = normalized[i];
      if (!cardsByRank.has(card.rank)) cardsByRank.set(card.rank, []);
      cardsByRank.get(card.rank).push(card);
      if (!cardsBySuit.has(card.suit)) cardsBySuit.set(card.suit, []);
      cardsBySuit.get(card.suit).push(card);
    }
    cardsByRank.forEach(function(list){ list.sort(function(a, b){ return a.suit.localeCompare(b.suit); }); });
    cardsBySuit.forEach(function(list){ list.sort(sortByRankDescThenSuit); });

    var uniqueRanksDesc = Array.from(cardsByRank.keys()).sort(function(a, b){ return b - a; });
    var ranksByCount = { 1: [], 2: [], 3: [], 4: [] };
    uniqueRanksDesc.forEach(function(rank){
      var count = (cardsByRank.get(rank) || []).length;
      if (!ranksByCount[count]) ranksByCount[count] = [];
      ranksByCount[count].push(rank);
    });

    var bestStraightFlush = null;
    var suitNames = Array.from(cardsBySuit.keys()).sort();
    for (var suitIndex = 0; suitIndex < suitNames.length; suitIndex++){
      var suitName = suitNames[suitIndex];
      var suitedCards = cardsBySuit.get(suitName) || [];
      if (suitedCards.length < 5) continue;
      var suitRanks = Array.from(new Set(suitedCards.map(function(entry){ return entry.rank; }))).sort(function(a, b){ return b - a; });
      var straightInSuit = findStraightRanks(suitRanks);
      if (!straightInSuit) continue;
      var cardsByRankSuit = new Map();
      suitedCards.forEach(function(entry){
        if (!cardsByRankSuit.has(entry.rank)) cardsByRankSuit.set(entry.rank, []);
        cardsByRankSuit.get(entry.rank).push(entry);
      });
      cardsByRankSuit.forEach(function(list){ list.sort(function(a, b){ return a.suit.localeCompare(b.suit); }); });
      var candidate = {
        high: straightInSuit.high === 1 ? 5 : straightInSuit.high,
        cards: pickStraightCards(straightInSuit.ranks, cardsByRankSuit)
      };
      if (!bestStraightFlush || candidate.high > bestStraightFlush.high){
        bestStraightFlush = candidate;
      }
    }
    if (bestStraightFlush){
      return { category: VIEWER_HAND_CATEGORY.STRAIGHT_FLUSH, cards: bestStraightFlush.cards.map(function(entry){ return entry.raw; }) };
    }

    if (ranksByCount[4].length){
      var quadRank = ranksByCount[4][0];
      var quadCards = (cardsByRank.get(quadRank) || []).slice(0, 4);
      var quadKicker = allSorted.find(function(entry){ return entry.rank !== quadRank; });
      return { category: VIEWER_HAND_CATEGORY.QUADS, cards: quadCards.concat([quadKicker]).map(function(entry){ return entry.raw; }) };
    }

    if (ranksByCount[3].length){
      var tripRank = ranksByCount[3][0];
      var pairRank = ranksByCount[2].find(function(rank){ return rank !== tripRank; }) || ranksByCount[3][1];
      if (pairRank){
        var tripCards = (cardsByRank.get(tripRank) || []).slice(0, 3);
        var pairCards = (cardsByRank.get(pairRank) || []).slice(0, 2);
        return { category: VIEWER_HAND_CATEGORY.FULL_HOUSE, cards: tripCards.concat(pairCards).map(function(entry){ return entry.raw; }) };
      }
    }

    var bestFlush = null;
    for (var flushSuitIndex = 0; flushSuitIndex < suitNames.length; flushSuitIndex++){
      var flushSuitName = suitNames[flushSuitIndex];
      var flushCards = cardsBySuit.get(flushSuitName) || [];
      if (flushCards.length < 5) continue;
      var topFlush = flushCards.slice(0, 5);
      var topFlushRanks = topFlush.map(function(entry){ return entry.rank; });
      if (!bestFlush || compareRankVectors(topFlushRanks, bestFlush.ranks) > 0){
        bestFlush = { ranks: topFlushRanks, cards: topFlush };
      }
    }
    if (bestFlush){
      return { category: VIEWER_HAND_CATEGORY.FLUSH, cards: bestFlush.cards.map(function(entry){ return entry.raw; }) };
    }

    var straight = findStraightRanks(uniqueRanksDesc);
    if (straight){
      return { category: VIEWER_HAND_CATEGORY.STRAIGHT, cards: pickStraightCards(straight.ranks, cardsByRank).map(function(entry){ return entry.raw; }) };
    }

    if (ranksByCount[3].length){
      var tripsRank = ranksByCount[3][0];
      var tripsCards = (cardsByRank.get(tripsRank) || []).slice(0, 3);
      var tripsKickers = allSorted.filter(function(entry){ return entry.rank !== tripsRank; }).slice(0, 2);
      return { category: VIEWER_HAND_CATEGORY.TRIPS, cards: tripsCards.concat(tripsKickers).map(function(entry){ return entry.raw; }) };
    }

    if (ranksByCount[2].length >= 2){
      var highPair = ranksByCount[2][0];
      var lowPair = ranksByCount[2][1];
      var highPairCards = (cardsByRank.get(highPair) || []).slice(0, 2);
      var lowPairCards = (cardsByRank.get(lowPair) || []).slice(0, 2);
      var twoPairKicker = allSorted.find(function(entry){ return entry.rank !== highPair && entry.rank !== lowPair; });
      return { category: VIEWER_HAND_CATEGORY.TWO_PAIR, cards: highPairCards.concat(lowPairCards).concat([twoPairKicker]).map(function(entry){ return entry.raw; }) };
    }

    if (ranksByCount[2].length){
      var pairRankOnly = ranksByCount[2][0];
      var pairOnlyCards = (cardsByRank.get(pairRankOnly) || []).slice(0, 2);
      var pairOnlyKickers = allSorted.filter(function(entry){ return entry.rank !== pairRankOnly; }).slice(0, 3);
      return { category: VIEWER_HAND_CATEGORY.PAIR, cards: pairOnlyCards.concat(pairOnlyKickers).map(function(entry){ return entry.raw; }) };
    }

    return { category: VIEWER_HAND_CATEGORY.HIGH_CARD, cards: allSorted.slice(0, 5).map(function(entry){ return entry.raw; }) };
  }

  function formatViewerHandCategory(category){
    var key = Number(category);
    if (key === VIEWER_HAND_CATEGORY.STRAIGHT_FLUSH) return t('pokerBestHandStraightFlush', 'Straight Flush');
    if (key === VIEWER_HAND_CATEGORY.QUADS) return t('pokerBestHandQuads', 'Four of a Kind');
    if (key === VIEWER_HAND_CATEGORY.FULL_HOUSE) return t('pokerBestHandFullHouse', 'Full House');
    if (key === VIEWER_HAND_CATEGORY.FLUSH) return t('pokerBestHandFlush', 'Flush');
    if (key === VIEWER_HAND_CATEGORY.STRAIGHT) return t('pokerBestHandStraight', 'Straight');
    if (key === VIEWER_HAND_CATEGORY.TRIPS) return t('pokerBestHandTrips', 'Three of a Kind');
    if (key === VIEWER_HAND_CATEGORY.TWO_PAIR) return t('pokerBestHandTwoPair', 'Two Pair');
    if (key === VIEWER_HAND_CATEGORY.PAIR) return t('pokerBestHandPair', 'Pair');
    return t('pokerBestHandHighCard', 'High Card');
  }

  function renderCommunityBoard(state){
    var boardEl = document.getElementById('pokerBoard');
    if (!boardEl) return;
    var cards = state && Array.isArray(state.community) ? state.community.slice(0, 5) : [];
    boardEl.innerHTML = '';
    for (var i = 0; i < cards.length; i++){
      var card = cards[i] || {};
      boardEl.appendChild(buildCardElement(card));
    }
  }

  function renderShowdownPanel(opts){
    var panel = document.getElementById('showdownPanel');
    if (!panel) return;
    var winnersEl = document.getElementById('showdownWinners');
    var potsEl = document.getElementById('showdownPots');
    var totalEl = document.getElementById('showdownTotal');
    var totalRowEl = document.getElementById('showdownTotalRow');
    var metaEl = document.getElementById('showdownMeta');
    var viewState = opts && opts.state ? opts.state : {};
    var playersById = opts && opts.playersById ? opts.playersById : {};
    var showdown = viewState && isPlainObject(viewState.showdown) ? viewState.showdown : null;
    var shouldShow = !!showdown;
    if (!shouldShow){
      panel.hidden = true;
      if (winnersEl) winnersEl.textContent = '';
      if (potsEl) potsEl.textContent = '';
      if (totalEl) totalEl.textContent = '';
      if (totalRowEl) totalRowEl.hidden = true;
      if (metaEl) metaEl.hidden = true;
      if (metaEl) metaEl.textContent = '';
      return;
    }
    renderShowdownFlyout(opts || {});
    panel.hidden = false;

    if (winnersEl){
      winnersEl.textContent = '';
      var winners = showdown && Array.isArray(showdown.winners) ? showdown.winners : [];
      if (!winners.length){
        winnersEl.textContent = t('pokerShowdownNoWinners', 'No winners');
      } else {
        var winnersList = document.createElement('div');
        winnersList.className = 'poker-showdown-list';
        winners.forEach(function(winner){
          var row = document.createElement('div');
          row.className = 'poker-showdown-row';
          row.textContent = resolveUserLabel(winner, playersById);
          winnersList.appendChild(row);
        });
        winnersEl.appendChild(winnersList);
      }
    }

    if (potsEl){
      potsEl.textContent = '';
      var pots = showdown && Array.isArray(showdown.potsAwarded) ? showdown.potsAwarded : [];
      if (!pots.length){
        potsEl.textContent = t('pokerShowdownNoPots', 'No pot award data');
      } else {
        var potList = document.createElement('div');
        potList.className = 'poker-showdown-list';
        pots.forEach(function(pot, idx){
          var row = document.createElement('div');
          row.className = 'poker-showdown-row';
          var amount = formatChips(pot && pot.amount != null ? pot.amount : null);
          var winnersLabel = formatWinnerList(pot && pot.winners ? pot.winners : [], playersById);
          row.textContent = t('pokerShowdownPotPrefix', 'Pot #') + (idx + 1) + ': ' + amount + ' \u2192 ' + winnersLabel;
          potList.appendChild(row);
        });
        potsEl.appendChild(potList);
      }
    }

    var totalAmount = showdown && showdown.potAwardedTotal != null ? showdown.potAwardedTotal : (showdown && showdown.potAwarded != null ? showdown.potAwarded : null);
    if (totalRowEl){
      if (totalAmount == null){
        totalRowEl.hidden = true;
      } else {
        totalRowEl.hidden = false;
      }
    }
    if (totalEl){
      totalEl.textContent = totalAmount == null ? '—' : formatChips(totalAmount);
    }

    if (metaEl){
      metaEl.textContent = '';
      var metaLines = [];
      if (showdown && showdown.handId) metaLines.push(t('pokerShowdownHandId', 'Hand ID') + ': ' + showdown.handId);
      if (showdown && showdown.awardedAt) metaLines.push(t('pokerShowdownAwardedAt', 'Awarded') + ': ' + showdown.awardedAt);
      if (showdown && showdown.reason) metaLines.push(t('pokerShowdownReason', 'Reason') + ': ' + showdown.reason);
      if (metaLines.length){
        metaLines.forEach(function(line){
          var row = document.createElement('div');
          row.textContent = line;
          metaEl.appendChild(row);
        });
        metaEl.hidden = false;
      } else {
        metaEl.hidden = true;
      }
    }
  }

  function isPendingResponse(data){
    return !!(data && data.pending);
  }

  function isAbortError(err){
    return !!(err && (err.name === 'AbortError' || err.code === 'abort' || err.code === 'aborted'));
  }

  function isPageActive(){
    return document.visibilityState !== 'hidden';
  }

  function scheduleRetry(fn, delayMs){
    if (typeof fn !== 'function') return;
    var delay = typeof delayMs === 'number' ? delayMs : 600;
    return setTimeout(function(){
      fn();
    }, delay);
  }

  function getPendingDelay(retries){
    var idx = Math.max(0, retries - 1);
    if (idx >= PENDING_RETRY_DELAYS.length) return PENDING_RETRY_DELAYS[PENDING_RETRY_DELAYS.length - 1];
    return PENDING_RETRY_DELAYS[idx];
  }

  function shouldRetryPending(startedAt, delayMs){
    if (!startedAt) return true;
    var elapsed = Date.now() - startedAt;
    return elapsed + delayMs <= PENDING_RETRY_BUDGET_MS;
  }

  function persistLastError(payload){
    if (!payload) return;
    try {
      localStorage.setItem('poker:lastError', JSON.stringify(payload));
    } catch (_err){}
  }

  // ========== LOBBY PAGE ==========
  function takeGuestReplay(){
    try {
      var raw = window.sessionStorage.getItem('poker:guestReplay');
      if (!raw) return null;
      window.sessionStorage.removeItem('poker:guestReplay');
      var intent = JSON.parse(raw);
      var navigation = window.performance.getEntriesByType('navigation')[0];
      if (!navigation || navigation.type !== 'navigate' || !intent.nonce ||
          intent.nonce !== new URLSearchParams(window.location.search).get('guestReplay')) return null;
      return intent;
    } catch (_err){ return null; }
  }

  function matchesGuestReplay(intent){
    // The cached lobby can recover before init installs onReturn. Only a
    // continuously online navigation may start or accept a guest replay.
    var network = window.PokerLobbyNetwork;
    if (!network || network.offline || network.epoch !== 0) return false;
    try {
      var session = JSON.parse(window.sessionStorage.getItem('poker:guestSession'));
      return intent.until > Date.now() && session && session.expiresAt > Date.now() &&
        session.token && session.tableId === intent.tableId;
    } catch (_err){ return false; }
  }

  function initLobby(){
    var guestReplay = takeGuestReplay();
    var guestStarting = false;
    window.addEventListener('pagehide', function(){ // xp-lifecycle-allow:poker-lobby-guest(2027-01-01)
      guestReplay = null;
      guestStarting = false;
      if (guestPlayBtn) setLoading(guestPlayBtn, false);
    });
    if (window.SupporterShop){
      var shopButton = document.getElementById('pokerSupporterShop');
      window.SupporterShop.bind(shopButton);
    }
    ensurePokerRecorder();

    var errorEl = document.getElementById('pokerError');
    var authMsg = document.getElementById('pokerAuthMsg');
    var lobbyContent = document.getElementById('pokerLobbyContent');
    var tableList = document.getElementById('pokerTableList');
    var refreshBtn = document.getElementById('pokerRefresh');
    var quickSeatBtn = document.getElementById('pokerQuickSeat');
    var quickTiers = document.getElementById('pokerQuickTiers');
    var quickStatus = document.getElementById('pokerQuickStatus');
    var selectedQuickBuyIn = null;
    var quickSeatInFlight = false;
    var singleLobbyContent = document.getElementById('pokerSingleLobbyContent');
    var singleAuthMsg = document.getElementById('pokerSingleAuthMsg');
    var singleResumeShell = document.getElementById('pokerSingleResumeShell');
    var singleResumeSelect = document.getElementById('pokerSingleResumeSelect');
    var singleResumeBtn = document.getElementById('pokerSingleResume');
    var singlePlayBtn = document.getElementById('pokerSinglePlay');
    var singleQuickTiers = document.getElementById('pokerSingleQuickTiers');
    var singleStatus = document.getElementById('pokerSingleStatus');
    var singleSignInBtn = document.getElementById('pokerSingleSignIn');
    var selectedSingleBuyIn = null;
    var singlePlayInFlight = false;
    var singlePlayRequestId = null;
    var singlePlayRequestBuyIn = null;
    var poker3dTile = document.getElementById('poker3dTile');
    var poker3dQuickTiers = document.getElementById('poker3dQuickTiers');
    var poker3dStatus = document.getElementById('poker3dStatus');
    var poker3dPlayBtn = document.getElementById('poker3dPlay');
    var poker3dNormalFallbackBtn = document.getElementById('poker3dNormalFallback');
    var preload3dController = null;
    var preload3dInFlight = false;
    var preload3dProgress = 0;
    var preload3dError = '';
    var preload3dAction = null;
    var preload3dPendingNormal = null;
    var lobbyAuthenticated = false;
    var lobbyIsAnonymous = false;
    var lobbyIdentity = null;
    var lobbyOwnerId = null;
    var lobbyIdentityGeneration = 0;
    var dailyClaimButton = document.getElementById('dailyClaim');
    var dailySignInButton = document.getElementById('dailySignIn');
    var dailyStatusMessage = document.getElementById('dailyDisclaimer');
    var dailySuccess = document.getElementById('dailySuccess');
    var dailyReceipt = null;
    var dailyLoadError = false;
    var dailyState = null;
    var dailyPending = false;
    var dailyRequestGeneration = 0;
    var dailyResetTimer = null;
    var bonusCampaignsState = null;
    var bonusCampaignsFetchedAt = 0;
    var bonusCampaignsExpiresAt = 0;

    var missionCard = document.getElementById('missionCard');
    var missionRows = document.getElementById('missionRows');
    var missionHint = document.getElementById('missionHint');
    var missionStatus = document.getElementById('missionStatus');
    var missionReset = document.getElementById('missionReset');
    var missionUserId = null;
    var missionState = null;
    var missionRequest = null;
    var missionPending = false;
    var missionTimer = null;
    var missionMessage = '';

    var rescueTarget = 100;
    var rescueCard = document.getElementById('rescueCard');
    var rescueStatus = document.getElementById('rescueStatus');
    var rescueState = null;
    var rescueRequest = null;
    var rescuePending = false;
    var rescueDeferred = false;
    var rescueTimer = null;
    var settlementDelays = [5000, 15000, 40000];
    var settlementChecks = 0;

    function renderRescue(){
      if (!rescueCard) return;
      clearTimeout(rescueTimer);
      var offer = rescueState;
      rescueCard.hidden = !offer;
      if (offer?.reason !== 'pending') settlementChecks = 0;
      if (!offer){
        rescueStatus.textContent = '';
      } else if (offer.reason === 'adding'){
        rescueStatus.textContent = t('rescueBusy');
      } else if (offer.reason === 'success'){
        rescueStatus.textContent = tf('rescueSuccess', offer);
        rescueTimer = setTimeout(function(){
          if (rescueState === offer){ rescueState = null; renderRescue(); }
        }, 8000);
      } else if (offer.reason === 'cooldown' || offer.reason === 'limit'){
        var ms = offer.until - Date.now();
        var minutes = Math.max(1, Math.ceil(ms / 60000));
        var time = Math.floor(minutes / 60) + ' h ' + (minutes % 60) + ' min';
        rescueStatus.textContent = tf(offer.reason === 'limit' ? 'rescueLimit' : 'rescueCooldown', { time: time });
        if (isLobbyPageVisible()){
          rescueTimer = setTimeout(ms <= 60000 ? refreshRescue : renderRescue, Math.max(0, Math.min(ms, 60000)));
        }
      } else if (offer.reason === 'pending'){
        rescueStatus.textContent = t('rescuePending');
        // A player can return before the seat is settled. Bound the extra reads even for a long tournament.
        if (isLobbyPageVisible() && settlementChecks < settlementDelays.length){
          rescueTimer = setTimeout(function(){
            settlementChecks++;
            refreshRescue();
          }, settlementDelays[settlementChecks]);
        }
      } else {
        rescueStatus.textContent = t('rescueError');
      }
    }

    function otherRewardPending(){
      return dailyPending || welcomePending || missionPending || welcomeOnboardingPending;
    }

    function resumeDeferredRescue(){
      if (rescueDeferred) refreshRescue();
    }

    async function refreshRescue(afterConflict){
      if (!rescueCard || rescueRequest || !lobbyAuthenticated || lobbyIsAnonymous || !missionUserId ||
          !isLobbyRewardEligible() || !isLobbyPageVisible() || window.PokerLobbyNetwork?.offline ||
          !window.ChipsClient?.fetchPokerRescue) return;
      rescueDeferred = otherRewardPending();
      if (rescueDeferred) return;
      var owner = missionUserId;
      var request = tableRequestGuard();
      rescueRequest = request;
      clearTimeout(rescueTimer);
      var conflict = false;
      try {
        var offer = await window.ChipsClient.fetchPokerRescue(owner);
        if (request !== rescueRequest || !request() || !isLobbyPageVisible() || owner !== missionUserId) return;
        if (offer.enabled !== true){
          rescueState = null;
          return;
        }
        if (offer.reason === 'cooldown' || offer.reason === 'limit'){
          var delay = Date.parse(offer.nextEligibleAt) - Date.parse(offer.serverNow);
          if (!(delay > 0)) throw new Error('invalid_rescue_time');
          offer.until = Date.now() + delay;
        }
        if (offer.reason !== 'ready'){
          rescueState = offer;
          return;
        }
        // Never save a ready quote for later. Another reward may have changed the wallet.
        rescueDeferred = otherRewardPending();
        if (rescueDeferred) { rescueState = null; return; }
        if (typeof offer.offerId !== 'string' || !/^[a-f0-9]{64}$/.test(offer.offerId) ||
            !Number.isSafeInteger(offer.amount) || offer.amount < 1 || offer.target !== rescueTarget || offer.amount > offer.target) throw new Error('invalid_rescue_offer');
        rescuePending = true;
        rescueState = { reason: 'adding' };
        renderRescue();
        renderDailyBonus();
        var result = await window.ChipsClient.claimPokerRescue(offer.offerId, owner);
        if (request !== rescueRequest) return;
        if (result.claimed !== true || result.amount !== offer.amount || result.account?.balance !== offer.target){
          throw new Error('rescue_not_confirmed');
        }
        rescueState = { reason: 'success', amount: result.amount, balance: result.account.balance };
      } catch (error){
        if (request !== rescueRequest) return;
        rescueState = (rescuePending || rescueState) && error.status !== 404 && !isAuthError(error) ? { reason: 'error' } : null;
        if (rescuePending){
          // Only a definite refusal permits one fresh quote. Never replay an uncertain write.
          conflict = error.status === 409 && error.code === 'offer_changed' && !afterConflict;
          window.ChipsClient.fetchBalance(owner).then(function(wallet){
            // A second tab may have won the race. Unlock its newly affordable stakes here too.
            if (request() && wallet?.balance >= rescueTarget) refreshProgression();
          }).catch(function(){});
        }
      } finally {
        if (request === rescueRequest){
          rescueRequest = null;
          var wasPending = rescuePending;
          rescuePending = false;
          renderRescue();
          if (wasPending) renderDailyBonus();
          if (conflict) refreshRescue(true);
        }
      }
    }

    if (rescueCard) document.addEventListener('langchange', renderRescue);

    function missionReady(item){
      return item && !item.claimed && (item.completed === true || item.claimable === true);
    }

    function missionLabel(item){
      if (item.kind === 'hands_played') return t('missionHands', 'Hands played');
      if (item.kind === 'hands_won') return t('missionWins', 'Hands won');
      if (item.kind === 'showdowns') return t('missionShowdowns', 'Showdowns');
      if (item.kind === 'big_pot') return tf('missionPot', { bb: item.param }, 'Win at least {bb} BB net in one hand');
      return t('missionAll', 'Claim all three rewards');
    }

    function missionNode(parent, tag, className, text){
      var node = document.createElement(tag);
      node.className = className;
      if (text != null) node.textContent = text;
      parent.appendChild(node);
      return node;
    }

    function renderMissionRow(item){
      var label = missionLabel(item);
      var row = missionNode(missionRows, 'div', 'mission-row' + (item.slot === 'all' ? ' mission-total' : ''));
      var details = missionNode(row, 'div', 'mission-details');
      var line = missionNode(details, 'div', 'mission-line');
      missionNode(line, 'strong', '', label);
      missionNode(line, 'span', 'mission-count', item.progress + '/' + item.target);
      var bar = missionNode(details, 'progress', 'mission-bar');
      bar.max = item.target;
      bar.value = item.progress;
      bar.setAttribute('aria-label', label);
      var reward = item.reward + ' CH';
      var action = missionNode(row, 'div', 'mission-reward');
      missionNode(action, 'strong', '', '+' + reward);
      if (item.claimed){
        missionNode(action, 'span', 'mission-paid', '✓ ' + t('missionClaimed', 'Claimed'));
      } else if (missionReady(item)){
        var button = missionNode(action, 'button', 'btn sm gold', t('missionClaim', 'Claim'));
        button.type = 'button';
        button.disabled = missionPending || dailyPending || welcomePending || rescuePending;
        button.setAttribute('aria-label', button.textContent + ' ' + reward + ' · ' + label);
        button.addEventListener('click', function(){ claimMission(item, button); });
      }
    }

    function updateMissionClock(){
      clearTimeout(missionTimer);
      if (!missionState || !isLobbyPageVisible()) return;
      var remaining = Date.parse(missionState.resetsAt) - Date.now();
      if (remaining <= 0){
        missionState = null;
        renderMissions();
        refreshMissions();
        return;
      }
      var minutes = Math.ceil(remaining / 60000);
      var time = Math.floor(minutes / 60) + ' h ' + (minutes % 60) + ' min';
      missionReset.textContent = tf('missionReset', { time: time }, 'Reset in {time}');
      missionTimer = setTimeout(updateMissionClock, isBonusViewOpen() ? Math.min(60000, remaining) : remaining);
    }

    function renderMissions(){
      if (!missionCard) return;
      missionCard.hidden = !missionState && !missionMessage;
      missionHint.hidden = !missionState;
      missionRows.innerHTML = '';
      missionStatus.hidden = !missionMessage;
      missionStatus.textContent = missionMessage ? t(missionMessage) : '';
      missionReset.textContent = '';
      if (missionState){
        var completed = missionState.missions.filter(function(item){ return item.completed; }).length;
        missionHint.textContent = tf('missionHint', { count: completed }, 'Missions {count}/3') + ' ›';
        missionState.missions.forEach(renderMissionRow);
        if (missionState.allBonus){
          var claimed = missionState.missions.filter(function(item){ return item.claimed; }).length;
          renderMissionRow(Object.assign({ slot: 'all', progress: claimed, target: 3 }, missionState.allBonus));
        }
      }
      updateBonusDot();
      updateMissionClock();
    }

    function trackMissionCompletions(data){
      if (!window.PokerEvents) return;
      try {
        var key = 'poker:missions:' + missionUserId;
        var seen = JSON.parse(window.sessionStorage.getItem(key) || '{}');
        if (seen.day !== data.day) seen = { day: data.day };
        data.missions.forEach(function(item){
          if (item.completed && !item.claimed && !seen[item.slot] && window.PokerEvents('poker_mission_complete')){
            seen[item.slot] = true;
            window.sessionStorage.setItem(key, JSON.stringify(seen));
          }
        });
      } catch (_err){ /* Storage may be unavailable. */ }
    }

    async function refreshMissions(){
      if (!missionCard || !lobbyAuthenticated || !missionUserId || !window.ChipsClient ||
          !window.ChipsClient.fetchPokerMissions || missionPending || missionRequest || !isLobbyPageVisible()) return;
      var request = {};
      missionRequest = request;
      try {
        var data = await window.ChipsClient.fetchPokerMissions(missionUserId);
        if (request !== missionRequest) return;
        missionState = data.enabled && Array.isArray(data.missions) && data.missions.length === 3 &&
          Date.parse(data.resetsAt) > Date.now() ? data : null;
        missionMessage = '';
        if (missionState) trackMissionCompletions(missionState);
      } catch (error){
        if (request !== missionRequest) return;
        missionState = null;
        missionMessage = error.status === 404 || isAuthError(error) ? '' : 'missionLoad';
      } finally {
        if (request === missionRequest){
          missionRequest = null;
          renderMissions();
        }
      }
    }

    async function claimMission(item, button){
      if (missionPending || dailyPending || welcomePending || rescuePending || !lobbyAuthenticated || !missionState ||
          !missionReady(item) || !isBonusViewOpen()) return;
      if (Date.parse(missionState.resetsAt) <= Date.now()){ updateMissionClock(); return; }
      var identity = lobbyIdentityGeneration;
      var fx = isLobbyRewardEligible() && window.ArcadeRewardFx && window.ArcadeRewardFx.start
        ? window.ArcadeRewardFx.start(button, { amount: item.reward, sound: 'bonus_coins' }) : null;
      missionPending = true;
      missionRequest = null;
      renderDailyBonus();
      var confirmed = false;
      try {
        var result = await window.ChipsClient.claimPokerMission(item.slot, missionUserId);
        if (identity !== lobbyIdentityGeneration) return;
        if (result.claimed !== true) throw new Error('mission_not_confirmed');
        confirmed = true;
        if (fx) fx.confirm({ amount: result.amount, balance: result.account && result.account.balance });
        if (window.PokerEvents) window.PokerEvents('poker_mission_claim');
      } catch (error){
        klog('poker_mission_claim_failed', { code: error.code || 'unknown' });
      } finally {
        if (fx && !confirmed && identity === lobbyIdentityGeneration) fx.cancel('cancelled');
        if (identity === lobbyIdentityGeneration){
          missionPending = false;
          resumeDeferredRescue();
          // Keep the card visible while the next GET reconciles progress and bonus eligibility.
          if (confirmed && missionState){
            var reward = item.slot === 'all' ? missionState.allBonus : item;
            reward.claimed = true;
            missionMessage = '';
          }
          renderMissions();
          renderDailyBonus();
          await refreshMissions();
          if (!confirmed && identity === lobbyIdentityGeneration && missionState){
            missionMessage = 'missionError';
            renderMissions();
          }
        }
      }
    }

    function openLobbySection(target){
      showLobbyView(target === 'pokerProgressTitle' ? 'progression' : target === 'pokerSitGoTitle' ? 'modes' : 'bonus');
      var heading = document.getElementById(target);
      if (heading){
        heading.tabIndex = -1;
        heading.focus({preventScroll:true});
        heading.scrollIntoView({block:'center'});
      }
    }

    if (missionHint) missionHint.addEventListener('click', function(){ openLobbySection('missionTitle'); });
    if (missionCard) document.addEventListener('langchange', renderMissions);

    function isBonusViewOpen(){
      var pokerBonusView = document.getElementById('pokerBonusView');
      return !!(pokerBonusView && !pokerBonusView.hidden);
    }

    function renderDailyBonus(message){
      var pokerBonusView = document.getElementById('pokerBonusView');
      var bonusContainer = pokerBonusView;
      if (!bonusContainer) return;
      var status = dailyState;
      var canClaim = !!(lobbyAuthenticated && status && status.eligible && !status.alreadyClaimed);
      var completedDays = status && status.streakDay ? Math.min(status.streakDay - (status.alreadyClaimed ? 0 : 1), 4) : 0;
      bonusContainer.querySelectorAll('[data-daily-day]').forEach(function(cell){
        var day = Number(cell.dataset.dailyDay);
        var label = cell.querySelector('strong');
        if (label) label.textContent = t('dailyDay', 'Day') + ' ' + day + (day === 4 ? '+' : '');
        var current = status && status.rewardDay === day;
        var completed = day <= completedDays;
        cell.className = 'bonus-day bonus-day--' + (completed ? 'completed' : current ? 'current' : 'upcoming')
          + (current && status.alreadyClaimed ? ' bonus-day--claimed' : '');
        var stateEl = cell.querySelector('.day-state');
        if (stateEl) stateEl.textContent = completed ? t('dailyTaken', 'CLAIMED') : current ? t('dailyNow', 'CURRENT') : t('dailyNext', 'UPCOMING');
        var rewardEl = cell.querySelector('.reward-space');
        if (rewardEl) rewardEl.textContent = status && status.dailyRewards ? status.dailyRewards[day - 1] + ' CH' : '— CH';
      });
      var progressEl = document.getElementById('dailyProgress');
      if (progressEl) progressEl.textContent = status && status.streakDay ? t('streakDay', 'STREAK · DAY ') + status.streakDay : t('dailyRewards', 'DAILY REWARDS');
      var resetEl = document.getElementById('dailyReset');
      if (resetEl) resetEl.textContent = status && status.nextEligibleAt ? new Date(status.nextEligibleAt).toISOString().slice(0,16).replace('T', ' ') + ' UTC' : '—';
      bonusContainer.classList.toggle('daily-success', !!dailyReceipt);
      if (dailySuccess) dailySuccess.hidden = !dailyReceipt;
      if (dailyReceipt && dailySuccess){
        var strongEl = dailySuccess.querySelector('strong');
        if (strongEl) strongEl.textContent = '+' + dailyReceipt.amount + ' CH';
        var spanEl = dailySuccess.querySelector('span');
        if (spanEl) spanEl.textContent = t('dailyReceipt', 'REWARD CLAIMED · STREAK DAY ') + dailyReceipt.streakDay;
      }
      if (dailyClaimButton){
        dailyClaimButton.hidden = !!(status && status.alreadyClaimed);
        dailyClaimButton.disabled = dailyPending || welcomePending || missionPending || rescuePending || !canClaim;
        dailyClaimButton.textContent = dailyPending ? t('dailyWait', 'PLEASE WAIT…') : status && status.alreadyClaimed ? t('dailyTaken', 'CLAIMED') : canClaim ? t('dailyGet', 'CLAIM') + ' ' + status.amount + ' CH' : t('dailyGet', 'CLAIM');
      }
      if (welcomeBonusClaimBtn) welcomeBonusClaimBtn.disabled = welcomePending || dailyPending || missionPending || rescuePending;
      if (missionRows) missionRows.querySelectorAll('button').forEach(function(btn){ btn.disabled = dailyPending || welcomePending || missionPending || rescuePending; });
      if (dailySignInButton) dailySignInButton.hidden = lobbyAuthenticated && !(status && status.reason === 'guest_not_eligible');
      var text = dailyReceipt ? t('dailyGot', 'Daily reward claimed. Your streak keeps growing!')
        : !lobbyAuthenticated ? t('dailyLogin', 'Sign in or create an Arcade account to claim daily rewards.')
        : dailyLoadError ? t('dailyLoad', 'Could not load Daily Bonus data. Reopen the panel to retry.')
        : !status ? t('dailyInactive', 'Daily Bonus is not active yet.')
        : status.reason === 'guest_not_eligible' ? t('dailyGuest', 'Sign in with a registered account. Guests are not eligible.')
        : status.status === 'paused' ? t('dailyPaused', 'Daily Bonus is temporarily paused.')
        : status.alreadyClaimed ? t('dailyAlready', 'Already claimed today. Return after the next UTC reset.')
        : !canClaim ? t('dailyUnavailable', 'Daily Bonus is unavailable.')
        : t('dailyRules', 'A missed UTC day resets your streak. Day 4+ repeats indefinitely.');
      if (dailyStatusMessage) dailyStatusMessage.textContent = message || text;
      updateBonusDot();
    }

    function invalidateBonusCampaigns(){
      bonusCampaignsFetchedAt = 0;
      bonusCampaignsExpiresAt = 0;
      dailyRequestGeneration += 1;
      welcomeBonusInFlight = null;
    }

    function bonusCampaignsAreFresh(){
      var now = Date.now();
      return !!(bonusCampaignsState && bonusCampaignsFetchedAt && now >= bonusCampaignsFetchedAt
        && now - bonusCampaignsFetchedAt < 60000 && now < bonusCampaignsExpiresAt);
    }

    function cacheDailyStatus(status, startedAt){
      var now = Date.now();
      dailyState = status;
      bonusCampaignsFetchedAt = now;
      var remaining = status && Date.parse(status.nextEligibleAt) - Date.parse(status.serverNow);
      bonusCampaignsExpiresAt = Number.isFinite(remaining)
        ? now + Math.max(0, remaining - (now - startedAt))
        : now + 86400000 - (now % 86400000);
      dailyLoadError = false;
      if (!status || !status.alreadyClaimed) dailyReceipt = null;
    }

    function scheduleDailyReset(){
      clearTimeout(dailyResetTimer);
      dailyResetTimer = null;
      if (isBonusViewOpen() && bonusCampaignsFetchedAt){
        var delay = bonusCampaignsExpiresAt - Date.now();
        if (delay > 0) dailyResetTimer = setTimeout(function(){
          invalidateBonusCampaigns();
          refreshDailyBonus();
        }, Math.min(delay + 50, 86400100));
      }
    }

    async function refreshDailyBonus(allowPending, force){
      if ((dailyPending || welcomePending) && allowPending !== true) return null;
      var identity = lobbyIdentityGeneration;
      if (!lobbyAuthenticated || !window.ChipsClient){
        dailyLoadError = lobbyAuthenticated;
        dailyState = null;
        renderDailyBonus();
        return null;
      }
      if (!bonusCampaignsAreFresh()) renderDailyBonus(t('dailyLoading', 'Loading Daily Bonus…'));
      await refreshWelcomeBonusBanner(force, allowPending);
      if (identity !== lobbyIdentityGeneration || !lobbyAuthenticated) return null;
      renderDailyBonus();
      scheduleDailyReset();
      return bonusCampaignsAreFresh() ? dailyState : null;
    }

    // #1146: Android APK only (the adapter exists nowhere else); only a confirmed new claim may call this.
    function playBonusCue(){ if (window.MobilePokerAudio) window.MobilePokerAudio.play('bonus_coins'); }

    async function claimDailyBonus(){
      if (dailyPending || welcomePending || missionPending || rescuePending) return;
      dailyReceipt = null;
      if (!lobbyAuthenticated){ renderDailyBonus(); return; }
      var epoch = window.PokerLobbyNetwork && window.PokerLobbyNetwork.epoch;
      var identity = lobbyIdentityGeneration;
      var message = null;
      var fx = (isLobbyRewardEligible() && window.ArcadeRewardFx && typeof window.ArcadeRewardFx.start === 'function')
        ? window.ArcadeRewardFx.start(dailyClaimButton, { amount: dailyState && dailyState.amount })
        : null;
      var fxConfirmed = false;
      dailyPending = true;
      renderDailyBonus();
      try {
        var status = await refreshDailyBonus(true);
        if (identity !== lobbyIdentityGeneration || !lobbyAuthenticated || !isBonusViewOpen() || !status || !status.eligible || status.alreadyClaimed) return;
        var claimStartedAt = Date.now();
        var result = await window.ChipsClient.claimBonusCampaign(status.code, lobbyOwnerId || undefined, epoch);
        if (identity !== lobbyIdentityGeneration || !lobbyAuthenticated) return;
        if (result.claimed || result.alreadyClaimed){
          cacheDailyStatus(Object.assign({}, status, result, { eligible: false, alreadyClaimed: true }), claimStartedAt);
          if (bonusCampaignsState) bonusCampaignsState.dailyBonus = dailyState;
          if (result.claimed) dailyReceipt = result;
          renderDailyBonus();
          if (result.claimed === true){
            fxConfirmed = true;
            if (fx) fx.confirm({ amount: result.amount, balance: result.balance });
            if (window.ArcadeRewardFx && typeof window.ArcadeRewardFx.showToast === 'function' && isLobbyRewardEligible()){
              window.ArcadeRewardFx.showToast(tf('bonusAmountAdded', { amount: formatChips(result.amount) }, '+' + formatChips(result.amount) + ' CH added to your account.'));
            }
            playBonusCue();
          }
        } else {
          await refreshDailyBonus(true, true);
          message = t('dailyFailed', 'Daily Bonus could not be claimed. Please check its status again.');
        }
      } catch (error){
        if (identity === lobbyIdentityGeneration){
          await refreshDailyBonus(true, true);
          message = t('dailyUnknown', 'Claim could not be confirmed. Check status before retrying.');
          klog('poker_daily_claim_failed', { reason: error.code || error.message || 'unknown' });
        }
      } finally {
        if (fx && !fxConfirmed && typeof fx.cancel === 'function') fx.cancel('cancelled');
        if (identity === lobbyIdentityGeneration){
          dailyPending = false;
          resumeDeferredRescue();
          scheduleDailyReset();
          renderDailyBonus(message);
        }
      }
    }
    document.addEventListener('langchange', function(){ renderDailyBonus(); });
    if (dailySignInButton) dailySignInButton.addEventListener('click', openSignIn);
    if (dailyClaimButton) dailyClaimButton.addEventListener('click', claimDailyBonus);

    var authCheckGeneration = 0;
    var createBtn = document.getElementById('pokerCreate');
    var buyInInput = document.getElementById('pokerBuyIn');
    var maxPlayersInput = document.getElementById('pokerMaxPlayers');
    var signInBtn = document.getElementById('pokerSignIn');
    var guestPlayBtn = document.getElementById('pokerGuestPlay');
    var welcomeBonusBanner = document.getElementById('pokerWelcomeBonusBanner');
    var welcomeBonusClaimBtn = document.getElementById('pokerWelcomeBonusClaim');
    var welcomeBonusStatus = document.getElementById('pokerWelcomeBonusStatus');
    var welcomePending = false;
    var welcomeOnboardingPending = false;
    var welcomeStatusMode = '';
    var welcomeConfirmedUsers = Object.create(null);
    var progressionRoadmap = document.getElementById('pokerProgressRoadmap');
    var progressionBankroll = document.getElementById('pokerProgressBankroll');
    var progressionCelebration = document.getElementById('pokerProgressCelebration');
    var progressionInFlight = null;
    var progressionRefreshQueued = false;
    var progressionState = null;
    var lobbyTables = [];
    var progressionCelebrationTimer = null;

    var LOBBY_RECONNECT_DELAYS_MS = [1000, 2000, 5000, 10000];
    var authTimer = null;
    var welcomeBonusInFlight = null;
    var lobbyWsClient = null;
    var lobbyReconnectTimer = null;
    var lobbyReconnectAttempt = 0;
    var lobbyWsGeneration = 0;

    if (quickSeatBtn) quickSeatBtn.disabled = true;
    if (singlePlayBtn) singlePlayBtn.disabled = true;
    if (createBtn) createBtn.disabled = true;

    var pokerTablesLocked = document.getElementById('pokerTablesLocked');
    var pokerTablesContent = document.getElementById('pokerTablesContent');
    if (pokerTablesContent){
      var accessHelp = pokerTablesContent.querySelector('[data-i18n="pokerUnavailableNotice"]');
      if (accessHelp){
        accessHelp.dataset.i18n = 'tableAccessHelp';
        accessHelp.textContent = t('tableAccessHelp', accessHelp.textContent);
      }
    }
    document.addEventListener('langchange', function(){
      renderQuickTiers();
      renderSingleTiers();
      if (offlinePlayBtn) localizeOfflinePlay();
      if (tableList && typeof tableList.querySelector === 'function' && tableList.querySelector('.poker-table-row')) renderTables(lobbyTables);
    });
    var pokerProgressionLocked = document.getElementById('pokerProgressionLocked');
    var pokerProgressionContent = document.getElementById('pokerProgressionContent');
    var createDialog = document.getElementById('pokerCreateDialog');

    // The offline bundle writes this label in English on every wallet update; keep it localized without rebuilding the bundle.
    var offlinePlayBtn = document.getElementById('offlinePlay');
    // Android already translates the device wallet in offline-labels.js.
    var webWallet = !window.MOBILE_POKER_CONFIG && document.querySelector('[data-offline-balance]');
    var offlinePlayKeys = { 'PLAY NOW': 'offlinePlayNow', 'NEW GAME': 'offlineNewGame' };
    function localizeOfflinePlay(){
      if (webWallet){
        var balance = webWallet.textContent.replace(/ Offline Chips$/, '').replace(/^Żetony offline: /, '');
        var copy = tf('pokerLocalBalance', { amount: balance }, '{amount} Offline Chips');
        if (webWallet.textContent !== copy) webWallet.textContent = copy;
      }
      var key = offlinePlayKeys[offlinePlayBtn.textContent] || offlinePlayBtn.dataset.i18n;
      offlinePlayBtn.setAttribute('data-i18n', key);
      var label = t(key, offlinePlayBtn.textContent);
      var selected = document.querySelector('[data-offline-buy-in][aria-pressed="true"]');
      if (key === 'offlinePlayNow' && selected){
        var stake = t('pokerLocalStake', '{amount} chips').replace('{amount}', selected.dataset.offlineBuyIn);
        offlinePlayBtn.setAttribute('aria-label', label + ' · ' + stake);
        label = stake;
      } else {
        offlinePlayBtn.removeAttribute('aria-label');
      }
      if (label !== offlinePlayBtn.textContent) offlinePlayBtn.textContent = label;
    }
    if (offlinePlayBtn && typeof MutationObserver === 'function'){
      var localLabel = new MutationObserver(localizeOfflinePlay);
      localLabel.observe(offlinePlayBtn, { childList: true });
      if (webWallet) localLabel.observe(webWallet, { childList: true });
      document.querySelectorAll('[data-offline-buy-in]').forEach(function(button){
        localLabel.observe(button, { attributes: true, attributeFilter: ['aria-pressed'] });
      });
      localizeOfflinePlay();
    }

    document.querySelectorAll('[data-panel]').forEach(function(button){ button.addEventListener('click', function(){
      var dialog = document.getElementById(button.dataset.panel + 'Dialog');
      if (dialog && !dialog.open && dialog.showModal) dialog.showModal();
    }); });
    document.querySelectorAll('[data-close]').forEach(function(button){ button.addEventListener('click', function(){
      var d = button.closest('dialog');
      if (d && typeof d.close === 'function') d.close();
    }); });
    // Focus can move from navigation to a game while Enter is still down.
    // Require a fresh press for any lobby button, including offline play and resume.
    var lobby = document.querySelector('main.lobby');
    if (lobby){
      lobby.addEventListener('keydown', function(event){
        if (event.key === 'Enter' && event.repeat && event.target.tagName === 'BUTTON') event.preventDefault();
      }, true);
    }
    document.querySelectorAll('[data-view]').forEach(function(button){ button.addEventListener('click', function(){
      showLobbyView(button.dataset.view);
    }); });

    var tablesSignIn = document.getElementById('pokerTablesSignIn');
    if (tablesSignIn) tablesSignIn.addEventListener('click', openSignIn);
    var tablesGuest = document.getElementById('pokerTablesGuest');
    if (tablesGuest) tablesGuest.addEventListener('click', function(){ playAsGuest(); });

    var progSignIn = document.getElementById('pokerProgressionSignIn');
    if (progSignIn) progSignIn.addEventListener('click', openSignIn);
    var progGuest = document.getElementById('pokerProgressionGuest');
    if (progGuest) progGuest.addEventListener('click', function(){ playAsGuest(); });

    var openCreateBtn = document.getElementById('pokerOpenCreate');
    if (openCreateBtn && createDialog){
      openCreateBtn.addEventListener('click', function(){
        if (!createDialog.open && createDialog.showModal) createDialog.showModal();
      });
    }

    var resumeBannerBtn = document.getElementById('pokerResumeBannerBtn');

    var lobbyViews = ['modes', 'tables', 'progression', 'bonus', 'tournaments'];
    var tournamentList = document.getElementById('pokerTournamentsView');
    var sitgoLobby;
    var mobileLinkPending = true;
    var mobileAuthReady = false;
    function setMobileLobbyView(view){
      if (!window.MOBILE_POKER_CONFIG) return;
      if (document.body.dataset.mobileLobbyView === view) return;
      document.body.dataset.mobileLobbyView = view;
      document.dispatchEvent(new CustomEvent('poker:lobby-view', {detail:{view:view}}));
    }

    function applyMobileLobbyLink(){
      if (!window.MOBILE_POKER_CONFIG || !mobileAuthReady || !mobileLinkPending) return;
      mobileLinkPending = false;
      var view = (window.location.hash || '').slice(1);
      showLobbyView(lobbyViews.indexOf(view) !== -1 ? view : 'modes');
    }

    function applyLobbyHash(){
      var view = (window.location.hash || '').slice(1);
      if (lobbyViews.indexOf(view) !== -1){
        showLobbyView(view, false);
      }
    }
    window.addEventListener('hashchange', function(){
      if (window.MOBILE_POKER_CONFIG){
        mobileLinkPending = true;
        applyMobileLobbyLink();
      } else {
        applyLobbyHash();
      }
    });

    // Reconcile current server facts rather than appending on each refresh.
    // Only category preferences and bounded read markers live on this device.
    var notices = document.getElementById('lobbyNotices');
    var noticeOwner = null;
    var noticePrefs;
    var unlockedStake = 0;
    var currentNotices = [];
    var referralSummary;

    window.PokerReferrals?.mount(function(data, owner, afterAck){
      var previous = referralSummary && referralSummary.owner === owner ? referralSummary.notices : [];
      referralSummary = data && {owner:owner, notices:data.notices};
      document.getElementById('inviteNoticeSetting').hidden = !data;
      renderNotices();
      // A failed acknowledgement must not strand older rewards behind a full batch on this device.
      // Retry stored read markers once per normal summary, never recursively after an acknowledgement.
      if (data && !afterAck){
        var localReads = data.notices.filter(function(receipt){
          try { return window.localStorage.getItem(noticeKey('read:invite-' + receipt.id, owner)) === receipt.id; }
          catch (_err){ return false; }
        });
        if (localReads.length) window.PokerReferrals.acknowledge(owner, localReads.map(function(item){ return item.id; }));
      }
      if (data?.notices.some(function(item){ return !previous.some(function(old){ return old.id === item.id; }); })){
        window.ChipsClient?.fetchBalance().catch(function(){});
      }
    });

    function noticeKey(field, owner){
      return 'poker:notices:v1:' + (owner || noticeOwner) + ':' + field;
    }

    // Never write a second tab's stale copy of another setting or read marker.
    function saveNotice(field, value){
      try { window.localStorage.setItem(noticeKey(field), String(value)); }
      catch (_err){ document.getElementById('noticeStorage').hidden = false; }
    }

    function loadNotices(){
      try {
        ['missions','daily','stakes','tournaments','referrals'].forEach(function(category){
          noticePrefs[category] = window.localStorage.getItem(noticeKey(category)) !== 'false';
        });
        ['daily','day','slot1','slot2','slot3','all','sitgo','sitgo-run','sitgo-result'].forEach(function(key){
          noticePrefs.read[key] = (window.localStorage.getItem(noticeKey('read:' + key)) || '').slice(0,80);
        });
      } catch (_err){ document.getElementById('noticeStorage').hidden = false; }
      notices.querySelectorAll('input').forEach(function(input){ input.checked = noticePrefs[input.value] !== false; });
      if (noticePrefs.stakes === false){
        unlockedStake = 0;
        if (progressionCelebration) progressionCelebration.hidden = true;
      }
    }

    function syncNoticeOwner(){
      var owner = lobbyAuthenticated && missionUserId || null;
      if (owner === noticeOwner) return;
      noticeOwner = owner;
      if (progressionCelebration) progressionCelebration.hidden = true;
      unlockedStake = 0;
      notices.open = false;
      noticePrefs = { read: {} };
      document.getElementById('noticeStorage').hidden = true;
      if (owner) loadNotices();
    }

    function markRead(items){
      var receipts = [];
      items.forEach(function(item){
        if (item.key === 'invite-' + item.period) receipts.push(item.period);
        if (item.key === 'stakes') unlockedStake = 0;
        else {
          noticePrefs.read[item.key] = item.period;
          saveNotice('read:' + item.key, item.period);
        }
      });
      if (receipts.length) window.PokerReferrals?.acknowledge(noticeOwner, receipts);
      renderNotices();
    }

    function renderNotices(){
      if (!notices) return;
      syncNoticeOwner();
      var list = document.getElementById('noticeList');
      var count = document.getElementById('noticeCount');
      var focused = list.contains(document.activeElement) ? document.activeElement.dataset.notice : null;
      list.textContent = '';
      currentNotices = [];
      notices.hidden = !noticeOwner;
      count.textContent = '';
      if (!noticeOwner) return;
      var owner = noticeOwner;
      function add(key, period, text, target){
        if (!period || noticePrefs.read[key] === period) return;
        var item = {key:key,period:period};
        currentNotices.push(item);
        var button = missionNode(list, 'button', '', text);
        button.dataset.notice = key;
        button.type = 'button';
        button.addEventListener('click', function(){
          if (noticeOwner !== owner || currentNotices.indexOf(item) < 0) return;
          markRead([item]);
          notices.open = false;
          if (typeof target === 'function'){ target(); return; }
          openLobbySection(target);
        });
      }
      if (noticePrefs.missions !== false && missionState && Date.parse(missionState.resetsAt) > Date.now()){
        var day = missionState.day;
        var ready = missionState.missions.filter(missionReady);
        if (!ready.length && missionState.missions.every(function(item){ return !item.claimed && !item.progress; })){
          add('day', day, t('noticeNewDay','Today’s missions are ready'), 'missionTitle');
        }
        ready.forEach(function(item){
          add('slot' + item.slot, day, missionLabel(item) + ' · +' + item.reward + ' CH', 'missionTitle');
        });
        if (missionReady(missionState.allBonus)){
          add('all', day, t('noticeAll','All missions complete') + ' · +' + missionState.allBonus.reward + ' CH', 'missionTitle');
        }
      }
      if (noticePrefs.daily !== false && dailyState && dailyState.eligible && !dailyState.alreadyClaimed &&
          bonusCampaignsExpiresAt > Date.now()){
        add('daily', dailyState.nextEligibleAt, t('dailyBonus','Daily Bonus') + ' · +' + dailyState.amount + ' CH', 'dailyTitle');
      }
      if (referralSummary?.owner === owner && noticePrefs.referrals !== false){
        referralSummary.notices.forEach(function(receipt){
          var key = 'invite-' + receipt.id;
          try {
            if (localStorage.getItem(noticeKey('read:' + key)) === receipt.id) return;
          } catch (_err){}
          add(key, receipt.id, t('inviteReward','Invitation bonus') + ' · +' + receipt.amount + ' CH', 'inviteTitle');
        });
      }
      if (noticePrefs.stakes !== false && unlockedStake){
        add('stakes', String(unlockedStake), tf('progressUnlocked',{amount:formatChips(unlockedStake) + ' CH'},'Tables unlocked · {amount}'), 'pokerProgressTitle');
      }
      // #797 Tournaments category: a minute before the start, a running tournament and a new result.
      var sitgo = noticePrefs.tournaments !== false && window.PokerSitGo ? window.PokerSitGo.summary() : null;
      if (sitgo){
        var sgNext = window.PokerSitGo.nextOffer(sitgo);
        var sgMe = sitgo.me || null;
        var sgLeft = sgNext ? window.PokerSitGo.msUntil(sgNext.slotAt) : NaN;
        var sgSoon = sgNext && !sgNext.paused && sgLeft > 0 && sgLeft <= 60000;
        if (sgMe && sgMe.activeTournament && sgMe.activeTournament.tableId){
          var sgTableId = sgMe.activeTournament.tableId;
          add('sitgo-run', sgMe.activeTournament.id, t('sitgoNoticeRunning', 'Your tournament is running · Go to the table'), function(){ window.location.href = window.PokerSitGo.tableUrl(sgTableId); });
        } else if (sgSoon && sgMe && sgMe.registeredSlotAt === sgNext.slotAt){
          add('sitgo', sgNext.slotAt, t('sitgoNoticeMine', 'Your tournament starts within a minute'), 'pokerSitGoTitle');
        } else if (sgSoon && sgNext.registrationOpen){
          add('sitgo', sgNext.slotAt, t('sitgoNoticeSoon', 'Sit & Go starts within a minute · Register'), 'pokerSitGoTitle');
        }
        var sgResult = window.PokerSitGo.recentResult(sgMe);
        if (sgResult && sgResult.settled){
          add('sitgo-result', sgResult.tournamentId, tf('sitgoNoticeResult', {result: window.PokerSitGo.resultText(sgResult)}, 'Sit & Go: {result}'), function(){
            window.PokerSitGo.openLastResult(sgResult.tournamentId);
          });
        }
      }
      if (focused){
        var next = Array.from(list.children).find(function(node){ return node.dataset.notice === focused; });
        (next || notices.querySelector('summary')).focus({preventScroll:true});
      }
      count.hidden = !currentNotices.length;
      count.textContent = String(currentNotices.length);
      document.getElementById('noticeEmpty').hidden = !!currentNotices.length;
      document.getElementById('noticeClear').hidden = !currentNotices.length;
    }

    if (notices){
      function closeOutsideNotices(event){
        if (notices.open && !notices.contains(event.target)) notices.open = false;
      }
      document.addEventListener('click', closeOutsideNotices, true);
      document.addEventListener('focusin', closeOutsideNotices);
      notices.addEventListener('keydown', function(event){
        if (event.key === 'Escape' && notices.open){
          notices.open = false;
          notices.querySelector('summary').focus();
        }
      });
      window.addEventListener('storage', function(event){
        if (!noticeOwner || (event.key && !event.key.startsWith(noticeKey('')))) return;
        loadNotices();
        updateBonusDot();
      }); // xp-lifecycle-allow:poker-lobby-notices(2027-01-01)
      notices.addEventListener('toggle', function(){
        if (!notices.open) return;
        renderNotices();
        window.PokerReferrals?.refresh();
      });
      notices.addEventListener('change', function(event){
        if (!noticeOwner || event.target.tagName !== 'INPUT') return;
        noticePrefs[event.target.value] = event.target.checked;
        if (noticePrefs.stakes === false){
          unlockedStake = 0;
          if (progressionCelebration) progressionCelebration.hidden = true;
        }
        saveNotice(event.target.value, event.target.checked);
        updateBonusDot();
      });
      document.getElementById('noticeClear').addEventListener('click', function(){
        if (!noticeOwner) return;
        markRead(currentNotices);
        notices.querySelector('summary').focus();
      });
    }

    function updateBonusDot(){
      renderNotices();
      var dot = document.getElementById('pokerBonusDot');
      if (!dot) return;
      var hasDaily = !!(lobbyAuthenticated && dailyState && dailyState.eligible && !dailyState.alreadyClaimed);
      var amount = document.getElementById('pokerDailyAmount');
      if (amount) amount.textContent = hasDaily && Number.isSafeInteger(dailyState.amount) && dailyState.amount > 0
        ? '+' + formatChips(dailyState.amount) + ' CH' : '';
      var hasWelcome = !!(lobbyAuthenticated && welcomeBonusBanner && !welcomeBonusBanner.hidden);
      var hasMission = missionState && (missionState.missions.some(missionReady) || missionReady(missionState.allBonus));
      var prefs = noticeOwner ? noticePrefs : {};
      dot.hidden = !(hasWelcome || (hasDaily && prefs.daily !== false) || (hasMission && prefs.missions !== false));
    }

    function showLobbyView(view, focusTarget){
      if (lobbyViews.indexOf(view) === -1) view = 'modes';
      var back = document.getElementById('pokerTabModes');
      if (back) back.hidden = view === 'modes';
      // Move the existing controls so that offers, pending actions and the clock have a single owner.
      var calendar = view === 'tournaments';
      var calendarWasOpen = tournamentList && !tournamentList.hidden;
      if (tournamentList && calendarWasOpen !== calendar){
        var strip = document.getElementById('pokerTournamentStrip');
        var extras = document.getElementById('pokerTournamentExtras');
        if (calendar){
          tournamentList.append(strip, extras);
        } else {
          var grid = document.querySelector('.poker-modes-grid');
          grid.before(strip);
          grid.after(extras);
        }
        if (sitgoLobby && sitgoLobby.showCalendar) sitgoLobby.showCalendar(calendar);
      }
      lobbyViews.forEach(function(name){
        var node = document.getElementById('poker' + name.charAt(0).toUpperCase() + name.slice(1) + 'View');
        if (node) node.hidden = (name !== view);
      });
      if (view === 'tables'){
        if (pokerTablesLocked) pokerTablesLocked.hidden = lobbyAuthenticated;
        if (pokerTablesContent) pokerTablesContent.hidden = !lobbyAuthenticated;
      }
      if (view === 'progression'){
        if (pokerProgressionLocked) pokerProgressionLocked.hidden = lobbyAuthenticated;
        if (pokerProgressionContent) pokerProgressionContent.hidden = !lobbyAuthenticated;
      }
      if (view !== 'bonus'){
        clearTimeout(dailyResetTimer);
      }
      updateMissionClock();
      if (view === 'bonus'){
        if (focusTarget !== false) window.PokerReferrals?.refresh();
        if (progressionState?.balance < rescueTarget) refreshRescue();
        refreshMissions();
        if (lobbyAuthenticated){
          refreshDailyBonus().catch(function(){ dailyLoadError = true; renderDailyBonus(); });
        } else {
          renderDailyBonus();
        }
      }
      setMobileLobbyView(view);
      var keepAppLink = window.MOBILE_POKER_CONFIG && window.location.hash && lobbyViews.indexOf(window.location.hash.slice(1)) === -1;
      if (!keepAppLink && focusTarget !== false && window.location && window.location.hash !== '#' + view){
        try {
          if (window.history && window.history.replaceState){
            window.history.replaceState(null, '', '#' + view);
          } else {
            window.location.hash = '#' + view;
          }
        } catch (_err){}
      }
      var target = document.getElementById(view === 'modes' ? 'pokerQuickSeat' : view === 'tables' ? 'pokerTablesTitle' : view === 'progression' ? 'pokerProgressTitle' : 'dailyTitle');
      if (calendar) target = document.getElementById('pokerTournamentsTitle');
      if (view === 'modes'){
        if (window.PokerLobbyNetwork && window.PokerLobbyNetwork.offline) target = window.PokerLobbyNetwork.localAction();
        else if (!lobbyAuthenticated) target = guestPlayBtn;
      }
      if (!lobbyAuthenticated){
        if (view === 'tables') target = tablesSignIn;
        if (view === 'progression') target = progSignIn;
      }
      if (target && focusTarget !== false){
        if (window.scrollTo) window.scrollTo(0, 0);
        if (target.tagName !== 'BUTTON') target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      }
    }

    function requiredCashBuyIn(){
      var value = lobbyContent && lobbyContent.dataset ? Number(lobbyContent.dataset.requiredBuyIn) : NaN;
      return Number.isSafeInteger(value) && value > 0 ? value : null;
    }

    function insufficientChipsMessage(requiredBuyIn){
      var amount = Number.isSafeInteger(requiredBuyIn) && requiredBuyIn > 0 ? requiredBuyIn : requiredCashBuyIn();
      return t('pokerErrInsufficientChips', 'You need at least {amount} CH to join a table.').replace('{amount}', formatChips(amount));
    }

    function resolveLobbyMaxPlayers(){
      var parsed = parseInt(maxPlayersInput ? maxPlayersInput.value : LOBBY_MAX_PLAYERS, 10);
      if (!isFinite(parsed)) parsed = LOBBY_MAX_PLAYERS;
      var maxPlayers = Math.max(LOBBY_MIN_PLAYERS, Math.min(LOBBY_MAX_PLAYERS, Math.trunc(parsed)));
      if (maxPlayersInput) maxPlayersInput.value = String(maxPlayers);
      return maxPlayers;
    }

    function handleInsufficientChips(error){
      if (!error || error.code !== 'insufficient_chips') return false;
      setError(errorEl, insufficientChipsMessage(error.requiredBuyIn));
      refreshRescue();
      if (window.ChipsClient && typeof window.ChipsClient.fetchBalance === 'function') {
        window.ChipsClient.fetchBalance().catch(function(){});
      }
      return true;
    }

    function handleTierLocked(error){
      if (!error || error.code !== 'buy_in_tier_locked') return false;
      var requiredBankroll = Number(error.requiredBankroll);
      var balance = Number(error.balance);
      var buyIn = Number(error.buyIn || error.requiredBuyIn);
      var alreadyUnlocked = Number.isSafeInteger(balance) && balance >= 0
        && Number.isSafeInteger(requiredBankroll) && requiredBankroll > 0
        && balance >= requiredBankroll;
      if (alreadyUnlocked){
        setError(errorEl, Number.isSafeInteger(buyIn) && buyIn > 0
          ? formatChips(buyIn) + ' CH tables are unlocked but not currently available at your progression level.'
          : 'This table tier is unlocked but not currently available at your progression level.');
      } else if (Number.isSafeInteger(requiredBankroll) && requiredBankroll > 0){
        var tierLabel = Number.isSafeInteger(buyIn) && buyIn > 0 ? ' to unlock ' + formatChips(buyIn) + ' CH tables' : '';
        setError(errorEl, 'You need at least ' + formatChips(requiredBankroll) + ' CH' + tierLabel + '.');
      } else {
        setError(errorEl, 'This table tier is locked for your current bankroll.');
      }
      return true;
    }

    function stopAuthWatch(){
      if (authTimer){
        clearInterval(authTimer);
        authTimer = null;
      }
    }

    function clearLobbyReconnectTimer(){
      if (lobbyReconnectTimer){
        clearTimeout(lobbyReconnectTimer);
        lobbyReconnectTimer = null;
      }
    }

    function currentLobbyReconnectDelay(){
      var index = Math.min(lobbyReconnectAttempt, LOBBY_RECONNECT_DELAYS_MS.length - 1);
      return LOBBY_RECONNECT_DELAYS_MS[index];
    }

    function isLobbyPageVisible(){
      if (typeof document === 'undefined') return true;
      if (typeof document.visibilityState !== 'string') return true;
      return document.visibilityState === 'visible';
    }

    function isLobbyPageActive(){
      var pathname = window && window.location && typeof window.location.pathname === 'string' ? window.location.pathname : '';
      if (!pathname) return true;
      return pathname === '/poker/' || pathname === '/poker' || pathname === '/poker/index.html';
    }

    function canMaintainLobbyConnection(){
      return isLobbyPageActive() && isLobbyPageVisible();
    }

    function ensureLobbyLoadingVisible(){
      if (!tableList) return;
      if ((tableList.children && tableList.children.length > 0) || (typeof tableList.innerHTML === 'string' && tableList.innerHTML.trim())) {
        return;
      }
      setLobbyLoading();
    }

    function setLobbyConnectingState(message){
      setError(errorEl, message || null);
    }

    function stopLobbyWs(){
      clearLobbyReconnectTimer();
      lobbyReconnectAttempt = 0;
      var client = lobbyWsClient;
      lobbyWsClient = null;
      lobbyWsGeneration += 1;
      if (!client) return;
      try {
        client.destroy();
      } catch (_err){}
    }

    function requestLiveLobbySnapshot(reason){
      setError(errorEl, null);
      ensureLobbyLoadingVisible();
      if (lobbyWsClient && lobbyWsClient.isReady()) {
        if (lobbyWsClient.requestLobbySnapshot()) {
          return true;
        }
      }
      ensureLobbyWs({ reason: reason || 'refresh' });
      return false;
    }

    function scheduleLobbyReconnect(data){
      if (!canMaintainLobbyConnection() || window.PokerLobbyNetwork?.offline) return;
      clearLobbyReconnectTimer();
      var delayMs = currentLobbyReconnectDelay();
      var attempt = lobbyReconnectAttempt + 1;
      lobbyReconnectAttempt = attempt;
      setLobbyConnectingState(t('pokerLobbyReconnecting', 'Live connection lost. Reconnecting...'));
      klog('poker_lobby_ws_reconnect_scheduled', {
        attempt: attempt,
        delayMs: delayMs,
        code: data && data.code != null ? data.code : null
      });
      lobbyReconnectTimer = setTimeout(function(){
        lobbyReconnectTimer = null;
        if (window.PokerLobbyNetwork?.offline) return;
        checkAuth().then(function(authed){
          if (!authed || !canMaintainLobbyConnection()) return;
          requestLiveLobbySnapshot('reconnect');
        });
      }, delayMs);
    }

    function setLobbyLoading(){
      if (!tableList) return;
      tableList.innerHTML = '<div class="poker-loading">' + t('loading', 'Loading...') + '</div>';
    }

    function startAuthWatch(){
      if (authTimer) return;
      authTimer = setInterval(function(){
        checkAuth().then(function(authed){
          if (authed){
            stopAuthWatch();
            requestLiveLobbySnapshot('auth_watch');
          }
        });
      }, 3000);
    }

    function setWelcomeBonusBannerVisible(isVisible){
      if (!welcomeBonusBanner) return;
      welcomeBonusBanner.hidden = !isVisible;
    }

    function isLobbyRewardEligible(){
      if (typeof document !== 'undefined' && document.getElementById('pokerTableScreen')) return false;
      return isLobbyPageActive();
    }

    function markLobbyWelcomeFxShown(userId){
      if (!userId) return;
      try {
        if (typeof localStorage !== 'undefined' && typeof localStorage.setItem === 'function'){
          localStorage.setItem('arcade:welcome-fx:' + userId, '1');
        }
      } catch (_err){}
    }

    function showWelcomeStatus(message){
      if (!welcomeBonusStatus) return;
      welcomeBonusStatus.hidden = !message;
      welcomeBonusStatus.textContent = message || '';
    }

    function claimWelcomeConfirmedOnce(userId){
      if (!userId) return false;
      if (welcomeConfirmedUsers[userId]) return false;
      var storageKey = 'arcade:welcome-confirmed:' + userId;
      try {
        if (typeof localStorage !== 'undefined' && typeof localStorage.getItem === 'function' && localStorage.getItem(storageKey) === '1'){
          welcomeConfirmedUsers[userId] = true;
          return false;
        }
        welcomeConfirmedUsers[userId] = true;
        if (typeof localStorage !== 'undefined' && typeof localStorage.setItem === 'function'){
          localStorage.setItem(storageKey, '1');
        }
      } catch (_err){
        welcomeConfirmedUsers[userId] = true;
      }
      return true;
    }

    function isWelcomeOnboardingPending(){
      return welcomeOnboardingPending || !!(lobbyIdentity && window.ArcadeTerms && typeof window.ArcadeTerms.isWelcomePending === 'function' && window.ArcadeTerms.isWelcomePending(lobbyIdentity));
    }

    async function claimWelcomeBonus(){
      if (welcomePending || dailyPending || missionPending || rescuePending || !lobbyAuthenticated || !window.ChipsClient) return;
      var epoch = window.PokerLobbyNetwork && window.PokerLobbyNetwork.epoch;
      var identity = lobbyIdentityGeneration;
      var fx = (isLobbyRewardEligible() && window.ArcadeRewardFx && typeof window.ArcadeRewardFx.start === 'function')
        ? window.ArcadeRewardFx.start(welcomeBonusClaimBtn)
        : null;
      var fxConfirmed = false;
      var result = null;
      welcomePending = true;
      welcomeBonusClaimBtn.disabled = true;
      welcomeBonusClaimBtn.textContent = 'PLEASE WAIT…';
      showWelcomeStatus('');
      renderDailyBonus();
      try {
        var payload = await refreshWelcomeBonusBanner(false, true);
        if (identity !== lobbyIdentityGeneration || !lobbyAuthenticated) return;
        if (!payload){ showWelcomeStatus('Could not load Welcome Bonus status. Please try again.'); return; }
        var status = await window.ChipsClient.fetchWelcomeBonusStatus(payload);
        if (identity !== lobbyIdentityGeneration || !lobbyAuthenticated) return;
        if (!status || !status.eligible || status.alreadyClaimed || !status.code){
          showWelcomeStatus('Welcome Bonus is not available.');
          return;
        }
        result = await window.ChipsClient.claimBonusCampaign(status.code, lobbyOwnerId || undefined, epoch);
        if (identity !== lobbyIdentityGeneration || !lobbyAuthenticated) return;
        // Only an explicit POST receipt can confirm a reward; GET disappearance cannot.
        if (result && result.claimed === true && Number.isSafeInteger(result.amount) && result.amount > 0){
          setWelcomeBonusBannerVisible(false);
          claimWelcomeConfirmedOnce(lobbyIdentity);
          markLobbyWelcomeFxShown(lobbyIdentity);
          welcomeStatusMode = 'granted';
          showWelcomeStatus('WELCOME BONUS · +' + formatChips(result.amount) + ' CH · REWARD CLAIMED');
          if (document.activeElement === welcomeBonusClaimBtn && welcomeBonusStatus) welcomeBonusStatus.focus({ preventScroll: true });
          fxConfirmed = true;
          if (fx) fx.confirm({ amount: result.amount, balance: result.balance });
          if (window.ArcadeRewardFx && typeof window.ArcadeRewardFx.showToast === 'function' && isLobbyRewardEligible()){
            window.ArcadeRewardFx.showToast(tf('bonusAmountAdded', { amount: formatChips(result.amount) }, '+' + formatChips(result.amount) + ' CH added to your account.'));
          }
          playBonusCue();
        } else {
          showWelcomeStatus(result && result.alreadyClaimed === true
            ? 'Welcome Bonus was already claimed. No new reward confirmed.'
            : 'Welcome Bonus claim was not confirmed. Check its status before retrying.');
        }
      } catch (error){
        if (identity === lobbyIdentityGeneration){
          showWelcomeStatus('Claim could not be confirmed. Check your balance and bonus status before retrying.');
          klog('poker_welcome_claim_failed', { reason: error.code || error.message || 'unknown' });
        }
      } finally {
        if (fx && !fxConfirmed && typeof fx.cancel === 'function') fx.cancel('cancelled');
        if (identity === lobbyIdentityGeneration){
          // Reconcile with reads only, including an uncertain transport outcome. Never re-POST.
          invalidateBonusCampaigns();
          await refreshWelcomeBonusBanner(true, true);
          if (identity === lobbyIdentityGeneration){
            welcomePending = false;
            resumeDeferredRescue();
            welcomeBonusClaimBtn.textContent = 'Claim bonus';
            renderDailyBonus();
            if (!result || result.claimed !== true){
              refreshProgression();
              window.ChipsClient.fetchBalance().catch(function(){});
            }
          }
        }
      }
    }

    async function refreshWelcomeBonusBanner(force, allowPending){
      if (!lobbyAuthenticated) return null;
      if (isWelcomeOnboardingPending() && allowPending !== true){
        welcomeStatusMode = 'pending';
        setWelcomeBonusBannerVisible(false);
        showWelcomeStatus(t('welcomeBonusPending', 'Checking your Welcome Bonus…'));
        updateBonusDot();
        return null;
      }
      if (!window.ChipsClient || typeof window.ChipsClient.fetchBonusCampaigns !== 'function'){
        setWelcomeBonusBannerVisible(false);
        dailyLoadError = true;
        renderDailyBonus();
        return null;
      }
      if (welcomeBonusInFlight) return welcomeBonusInFlight;
      if ((dailyPending || welcomePending) && allowPending !== true) return null;
      if (!force && bonusCampaignsAreFresh()) return bonusCampaignsState;
      var identity = lobbyIdentityGeneration;
      var request = ++dailyRequestGeneration;
      var startedAt = Date.now();
      bonusCampaignsFetchedAt = 0;
      var requestPromise = (async function(){
        try {
          var payload = await window.ChipsClient.fetchBonusCampaigns({ includeDailyStatus: true });
          var status = await window.ChipsClient.fetchWelcomeBonusStatus(payload);
          if (!lobbyAuthenticated || identity !== lobbyIdentityGeneration || request !== dailyRequestGeneration) return null;
          bonusCampaignsState = payload;
          cacheDailyStatus(payload.dailyBonus || null, startedAt);
          if (welcomeBonusBanner && status && status.eligible){
            welcomeBonusBanner.querySelector('strong').textContent = 'Your ' + formatChips(status.amount) + ' CH Welcome Bonus is ready.';
          }
          var canClaimWelcome = !!(status && status.eligible && !status.alreadyClaimed);
          setWelcomeBonusBannerVisible(canClaimWelcome);
          if (canClaimWelcome && welcomeStatusMode === 'recovery'){
            showWelcomeStatus(t('welcomeBonusRecovery', 'Automatic Welcome Bonus did not complete. You can claim it manually below.'));
          } else if (!canClaimWelcome && (welcomeStatusMode === 'pending' || welcomeStatusMode === 'recovery')){
            welcomeStatusMode = '';
            showWelcomeStatus('');
          }
          renderDailyBonus();
          scheduleDailyReset();
          return payload;
        } catch (error){
          if (identity === lobbyIdentityGeneration && request === dailyRequestGeneration){
            bonusCampaignsState = null;
            bonusCampaignsFetchedAt = 0;
            dailyState = null;
            dailyLoadError = true;
            setWelcomeBonusBannerVisible(false);
            renderDailyBonus();
            klog('poker_bonus_status_failed', { reason: error.code || error.message || 'unknown' });
          }
          return null;
        } finally {
          if (welcomeBonusInFlight === requestPromise) welcomeBonusInFlight = null;
        }
      })();
      welcomeBonusInFlight = requestPromise;
      return requestPromise;
    }

    function progressionStorageKey(data){
      var userId = data && typeof data.userId === 'string' ? data.userId.trim() : '';
      return userId ? 'poker:progression:' + userId + ':highestTier' : null;
    }

    function showProgressionCelebration(data){
      if (!progressionCelebration) return;
      var highest = Number(data && data.availableBuyIns && data.availableBuyIns[0]);
      if (!Number.isSafeInteger(highest) || highest <= 0) return;
      progressionCelebration.textContent = progressToggle
        ? window.I18N.format('progressUnlocked', {amount:progressNumber(highest) + ' CH'})
        : '🎉 Congratulations! ' + formatChips(highest) + ' CH tables unlocked.';
      progressionCelebration.hidden = false;
      if (progressionCelebrationTimer) clearTimeout(progressionCelebrationTimer);
      progressionCelebrationTimer = setTimeout(function(){
        if (progressionCelebration) progressionCelebration.hidden = true;
        progressionCelebrationTimer = null;
      }, 6000);
    }

    function updateProgressionHighWaterMark(data){
      var key = progressionStorageKey(data);
      var current = Number(data && data.availableBuyIns && data.availableBuyIns[0]);
      if (!key || !Number.isSafeInteger(current) || current <= 0) return;
      try {
        var storedRaw = window.localStorage.getItem(key);
        if (storedRaw == null){
          window.localStorage.setItem(key, String(current));
          return;
        }
        var stored = Number(storedRaw);
        if (!Number.isSafeInteger(stored) || stored <= 0){
          window.localStorage.setItem(key, String(current));
          return;
        }
        if (current > stored){
          window.localStorage.setItem(key, String(current));
          if (noticeOwner && noticeOwner === data.userId && noticePrefs.stakes !== false){
            unlockedStake = current;
            renderNotices();
          }
          if (!noticeOwner || noticePrefs.stakes !== false) showProgressionCelebration(data);
        }
      } catch (_err){}
    }

    function resumeTableId(){
      var ids = progressionState && progressionState.rejoinableTableIds;
      return Array.isArray(ids) && typeof ids[0] === 'string' ? ids[0].trim() : '';
    }

    // Resume is not matchmaking. Losing a seat must never authorize a new buy-in.
    function resumeCash(options){
      var id = resumeTableId();
      var opts = options || {};
      if (!id || !lobbyAuthenticated || quickSeatInFlight || (window.PokerLobbyNetwork && window.PokerLobbyNetwork.offline)) return;
      navigateToPokerTable(id, { resumeOnly: true, view: opts.view });
    }

    // Refreshes rebuild tiers and can disable Play or hide Resume on a failed read.
    function restoreModeFocus(group){
      var focused = document.activeElement;
      if (!group || !focused) return null;
      var tile = typeof group.closest === 'function' ? group.closest('article') : null;
      if (!tile) return null;
      if (!tile.contains(focused) && !(group === quickTiers && focused === resumeBannerBtn)) return null;
      var wasTier = focused.parentNode === group;
      return function(){
        var target = focused;
        if (wasTier){
          target = Array.from(group.querySelectorAll('button')).find(function(button){
            return button.dataset.buyIn === focused.dataset.buyIn;
          });
        }
        if (target && !target.disabled && !target.closest('[hidden]')){
          if (wasTier) target.focus({ preventScroll: true });
          return;
        }
        // Never transfer focus to a different stake or game action.
        var title = tile.querySelector('h3');
        title.tabIndex = -1;
        title.focus({ preventScroll: true });
      };
    }

    var quickTiersExpanded = false;
    function resolveQuickSeatState(){
      var allOptions = progressionState && Array.isArray(progressionState.availableBuyIns)
        ? progressionState.availableBuyIns.filter(function(value){ return Number.isSafeInteger(value) && value > 0; }) : [];
      if (allOptions.indexOf(selectedQuickBuyIn) === -1) selectedQuickBuyIn = allOptions.length ? allOptions[0] : null;
      var options = (allOptions.length <= 3 || quickTiersExpanded) ? allOptions : allOptions.slice(0, 3);
      // Two tiles share the choice: the chosen stake stays visible in both, also when the list is folded.
      if (selectedQuickBuyIn !== null && options.indexOf(selectedQuickBuyIn) === -1) options = options.slice(0, 2).concat(selectedQuickBuyIn);
      var resume = !!resumeTableId();
      var effectiveClass = progressionState && progressionState.pokerAccess && progressionState.pokerAccess.effectiveClass;
      var accessReady = effectiveClass === 'NORMAL' || effectiveClass === 'SLOW' || effectiveClass === 'RESTRICTED';
      var statusText = quickSeatInFlight ? 'Finding your table…'
        : resume ? t('pokerQuickResume', 'Return to your existing seat. No additional buy-in.')
        : !progressionState ? 'Progression unavailable. Refresh to retry.'
        : !accessReady ? 'Poker access temporarily unavailable.'
        : !allOptions.length ? 'No playable tier for your current bankroll.'
        : '';
      return {
        allOptions: allOptions,
        options: options,
        resume: resume,
        accessReady: accessReady,
        statusText: statusText
      };
    }

    function renderQuickTierControls(container, onlineState, disabled, onSelect, onToggleMore){
      if (!container) return;
      container.innerHTML = '';
      container.hidden = onlineState.resume || !onlineState.allOptions.length;
      onlineState.options.forEach(function(buyIn){
        var node = document.createElement(onlineState.allOptions.length > 1 ? 'button' : 'span');
        node.className = (onlineState.allOptions.length > 1 ? 'quick-tier' : 'quick-tier-label') + (buyIn === selectedQuickBuyIn ? ' on' : '');
        node.textContent = formatChips(buyIn) + (container === poker3dQuickTiers ? '' : ' CH'); // the 3D tile is narrow
        node.setAttribute('aria-label', formatChips(buyIn) + ' CH');
        if (onlineState.allOptions.length > 1){
          node.type = 'button';
          node.dataset.buyIn = String(buyIn);
          node.setAttribute('aria-pressed', String(buyIn === selectedQuickBuyIn));
          node.disabled = disabled;
          node.addEventListener('click', function(){ onSelect(buyIn); });
        }
        container.appendChild(node);
      });
      if (onlineState.allOptions.length > 3){
        var moreBtn = document.createElement('button');
        moreBtn.type = 'button';
        moreBtn.className = 'quick-tier-more btn sm gh';
        moreBtn.textContent = quickTiersExpanded ? (t('less', 'Less')) : (t('more', 'More') + '…');
        moreBtn.disabled = disabled;
        moreBtn.addEventListener('click', onToggleMore);
        container.appendChild(moreBtn);
      }
    }

    function renderQuickTiers(){
      var refocus = restoreModeFocus(quickTiers);
      var onlineState = resolveQuickSeatState();
      var resumeBanner = document.getElementById('pokerResumeBanner');
      if (resumeBanner){
        resumeBanner.hidden = !onlineState.resume;
      }
      renderQuickTierControls(quickTiers, onlineState, quickSeatInFlight, function(buyIn){
        selectedQuickBuyIn = buyIn;
        preload3dError = '';
        quickTiers.querySelectorAll('button.quick-tier').forEach(function(button){
          var isSelected = Number(button.dataset.buyIn) === buyIn;
          button.setAttribute('aria-pressed', String(isSelected));
          button.classList.toggle('on', isSelected);
        });
        renderPoker3dTile();
      }, function(){
        quickTiersExpanded = !quickTiersExpanded;
        renderQuickTiers();
      });
      if (quickSeatBtn){
        quickSeatBtn.textContent = quickSeatInFlight ? 'CONNECTING…' : onlineState.resume ? t('pokerResumeGame', 'Resume game') : t('mobileNavLobby', 'Play');
        quickSeatBtn.setAttribute('aria-label', quickSeatInFlight || onlineState.resume ? quickSeatBtn.textContent
          : t('pokerPlayOnline', 'Play Online'));
        quickSeatBtn.classList.toggle('mode-play', !quickSeatInFlight && !onlineState.resume);
        quickSeatBtn.disabled = quickSeatInFlight || !lobbyAuthenticated || (!onlineState.resume && (!onlineState.allOptions.length || !onlineState.accessReady));
        quickSeatBtn.setAttribute('aria-busy', String(quickSeatInFlight));
      }
      if (quickStatus) quickStatus.textContent = onlineState.statusText;
      renderPoker3dTile();
      if (refocus) refocus();
    }

    function getSinglePlayerResumeTables(){
      if (!progressionState) return [];
      if (Array.isArray(progressionState.singlePlayerRejoinableTables) && progressionState.singlePlayerRejoinableTables.length){
        return progressionState.singlePlayerRejoinableTables;
      }
      if (Array.isArray(progressionState.singlePlayerRejoinableTableIds) && progressionState.singlePlayerRejoinableTableIds.length){
        return progressionState.singlePlayerRejoinableTableIds.map(function(id){ return { id: id, buyIn: null }; });
      }
      return [];
    }

    function canShowPoker3dTile(){
      var api = window.PokerTable3D;
      var available = !!(api && typeof api.available === 'function' && api.available());
      var offline = !!(window.PokerLobbyNetwork && window.PokerLobbyNetwork.offline);
      return available && lobbyAuthenticated && !lobbyIsAnonymous && !offline;
    }

    // Any other way into a game replaces a 3D start that is still being downloaded.
    function dropPoker3dStart(){
      if (!preload3dInFlight && !preload3dPendingNormal) return;
      abortPoker3dPreload('other_game');
      renderPoker3dTile();
    }

    function abortPoker3dPreload(reason){
      preload3dAction = reason || 'abort';
      preload3dPendingNormal = null;
      if (preload3dController){
        try { preload3dController.abort(); } catch (_err){}
        preload3dController = null;
      }
      preload3dInFlight = false;
      if (poker3dNormalFallbackBtn) poker3dNormalFallbackBtn.hidden = true;
    }

    function renderSingleTierControls(container, singleOptions, disabled){
      if (!container) return;
      container.innerHTML = '';
      container.hidden = !singleOptions.length;
      singleOptions.forEach(function(buyIn){
        var node = document.createElement(singleOptions.length > 1 ? 'button' : 'span');
        node.className = singleOptions.length > 1 ? 'quick-tier' : 'quick-tier-label';
        node.textContent = formatChips(buyIn);
        node.setAttribute('aria-label', node.textContent + ' CH');
        if (singleOptions.length > 1){
          node.type = 'button';
          node.dataset.buyIn = String(buyIn);
          node.setAttribute('aria-pressed', String(buyIn === selectedSingleBuyIn));
          node.disabled = disabled;
          node.addEventListener('click', function(){
            selectedSingleBuyIn = buyIn;
            singlePlayRequestId = null;
            singlePlayRequestBuyIn = null;
            preload3dError = '';
            renderSingleTiers();
          });
        }
        container.appendChild(node);
      });
    }

    function renderSingleResumeControls(shell, selectEl, btnEl, resumeTables, isRestricted, busy, busyLabel){
      if (!shell) return;
      var hasResume = resumeTables.length > 0;
      shell.hidden = !hasResume;
      if (!hasResume) return;
      if (selectEl){
        var selectedResumeTableId = selectEl.value;
        selectEl.hidden = resumeTables.length <= 1;
        selectEl.innerHTML = '';
        resumeTables.forEach(function(tbl, idx){
          var opt = document.createElement('option');
          opt.value = tbl.id;
          var label = 'Table ' + (idx + 1);
          if (Number.isSafeInteger(tbl.buyIn) && tbl.buyIn > 0){
            label += ' · ' + formatChips(tbl.buyIn) + ' CH';
          }
          opt.textContent = label;
          selectEl.appendChild(opt);
        });
        if (resumeTables.some(function(tbl){ return tbl.id === selectedResumeTableId; })) selectEl.value = selectedResumeTableId;
      }
      if (btnEl){
        var singleTable = resumeTables[0];
        var btnLabel = resumeTables.length === 1 && Number.isSafeInteger(singleTable.buyIn) && singleTable.buyIn > 0
          ? 'RESUME (' + formatChips(singleTable.buyIn) + ' CH)'
          : 'RESUME GAME';
        btnEl.textContent = busy ? busyLabel : btnLabel;
        btnEl.disabled = busy || !lobbyAuthenticated || isRestricted;
      }
    }

    function resolveSinglePlayerState(){
      var singleOptions = progressionState && Array.isArray(progressionState.singlePlayerAvailableBuyIns)
        ? progressionState.singlePlayerAvailableBuyIns.filter(function(value){ return Number.isSafeInteger(value) && value > 0 && value <= 1000; }) : [];
      if (singleOptions.indexOf(selectedSingleBuyIn) === -1){
        selectedSingleBuyIn = singleOptions.length ? singleOptions[0] : null;
      }
      var effectiveClass = progressionState && progressionState.pokerAccess && progressionState.pokerAccess.effectiveClass;
      var accessReady = effectiveClass === 'NORMAL' || effectiveClass === 'SLOW' || effectiveClass === 'RESTRICTED';
      var isRestricted = effectiveClass === 'RESTRICTED';
      var resumeTables = getSinglePlayerResumeTables();
      var hasResume = resumeTables.length > 0;
      var statusText = singlePlayInFlight ? 'Setting up your table…'
        : !progressionState ? 'Progression unavailable. Refresh to retry.'
        : !accessReady ? 'Poker access temporarily unavailable.'
        : isRestricted ? 'Single Player vs bots is unavailable for restricted accounts.'
        : singlePlayRequestId ? 'Retry starting your ' + formatChips(singlePlayRequestBuyIn) + ' CH table.'
        : hasResume ? 'Resume active table or start a new game (≤ 1,000 CH).'
        : !singleOptions.length ? 'Requires bankroll for ≤ 1,000 CH tiers.'
        : '';
      return {
        singleOptions: singleOptions,
        accessReady: accessReady,
        isRestricted: isRestricted,
        resumeTables: resumeTables,
        hasResume: hasResume,
        statusText: statusText
      };
    }

    function renderPoker3dTile(){
      if (!poker3dTile) return;
      poker3dTile.hidden = !canShowPoker3dTile();
      var onlineState = resolveQuickSeatState();
      var busy = preload3dInFlight || quickSeatInFlight;
      renderQuickTierControls(poker3dQuickTiers, onlineState, busy, function(buyIn){
        selectedQuickBuyIn = buyIn;
        preload3dError = '';
        renderQuickTiers();
      }, function(){
        quickTiersExpanded = !quickTiersExpanded;
        renderQuickTiers();
      });
      if (poker3dPlayBtn){
        poker3dPlayBtn.textContent = preload3dInFlight ? t('poker3dPreparing', 'LOADING…')
          : quickSeatInFlight ? 'CONNECTING…'
          : onlineState.resume ? t('pokerResumeGame', 'Resume game')
          : selectedQuickBuyIn ? formatChips(selectedQuickBuyIn) + ' CH'
          : t('poker3dPlay', 'PLAY');
        poker3dPlayBtn.setAttribute('aria-label', t('poker3dMode', 'Poker 3D') + ' · ' + poker3dPlayBtn.textContent);
        poker3dPlayBtn.classList.toggle('mode-play', !busy && !onlineState.resume);
        poker3dPlayBtn.disabled = busy || !lobbyAuthenticated || (!onlineState.resume && (!onlineState.allOptions.length || !onlineState.accessReady));
        poker3dPlayBtn.setAttribute('aria-busy', String(busy));
      }
      if (poker3dNormalFallbackBtn){
        poker3dNormalFallbackBtn.hidden = !preload3dPendingNormal;
        poker3dNormalFallbackBtn.disabled = !preload3dPendingNormal || quickSeatInFlight;
      }
      if (poker3dStatus){
        if (preload3dInFlight){
          var pct = Math.max(0, Math.min(100, Math.round(preload3dProgress * 100)));
          poker3dStatus.textContent = tf('poker3dDownloading', { percent: pct }, 'Downloading 3D table… {percent}%');
        } else {
          poker3dStatus.textContent = preload3dError || onlineState.statusText;
        }
      }
    }

    function renderSingleTiers(){
      var refocus = restoreModeFocus(singleQuickTiers);
      var singleState = resolveSinglePlayerState();

      renderSingleResumeControls(singleResumeShell, singleResumeSelect, singleResumeBtn, singleState.resumeTables, singleState.isRestricted, singlePlayInFlight, 'CONNECTING…');
      renderSingleTierControls(singleQuickTiers, singleState.singleOptions, singlePlayInFlight);

      if (singlePlayBtn){
        singlePlayBtn.textContent = singlePlayInFlight ? 'STARTING…' : singlePlayRequestId ? 'RETRY START' : selectedSingleBuyIn ? formatChips(selectedSingleBuyIn) + ' CH' : t('mobileNavLobby', 'Play');
        singlePlayBtn.setAttribute('aria-label', (!singlePlayInFlight && !singlePlayRequestId && selectedSingleBuyIn
          ? t('pokerPlayBots', 'Play vs bots') + ' · ' : '') + singlePlayBtn.textContent);
        singlePlayBtn.classList.toggle('mode-play', !singlePlayInFlight && !singlePlayRequestId);
        singlePlayBtn.disabled = singlePlayInFlight || !lobbyAuthenticated || (!singlePlayRequestId && !singleState.singleOptions.length) || !singleState.accessReady || singleState.isRestricted;
        singlePlayBtn.setAttribute('aria-busy', String(singlePlayInFlight));
      }
      if (singleStatus){
        singleStatus.textContent = singleState.statusText;
      }

      renderPoker3dTile();
      if (refocus) refocus();
    }

    // Shared web/Android presentation. The server owns the order, unlocks and current availability.
    var progressToggle = document.getElementById('progressToggle');
    var progressError = false;
    if (progressToggle){
      pokerProgressionContent.classList.add('mobile-progress');
      pokerProgressionContent.prepend(document.getElementById('pokerProgressTitle'));
      var meter = document.getElementById('pokerProgressBar');
      var progressPercent = document.createElement('strong');
      progressPercent.id = 'progressPercent';
      document.getElementById('progressGoal').append(meter, progressPercent);
      progressToggle.addEventListener('click', function(){
        progressToggle.setAttribute('aria-expanded', String(progressToggle.getAttribute('aria-expanded') !== 'true'));
        renderMobileProgress(progressionState);
      });
      document.addEventListener('langchange', function(){
        renderMobileProgress(progressionState);
      });
      renderMobileProgress(null);
    }

    function progressNumber(value){
      if (!Number.isSafeInteger(value)) return '—';
      var formatted = value.toLocaleString('en-US');
      return window.I18N.getLang() === 'pl' ? formatted.replace(/,/g, '\u00a0') : formatted;
    }

    function renderMobileProgress(data){
      var tiers = data && Array.isArray(data.tiers) ? data.tiers : [];
      var hasBalance = data && Number.isSafeInteger(data.balance);
      // Disabled tiers (OWNER tier policy) are shown as "coming soon", never as a reachable goal. Older payloads without `enabled` keep the old behaviour.
      var isSoon = function(tier){ return tier.enabled === false; };
      var next = tiers.find(function(tier){ return !tier.unlocked && !isSoon(tier); });
      var goal = document.getElementById('progressGoal');
      var sub = document.getElementById('pokerProgressBankrollSub');
      var options = document.getElementById('progressAvailable');
      var expanded = progressToggle.getAttribute('aria-expanded') === 'true';
      var i18n = window.I18N;
      progressionBankroll.parentNode.classList.toggle('long-balance', hasBalance && data.balance >= 100000);
      progressionBankroll.textContent = hasBalance ? progressNumber(data.balance) : '—';
      if (hasBalance){
        var unit = document.createElement('span');
        unit.textContent = ' CH';
        progressionBankroll.appendChild(unit);
      }
      goal.hidden = !next;
      sub.textContent = '';
      if (next){
        document.getElementById('progressNextAmount').textContent = progressNumber(next.buyIn) + ' CH';
        document.getElementById('pokerProgressBarFill').style.width = next.progressPercent + '%';
        progressPercent.textContent = next.progressPercent + '%';
        sub.textContent = i18n.format('progressRemaining', {amount:progressNumber(next.remaining) + ' CH'});
        var target = document.createElement('span');
        target.textContent = i18n.format('progressGoal', {amount:progressNumber(next.unlockBankroll) + ' CH'});
        sub.appendChild(target);
      } else {
        sub.textContent = i18n.t(tiers.length ? (tiers.some(function(tier){ return !tier.unlocked && isSoon(tier); }) ? 'progressMoreSoon' : 'progressMax') : progressError ? 'progressFailed' : hasBalance ? 'progressEmpty' : 'progressLoading');
      }

      options.textContent = '';
      progressionRoadmap.textContent = '';
      document.getElementById('progressOptions').hidden = !tiers.length;
      var others = tiers.filter(function(tier){ return !tier.available; });
      var lastUnavailable = others.filter(function(tier){ return tier.unlocked; }).pop();
      var compact = !expanded && others.length > 3;
      var locked = 0;
      tiers.forEach(function(tier){
        var row = document.createElement('div');
        var amount = document.createElement('strong');
        var label = document.createElement('span');
        amount.textContent = progressNumber(tier.buyIn) + ' CH';
        row.append(amount, label);
        if (tier.available){
          var highest = data.availableBuyIns && tier.buyIn === data.availableBuyIns[0];
          row.className = highest ? 'progress-choice highest' : 'progress-choice';
          label.textContent = i18n.t(highest ? 'progressHighest' : 'progressAvailable');
          options.appendChild(row);
        } else {
          row.className = tier.unlocked ? 'progress-pair unlocked' : 'progress-pair';
          if (!tier.unlocked) locked++;
          row.hidden = compact && (tier.unlocked ? tier !== lastUnavailable : locked > 2);
          label.textContent = isSoon(tier) ? i18n.t('progressSoon')
            : tier.unlocked ? i18n.t('progressUnavailable')
            : i18n.format('progressRequires', {amount:progressNumber(tier.unlockBankroll) + ' CH'}) + (!compact ? ' · ' + tier.progressPercent + '%' : '');
          progressionRoadmap.appendChild(row);
        }
      });
      if (!options.childElementCount) options.textContent = i18n.t('progressNone');
      var empty = !progressionRoadmap.childElementCount;
      progressionRoadmap.parentNode.hidden = empty;
      document.getElementById('progressOthers').hidden = empty;
      progressToggle.hidden = others.length <= 3;
      progressToggle.textContent = i18n.t(expanded ? 'progressHide' : 'progressShow');
    }

    function renderProgression(data){
      progressionState = data && typeof data === 'object' ? data : null;
      if (progressToggle){
        progressError = false;
        renderMobileProgress(data);
      }
      if (buyInInput && data && Array.isArray(data.tiers)){
        var previousBuyIn = Number(buyInInput.value);
        buyInInput.innerHTML = '';
        data.tiers.forEach(function(tier){
          var option = document.createElement('option');
          option.value = String(tier.buyIn);
          option.textContent = formatChips(tier.buyIn) + ' CH · blinds ' + formatStakesUi(tier.stakes);
          if (Number(tier.buyIn) === previousBuyIn) option.selected = true;
          buyInInput.appendChild(option);
        });
        var hasConfiguredPreviousBuyIn = data.tiers.some(function(tier){ return Number(tier.buyIn) === previousBuyIn; });
        if (!hasConfiguredPreviousBuyIn){
          buyInInput.value = data.tiers.length ? String(data.tiers[0].buyIn) : '100';
        }
        if (createBtn) createBtn.disabled = data.tiers.length === 0;
      }
      renderQuickTiers();
      renderSingleTiers();
      updateProgressionHighWaterMark(data);
      if (tableList && progressionState) renderTables(lobbyTables);
    }

    async function refreshProgression(){
      if (!progressionRoadmap && !progressionBankroll) return null;
      if (progressionInFlight){
        progressionRefreshQueued = true;
        return progressionInFlight;
      }
      var isCurrent = tableRequestGuard({ readOnly: true });
      progressionInFlight = apiGet(PROGRESSION_URL, isCurrent).then(function(data){
        if (!lobbyAuthenticated || !isCurrent()) return null;
        renderProgression(data);
        if (data.balance < rescueTarget){
          refreshRescue();
        } else if (!rescuePending && rescueState?.reason !== 'success'){
          rescueRequest = null;
          rescueDeferred = false;
          rescueState = null;
          renderRescue();
        }
        return data;
      }).catch(function(err){
        if (!lobbyAuthenticated || !isCurrent()) return null;
        progressionState = null;
        if (progressToggle){
          progressError = true;
          renderMobileProgress(null);
        }
        selectedQuickBuyIn = null;
        selectedSingleBuyIn = null;
        renderQuickTiers();
        renderSingleTiers();
        if (!isAuthError(err)) klog('poker_progression_refresh_failed', { error: err && (err.code || err.message) ? (err.code || err.message) : 'unknown' });
        return null;
      }).finally(function(){
        progressionInFlight = null;
        if (progressionRefreshQueued){
          progressionRefreshQueued = false;
          refreshProgression();
        }
      });
      return progressionInFlight;
    }

    function isLobbyAuthProtocolError(code){
      var normalized = typeof code === 'string' ? code.trim().toLowerCase() : '';
      return normalized === 'missing_access_token'
        || normalized === 'missing_token'
        || normalized === 'expired'
        || normalized === 'invalid_signature'
        || normalized === 'unsupported_alg'
        || normalized === 'missing_sub'
        || normalized === 'missing_jwt_secret'
        || normalized === 'unauthorized'
        || normalized === 'auth_failed';
    }

    function setLobbyIdentity(identity, tournamentOwner){
      if (lobbyIdentity === identity) return;
      cancelLobbyJoin();
      abortPoker3dPreload('identity');
      preload3dError = '';
      // Initial token hydration can precede the auth listener. Only a real identity
      // change should reset an in-flight registration. Never persist a fallback token.
      if (window.PokerSitGo){
        window.PokerSitGo.clearSummary(tournamentOwner || null);
        window.PokerSitGo.fetchSummary().catch(function(){});
      }
      // Stop pending flights and confirmed count-ups before the next account owns the badge.
      if (lobbyIdentity && window.ArcadeRewardFx && window.ArcadeRewardFx.cleanup){
        window.ArcadeRewardFx.cleanup();
      }
      guestReplay = null;
      lobbyIdentity = identity;
      lobbyOwnerId = tournamentOwner || null;
      lobbyIdentityGeneration += 1;
      if (window.PokerTable3D && typeof window.PokerTable3D.refresh === 'function'){
        window.PokerTable3D.refresh();
      }
      rescueState = null;
      rescueRequest = null;
      rescuePending = false;
      rescueDeferred = false;
      renderRescue();
      missionUserId = null;
      missionRequest = null;
      missionState = null;
      missionMessage = '';
      missionPending = false;
      renderMissions();
      invalidateBonusCampaigns();
      bonusCampaignsState = null;
      welcomeOnboardingPending = false;
      welcomeStatusMode = '';
      showWelcomeStatus('');
      welcomePending = false;
      if (welcomeBonusClaimBtn) welcomeBonusClaimBtn.textContent = 'Claim bonus';
      dailyReceipt = null;
      dailyLoadError = false;
      dailyState = null;
      dailyPending = false;
      clearTimeout(dailyResetTimer);
      renderDailyBonus();
      progressionState = null;
      selectedQuickBuyIn = null;
      selectedSingleBuyIn = null;
      singlePlayRequestId = null;
      singlePlayRequestBuyIn = null;
      lobbyTables = [];
      if (progressToggle){
        progressError = false;
        progressToggle.setAttribute('aria-expanded', 'false');
        renderMobileProgress(null);
      }
      if (progressionRoadmap) progressionRoadmap.innerHTML = '';
      if (progressionCelebration) progressionCelebration.hidden = true;
      if (tableList) tableList.innerHTML = '';
      setWelcomeBonusBannerVisible(false);
      stopLobbyWs();
    }

    async function checkAuth(){
      var checkGeneration = ++authCheckGeneration;
      var bridge = getAuthBridge();
      var token = null;
      try {
        if (bridge) token = await bridge.getAccessToken();
        else guestReplay = null;
      } catch (_err){ guestReplay = null; }
      if (checkGeneration !== authCheckGeneration) return false;
      if (!token){
        lobbyAuthenticated = false;
        lobbyIsAnonymous = false;
        setLobbyIdentity(null);
        progressionState = null;
        selectedQuickBuyIn = null;
        selectedSingleBuyIn = null;
        renderQuickTiers();
        renderSingleTiers();
        // Auth polling must not detach the focused offer by briefly returning to Play.
        var guestView = window.MOBILE_POKER_CONFIG ? document.body.dataset.mobileLobbyView : (window.location.hash || '').slice(1);
        showLobbyView(lobbyViews.indexOf(guestView) !== -1 ? guestView : (isBonusViewOpen() ? 'bonus' : 'modes'), false);
        stopLobbyWs();
        setWelcomeBonusBannerVisible(false);
        if (authMsg) authMsg.hidden = false;
        if (lobbyContent) lobbyContent.hidden = true;
        if (singleAuthMsg) singleAuthMsg.hidden = false;
        if (singleLobbyContent) singleLobbyContent.hidden = true;
        if (tableList) tableList.innerHTML = '';
        startAuthWatch();
        mobileAuthReady = true;
        if (window.MOBILE_POKER_CONFIG) applyMobileLobbyLink();
        var intent = guestReplay;
        guestReplay = null;
        if (intent && matchesGuestReplay(intent)) playAsGuest(intent);
        return false;
      }
      guestReplay = null;
      // JWT subject is UI identity only; all authorization remains server-side.
      lobbyAuthenticated = true;
      var subject = getUserIdFromToken(token);
      var claims = decodeJwtPayload(token);
      lobbyIsAnonymous = !!(claims && claims.is_anonymous);
      setLobbyIdentity(subject || token, subject);
      missionUserId = claims && !claims.is_anonymous ? claims.sub : null;
      updateBonusDot();
      renderQuickTiers();
      renderSingleTiers();
      if (authMsg) authMsg.hidden = true;
      if (lobbyContent) lobbyContent.hidden = false;
      if (singleAuthMsg) singleAuthMsg.hidden = true;
      if (singleLobbyContent) singleLobbyContent.hidden = false;
      stopAuthWatch();
      if (window.MOBILE_POKER_CONFIG && !mobileLinkPending){
        var view = document.body.dataset.mobileLobbyView;
        if (view === 'tables' || view === 'progression') showLobbyView(view, false);
      }
      refreshWelcomeBonusBanner();
      refreshProgression();
      refreshMissions();
      if (isBonusViewOpen()) refreshDailyBonus();
      mobileAuthReady = true;
      if (window.MOBILE_POKER_CONFIG){
        applyMobileLobbyLink();
      } else {
        applyLobbyHash();
      }
      return true;
    }

    function ensureLobbyWs(options){
      var opts = options || {};
      if (lobbyWsClient || window.PokerLobbyNetwork?.offline) {
        return;
      }
      clearLobbyReconnectTimer();
      if (!window.PokerWsClient || typeof window.PokerWsClient.create !== 'function'){
        setError(errorEl, t('pokerErrLoadTables', 'Failed to load tables'));
        if (tableList) tableList.innerHTML = '';
        return;
      }
      var generation = lobbyWsGeneration + 1;
      var reason = typeof opts.reason === 'string' && opts.reason ? opts.reason : 'connect';
      lobbyWsGeneration = generation;
      setLobbyConnectingState(null);
      ensureLobbyLoadingVisible();
      lobbyWsClient = window.PokerWsClient.create({
        mode: 'lobby',
        // The lobby owns replacement, including the auth check and network probe.
        autoReconnect: false,
        getAccessToken: getAccessToken,
        onLobbySnapshot: function(snapshot){
          if (generation !== lobbyWsGeneration) return;
          lobbyReconnectAttempt = 0;
          if (window.PokerLobbyNetwork) window.PokerLobbyNetwork.connected();
          setError(errorEl, null);
          renderTables(snapshot && snapshot.payload ? snapshot.payload.tables : []);
          if (window.PokerSitGo) window.PokerSitGo.applyLobbyFrame(snapshot && snapshot.payload, snapshot && snapshot.ts);
        },
        onTournament: function(frame){
          if (generation !== lobbyWsGeneration || !window.PokerSitGo || !frame || frame.type !== 'tournament_started') return;
          window.PokerSitGo.promptTournamentStart(frame.payload, {});
          window.PokerSitGo.fetchSummary().catch(function(){});
        },
        onAccess: function(access){
          if (generation !== lobbyWsGeneration || !access || !access.payload) return;
          if (!progressionState || typeof progressionState !== 'object') progressionState = {};
          progressionState.pokerAccess = access.payload;
          renderQuickTiers();
          renderTables(lobbyTables);
        },
        onStatus: function(status, data){
          if (generation !== lobbyWsGeneration) return;
          if (status === 'hello_ack' || status === 'minting_token' || status === 'authenticating'){
            setLobbyConnectingState(null);
            return;
          }
          if (status === 'auth_ok'){
            lobbyReconnectAttempt = 0;
            setLobbyConnectingState(null);
            klog('poker_lobby_ws_connected', { reason: reason });
            return;
          }
          if (status === 'closed'){
            klog('poker_lobby_ws_closed', { code: data && data.code != null ? data.code : null });
            lobbyWsClient = null;
            if (data && (data.code === 1000 || data.code === 4001)) return;
            if (window.PokerLobbyNetwork) window.PokerLobbyNetwork.suspect();
            scheduleLobbyReconnect(data);
            return;
          }
          if (status === 'failed'){
            klog('poker_lobby_ws_failed', { stage: data && data.stage ? data.stage : null, code: data && data.code ? data.code : null });
          }
        },
        onProtocolError: function(info){
          if (generation !== lobbyWsGeneration) return;
          var code = info && info.code ? info.code : 'ws_error';
          if (isLobbyAuthProtocolError(code)){
            handleAuthExpired({
              authMsg: authMsg,
              content: lobbyContent,
              errorEl: errorEl,
              stopPolling: stopLobbyWs,
              onAuthExpired: function(){ authCheckGeneration += 1; setLobbyIdentity(null); lobbyAuthenticated = false; progressionState = null; selectedQuickBuyIn = null; renderQuickTiers(); showLobbyView('modes'); startAuthWatch(); }
            });
            if (tableList) tableList.innerHTML = '';
            return;
          }
          klog('poker_lobby_ws_error', { code: code, detail: info && info.detail ? info.detail : null });
          setError(errorEl, t('pokerErrLoadTables', 'Failed to load tables'));
          if (tableList) tableList.innerHTML = '';
        }
      });
      lobbyWsClient.start();
    }

    function refreshLobby(reason){
      checkAuth().then(function(authed){
        if (!authed) return;
        refreshProgression();
        requestLiveLobbySnapshot(reason || 'refresh');
      });
    }

    if (window.PokerLobbyNetwork){
      if ('onOffline' in window.PokerLobbyNetwork) window.PokerLobbyNetwork.onOffline = cancelLobbyJoin;
      window.PokerLobbyNetwork.onReturn = function(){
        if (!rescuePending) rescueRequest = null;
        guestReplay = null;
        renderSingleTiers();
        refreshLobby('network');
        if (window.PokerSitGo) window.PokerSitGo.fetchSummary().catch(function(){});
      };
    }

    function handleLobbyVisibilityChange(){
      if (window.PokerLobbyNetwork) window.PokerLobbyNetwork.resume();
      if (!isLobbyPageVisible()){
        clearTimeout(missionTimer);
        if (!rescuePending) rescueRequest = null;
        if (rescueState?.reason !== 'success') clearTimeout(rescueTimer);
        invalidateBonusCampaigns();
        clearLobbyReconnectTimer();
        return;
      }
      refreshWelcomeBonusBanner();
      refreshProgression();
      refreshLobby('visibility');
      if (isBonusViewOpen()) refreshDailyBonus();
    }

    function isCanonicalTableForTier(table, tier){
      var actual = parseStakesUi(table && table.stakes);
      var expected = parseStakesUi(tier && tier.stakes);
      return !!(actual && expected && actual.sb === expected.sb && actual.bb === expected.bb);
    }

    function classifyLobbyTableAccess(table){
      if (!progressionState || !table) return { access: 'unavailable', tier: null };
      var tableId = typeof table.tableId === 'string' ? table.tableId : table.id;
      var buyIn = Number(table.buyIn);
      var tier = Array.isArray(progressionState.tiers) ? progressionState.tiers.find(function(item){ return Number(item.buyIn) === buyIn; }) : null;
      if (Array.isArray(progressionState.rejoinableTableIds) && progressionState.rejoinableTableIds.includes(tableId)){
        return { access: 'join', tier: tier };
      }
      var effectiveClass = progressionState.pokerAccess && progressionState.pokerAccess.effectiveClass;
      if (effectiveClass !== 'NORMAL' && effectiveClass !== 'SLOW' && effectiveClass !== 'RESTRICTED') return { access: 'unavailable', tier: null };
      if (effectiveClass === 'SLOW' && table.slowOnly !== true) return { access: 'unavailable', tier: null };
      if (effectiveClass === 'NORMAL' && table.slowOnly === true) return { access: 'unavailable', tier: null };
      var restrictedBotCount = Number(table.botCount);
      if (effectiveClass === 'RESTRICTED'
        && (table.slowOnly === true
          || table.lifecycleKind === 'CONTINUOUS_BOT'
          || !Number.isInteger(restrictedBotCount)
          || restrictedBotCount !== 0)) return { access: 'unavailable', tier: null };
      if (!tier || !isCanonicalTableForTier(table, tier)) return { access: 'unavailable', tier: null };
      var isAvailableBuyIn = Array.isArray(progressionState.availableBuyIns)
        && progressionState.availableBuyIns.some(function(item){ return Number(item) === buyIn; });
      return { access: isAvailableBuyIn ? 'join' : 'view', tier: tier };
    }

    function canViewLobbyTable(table){
      return classifyLobbyTableAccess(table).access !== 'unavailable';
    }

    function lobbyViewOnlyNoteText(tier){
      if (tier && tier.unlocked === true){
        return t('tableViewOnlyTooHigh', 'View only: your bankroll is above this tier.');
      }
      var unlockBankroll = tier ? Number(tier.unlockBankroll) : NaN;
      if (Number.isSafeInteger(unlockBankroll) && unlockBankroll > 0){
        return t('tableViewOnlyLocked', 'View only: unlock {amount} CH bankroll to join.').replace('{amount}', formatChips(unlockBankroll));
      }
      return t('tableViewOnlyLockedGeneric', 'View only: this tier is locked.');
    }

    function renderTables(tables){
      if (!tableList) return;
      lobbyTables = Array.isArray(tables) ? tables : [];
      if (!tables || tables.length === 0){
        tableList.innerHTML = '<div class="poker-loading">' + t('noOpenTables', 'No open tables') + '</div>';
        return;
      }
      tableList.innerHTML = '';
      tables.forEach(function(tbl){
        var tableId = tbl && typeof tbl.tableId === 'string' ? tbl.tableId : tbl.id;
        var row = document.createElement('div');
        row.className = 'poker-table-row';
        row.dataset.buyIn = String(tbl && tbl.buyIn != null ? tbl.buyIn : '');
        var stakes = tbl.stakes;
        var maxPlayers = tbl.maxPlayers != null ? tbl.maxPlayers : 6;
        var seatCount = tbl.seatCount != null ? tbl.seatCount : 0;
        var tid = document.createElement('span');
        tid.className = 'tid';
        tid.textContent = shortId(tableId);
        var stakesEl = document.createElement('span');
        stakesEl.className = 'stakes';
        stakesEl.textContent = formatStakesUi(stakes);
        var buyInEl = document.createElement('span');
        buyInEl.className = 'buy-in';
        buyInEl.textContent = tbl && tbl.buyIn != null ? formatChips(tbl.buyIn) + ' CH' : '—';
        var seatsEl = document.createElement('span');
        seatsEl.className = 'seats';
        seatsEl.textContent = seatCount + '/' + maxPlayers;
        var statusEl = document.createElement('span');
        statusEl.className = 'status';
        var classification = classifyLobbyTableAccess(tbl);
        var access = classification.access;
        row.dataset.access = access;
        var openBtn = document.createElement('button');
        openBtn.type = 'button';
        openBtn.className = 'poker-btn';
        openBtn.dataset.open = tableId;
        openBtn.dataset.access = access;
        var noteEl = null;
        if (access === 'join'){
          openBtn.className += ' poker-btn--primary';
          openBtn.textContent = t('tableJoin', 'Join');
        } else if (access === 'view'){
          row.className += ' poker-table-row--view-only';
          openBtn.className += ' poker-btn--secondary';
          openBtn.textContent = t('tableWatch', 'Watch');
          noteEl = document.createElement('div');
          noteEl.className = 'poker-table-row__note';
          noteEl.textContent = lobbyViewOnlyNoteText(classification.tier);
        } else {
          row.className += ' poker-table-row--locked';
          openBtn.textContent = t('tableUnavailable', 'Unavailable');
          openBtn.title = t('tableAccessHelp', 'Table access is restricted.');
          openBtn.disabled = true;
        }
        var buyLabel = document.createElement('small');
        buyLabel.textContent = t('buyIn', 'Buy-in');
        buyInEl.prepend(buyLabel);
        var blindsLabel = document.createElement('small');
        blindsLabel.textContent = t('tableBlinds', 'Blinds');
        stakesEl.prepend(blindsLabel);
        var count = seatsEl.textContent;
        seatsEl.setAttribute('role', 'img');
        seatsEl.setAttribute('aria-label', t('tableOccupied', 'Occupied seats') + ' ' + count);
        // Counts only. The lobby snapshot does not assign physical seat positions.
        if (Number.isInteger(maxPlayers) && maxPlayers >= 2 && maxPlayers <= 6){
          for (var i = 0; i < maxPlayers; i++){
            var dot = document.createElement('i');
            dot.className = i < seatCount ? 'occupied' : '';
            dot.setAttribute('aria-hidden', 'true');
            dot.style.left = (50 + 50 * Math.cos(2 * Math.PI * i / maxPlayers)) + '%';
            dot.style.top = (50 + 50 * Math.sin(2 * Math.PI * i / maxPlayers)) + '%';
            seatsEl.appendChild(dot);
          }
        }
        var phase = tbl.status || 'OPEN';
        if (phase === 'OPEN') phase = t('tableOpenStatus', 'Open');
        if (phase === 'POSTING_BLINDS') phase = t('tablePosting', 'Posting blinds');
        statusEl.textContent = phase + (tbl.slowOnly === true ? ' · ' + t('tableSlow', 'Slow') : '');
        row.appendChild(tid);
        row.appendChild(stakesEl);
        row.appendChild(buyInEl);
        row.appendChild(seatsEl);
        row.appendChild(statusEl);
        row.appendChild(openBtn);
        if (noteEl) row.appendChild(noteEl);
        tableList.appendChild(row);
      });
    }



    function storeGuestSession(data, replay){
      if (!data || !data.token || !data.tableId) return false;
      try {
        window.sessionStorage.setItem("poker:guestSession", JSON.stringify({
          token: data.token,
          tableId: data.tableId,
          guestId: data.guestId || data.userId || null,
          nickname: data.nickname || null,
          expiresAt: Date.now() + Math.max(1, Number(data.expiresInSec || 1800)) * 1000,
          replay: replay,
          createPending: true
        }));
        return true;
      } catch (_err){
        return false;
      }
    }

    // A successful HTTP response can trigger a separate WS JOIN. Keep both
    // steps bound to the identity and connection that authorized the request.
    function tableRequestGuard(options){
      var generation = lobbyIdentityGeneration;
      var network = window.PokerLobbyNetwork;
      var epoch = network && network.epoch;
      return function(token){
        return generation === lobbyIdentityGeneration &&
          (!token || (getUserIdFromToken(token) || token) === lobbyIdentity) &&
          (!network || (network.epoch === epoch && (!network.offline || !!(options && options.readOnly))));
      };
    }

    // The lobby still owns the decision while the table document is in flight.
    function cancelLobbyJoin(){
      try { window.sessionStorage.removeItem('poker:joinIntent:v3'); } catch (_err){}
      if (window.PokerLobbyNetwork && window.PokerLobbyNetwork.offline && preload3dInFlight){
        abortPoker3dPreload('offline');
        renderSingleTiers();
      }
    }

    function openRecommendedTable(data, buyIn, createdAt, options){
      // Only a one-use reference travels in the URL. Never persist an access token.
      var view = options && options.view;
      var network = window.PokerLobbyNetwork;
      cancelLobbyJoin();
      if (network && network.onOffline === cancelLobbyJoin && !network.offline &&
          !data.alreadySeated && lobbyOwnerId && Number.isSafeInteger(buyIn) && buyIn > 0){
        var id = generateRequestId();
        try {
          window.sessionStorage.setItem('poker:joinIntent:v3', JSON.stringify({
            id: id, userId: lobbyOwnerId, tableId: data.tableId, buyIn: buyIn, createdAt: createdAt
          }));
        } catch (_err){ id = null; }
        if (id){
          navigateToPokerTable(data.tableId, { seatNo: data.seatNo, joinIntent: id, view: view });
          return;
        }
      }
      navigateToPokerTable(data.tableId, { resumeOnly: true, view: view });
    }

    async function playAsGuest(intent){
      if (guestStarting || lobbyAuthenticated || (window.PokerLobbyNetwork && window.PokerLobbyNetwork.offline)) return;
      var request = {};
      guestStarting = request;
      var isCurrent = tableRequestGuard();
      var navigating = false;
      setError(errorEl, null);
      if (guestPlayBtn) setLoading(guestPlayBtn, true);
      try {
        var res = await fetch(window.ArcadeApi ? window.ArcadeApi.url(GUEST_SESSION_URL) : GUEST_SESSION_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
        var data = {};
        try { data = await res.json(); } catch (_err){}
        if (!res.ok || !data || data.ok !== true || !data.token || !data.tableId){
          throw new Error(data && data.error ? data.error : "guest_session_failed");
        }
        if (guestStarting !== request || lobbyAuthenticated || !isCurrent()) return;
        if (intent && !matchesGuestReplay(intent)) throw new Error('guest_replay_expired');
        if (!storeGuestSession(data, !!intent && intent.measured === true)) throw new Error('guest_storage_failed');
        if (!intent) window.PokerEvents?.('poker_guest_start');
        navigateToPokerTable(data.tableId, { autoJoin: true, guest: true });
        navigating = true;
      } catch (err){
        if (guestStarting !== request || lobbyAuthenticated || !isCurrent()) return;
        window.PokerEvents?.(intent ? 'poker_replay_error' : 'poker_guest_error');
        klog("poker_guest_session_error", { error: err && (err.message || err.code) ? (err.message || err.code) : "unknown" });
        setError(errorEl, t('pokerGuestRetry', 'Could not start a table. Try Play as guest again.'));
      } finally {
        if (!navigating && guestStarting === request){
          guestStarting = false;
          if (guestPlayBtn) setLoading(guestPlayBtn, false);
        }
      }
    }

    async function quickSeat(options){
      if (quickSeatInFlight || !lobbyAuthenticated) return;
      if (resumeTableId()) return resumeCash(options);
      if (selectedQuickBuyIn === null) return;
      setError(errorEl, null);
      var maxPlayers = resolveLobbyMaxPlayers();
      var payload = { maxPlayers: maxPlayers };
      if (selectedQuickBuyIn !== null) payload.buyIn = selectedQuickBuyIn;
      quickSeatInFlight = true;
      var createdAt = Date.now();
      renderQuickTiers();
      var isCurrent = tableRequestGuard();
      try {
        var data = await apiPost(QUICK_SEAT_URL, payload, isCurrent);
        if (!lobbyAuthenticated || !isCurrent()) return;
        if (data && data.ok === true && data.tableId){
          openRecommendedTable(data, payload.buyIn, createdAt, options);
          return;
        }
        setError(errorEl, t('pokerErrNoTableId', 'Table created but no ID returned'));
      } catch (err){
        if (!lobbyAuthenticated || !isCurrent()) return;
        if (handleTierLocked(err) || handleInsufficientChips(err)){
          refreshProgression();
          return;
        }
        if (isAuthError(err)){
          handleAuthExpired({
            authMsg: authMsg,
            content: lobbyContent,
            errorEl: errorEl,
            stopPolling: stopLobbyWs,
            onAuthExpired: function(){ authCheckGeneration += 1; setLobbyIdentity(null); lobbyAuthenticated = false; progressionState = null; selectedQuickBuyIn = null; selectedSingleBuyIn = null; renderQuickTiers(); renderSingleTiers(); showLobbyView('modes'); startAuthWatch(); }
          });
          return;
        }
        if (handleTermsRequired(errorEl, err)) return;
        klog('poker_quick_seat_error', { error: err.message || err.code });
        setError(errorEl, err.message || t('pokerErrJoin', 'Failed to join table'));
      } finally {
        quickSeatInFlight = false;
        renderQuickTiers();
      }
    }

    async function playVsBots(){
      if (singlePlayInFlight || !lobbyAuthenticated) return;
      if (selectedSingleBuyIn === null && !singlePlayRequestId) return;
      var effectiveClass = progressionState && progressionState.pokerAccess && progressionState.pokerAccess.effectiveClass;
      if (effectiveClass === 'RESTRICTED'){
        setError(errorEl, 'Single Player vs bots is unavailable for restricted accounts.');
        return;
      }
      setError(errorEl, null);
      var maxPlayers = 6;
      if (!singlePlayRequestId){
        singlePlayRequestId = 'sp_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 10);
        singlePlayRequestBuyIn = selectedSingleBuyIn;
      }
      var payload = {
        mode: 'single_player',
        maxPlayers: maxPlayers,
        buyIn: singlePlayRequestBuyIn,
        requestId: singlePlayRequestId
      };
      singlePlayInFlight = true;
      var createdAt = Date.now();
      renderSingleTiers();
      var isCurrent = tableRequestGuard();
      try {
        var data = await apiPost(QUICK_SEAT_URL, payload, isCurrent);
        if (!lobbyAuthenticated || !isCurrent()) return;
        if (data && data.ok === true && data.tableId){
          singlePlayRequestId = null;
          openRecommendedTable(data, payload.buyIn, createdAt);
          return;
        }
        setError(errorEl, t('pokerErrNoTableId', 'Table created but no ID returned'));
      } catch (err){
        if (!lobbyAuthenticated || !isCurrent()) return;
        if (handleTierLocked(err) || handleInsufficientChips(err)){
          singlePlayRequestId = null;
          singlePlayRequestBuyIn = null;
          refreshProgression();
          return;
        }
        if (isAuthError(err)){
          handleAuthExpired({
            authMsg: authMsg,
            content: lobbyContent,
            errorEl: errorEl,
            stopPolling: stopLobbyWs,
            onAuthExpired: function(){ authCheckGeneration += 1; lobbyIsAnonymous = false; setLobbyIdentity(null); lobbyAuthenticated = false; progressionState = null; selectedQuickBuyIn = null; selectedSingleBuyIn = null; renderQuickTiers(); renderSingleTiers(); showLobbyView('modes'); startAuthWatch(); }
          });
          return;
        }
        var msg = err && (err.message || err.code);
        if (msg === 'active_table_limit' || msg === 'pending_table_limit'){
          setError(errorEl, msg === 'active_table_limit'
            ? 'Maximum 4 active tables reached across Poker modes. Resume or close an existing table.'
            : 'Maximum 4 pending tables reached. Complete an existing start or wait for cleanup.');
          singlePlayRequestId = null;
          singlePlayRequestBuyIn = null;
          refreshProgression();
        } else if (msg === 'single_player_bot_funding_unavailable'){
          setError(errorEl, 'Bot funding pool temporarily unavailable. Please try again later.');
        } else if (msg === 'invalid_buy_in'){
          setError(errorEl, 'Single Player buy-in exceeds maximum limit of 1,000 CH.');
        } else if (msg === 'single_player_restricted_unavailable' || msg === 'restricted_table_required'){
          setError(errorEl, 'Single Player vs bots is unavailable for restricted accounts.');
        } else if (msg === 'table_closed'){
          setError(errorEl, 'This game session has closed. Please try again.');
          singlePlayRequestId = null;
          refreshProgression();
        } else if (msg === 'single_player_request_expired'){
          setError(errorEl, 'This start request has expired. Start a new game to continue.');
          singlePlayRequestId = null;
          refreshProgression();
        } else if (!handleTermsRequired(errorEl, err)) {
          klog('poker_single_player_error', { error: err.message || err.code });
          setError(errorEl, err.message || t('pokerErrJoin', 'Failed to join table'));
        }
      } finally {
        singlePlayInFlight = false;
        renderSingleTiers();
      }
    }

    function singleResumeTableId(){
      var resumeTables = getSinglePlayerResumeTables();
      if (!resumeTables.length) return '';
      return (singleResumeSelect && !singleResumeSelect.hidden && singleResumeSelect.value)
        ? singleResumeSelect.value
        : resumeTables[0].id;
    }

    async function resumeSinglePlayer(){
      if (singlePlayInFlight || !lobbyAuthenticated) return;
      var targetTableId = singleResumeTableId();
      if (!targetTableId) return;
      var effectiveClass = progressionState && progressionState.pokerAccess && progressionState.pokerAccess.effectiveClass;
      if (effectiveClass === 'RESTRICTED'){
        setError(errorEl, 'Single Player vs bots is unavailable for restricted accounts.');
        return;
      }
      setError(errorEl, null);
      singlePlayInFlight = true;
      renderSingleTiers();
      var isCurrent = tableRequestGuard();
      try {
        var data = await apiPost(QUICK_SEAT_URL, {
          mode: 'single_player',
          tableId: targetTableId
        }, isCurrent);
        if (!lobbyAuthenticated || !isCurrent()) return;
        if (data && data.ok === true && data.tableId === targetTableId){
          navigateToPokerTable(targetTableId, { resumeOnly: true });
          return;
        }
        setError(errorEl, t('pokerErrNoTableId', 'Table created but no ID returned'));
      } catch (err){
        if (!lobbyAuthenticated || !isCurrent()) return;
        if (isAuthError(err)){
          handleAuthExpired({
            authMsg: authMsg,
            content: lobbyContent,
            errorEl: errorEl,
            stopPolling: stopLobbyWs,
            onAuthExpired: function(){ authCheckGeneration += 1; lobbyIsAnonymous = false; setLobbyIdentity(null); lobbyAuthenticated = false; progressionState = null; selectedQuickBuyIn = null; selectedSingleBuyIn = null; renderQuickTiers(); renderSingleTiers(); showLobbyView('modes'); startAuthWatch(); }
          });
          return;
        }
        var msg = err && (err.message || err.code);
        if (msg === 'single_player_restricted_unavailable' || msg === 'restricted_table_required'){
          setError(errorEl, 'Single Player vs bots is unavailable for restricted accounts.');
        } else if (msg === 'single_player_participation_ended' || msg === 'seat_not_found' || msg === 'table_not_found' || msg === 'table_closed'){
          if (progressionState) {
            progressionState.singlePlayerRejoinableTables = (progressionState.singlePlayerRejoinableTables || []).filter(function(tbl){ return tbl.id !== targetTableId; });
            progressionState.singlePlayerRejoinableTableIds = (progressionState.singlePlayerRejoinableTableIds || []).filter(function(id){ return id !== targetTableId; });
          }
          setError(errorEl, msg === 'single_player_participation_ended'
            ? 'Your participation ended when you left. Choose New Game explicitly to play again.'
            : 'Active table no longer available. Refreshing progression…');
          renderSingleTiers();
          refreshProgression();
        } else {
          klog('poker_single_player_resume_error', { error: err.message || err.code });
          setError(errorEl, err.message || t('pokerErrJoin', 'Failed to join table'));
        }
      } finally {
        singlePlayInFlight = false;
        renderSingleTiers();
      }
    }

    // The download takes a while: what the player chose before must still be chosen after it.
    async function startPoker3dAction(readChoice, on3d, onNormal){
      if (preload3dInFlight || singlePlayInFlight || quickSeatInFlight || !canShowPoker3dTile()) return;
      var api = window.PokerTable3D;
      if (!api || typeof api.preload !== 'function'){
        preload3dError = t('poker3dPreloadFailed', 'Could not download 3D table. Try again or use Normal view.');
        renderPoker3dTile();
        return;
      }
      setError(errorEl, null);
      preload3dError = '';
      preload3dProgress = 0;
      preload3dAction = null;
      var choice = JSON.stringify(readChoice());
      var ifUnchanged = function(action){
        if (JSON.stringify(readChoice()) === choice) return action();
        preload3dError = t('poker3dChoiceChanged', 'Your choice has changed. Tap PLAY again.');
        renderPoker3dTile();
      };
      preload3dPendingNormal = function(){ return ifUnchanged(onNormal); };
      var controller = typeof AbortController === 'function'
        ? new AbortController()
        : { signal: { aborted: false }, abort: function(){ this.aborted = true; } };
      preload3dController = controller;
      preload3dInFlight = true;
      renderPoker3dTile();
      var isCurrent = tableRequestGuard();
      try {
        await api.preload({
          signal: controller.signal,
          onProgress: function(ratio){
            if (preload3dController !== controller || (controller.signal && controller.signal.aborted)) return;
            preload3dProgress = Number(ratio) || 0;
            if (poker3dStatus){
              var pct = Math.max(0, Math.min(100, Math.round(preload3dProgress * 100)));
              poker3dStatus.textContent = tf('poker3dDownloading', { percent: pct }, 'Downloading 3D table… {percent}%');
            }
          }
        });
        if (preload3dController !== controller || (controller.signal && controller.signal.aborted)) return;
        preload3dController = null;
        preload3dInFlight = false;
        preload3dPendingNormal = null;
        if (!canShowPoker3dTile() || !isCurrent()){
          renderPoker3dTile();
          return;
        }
        renderPoker3dTile();
        await ifUnchanged(on3d);
      } catch (err){
        if (preload3dController !== controller) return;
        preload3dController = null;
        preload3dInFlight = false;
        var action = preload3dAction;
        preload3dAction = null;
        if ((controller.signal && controller.signal.aborted) || action === 'normal'){
          preload3dPendingNormal = null;
          renderPoker3dTile();
          return;
        }
        klog('poker_3d_preload_error', { error: err && (err.message || err.code) ? (err.message || err.code) : 'unknown' });
        preload3dError = t('poker3dPreloadFailed', 'Could not download 3D table. Try again or use Normal view.');
        renderPoker3dTile();
      }
    }
    async function createTable(){
      setError(errorEl, null);
      var buyInRaw = buyInInput ? buyInInput.value : 100;
      var buyIn = Number(buyInRaw);
      if (!Number.isSafeInteger(buyIn) || buyIn <= 0){
        setError(errorEl, t('pokerErrInvalidBuyIn', 'Invalid buy-in'));
        return;
      }
      var maxPlayers = resolveLobbyMaxPlayers();
      setLoading(createBtn, true);
      var isCurrent = tableRequestGuard();
      try {
        var data = await apiPost(CREATE_URL, { maxPlayers: maxPlayers, buyIn: buyIn }, isCurrent);
        if (!lobbyAuthenticated || !isCurrent()) return;
        if (data.tableId){
          if (createDialog && createDialog.open && typeof createDialog.close === 'function') createDialog.close();
          navigateToPokerTable(data.tableId);
        } else {
          setError(errorEl, t('pokerErrNoTableId', 'Table created but no ID returned'));
        }
      } catch (err){
        if (!lobbyAuthenticated || !isCurrent()) return;
        if (handleTierLocked(err)) return;
        if (handleInsufficientChips(err)) return;
        if (isAuthError(err)){
          handleAuthExpired({
            authMsg: authMsg,
            content: lobbyContent,
            errorEl: errorEl,
            stopPolling: stopLobbyWs,
            onAuthExpired: function(){ authCheckGeneration += 1; setLobbyIdentity(null); lobbyAuthenticated = false; progressionState = null; selectedQuickBuyIn = null; renderQuickTiers(); showLobbyView('modes'); startAuthWatch(); }
          });
          return;
        }
        if (handleTermsRequired(errorEl, err)) return;
        klog('poker_create_error', { error: err.message || err.code });
        setError(errorEl, err.message || t('pokerErrCreateTable', 'Failed to create table'));
      } finally {
        setLoading(createBtn, false);
      }
    }

    function handleClick(e){
      var target = e.target;
      if (target.dataset && target.dataset.open){
        var table = lobbyTables.find(function(item){
          var id = typeof item.tableId === 'string' ? item.tableId : item.id;
          return id === target.dataset.open;
        });
        if (!canViewLobbyTable(table)){
          setError(errorEl, 'This table is not available.');
          return;
        }
        dropPoker3dStart();
        navigateToPokerTable(target.dataset.open);
      }
    }

    if (refreshBtn){
      refreshBtn.addEventListener('click', function(){
        refreshProgression();
        refreshLobby('manual_refresh');
      });
    }
    if (guestPlayBtn){
      guestPlayBtn.addEventListener('click', function(){ playAsGuest(); });
    }
    // A progression refresh can change the selected buy-in during a press.
    function bindPlay(button, selection, play){
      if (!button) return;
      var held;
      function decision(){
        var network = window.PokerLobbyNetwork;
        return JSON.stringify([lobbyIdentityGeneration, network && network.epoch, selection()]);
      }
      button.addEventListener('pointerdown', function(){ held = decision(); });
      button.addEventListener('keydown', function(event){
        if (event.repeat || (event.key !== 'Enter' && event.key !== ' ')) return;
        held = decision();
      });
      button.addEventListener('click', function(){
        var before = held;
        held = null;
        if (before && before !== decision()) return;
        if (button !== poker3dPlayBtn) dropPoker3dStart();
        play();
      });
    }
    bindPlay(quickSeatBtn, function(){ return [resumeTableId(), selectedQuickBuyIn]; }, function(){ quickSeat(); });
    bindPlay(resumeBannerBtn, resumeTableId, function(){ resumeCash(); });
    bindPlay(singleResumeBtn, singleResumeTableId, resumeSinglePlayer);
    bindPlay(singlePlayBtn, function(){
      return [singlePlayRequestId, singlePlayRequestId ? singlePlayRequestBuyIn : selectedSingleBuyIn];
    }, function(){ playVsBots(); });
    var poker3dPlayChoice = function(){
      // Access can be withdrawn while the scene is downloading; returning to a seat does not need it.
      return [resumeTableId(), selectedQuickBuyIn, !!resumeTableId() || resolveQuickSeatState().accessReady];
    };
    bindPlay(poker3dPlayBtn, poker3dPlayChoice, function(){
      if (resumeTableId()){
        return startPoker3dAction(
          poker3dPlayChoice,
          function(){ return resumeCash({ view: '3d' }); },
          function(){ return resumeCash({ view: '2d' }); }
        );
      }
      return startPoker3dAction(
        poker3dPlayChoice,
        function(){ return quickSeat({ view: '3d' }); },
        function(){ return quickSeat({ view: '2d' }); }
      );
    });
    if (poker3dNormalFallbackBtn){
      poker3dNormalFallbackBtn.addEventListener('click', function(){
        if (!preload3dPendingNormal || quickSeatInFlight) return;
        var fallback = preload3dPendingNormal;
        preload3dAction = 'normal';
        preload3dPendingNormal = null;
        if (preload3dController){
          try { preload3dController.abort(); } catch (_err){}
          preload3dController = null;
        }
        preload3dInFlight = false;
        preload3dError = '';
        renderPoker3dTile();
        if (typeof fallback === 'function') fallback();
      });
    }
    bindPlay(createBtn, function(){ return [buyInInput && buyInInput.value, resolveLobbyMaxPlayers()]; }, createTable);
    if (tableList){
      tableList.addEventListener('click', handleClick);
    }
    if (signInBtn){
      signInBtn.addEventListener('click', openSignIn);
    }
    if (singleSignInBtn){
      singleSignInBtn.addEventListener('click', openSignIn);
    }
    if (welcomeBonusClaimBtn){
      welcomeBonusClaimBtn.addEventListener('click', claimWelcomeBonus);
    }
    // #797 Sit & Go card; the summary comes from the lobby WS, or HTTP while no WS summary arrives.
    if (window.PokerSitGo){
      sitgoLobby = window.PokerSitGo.mountLobbyCard(document.getElementById('pokerSitGoCard'), {
        isSignedIn: function(){ return lobbyAuthenticated; },
        isPreloadBusy: function(){ return preload3dInFlight; },
        onIdentityMismatch: function(){
          // Discard the old WS and reload identity without replaying the click.
          lobbyAuthenticated = false;
          setLobbyIdentity(null);
          startAuthWatch();
        },
        onSignIn: openSignIn
      });
      window.PokerSitGo.startPolling(15000);
      window.PokerSitGo.enableLobbyResults();
      var sitgoNoticeKey = '';
      window.PokerSitGo.subscribe(function(summary){
        var next = window.PokerSitGo.nextOffer(summary);
        var me = summary && summary.me;
        var left = next ? window.PokerSitGo.msUntil(next.slotAt) : NaN;
        var key = [next && next.slotAt, left > 0 && left <= 60000, next && next.paused, next && next.registrationOpen, me && me.registeredSlotAt,
          me && me.activeTournament && me.activeTournament.tableId, me && me.lastResult && me.lastResult.tournamentId, me && me.lastResult && me.lastResult.settled].join('|');
        if (key === sitgoNoticeKey) return;
        sitgoNoticeKey = key;
        renderNotices();
      });
      if (window.location.hash === '#sitgo'){
        showLobbyView('modes');
        var sitgoCard = document.getElementById('pokerSitGoCard');
        if (sitgoCard) setTimeout(function(){ sitgoCard.scrollIntoView({ block: 'center' }); }, 300);
      }
    }

    if (window.SupabaseAuth && typeof window.SupabaseAuth.onAuthChange === 'function'){
      // beforeunload can be cancelled or precede a slow navigation. Keep observing
      // account changes until the document and its auth bridge are discarded.
      window.SupabaseAuth.onAuthChange(function(_event, user){
        authCheckGeneration += 1;
        lobbyAuthenticated = !!user;
        lobbyIsAnonymous = !!(user && user.is_anonymous);
        var ownerId = user && user.id ? user.id : null;
        setLobbyIdentity(ownerId, ownerId);
        renderQuickTiers();
        renderSingleTiers();
        if (authMsg) authMsg.hidden = !!user;
        if (lobbyContent) lobbyContent.hidden = !user;
        // Read the session after the Supabase auth callback releases its lock.
        setTimeout(function(){ refreshLobby('auth_change'); }, 0);
      });
    }

    window.addEventListener('pagehide', function(){ abortPoker3dPreload('pagehide'); }); // xp-lifecycle-allow:poker-lobby-3d(2027-01-01)
    window.addEventListener('beforeunload', function(){ abortPoker3dPreload('beforeunload'); }); // xp-lifecycle-allow:poker-lobby-3d-unload(2027-01-01)

    window.addEventListener('beforeunload', stopAuthWatch); // xp-lifecycle-allow:poker-lobby(2026-01-01)
    window.addEventListener('beforeunload', stopLobbyWs); // xp-lifecycle-allow:poker-lobby-ws(2026-01-01)
    document.addEventListener('visibilitychange', handleLobbyVisibilityChange); // xp-lifecycle-allow:poker-lobby-visibility(2027-01-01)
    window.addEventListener('focus', function(){
      if (dailyPending || welcomePending || missionPending || rescuePending) return;
      refreshMissions();
      if (progressionState?.balance < rescueTarget) refreshRescue();
      refreshWelcomeBonusBanner(true);
    }); // xp-lifecycle-allow:poker-lobby-daily(2027-01-01)
    window.addEventListener('beforeunload', function(){ clearTimeout(rescueTimer); clearTimeout(missionTimer); clearTimeout(dailyResetTimer); if (window.ArcadeRewardFx && typeof window.ArcadeRewardFx.cleanup === 'function') window.ArcadeRewardFx.cleanup(); }); // xp-lifecycle-allow:poker-lobby-daily(2027-01-01)
    document.addEventListener('chips:tx-complete', function(){
      if (!dailyPending && !welcomePending){
        invalidateBonusCampaigns();
        refreshWelcomeBonusBanner();
      }
      refreshProgression();
    });

    document.addEventListener('profile:welcome-pending', function(event){
      var detail = event && event.detail;
      if (!lobbyAuthenticated || !detail || !detail.userId || detail.userId !== lobbyIdentity) return;
      welcomeOnboardingPending = !!detail.pending;
      if (!welcomeOnboardingPending) resumeDeferredRescue();
      if (welcomeOnboardingPending){
        welcomeStatusMode = 'pending';
        setWelcomeBonusBannerVisible(false);
        showWelcomeStatus(t('welcomeBonusPending', 'Checking your Welcome Bonus…'));
        updateBonusDot();
      } else if (welcomeStatusMode === 'pending'){
        welcomeStatusMode = '';
        showWelcomeStatus('');
      }
    });

    document.addEventListener('profile:terms-accepted', async function(event){
      var detail = event && event.detail;
      if (!lobbyAuthenticated || !detail || !detail.userId || detail.userId !== lobbyIdentity) return;
      var identity = lobbyIdentityGeneration;
      var welcome = detail.welcome && typeof detail.welcome === 'object' ? detail.welcome : { outcome: 'not_eligible' };
      welcomeOnboardingPending = false;
      resumeDeferredRescue();
      invalidateBonusCampaigns();
      if (welcome.outcome === 'granted' && Number.isSafeInteger(welcome.amount) && welcome.amount > 0){
        setWelcomeBonusBannerVisible(false);
        if (Number.isSafeInteger(welcome.balance) && welcome.balance >= 0){
          if (progressionState && typeof progressionState === 'object') progressionState.balance = welcome.balance;
          if (progressToggle) renderMobileProgress(Object.assign({}, progressionState || {}, { balance: welcome.balance }));
          if (window.UserUiState && typeof window.UserUiState.publish === 'function'){
            var uiContext = typeof window.UserUiState.getActiveContext === 'function' ? window.UserUiState.getActiveContext() : null;
            if (uiContext && uiContext.userId === detail.userId){
              window.UserUiState.publish(uiContext.userId, 'chips', { balance: welcome.balance }, Date.now());
            }
          }
        }
        if (claimWelcomeConfirmedOnce(detail.userId)){
          welcomeStatusMode = 'granted';
          showWelcomeStatus(tf('welcomeBonusAutoGranted', { amount: formatChips(welcome.amount) }, 'Welcome Bonus: +{amount} CH added to your account.'));
        }
        refreshProgression();
        if (window.ChipsClient && typeof window.ChipsClient.fetchBalance === 'function'){
          window.ChipsClient.fetchBalance().catch(function(){});
        }
        await refreshWelcomeBonusBanner(true, true);
        return;
      }
      if (welcome.outcome === 'pending_recovery' || welcome.outcome === 'unknown'){
        welcomeStatusMode = 'recovery';
        var payload = await refreshWelcomeBonusBanner(true, true);
        if (identity !== lobbyIdentityGeneration || !lobbyAuthenticated) return;
        var status = payload && window.ChipsClient && typeof window.ChipsClient.fetchWelcomeBonusStatus === 'function'
          ? await window.ChipsClient.fetchWelcomeBonusStatus(payload)
          : null;
        if (identity !== lobbyIdentityGeneration || !lobbyAuthenticated) return;
        if (!status || !status.eligible || status.alreadyClaimed){
          welcomeStatusMode = '';
          showWelcomeStatus('');
          refreshProgression();
          if (window.ChipsClient && typeof window.ChipsClient.fetchBalance === 'function'){
            window.ChipsClient.fetchBalance().catch(function(){});
          }
        }
        return;
      }
      if (welcomeStatusMode === 'pending' || welcomeStatusMode === 'recovery'){
        welcomeStatusMode = '';
        showWelcomeStatus('');
      }
      await refreshWelcomeBonusBanner(true, true);
      if (identity === lobbyIdentityGeneration && lobbyAuthenticated && welcome.outcome === 'already_claimed'){
        refreshProgression();
        if (window.ChipsClient && typeof window.ChipsClient.fetchBalance === 'function'){
          window.ChipsClient.fetchBalance().catch(function(){});
        }
      }
    });

    if (window.PokerTable3D && typeof window.PokerTable3D.onChange === 'function'){
      window.PokerTable3D.onChange(function(){ renderPoker3dTile(); });
    }
    checkAuth().then(function(authed){
      if (authed) requestLiveLobbySnapshot('initial');
    });
  }

  // ========== INIT ==========
  function init(){
    initLobby();
  }

  if (document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
