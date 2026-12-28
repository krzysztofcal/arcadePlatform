import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

function loadClientHarness(options = {}){
  const source = fs.readFileSync(new URL('../poker/poker-ws-client.js', import.meta.url), 'utf8');
  const sentFrames = [];
  const logs = [];
  const statuses = [];
  const snapshots = [];
  const lobbySnapshots = [];
  const accessFrames = [];
  const reactions = [];
  const protocolErrors = [];
  let fetchCalls = [];

  const buildInfo = options.buildInfo || null;
  const pokerWsUrlOverride = Object.prototype.hasOwnProperty.call(options, 'pokerWsUrlOverride') ? options.pokerWsUrlOverride : undefined;
  const pokerWsEndpointOverride = Object.prototype.hasOwnProperty.call(options, 'pokerWsEndpointOverride') ? options.pokerWsEndpointOverride : undefined;

  class FakeWebSocket {
    constructor(url){
      this.url = url;
      this.readyState = 0;
      this.onopen = null;
      this.onmessage = null;
      this.onclose = null;
      this.onerror = null;
      FakeWebSocket.instances.push(this);
    }
    send(text){
      sentFrames.push(JSON.parse(text));
    }
    close(code, reason){
      this.readyState = 3;
      if (this.onclose) this.onclose({ code: code || 1000, reason: reason || '', wasClean: (code || 1000) === 1000 });
    }
    open(){
      this.readyState = 1;
      if (this.onopen) this.onopen();
    }
    message(frame){
      if (this.onmessage) this.onmessage({ data: JSON.stringify(frame) });
    }
  }
  FakeWebSocket.instances = [];

  const context = {
    window: {
      ...options.browser,
      KLog: { log: (kind, data) => logs.push({ kind, data }) },
      WebSocket: FakeWebSocket,
      BUILD_INFO: buildInfo,
      fetch: async (...args) => {
        fetchCalls.push(args);
        return {
          ok: true,
          async json(){ return { ok: true, token: 'minted_token_value', mode: 'user' }; }
        };
      }
    },
    fetch: async (...args) => context.window.fetch(...args),
    Date,
    Math,
    JSON,
    setTimeout: options.setTimeout || setTimeout,
    clearTimeout: options.clearTimeout || clearTimeout,
    setInterval: options.setInterval || setInterval,
    clearInterval: options.clearInterval || clearInterval
  };
  context.window.window = context.window;
  if (pokerWsUrlOverride !== undefined) context.window.__POKER_WS_URL = pokerWsUrlOverride;
  if (pokerWsEndpointOverride !== undefined) context.window.__POKER_WS_ENDPOINT = pokerWsEndpointOverride;
  vm.runInNewContext(source, context);

  const client = context.window.PokerWsClient.create(Object.assign({
    tableId: 'table_test_1',
    getAccessToken: async () => 'supabase_token_value',
    onStatus: (status, data) => statuses.push({ status, data }),
    onSnapshot: (snapshot) => snapshots.push(snapshot),
    onLobbySnapshot: (snapshot) => lobbySnapshots.push(snapshot),
    onAccess: (access) => accessFrames.push(access),
    onReaction: (reaction) => reactions.push(reaction),
    onProtocolError: (info) => protocolErrors.push(info)
  }, options.clientOptions || {}));

  return { client, FakeWebSocket, sentFrames, logs, statuses, snapshots, lobbySnapshots, accessFrames, reactions, protocolErrors, getFetchCalls: () => fetchCalls };
}

function getLogEntries(logs, kind){
  return logs.filter((entry) => entry.kind === kind);
}

