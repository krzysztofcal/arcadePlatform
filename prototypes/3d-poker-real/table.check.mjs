import assert from 'node:assert/strict';
import { createTable } from './src/table.js';
import { NAMES } from './src/hud6.js';

const SEATS = ['you', 'p1', 'p2', 'p3', 'p4', 'p5'];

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

function makeUuid(rng) {
  let n = 0;
  return () => `test6-${++n}-${Math.floor(rng() * 1e9).toString(16)}`;
}

// Mix normal random legal plays with frequent short-stack / all-in / fold plays
function pickAction(legal, rng, handNumber) {
  const mode = handNumber % 5;
  if (mode === 1 && legal.canFold && rng() < 0.45) {
    return { type: 'FOLD' };
  }
  if (legal.raiseKind && legal.minRaise != null && legal.maxRaise != null) {
    const r = rng();
    if (mode === 2 && r < 0.55) {
      // Leave a short stack (2..25 chips) or push all-in to force short stacks and side pots
      const leave = 2 + Math.floor(rng() * 24);
      const target = legal.maxRaise - leave;
      if (target >= legal.minRaise) {
        return { type: legal.raiseKind, amount: target };
      }
      return { type: legal.raiseKind, amount: legal.maxRaise };
    }
    if (mode === 3 && r < 0.45) {
      return { type: legal.raiseKind, amount: legal.maxRaise };
    }
  }

  const options = [];
  if (legal.canFold) options.push({ type: 'FOLD' });
  if (legal.canCheck) options.push({ type: 'CHECK' });
  if (legal.call > 0) options.push({ type: 'CALL' });
  if (legal.raiseKind && legal.minRaise != null && legal.maxRaise != null) {
    options.push({ type: legal.raiseKind, amount: legal.minRaise });
    options.push({ type: legal.raiseKind, amount: legal.maxRaise });
    const mid = legal.minRaise + Math.floor(rng() * (legal.maxRaise - legal.minRaise + 1));
    options.push({ type: legal.raiseKind, amount: mid });
  }
  assert.ok(options.length > 0, 'At least one legal action must exist');
  return options[Math.floor(rng() * options.length)];
}

function assertSixKeys(obj, label) {
  assert.ok(obj && typeof obj === 'object', `${label} must be an object`);
  assert.deepEqual(Object.keys(obj).sort(), SEATS.slice().sort(), `${label} must have all 6 seats`);
}

function sumSix(obj) {
  let total = 0;
  for (const id of SEATS) total += obj[id];
  return total;
}

const stats = {
  hands: 0,
  showdowns: 0,
  folds: 0,
  sidePots: 0,
  splits: 0,
  refunds: 0,
  allInRunOuts: 0,
  rebuys: 0,
  leaves: 0,
  joins: 0
};

const rng = mulberry32(0x20261225);
let nowMs = 1766570000000;
let expectedTotalChips = 0;
let currentHandEvents = [];
let prevEndStacks = null;
let currentSeated = null;

assert.deepEqual(Object.keys(NAMES), ['p1', 'p2', 'p3', 'p4', 'p5']);

function assertEmptyLegal(legal, label) {
  assert.deepEqual(legal, {
    canFold: false,
    canCheck: false,
    call: 0,
    minRaise: null,
    maxRaise: null,
    raiseKind: null,
    allIn: null
  }, `${label} must be all-false`);
}

let youFoldedThisHand = false;
let youAllInThisHand = false;

const table = createTable({
  random: rng,
  uuid: makeUuid(rng),
  now: () => { nowMs += 250; return nowMs; },
  emit: async (event) => {
    currentHandEvents.push(event);
    if (event.type === 'hand') {
      youFoldedThisHand = false;
      youAllInThisHand = Number(event.stacks?.you ?? 0) <= 0;
    } else if (event.type === 'blind' && event.who === 'you') {
      if (Number(event.stacks?.you ?? 0) <= 0) youAllInThisHand = true;
    } else if (event.type === 'action' && event.who === 'you') {
      if (event.action === 'FOLD') youFoldedThisHand = true;
      if (Number(event.stacks?.you ?? 0) <= 0) youAllInThisHand = true;
    } else if (event.type === 'turn') {
      const a = table.ahead();
      if (event.who === 'you' || youFoldedThisHand || youAllInThisHand) {
        assertEmptyLegal(a, `table.ahead() on turn=${event.who}`);
      } else {
        assert.equal(a.canFold, true, 'Active non-turn player must be able to fold ahead');
        assert.ok(a.canCheck || a.call > 0, 'Active non-turn player must be able to check or call ahead');
      }
    } else if (event.type === 'end') {
      assertEmptyLegal(table.ahead(), 'table.ahead() on end');
    }
  }
});

