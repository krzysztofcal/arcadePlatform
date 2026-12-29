import '../_setup/poker-deal-secret.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

import {
  buildBootstrappedPokerState,
  buildNextHandStateFromSettled
} from '../../ws-server/poker/engine/poker-engine.mjs';
import {
  applyAction,
  needsBlindRunout,
  runOutBlinds
} from '../../ws-server/poker/shared/poker-action-reducer.mjs';
import { applyLeaveTable } from '../../ws-server/poker/snapshot-runtime/poker-reducer.mjs';
import { computeSharedLegalActions } from '../../ws-server/poker/shared/poker-primitives.mjs';
import { computeShowdown } from '../../ws-server/poker/shared/settlement/poker-showdown.mjs';
import { projectRoomCoreSnapshot } from '../../ws-server/poker/read-model/room-core-snapshot.mjs';
import { buildStateSnapshotPayload } from '../../ws-server/poker/read-model/state-snapshot.mjs';
import { DEFAULT_TOURNAMENT_RULES } from '../../shared/poker-domain/tournament.mjs';

/** Real views of the poker server, made with the real engine, for tests of the 3D table. */
function loadSettlementHook() {
  const source = fs.readFileSync(path.join(process.cwd(), 'poker', 'poker-v2.js'), 'utf8');
  const sandbox = {
    window: { __RUNNING_POKER_UI_TESTS__: true, location: { search: '' } },
    document: { readyState: 'loading', addEventListener() {}, getElementById() { return null; }, querySelector() { return null; } },
    URLSearchParams,
    Date,
    console
  };
  sandbox.window.document = sandbox.document;
  vm.createContext(sandbox);
  vm.runInContext(source, sandbox, { filename: 'poker/poker-v2.js' });
  return sandbox.window.__POKER_V2_TEST_HOOKS__.buildSettlementPresentation;
}

export const settlementHook = loadSettlementHook();