test('poker ws client bootstraps hello -> auth -> snapshot once', async () => {
  const h = loadClientHarness();
  h.client.start();
  assert.equal(h.FakeWebSocket.instances.length, 1);
  const ws = h.FakeWebSocket.instances[0];
  ws.open();

  assert.equal(h.sentFrames[0].type, 'hello');

  ws.message({ type: 'helloAck', payload: { version: '1.0' } });
  await new Promise((resolve) => setTimeout(resolve, 0));

  const fetchCalls = h.getFetchCalls();
  assert.equal(fetchCalls.length, 1);
  assert.equal(fetchCalls[0][0], '/.netlify/functions/ws-mint-token');
  assert.equal(h.sentFrames[1].type, 'auth');
  assert.equal(h.sentFrames[1].payload.token, 'minted_token_value');

  ws.message({ type: 'authOk', payload: { roomId: 'table_test_1' } });
  assert.equal(h.sentFrames[2].type, 'table_state_sub');
  assert.equal(Object.prototype.hasOwnProperty.call(h.sentFrames[2].payload, 'view'), false);
  assert.ok(typeof h.sentFrames[2].requestId === 'string' && h.sentFrames[2].requestId.length > 0);

  ws.message({ type: 'table_state', payload: { tableId: 'table_test_1', members: [{ userId: 'u1', seat: 1 }], hand: { status: 'FLOP' }, pot: { total: 12 }, turn: { userId: 'u1' }, legalActions: { seat: 1, actions: ['CHECK'] }, actionConstraints: { toCall: 0, minRaiseTo: null, maxRaiseTo: null, maxBetAmount: 500 } } });
  ws.message({ type: 'table_state', payload: { tableId: 'table_test_1', members: [{ userId: 'u2', seat: 2 }] } });
  ws.message({ type: 'statePatch', payload: { stateVersion: 2, public: { turn: { userId: 'u2' }, legalActions: { seat: 2, actions: ['CHECK', 'BET'] } } } });

  assert.equal(h.snapshots.length, 3);
  assert.equal(h.snapshots[0].kind, 'table_state');
  assert.equal(h.snapshots[0].initial, true);
  assert.equal(h.snapshots[0].payload.hand.status, 'FLOP');
  assert.equal(h.snapshots[0].payload.actionConstraints.maxBetAmount, 500);
  assert.equal(h.snapshots[1].kind, 'table_state');
  assert.equal(h.snapshots[1].initial, false);
  assert.equal(h.snapshots[1].payload.members[0].userId, 'u2');
  assert.equal(h.snapshots[2].kind, 'statePatch');
  assert.equal(h.snapshots[2].initial, false);
  assert.equal(h.snapshots[2].payload.public.turn.userId, 'u2');
  assert.deepEqual(h.snapshots[2].payload.public.legalActions.actions, ['CHECK', 'BET']);
  assert.equal(h.protocolErrors.length, 0);

  const lifecycleKinds = h.logs.map((entry) => entry.kind);
  assert.ok(lifecycleKinds.includes('poker_ws_bootstrap_begin'));
  assert.ok(lifecycleKinds.includes('poker_ws_url_resolved'));
  assert.ok(lifecycleKinds.includes('poker_ws_ctor'));
  assert.ok(lifecycleKinds.includes('poker_ws_open'));

  const sendLogs = getLogEntries(h.logs, 'poker_ws_send');
  const recvLogs = getLogEntries(h.logs, 'poker_ws_recv');
  assert.deepEqual(sendLogs.slice(0, 3).map((entry) => entry.data.type), ['hello', 'auth', 'table_state_sub']);
  assert.deepEqual(recvLogs.slice(0, 5).map((entry) => entry.data.type), ['helloAck', 'authOk', 'table_state', 'table_state', 'statePatch']);
  const authSend = sendLogs.find((entry) => entry.data && entry.data.type === 'auth');
  assert.equal(Array.isArray(authSend.data.payloadKeys), true);
  assert.equal(authSend.data.payloadKeys[0], 'token_redacted');

  const logDump = JSON.stringify(h.logs);
  assert.equal(logDump.includes('minted_token_value'), false);
  assert.equal(logDump.includes('supabase_token_value'), false);
});

test('poker ws client delivers self-only poker access frames without treating them as table snapshots', () => {
  const h = loadClientHarness();
  h.client.start();
  const ws = h.FakeWebSocket.instances[0];
  ws.open();
  ws.message({ type: 'poker_access', payload: { effectiveClass: 'SLOW', automaticClass: 'SLOW', override: 'FORCE_NORMAL', revision: 8 } });
  assert.equal(h.accessFrames.length, 1);
  assert.equal(h.accessFrames[0].kind, 'poker_access');
  assert.equal(h.accessFrames[0].payload.effectiveClass, 'SLOW');
  assert.equal(h.snapshots.length, 0);
});


test('poker ws client gameplay commands including rebuy resolve and reject by commandResult', async () => {
  const h = loadClientHarness();
  h.client.start();
  const ws = h.FakeWebSocket.instances[0];
  ws.open();
  ws.message({ type: 'helloAck', payload: { version: '1.0' } });
  await new Promise((resolve) => setTimeout(resolve, 0));
  ws.message({ type: 'authOk', payload: { roomId: 'table_test_1' } });

  const joinPromise = h.client.sendJoin({ tableId: 'table_test_1' }, 'join_req_1');
  ws.message({ type: 'commandResult', requestId: 'join_req_1', payload: { requestId: 'join_req_1', status: 'accepted', reason: null, seatNo: 3, tableId: 'table_test_1' } });
  const joinResult = await joinPromise;
  assert.equal(joinResult.ok, true);
  assert.equal(joinResult.seatNo, 3);
  assert.equal(joinResult.tableId, 'table_test_1');

  const leavePromise = h.client.sendLeave({ tableId: 'table_test_1' }, 'leave_req_1');
  ws.message({ type: 'commandResult', requestId: 'leave_req_1', payload: { requestId: 'leave_req_1', status: 'accepted', reason: null } });
  const leaveResult = await leavePromise;
  assert.equal(leaveResult.ok, true);

  const committed = h.client.sendLeave({ tableId: 'table_test_1' }, 'leave_req_2');
  ws.message({ type: 'commandResult', requestId: 'leave_req_2', payload: { status: 'rejected', reason: 'restore_error', leaveCommitted: true } });
  assert.equal((await committed).ok, true);
  const refused = h.client.sendLeave({ tableId: 'table_test_1' }, 'leave_req_3');
  ws.message({ type: 'commandResult', requestId: 'leave_req_3', payload: { status: 'rejected', reason: 'state_invalid' } });
  await assert.rejects(refused, /state_invalid/);

  const rebuyPromise = h.client.sendRebuy({ tableId: 'table_test_1', amount: 100 }, 'rebuy_req_1');
  assert.equal(h.sentFrames.at(-1).type, 'rebuy');
  assert.equal(h.sentFrames.at(-1).payload.amount, 100);
  ws.message({ type: 'commandResult', requestId: 'rebuy_req_1', payload: { requestId: 'rebuy_req_1', status: 'accepted', reason: null } });
  assert.equal((await rebuyPromise).ok, true);

  const startPromise = h.client.sendStartHand({ tableId: 'table_test_1' }, 'start_req_1');
  ws.message({ type: 'commandResult', requestId: 'start_req_1', payload: { requestId: 'start_req_1', status: 'rejected', reason: 'not_enough_players' } });
  await assert.rejects(startPromise, (err) => err && err.code === 'not_enough_players');

  const actPromise = h.client.sendAct({ handId: 'h1', action: 'CHECK' }, 'act_req_1');
  ws.message({ type: 'commandResult', requestId: 'act_req_1', payload: { requestId: 'act_req_1', status: 'rejected', reason: 'hand_not_live' } });
  await assert.rejects(actPromise, (err) => err && err.code === 'hand_not_live');
});