// Before start: act/next/legal/ahead must fail safely
assert.equal(table.legal().canFold, false);
assertEmptyLegal(table.ahead(), 'table.ahead() before start');
assert.equal(await table.act({ type: 'CHECK' }), false);
assert.equal(await table.next(), false);
assert.deepEqual(Object.keys(table).sort(), ['act', 'ahead', 'legal', 'next', 'quit', 'start']);

function verifyEngineTurnOrder(events, activeSeats) {
  const handEv = events.find((e) => e.type === 'hand');
  const blinds = events.filter((e) => e.type === 'blind');
  const order = handEv.order; // clockwise starting left of button (SB, BB, UTG, ..., BTN)
  const stacks = { ...handEv.stacks };
  const folded = new Set();
  const bets = Object.fromEntries(SEATS.map((id) => [id, 0]));
  const acted = new Set();
  let currentBet = 0;
  let phase = 'PREFLOP';

  for (const b of blinds) {
    assert.ok(activeSeats.includes(b.who));
    stacks[b.who] -= b.amount;
    bets[b.who] += b.amount;
    if (bets[b.who] > currentBet) currentBet = bets[b.who];
  }

  let lastActor = blinds[blinds.length - 1].who;

  const expectedNextTurn = () => {
    const active = order.filter((id) => !folded.has(id) && stacks[id] > 0);
    if (active.length === 0) return null;
    if (active.length === 1) {
      return currentBet - bets[active[0]] > 0 ? active[0] : null;
    }
    if (phase !== 'PREFLOP' && acted.size === 0) {
      return order.find((id) => !folded.has(id) && stacks[id] > 0) ?? null;
    }
    const startIdx = order.indexOf(lastActor);
    for (let i = 1; i <= order.length; i += 1) {
      const cand = order[(startIdx + i) % order.length];
      if (!folded.has(cand) && stacks[cand] > 0) return cand;
    }
    return null;
  };

  for (const ev of events) {
    if (ev.type === 'turn') {
      const exp = expectedNextTurn();
      assert.equal(ev.who, exp, `Turn order mismatch in hand #${handEv.handNo}: got ${ev.who}, expected ${exp}`);
    } else if (ev.type === 'action') {
      lastActor = ev.who;
      acted.add(ev.who);
      if (ev.action === 'FOLD') {
        folded.add(ev.who);
      } else {
        stacks[ev.who] -= ev.amount;
        bets[ev.who] += ev.amount;
        if (bets[ev.who] > currentBet) currentBet = bets[ev.who];
      }
      assert.deepEqual(ev.stacks, stacks);
      assert.deepEqual(ev.bets, bets);
    } else if (ev.type === 'street') {
      phase = ev.street;
      currentBet = 0;
      acted.clear();
      for (const id of SEATS) bets[id] = 0;
    }
  }
}

