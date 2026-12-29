(function(){
  if (typeof window === 'undefined') return;

  var BALANCE_URL = '/.netlify/functions/chips-balance';
  var LEDGER_URL = '/.netlify/functions/chips-ledger';
  var TX_URL = '/.netlify/functions/chips-tx';
  var RESCUE_URL = '/.netlify/functions/poker-rescue';
  var MISSIONS_URL = '/.netlify/functions/poker-missions';
  var BONUS_CAMPAIGNS_URL = '/.netlify/functions/bonus-campaigns';
  var AUTH_CACHE_MS = 60000;

  var state = { token: null, checkedAt: 0, tokenPromise: null, authGeneration: 0 };
  var rawPokerInFlight = {};
  var chipsMutationSeq = 0;

  function clearAuthCache(){
    state.authGeneration += 1;
    state.token = null;
    state.checkedAt = 0;
    state.tokenPromise = null;
    rawPokerInFlight = {};
  }

  function toNumber(value){
    var num = Number(value);
    return Number.isFinite(num) ? num : null;
  }

  function parseLedgerAmount(value){
    if (value === null || value === undefined) return null;
    var normalized = value;
    if (typeof value === 'string'){ normalized = value.trim(); }
    if (normalized === '') return null;
    var num = Number(normalized);
    if (!Number.isFinite(num)) return null;
    if (Math.trunc(num) !== num) return null;
    if (num === 0) return null;
    if (Math.abs(num) > Number.MAX_SAFE_INTEGER) return null;
    return num;
  }

  function normalizeTimestampToIso(value){
    if (!value) return null;
    if (value instanceof Date){
      if (Number.isNaN(value.getTime())) return null;
      return value.toISOString();
    }
    if (typeof value !== 'string') return null;
    var normalized = value.trim();
    if (!normalized) return null;
    var spaceIndex = normalized.indexOf(' ');
    if (spaceIndex !== -1){
      normalized = normalized.slice(0, spaceIndex) + 'T' + normalized.slice(spaceIndex + 1);
    }
    normalized = normalized.replace(/([+-]\d{2})(\d{2})$/, '$1:$2');
    normalized = normalized.replace(/\+00$/, 'Z');
    if (!/[Zz]|[+-]\d{2}:?\d{2}$/.test(normalized)){
      normalized += 'Z';
    }
    var parsed = new Date(normalized);
    if (Number.isNaN(parsed.getTime())) return null;
    return parsed.toISOString();
  }

  function klog(kind, data){
    try {
      if (window.KLog && typeof window.KLog.log === 'function'){
        window.KLog.log(kind, data || {});
        return;
      }
    } catch (_err){}

    if (window && window.XP_DIAG && typeof console !== 'undefined' && console && typeof console.debug === 'function'){
      try { console.debug('[chips]', kind, data || {}); } catch (_err2){}
    }
  }

  function getSupabaseClient(){
    if (!window) return null;
    var client = window.supabaseClient;
    if (client && client.auth) return client;
    return null;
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

  function emit(name, detail){
    if (typeof document === 'undefined' || !document || typeof document.dispatchEvent !== 'function') return;
    try {
      document.dispatchEvent(new CustomEvent(name, { detail: detail }));
    } catch (_err){}
  }

  async function fetchAuthToken(force){
    var now = Date.now();
    if (!force && state.token && (now - state.checkedAt) < AUTH_CACHE_MS){
      return state.token;
    }

    if (!force && state.tokenPromise){
      return state.tokenPromise;
    }

    var authGeneration = state.authGeneration;
    var tokenPromise = (async function(){
      try {
        var token = null;
        var bridge = getAuthBridge();
        var getter = bridge && typeof bridge.getAccessToken === 'function' ? bridge.getAccessToken : null;
        if (getter){
          token = await getter();
          klog('chips:auth_bridge', { hasToken: !!token });
        }

        if (!token){
          var client = getSupabaseClient();
          if (client && client.auth && typeof client.auth.getSession === 'function'){
            var res = await client.auth.getSession();
            var session = res && res.data ? res.data.session : null;
            token = session && session.access_token ? session.access_token : null;
            klog('chips:auth_client', { hasToken: !!token });
          }
        }

        if (authGeneration !== state.authGeneration) return null;
        state.token = token || null;
        state.checkedAt = Date.now();
        return state.token;
      } catch (_err){
        if (authGeneration !== state.authGeneration) return null;
        state.token = null;
        state.checkedAt = Date.now();
        return null;
      }
    })();
    state.tokenPromise = tokenPromise;
    tokenPromise.then(function(){
      if (authGeneration === state.authGeneration && state.tokenPromise === tokenPromise) state.tokenPromise = null;
    });

    return state.tokenPromise;
  }

  function decodeJwtSub(token){
    if (typeof token !== 'string') return null;
    var parts = token.split('.');
    if (parts.length < 2) return null;
    try {
      var b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      while (b64.length % 4) b64 += '=';
      var jsonStr = null;
      if (typeof atob === 'function'){
        jsonStr = atob(b64);
      } else if (typeof window !== 'undefined' && typeof window.atob === 'function'){
        jsonStr = window.atob(b64);
      } else if (typeof Buffer !== 'undefined'){
        jsonStr = Buffer.from(b64, 'base64').toString('utf8');
      }
      if (!jsonStr) return null;
      var payload = JSON.parse(jsonStr);
      return (payload && payload.sub != null && String(payload.sub).trim()) ? String(payload.sub).trim() : null;
    } catch (_err){
      return null;
    }
  }

  function getActiveContextUserId(){
    try {
      var ui = window.UserUiState;
      var context = ui && typeof ui.getActiveContext === 'function' ? ui.getActiveContext() : null;
      return context && context.userId ? String(context.userId).trim() : null;
    } catch (_err){
      return null;
    }
  }

  async function authedFetch(url, options, expectedUserId, epoch, reward){
    if (expectedUserId === undefined){
      expectedUserId = getActiveContextUserId();
    }
    var startGen = state.authGeneration;
    var token = await fetchAuthToken();
    if (!token && state.authGeneration !== startGen && expectedUserId){
      token = await fetchAuthToken();
    }
    if (!token){
      var err = new Error('not_authenticated');
      err.code = 'not_authenticated';
      throw err;
    }
    if (expectedUserId && decodeJwtSub(token) !== expectedUserId){
      var subErr = new Error('not_authenticated');
      subErr.code = 'not_authenticated';
      throw subErr;
    }

    var opts = options || {};
    var headers = Object.assign({}, opts.headers || {});
    headers.Authorization = headers.Authorization || ('Bearer ' + token);
    if (opts.body && !headers['Content-Type'] && !headers['content-type']){
      headers['Content-Type'] = 'application/json';
    }

    if (reward) checkRewardOwner(reward);
    // An automatic rescue can lose foreground visibility while awaiting a token or a 401 refresh.
    if (reward && url === RESCUE_URL && document.hidden) throw new Error('lobby_hidden');
    var network = window.PokerLobbyNetwork;
    if (network && opts.method === 'POST' && (network.offline || network.epoch !== epoch)) throw new Error('network_error');
    return fetch(window.ArcadeApi ? window.ArcadeApi.url(url) : url, Object.assign({}, opts, { headers: headers }));
  }

  async function parseResponse(res){
    var body = {};
    try {
      body = await res.json();
    } catch (_err){}
    var payload = { status: res.status, ok: res.ok, data: body || {} };
    if (res.status === 404){ payload.disabled = true; }
    if (res.ok){ return payload; }

    var err = new Error(payload.data && payload.data.error ? String(payload.data.error) : 'request_failed');
    err.status = res.status;
    err.code = payload.data && payload.data.error ? payload.data.error : 'request_failed';
    err.payload = payload.data;
    throw err;
  }

  async function authedFetchWithRetry(url, options, expectedUserId, epoch, reward){
    // Retain the original decision across token refresh and the single 401 retry.
    if (epoch === undefined && window.PokerLobbyNetwork) epoch = window.PokerLobbyNetwork.epoch;
    if (expectedUserId === undefined){
      expectedUserId = getActiveContextUserId();
    }
    try {
      var res = await authedFetch(url, options, expectedUserId, epoch, reward);
      return await parseResponse(res);
    } catch (err){
      if (err && err.status === 401){
        try { await fetchAuthToken(true); } catch (_err){}
        var retryRes = await authedFetch(url, options, expectedUserId, epoch, reward);
        return await parseResponse(retryRes);
      }
      throw err;
    }
  }

  async function fetchPokerProjection(expectedUserId){
    var owner = typeof expectedUserId === 'string' && expectedUserId ? expectedUserId : undefined;
    if (!owner && window.ProfileClient && typeof window.ProfileClient.getMe === 'function'){
      var profile = await window.ProfileClient.getMe(true, { includePoker: true });
      return profile.poker;
    }
    var key = state.authGeneration + ':' + (owner || '');
    if (rawPokerInFlight[key]){
      return rawPokerInFlight[key];
    }
    var promise = (async function(){
      try {
        var payload = await authedFetchWithRetry('/.netlify/functions/profile-me?includePoker=1', { method: 'GET' }, owner);
        return payload.data && payload.data.poker;
      } finally {
        if (rawPokerInFlight[key] === promise){
          delete rawPokerInFlight[key];
        }
      }
    })();
    rawPokerInFlight[key] = promise;
    return promise;
  }

  function publishChipsSlice(balance, uiContext, confirmedAt){
    var ui = window.UserUiState;
    var context = uiContext !== undefined ? uiContext : (ui && typeof ui.getActiveContext === 'function' ? ui.getActiveContext() : null);
    var contextIsCurrent = !context
      || !ui
      || typeof ui.isCurrent !== 'function'
      || ui.isCurrent(context.userId, context.generation);
    if (!contextIsCurrent) return false;

    if (Number.isSafeInteger(balance) && balance >= 0){
      if (context && ui && typeof ui.publish === 'function'){
        var published = ui.publish(context.userId, 'chips', { balance: balance }, confirmedAt != null ? confirmedAt : Date.now());
        if (published === null && confirmedAt != null) return false;
      }
      return true;
    }
    return false;
  }

  async function fetchBalance(expectedUserId){
    var ui = window.UserUiState;
    var uiContext = ui && typeof ui.getActiveContext === 'function' ? ui.getActiveContext() : null;
    // The live table has its own identity lifecycle, without UserUiState.
    var owner = typeof expectedUserId === 'string' && expectedUserId ? expectedUserId : undefined;
    if (owner && uiContext && owner !== uiContext.userId){
      var mismatch = new Error('not_authenticated');
      mismatch.code = 'not_authenticated';
      throw mismatch;
    }
    var readStartedAt = Date.now();
    var readSeq = chipsMutationSeq;
    var payload = await authedFetchWithRetry(BALANCE_URL, { method: 'GET' }, owner);
    if (payload && payload.data){
      var parsed = toNumber(payload.data.balance);
      if (parsed != null){ payload.data.balance = parsed; }
    }
    var contextIsCurrent = !uiContext
      || !ui
      || typeof ui.isCurrent !== 'function'
      || ui.isCurrent(uiContext.userId, uiContext.generation);
    if (!contextIsCurrent) return null;
    var balance = payload && payload.data ? payload.data.balance : null;
    var uiAppliedAt = ui && typeof ui.getAppliedAt === 'function' ? Number(ui.getAppliedAt('chips')) : 0;
    if (chipsMutationSeq === readSeq && !(Number.isFinite(uiAppliedAt) && uiAppliedAt > readStartedAt)){
      if (publishChipsSlice(balance, uiContext, readStartedAt) || !Number.isSafeInteger(balance) || balance < 0){
        emit('chips:balance', payload.data);
      }
    }
    return payload.data;
  }

  async function fetchTopbarSnapshot(){
    // Without ProfileClient, topbar uses the separate fetchBalance + fetchPokerProjection path.
    if (!window.ProfileClient || typeof window.ProfileClient.getMe !== 'function') return null;
    var ui = window.UserUiState;
    var uiContext = ui && typeof ui.getActiveContext === 'function' ? ui.getActiveContext() : null;
    var readStartedAt = Date.now();
    var readSeq = chipsMutationSeq;
    var profile = await window.ProfileClient.getMe(false, { includePoker: true });
    var contextIsCurrent = !uiContext
      || !ui
      || typeof ui.isCurrent !== 'function'
      || ui.isCurrent(uiContext.userId, uiContext.generation);
    if (!contextIsCurrent) return null;

    var raw = profile && profile.balance != null ? toNumber(profile.balance) : null;
    var validBalance = raw != null && Number.isSafeInteger(raw) && raw >= 0 ? raw : null;
    var poker = profile && profile.poker !== undefined ? profile.poker : null;
    var uiAppliedAt = ui && typeof ui.getAppliedAt === 'function' ? Number(ui.getAppliedAt('chips')) : 0;
    if (chipsMutationSeq !== readSeq || (Number.isFinite(uiAppliedAt) && uiAppliedAt > readStartedAt)){
      var cached = ui && typeof ui.readActiveSlice === 'function' ? ui.readActiveSlice('chips') : null;
      var latestBalance = cached && Number.isSafeInteger(cached.balance) && cached.balance >= 0 ? cached.balance : validBalance;
      return {
        balance: latestBalance,
        poker: poker
      };
    }
    if (validBalance != null){
      if (publishChipsSlice(validBalance, uiContext, readStartedAt)){
        emit('chips:balance', { balance: validBalance });
      }
    }
    return {
      balance: validBalance,
      poker: poker
    };
  }

  async function fetchLedger(options){
    var params = [];
    if (options && Number.isInteger(options.page) && options.page > 0){
      params.push('page=' + encodeURIComponent(options.page));
    }
    if (options && typeof options.cursor === 'string' && options.cursor){
      params.push('cursor=' + encodeURIComponent(options.cursor));
    }
    if (options && Number.isInteger(options.limit)){
      params.push('limit=' + encodeURIComponent(options.limit));
    }
    var url = params.length ? (LEDGER_URL + '?' + params.join('&')) : LEDGER_URL;
    try {
      var payload = await authedFetchWithRetry(url, { method: 'GET' });
      var items = payload && payload.data
        ? (Array.isArray(payload.data.items)
          ? payload.data.items
          : (Array.isArray(payload.data.entries) ? payload.data.entries : null))
        : null;
      if (payload && payload.data && items){
        var loggedInvalidAmount = false;
        var loggedInvalidSeq = false;
        for (var i = 0; i < items.length; i++){
          var entry = items[i];
          if (entry){
            var rawAmount = entry && Object.prototype.hasOwnProperty.call(entry, 'amount') ? entry.amount : null;
            var parsedAmount = parseLedgerAmount(rawAmount);
            entry.amount = parsedAmount;
            if (!loggedInvalidAmount && rawAmount != null && parsedAmount == null){
              loggedInvalidAmount = true;
              klog('chips:ledger_invalid_amount', {
                entry_seq: entry.entry_seq,
                raw_amount: entry && entry.raw_amount != null ? entry.raw_amount : rawAmount,
                tx_type: entry.tx_type,
              });
            }
            var hasValidSeq = Number.isInteger(entry.entry_seq) && entry.entry_seq > 0;
            if (!loggedInvalidSeq && !hasValidSeq){
              loggedInvalidSeq = true;
              klog('chips:ledger_invalid_entry_seq', { raw_entry_seq: entry.entry_seq, tx_type: entry.tx_type });
            }
            entry.display_created_at = normalizeTimestampToIso(entry.display_created_at);
            entry.created_at = normalizeTimestampToIso(entry.created_at);
            entry.tx_created_at = normalizeTimestampToIso(entry.tx_created_at);
          }
        }
      }
      if (payload && payload.data && items){
        payload.data.items = items;
        payload.data.entries = items;
      }
      emit('chips:ledger', payload.data);
      return payload.data;
    } catch (err){
      if (err && err.status === 404){
        var empty = { items: [], entries: [], nextCursor: null };
        emit('chips:ledger', empty);
        return empty;
      }
      throw err;
    }
  }

  async function postTransaction(input){
    var payload = await authedFetchWithRetry(TX_URL, { method: 'POST', body: JSON.stringify(input || {}) });
    emit('chips:tx-complete', payload.data);
    return payload.data;
  }

  function findWelcomeCampaign(payload){
    var items = payload && Array.isArray(payload.items) ? payload.items : [];
    for (var i = 0; i < items.length; i += 1){
      var item = items[i];
      if (!item || !item.eligible || item.alreadyClaimed) continue;
      if (item.campaignType === 'welcome' || /^welcome(?:-|_|$)/i.test(item.code || '')) return item;
    }
    return null;
  }

  async function fetchWelcomeBonusStatus(campaigns, expectedUserId){
    campaigns = campaigns || await fetchBonusCampaigns(null, expectedUserId);
    var welcome = findWelcomeCampaign(campaigns);
    if (!welcome){
      return { eligible: false, alreadyClaimed: false, amount: null, reason: 'not_available', code: null };
    }
    return welcome;
  }

  async function claimWelcomeBonus(expectedUserId){
    if (expectedUserId === undefined){
      expectedUserId = getActiveContextUserId();
    }
    // A claim writes CH: never start it without knowing which account it is for.
    if (!expectedUserId){
      var noUserErr = new Error('not_authenticated');
      noUserErr.code = 'not_authenticated';
      throw noUserErr;
    }
    var owner = rewardOwner(expectedUserId);
    var epoch = window.PokerLobbyNetwork && window.PokerLobbyNetwork.epoch;
    var status = await fetchWelcomeBonusStatus(null, expectedUserId);
    checkRewardOwner(owner);
    if (!status || !status.code) return status;
    return claimBonusCampaign(status.code, expectedUserId, epoch);
  }

  async function fetchBonusCampaigns(options, expectedUserId){
    var url = BONUS_CAMPAIGNS_URL + (options && options.includeDailyStatus ? '?includeDailyStatus=1' : '');
    var payload = await authedFetchWithRetry(url, { method: 'GET' }, expectedUserId);
    return payload.data;
  }

  function rewardOwner(expectedUserId){
    var ui = window.UserUiState?.getActiveContext?.();
    var identity = window.SupabaseAuth?.getIdentity?.();
    var userId = expectedUserId || ui?.userId || identity?.userId;
    if (!userId) throw new Error('not_authenticated');
    return { userId: userId, ui: ui, identity: identity, generation: state.authGeneration };
  }

  // Check before every POST (including a 401 retry) and before publishing the receipt.
  // A token refresh clears the token cache without changing the authenticated owner.
  function checkRewardOwner(owner){
    var ui = window.UserUiState?.getActiveContext?.();
    var identity = window.SupabaseAuth?.getIdentity?.();
    if (owner.identity !== identity || (identity && identity.userId !== owner.userId) ||
        (!identity && owner.generation !== state.authGeneration) ||
        owner.ui?.generation !== ui?.generation || owner.ui?.userId !== ui?.userId ||
        (ui && ui.userId !== owner.userId)) throw new Error('account_changed');
  }

  async function claimReward(url, input, userId, epoch){
    var owner = rewardOwner(userId);
    var payload = await authedFetchWithRetry(url, {
      method: 'POST', body: JSON.stringify(input)
    }, owner.userId, epoch, owner);
    checkRewardOwner(owner);
    if (url === BONUS_CAMPAIGNS_URL && payload.data.claimed) window.PokerEvents?.('poker_bonus_claim');
    return publishReward(payload, owner.ui);
  }

  function claimBonusCampaign(code, expectedUserId, epoch){
    return claimReward(BONUS_CAMPAIGNS_URL, { code: code }, expectedUserId, epoch);
  }

  async function fetchPokerRescue(userId){
    return (await authedFetchWithRetry(RESCUE_URL, { method: 'GET' }, userId)).data;
  }

  async function claimPokerRescue(offerId, userId){
    if (!userId) throw new Error('not_authenticated');
    return claimReward(RESCUE_URL, { offerId: offerId }, userId);
  }

  async function fetchPokerMissions(userId){
    return (await authedFetchWithRetry(MISSIONS_URL, { method: 'GET' }, userId)).data;
  }

  async function claimPokerMission(slot, userId){
    if (!userId) throw new Error('not_authenticated');
    return claimReward(MISSIONS_URL, { slot: slot }, userId);
  }

  function publishReward(payload, uiContext){
    if (payload.data.claimed){
      var balance = payload.data.account && payload.data.account.balance != null
        ? toNumber(payload.data.account.balance)
        : null;
      chipsMutationSeq += 1;
      if (window.ProfileClient && typeof window.ProfileClient.invalidate === 'function'){
        window.ProfileClient.invalidate();
      }
      if (balance != null && Number.isSafeInteger(balance) && balance >= 0){
        payload.data.account.balance = balance;
        publishChipsSlice(balance, uiContext);
        emit('chips:balance', { balance: balance });
      }
      emit('chips:tx-complete', payload.data);
    }
    return payload.data;
  }

  async function fetchState(options){
    var limit = options && Number.isInteger(options.limit) ? options.limit : 10;
    var balance = await fetchBalance();
    var ledger = await fetchLedger({ limit: limit });
    var state = { balance: balance, ledger: ledger };
    emit('chips:state', state);
    return state;
  }

  window.ChipsClient = {
    fetchTopbarSnapshot: fetchTopbarSnapshot,
    fetchPokerProjection: fetchPokerProjection,
    fetchBalance: fetchBalance,
    fetchLedger: fetchLedger,
    postTransaction: postTransaction,
    fetchWelcomeBonusStatus: fetchWelcomeBonusStatus,
    claimWelcomeBonus: claimWelcomeBonus,
    fetchPokerRescue: fetchPokerRescue,
    claimPokerRescue: claimPokerRescue,
    fetchPokerMissions: fetchPokerMissions,
    claimPokerMission: claimPokerMission,
    fetchBonusCampaigns: fetchBonusCampaigns,
    claimBonusCampaign: claimBonusCampaign,
    fetchState: fetchState,
    clearAuthCache: clearAuthCache,
    refreshAuth: function(){ return fetchAuthToken(true); }
  };
})();