test('poker ws client sends reactions and handles table reactions outside the snapshot stream', async () => {
  const h = loadClientHarness();
  h.client.start();
  const ws = h.FakeWebSocket.instances[0];
  ws.open();
  ws.message({ type: 'helloAck', payload: { version: '1.0' } });
  await new Promise((resolve) => setTimeout(resolve, 0));
  ws.message({ type: 'authOk', payload: { roomId: 'table_test_1' } });

  const reactionPromise = h.client.sendReaction('wow', 'reaction_req_1');
  assert.equal(h.sentFrames.at(-1).type, 'reaction_send');
  assert.deepEqual(h.sentFrames.at(-1).payload, { tableId: 'table_test_1', reactionKey: 'wow' });
  ws.message({
    type: 'commandResult',
    requestId: 'reaction_req_1',
    payload: { requestId: 'reaction_req_1', status: 'accepted', reason: null }
  });
  assert.equal((await reactionPromise).ok, true);

  ws.message({
    version: '1.0',
    type: 'table_reaction',
    roomId: 'table_test_1',
    sessionId: 'session_1',
    ts: '2026-08-03T00:00:00Z',
    payload: { seatNo: 2, reactionKey: 'haha' }
  });
  assert.equal(h.snapshots.length, 0);
  assert.equal(h.reactions.length, 1);
  assert.equal(h.reactions[0].roomId, 'table_test_1');
  assert.equal(h.reactions[0].sessionId, 'session_1');
  assert.equal(h.reactions[0].ts, '2026-08-03T00:00:00Z');
  assert.equal(h.reactions[0].payload.seatNo, 2);
  assert.equal(h.reactions[0].payload.reactionKey, 'haha');

  const targetedPromise = h.client.sendTargetedReaction(4, 'settled-hand-1', 'reaction_target_req_1');
  assert.equal(h.sentFrames.at(-1).type, 'reaction_send');
  assert.deepEqual(h.sentFrames.at(-1).payload, {
    tableId: 'table_test_1',
    reactionKey: 'nice_hand',
    targetSeatNo: 4,
    handId: 'settled-hand-1'
  });
  ws.message({
    type: 'commandResult',
    requestId: 'reaction_target_req_1',
    payload: { requestId: 'reaction_target_req_1', status: 'accepted', reason: null }
  });
  assert.equal((await targetedPromise).ok, true);
});

test('poker ws client keeps an ambiguous join pending after a command-scoped attach error', async () => {
  const h = loadClientHarness();
  h.client.start();
  const ws = h.FakeWebSocket.instances[0];
  ws.open();
  ws.message({ type: 'helloAck', payload: { version: '1.0' } });
  await new Promise((resolve) => setTimeout(resolve, 0));
  ws.message({ type: 'authOk', payload: { roomId: 'table_test_1' } });

  const joinPromise = h.client.sendJoin({ tableId: 'table_test_1' }, 'join_bootstrap_retry');
  ws.message({
    type: 'error',
    requestId: 'join_bootstrap_retry',
    payload: {
      requestId: 'join_bootstrap_retry',
      code: 'TABLE_BOOTSTRAP_FAILED',
      message: 'authoritative_join_rehydrate_failed'
    }
  });

  assert.equal(h.statuses.some((entry) => entry.status === 'command_error' && entry.data.code === 'TABLE_BOOTSTRAP_FAILED'), true);
  assert.equal(h.statuses.some((entry) => entry.status === 'join_pending' && entry.data.requestId === 'join_bootstrap_retry'), true);
  ws.message({
    type: 'commandResult',
    requestId: 'join_bootstrap_retry',
    payload: {
      requestId: 'join_bootstrap_retry',
      status: 'accepted',
      seatNo: 3,
      joinStatus: 'WAITING_NEXT_HAND'
    }
  });
  const result = await joinPromise;
  assert.equal(result.seatNo, 3);
  assert.equal(result.joinStatus, 'WAITING_NEXT_HAND');
  assert.equal(h.client.isReady(), true);
  assert.equal(h.statuses.some((entry) => entry.status === 'error'), false);
  assert.equal(h.protocolErrors.length, 0);
});