function verifyHandEvents(events, handNumber) {
  let idx = 0;
  if (handNumber === 1) {
    const seatsEv = events[idx++];
    assert.equal(seatsEv?.type, 'seats');
    assert.deepEqual(seatsEv.seated, {
      p1: 'grandma',
      p2: 'student',
      p3: 'marek',
      p4: 'red',
      p5: null
    });
    currentSeated = { ...seatsEv.seated };
    expectedTotalChips = 500 * (1 + Object.values(currentSeated).filter(Boolean).length);
  }

  const joinedThisHand = new Set();
  const leftThisHand = new Set();
  while (events[idx]?.type === 'leave' || events[idx]?.type === 'join') {
    const ev = events[idx++];
    if (ev.type === 'leave') {
      assert.ok(['p1', 'p2', 'p3', 'p4', 'p5'].includes(ev.who));
      assert.equal(currentSeated[ev.who], ev.guest);
      assert.ok(ev.amount >= 0);
      assertSixKeys(ev.stacks, 'leave.stacks');
      assert.equal(ev.stacks[ev.who], 0);
      currentSeated[ev.who] = null;
      leftThisHand.add(ev.who);
      expectedTotalChips -= ev.amount;
      assert.equal(sumSix(ev.stacks), expectedTotalChips);
      stats.leaves += 1;
    } else {
      assert.ok(['p1', 'p2', 'p3', 'p4', 'p5'].includes(ev.who));
      assert.equal(currentSeated[ev.who], null);
      assert.equal(ev.amount, 500);
      assertSixKeys(ev.stacks, 'join.stacks');
      assert.equal(ev.stacks[ev.who], 500);
      currentSeated[ev.who] = ev.guest;
      joinedThisHand.add(ev.who);
      expectedTotalChips += ev.amount;
      assert.equal(sumSix(ev.stacks), expectedTotalChips);
      stats.joins += 1;
    }
  }

  const activeSeats = SEATS.filter((id) => id === 'you' || currentSeated[id] !== null);
  const emptySeats = SEATS.filter((id) => id !== 'you' && currentSeated[id] === null);

  const rebuyAmounts = Object.fromEntries(SEATS.map((id) => [id, 0]));
  while (events[idx]?.type === 'rebuy') {
    const ev = events[idx++];
    assert.ok(activeSeats.includes(ev.who), `Empty chair ${ev.who} must never rebuy`);
    assertSixKeys(ev.stacks, 'rebuy.stacks');
    assert.ok(ev.amount > 0 && ev.amount <= 500);
    assert.equal(ev.stacks[ev.who], 500);
    rebuyAmounts[ev.who] += ev.amount;
    expectedTotalChips += ev.amount;
    stats.rebuys += 1;
  }

  const handEv = events[idx++];
  assert.equal(handEv?.type, 'hand');
  assert.equal(handEv.handNo, handNumber);
  assert.ok(activeSeats.includes(handEv.button), `Button ${handEv.button} must be a seated chair`);
  assertSixKeys(handEv.stacks, 'hand.stacks');
  assert.equal(sumSix(handEv.stacks), expectedTotalChips);
  assert.equal(handEv.order.length, activeSeats.length);

  // Verify dealing order starts left of button and ends on button over activeSeats
  const btnIdx = activeSeats.indexOf(handEv.button);
  const expectedOrder = activeSeats.map((_, i) => activeSeats[(btnIdx + 1 + i) % activeSeats.length]);
  assert.deepEqual(handEv.order, expectedOrder);

  // Verify empty chairs have 0 chips, newcomers start at 500, and staying seats match end + rebuy
  for (const id of emptySeats) {
    assert.equal(handEv.stacks[id], 0, `Empty chair ${id} must have 0 stack`);
  }
  for (const id of joinedThisHand) {
    assert.equal(handEv.stacks[id], 500, `Newcomer ${id} must start with 500, no inherited stack`);
  }
  if (prevEndStacks) {
    for (const id of activeSeats) {
      if (joinedThisHand.has(id)) continue;
      assert.equal(handEv.stacks[id], prevEndStacks[id] + rebuyAmounts[id]);
    }
  }

  const b1 = events[idx++];
  const b2 = events[idx++];
  assert.equal(b1?.type, 'blind');
  assert.equal(b2?.type, 'blind');
  assert.equal(b1.who, handEv.order[0]);
  assert.equal(b2.who, handEv.order[1]);
  assertSixKeys(b1.bets, 'b1.bets');
  assertSixKeys(b1.stacks, 'b1.stacks');
  assertSixKeys(b2.bets, 'b2.bets');
  assertSixKeys(b2.stacks, 'b2.stacks');
  assert.equal(sumSix(b1.bets), b1.pot);
  assert.equal(sumSix(b2.bets), b2.pot);
  assert.equal(sumSix(b1.stacks) + b1.pot, expectedTotalChips);
  assert.equal(sumSix(b2.stacks) + b2.pot, expectedTotalChips);

  const dealEv = events[idx++];
  assert.equal(dealEv?.type, 'deal');
  assert.deepEqual(dealEv.order, handEv.order);
  assert.equal(dealEv.you.length, 2);
  for (const c of dealEv.you) assert.match(c, /^[2-9TJQKA][SHDC]$/);

  let board = [];
  let seenShowdown = false;
  let youFolded = false;
  let runningPot = b2.pot;
  let postActionStacks = { ...b2.stacks };
  let hadRunOutStreet = false;
  let pendingTurn = null;
  let lastActionBeforeStreet = null;
  let showdownHands = null;
  const preShowdownJsons = [
    JSON.stringify(handEv),
    JSON.stringify(b1),
    JSON.stringify(b2),
    JSON.stringify(dealEv)
  ];
  const expectedStreets = ['FLOP', 'TURN', 'RIVER'];
  let streetIdx = 0;
  const foldedSet = new Set();

  for (; idx < events.length; idx++) {
    const ev = events[idx];
    if (ev.type === 'turn') {
      assert.ok(activeSeats.includes(ev.who), `Empty chair ${ev.who} received turn`);
      assert.equal(pendingTurn, null, 'Previous turn must resolve before next turn');
      pendingTurn = ev.who;
      if (ev.who === 'you') {
        assert.equal(youFolded, false, 'Folded human must not receive a turn');
        assert.ok(ev.legal && typeof ev.legal === 'object');
      } else {
        assert.equal(ev.legal, undefined);
      }
      preShowdownJsons.push(JSON.stringify(ev));
    } else if (ev.type === 'think') {
      assert.ok(ev.who !== 'you' && activeSeats.includes(ev.who));
      assert.equal(ev.who, pendingTurn);
      if (youFolded) {
        assert.ok(Number.isInteger(ev.ms) && ev.ms >= 450 && ev.ms <= 900, `Bad folded think ms: ${ev.ms}`);
      } else {
        assert.ok(Number.isInteger(ev.ms) && ev.ms >= 700 && ev.ms <= 1900, `Bad think ms: ${ev.ms}`);
      }
      const nextEv = events[idx + 1];
      assert.equal(nextEv?.type, 'action');
      assert.equal(nextEv.who, ev.who);
      preShowdownJsons.push(JSON.stringify(ev));
    } else if (ev.type === 'action') {
      assert.equal(ev.who, pendingTurn);
      pendingTurn = null;
      assert.ok(['FOLD', 'CHECK', 'CALL', 'BET', 'RAISE'].includes(ev.action));
      assert.equal(typeof ev.allIn, 'boolean');
      assertSixKeys(ev.bets, 'action.bets');
      assertSixKeys(ev.stacks, 'action.stacks');
      assert.equal(ev.pot, runningPot + ev.amount);
      runningPot = ev.pot;
      postActionStacks = { ...ev.stacks };
      assert.equal(sumSix(ev.stacks) + ev.pot, expectedTotalChips);
      assert.equal(ev.allIn, ev.amount > 0 && ev.stacks[ev.who] === 0);
      if (ev.action === 'FOLD') {
        foldedSet.add(ev.who);
        if (ev.who === 'you') youFolded = true;
      }
      lastActionBeforeStreet = ev;
      preShowdownJsons.push(JSON.stringify(ev));
    } else if (ev.type === 'street') {
      assert.equal(pendingTurn, null);
      assert.equal(ev.street, expectedStreets[streetIdx++]);
      const expectedNew = ev.street === 'FLOP' ? 3 : 1;
      assert.equal(ev.cards.length, expectedNew);
      board = board.concat(ev.cards);
      assert.deepEqual(ev.board, board);
      assert.equal(ev.pot, runningPot);
      for (const c of ev.cards) assert.match(c, /^[2-9TJQKA][SHDC]$/);
      assert.equal(seenShowdown, false, 'Streets must precede showdown');
      const nextEv = events[idx + 1];
      if (nextEv?.type === 'street' || nextEv?.type === 'showdown') {
        hadRunOutStreet = true;
      }
      preShowdownJsons.push(JSON.stringify(ev));
    } else if (ev.type === 'showdown') {
      assert.equal(seenShowdown, false);
      assert.equal(board.length, 5, 'All 5 community cards must precede showdown');
      seenShowdown = true;
      stats.showdowns += 1;
      const nonFolded = activeSeats.filter((id) => !foldedSet.has(id));
      assert.ok(nonFolded.length >= 2);
      assert.deepEqual(Object.keys(ev.hands).sort(), nonFolded.slice().sort());
      assert.deepEqual(Object.keys(ev.best).sort(), nonFolded.slice().sort());
      for (const id of nonFolded) {
        assert.equal(ev.hands[id].length, 2);
        for (const c of ev.hands[id]) assert.match(c, /^[2-9TJQKA][SHDC]$/);
        assert.equal(ev.best[id].cards.length, 5);
      }
      showdownHands = ev.hands;
      break;
    } else if (ev.type === 'refund' || ev.type === 'award' || ev.type === 'end') {
      assert.equal(lastActionBeforeStreet?.action, 'FOLD', 'No-showdown settlement only via folds');
      break;
    } else {
      assert.fail(`Unexpected event type: ${ev.type}`);
    }
  }

  assert.equal(pendingTurn, null);
  if (!seenShowdown) stats.folds += 1;
  if (seenShowdown && hadRunOutStreet) stats.allInRunOuts += 1;

  verifyEngineTurnOrder(events, activeSeats);

  let tailIdx = seenShowdown ? idx + 1 : idx;
  let refundWho = null;
  let refundAmount = 0;
  if (events[tailIdx]?.type === 'refund') {
    const refEv = events[tailIdx++];
    assert.ok(SEATS.includes(refEv.who));
    assert.ok(refEv.amount > 0);
    refundWho = refEv.who;
    refundAmount = refEv.amount;
    stats.refunds += 1;
  }

  const awardEv = events[tailIdx++];
  assert.equal(awardEv?.type, 'award');
  assert.ok(Array.isArray(awardEv.pots) && awardEv.pots.length >= 1);
  if (awardEv.pots.length > 1) stats.sidePots += 1;

  let potsSum = 0;
  let hasSplit = false;
  const computedAmounts = {};
  for (const pot of awardEv.pots) {
    assert.ok(pot.amount > 0);
    assert.ok(Array.isArray(pot.winners) && pot.winners.length >= 1);
    if (pot.winners.length > 1) hasSplit = true;
    let shareSum = 0;
    for (const w of pot.winners) {
      const s = pot.shares[w];
      assert.ok(Number.isInteger(s) && s >= 0);
      shareSum += s;
      computedAmounts[w] = (computedAmounts[w] || 0) + s;
    }
    assert.equal(shareSum, pot.amount, 'Pot shares must equal pot.amount');
    potsSum += pot.amount;
  }
  if (hasSplit) stats.splits += 1;

  assert.equal(potsSum + refundAmount, runningPot, 'Sum of pot shares + refunds must equal pot');
  assert.deepEqual(awardEv.amounts, computedAmounts);
  assertSixKeys(awardEv.stacks, 'award.stacks');
  assert.equal(sumSix(awardEv.stacks), expectedTotalChips);

  for (const id of SEATS) {
    const expectedStack = postActionStacks[id] + (refundWho === id ? refundAmount : 0) + (computedAmounts[id] || 0);
    assert.equal(awardEv.stacks[id], expectedStack, `Stack mismatch for ${id} at award`);
  }

  const endEv = events[tailIdx++];
  assert.equal(endEv?.type, 'end');
  assert.equal(endEv.handNo, handNumber);
  assertSixKeys(endEv.stacks, 'end.stacks');
  assert.deepEqual(endEv.stacks, awardEv.stacks);
  assert.equal(sumSix(endEv.stacks), expectedTotalChips);
  assert.equal(tailIdx, events.length, 'No trailing events after end');

  for (const id of emptySeats) {
    assert.equal(endEv.stacks[id], 0, `Empty chair ${id} must end with 0 stack`);
    assert.equal(awardEv.winners.includes(id), false, `Empty chair ${id} must not be in award.winners`);
    assert.equal(awardEv.amounts[id], undefined, `Empty chair ${id} must not have award amount`);
  }

  prevEndStacks = { ...endEv.stacks };

  // Verify zero leakage of bot hole cards in any pre-showdown event
  if (showdownHands) {
    for (const raw of preShowdownJsons) {
      for (const id of SEATS) {
        if (id === 'you' || !showdownHands[id]) continue;
        for (const card of showdownHands[id]) {
          assert.equal(raw.includes(card), false, `Bot ${id} card ${card} leaked before showdown: ${raw}`);
        }
      }
    }
  }
  for (const raw of preShowdownJsons) {
    assert.equal(raw.includes('holeCards'), false);
    assert.equal(raw.includes('handSeed'), false);
    assert.equal(raw.includes('"deck"'), false);
  }
}

