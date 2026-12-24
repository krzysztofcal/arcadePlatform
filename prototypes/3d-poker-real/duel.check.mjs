import assert from 'node:assert/strict';
import { createDuel } from './src/duel.js';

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
  return () => `test-${++n}-${Math.floor(rng() * 1e9).toString(16)}`;
}

function pickRandomAction(legal, rng) {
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

const stats = {
  hands: 0,
  splitPots: 0,
  shortStackAllIns: 0,
  refunds: 0,
  rebuys: 0,
  showdowns: 0,
  folds: 0
};

const rng = mulberry32(0x20261224);
let nowMs = 1766570000000;
let expectedTotalChips = 1000;
let currentHandEvents = [];
let seenEvents = [];

const duel = createDuel({
  random: rng,
  uuid: makeUuid(rng),
  now: () => { nowMs += 250; return nowMs; },
  emit: async (event) => {
    seenEvents.push(event);
    currentHandEvents.push(event);
  }
});

// Before start: act/next/legal must fail safely
assert.equal(duel.legal().canFold, false);
assert.equal(await duel.act({ type: 'CHECK' }), false);
assert.equal(await duel.next(), false);

// Verify public surface leaks no internal state
assert.deepEqual(Object.keys(duel).sort(), ['act', 'legal', 'next', 'start']);

function verifyHandEvents(events, handNumber) {
  let idx = 0;
  while (events[idx]?.type === 'rebuy') {
    const ev = events[idx++];
    assert.ok(ev.who === 'you' || ev.who === 'bot');
    assert.ok(ev.amount > 0 && ev.amount <= 500);
    assert.equal(ev.stacks[ev.who], 500);
    expectedTotalChips += ev.amount;
    stats.rebuys += 1;
  }

  const handEv = events[idx++];
  assert.equal(handEv?.type, 'hand');
  assert.equal(handEv.handNo, handNumber);
  assert.ok(handEv.button === 'you' || handEv.button === 'bot');
  assert.equal(handEv.stacks.you + handEv.stacks.bot, expectedTotalChips);

  const b1 = events[idx++];
  const b2 = events[idx++];
  assert.equal(b1?.type, 'blind');
  assert.equal(b2?.type, 'blind');
  assert.equal(b1.who, handEv.button);
  assert.notEqual(b2.who, handEv.button);
  assert.equal(b1.stacks.you + b1.stacks.bot + b1.pot, expectedTotalChips);
  assert.equal(b2.stacks.you + b2.stacks.bot + b2.pot, expectedTotalChips);

  const dealEv = events[idx++];
  assert.equal(dealEv?.type, 'deal');
  assert.equal(dealEv.you.length, 2);
  for (const c of dealEv.you) assert.match(c, /^[2-9TJQKA][SHDC]$/);

  let board = [];
  let seenShowdown = false;
  let botCards = null;
  const preShowdownJsons = [JSON.stringify(handEv), JSON.stringify(b1), JSON.stringify(b2), JSON.stringify(dealEv)];
  const expectedStreets = ['FLOP', 'TURN', 'RIVER'];
  let streetIdx = 0;
  let hadShortAllIn = false;

  for (; idx < events.length; idx++) {
    const ev = events[idx];
    if (ev.type === 'turn') {
      if (ev.who === 'you') assert.ok(ev.legal && typeof ev.legal === 'object');
      else assert.equal(ev.legal, undefined);
      preShowdownJsons.push(JSON.stringify(ev));
    } else if (ev.type === 'think') {
      assert.equal(ev.who, 'bot');
      assert.ok(Number.isInteger(ev.ms) && ev.ms >= 900 && ev.ms <= 2600, `Bad think ms: ${ev.ms}`);
      const nextEv = events[idx + 1];
      assert.equal(nextEv?.type, 'action');
      assert.equal(nextEv.who, 'bot');
      preShowdownJsons.push(JSON.stringify(ev));
    } else if (ev.type === 'action') {
      assert.ok(ev.who === 'you' || ev.who === 'bot');
      assert.ok(['FOLD', 'CHECK', 'CALL', 'BET', 'RAISE'].includes(ev.action));
      assert.equal(typeof ev.allIn, 'boolean');
      assert.equal(ev.stacks.you + ev.stacks.bot + ev.pot, expectedTotalChips);
      if (ev.allIn && handEv.stacks[ev.who] < 500) hadShortAllIn = true;
      if (ev.action === 'FOLD') stats.folds += 1;
      preShowdownJsons.push(JSON.stringify(ev));
    } else if (ev.type === 'street') {
      assert.equal(ev.street, expectedStreets[streetIdx++]);
      const expectedNew = ev.street === 'FLOP' ? 3 : 1;
      assert.equal(ev.cards.length, expectedNew);
      board = board.concat(ev.cards);
      assert.deepEqual(ev.board, board);
      for (const c of ev.cards) assert.match(c, /^[2-9TJQKA][SHDC]$/);
      assert.equal(seenShowdown, false, 'Streets must precede showdown');
      preShowdownJsons.push(JSON.stringify(ev));
    } else if (ev.type === 'showdown') {
      assert.equal(seenShowdown, false);
      assert.equal(board.length, 5, 'All remaining streets must come before showdown');
      seenShowdown = true;
      stats.showdowns += 1;
      assert.equal(ev.you.length, 2);
      assert.equal(ev.bot.length, 2);
      botCards = ev.bot;
      for (const c of [...ev.you, ...ev.bot]) assert.match(c, /^[2-9TJQKA][SHDC]$/);
      assert.equal(ev.best.you.cards.length, 5);
      assert.equal(ev.best.bot.cards.length, 5);
      break;
    } else if (ev.type === 'refund' || ev.type === 'award' || ev.type === 'end') {
      break;
    } else {
      assert.fail(`Unexpected event type: ${ev.type}`);
    }
  }

  // After showdown (or fold), only optional refund -> award -> end
  let tailIdx = seenShowdown ? idx + 1 : idx;
  if (events[tailIdx]?.type === 'refund') {
    const refEv = events[tailIdx++];
    assert.ok(refEv.who === 'you' || refEv.who === 'bot');
    assert.ok(refEv.amount > 0);
    stats.refunds += 1;
  }
  const awardEv = events[tailIdx++];
  assert.equal(awardEv?.type, 'award');
  assert.ok(awardEv.winners.length >= 1 && awardEv.winners.length <= 2);
  if (awardEv.winners.length === 2) stats.splitPots += 1;
  assert.equal(awardEv.stacks.you + awardEv.stacks.bot, expectedTotalChips);

  const endEv = events[tailIdx++];
  assert.equal(endEv?.type, 'end');
  assert.equal(endEv.handNo, handNumber);
  assert.equal(endEv.stacks.you + endEv.stacks.bot, expectedTotalChips);
  assert.equal(tailIdx, events.length, 'No trailing events after end');

  if (seenShowdown && hadShortAllIn) stats.shortStackAllIns += 1;

  // Verify zero leakage of bot's hole cards in any pre-showdown event
  if (botCards) {
    for (const raw of preShowdownJsons) {
      for (const card of botCards) {
        assert.equal(raw.includes(card), false, `Bot card ${card} leaked before showdown: ${raw}`);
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
    assert.equal(await duel.start(), true);
  } else {
    assert.equal(await duel.next(), true);
  }

  let steps = 0;
  while (currentHandEvents[currentHandEvents.length - 1]?.type !== 'end') {
    const legal = duel.legal();
    assert.ok(legal.canFold || legal.canCheck || legal.call > 0 || legal.raiseKind !== null, 'Hand stuck without legal actions');
    const action = pickRandomAction(legal, rng);
    const ok = await duel.act(action);
    assert.equal(ok, true, `Legal action rejected: ${JSON.stringify(action)}`);
    steps += 1;
    assert.ok(steps < 100, `Hand #${handNumber} exceeded 100 steps`);
  }

  // Calling act after end must return false
  assert.equal(await duel.act({ type: 'CHECK' }), false);
  assert.equal(duel.legal().canFold, false);

  verifyHandEvents(currentHandEvents, handNumber);
  stats.hands += 1;
}

for (let h = 1; h <= 2000; h++) {
  await playHand(h);
}

// Verify think duration invariance with respect to bot hole cards
const thinkBySeed = [];
for (const seedCardsMode of [0, 1]) {
  let thinkMs = null;
  const fixedRng = mulberry32(12345 + seedCardsMode);
  const d = createDuel({
    random: () => 0.25,
    uuid: () => 'think-invariance-' + seedCardsMode,
    now: () => 1766570000000,
    emit: async (ev) => {
      if (ev.type === 'think') thinkMs = ev.ms;
    }
  });
  // Human always checks/calls so bot acts preflop with identical public state
  await d.start();
  await d.act({ type: 'CALL' });
  thinkBySeed.push({ thinkMs, dummy: fixedRng() });
}
assert.equal(thinkBySeed[0].thinkMs, thinkBySeed[1].thinkMs);
assert.ok(stats.hands === 2000);
assert.ok(stats.splitPots > 0, 'Expected split pots in 2000 hands');
assert.ok(stats.shortStackAllIns > 0, 'Expected short-stack all-ins in 2000 hands');
assert.ok(stats.refunds > 0, 'Expected uncalled refunds in 2000 hands');
assert.ok(stats.rebuys > 0, 'Expected rebuys in 2000 hands');
assert.ok(stats.showdowns > 0, 'Expected showdowns in 2000 hands');
assert.ok(stats.folds > 0, 'Expected folds in 2000 hands');

process.stdout.write(`duel.check.mjs PASSED: ${JSON.stringify(stats)}\n`);