test('poker ws client keeps a server recovery-pending join under the same request id', async () => {
  const h = loadClientHarness();
  h.client.start();
  const ws = h.FakeWebSocket.instances[0];
  ws.open();
  ws.message({ type: 'helloAck', payload: { version: '1.0' } });
  await new Promise((resolve) => setTimeout(resolve, 0));
  ws.message({ type: 'authOk', payload: { roomId: 'table_test_1' } });

  const joinPromise = h.client.sendJoin({ tableId: 'table_test_1' }, 'join_recovery_1');
  ws.message({
    type: 'commandResult',
    requestId: 'join_recovery_1',
    payload: {
      requestId: 'join_recovery_1',
      status: 'pending',
      reason: 'runtime_attach_failed'
    }
  });

  assert.equal(h.statuses.some((entry) => entry.status === 'join_pending'
    && entry.data.requestId === 'join_recovery_1'
    && entry.data.reason === 'runtime_attach_failed'), true);

  ws.message({
    type: 'commandResult',
    requestId: 'join_recovery_1',
    payload: {
      requestId: 'join_recovery_1',
      status: 'accepted',
      seatNo: 2,
      joinStatus: 'WAITING_NEXT_HAND'
    }
  });

  const result = await joinPromise;
  assert.equal(result.requestId, 'join_recovery_1');
  assert.equal(result.seatNo, 2);
  assert.equal(result.joinStatus, 'WAITING_NEXT_HAND');
});

test('poker ws client treats the join timeout as soft and accepts a late result', async () => {
  let commandTimeout = null;
  const h = loadClientHarness({
    setTimeout(fn, delay){
      if (delay === 12_000) commandTimeout = fn;
      return 1;
    },
    clearTimeout(){}
  });
  h.client.start();
  const ws = h.FakeWebSocket.instances[0];
  ws.open();
  ws.message({ type: 'helloAck', payload: { version: '1.0' } });
  await Promise.resolve();
  await Promise.resolve();
  ws.message({ type: 'authOk', payload: { roomId: 'table_test_1' } });

  const joinPromise = h.client.sendJoin({ tableId: 'table_test_1', autoSeat: true }, 'join_soft_timeout');
  assert.equal(typeof commandTimeout, 'function');
  commandTimeout();
  assert.equal(h.statuses.some((entry) => entry.status === 'join_pending' && entry.data.requestId === 'join_soft_timeout'), true);
  assert.equal(h.sentFrames.some((frame) => frame.type === 'table_state_sub' && frame.payload.view === 'snapshot'), true);

  ws.message({
    type: 'commandResult',
    requestId: 'join_soft_timeout',
    payload: {
      requestId: 'join_soft_timeout',
      status: 'accepted',
      seatNo: 4,
      joinStatus: 'WAITING_NEXT_HAND'
    }
  });
  assert.equal((await joinPromise).seatNo, 4);
});

test('poker ws client treats rebuy timeout and request_pending as resumable', async () => {
  let commandTimeout = null;
  const h = loadClientHarness({
    setTimeout(fn, delay){
      if (delay === 12_000) commandTimeout = fn;
      return 1;
    },
    clearTimeout(){}
  });
  h.client.start();
  const ws = h.FakeWebSocket.instances[0];
  ws.open();
  ws.message({ type: 'helloAck', payload: { version: '1.0' } });
  await Promise.resolve();
  ws.message({ type: 'authOk', payload: { roomId: 'table_test_1' } });

  const rebuyPromise = h.client.sendRebuy({ tableId: 'table_test_1', amount: 100 }, 'rebuy_soft_timeout');
  commandTimeout();
  let settled = false;
  rebuyPromise.then(() => { settled = true; }, () => { settled = true; });
  await Promise.resolve();
  assert.equal(settled, false);
  assert.equal(h.sentFrames.some((frame) => frame.type === 'table_state_sub' && frame.payload.view === 'snapshot'), true);

  ws.message({
    type: 'commandResult',
    requestId: 'rebuy_soft_timeout',
    payload: { requestId: 'rebuy_soft_timeout', status: 'accepted' }
  });
  assert.equal((await rebuyPromise).requestId, 'rebuy_soft_timeout');

  const pendingVariants = [
    { type: 'commandResult', requestId: 'rebuy_pending_result', payload: { requestId: 'rebuy_pending_result', status: 'pending', reason: 'request_pending' } },
    { type: 'commandResult', requestId: 'rebuy_pending_rejected', payload: { requestId: 'rebuy_pending_rejected', status: 'rejected', reason: 'request_pending' } },
    { type: 'error', requestId: 'rebuy_pending_error', payload: { requestId: 'rebuy_pending_error', code: 'request_pending' } }
  ];
  for (const frame of pendingVariants){
    const requestId = frame.requestId;
    const promise = h.client.sendRebuy({ tableId: 'table_test_1', amount: 100 }, requestId);
    let variantSettled = false;
    promise.then(() => { variantSettled = true; }, () => { variantSettled = true; });
    ws.message(frame);
    await Promise.resolve();
    assert.equal(variantSettled, false, requestId);
    ws.message({ type: 'commandResult', requestId, payload: { requestId, status: 'accepted' } });
    assert.equal((await promise).requestId, requestId);
  }
});

test('poker ws client returns a lost rebuy to the controller and only resubscribes after reconnect', async () => {
  const h = loadClientHarness({
    clientOptions: { reconnectBaseMs: 5, reconnectMaxMs: 5 }
  });
  h.client.start();
  const ws1 = h.FakeWebSocket.instances[0];
  ws1.open();
  ws1.message({ type: 'helloAck', payload: { version: '1.0' } });
  await Promise.resolve();
  ws1.message({ type: 'authOk', payload: { roomId: 'table_test_1' } });

  const result = assert.rejects(h.client.sendRebuy({ tableId: 'table_test_1', amount: 100 }, 'rebuy_reconnect_1'), /ws_closed/);
  ws1.close(1006, 'abnormal_close');
  await new Promise((resolve) => setTimeout(resolve, 12));
  const ws2 = h.FakeWebSocket.instances[1];
  ws2.open();
  ws2.message({ type: 'helloAck', payload: { version: '1.0' } });
  await Promise.resolve();
  ws2.message({ type: 'authOk', payload: { roomId: 'table_test_1' } });

  const rebuyFrames = h.sentFrames.filter((frame) => frame.type === 'rebuy');
  await result;
  assert.deepEqual(rebuyFrames.map((frame) => frame.requestId), ['rebuy_reconnect_1']);
  assert.equal(h.sentFrames.at(-1).type, 'table_state_sub');
  h.client.destroy();
});