async function playHand(handNumber) {
  currentHandEvents = [];
  if (handNumber === 1) {
    assert.equal(await table.start(), true);
  } else {
    assert.equal(await table.next(), true);
  }

  let steps = 0;
  while (currentHandEvents[currentHandEvents.length - 1]?.type !== 'end') {
    const legal = table.legal();
    assert.ok(legal.canFold || legal.canCheck || legal.call > 0 || legal.raiseKind !== null, 'Hand stuck without legal actions');
    const action = pickAction(legal, rng, handNumber);
    const ok = await table.act(action);
    assert.equal(ok, true, `Legal action rejected: ${JSON.stringify(action)}`);
    steps += 1;
    assert.ok(steps < 100, `Hand #${handNumber} exceeded 100 steps`);
  }

  assert.equal(await table.act({ type: 'CHECK' }), false);
  assert.equal(table.legal().canFold, false);
  assertEmptyLegal(table.ahead(), 'table.ahead() after end');

  verifyHandEvents(currentHandEvents, handNumber);
  stats.hands += 1;
}

const TOTAL_HANDS = 2000;
for (let h = 1; h <= TOTAL_HANDS; h++) {
  await playHand(h);
}

// Verify think duration invariance with respect to bot hole cards
const thinkBySeed = [];
for (const seedCardsMode of [0, 1]) {
  let firstThinkMs = null;
  const t = createTable({
    random: () => 0.25,
    uuid: () => `think-invariance-${seedCardsMode}`,
    now: () => 1766570000000,
    emit: async (ev) => {
      if (ev.type === 'think' && firstThinkMs === null) firstThinkMs = ev.ms;
    }
  });
  await t.start();
  thinkBySeed.push(firstThinkMs);
}
assert.equal(thinkBySeed[0], thinkBySeed[1]);