export function bestHandHook(holeCards, board) {
  if (!Array.isArray(holeCards) || holeCards.length !== 2 || !Array.isArray(board) || board.length < 3) return null;
  const toCard = (c) => {
    const r = c.slice(0, -1);
    const rank = r === 'A' ? 14 : r === 'K' ? 13 : r === 'Q' ? 12 : r === 'J' ? 11 : r === 'T' ? 10 : Number(r);
    return { r: rank, s: c.slice(-1) };
  };
  const res = computeShowdown({
    community: board.map(toCard),
    players: [{ userId: 'p', holeCards: holeCards.map(toCard) }]
  });
  const hand = res?.handsByUserId?.p;
  if (!hand) return null;
  return { name: hand.name, cards: hand.best5.map((c) => `${c.r === 14 ? 'A' : c.r === 13 ? 'K' : c.r === 12 ? 'Q' : c.r === 11 ? 'J' : c.r === 10 ? 'T' : c.r}${c.s}`) };
}

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateSnapshots(totalHands, seed) {
  const rng = mulberry32(seed);
  const tableId = `table-3d-${seed}`;
  const viewerId = 'viewer';
  let version = 1;
  let nowCounter = 1_700_000_000_000;
  let botSeq = 0;

  const coreState = {
    version: 1,
    roomId: tableId,
    members: [
      { userId: viewerId, seat: 1 },
      { userId: 'bot_1', seat: 2 },
      { userId: 'bot_2', seat: 3 },
      { userId: 'bot_3', seat: 4 }
    ],
    seats: { viewer: 1, bot_1: 2, bot_2: 3, bot_3: 4 },
    seatDetailsByUserId: {
      viewer: { isBot: false, botProfile: null },
      bot_1: { isBot: true, botProfile: 'NORMAL' },
      bot_2: { isBot: true, botProfile: 'TIGHT' },
      bot_3: { isBot: true, botProfile: 'LOOSE' }
    },
    pokerState: null
  };
  botSeq = 3;

  const profiles = {
    viewer: { handle: 'hero', displayName: 'Hero', avatar: { type: 'default', variant: 'spade' } }
  };

  function makePayload(state) {
    version += rng() < 0.25 ? 2 : 1; // test version gaps naturally
    const youSeat = coreState.seats[viewerId] ?? null;
    const snap = projectRoomCoreSnapshot({
      tableId,
      roomId: tableId,
      coreState: { ...coreState, version, pokerState: state },
      members: coreState.members,
      userId: viewerId,
      youSeat,
      publicProfilesByUserId: profiles
    });
    const payload = buildStateSnapshotPayload({
      tableSnapshot: { ...snap, tableId, stateVersion: version, youSeat, members: coreState.members },
      userId: viewerId
    });
    return JSON.parse(JSON.stringify(payload));
  }

  function pickEngineAction(state, actor, handNo) {
    const legal = computeSharedLegalActions({ statePublic: state, userId: actor });
    const actions = legal.actions;
    const r = rng();
    if (handNo % 5 === 1 && actions.includes('FOLD') && r < 0.55) return { type: 'FOLD' };
    if (actions.includes('FOLD') && r < 0.22) return { type: 'FOLD' };
    if (actions.includes('RAISE') && r < 0.50) {
      const amt = rng() < 0.55
        ? legal.maxRaiseTo
        : legal.minRaiseTo + Math.floor(rng() * (legal.maxRaiseTo - legal.minRaiseTo + 1));
      return { type: 'RAISE', amount: amt };
    }
    if (actions.includes('BET') && r < 0.50) {
      const amt = rng() < 0.45
        ? legal.maxBetAmount
        : legal.minBetAmount + Math.floor(rng() * (legal.maxBetAmount - legal.minBetAmount + 1));
      return { type: 'BET', amount: amt };
    }
    if (actions.includes('CALL')) return { type: 'CALL' };
    if (actions.includes('CHECK')) return { type: 'CHECK' };
    return { type: actions[0] };
  }

  const stream = [];
  const engineStats = {
    acceptedActions: { FOLD: 0, CHECK: 0, CALL: 0, BET: 0, RAISE: 0 },
    headsUp: 0,
    blindRunout: 0,
    preflopAllInRunout: 0,
    bust: 0,
    rebuy: 0,
    join: 0,
    leave: 0,
    leftOutOfTurn: 0,
    viewerNotDealtIn: 0
  };

  let pokerState = null;

  for (let h = 1; h <= totalHands; h += 1) {
    const wantHeadsUp = (h % 35 >= 1 && h % 35 <= 6);
    const wantBlindRunout = wantHeadsUp && h % 35 === 3;
    let wantViewerOut = !wantHeadsUp && h % 29 === 0;

    if (pokerState) {
      // Between-hand leaves & joins
      for (const m of coreState.members.slice()) {
        if (m.userId === viewerId) continue;
        const st = Number(pokerState.stacks[m.userId] ?? 0);
        const dropForHeadsUp = wantHeadsUp && coreState.members.length > 2;
        if (dropForHeadsUp || st < 2 || (!wantHeadsUp && coreState.members.length > 2 && rng() < 0.08)) {
          if (st < 2) engineStats.bust += 1;
          if (!dropForHeadsUp && st < 2 && rng() < 0.5) {
            pokerState.stacks[m.userId] = 100 + Math.floor(rng() * 400);
            engineStats.rebuy += 1;
          } else {
            coreState.members = coreState.members.filter((x) => x.userId !== m.userId);
            delete coreState.seats[m.userId];
            delete coreState.seatDetailsByUserId[m.userId];
            delete pokerState.stacks[m.userId];
            engineStats.leave += 1;
          }
        }
      }
      const minPlayers = wantViewerOut ? 3 : 2;
      const targetCount = wantHeadsUp ? 2 : Math.max(minPlayers, Math.min(6, 2 + Math.floor(rng() * 5)));
      while (coreState.members.length < targetCount) {
        const occupied = new Set(coreState.members.map((m) => m.seat));
        let seatNo = 2;
        while (occupied.has(seatNo)) seatNo += 1;
        const id = `bot_${++botSeq}`;
        coreState.members.push({ userId: id, seat: seatNo });
        coreState.seats[id] = seatNo;
        coreState.seatDetailsByUserId[id] = { isBot: true, botProfile: 'NORMAL' };
        pokerState.stacks[id] = wantBlindRunout ? 3 : 60 + Math.floor(rng() * 440);
        engineStats.join += 1;
      }
      coreState.members.sort((a, b) => a.seat - b.seat);

      // Ensure at least 2 bots if viewer sits out
      if (wantViewerOut && coreState.members.filter((m) => m.userId !== viewerId && Number(pokerState.stacks[m.userId] ?? 0) >= 2).length < 2) {
        wantViewerOut = false;
      }

      // Viewer bust / sit-out / rebuy
      const viewerStack = Number(pokerState.stacks[viewerId] ?? 0);
      if (viewerStack < 2) {
        engineStats.bust += 1;
        if (!wantViewerOut) {
          pokerState.stacks[viewerId] = 120 + Math.floor(rng() * 380);
          engineStats.rebuy += 1;
        }
      }
      pokerState.sitOutByUserId = wantViewerOut ? { [viewerId]: true } : {};
    }

    // Build next hand
    let nextHand;
    if (!pokerState) {
      const startingStacks = { viewer: 250, bot_1: 180, bot_2: 400, bot_3: 90 };
      nextHand = buildBootstrappedPokerState({ tableId, coreState: { ...coreState, version: h }, startingStacks });
    } else {
      let stakes = null;
      if (wantBlindRunout && coreState.members.length === 2) {
        const minStack = Math.min(...coreState.members.map((m) => Number(pokerState.stacks[m.userId] ?? 0)));
        if (minStack >= 2) stakes = { sb: minStack + 2, bb: (minStack + 2) * 2 };
      }
      nextHand = buildNextHandStateFromSettled({
        tableId,
        coreState: { ...coreState, version: h },
        settledState: pokerState,
        nextVersion: h,
        stakes
      });
    }
    if (!nextHand) throw new Error(`Failed to bootstrap hand ${h}`);

    // If a bot busted during next-hand rebuy wasn't enough (e.g. stack === 1 for viewer was not used), top up if needed
    pokerState = nextHand;
    if (pokerState.handSeats.length === 2) engineStats.headsUp += 1;
    if (!pokerState.handSeats.some((s) => s.userId === viewerId)) engineStats.viewerNotDealtIn += 1;

    // Stamp deterministic turn timers
    if (pokerState.turnUserId) {
      nowCounter += 1000;
      pokerState.turnStartedAt = nowCounter;
      pokerState.turnDeadlineAt = nowCounter + 20_000;
    }

    stream.push({ hand: h, payload: makePayload(pokerState), handSeats: pokerState.handSeats.map((s) => ({ ...s })), meta: { start: true, blindRunout: needsBlindRunout(pokerState) } });

    if (needsBlindRunout(pokerState)) {
      engineStats.blindRunout += 1;
      nowCounter += 500;
      pokerState = runOutBlinds(pokerState, new Date(nowCounter).toISOString());
      stream.push({ hand: h, payload: makePayload(pokerState), meta: { settled: true } });
      continue;
    }

    let steps = 0;
    let midHandEventDone = false;
    while (pokerState.phase !== 'SETTLED') {
      steps += 1;
      assert.ok(steps < 80, `Hand ${h} stuck`);
      const actor = pokerState.turnUserId;
      assert.ok(actor, `Expected actor in hand ${h}`);
      const phaseBefore = pokerState.phase;
      const move = pickEngineAction(pokerState, actor, h);
      nowCounter += 500;
      const res = applyAction({
        pokerState,
        userId: actor,
        action: move.type,
        amount: move.amount,
        nowIso: new Date(nowCounter).toISOString()
      });
      assert.equal(res.ok, true, `Rejected legal action ${JSON.stringify(move)}`);
      engineStats.acceptedActions[res.action] += 1;
      pokerState = res.state;
      if (pokerState.turnUserId) {
        nowCounter += 100;
        pokerState.turnStartedAt = nowCounter;
        pokerState.turnDeadlineAt = nowCounter + 20_000;
      }

      if (pokerState.phase === 'SETTLED' && phaseBefore === 'PREFLOP' && pokerState.showdown?.reason === 'computed') {
        engineStats.preflopAllInRunout += 1;
      }
      stream.push({ hand: h, payload: makePayload(pokerState), meta: { action: res.action } });

      // Somebody with cards leaves while another player is on turn
      if (pokerState.phase !== 'SETTLED' && !midHandEventDone && h % 40 === 7) {
        const inHand = pokerState.handSeats.map((s) => s.userId).filter((u) => !pokerState.foldedByUserId?.[u] && !pokerState.leftTableByUserId?.[u]);
        const goes = inHand.find((u) => u !== viewerId && u !== pokerState.turnUserId && pokerState.stacks[u] > 0);
        if (goes && inHand.length > 2) {
          midHandEventDone = true;
          pokerState = applyLeaveTable(pokerState, { userId: goes }).state;
          coreState.members = coreState.members.filter((m) => m.userId !== goes);
          delete coreState.seats[goes];
          delete coreState.seatDetailsByUserId[goes];
          engineStats.leave += 1;
          engineStats.leftOutOfTurn += 1;
          stream.push({ hand: h, payload: makePayload(pokerState), meta: { outOfTurnLeave: goes } });
        }
      }

      // Mid-hand waiting join / leave or folded leave
      if (pokerState.phase !== 'SETTLED' && !midHandEventDone && h % 25 === 0) {
        midHandEventDone = true;
        if (coreState.members.length < 6) {
          const occupied = new Set(coreState.members.map((m) => m.seat));
          let seatNo = 2;
          while (occupied.has(seatNo)) seatNo += 1;
          const waitId = `bot_${++botSeq}`;
          coreState.members.push({ userId: waitId, seat: seatNo });
          coreState.members.sort((a, b) => a.seat - b.seat);
          coreState.seats[waitId] = seatNo;
          coreState.seatDetailsByUserId[waitId] = { isBot: true, botProfile: 'NORMAL' };
          pokerState.stacks = { ...pokerState.stacks, [waitId]: 250 };
          pokerState.waitingForNextHandByUserId = { ...(pokerState.waitingForNextHandByUserId || {}), [waitId]: true };
          engineStats.join += 1;
          stream.push({ hand: h, payload: makePayload(pokerState), meta: { midJoin: waitId } });
          if (rng() < 0.5) {
            coreState.members = coreState.members.filter((m) => m.userId !== waitId);
            delete coreState.seats[waitId];
            delete coreState.seatDetailsByUserId[waitId];
            delete pokerState.stacks[waitId];
            delete pokerState.waitingForNextHandByUserId[waitId];
            engineStats.leave += 1;
            stream.push({ hand: h, payload: makePayload(pokerState), meta: { midLeave: waitId } });
          }
        } else {
          const foldedBot = coreState.members.find((m) => m.userId !== viewerId && pokerState.foldedByUserId?.[m.userId]);
          if (foldedBot) {
            coreState.members = coreState.members.filter((m) => m.userId !== foldedBot.userId);
            delete coreState.seats[foldedBot.userId];
            delete coreState.seatDetailsByUserId[foldedBot.userId];
            delete pokerState.stacks[foldedBot.userId];
            pokerState.leftTableByUserId = { ...(pokerState.leftTableByUserId || {}), [foldedBot.userId]: true };
            engineStats.leave += 1;
            stream.push({ hand: h, payload: makePayload(pokerState), meta: { midFoldedLeave: foldedBot.userId } });
          }
        }
      }
    }
  }

  return { stream, engineStats };
}