test('poker ws client rejects an in-memory rebuy when reconnect is not possible', async () => {
  const h = loadClientHarness({ clientOptions: { autoReconnect: false } });
  h.client.start();
  const ws = h.FakeWebSocket.instances[0];
  ws.open();
  ws.message({ type: 'helloAck', payload: { version: '1.0' } });
  await Promise.resolve();
  ws.message({ type: 'authOk', payload: { roomId: 'table_test_1' } });
  const rebuyPromise = h.client.sendRebuy({ tableId: 'table_test_1', amount: 100 }, 'rebuy_close_1');
  ws.close(1000, 'client_shutdown');
  await assert.rejects(rebuyPromise, (err) => err && err.code === 'ws_closed');
});

test('poker ws client can queue leave without waiting for commandResult', async () => {
  const h = loadClientHarness();
  h.client.start();
  const ws = h.FakeWebSocket.instances[0];
  ws.open();
  ws.message({ type: 'helloAck', payload: { version: '1.0' } });
  await new Promise((resolve) => setTimeout(resolve, 0));
  ws.message({ type: 'authOk', payload: { roomId: 'table_test_1' } });

  const sentBefore = h.sentFrames.length;
  const requestId = h.client.sendLeaveQueued({ tableId: 'table_test_1' }, 'leave_req_queued');

  assert.equal(requestId, 'leave_req_queued');
  assert.equal(h.sentFrames.length, sentBefore + 1);
  assert.equal(h.sentFrames[sentBefore].type, 'leave');
  assert.equal(h.sentFrames[sentBefore].payload.tableId, 'table_test_1');
});

test('poker ws client auto-requests resync when server marks session stale', async () => {
  const h = loadClientHarness();
  h.client.start();
  const ws = h.FakeWebSocket.instances[0];
  ws.open();
  ws.message({ type: 'helloAck', payload: { version: '1.0' } });
  await new Promise((resolve) => setTimeout(resolve, 0));
  ws.message({ type: 'authOk', payload: { roomId: 'table_test_1' } });

  const sentBefore = h.sentFrames.length;
  ws.message({ type: 'resync', payload: { mode: 'required', reason: 'persistence_conflict', expectedSeq: 0 } });

  assert.equal(h.sentFrames.length, sentBefore + 1);
  assert.equal(h.sentFrames[sentBefore].type, 'resync');
  assert.equal(h.sentFrames[sentBefore].payload.tableId, 'table_test_1');
  assert.equal(h.sentFrames[sentBefore].payload.reason, 'persistence_conflict');
  assert.equal(h.protocolErrors.length, 0);

  const resyncStatus = h.statuses.find((entry) => entry.status === 'resync');
  assert.equal(!!resyncStatus, true);
  assert.equal(resyncStatus.data.reason, 'persistence_conflict');
  assert.equal(resyncStatus.data.mode, 'required');
});

test('poker ws client starts heartbeat loop from helloAck heartbeatMs', async () => {
  const intervalCalls = [];
  const h = loadClientHarness({
    setInterval(fn, delay){
      intervalCalls.push(delay);
      fn();
      return { fn, delay, unref(){} };
    },
    clientOptions: {
      heartbeatFallbackMs: 1000,
      autoReconnect: false
    }
  });
  h.client.start();
  const ws = h.FakeWebSocket.instances[0];
  ws.open();
  ws.message({ type: 'helloAck', payload: { version: '1.0', heartbeatMs: 1000 } });
  await new Promise((resolve) => setTimeout(resolve, 0));

  const pingFrames = h.sentFrames.filter((frame) => frame.type === 'ping');
  assert.equal(pingFrames.length > 0, true);
  assert.deepEqual(intervalCalls, [1000]);
  assert.equal(typeof pingFrames[0].payload.clientTime, 'string');
});

test('poker ws client clamps server-provided heartbeatMs before scheduling interval', async () => {
  const intervalCalls = [];
  const clearedIntervals = [];
  const h = loadClientHarness({
    setInterval(fn, delay){
      intervalCalls.push(delay);
      return { fn, delay, unref(){} };
    },
    clearInterval(timer){
      clearedIntervals.push(timer);
    },
    clientOptions: {
      heartbeatFallbackMs: 15000,
      autoReconnect: false
    }
  });
  h.client.start();
  const ws = h.FakeWebSocket.instances[0];
  ws.open();

  ws.message({ type: 'helloAck', payload: { version: '1.0', heartbeatMs: 1 } });
  await new Promise((resolve) => setTimeout(resolve, 0));

  assert.deepEqual(intervalCalls, [1000]);
  const helloAckStatus = h.statuses.find((entry) => entry.status === 'hello_ack');
  assert.equal(!!helloAckStatus, true);
  assert.equal(helloAckStatus.data.heartbeatMs, 1000);

  ws.message({ type: 'helloAck', payload: { version: '1.0', heartbeatMs: 9999999 } });
  await new Promise((resolve) => setTimeout(resolve, 0));

  assert.deepEqual(intervalCalls, [1000, 60000]);
  assert.equal(clearedIntervals.length, 1);
});