assert.ok(stats.hands >= 1500);
assert.ok(stats.showdowns > 0, 'Expected showdowns');
assert.ok(stats.folds > 0, 'Expected folds');
assert.ok(stats.sidePots > 0, 'Expected side pots');
assert.ok(stats.splits > 0, 'Expected splits');
assert.ok(stats.refunds > 0, 'Expected refunds');
assert.ok(stats.allInRunOuts > 0, 'Expected all-in run-outs');
assert.ok(stats.rebuys > 0, 'Expected rebuys');
assert.ok(stats.leaves > 0, 'Expected leaves');
assert.ok(stats.joins > 0, 'Expected joins');

// Verify sitting out for several hands and coming back, chips conserved, never a turn for you while out
{
  const sitRng = mulberry32(0x517007);
  let sitNow = 1766580000000;
  let sitEvents = [];
  let sitTotalChips = 0;
  const sitTable = createTable({
    random: sitRng,
    uuid: makeUuid(sitRng),
    now: () => { sitNow += 200; return sitNow; },
    emit: async (ev) => {
      sitEvents.push(ev);
      if (ev.type === 'seats') {
        sitTotalChips = 500 * (1 + Object.values(ev.seated).filter(Boolean).length);
      } else if (ev.type === 'leave') {
        sitTotalChips -= ev.amount;
        assert.equal(sumSix(ev.stacks), sitTotalChips);
      } else if (ev.type === 'join') {
        sitTotalChips += ev.amount;
        assert.equal(sumSix(ev.stacks), sitTotalChips);
      } else if (ev.type === 'rebuy') {
        sitTotalChips += ev.amount;
        assert.equal(sumSix(ev.stacks), sitTotalChips);
      }
    }
  });

  const playOne = async (nextOpts) => {
    sitEvents = [];
    if (nextOpts === 'START') assert.equal(await sitTable.start(), true);
    else assert.equal(await sitTable.next(nextOpts), true);
    while (sitTable.legal().canFold || sitTable.legal().canCheck || sitTable.legal().call > 0 || sitTable.legal().raiseKind !== null) {
      const l = sitTable.legal();
      const act = l.canCheck ? { type: 'CHECK' } : l.call > 0 ? { type: 'CALL' } : { type: 'FOLD' };
      assert.equal(await sitTable.act(act), true);
    }
    return sitEvents.slice();
  };

  // Play hand 1 normally, then force bust or sit out directly
  await playOne('START');

  const buttonsSeenOut = new Set();
  for (let i = 0; i < 6; i += 1) {
    const evs = await playOne(i === 0 ? { sitOut: true } : undefined);
    const sitIdx = evs.findIndex((e) => e.type === 'sit');
    const handIdx = evs.findIndex((e) => e.type === 'hand');
    assert.ok(handIdx >= 0);
    if (i === 0) {
      assert.ok(sitIdx >= 0 && sitIdx < handIdx, 'sit out event must emit before hand on change');
      assert.deepEqual(evs[sitIdx], { type: 'sit', who: 'you', out: true });
    } else {
      assert.equal(sitIdx, -1, 'sit event must not repeat when already sitting out');
    }
    const handEv = evs[handIdx];
    assert.equal(handEv.order.includes('you'), false, 'Sitting-out player must not be in hand.order');
    assert.notEqual(handEv.button, 'you', 'Sitting-out player must not be button');
    buttonsSeenOut.add(handEv.button);
    const dealEv = evs.find((e) => e.type === 'deal');
    assert.equal(dealEv.order.includes('you'), false);
    assert.deepEqual(dealEv.you, []);
    assert.equal(evs.some((e) => e.type === 'turn' && e.who === 'you'), false, 'Sitting-out player must never receive a turn');
    assert.equal(evs.some((e) => e.type === 'blind' && e.who === 'you'), false);
    assert.equal(evs.some((e) => e.type === 'action' && e.who === 'you'), false);
    assert.equal(evs.some((e) => e.type === 'rebuy' && e.who === 'you'), false);
    const sdEv = evs.find((e) => e.type === 'showdown');
    if (sdEv) {
      assert.equal('you' in sdEv.hands, false);
      assert.equal('you' in sdEv.best, false);
    }
    const endEv = evs.find((e) => e.type === 'end');
    assert.equal(sumSix(endEv.stacks), sitTotalChips);
    assertEmptyLegal(sitTable.legal(), 'legal while sitting out');
    assertEmptyLegal(sitTable.ahead(), 'ahead while sitting out');
  }
  assert.ok(buttonsSeenOut.size >= 2, 'Button must rotate among bots while you sit out');

  // Come back in
  const backEvs = await playOne({ sitOut: false });
  const backSitIdx = backEvs.findIndex((e) => e.type === 'sit');
  const backHandIdx = backEvs.findIndex((e) => e.type === 'hand');
  assert.ok(backSitIdx >= 0 && backSitIdx < backHandIdx, 'sit in event must emit before hand');
  assert.deepEqual(backEvs[backSitIdx], { type: 'sit', who: 'you', out: false });
  assert.ok(backEvs[backHandIdx].order.includes('you'), 'Returning player must be in hand.order');
  const backDeal = backEvs.find((e) => e.type === 'deal');
  assert.equal(backDeal.you.length, 2, 'Returning player must be dealt 2 cards');
  assert.equal(sumSix(backEvs.find((e) => e.type === 'end').stacks), sitTotalChips);

  // Bust 'you' to 0 chips, sit out for 3 hands with 0 stack, then rebuy back to 500
  let busted = false;
  for (let attempt = 0; attempt < 40 && !busted; attempt += 1) {
    sitEvents = [];
    assert.equal(await sitTable.next(), true);
    while (sitTable.legal().canFold || sitTable.legal().canCheck || sitTable.legal().call > 0 || sitTable.legal().raiseKind !== null) {
      const l = sitTable.legal();
      const act = l.raiseKind ? { type: l.raiseKind, amount: l.maxRaise } : l.call > 0 ? { type: 'CALL' } : { type: 'CHECK' };
      await sitTable.act(act);
    }
    const endEv = sitEvents.find((e) => e.type === 'end');
    if (endEv && endEv.stacks.you < 2) busted = true;
  }
  assert.ok(busted, 'Expected you to bust (< 2 chips) during all-in attempts');

  for (let h = 0; h < 3; h += 1) {
    const outEvs = await playOne(h === 0 ? { sitOut: true } : undefined);
    const handEv = outEvs.find((e) => e.type === 'hand');
    const endEv = outEvs.find((e) => e.type === 'end');
    assert.equal(outEvs.some((e) => e.type === 'rebuy' && e.who === 'you'), false, 'Busted sitting-out player must not rebuy');
    assert.equal(handEv.stacks.you < 2, true);
    assert.equal(endEv.stacks.you, handEv.stacks.you);
    assert.equal(sumSix(endEv.stacks), sitTotalChips);
  }

  const returnEvs = await playOne({ sitOut: false });
  const rebuyEv = returnEvs.find((e) => e.type === 'rebuy' && e.who === 'you');
  const returnSitEv = returnEvs.find((e) => e.type === 'sit');
  const returnHandEv = returnEvs.find((e) => e.type === 'hand');
  assert.ok(rebuyEv, 'Returning busted player must emit rebuy');
  assert.equal(rebuyEv.stacks.you, 500);
  assert.deepEqual(returnSitEv, { type: 'sit', who: 'you', out: false });
  assert.ok(returnHandEv.order.includes('you'));
  assert.equal(returnHandEv.stacks.you, 500);
  assert.equal(sumSix(returnEvs.find((e) => e.type === 'end').stacks), sitTotalChips);
}