/** One whole tournament of six with rising blinds, as the tournament runtime plays it: seats stay, nobody without chips is dealt in. */
export function generateTournament(seed) {
  const rng = mulberry32(seed), tableId = `cup-3d-${seed}`, viewerId = 'viewer';
  const ids = [viewerId, 'bot_1', 'person_2', 'bot_3', 'bot_4', 'bot_5'], members = ids.map((userId, i) => ({ userId, seat: i + 1 }));
  const coreState = {
    version: 1, roomId: tableId, members, seats: Object.fromEntries(members.map((m) => [m.userId, m.seat])),
    seatDetailsByUserId: Object.fromEntries(ids.map((u) => [u, u.startsWith('bot') ? { isBot: true, botProfile: 'NORMAL' } : { isBot: false, botProfile: null }])), pokerState: null
  };
  const { levels, startingStack } = DEFAULT_TOURNAMENT_RULES, stream = [], places = {};
  const alive = (state) => ids.filter((u) => Number(state.stacks[u]) > 0);
  let version = 1, now = 1_700_000_000_000, state = null;
  const view = (hand, meta = {}) => {
    version += 1;
    if (state.turnUserId) { now += 100; state.turnStartedAt = now; state.turnDeadlineAt = now + 20_000; }
    const youSeat = 1, snap = projectRoomCoreSnapshot({ tableId, roomId: tableId, coreState: { ...coreState, version, pokerState: state }, members, userId: viewerId, youSeat });
    const level = Math.min(levels.length, 1 + Math.floor((hand - 1) / 4)), over = alive(state).length === 1 && state.phase === 'SETTLED';
    const tournamentRuntime = { tableView: () => ({ tournamentId: 'cup', state: over && meta.closing ? 'FINISHED' : 'RUNNING', level, blinds: levels[level - 1], playersLeft: alive(state).length, seats: 6 }) };
    const payload = buildStateSnapshotPayload({ tableSnapshot: { ...snap, tableId, stateVersion: version, youSeat, members }, userId: viewerId, tournamentRuntime });
    stream.push({ hand, meta, payload: JSON.parse(JSON.stringify(payload)) });
  };
  for (let h = 1; ; h += 1) {
    const stakes = levels[Math.min(levels.length, 1 + Math.floor((h - 1) / 4)) - 1], before = state ? alive(state) : ids;
    state = state
      ? buildNextHandStateFromSettled({ tableId, coreState: { ...coreState, version: h }, settledState: { ...state, sitOutByUserId: {}, pendingAutoSitOutByUserId: {} }, nextVersion: h, stakes })
      : buildBootstrappedPokerState({ tableId, coreState: { ...coreState, version: h }, startingStacks: Object.fromEntries(ids.map((u) => [u, startingStack])), stakes });
    assert.ok(state && h < 400, 'the tournament goes on until one player has all chips');
    view(h, { start: true, dealt: before });
    if (needsBlindRunout(state)) { now += 500; state = runOutBlinds(state, new Date(now).toISOString()); view(h, { settled: true }); }
    while (state.phase !== 'SETTLED') {
      const actor = state.turnUserId, legal = computeSharedLegalActions({ statePublic: state, userId: actor }), can = (a) => legal.actions.includes(a), r = rng();
      const move = can('FOLD') && r < 0.4 ? { type: 'FOLD' } : can('RAISE') && r > 0.85 ? { type: 'RAISE', amount: rng() < 0.5 ? legal.maxRaiseTo : legal.minRaiseTo }
        : can('BET') && r > 0.8 ? { type: 'BET', amount: legal.minBetAmount } : { type: can('CALL') ? 'CALL' : can('CHECK') ? 'CHECK' : legal.actions[0] };
      now += 500;
      const res = applyAction({ pokerState: state, userId: actor, action: move.type, amount: move.amount, nowIso: new Date(now).toISOString() });
      assert.equal(res.ok, true);
      state = res.state;
      view(h, { action: res.action });
    }
    const left = alive(state);
    for (const u of before) if (!left.includes(u)) places[u] = left.length + 1;
    if (left.length === 1) { places[left[0]] = 1; view(h, { closing: true }); return { stream, places, hands: h, ids }; }
  }
}