test('poker ws client heartbeat ping does not create pending command timeouts', async () => {
  const timeoutCalls = [];
  const intervalTimers = [];
  const h = loadClientHarness({
    setTimeout(fn, delay){
      timeoutCalls.push(delay);
      return { fn, delay };
    },
    clearTimeout(){},
    setInterval(fn, delay){
      var timer = { fn, delay, unref(){} };
      intervalTimers.push(timer);
      return timer;
    },
    clearInterval(){},
    clientOptions: {
      heartbeatFallbackMs: 1000,
      autoReconnect: false
    }
  });
  h.client.start();
  const ws = h.FakeWebSocket.instances[0];
  ws.open();
  ws.message({ type: 'helloAck', payload: { version: '1.0', heartbeatMs: 1000 } });
  await new Promise((resolve) => setTimeout(resolve, 0));

  assert.equal(intervalTimers.length, 1);
  intervalTimers[0].fn();
  intervalTimers[0].fn();

  const pingFrames = h.sentFrames.filter((frame) => frame.type === 'ping');
  assert.equal(pingFrames.length, 2);
  assert.equal(timeoutCalls.includes(12000), false);
  assert.equal(h.protocolErrors.length, 0);
});

function retryHarness(options = {}){
  const browser = Object.assign(new EventTarget(), { navigator: { onLine: true }, document: new EventTarget() });
  const timers = new Map();
  const h = loadClientHarness({
    browser: { navigator: browser.navigator, document: browser.document,
      addEventListener: browser.addEventListener.bind(browser), removeEventListener: browser.removeEventListener.bind(browser) },
    setTimeout(fn, ms){ timers.set(fn, ms); return fn; },
    clearTimeout(fn){ timers.delete(fn); },
    ...options
  });
  h.client.start();
  return { ...h, browser, timers, sockets: h.FakeWebSocket.instances,
    fire(){
      assert.equal(timers.size, 1);
      const [[fn, delay]] = timers;
      timers.delete(fn);
      fn();
      return delay;
    },
    online(value){
      browser.navigator.onLine = value;
      browser.dispatchEvent(new Event(value ? 'online' : 'offline'));
    },
    hide(value){
      browser.document.hidden = value;
      browser.document.dispatchEvent(new Event('visibilitychange'));
    }
  };
}

test('manual retry consumes only one scheduled table attempt and preserves automatic backoff', () => {
  const h = retryHarness();
  assert.equal(h.client.retryNow(), false);
  h.sockets[0].close(1006);
  const [stale] = h.timers.keys();
  assert.equal(h.client.canRetryNow(), true);
  assert.equal(h.client.retryNow(), true);
  assert.equal(h.client.retryNow(), false);
  assert.equal(h.timers.size, 0);
  h.sockets[1].open();
  assert.equal(h.client.retryNow(), false);
  h.sockets[1].close(1006);
  stale();
  assert.equal(h.sockets.length, 2);
  assert.equal(h.fire(), 1000);
  h.sockets[2].close(1006);
  h.hide(true);
  assert.equal(h.client.retryNow(), false);
  h.online(false);
  h.hide(false);
  assert.equal(h.client.retryNow(), false);
  h.online(true);
  assert.equal(h.sockets.length, 4);
  h.sockets[3].close(4001);
  assert.equal(h.client.retryNow(), false);
  h.client.destroy();
  for (const mode of ['table', 'lobby']){
    const other = retryHarness({ clientOptions: { mode } });
    other.sockets[0].close(1006);
    if (mode === 'lobby') assert.equal(other.client.retryNow(), false);
    other.client.destroy();
    assert.equal(other.client.retryNow(), false);
    assert.equal(other.sockets.length, 1);
  }
});

test('table recovery pauses without spending attempts and wakes exactly once when visible and online', () => {
  const h = retryHarness();
  h.sockets[0].close(1006);
  const [stale] = h.timers.keys();
  h.online(false);
  assert.equal(h.timers.size, 0);
  h.hide(true);
  h.online(true);
  assert.equal(h.sockets.length, 1);
  h.hide(false);
  h.online(true);
  assert.equal(h.sockets.length, 2);
  h.sockets[1].close(1006);
  stale();
  assert.equal(h.sockets.length, 2, 'a stale callback cannot accelerate the next retry');
  assert.equal(h.fire(), 1000);
  h.hide(true);
  h.sockets[2].close(1006);
  h.online(false);
  h.hide(false);
  assert.equal(h.timers.size, 0);
  assert.equal(h.sockets.length, 3);
  h.online(true);
  assert.equal(h.sockets.length, 4);
  assert.equal(h.statuses.filter(s => s.status === 'reconnect_attempt').length, 3);
  h.client.destroy();
});

test('retry slows through repeated authentication without a table snapshot and resets on recovery', () => {
  const h = retryHarness();
  for (const delay of [500, 1000, 2000, 4000, 8000, 15000, 15000]){
    h.sockets.at(-1).close(1006);
    assert.equal(h.fire(), delay);
    h.sockets.at(-1).open();
    h.sockets.at(-1).message({ type: 'authOk' });
  }
  h.client.confirmRecovery();
  h.sockets.at(-1).close(1006);
  assert.equal(h.fire(), 500);
  h.client.destroy();
});