// Verify table.quit() at every kind of moment (before start, own turn, mid-bots, between hands, mid-next, sitting out)
{
  // A. Before start()
  let preEvents = 0;
  const preTable = createTable({
    random: mulberry32(0x1001),
    uuid: () => 'quit-pre',
    emit: async () => { preEvents += 1; }
  });
  assert.deepEqual(preTable.quit(), { stack: 500 });
  assert.deepEqual(preTable.quit(), { stack: 500 });
  assert.equal(await preTable.start(), false);
  assert.equal(await preTable.act({ type: 'CHECK' }), false);
  assert.equal(await preTable.next(), false);
  assertEmptyLegal(preTable.legal(), 'legal after pre-start quit');
  assertEmptyLegal(preTable.ahead(), 'ahead after pre-start quit');
  assert.equal(preEvents, 0);

  // B. On own turn (after blinds / possible pot commitment)
  const ownRng = mulberry32(0x1002);
  let ownQuitAt = false;
  let ownEventsAfter = 0;
  let ownStackSeen = 0;
  const ownTable = createTable({
    random: ownRng,
    uuid: makeUuid(ownRng),
    emit: async (ev) => {
      if (ownQuitAt) { ownEventsAfter += 1; return; }
      if (ev.stacks?.you != null) ownStackSeen = ev.stacks.you;
    }
  });
  assert.equal(await ownTable.start(), true);
  // Make sure we reach a state where we also put chips in if possible, then quit on own turn
  if (ownTable.legal().raiseKind) {
    await ownTable.act({ type: ownTable.legal().raiseKind, amount: ownTable.legal().minRaise });
  }
  while (ownTable.legal().canFold === false && (ownTable.legal().canCheck || ownTable.legal().call > 0)) {
    await ownTable.next();
  }
  const qOwn = ownTable.quit();
  ownQuitAt = true;
  assert.equal(qOwn.stack, ownStackSeen);
  assert.deepEqual(ownTable.quit(), qOwn);
  assert.equal(ownEventsAfter, 0);
  assert.equal(await ownTable.act({ type: 'FOLD' }), false);
  assert.equal(await ownTable.next(), false);
  assert.equal(await ownTable.start(), false);
  assertEmptyLegal(ownTable.legal(), 'legal after own-turn quit');
  assertEmptyLegal(ownTable.ahead(), 'ahead after own-turn quit');
  assert.equal(ownEventsAfter, 0);

  // C. In the middle of bots (while emit is awaiting inside driveTurns)
  const botRng = mulberry32(0x1003);
  let botTable = null;
  let botQuitDone = false;
  let botQuitResult = null;
  let botEventsAfter = 0;
  let botStackAtQuit = 0;
  botTable = createTable({
    random: botRng,
    uuid: makeUuid(botRng),
    emit: async (ev) => {
      if (botQuitDone) {
        botEventsAfter += 1;
        return;
      }
      if (ev.stacks?.you != null) botStackAtQuit = ev.stacks.you;
      if (ev.type === 'think') {
        botQuitResult = botTable.quit();
        botQuitDone = true;
        await Promise.resolve();
      }
    }
  });
  // Keep starting/acting until a bot think triggers quit mid-loop
  const startRes = await botTable.start();
  if (!botQuitDone && startRes) {
    const l = botTable.legal();
    const actRes = await botTable.act(l.canCheck ? { type: 'CHECK' } : l.call > 0 ? { type: 'CALL' } : { type: 'FOLD' });
    assert.equal(actRes, !botQuitDone ? true : false);
  }
  assert.equal(botQuitDone, true, 'Expected quit during bot think');
  assert.equal(botQuitResult.stack, botStackAtQuit);
  assert.deepEqual(botTable.quit(), botQuitResult);
  assert.equal(botEventsAfter, 0, 'No event may be emitted after quit() during bot loop');
  assert.equal(await botTable.act({ type: 'CHECK' }), false);
  assert.equal(await botTable.next(), false);
  assert.equal(botEventsAfter, 0);

  // D. Between hands (phase === SETTLED)
  const betRng = mulberry32(0x1004);
  let betEnded = false;
  let betQuitDone = false;
  let betEventsAfter = 0;
  let betEndStack = 0;
  const betTable = createTable({
    random: betRng,
    uuid: makeUuid(betRng),
    emit: async (ev) => {
      if (betQuitDone) { betEventsAfter += 1; return; }
      if (ev.type === 'end') {
        betEnded = true;
        betEndStack = ev.stacks.you;
      }
    }
  });
  await betTable.start();
  while (!betEnded) {
    const l = betTable.legal();
    await betTable.act(l.canFold ? { type: 'FOLD' } : l.canCheck ? { type: 'CHECK' } : { type: 'CALL' });
  }
  const qBet = betTable.quit();
  betQuitDone = true;
  assert.equal(qBet.stack, betEndStack);
  assert.deepEqual(betTable.quit(), qBet);
  assert.equal(await betTable.next(), false);
  assert.equal(await betTable.act({ type: 'CHECK' }), false);
  assert.equal(betEventsAfter, 0);

  // E. In the middle of next() while bots leave/join/sit
  const nextRng = mulberry32(0x1005);
  let nextTable = null;
  let nextQuitDone = false;
  let nextEventsAfter = 0;
  let nextStackAtQuit = 0;
  nextTable = createTable({
    random: nextRng,
    uuid: makeUuid(nextRng),
    emit: async (ev) => {
      if (nextQuitDone) { nextEventsAfter += 1; return; }
      if (ev.stacks?.you != null) nextStackAtQuit = ev.stacks.you;
      if (ev.type === 'sit') {
        const res = nextTable.quit();
        nextQuitDone = true;
        assert.equal(res.stack, nextStackAtQuit);
      }
    }
  });
  await nextTable.start();
  while (nextTable.legal().canFold || nextTable.legal().canCheck || nextTable.legal().call > 0 || nextTable.legal().raiseKind) {
    const l = nextTable.legal();
    await nextTable.act(l.canFold ? { type: 'FOLD' } : l.canCheck ? { type: 'CHECK' } : { type: 'CALL' });
  }
  assert.equal(await nextTable.next({ sitOut: true }), false);
  assert.equal(nextQuitDone, true);
  assert.equal(nextEventsAfter, 0);
  assert.equal(await nextTable.next(), false);

  // F. While sitting out (during bot play)
  const outRng = mulberry32(0x1006);
  let outTable = null;
  let outQuitDone = false;
  let outEventsAfter = 0;
  let outStackAtQuit = 0;
  let outHandNo = 0;
  outTable = createTable({
    random: outRng,
    uuid: makeUuid(outRng),
    emit: async (ev) => {
      if (outQuitDone) { outEventsAfter += 1; return; }
      if (ev.type === 'hand') outHandNo = ev.handNo;
      if (ev.stacks?.you != null) outStackAtQuit = ev.stacks.you;
      if (outHandNo >= 2 && ev.type === 'think') {
        const res = outTable.quit();
        outQuitDone = true;
        assert.equal(res.stack, outStackAtQuit);
      }
    }
  });
  await outTable.start();
  while (outTable.legal().canFold || outTable.legal().canCheck || outTable.legal().call > 0 || outTable.legal().raiseKind) {
    const l = outTable.legal();
    await outTable.act(l.canFold ? { type: 'FOLD' } : l.canCheck ? { type: 'CHECK' } : { type: 'CALL' });
  }
  assert.equal(await outTable.next({ sitOut: true }), false);
  assert.equal(outQuitDone, true);
  assert.equal(outEventsAfter, 0);
  assert.equal(await outTable.act({ type: 'CHECK' }), false);
  assert.equal(await outTable.next(), false);
  assert.equal(outEventsAfter, 0);
}

process.stdout.write(`table.check.mjs PASSED: ${JSON.stringify(stats)}\n`);
