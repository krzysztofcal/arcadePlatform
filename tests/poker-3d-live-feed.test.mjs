import './_setup/poker-deal-secret.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

import {
  buildBootstrappedPokerState,
  buildNextHandStateFromSettled
} from '../ws-server/poker/engine/poker-engine.mjs';
import {
  applyAction,
  needsBlindRunout,
  runOutBlinds
} from '../ws-server/poker/shared/poker-action-reducer.mjs';
import { computeSharedLegalActions } from '../ws-server/poker/shared/poker-primitives.mjs';
import { computeShowdown } from '../ws-server/poker/shared/settlement/poker-showdown.mjs';
import { projectRoomCoreSnapshot } from '../ws-server/poker/read-model/room-core-snapshot.mjs';
import { buildStateSnapshotPayload } from '../ws-server/poker/read-model/state-snapshot.mjs';
import { createLiveFeed } from '../poker/table3d/src/live-feed.mjs';

const CARD_RE = /^(?:10|[2-9TJQKA])[SHDC]$/;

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

const settlementHook = loadSettlementHook();

function bestHandHook(holeCards, board) {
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

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function deepFreeze(value) {
  if (!value || typeof value !== 'object') return value;
  Object.freeze(value);
  for (const child of Array.isArray(value) ? value : Object.values(value)) deepFreeze(child);
  return value;
}

function collectCards(value, out = []) {
  if (typeof value === 'string') {
    if (CARD_RE.test(value)) out.push(value);
    return out;
  }
  if (Array.isArray(value)) {
    for (const item of value) collectCards(item, out);
  } else if (value && typeof value === 'object') {
    for (const item of Object.values(value)) collectCards(item, out);
  }
  return out;
}

function allowedCardsForPayload(payload) {
  const allowed = new Set();
  for (const c of payload.public?.board?.cards || []) allowed.add(c);
  for (const c of payload.private?.holeCards || []) allowed.add(c);
  for (const entry of payload.public?.showdown?.revealedShowdownParticipants || []) {
    for (const c of entry.holeCards || []) allowed.add(c);
  }
  return allowed;
}

function assertNoHiddenCardLeak(events, payload, label) {
  const allowed = allowedCardsForPayload(payload);
  for (const ev of events) {
    for (const c of collectCards(ev)) {
      assert.ok(allowed.has(c), `${label}: leaked hidden card ${c} in ${ev.type}`);
    }
  }
  const raw = JSON.stringify(events);
  assert.equal(raw.includes('holeCardsByUserId'), false, `${label}: leaked holeCardsByUserId`);
  assert.equal(raw.includes('handSeed'), false, `${label}: leaked handSeed`);
  assert.equal(raw.includes('"deck"'), false, `${label}: leaked deck`);
}

function createReferenceScene() {
  const scene = {
    handId: null,
    phase: null,
    button: null,
    seats: new Map(),
    stacks: {},
    bets: {},
    pot: 0,
    board: [],
    folded: new Set(),
    actor: null,
    lastRefunds: [],
    lastAward: null
  };

  function checkTotals(ev) {
    const seatedIds = [...scene.seats.keys()];
    if (ev.stacks) {
      assert.deepEqual(Object.keys(ev.stacks).sort(), seatedIds.slice().sort(), `${ev.type}: stacks keys`);
      for (const id of seatedIds) assert.equal(ev.stacks[id], scene.stacks[id], `${ev.type}: stack ${id}`);
    }
    if (ev.bets) {
      assert.deepEqual(Object.keys(ev.bets).sort(), seatedIds.slice().sort(), `${ev.type}: bets keys`);
      for (const id of seatedIds) assert.equal(ev.bets[id], scene.bets[id], `${ev.type}: bet ${id}`);
    }
    if (Object.prototype.hasOwnProperty.call(ev, 'pot')) {
      const total = scene.pot + Object.values(scene.bets).reduce((s, v) => s + v, 0);
      assert.equal(ev.pot, total, `${ev.type}: pot mismatch`);
    }
  }

  function apply(ev) {
    switch (ev.type) {
      case 'sync': {
        const v = ev.view;
        scene.handId = v.handId;
        scene.phase = v.phase;
        scene.button = v.button;
        scene.seats = new Map(v.seats.map((s) => [s.userId, s.seatNo]));
        scene.stacks = { ...v.stacks };
        scene.bets = { ...v.bets };
        scene.pot = v.pot;
        scene.board = v.board.slice();
        scene.folded = new Set(v.folded);
        scene.actor = v.actor;
        scene.lastRefunds = [];
        scene.lastAward = null;
        break;
      }
      case 'leave':
        scene.pot += scene.bets[ev.who] || 0;
        scene.seats.delete(ev.who);
        delete scene.stacks[ev.who];
        delete scene.bets[ev.who];
        scene.folded.delete(ev.who);
        break;
      case 'join':
        scene.seats.set(ev.who, ev.seatNo);
        scene.stacks[ev.who] = ev.amount;
        scene.bets[ev.who] = 0;
        break;
      case 'rebuy':
        scene.stacks[ev.who] += ev.amount;
        break;
      case 'hand':
        scene.handId = ev.handId;
        scene.phase = 'PREFLOP';
        scene.button = ev.button;
        scene.board = [];
        scene.folded = new Set();
        scene.pot = 0;
        scene.actor = null;
        scene.lastRefunds = [];
        scene.lastAward = null;
        for (const id of scene.seats.keys()) scene.bets[id] = 0;
        break;
      case 'blind':
        scene.stacks[ev.who] -= ev.amount;
        scene.bets[ev.who] = (scene.bets[ev.who] || 0) + ev.amount;
        break;
      case 'deal':
        break;
      case 'turn':
        scene.actor = ev.who;
        break;
      case 'action':
        scene.actor = null;
        if (ev.action === 'FOLD') scene.folded.add(ev.who);
        else if (ev.amount > 0) {
          scene.stacks[ev.who] -= ev.amount;
          scene.bets[ev.who] = (scene.bets[ev.who] || 0) + ev.amount;
        }
        break;
      case 'street':
        scene.actor = null;
        scene.phase = ev.street;
        for (const id of Object.keys(scene.bets)) {
          scene.pot += scene.bets[id];
          scene.bets[id] = 0;
        }
        scene.board = scene.board.concat(ev.cards);
        break;
      case 'showdown':
        scene.actor = null;
        break;
      case 'refund':
        for (const id of Object.keys(scene.bets)) {
          scene.pot += scene.bets[id];
          scene.bets[id] = 0;
        }
        scene.stacks[ev.who] += ev.amount;
        scene.pot -= ev.amount;
        scene.lastRefunds.push({ who: ev.who, amount: ev.amount });
        break;
      case 'award':
        scene.actor = null;
        for (const id of Object.keys(scene.bets)) {
          scene.pot += scene.bets[id];
          scene.bets[id] = 0;
        }
        for (const p of ev.pots) {
          for (const [w, amt] of Object.entries(p.shares)) scene.stacks[w] += amt;
          scene.pot -= p.amount;
        }
        scene.lastAward = ev;
        break;
      case 'end':
        scene.phase = 'SETTLED';
        scene.actor = null;
        scene.pot = 0;
        for (const id of Object.keys(scene.bets)) scene.bets[id] = 0;
        break;
      default:
        assert.fail(`Unexpected event type ${ev.type}`);
    }
    checkTotals(ev);
  }

  return { scene, applyAll(events) { for (const ev of events) apply(ev); } };
}

// What a card or the button shows must be right too, not only the sums.
function assertCardsAndOrder(events, payload, handSeats, label) {
  const pub = payload.public;
  for (const ev of events) {
    if (ev.type === 'hand' || ev.type === 'deal') {
      const button = handSeats.findIndex((s) => s.seatNo === pub.hand.dealerSeatNo);
      const expected = handSeats.map((_, i) => handSeats[(button + 1 + i) % handSeats.length].userId);
      assert.deepEqual(ev.order, expected, `${label}: order`);
      if (ev.type === 'hand') assert.equal(ev.button, handSeats[button].userId, `${label}: button`);
      else assert.deepEqual(ev.you, expected.includes(payload.you.userId) ? payload.private.holeCards : null, `${label}: own cards`);
    } else if (ev.type === 'showdown') {
      const revealed = Object.fromEntries(pub.showdown.revealedShowdownParticipants.map((p) => [p.userId, p.holeCards]));
      assert.deepEqual(ev.hands, revealed, `${label}: revealed hands`);
    } else if (ev.type === 'street') {
      assert.equal(ev.extra === true, pub.showdown?.reason === 'all_folded', `${label}: extra street`);
    }
  }
}

function assertSceneMatchesSnapshot(scene, payload, label) {
  const pub = payload.public;
  const phase = pub.hand.status;
  assert.equal(scene.handId, pub.hand.handId, `${label}: handId`);
  assert.equal(scene.phase, phase, `${label}: phase`);
  assert.equal(scene.actor, pub.turn.userId, `${label}: actor`);
  assert.deepEqual(scene.board, pub.board.cards, `${label}: board`);

  const seatIds = pub.seats.map((s) => s.userId).sort();
  assert.deepEqual([...scene.seats.keys()].sort(), seatIds, `${label}: seated users`);
  for (const s of pub.seats) {
    assert.equal(scene.seats.get(s.userId), s.seatNo, `${label}: seatNo ${s.userId}`);
    assert.equal(scene.stacks[s.userId], pub.stacks[s.userId], `${label}: stack ${s.userId}`);
    const expectedBet = phase === 'SETTLED' ? 0 : (pub.betThisRoundByUserId[s.userId] ?? 0);
    assert.equal(scene.bets[s.userId], expectedBet, `${label}: bet ${s.userId}`);
  }

  const sumBets = Object.values(scene.bets).reduce((a, b) => a + b, 0);
  const expectedMiddlePot = phase === 'SETTLED' ? 0 : pub.pot.total - sumBets;
  assert.equal(scene.pot, expectedMiddlePot, `${label}: middle pot`);

  const expectedFolded = pub.seats.filter((s) => s.status === 'FOLDED').map((s) => s.userId).sort();
  assert.deepEqual([...scene.folded].sort(), expectedFolded, `${label}: folded`);

  if (phase === 'SETTLED' && scene.lastAward) {
    const pres = settlementHook({ showdown: pub.showdown, handSettlement: pub.handSettlement });
    assert.equal(pres.valid, true, `${label}: valid settlement`);
    const expectedWinners = [];
    const expectedPayouts = {};
    let expectedRefundTotal = 0;
    let actualRefundTotal = 0;
    for (const p of pres.pots) {
      if (p.kind === 'return') {
        expectedRefundTotal += p.amount;
        continue;
      }
      for (const r of p.recipients) {
        if (!expectedWinners.includes(r.userId)) expectedWinners.push(r.userId);
        expectedPayouts[r.userId] = (expectedPayouts[r.userId] || 0) + r.amount;
      }
    }
    for (const r of scene.lastRefunds) actualRefundTotal += r.amount;
    assert.equal(actualRefundTotal, expectedRefundTotal, `${label}: refund total`);
    assert.deepEqual(scene.lastAward.winners.slice().sort(), expectedWinners.sort(), `${label}: winners`);
    assert.deepEqual(scene.lastAward.amounts, expectedPayouts, `${label}: payouts`);
  }
}

function generateSnapshots(totalHands, seed) {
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

test('A & C: 2,000 hands complete stream through real engine & snapshot with zero extra syncs and zero leaks', () => {
  const { stream, engineStats } = generateSnapshots(2000, 0x20261227);
  const feed = createLiveFeed({ settlement: settlementHook, bestHand: bestHandHook });
  const ref = createReferenceScene();

  const feedStats = {
    syncs: 0,
    actions: { FOLD: 0, CHECK: 0, CALL: 0, BET: 0, RAISE: 0 },
    sidePot: 0,
    split: 0,
    allFolded: 0,
    refundComputed: 0,
    poisonChecked: 0
  };

  const poisonFeed = createLiveFeed({ settlement: settlementHook, bestHand: bestHandHook });

  for (let i = 0; i < stream.length; i += 1) {
    const { hand, payload, handSeats, meta } = stream[i];
    const frozen = deepFreeze(JSON.parse(JSON.stringify(payload)));
    const events = feed.push(frozen);
    assertNoHiddenCardLeak(events, payload, `A hand=${hand} idx=${i}`);
    assertCardsAndOrder(events, payload, handSeats, `A hand=${hand} idx=${i}`);
    // every frame shows exactly the move the engine accepted, by the player who was on turn
    assert.deepEqual(events.filter((e) => e.type === 'action').map((e) => [e.who, e.action]),
      meta.action ? [[stream[i - 1].payload.public.turn.userId, meta.action]] : [], `A hand=${hand} idx=${i}: move`);
    ref.applyAll(events);
    assertSceneMatchesSnapshot(ref.scene, payload, `A hand=${hand} idx=${i}`);

    for (const ev of events) {
      if (ev.type === 'sync') {
        feedStats.syncs += 1;
        assert.equal(i, 0, `Unexpected sync at idx=${i} hand=${hand} why=${ev.why}`);
      } else if (ev.type === 'action') {
        feedStats.actions[ev.action] += 1;
      } else if (ev.type === 'award') {
        if (payload.public.showdown?.reason === 'all_folded') feedStats.allFolded += 1;
        if (ev.pots.length > 1) feedStats.sidePot += 1;
        if (ev.pots.some((p) => p.winners.length > 1)) feedStats.split += 1;
      } else if (ev.type === 'refund') {
        if (payload.public.showdown?.reason !== 'all_folded') feedStats.refundComputed += 1;
      }
    }

    // Extra fields must not change the events of any frame; the whole view is compared on a sample
    const poisoned = JSON.parse(JSON.stringify(payload));
    poisoned.holeCardsByUserId = { bot_1: ['AS', 'KS'], viewer: ['2C', '3D'] };
    poisoned.deck = ['4C', '5C', '6C'];
    poisoned.handSeed = 'poison-top';
    poisoned.public.holeCardsByUserId = { bot_1: ['AH', 'KH'] };
    poisoned.public.deck = ['7C', '8C'];
    poisoned.public.handSeed = 'poison-pub';
    if (poisoned.private) {
      poisoned.private.holeCardsByUserId = { bot_1: ['AD', 'KD'] };
      poisoned.private.deck = ['9C', 'TC'];
      poisoned.private.handSeed = 'poison-priv';
    }
    assert.equal(JSON.stringify(poisonFeed.push(deepFreeze(poisoned))), JSON.stringify(events), `Poison altered events at idx=${i}`);
    feedStats.poisonChecked += 1;
    if (i % 19 === 0) assert.deepEqual(poisonFeed.view(), feed.view(), `Poison altered view at idx=${i}`);
  }

  assert.equal(feedStats.syncs, 1, 'Expected exactly one initial sync across 2,000 hands');
  assert.deepEqual(feedStats.actions, engineStats.acceptedActions, 'Action counts must equal engine accepted moves');
  assert.ok(engineStats.headsUp > 0, 'Expected heads-up hands');
  assert.ok(feedStats.sidePot > 0, 'Expected side pots');
  assert.ok(feedStats.split > 0, 'Expected split pots');
  assert.ok(feedStats.allFolded > 0, 'Expected all_folded hands');
  assert.ok(feedStats.refundComputed > 0, 'Expected computed refunds');
  assert.ok(engineStats.preflopAllInRunout > 0, 'Expected preflop all-in runouts');
  assert.ok(engineStats.blindRunout > 0, 'Expected blind runouts');
  assert.ok(engineStats.bust > 0, 'Expected busts');
  assert.ok(engineStats.rebuy > 0, 'Expected rebuys');
  assert.ok(engineStats.join > 0, 'Expected joins');
  assert.ok(engineStats.leave > 0, 'Expected leaves');
  assert.ok(engineStats.viewerNotDealtIn > 0, 'Expected viewer not dealt in');

  process.stdout.write(`A counts: ${JSON.stringify({ ...engineStats, ...feedStats })}\n`);
});

test('B & C: damaged stream (skipped, repeated, late, initial frames) never throws, drops late, syncs cleanly', () => {
  const { stream } = generateSnapshots(350, 0xbad57ea1);
  const rng = mulberry32(0x13572468);
  const feed = createLiveFeed({ settlement: settlementHook, bestHand: bestHandHook });
  const ref = createReferenceScene();

  let syncCount = 0;
  let normalEvents = 0;
  let droppedLate = 0;
  const acceptedHistory = [];

  for (let i = 0; i < stream.length; i += 1) {
    const payload = stream[i].payload;
    const roll = rng();

    // Occasionally skip a frame (except frame 0)
    if (i > 0 && roll < 0.12) continue;

    // Occasionally inject a late (older) frame
    if (acceptedHistory.length > 2 && rng() < 0.15) {
      const older = acceptedHistory[Math.floor(rng() * (acceptedHistory.length - 1))];
      if (older.stateVersion < feed.view().stateVersion) {
        const lateEvs = feed.push(deepFreeze(JSON.parse(JSON.stringify(older))));
        assert.deepEqual(lateEvs, [], 'Late frame must be dropped');
        droppedLate += 1;
      }
    }

    const frame = rng() < 0.06 ? { initial: true } : {};
    const events = feed.push(deepFreeze(JSON.parse(JSON.stringify(payload))), frame);
    assertNoHiddenCardLeak(events, payload, `B idx=${i}`);
    ref.applyAll(events);
    assertSceneMatchesSnapshot(ref.scene, payload, `B idx=${i}`);
    acceptedHistory.push(payload);

    for (const ev of events) {
      if (ev.type === 'sync') syncCount += 1;
      else normalEvents += 1;
    }

    // Occasionally repeat the exact same frame
    if (rng() < 0.12) {
      const repEvs = feed.push(deepFreeze(JSON.parse(JSON.stringify(payload))));
      assert.deepEqual(repEvs, [], 'Repeated identical frame must emit []');
    }
  }

  assert.ok(syncCount >= 2, `Expected multiple syncs in damaged stream, got ${syncCount}`);
  assert.ok(normalEvents > 0, 'Expected normal events in damaged stream');
  assert.ok(droppedLate > 0, 'Expected dropped late frames');
});

test('D: explicit edge cases (two folds -> sync, check closing street, raise vs all-in call, invalid settlement, malformed, immutability)', () => {
  function basePayload(overrides = {}) {
    return {
      stateVersion: 1,
      table: { tableId: 't1', status: 'OPEN', maxSeats: 6, members: [] },
      you: { userId: 'u1', seat: 1 },
      public: {
        roomId: 't1',
        hand: { handId: 'h1', status: 'FLOP', round: 'FLOP', dealerSeatNo: 1 },
        board: { cards: ['2S', '7H', 'KD'] },
        seats: [
          { userId: 'u1', seatNo: 1, status: 'ACTIVE' },
          { userId: 'u2', seatNo: 2, status: 'ACTIVE', isBot: true, botProfile: 'NORMAL' },
          { userId: 'u3', seatNo: 3, status: 'ACTIVE', isBot: true, botProfile: 'TIGHT' }
        ],
        stacks: { u1: 100, u2: 100, u3: 100 },
        betThisRoundByUserId: { u1: 0, u2: 0, u3: 0 },
        pot: { total: 20, sidePots: [] },
        turn: { userId: 'u2', seat: 2, startedAt: 100, deadlineAt: 200 },
        lastBettingRoundActionByUserId: {},
        ...overrides.public
      },
      private: { userId: 'u1', seat: 1, holeCards: ['AS', 'AH'], ...overrides.private },
      ...overrides.top
    };
  }

  // 1. Two folds in one view -> sync (gap)
  {
    const feed = createLiveFeed({ settlement: settlementHook, bestHand: bestHandHook });
    assert.equal(feed.push(basePayload())[0].type, 'sync');
    const twoFolds = basePayload({
      top: { stateVersion: 2 },
      public: {
        seats: [
          { userId: 'u1', seatNo: 1, status: 'ACTIVE' },
          { userId: 'u2', seatNo: 2, status: 'FOLDED', isBot: true },
          { userId: 'u3', seatNo: 3, status: 'FOLDED', isBot: true }
        ],
        turn: { userId: 'u1', seat: 1, startedAt: 101, deadlineAt: 201 },
        lastBettingRoundActionByUserId: { u2: 'fold', u3: 'fold' }
      }
    });
    const evs = feed.push(twoFolds);
    assert.equal(evs.length, 1);
    assert.equal(evs[0].type, 'sync');
    assert.equal(evs[0].why, 'gap');
  }

  // 2. Check that closes a street -> action CHECK then street
  {
    const feed = createLiveFeed({ settlement: settlementHook, bestHand: bestHandHook });
    const start = basePayload({
      public: {
        turn: { userId: 'u1', seat: 1, startedAt: 100, deadlineAt: 200 },
        lastBettingRoundActionByUserId: { u2: 'check', u3: 'check' }
      }
    });
    feed.push(start);
    const closed = basePayload({
      top: { stateVersion: 2 },
      public: {
        hand: { handId: 'h1', status: 'TURN', round: 'TURN', dealerSeatNo: 1 },
        board: { cards: ['2S', '7H', 'KD', '4C'] },
        turn: { userId: 'u2', seat: 2, startedAt: 102, deadlineAt: 202 },
        lastBettingRoundActionByUserId: {}
      }
    });
    const evs = feed.push(closed);
    assert.deepEqual(evs.map((e) => e.type), ['action', 'street', 'turn']);
    assert.equal(evs[0].action, 'CHECK');
    assert.equal(evs[0].amount, 0);
    assert.equal(evs[1].street, 'TURN');
    assert.deepEqual(evs[1].cards, ['4C']);

    // the same, but the first check on the new street has already happened: a view is missing
    const late = createLiveFeed({ settlement: settlementHook, bestHand: bestHandHook });
    late.push(start);
    const acted = JSON.parse(JSON.stringify(closed));
    acted.public.turn.userId = 'u3';
    acted.public.lastBettingRoundActionByUserId = { u2: 'check' };
    assert.deepEqual(late.push(acted).map((e) => [e.type, e.why]), [['sync', 'gap']]);
  }

  // 3. BET vs RAISE vs all-in CALL (does not exceed highest bet) vs all-in RAISE (exceeds highest bet)
  {
    const feed = createLiveFeed({ settlement: settlementHook, bestHand: bestHandHook });
    feed.push(basePayload()); // u2 to act, bets all 0
    // u2 bets 20 -> BET
    const afterBet = basePayload({
      top: { stateVersion: 2 },
      public: {
        stacks: { u1: 100, u2: 80, u3: 100 },
        betThisRoundByUserId: { u1: 0, u2: 20, u3: 0 },
        pot: { total: 40, sidePots: [] },
        turn: { userId: 'u3', seat: 3, startedAt: 101, deadlineAt: 201 },
        lastBettingRoundActionByUserId: { u2: 'raise' }
      }
    });
    const e1 = feed.push(afterBet);
    assert.equal(e1[0].type, 'action');
    assert.equal(e1[0].action, 'BET');
    assert.equal(e1[0].allIn, false);

    // u3 raises to 60 -> RAISE
    const afterRaise = basePayload({
      top: { stateVersion: 3 },
      public: {
        stacks: { u1: 100, u2: 80, u3: 40 },
        betThisRoundByUserId: { u1: 0, u2: 20, u3: 60 },
        pot: { total: 100, sidePots: [] },
        turn: { userId: 'u1', seat: 1, startedAt: 102, deadlineAt: 202 },
        lastBettingRoundActionByUserId: { u2: 'raise', u3: 'raise' }
      }
    });
    const e2 = feed.push(afterRaise);
    assert.equal(e2[0].action, 'RAISE');
    assert.equal(e2[0].amount, 60);

    // u1 calls 60 (but wait: make u1 have stack 40 -> all-in CALL for 40 <= 60!)
    const feed2 = createLiveFeed({ settlement: settlementHook, bestHand: bestHandHook });
    feed2.push(basePayload({
      top: { stateVersion: 3 },
      public: {
        stacks: { u1: 40, u2: 80, u3: 40 },
        betThisRoundByUserId: { u1: 0, u2: 20, u3: 60 },
        pot: { total: 100, sidePots: [] },
        turn: { userId: 'u1', seat: 1, startedAt: 102, deadlineAt: 202 },
        lastBettingRoundActionByUserId: { u2: 'raise', u3: 'raise' }
      }
    }));
    const afterShortAllInCall = basePayload({
      top: { stateVersion: 4 },
      public: {
        stacks: { u1: 0, u2: 80, u3: 40 },
        betThisRoundByUserId: { u1: 40, u2: 20, u3: 60 },
        pot: { total: 140, sidePots: [] },
        turn: { userId: 'u2', seat: 2, startedAt: 103, deadlineAt: 203 },
        lastBettingRoundActionByUserId: { u2: 'raise', u3: 'raise', u1: 'all_in' }
      }
    });
    const e3 = feed2.push(afterShortAllInCall);
    assert.equal(e3[0].action, 'CALL');
    assert.equal(e3[0].allIn, true);
    assert.equal(e3[0].amount, 40);
  }

  // 3b. A folded player leaves with a bet on the street: the bet stays in the middle, and it is no reason for a jump
  {
    const feed = createLiveFeed({ settlement: settlementHook });
    const { scene, applyAll } = createReferenceScene();
    const bets = { stacks: { u1: 80, u2: 80, u3: 90 }, pot: { total: 70, sidePots: [] }, turn: { userId: 'u1', seat: 1, startedAt: 100, deadlineAt: 200 }, lastBettingRoundActionByUserId: { u2: 'raise', u3: 'fold' } };
    const seats = basePayload().public.seats.map((s) => (s.userId === 'u3' ? { ...s, status: 'FOLDED' } : s));
    applyAll(feed.push(basePayload({ public: { ...bets, seats, betThisRoundByUserId: { u1: 20, u2: 20, u3: 10 } } })));
    const gone = basePayload({ top: { stateVersion: 2 }, public: { ...bets, seats: seats.slice(0, 2), stacks: { u1: 80, u2: 80 }, betThisRoundByUserId: { u1: 20, u2: 20 } } });
    const evs = feed.push(gone);
    assert.deepEqual(evs.map((e) => e.type), ['leave']);
    applyAll(evs);
    assertSceneMatchesSnapshot(scene, gone, 'folded player leaves');
  }

  // 4. Invalid settlement -> sync with why: 'settlement'
  {
    const feed = createLiveFeed({ settlement: settlementHook, bestHand: bestHandHook });
    feed.push(basePayload());
    const badSettled = basePayload({
      top: { stateVersion: 2 },
      public: {
        hand: { handId: 'h1', status: 'SETTLED', round: null, dealerSeatNo: 1 },
        board: { cards: ['2S', '7H', 'KD', '4C', '9S'] },
        pot: { total: 0, sidePots: [] },
        turn: { userId: null, seat: null, startedAt: null, deadlineAt: null },
        showdown: {
          handId: 'h1',
          reason: 'computed',
          potAwardedTotal: 20,
          winners: ['u1'],
          potsAwarded: [{ amount: 20, winners: ['u1'], eligibleUserIds: ['u1', 'u2'] }]
        },
        handSettlement: {
          handId: 'h1',
          settledAt: '2026-12-27T00:00:00.000Z',
          payouts: { u1: 15 } // mismatch -> invalid!
        }
      }
    });
    const evs = feed.push(badSettled);
    assert.equal(evs.length, 1);
    assert.equal(evs[0].type, 'sync');
    assert.equal(evs[0].why, 'settlement');
  }

  // 5. Malformed payloads -> [] and state unchanged; seat change -> sync('seat'); table change -> sync('table'); immutability
  {
    const feed = createLiveFeed({ settlement: settlementHook, bestHand: bestHandHook });
    for (const bad of [null, undefined, 42, 'bad', [], {}, { public: null }, { public: { hand: null } }, { public: { hand: [] } }]) {
      assert.deepEqual(feed.push(bad), []);
      assert.equal(feed.view(), null);
    }
    const odd = createLiveFeed({ settlement: settlementHook });
    const bad = { toString: null };
    const oddPayload = basePayload({ public: { stacks: { u1: bad }, betThisRoundByUserId: { u1: bad }, pot: { total: bad },
      seats: [{ userId: 'u1', seatNo: 1, status: 'ACTIVE', profile: { avatar: { type: 'default', extra: { a: 1 } } } }],
      showdown: { potAwardedTotal: bad, potsAwarded: [{ amount: bad }] }, handSettlement: { payouts: { u1: bad }, uncalledReturn: { amount: bad } } } });
    assert.equal(odd.push(oddPayload)[0].type, 'sync');
    assert.deepEqual(odd.view().seats[0].profile, { avatar: { type: 'default' } });

    const initEvs = feed.push(basePayload());
    assert.equal(initEvs[0].why, 'first');
    initEvs[0].view.stacks.u1 = 9999;
    assert.equal(feed.view().stacks.u1, 100, 'Mutating returned sync event must not mutate internal state');
    const v = feed.view();
    v.board.push('AC');
    assert.equal(feed.view().board.length, 3, 'Mutating view() must not mutate internal state');

    const seatChange = basePayload({
      top: { stateVersion: 2 },
      public: {
        seats: [
          { userId: 'u1', seatNo: 4, status: 'ACTIVE' },
          { userId: 'u2', seatNo: 2, status: 'ACTIVE', isBot: true },
          { userId: 'u3', seatNo: 3, status: 'ACTIVE', isBot: true }
        ]
      }
    });
    assert.equal(feed.push(seatChange)[0].why, 'seat');

    const tableChange = basePayload({
      top: { stateVersion: 1, table: { tableId: 't2', status: 'OPEN', maxSeats: 6, members: [] } }
    });
    assert.equal(feed.push(tableChange)[0].why, 'table');

    // Mid-hand unfolded player disappearing (not actor) -> sync('gap')
    const disappeared = basePayload({
      top: { stateVersion: 2, table: { tableId: 't2', status: 'OPEN', maxSeats: 6, members: [] } },
      public: {
        seats: [
          { userId: 'u1', seatNo: 1, status: 'ACTIVE' },
          { userId: 'u2', seatNo: 2, status: 'ACTIVE', isBot: true }
        ],
        stacks: { u1: 100, u2: 100 }
      }
    });
    const gapEvs = feed.push(disappeared);
    assert.equal(gapEvs.length, 1);
    assert.equal(gapEvs[0].type, 'sync');
    assert.equal(gapEvs[0].why, 'gap');
  }

  // 6. Real engine all_folded with uncalledReturn (out-of-turn fold after raise -> refund before award)
  {
    const core = {
      version: 1,
      roomId: 't-ret',
      members: [{ userId: 'u1', seat: 1 }, { userId: 'u2', seat: 2 }, { userId: 'u3', seat: 3 }],
      seats: { u1: 1, u2: 2, u3: 3 },
      seatDetailsByUserId: { u1: { isBot: false }, u2: { isBot: true }, u3: { isBot: true } }
    };
    let s = buildBootstrappedPokerState({ tableId: 't-ret', coreState: core, startingStacks: { u1: 100, u2: 100, u3: 100 } });
    // u1 (BTN/UTG) raises to 20, then u1 folds out-of-turn while u2 (SB) is on turn, then u2 folds on turn -> u3 (BB) wins 4, u1 refunded 18
    s = applyAction({ pokerState: s, userId: 'u1', action: 'RAISE', amount: 20 }).state;
    s = applyAction({ pokerState: s, userId: 'u1', action: 'FOLD' }).state;
    const prevSnap = projectRoomCoreSnapshot({ tableId: 't-ret', roomId: 't-ret', coreState: { ...core, pokerState: s }, members: core.members, userId: 'u1', youSeat: 1 });
    const prevPayload = buildStateSnapshotPayload({ tableSnapshot: { ...prevSnap, tableId: 't-ret', stateVersion: 1, youSeat: 1, members: core.members }, userId: 'u1' });
    s = applyAction({ pokerState: s, userId: 'u2', action: 'FOLD' }).state;
    const nextSnap = projectRoomCoreSnapshot({ tableId: 't-ret', roomId: 't-ret', coreState: { ...core, pokerState: s }, members: core.members, userId: 'u1', youSeat: 1 });
    const nextPayload = buildStateSnapshotPayload({ tableSnapshot: { ...nextSnap, tableId: 't-ret', stateVersion: 2, youSeat: 1, members: core.members }, userId: 'u1' });
    const feed = createLiveFeed({ settlement: settlementHook, bestHand: bestHandHook });
    feed.push(prevPayload);
    const evs = feed.push(nextPayload);
    const refIdx = evs.findIndex((e) => e.type === 'refund');
    const awIdx = evs.findIndex((e) => e.type === 'award');
    assert.ok(refIdx >= 0 && awIdx > refIdx, 'refund must precede award');
    assert.deepEqual(evs[refIdx], { type: 'refund', who: 'u1', amount: 18 });
    assert.deepEqual(evs[awIdx].amounts, { u3: 5 });
    assert.deepEqual(evs[awIdx].stacks, { u1: 98, u2: 99, u3: 103 });
    assert.equal(evs.some((e) => e.type === 'showdown'), false);
  }
});