test('destroy and terminal closes prevent wake events from reviving a table', () => {
  for (const code of [1000, 4001, 1006]){
    const h = retryHarness();
    h.online(false);
    h.sockets[0].close(code);
    if (code === 1006) h.client.destroy();
    h.online(true);
    h.hide(false);
    assert.equal(h.sockets.length, 1);
    assert.equal(h.timers.size, 0);
  }
});

test('a guest starting offline waits for connectivity before the first handshake', () => {
  const browser = new EventTarget();
  const navigator = { onLine: false };
  const h = loadClientHarness({
    browser: { navigator, addEventListener: browser.addEventListener.bind(browser), removeEventListener: browser.removeEventListener.bind(browser) },
    clientOptions: { guestToken: 'guest' }
  });
  h.client.start();
  assert.equal(h.FakeWebSocket.instances.length, 0);
  navigator.onLine = true;
  browser.dispatchEvent(new Event('online'));
  assert.equal(h.FakeWebSocket.instances.length, 1);
  h.client.destroy();
});

test('a late token response and old socket frames cannot authenticate or tear down the replacement', async () => {
  let release;
  const h = retryHarness({ clientOptions: { getAccessToken: () => new Promise(resolve => { release = resolve; }) } });
  const first = h.sockets[0];
  first.open();
  first.message({ type: 'helloAck' });
  first.close(1006);
  h.fire();
  const next = h.sockets[1];
  next.open();
  release('expired');
  await new Promise(resolve => setImmediate(resolve));
  first.message({ type: 'authOk' });
  first.close(1006);
  assert.deepEqual(h.sentFrames.map(f => f.type), ['hello', 'hello']);
  assert.equal(h.timers.size, 0);
  assert.equal(h.client.isReady(), false);
  next.message({ type: 'authOk' });
  assert.equal(h.client.isReady(), true);
  h.client.destroy();
});

test('poker ws client auto-reconnects after abnormal close and re-authenticates', async () => {
  const h = loadClientHarness({
    clientOptions: {
      reconnectBaseMs: 5,
      reconnectMaxMs: 5,
      heartbeatFallbackMs: 5
    }
  });
  h.client.start();
  const ws1 = h.FakeWebSocket.instances[0];
  ws1.open();
  ws1.message({ type: 'helloAck', payload: { version: '1.0', heartbeatMs: 5 } });
  await new Promise((resolve) => setTimeout(resolve, 0));
  ws1.message({ type: 'authOk', payload: { roomId: 'table_test_1' } });

  ws1.close(1006, 'abnormal_close');
  await new Promise((resolve) => setTimeout(resolve, 12));

  assert.equal(h.FakeWebSocket.instances.length, 2);
  const ws2 = h.FakeWebSocket.instances[1];
  ws2.open();
  ws2.message({ type: 'helloAck', payload: { version: '1.0', heartbeatMs: 5 } });
  await new Promise((resolve) => setTimeout(resolve, 0));
  ws2.message({ type: 'authOk', payload: { roomId: 'table_test_1' } });

  const reconnectStatus = h.statuses.find((entry) => entry.status === 'reconnecting');
  assert.equal(!!reconnectStatus, true);
  assert.equal(reconnectStatus.data.code, 1006);
  const sendTypes = h.sentFrames.map((frame) => frame.type);
  assert.equal(sendTypes.filter((type) => type === 'hello').length >= 2, true);
  assert.equal(sendTypes.filter((type) => type === 'auth').length >= 2, true);
  assert.equal(sendTypes.filter((type) => type === 'table_state_sub').length >= 2, true);
});

test('poker ws client can request an explicit gameplay snapshot over the live socket', async () => {
  const h = loadClientHarness();
  h.client.start();
  const ws = h.FakeWebSocket.instances[0];
  ws.open();
  ws.message({ type: 'helloAck', payload: { version: '1.0' } });
  await new Promise((resolve) => setTimeout(resolve, 0));
  ws.message({ type: 'authOk', payload: { roomId: 'table_test_1' } });

  const sentBefore = h.sentFrames.length;
  const requestId = h.client.requestGameplaySnapshot();

  assert.equal(typeof requestId, 'string');
  assert.equal(h.sentFrames.length, sentBefore + 1);
  assert.equal(h.sentFrames[sentBefore].type, 'table_state_sub');
  assert.equal(h.sentFrames[sentBefore].payload.tableId, 'table_test_1');
  assert.equal(h.sentFrames[sentBefore].payload.view, 'snapshot');
});

test('poker ws client supports lobby subscription snapshots without a table id', async () => {
  const h = loadClientHarness({
    clientOptions: {
      mode: 'lobby',
      tableId: ''
    }
  });
  h.client.start();
  const ws = h.FakeWebSocket.instances[0];
  ws.open();
  ws.message({ type: 'helloAck', payload: { version: '1.0' } });
  await new Promise((resolve) => setTimeout(resolve, 0));
  ws.message({ type: 'authOk', payload: { sessionId: 'session_lobby' } });

  assert.equal(h.sentFrames[2].type, 'lobby_subscribe');
  assert.equal(Object.prototype.hasOwnProperty.call(h.sentFrames[2], 'roomId'), false);

  ws.message({ type: 'lobby_snapshot', payload: { tables: [{ tableId: 'table_a', status: 'LOBBY', seatCount: 1, maxPlayers: 6 }] } });

  assert.equal(h.lobbySnapshots.length, 1);
  assert.equal(h.lobbySnapshots[0].kind, 'lobby_snapshot');
  assert.equal(h.lobbySnapshots[0].initial, true);
  assert.equal(h.lobbySnapshots[0].payload.tables[0].tableId, 'table_a');
});

