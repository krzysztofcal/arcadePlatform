(function(){
  if (typeof window === 'undefined') return;

  var DEFAULT_MINT_URL = '/.netlify/functions/ws-mint-token';
  var COMMAND_TIMEOUT_MS = 12000;
  var DEFAULT_HEARTBEAT_MS = 15000;
  var MIN_HEARTBEAT_MS = 1000;
  var MAX_HEARTBEAT_MS = 60000;
  var DEFAULT_RECONNECT_BASE_MS = 500;
  var DEFAULT_RECONNECT_MAX_MS = 15000;
  var SESSION_REBOUND_CLOSE_CODE = 4001;

  function klog(kind, data){
    try {
      if (window.KLog && typeof window.KLog.log === 'function') window.KLog.log(kind, data || {});
    } catch (_err){}
  }

  function buildRequestId(){
    var rand = Math.random().toString(16).slice(2, 10);
    return 'ws_' + Date.now().toString(16) + '_' + rand;
  }

  function nonEmptyString(value){
    return typeof value === 'string' && value.trim() ? value.trim() : null;
  }

  function resolveWsUrl(){
    var buildInfo = window.BUILD_INFO && typeof window.BUILD_INFO === 'object' ? window.BUILD_INFO : null;
    var defaultUrl = nonEmptyString(window.__POKER_WS_URL)
      || nonEmptyString(window.__POKER_WS_ENDPOINT)
      || nonEmptyString(buildInfo && buildInfo.pokerWsUrl)
      || 'wss://ws.kcswh.pl/ws';
    var previewUrl = nonEmptyString(buildInfo && buildInfo.pokerWsPreviewUrl);

    if (buildInfo && (buildInfo.isPreview === true || buildInfo.stageParent === true) && previewUrl) {
      return previewUrl;
    }

    return defaultUrl;
  }

  function safeErrorCode(err){ return err && (err.code || err.message) ? (err.code || err.message) : 'unknown_error'; }
  function createError(code, message, details){
    var e = new Error(message || code || 'ws_error');
    e.code = code || 'ws_error';
    var source = details && typeof details === 'object' ? details : null;
    ['buyIn', 'requiredBankroll', 'balance'].forEach(function(key){
      var value = source ? Number(source[key]) : NaN;
      if (Number.isSafeInteger(value) && value >= 0) e[key] = value;
    });
    return e;
  }
  function sanitizeText(value){
    if (value == null) return null;
    var text = String(value);
    if (!text) return null;
    return text.length > 240 ? text.slice(0, 240) : text;
  }
  function resolveBoundedHeartbeatMs(value, fallbackMs){
    var fallback = Number.isFinite(Number(fallbackMs)) && Number(fallbackMs) > 0
      ? Math.trunc(Number(fallbackMs))
      : DEFAULT_HEARTBEAT_MS;
    var parsed = Number(value);
    if (!Number.isFinite(parsed) || parsed <= 0) return fallback;
    var normalized = Math.trunc(parsed);
    if (normalized < MIN_HEARTBEAT_MS) return MIN_HEARTBEAT_MS;
    if (normalized > MAX_HEARTBEAT_MS) return MAX_HEARTBEAT_MS;
    return normalized;
  }
  function safeReadyState(socket){
    return socket && typeof socket.readyState === 'number' ? socket.readyState : null;
  }
  function summarizeFrame(type, payload, requestId, roomId, tableId){
    var summary = {
      type: typeof type === 'string' ? type : null,
      requestId: requestId || null,
      roomId: roomId || null,
      tableId: tableId || null
    };
    if (payload && typeof payload === 'object' && !Array.isArray(payload)){
      var keys = Object.keys(payload);
      summary.payloadKeys = keys.slice(0, 12);
      summary.payloadKeyCount = keys.length;
    }
    if (summary.type === 'auth') summary.payloadKeys = ['token_redacted'];
    return summary;
  }

  function createClient(opts){
    var options = opts || {};
    var mode = options.mode === 'lobby' ? 'lobby' : 'table';
    var tableId = typeof options.tableId === 'string' ? options.tableId.trim() : '';
    var getAccessToken = typeof options.getAccessToken === 'function' ? options.getAccessToken : null;
    var guestToken = typeof options.guestToken === 'string' && options.guestToken ? options.guestToken : null;
    var onStatus = typeof options.onStatus === 'function' ? options.onStatus : function(){};
    var onSnapshot = typeof options.onSnapshot === 'function' ? options.onSnapshot : function(){};
    var onLobbySnapshot = typeof options.onLobbySnapshot === 'function' ? options.onLobbySnapshot : function(){};
    var onAccess = typeof options.onAccess === 'function' ? options.onAccess : function(){};
    var onReaction = typeof options.onReaction === 'function' ? options.onReaction : function(){};
    var onProtocolError = typeof options.onProtocolError === 'function' ? options.onProtocolError : function(){};
    var log = typeof options.klog === 'function' ? options.klog : klog;
    var mintUrl = typeof options.mintUrl === 'string' && options.mintUrl ? options.mintUrl : DEFAULT_MINT_URL;
    var heartbeatFallbackMs = resolveBoundedHeartbeatMs(options.heartbeatFallbackMs, DEFAULT_HEARTBEAT_MS);
    var reconnectBaseMs = Number.isFinite(Number(options.reconnectBaseMs)) && Number(options.reconnectBaseMs) > 0
      ? Math.trunc(Number(options.reconnectBaseMs))
      : DEFAULT_RECONNECT_BASE_MS;
    var reconnectMaxMs = Number.isFinite(Number(options.reconnectMaxMs)) && Number(options.reconnectMaxMs) >= reconnectBaseMs
      ? Math.trunc(Number(options.reconnectMaxMs))
      : DEFAULT_RECONNECT_MAX_MS;
    var autoReconnect = options.autoReconnect !== false;
    var ws = null;
    var destroyed = false;
    var started = false;
    var connecting = false;
    var authOk = false;
    var initialSnapshotDelivered = false;
    var initialLobbySnapshotDelivered = false;
    var pending = new Map();
    var heartbeatMs = heartbeatFallbackMs;
    var heartbeatTimer = null;
    var reconnectTimer = null;
    var waitingToReconnect = false;
    var reconnectAttempt = 0;
    var socketPhase = null;

    function emitStatus(status, data){ try { onStatus(status, data || {}); } catch (_err){} }
    function emitProtocolError(code, detail){ try { onProtocolError({ code: code, detail: detail || null }); } catch (_err){} }

    function send(type, payload, requestId){
      if (!ws || ws.readyState !== 1) return null;
      var rid = requestId || buildRequestId();
      var envelope = { version: '1.0', type: type, requestId: rid, ts: new Date().toISOString(), payload: payload || {} };
      if (tableId) envelope.roomId = tableId;
      log('poker_ws_send', summarizeFrame(envelope.type, envelope.payload, envelope.requestId, envelope.roomId || null, tableId || null));
      ws.send(JSON.stringify(envelope));
      return rid;
    }

    function isResumableCommand(entry){
      return !!entry && (entry.type === 'join' || entry.type === 'rebuy');
    }

    function markResumablePending(entry, reason){
      if (!isResumableCommand(entry)) return;
      if (entry.timer) clearTimeout(entry.timer);
      entry.timer = null;
      entry.softPending = true;
      emitStatus(entry.type === 'join' ? 'join_pending' : 'rebuy_pending', {
        requestId: entry.requestId,
        reason: reason || 'pending'
      });
    }

    function armCommandTimer(entry){
      if (!entry) return;
      if (entry.timer) clearTimeout(entry.timer);
      entry.timer = setTimeout(function(){
        if (!pending.has(entry.requestId)) return;
        if (isResumableCommand(entry)){
          markResumablePending(entry, 'soft_timeout');
          requestGameplaySnapshot();
          return;
        }
        pending.delete(entry.requestId);
        entry.reject(createError('timeout'));
      }, COMMAND_TIMEOUT_MS);
    }

    function rejectAllPending(code, options){
      var preserveResumable = !!(options && (options.preserveResumable || options.preserveJoins));
      pending.forEach(function(entry){
        if (preserveResumable && isResumableCommand(entry)){
          markResumablePending(entry, code || 'ws_closed');
          return;
        }
        if (entry.timer) clearTimeout(entry.timer);
        entry.reject(createError(code || 'ws_closed'));
      });
      if (!preserveResumable) {
        pending.clear();
        return;
      }
      pending.forEach(function(entry, requestId){
        if (!isResumableCommand(entry)) pending.delete(requestId);
      });
    }

    function sendCommand(type, payload, requestId){
      if (!authOk || !ws || ws.readyState !== 1) return Promise.reject(createError('ws_unavailable'));
      var rid = send(type, payload, requestId || null);
      if (!rid) return Promise.reject(createError('ws_unavailable'));
      return new Promise(function(resolve, reject){
        var entry = {
          resolve: resolve,
          reject: reject,
          timer: null,
          type: type,
          requestId: rid,
          payload: payload || {},
          softPending: false
        };
        pending.set(rid, entry);
        armCommandTimer(entry);
      });
    }

    function retryPendingResumableCommands(){
      if (!authOk || !ws || ws.readyState !== 1) return;
      pending.forEach(function(entry){
        if (!isResumableCommand(entry) || !entry.softPending) return;
        var retriedRequestId = send(entry.type, entry.payload || {}, entry.requestId);
        if (!retriedRequestId) return;
        entry.softPending = false;
        armCommandTimer(entry);
        emitStatus(entry.type === 'join' ? 'join_retry' : 'rebuy_retry', { requestId: entry.requestId });
      });
    }

    function queueCommand(type, payload, requestId){
      if (!authOk || !ws || ws.readyState !== 1) throw createError('ws_unavailable');
      var rid = send(type, payload, requestId || null);
      if (!rid) throw createError('ws_unavailable');
      return rid;
    }

    function clearHeartbeat(){
      if (heartbeatTimer) {
        clearInterval(heartbeatTimer);
        heartbeatTimer = null;
      }
    }

    function scheduleHeartbeat(nextHeartbeatMs){
      heartbeatMs = resolveBoundedHeartbeatMs(nextHeartbeatMs, heartbeatFallbackMs);
      clearHeartbeat();
      if (!ws || ws.readyState !== 1) return;
      heartbeatTimer = setInterval(function(){
        if (!ws || ws.readyState !== 1) return;
        send('ping', { clientTime: new Date().toISOString() });
      }, heartbeatMs);
      if (heartbeatTimer && typeof heartbeatTimer.unref === 'function') heartbeatTimer.unref();
    }

    function cancelRetryTimer(){
      if (reconnectTimer !== null) clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }

    function clearReconnect(){
      cancelRetryTimer();
      if (!waitingToReconnect) return;
      waitingToReconnect = false;
      window.removeEventListener?.('online', resumeReconnect);
      window.removeEventListener?.('offline', resumeReconnect);
      window.document?.removeEventListener?.('visibilitychange', resumeReconnect);
    }

    function retryPaused(){
      return window.navigator?.onLine === false || window.document?.hidden === true;
    }

    function canRetryNow(){
      return mode === 'table' && waitingToReconnect && !destroyed && !ws && !connecting && !retryPaused();
    }

    function retryNow(){
      if (!canRetryNow()) return false;
      // Consume the same pending attempt as the timer or a browser wakeup.
      resumeReconnect();
      return true;
    }

    function resumeReconnect(){
      if (!waitingToReconnect || destroyed) return;
      cancelRetryTimer();
      if (retryPaused()){
        emitStatus('reconnect_wait');
        return;
      }
      clearReconnect();
      reconnectAttempt += 1;
      emitStatus('reconnect_attempt', { attempt: reconnectAttempt });
      openSocket();
    }

    function shouldAutoReconnect(code){
      if (!autoReconnect || destroyed) return false;
      if (code === 1000 || code === SESSION_REBOUND_CLOSE_CODE) return false;
      return true;
    }

    function scheduleReconnect(code, interruptedPhase){
      if (!shouldAutoReconnect(code) || waitingToReconnect) return;
      waitingToReconnect = true;
      window.addEventListener?.('online', resumeReconnect);
      window.addEventListener?.('offline', resumeReconnect);
      window.document?.addEventListener?.('visibilitychange', resumeReconnect); // xp-lifecycle-allow:poker-table-retry-visibility(2027-06-30)
      var attempt = reconnectAttempt + 1;
      var delayMs = Math.min(reconnectMaxMs, reconnectBaseMs * Math.pow(2, Math.max(0, reconnectAttempt)));
      emitStatus('reconnecting', {
        code: code || null, attempt: attempt, delayMs: delayMs,
        interruptedPhase: interruptedPhase, paused: retryPaused()
      });
      if (!waitingToReconnect || retryPaused()) return;
      log('poker_ws_reconnect_scheduled', { tableId: tableId, code: code || null, attempt: attempt, delayMs: delayMs });
      var timer = setTimeout(function(){
        if (reconnectTimer === timer) resumeReconnect();
      }, delayMs);
      reconnectTimer = timer;
      if (reconnectTimer && typeof reconnectTimer.unref === 'function') reconnectTimer.unref();
    }

    function isSnapshotFrameType(type){
      return type === 'table_state' || type === 'stateSnapshot' || type === 'statePatch';
    }

    function normalizeSnapshot(frame, initial){
      if (!frame || typeof frame !== 'object') return null;
      if (isSnapshotFrameType(frame.type)) return { kind: frame.type, payload: frame.payload || {}, rawType: frame.type, initial: initial === true, ts: frame.ts || null };
      return null;
    }

    async function mintAndAuth(socket){
      if (guestToken){
        emitStatus('authenticating', { mode: 'guest' });
        send('auth', { token: guestToken });
        return;
      }
      if (!getAccessToken) throw new Error('missing_access_token_provider');
      var accessToken = await getAccessToken();
      if (destroyed || ws !== socket) return;
      if (!accessToken) throw new Error('missing_access_token');
      emitStatus('minting_token', {});
      var mintRes = await fetch(window.ArcadeApi ? window.ArcadeApi.url(mintUrl) : mintUrl, { method: 'POST', headers: { Authorization: 'Bearer ' + accessToken, 'Content-Type': 'application/json' }, body: '{}' });
      var mintBody = {};
      try { mintBody = await mintRes.json(); } catch (_err){}
      if (destroyed || ws !== socket) return;
      if (!mintRes.ok || !mintBody || mintBody.ok !== true || typeof mintBody.token !== 'string' || !mintBody.token){
        var mintErr = new Error(mintBody && mintBody.error ? mintBody.error : 'mint_failed');
        mintErr.code = mintBody && mintBody.error ? mintBody.error : 'mint_failed';
        throw mintErr;
      }
      socketPhase = 'auth';
      emitStatus('authenticating', { mode: mintBody.mode || null });
      send('auth', { token: mintBody.token });
    }

    function requestLiveState(){
      if (!authOk) return null;
      if (mode === 'lobby') return requestLobbySnapshot();
      return send('table_state_sub', { tableId: tableId });
    }
    function requestGameplaySnapshot(){
      if (mode === 'lobby') return null;
      if (!authOk || !ws || ws.readyState !== 1) return null;
      return send('table_state_sub', { tableId: tableId, view: 'snapshot' });
    }
    function requestLobbySnapshot(){
      if (mode !== 'lobby') return null;
      if (!authOk || !ws || ws.readyState !== 1) return null;
      return send('lobby_subscribe', {});
    }
    function requestResync(payload){
      if (mode === 'lobby') return null;
      if (!authOk || !ws || ws.readyState !== 1) return null;
      var body = payload && typeof payload === 'object' ? payload : {};
      return send('resync', {
        tableId: tableId,
        reason: typeof body.reason === 'string' && body.reason ? body.reason : null
      });
    }

    function handleCommandResult(frame){
      var payload = frame && frame.payload ? frame.payload : {};
      var rid = payload.requestId || frame.requestId || null;
      if (!rid || !pending.has(rid)) return;
      var entry = pending.get(rid);
      var requestPending = payload.reason === 'request_pending' || payload.code === 'request_pending';
      if (isResumableCommand(entry) && (payload.status === 'pending' || requestPending)) {
        markResumablePending(entry, payload.reason || 'server_recovery_pending');
        requestGameplaySnapshot();
        return;
      }
      pending.delete(rid);
      clearTimeout(entry.timer);
      // A failed runtime reload/detach cannot undo an authoritative Leave.
      if (payload.status === 'accepted' || (entry.type === 'leave' && payload.leaveCommitted === true)) {
        var resolved = { ok: true, requestId: rid, reason: payload.reason || null };
        Object.keys(payload).forEach(function(key){
          if (key === 'status') return;
          resolved[key] = payload[key];
        });
        entry.resolve(resolved);
        return;
      }
      entry.reject(createError(payload.reason || 'rejected', null, payload));
    }

    function handleMessage(frame){
      if (!frame || typeof frame !== 'object' || !frame.type) return;
      log('poker_ws_recv', summarizeFrame(frame.type, frame.payload || null, frame.requestId || null, frame.roomId || null, tableId || null));
      if (frame.type === 'helloAck') {
        socketPhase = guestToken ? 'auth' : 'token';
        scheduleHeartbeat(frame.payload && frame.payload.heartbeatMs);
        emitStatus('hello_ack', { heartbeatMs: heartbeatMs });
        var socket = ws;
        mintAndAuth(socket).catch(function(err){
          if (destroyed || ws !== socket) return;
          var code = safeErrorCode(err);
          log('poker_ws_auth_error', { tableId: tableId, code: code });
          emitStatus('failed', { stage: 'auth', code: code });
          emitProtocolError(code, 'auth_failed');
          destroy();
        });
        return;
      }
      if (frame.type === 'authOk') {
        authOk = true;
        socketPhase = 'snapshot';
        emitStatus('auth_ok', { roomId: frame.payload && frame.payload.roomId ? frame.payload.roomId : null });
        requestLiveState();
        if (guestToken) retryPendingResumableCommands();
        return;
      }
      if (frame.type === 'lobby_snapshot') {
        var initialLobby = !initialLobbySnapshotDelivered;
        initialLobbySnapshotDelivered = true;
        try {
          onLobbySnapshot({
            kind: 'lobby_snapshot',
            payload: frame.payload || {},
            rawType: frame.type,
            initial: initialLobby,
            ts: frame.ts || null
          });
        } catch (_err){}
        return;
      }
      if (frame.type === 'poker_access') {
        try {
          onAccess({
            kind: 'poker_access',
            payload: frame.payload || {},
            rawType: frame.type,
            initial: frame.payload && frame.payload.reason === 'auth_refresh'
          });
        } catch (_err){}
        return;
      }
      if (isSnapshotFrameType(frame.type)) { var initial = !initialSnapshotDelivered; initialSnapshotDelivered = true; var normalized = normalizeSnapshot(frame, initial); if (normalized) onSnapshot(normalized); return; }
      if (frame.type === 'table_gift' || frame.type === 'table_gift_state') {
        var giftCallback = frame.type === 'table_gift' ? options.onGift : options.onGiftState;
        try { if (typeof giftCallback === 'function') giftCallback(frame.payload || {}); } catch (_err){}
        return;
      }
      if (frame.type === 'tournament_started' || frame.type === 'tournament_event') {
        try { if (typeof options.onTournament === 'function') options.onTournament({ type: frame.type, ts: frame.ts || null, payload: frame.payload || {} }); } catch (_err){}
        return;
      }
      if (frame.type === 'table_reaction') {
        try {
          onReaction({
            roomId: frame.roomId || tableId || null,
            sessionId: frame.sessionId || null,
            ts: frame.ts || null,
            payload: frame.payload || {}
          });
        } catch (_err){}
        return;
      }
      if (frame.type === 'commandResult') { handleCommandResult(frame); emitStatus('command_result', { status: frame.payload && frame.payload.status ? frame.payload.status : null, reason: frame.payload && frame.payload.reason ? frame.payload.reason : null }); return; }
      if (frame.type === 'resync') {
        emitStatus('resync', {
          reason: frame.payload && frame.payload.reason ? frame.payload.reason : null,
          mode: frame.payload && frame.payload.mode ? frame.payload.mode : null
        });
        if (!requestResync({ reason: frame.payload && frame.payload.reason ? frame.payload.reason : null })) {
          emitProtocolError('resync_required', frame.payload && frame.payload.reason ? frame.payload.reason : null);
        }
        return;
      }
      if (frame.type === 'error') {
        var rid = frame.requestId || (frame.payload && frame.payload.requestId) || null;
        var code = frame.payload && frame.payload.code ? frame.payload.code : 'ws_error';
        var commandErrorHandled = false;
        if (rid && pending.has(rid)) {
          var entry = pending.get(rid);
          if (entry.type === 'join') {
            markResumablePending(entry, code);
            commandErrorHandled = true;
          } else if (entry.type === 'rebuy' && code === 'request_pending') {
            markResumablePending(entry, code);
            requestGameplaySnapshot();
            commandErrorHandled = true;
          } else {
            pending.delete(rid); clearTimeout(entry.timer); entry.reject(createError(code, null, frame.payload));
            commandErrorHandled = true;
          }
        }
        if (commandErrorHandled) {
          emitStatus('command_error', { code: code, requestId: rid });
          return;
        }
        emitStatus('error', { code: code }); emitProtocolError(code, frame.payload && frame.payload.message ? frame.payload.message : null);
        return;
      }
      if (frame.type === 'pong') return;
    }

    function openSocket(){
      if (destroyed || connecting) return;
      if (typeof window.WebSocket !== 'function'){ emitProtocolError('ws_unavailable'); return; }
      if (ws && (ws.readyState === 0 || ws.readyState === 1)) return;
      log('poker_ws_bootstrap_begin', { tableId: tableId });
      var wsUrl = resolveWsUrl();
      log('poker_ws_url_resolved', { tableId: tableId, url: wsUrl });
      log('poker_ws_ctor', { tableId: tableId, url: wsUrl });
      connecting = true;
      socketPhase = 'open';
      try {
        ws = new window.WebSocket(wsUrl);
      } catch (err) {
        connecting = false;
        started = false;
        log('poker_ws_exception', {
          tableId: tableId,
          phase: 'ws_ctor',
          message: sanitizeText(err && (err.message || err.code)),
          stack: sanitizeText(err && err.stack)
        });
        throw err;
      }
      var socket = ws;
      ws.onopen = function(){
        if (destroyed || ws !== socket) return;
        connecting = false;
        socketPhase = 'hello';
        log('poker_ws_open', { tableId: tableId, readyState: safeReadyState(ws) });
        send('hello', { supportedVersions: ['1.0'], client: { name: 'poker-ui', build: 'ws-authoritative' } });
      };
      ws.onmessage = function(evt){
        if (destroyed || ws !== socket) return;
        var frame;
        try { frame = JSON.parse(evt && evt.data ? evt.data : '{}'); } catch (_err){ emitProtocolError('invalid_json'); return; }
        handleMessage(frame);
      };
      ws.onerror = function(evt){
        if (destroyed || ws !== socket) return;
        log('poker_ws_error', { tableId: tableId, readyState: safeReadyState(ws), message: sanitizeText(evt && evt.message) });
        emitStatus('failed', { stage: 'socket', code: 'socket_error' });
      };
      ws.onclose = function(evt){
        if (destroyed || ws !== socket) return;
        var code = evt && typeof evt.code === 'number' ? evt.code : null;
        authOk = false;
        connecting = false;
        clearHeartbeat();
        var willReconnect = shouldAutoReconnect(code);
        // Only a guest session needs a JOIN to recreate its runtime. Cash
        // commands belong to the table controller, including an unknown result.
        rejectAllPending('ws_closed', { preserveResumable: willReconnect && !!guestToken });
        log('poker_ws_close', { tableId: tableId, readyState: safeReadyState(ws), code: code, reason: sanitizeText(evt && evt.reason), wasClean: !!(evt && evt.wasClean) });
        emitStatus('closed', { code: code });
        ws = null;
        if (willReconnect) {
          scheduleReconnect(code, socketPhase);
          return;
        }
        started = false;
      };
    }

    function start(){
      if (destroyed || started) return;
      if (mode !== 'lobby' && !tableId){ emitProtocolError('missing_table_id'); return; }
      started = true;
      if (autoReconnect && retryPaused()){
        scheduleReconnect(null);
        return;
      }
      openSocket();
    }

    function destroy(){
      log('poker_ws_destroy', { tableId: tableId, readyState: safeReadyState(ws) });
      destroyed = true;
      started = false;
      connecting = false;
      authOk = false;
      clearHeartbeat();
      clearReconnect();
      rejectAllPending('ws_closed', { preserveResumable: false });
      if (ws && ws.readyState <= 1){ try { ws.close(1000, 'client_shutdown'); } catch (_err){} }
      ws = null;
    }

    return {
      start: start,
      destroy: destroy,
      canRetryNow: canRetryNow,
      retryNow: retryNow,
      // Only the table controller knows that a full snapshot passed its version and table checks.
      confirmRecovery: function(){
        if (!authOk) return;
        socketPhase = 'live';
        reconnectAttempt = 0;
      },
      isReady: function(){ return !!authOk && !!ws && ws.readyState === 1; },
      requestLobbySnapshot: requestLobbySnapshot,
      requestGameplaySnapshot: requestGameplaySnapshot,
      requestResync: requestResync,
      sendAct: function(payload, requestId){ return sendCommand('act', payload || {}, requestId); },
      sendJoin: function(payload, requestId){ return sendCommand('join', payload || { tableId: tableId }, requestId); },
      sendRebuy: function(payload, requestId){ return sendCommand('rebuy', payload || { tableId: tableId }, requestId); },
      sendLeave: function(payload, requestId){ return sendCommand('leave', payload || { tableId: tableId }, requestId); },
      sendLeaveQueued: function(payload, requestId){ return queueCommand('leave', payload || { tableId: tableId }, requestId); },
      sendStartHand: function(payload, requestId){ return sendCommand('start_hand', payload || { tableId: tableId }, requestId); },
      sendGift: function(giftKey, targetSeatNo, requestId){ return sendCommand('gift_send', { tableId: tableId, giftKey: giftKey, targetSeatNo: targetSeatNo }, requestId); },
      sendReaction: function(reactionKey, requestId){ return sendCommand('reaction_send', { tableId: tableId, reactionKey: reactionKey }, requestId); },
      sendTargetedReaction: function(targetSeatNo, handId, requestId){
        return sendCommand('reaction_send', {
          tableId: tableId,
          reactionKey: 'nice_hand',
          targetSeatNo: targetSeatNo,
          handId: handId
        }, requestId);
      }
    };
  }

  window.PokerWsClient = window.PokerWsClient || {};
  window.PokerWsClient.create = createClient;
})();