test('poker ws client start is idempotent and avoids duplicate sockets', () => {
  const h = loadClientHarness({
    clientOptions: {
      mode: 'lobby',
      tableId: ''
    }
  });
  h.client.start();
  h.client.start();
  assert.equal(h.FakeWebSocket.instances.length, 1);
});

test('poker ws client rejects pending commands on close', async () => {
  const h = loadClientHarness();
  h.client.start();
  const ws = h.FakeWebSocket.instances[0];
  ws.open();
  ws.message({ type: 'helloAck', payload: { version: '1.0' } });
  await new Promise((resolve) => setTimeout(resolve, 0));
  ws.message({ type: 'authOk', payload: { roomId: 'table_test_1' } });

  const actPromise = h.client.sendAct({ handId: 'h1', action: 'CHECK' }, 'act_req_close');
  ws.close(1006, 'abnormal_close');
  await assert.rejects(actPromise, (err) => err && err.code === 'ws_closed');
  const closeLogs = getLogEntries(h.logs, 'poker_ws_close');
  assert.equal(closeLogs.length > 0, true);
  assert.equal(closeLogs[0].data.code, 1006);
  assert.equal(closeLogs[0].data.reason, 'abnormal_close');
});

test('poker ws client logs socket error and destroy', () => {
  const h = loadClientHarness();
  h.client.start();
  const ws = h.FakeWebSocket.instances[0];
  ws.open();
  if (ws.onerror) ws.onerror({ message: 'network_down' });
  h.client.destroy();
  const errLog = getLogEntries(h.logs, 'poker_ws_error')[0];
  assert.equal(errLog.data.message, 'network_down');
  const destroyLog = getLogEntries(h.logs, 'poker_ws_destroy')[0];
  assert.equal(!!destroyLog, true);
});

test('poker ws client logs constructor exceptions', () => {
  const source = fs.readFileSync(new URL('../poker/poker-ws-client.js', import.meta.url), 'utf8');
  const logs = [];
  function ThrowingWebSocket(){
    throw new Error('ctor_failed_for_test');
  }
  const context = {
    window: {
      KLog: { log: (kind, data) => logs.push({ kind, data }) },
      WebSocket: ThrowingWebSocket
    },
    Date,
    Math,
    JSON,
    setTimeout,
    clearTimeout
  };
  context.window.window = context.window;
  vm.runInNewContext(source, context);
  const client = context.window.PokerWsClient.create({ tableId: 'table_test_1' });
  assert.throws(() => client.start(), /ctor_failed_for_test/);
  const exceptionLogs = getLogEntries(logs, 'poker_ws_exception');
  assert.equal(exceptionLogs.length, 1);
  assert.equal(exceptionLogs[0].data.phase, 'ws_ctor');
});


test('poker ws client uses preview build WS endpoint when available', () => {
  const h = loadClientHarness({
    buildInfo: { isPreview: true, pokerWsUrl: null, pokerWsPreviewUrl: 'wss://ws-preview.kcswh.pl/ws' }
  });
  h.client.start();
  assert.equal(h.FakeWebSocket.instances[0].url, 'wss://ws-preview.kcswh.pl/ws');
});

test('poker ws client uses production build WS endpoint when not preview', () => {
  const h = loadClientHarness({
    buildInfo: { isPreview: false, pokerWsUrl: 'wss://ws.kcswh.pl/ws', pokerWsPreviewUrl: 'wss://ws-preview.kcswh.pl/ws' }
  });
  h.client.start();
  assert.equal(h.FakeWebSocket.instances[0].url, 'wss://ws.kcswh.pl/ws');
});

test('poker ws client falls back to hardcoded production WS endpoint when config missing', () => {
  const h = loadClientHarness();
  h.client.start();
  assert.equal(h.FakeWebSocket.instances[0].url, 'wss://ws.kcswh.pl/ws');
});

test('poker ws client preview build overrides production globals when preview URL exists', () => {
  const h = loadClientHarness({
    buildInfo: { isPreview: true, pokerWsUrl: 'wss://ws.kcswh.pl/ws', pokerWsPreviewUrl: 'wss://ws-preview.kcswh.pl/ws' },
    pokerWsUrlOverride: 'wss://ws.override.prod/ws',
    pokerWsEndpointOverride: 'wss://ws.override.endpoint/ws'
  });
  h.client.start();
  assert.equal(h.FakeWebSocket.instances[0].url, 'wss://ws-preview.kcswh.pl/ws');
});


test('approved native Stage parent selects Preview WS over Production globals without changing branch context', () => {
  const h = loadClientHarness({
    buildInfo: { context: 'branch-deploy', isPreview: false, isBranchDeploy: true, stageParent: true, pokerWsUrl: 'wss://ws-preview.kcswh.pl/ws', pokerWsPreviewUrl: 'wss://ws-preview.kcswh.pl/ws' },
    pokerWsUrlOverride: 'wss://ws.override.prod/ws'
  });
  h.client.start();
  assert.equal(h.FakeWebSocket.instances[0].url, 'wss://ws-preview.kcswh.pl/ws');
});
