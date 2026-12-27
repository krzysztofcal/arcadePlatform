import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createTable } from './src/table.js';
import { GUESTS } from './src/visits.js';
import { evaluateBestHand } from '../../ws-server/poker/shared/settlement/poker-eval.mjs';
import { toCardCodes } from '../../ws-server/poker/shared/poker-primitives.mjs';
import {
  Ahead,
  AutoNext,
  AUTO_NEXT_SECONDS,
  DEFAULT_SETTINGS,
  History,
  HISTORY_MAX,
  POKER_HANDS,
  REACTION_HISTORY_MAX,
  REACTION_HISTORY_TTL_MS,
  ReactionHistory,
  SETTINGS_KEY,
  Session,
  Wins,
  bestFiveOf,
  bestOf,
  loadSettings,
  saveSettings
} from './src/comfort.js';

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
  return () => `comfort-${++n}-${Math.floor(rng() * 1e9).toString(16)}`;
}

// 0. Pure module checks & Poker hands list
const comfortSource = fs.readFileSync(new URL('./src/comfort.js', import.meta.url), 'utf8');
assert.equal(/\b(document|window|three)\b/.test(comfortSource), false, 'comfort.js must not reference DOM, window, or three');
assert.equal(POKER_HANDS.length, 10);
assert.deepEqual(POKER_HANDS.map((h) => h.key), [
  'ROYAL_FLUSH',
  'STRAIGHT_FLUSH',
  'QUADS',
  'FULL_HOUSE',
  'FLUSH',
  'STRAIGHT',
  'TRIPS',
  'TWO_PAIR',
  'PAIR',
  'HIGH_CARD'
]);
for (const item of POKER_HANDS) {
  assert.ok(item.pl.name && item.pl.desc);
  assert.ok(item.en.name && item.en.desc);
  assert.equal(item.cards.length, 5);
}

// 1. bestOf against known hands (2, 5, 6, 7 cards)
assert.deepEqual(bestOf(['AS', 'AH'], []), { name: 'PAIR', cards: ['AS', 'AH'] });
assert.deepEqual(bestOf(['7C', 'KD'], []), { name: 'HIGH_CARD', cards: ['KD'] });
assert.deepEqual(bestOf(['AS', '7C'], []), { name: 'HIGH_CARD', cards: ['AS'] });

assert.deepEqual(
  bestOf(['AS', 'KS'], ['QS', 'JS', 'TS', '2D', '3C']),
  { name: 'ROYAL_FLUSH', cards: ['AS', 'KS', 'QS', 'JS', 'TS'] }
);
assert.deepEqual(
  bestOf(['9D', '8D'], ['7D', '6D', '5D', 'AC', 'KH']),
  { name: 'STRAIGHT_FLUSH', cards: ['9D', '8D', '7D', '6D', '5D'] }
);
assert.deepEqual(
  bestOf(['AS', '2S'], ['3S', '4S', '5S', 'KD']),
  { name: 'STRAIGHT_FLUSH', cards: ['5S', '4S', '3S', '2S', 'AS'] }
);
assert.deepEqual(
  bestOf(['AC', 'AD'], ['AH', 'AS', '9S', '2C', '3D']),
  { name: 'QUADS', cards: ['AC', 'AD', 'AH', 'AS'] }
);
assert.deepEqual(
  bestOf(['QS', 'QH'], ['QD', 'JC', 'JH', '2S', '2D']),
  { name: 'FULL_HOUSE', cards: ['QD', 'QH', 'QS', 'JC', 'JH'] }
);
assert.deepEqual(
  bestOf(['AD', 'JD'], ['9D', '7D', '2D', '4D', 'KC']),
  { name: 'FLUSH', cards: ['AD', 'JD', '9D', '7D', '4D'] }
);
assert.deepEqual(
  bestOf(['9S', '8D'], ['7H', '6C', '5S']),
  { name: 'STRAIGHT', cards: ['9S', '8D', '7H', '6C', '5S'] }
);
assert.deepEqual(
  bestOf(['9S', '9H'], ['9D', 'KC', '2D', '7C']),
  { name: 'TRIPS', cards: ['9D', '9H', '9S'] }
);
assert.deepEqual(
  bestOf(['AS', 'AD'], ['QC', 'QH', '4S', '4D', '2C']),
  { name: 'TWO_PAIR', cards: ['AD', 'AS', 'QC', 'QH'] }
);
assert.deepEqual(
  bestOf(['9D', '9S'], ['JH', '7C', '2D', '4H', 'KS']),
  { name: 'PAIR', cards: ['9D', '9S'] }
);
assert.deepEqual(
  bestOf(['AS', '3D'], ['KD', '9H', '6C', '2S', '4C']),
  { name: 'HIGH_CARD', cards: ['AS'] }
);

// Cross-check bestOf against evaluateBestHand for random 5/6/7-card hands
{
  const rng = mulberry32(0xb3570f);
  const suits = ['S', 'H', 'D', 'C'];
  const ranks = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];
  const deck = [];
  for (const s of suits) for (const r of ranks) deck.push({ r, s });

  for (let i = 0; i < 200; i += 1) {
    const copy = deck.slice();
    for (let j = copy.length - 1; j > 0; j -= 1) {
      const k = Math.floor(rng() * (j + 1));
      [copy[j], copy[k]] = [copy[k], copy[j]];
    }
    const boardLen = [3, 4, 5][i % 3];
    const hole = toCardCodes(copy.slice(0, 2));
    const board = toCardCodes(copy.slice(2, 2 + boardLen));
    const res = bestOf(hole, board);
    const rawEval = evaluateBestHand(copy.slice(0, 2 + boardLen));
    const expectedName = rawEval.name === 'STRAIGHT_FLUSH' && rawEval.ranks[0] === 14 ? 'ROYAL_FLUSH' : rawEval.name;
    assert.equal(res.name, expectedName);
    const best5Codes = new Set(toCardCodes(rawEval.best5));
    for (const c of res.cards) assert.ok(best5Codes.has(c));
    const five = bestFiveOf(hole, board);
    assert.equal(five.name, expectedName);
    assert.equal(five.best5.length, 5);
    assert.deepEqual(five.cards, expectedName === 'HIGH_CARD' ? [] : res.cards);
  }
}

// 2. Ahead unit rules
{
  const a = new Ahead();
  const checkLegal = { canFold: true, canCheck: true, call: 0, minRaise: 2, maxRaise: 500, raiseKind: 'BET', allIn: 500 };
  const call2Legal = { canFold: true, canCheck: false, call: 2, minRaise: 4, maxRaise: 500, raiseKind: 'RAISE', allIn: 500 };
  const call10Legal = { canFold: true, canCheck: false, call: 10, minRaise: 18, maxRaise: 500, raiseKind: 'RAISE', allIn: 500 };
  const callOnlyLegal = { canFold: true, canCheck: false, call: 500, minRaise: null, maxRaise: null, raiseKind: null, allIn: null };

  // Toggle on and off
  assert.equal(a.choose('call', checkLegal), true);
  assert.equal(a.slot, 'call');
  assert.equal(a.choose('call', checkLegal), false);
  assert.equal(a.slot, null);

  // Check dropped when call > 0
  assert.equal(a.choose('call', checkLegal), true);
  assert.deepEqual(a.sync(checkLegal), { active: true, cancelled: false, slot: 'call' });
  assert.deepEqual(a.sync(call2Legal), { active: false, cancelled: true, slot: null });

  // Call N dropped when N changes
  assert.equal(a.choose('call', call2Legal), true);
  assert.deepEqual(a.sync(call2Legal), { active: true, cancelled: false, slot: 'call' });
  assert.deepEqual(a.sync(call10Legal), { active: false, cancelled: true, slot: null });

  // Call N executes once when unchanged
  assert.equal(a.choose('call', call2Legal), true);
  assert.deepEqual(a.take(call2Legal), { action: { type: 'CALL' }, cancelled: false });
  assert.deepEqual(a.take(call2Legal), { action: null, cancelled: false });

  // Fold becomes Check when checking is free
  assert.equal(a.choose('fold', call2Legal), true);
  assert.deepEqual(a.take(checkLegal), { action: { type: 'CHECK' }, cancelled: false });

  // Fold stays Fold when call > 0
  assert.equal(a.choose('fold', call2Legal), true);
  assert.deepEqual(a.take(call10Legal), { action: { type: 'FOLD' }, cancelled: false });

  // All-in stays while legal, drops when illegal
  assert.equal(a.choose('allIn', checkLegal), true);
  assert.deepEqual(a.sync(call2Legal), { active: true, cancelled: false, slot: 'allIn' });
  assert.deepEqual(a.sync(callOnlyLegal), { active: false, cancelled: true, slot: null });
  assert.equal(a.choose('allIn', callOnlyLegal), false);

  assert.equal(a.choose('allIn', call2Legal), true);
  assert.deepEqual(a.take(call10Legal), { action: { type: 'RAISE', amount: 500 }, cancelled: false });
}

// 3. Ahead + History played against real createTable for 1,200 hands
{
  const rng = mulberry32(0xc03f07);
  let nowMs = 1766571000000;
  let fakeClockMs = 1766571000000;
  const ahead = new Ahead();
  const history = new History({ now: () => (fakeClockMs += 60000) });

  let expectedTotalChips = 0;
  let currentSeated = null;
  let youFolded = false;
  let youAllIn = false;
  let pendingTakeAction = null;
  let expectedStartYou = 0;
  let expectedEndYou = 0;
  let currentHandRefund = 0;
  let currentHandPot = 0;
  let currentHandBoard = [];
  let currentHandShowdown = false;
  let currentHandHole = [];
  let currentHandNames = {};

  const stats = {
    hands: 0,
    chosen: 0,
    syncedDrop: 0,
    takenPlayed: 0,
    takenDropped: 0,
    foldToCheck: 0,
    sidePots: 0,
    folds: 0
  };

  function sumSix(obj) {
    let t = 0;
    for (const id of SEATS) t += obj[id];
    return t;
  }

  let table = null;
  table = createTable({
    random: rng,
    uuid: makeUuid(rng),
    now: () => { nowMs += 100; return nowMs; },
    emit: async (ev) => {
      history.on(ev);
      if (ev.type === 'seats') {
        currentSeated = { ...ev.seated };
        expectedTotalChips = 500 * (1 + Object.values(currentSeated).filter(Boolean).length);
      } else if (ev.type === 'leave') {
        currentSeated[ev.who] = null;
        expectedTotalChips -= ev.amount;
        assert.equal(sumSix(ev.stacks), expectedTotalChips);
      } else if (ev.type === 'join') {
        currentSeated[ev.who] = ev.guest;
        expectedTotalChips += ev.amount;
        assert.equal(sumSix(ev.stacks), expectedTotalChips);
      } else if (ev.type === 'rebuy') {
        expectedTotalChips += ev.amount;
        assert.equal(sumSix(ev.stacks), expectedTotalChips);
      } else if (ev.type === 'hand') {
        ahead.clear();
        pendingTakeAction = null;
        youFolded = false;
        youAllIn = Number(ev.stacks?.you ?? 0) <= 0;
        expectedStartYou = ev.stacks.you;
        currentHandRefund = 0;
        currentHandPot = 0;
        currentHandBoard = [];
        currentHandShowdown = false;
        currentHandHole = [];
        currentHandNames = { you: 'you' };
        for (const id of ['p1', 'p2', 'p3', 'p4', 'p5']) {
          const g = currentSeated[id];
          currentHandNames[id] = g ? GUESTS[g].name : id;
        }
      } else if (ev.type === 'blind') {
        if (ev.who === 'you' && ev.stacks.you <= 0) {
          youAllIn = true;
          ahead.clear();
        }
      } else if (ev.type === 'deal') {
        currentHandHole = ev.you.slice();
      } else if (ev.type === 'action') {
        if (ev.who === 'you') {
          if (ev.action === 'FOLD') youFolded = true;
          if (ev.stacks.you <= 0) youAllIn = true;
          if (youFolded || youAllIn) ahead.clear();
        }
        const a = table.ahead();
        const hasAny = Boolean(a.canFold || a.canCheck || a.call > 0 || (a.raiseKind && a.allIn != null));
        if (!youFolded && !youAllIn) {
          if (hasAny) {
            const syncRes = ahead.sync(a);
            if (syncRes.cancelled) stats.syncedDrop += 1;
          }
        } else {
          assert.equal(hasAny, false);
        }
      } else if (ev.type === 'street') {
        currentHandBoard = ev.board.slice();
        const a = table.ahead();
        const hasAny = Boolean(a.canFold || a.canCheck || a.call > 0 || (a.raiseKind && a.allIn != null));
        if (!youFolded && !youAllIn && hasAny) {
          const syncRes = ahead.sync(a);
          if (syncRes.cancelled) stats.syncedDrop += 1;
        }
      } else if (ev.type === 'showdown') {
        currentHandShowdown = true;
      } else if (ev.type === 'refund') {
        currentHandRefund += ev.amount;
      } else if (ev.type === 'award') {
        currentHandPot = ev.pots.reduce((s, p) => s + p.amount, 0);
        if (ev.pots.length > 1) stats.sidePots += 1;
        assert.equal(sumSix(ev.stacks), expectedTotalChips);
      } else if (ev.type === 'turn') {
        const a = table.ahead();
        if (ev.who === 'you') {
          assert.equal(a.canFold, false);
          assert.equal(a.canCheck, false);
          assert.equal(a.call, 0);
          assert.equal(a.allIn, null);
          const wasMode = ahead.mode;
          const res = ahead.take(ev.legal);
          assert.equal(ahead.slot, null, 'Ahead must clear on take');
          assert.deepEqual(ahead.take(ev.legal), { action: null, cancelled: false }, 'Ahead must never fire twice');
          if (res.cancelled) {
            assert.equal(res.action, null);
            stats.takenDropped += 1;
          } else if (res.action) {
            if (wasMode === 'FOLD' && res.action.type === 'CHECK') stats.foldToCheck += 1;
            pendingTakeAction = res.action;
            stats.takenPlayed += 1;
          }
        } else if (!youFolded && !youAllIn) {
          const syncRes = ahead.sync(a);
          if (syncRes.cancelled) stats.syncedDrop += 1;
          // Choose a pre-action while bots act (and occasionally switch or toggle off)
          const roll = rng();
          if (ahead.slot === null) {
            if (roll < 0.75) {
              const slots = ['fold', 'call', 'allIn'];
              const slot = slots[Math.floor(rng() * slots.length)];
              if (ahead.choose(slot, a)) stats.chosen += 1;
            }
          } else if (roll < 0.15) {
            ahead.choose(ahead.slot, a); // toggle off
          } else if (roll < 0.25) {
            const slots = ['fold', 'call', 'allIn'];
            const slot = slots[Math.floor(rng() * slots.length)];
            if (ahead.choose(slot, a)) stats.chosen += 1;
          }
        }
      } else if (ev.type === 'end') {
        ahead.clear();
        expectedEndYou = ev.stacks.you;
        assert.equal(sumSix(ev.stacks), expectedTotalChips);
        if (!currentHandShowdown) stats.folds += 1;
      }
    }
  });

  const TOTAL_HANDS = 1200;
  for (let h = 1; h <= TOTAL_HANDS; h += 1) {
    if (h === 1) assert.equal(await table.start(), true);
    else assert.equal(await table.next(), true);

    while (table.legal().canFold || table.legal().canCheck || table.legal().call > 0 || table.legal().raiseKind !== null) {
      const legal = table.legal();
      let action;
      if (pendingTakeAction) {
        action = pendingTakeAction;
        pendingTakeAction = null;
      } else {
        const opts = [];
        if (legal.canFold) opts.push({ type: 'FOLD' });
        if (legal.canCheck) opts.push({ type: 'CHECK' });
        if (legal.call > 0) opts.push({ type: 'CALL' });
        if (legal.raiseKind && legal.minRaise != null && legal.maxRaise != null) {
          opts.push({ type: legal.raiseKind, amount: legal.minRaise });
          if (rng() < 0.25) opts.push({ type: legal.raiseKind, amount: legal.maxRaise });
        }
        action = opts[Math.floor(rng() * opts.length)];
      }
      assert.equal(await table.act(action), true, `Action rejected at hand #${h}: ${JSON.stringify(action)}`);
    }

    assert.equal(ahead.slot, null);
    stats.hands += 1;

    // Verify newest History entry matches this hand exactly
    const entries = history.entries;
    assert.ok(entries.length >= 1 && entries.length <= HISTORY_MAX);
    const newest = entries[0];
    assert.equal(newest.handNo, h);
    assert.equal(newest.pot, currentHandPot);
    assert.deepEqual(newest.board, currentHandBoard);
    assert.deepEqual(newest.hole, currentHandHole);
    assert.equal(newest.yourResult, expectedEndYou - expectedStartYou);
    assert.equal(newest.showdown, currentHandShowdown);
    for (const w of newest.winners) {
      assert.equal(w.name, currentHandNames[w.who]);
      if (currentHandShowdown) assert.ok(typeof w.handName === 'string' && w.handName.length > 0);
      else assert.equal(w.handName, null);
    }
  }

  assert.equal(history.entries.length, HISTORY_MAX);
  assert.ok(history.entries[0].handNo > history.entries[1].handNo, 'History must be newest first');
  assert.ok(stats.chosen > 100, JSON.stringify(stats));
  assert.ok(stats.takenPlayed > 100, JSON.stringify(stats));
  assert.ok(stats.syncedDrop > 0, JSON.stringify(stats));
  assert.ok(stats.foldToCheck > 0, JSON.stringify(stats));
  assert.ok(stats.sidePots > 0, JSON.stringify(stats));
  assert.ok(stats.folds > 0, JSON.stringify(stats));

  // Explicit History test: refund excluded from pot & guest name preserved after chair swap
  const h = new History({ now: () => 42 });
  h.on({ type: 'seats', seated: { p1: 'grandma', p2: 'student', p3: 'marek', p4: 'red', p5: null } });
  h.on({ type: 'hand', handNo: 1, stacks: { you: 500, p1: 500, p2: 500, p3: 500, p4: 500, p5: 0 } });
  h.on({ type: 'deal', you: ['AS', 'KH'] });
  h.on({ type: 'blind', pot: 3 });
  h.on({ type: 'action', pot: 120 });
  h.on({ type: 'refund', who: 'p1', amount: 40 });
  h.on({ type: 'award', pots: [{ amount: 80, winners: ['p1'], shares: { p1: 80 } }], winners: ['p1'], amounts: { p1: 80 } });
  h.on({ type: 'end', handNo: 1, stacks: { you: 460, p1: 580, p2: 500, p3: 500, p4: 500, p5: 0 } });

  // Chair p1 changes from Halina (grandma) to Omar (omar) before hand 2
  h.on({ type: 'leave', who: 'p1', guest: 'grandma', reason: 'time', amount: 580 });
  h.on({ type: 'join', who: 'p1', guest: 'omar', amount: 500 });
  h.on({ type: 'hand', handNo: 2, stacks: { you: 460, p1: 500, p2: 500, p3: 500, p4: 500, p5: 0 } });
  h.on({ type: 'deal', you: ['2C', '7D'] });
  h.on({ type: 'street', street: 'FLOP', board: ['AS', 'AD', 'AC'], pot: 20 });
  h.on({ type: 'street', street: 'TURN', board: ['AS', 'AD', 'AC', 'KS'], pot: 20 });
  h.on({ type: 'street', street: 'RIVER', board: ['AS', 'AD', 'AC', 'KS', '2D'], pot: 20 });
  h.on({ type: 'showdown', best: { p1: { name: 'FULL_HOUSE' }, you: { name: 'QUADS' } } });
  h.on({ type: 'award', pots: [{ amount: 20, winners: ['you'], shares: { you: 20 } }], winners: ['you'], amounts: { you: 20 } });
  h.on({ type: 'end', handNo: 2, stacks: { you: 470, p1: 490, p2: 500, p3: 500, p4: 500, p5: 0 } });

  const list = h.entries;
  assert.equal(list.length, 2);
  assert.equal(list[0].handNo, 2);
  assert.equal(list[0].yourResult, 10);
  assert.equal(list[0].winners[0].handName, 'QUADS');
  assert.equal(list[1].handNo, 1);
  assert.equal(list[1].pot, 80, 'Refund 40 must not be part of pot 80');
  assert.equal(list[1].showdown, false);
  assert.equal(list[1].yourResult, -40);
  assert.equal(list[1].winners[0].name, 'Halina', 'Hand 1 winner name must stay Halina after p1 changed to Omar');

  // 4. Settings storage & migration (single key, safe without storage or when throwing)
  assert.deepEqual(loadSettings(null), DEFAULT_SETTINGS);
  const brokenStorage = {
    getItem() { throw new Error('denied'); },
    setItem() { throw new Error('denied'); }
  };
  assert.deepEqual(loadSettings(brokenStorage), DEFAULT_SETTINGS);
  assert.deepEqual(saveSettings({ autoNext: false, bubbles: true, botReactions: false }, brokenStorage), {
    autoNext: false,
    bubbles: true,
    reactionHistory: true,
    botReactions: false,
    handHint: true,
    celebrations: true,
    autoRebuy: false
  });

  const mem = new Map();
  const mockStorage = {
    getItem: (k) => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => mem.set(k, String(v))
  };
  saveSettings({ autoNext: false, bubbles: false, botReactions: true }, mockStorage);
  assert.deepEqual([...mem.keys()], [SETTINGS_KEY]);
  assert.deepEqual(loadSettings(mockStorage), {
    autoNext: false,
    bubbles: false,
    reactionHistory: true,
    botReactions: true,
    handHint: true,
    celebrations: true,
    autoRebuy: false
  });

  // Old stored settings (including removed theme key) migrate cleanly and drop theme on save
  mem.set(SETTINGS_KEY, JSON.stringify({ autoNext: false, bubbles: true, botReactions: false, theme: 'crimson' }));
  const migrated = loadSettings(mockStorage);
  assert.equal('theme' in migrated, false, 'theme must be stripped on load');
  assert.deepEqual(migrated, {
    autoNext: false,
    bubbles: true,
    reactionHistory: true,
    botReactions: false,
    handHint: true,
    celebrations: true,
    autoRebuy: false
  });
  saveSettings(migrated, mockStorage);
  assert.equal(JSON.parse(mem.get(SETTINGS_KEY)).theme, undefined, 'theme must be removed on next save');

  saveSettings({
    autoNext: true,
    bubbles: true,
    reactionHistory: false,
    botReactions: true,
    handHint: false,
    celebrations: false,
    autoRebuy: true
  }, mockStorage);
  assert.deepEqual(loadSettings(mockStorage), {
    autoNext: true,
    bubbles: true,
    reactionHistory: false,
    botReactions: true,
    handHint: false,
    celebrations: false,
    autoRebuy: true
  });

  // 5. AutoNext countdown
  const an = new AutoNext();
  assert.equal(an.armed, false);
  an.start();
  assert.equal(an.armed, true);
  assert.equal(an.secondsLeft, AUTO_NEXT_SECONDS);
  assert.deepEqual(an.tick(1.2, { enabled: true, paused: true }), { armed: true, sec: 4, trigger: false });
  assert.deepEqual(an.tick(1.2, { enabled: true, paused: false }), { armed: true, sec: 3, trigger: false });
  assert.deepEqual(an.tick(2.0, { enabled: false, paused: false }), { armed: true, sec: 3, trigger: false });
  assert.deepEqual(an.tick(2.8, { enabled: true, paused: false }), { armed: false, sec: 0, trigger: true });
  assert.deepEqual(an.tick(1.0, { enabled: true, paused: false }), { armed: false, sec: 0, trigger: false });

  // 6. Wins unit tests (priority, side pots, refunds, ties, streaks, guest changes, sitting out)
  {
    const w = new Wins();
    w.on({ type: 'seats', seated: { p1: 'grandma', p2: 'student', p3: 'marek', p4: 'red', p5: null } });

    // Pair at showdown -> null; 2 wins in a row -> null; 3rd win -> streak x3
    for (let i = 1; i <= 3; i += 1) {
      assert.equal(w.on({ type: 'hand', handNo: i, order: ['you', 'p1', 'p2'] }), null);
      if (i === 1) {
        assert.equal(w.on({
          type: 'showdown',
          hands: { you: ['AS', 'AD'], p1: ['KH', 'KD'] },
          best: {
            you: { name: 'PAIR', cards: ['AS', 'AD', '9C', '7D', '2S'] },
            p1: { name: 'PAIR', cards: ['KH', 'KD', '9C', '7D', '2S'] }
          }
        }), null);
      }
      const res = w.on({
        type: 'award',
        pots: [{ amount: 100, winners: ['you'], shares: { you: 100 } }],
        winners: ['you'],
        amounts: { you: 100 }
      });
      if (i < 3) assert.equal(res, null);
      else assert.deepEqual(res, { kind: 'streak', who: 'you', count: 3 });
      w.on({ type: 'end', handNo: i });
    }

    // Sitting out ends 'you' streak
    w.on({ type: 'sit', who: 'you', out: true });
    w.on({ type: 'sit', who: 'you', out: false });
    w.on({ type: 'hand', handNo: 4, order: ['you', 'p1'] });
    assert.equal(w.on({
      type: 'award',
      pots: [{ amount: 100, winners: ['you'], shares: { you: 100 } }],
      winners: ['you'],
      amounts: { you: 100 }
    }), null, 'Streak must reset after sitting out');
    w.on({ type: 'end', handNo: 4 });

    // Monster pot >= 1500 from contested pots; refunds never count
    w.on({ type: 'hand', handNo: 5, order: ['you', 'p1', 'p2'] });
    w.on({ type: 'refund', who: 'p1', amount: 400 });
    assert.equal(w.on({
      type: 'award',
      pots: [{ amount: 1200, winners: ['p1'], shares: { p1: 1200 } }],
      winners: ['p1'],
      amounts: { p1: 1200 }
    }), null, '1200 contested + 400 refund must NOT trigger monster pot');
    w.on({ type: 'end', handNo: 5 });

    // Contested main + side pot >= 1500 triggers pot
    w.on({ type: 'hand', handNo: 6, order: ['you', 'p1', 'p2'] });
    assert.deepEqual(w.on({
      type: 'award',
      pots: [
        { amount: 900, winners: ['p1'], shares: { p1: 900 } },
        { amount: 700, winners: ['p1'], shares: { p1: 700 } }
      ],
      winners: ['p1'],
      amounts: { p1: 1600 }
    }), { kind: 'pot', who: 'p1', amount: 1600 });
    w.on({ type: 'end', handNo: 6 });

    // Guest change in chair ends streak (p1 is at 2 wins after hands 5 & 6; leaving resets it)
    w.on({ type: 'leave', who: 'p1', guest: 'grandma', reason: 'time', amount: 1600 });
    w.on({ type: 'join', who: 'p1', guest: 'omar', amount: 500 });
    w.on({ type: 'hand', handNo: 7, order: ['you', 'p1', 'p2'] });
    assert.equal(w.on({
      type: 'award',
      pots: [{ amount: 100, winners: ['p1'], shares: { p1: 100 } }],
      winners: ['p1'],
      amounts: { p1: 100 }
    }), null, 'Guest change in chair must end win streak');
    w.on({ type: 'end', handNo: 7 });

    // Showdown hand priority: best hand first when multiple win side pots; 'you' first on tie
    w.on({ type: 'hand', handNo: 8, order: ['you', 'p1', 'p2'] });
    w.on({
      type: 'showdown',
      hands: { p1: ['9S', '8S'], p2: ['AH', 'KH'], you: ['AD', 'KD'] },
      best: {
        p1: { name: 'STRAIGHT', cards: ['9S', '8S', '7D', '6C', '5H'] },
        p2: { name: 'FLUSH', cards: ['AH', 'KH', 'QH', 'JH', '2H'] },
        you: { name: 'FULL_HOUSE', cards: ['AD', 'AS', 'AC', 'KD', 'KS'] }
      }
    });
    assert.deepEqual(w.on({
      type: 'award',
      pots: [
        { amount: 1600, winners: ['p2'], shares: { p2: 1600 } },
        { amount: 400, winners: ['you'], shares: { you: 400 } }
      ],
      winners: ['p2', 'you'],
      amounts: { p2: 1600, you: 400 }
    }), { kind: 'hand', who: 'you', name: 'FULL_HOUSE', cards: ['AD', 'AS', 'AC', 'KD', 'KS'] });
    w.on({ type: 'end', handNo: 8 });

    // Tie at showdown puts 'you' first
    w.on({ type: 'hand', handNo: 9, order: ['p1', 'you'] });
    w.on({
      type: 'showdown',
      hands: { p1: ['AS', '2C'], you: ['AD', '3C'] },
      best: {
        p1: { name: 'STRAIGHT', cards: ['TS', 'JH', 'QD', 'KC', 'AS'] },
        you: { name: 'STRAIGHT', cards: ['TS', 'JH', 'QD', 'KC', 'AD'] }
      }
    });
    assert.deepEqual(w.on({
      type: 'award',
      pots: [{ amount: 500, winners: ['p1', 'you'], shares: { p1: 250, you: 250 } }],
      winners: ['p1', 'you'],
      amounts: { p1: 250, you: 250 }
    }), { kind: 'hand', who: 'you', name: 'STRAIGHT', cards: ['TS', 'JH', 'QD', 'KC', 'AD'] });
    w.on({ type: 'end', handNo: 9 });
  }

  // 7. Wins against real createTable hands (incl. side pots, refunds, guest changes, sit out)
  {
    const wRng = mulberry32(0x771155);
    let wNow = 1766590000000;
    const wins = new Wins();
    const wCounts = { hand: 0, pot: 0, streak: 0 };
    const wTable = createTable({
      random: wRng,
      uuid: makeUuid(wRng),
      now: () => { wNow += 150; return wNow; },
      emit: async (ev) => {
        const sel = wins.on(ev);
        if (ev.type !== 'award') {
          assert.equal(sel, null);
        } else if (sel) {
          wCounts[sel.kind] += 1;
          assert.ok(SEATS.includes(sel.who));
          if (sel.kind === 'hand') {
            assert.ok(['STRAIGHT', 'FLUSH', 'FULL_HOUSE', 'QUADS', 'STRAIGHT_FLUSH', 'ROYAL_FLUSH'].includes(sel.name));
            assert.equal(sel.cards.length, 5);
          } else if (sel.kind === 'pot') {
            assert.ok(sel.amount >= 1500);
          } else if (sel.kind === 'streak') {
            assert.ok(sel.count >= 3);
          }
        }
      }
    });
    for (let h = 1; h <= 600; h += 1) {
      if (h === 1) await wTable.start();
      else if (h === 200) await wTable.next({ sitOut: true });
      else if (h === 205) await wTable.next({ sitOut: false });
      else await wTable.next();
      while (wTable.legal().canFold || wTable.legal().canCheck || wTable.legal().call > 0 || wTable.legal().raiseKind !== null) {
        const l = wTable.legal();
        const act = l.raiseKind && wRng() < 0.35
          ? { type: l.raiseKind, amount: l.maxRaise }
          : l.call > 0 ? { type: 'CALL' } : l.canCheck ? { type: 'CHECK' } : { type: 'FOLD' };
        await wTable.act(act);
      }
    }
    assert.ok(wCounts.hand > 0, `Expected hand celebrations in real hands: ${JSON.stringify(wCounts)}`);
    assert.ok(wCounts.pot > 0, `Expected pot celebrations in real hands: ${JSON.stringify(wCounts)}`);
    assert.ok(wCounts.streak > 0, `Expected streak celebrations in real hands: ${JSON.stringify(wCounts)}`);
  }

  // 8. ReactionHistory limits (25 entries, 10 minutes TTL, injectable clock, preserved names)
  {
    assert.equal(REACTION_HISTORY_MAX, 25);
    assert.equal(REACTION_HISTORY_TTL_MS, 10 * 60 * 1000);
    let rhNow = 1000000;
    const rh = new ReactionHistory({ now: () => rhNow });
    assert.deepEqual(rh.entries, []);

    rh.add({ who: 'p1', name: 'Halina', key: 'hello' });
    rhNow += 1000;
    rh.add({ who: 'you', name: 'Ty', key: 'cheers' });
    assert.equal(rh.entries.length, 2);
    assert.equal(rh.entries[0].name, 'Halina');
    assert.equal(rh.entries[1].who, 'you');

    // Just before 10 minutes, first entry is still present; at 10 minutes, it expires
    rhNow = 1000000 + REACTION_HISTORY_TTL_MS - 1;
    assert.equal(rh.entries.length, 2);
    rhNow = 1000000 + REACTION_HISTORY_TTL_MS;
    assert.equal(rh.entries.length, 1);
    assert.equal(rh.entries[0].who, 'you');
    rhNow = 1001000 + REACTION_HISTORY_TTL_MS;
    assert.equal(rh.entries.length, 0);

    // Limit 25 keeps newest 25 in chronological order (oldest first, newest last)
    for (let i = 1; i <= 30; i += 1) {
      rhNow += 500;
      rh.add({ who: 'p2', name: `Guest${i}`, key: 'haha' });
    }
    const entries = rh.entries;
    assert.equal(entries.length, 25);
    assert.equal(entries[0].name, 'Guest6');
    assert.equal(entries[24].name, 'Guest30');
    rh.clear();
    assert.deepEqual(rh.entries, []);
  }

  // 9. Session unit tests (clock, refunds, rebuys, sitting out, showdown best)
  {
    let sNow = 500000;
    const s = new Session({ now: () => sNow });
    assert.deepEqual(s.summary({ stack: 500 }), {
      seconds: 0,
      hands: 0,
      won: 0,
      boughtIn: 500,
      stack: 500,
      net: 0,
      biggestPot: 0,
      best: null
    });

    // Sitting out hand does not count as dealt hand
    s.on({ type: 'hand', handNo: 1 });
    s.on({ type: 'deal', order: ['p1', 'p2'], you: [] });
    s.on({ type: 'end', handNo: 1, stacks: { you: 500 } });
    assert.equal(s.summary({ stack: 500 }).hands, 0);

    // Refund never counts as a win or biggestPot
    s.on({ type: 'hand', handNo: 2 });
    s.on({ type: 'deal', order: ['you', 'p1'], you: ['AS', 'KH'] });
    s.on({ type: 'refund', who: 'you', amount: 150 });
    s.on({ type: 'award', pots: [{ returnUserId: 'you', amount: 150, winners: ['you'], shares: { you: 150 } }], winners: [], amounts: {} });
    s.on({ type: 'end', handNo: 2, stacks: { you: 500 } });
    assert.equal(s.summary({ stack: 500 }).hands, 1);
    assert.equal(s.summary({ stack: 500 }).won, 0);
    assert.equal(s.summary({ stack: 500 }).biggestPot, 0);

    // Uncontested pot win counts
    s.on({ type: 'hand', handNo: 3 });
    s.on({ type: 'deal', order: ['you', 'p1'], you: ['QC', 'QD'] });
    s.on({ type: 'award', pots: [{ amount: 80, winners: ['you'], shares: { you: 80 } }], winners: ['you'], amounts: { you: 80 } });
    s.on({ type: 'end', handNo: 3, stacks: { you: 550 } });

    // Bot rebuy ignored, your rebuy adds to boughtIn
    s.on({ type: 'rebuy', who: 'p1', amount: 500 });
    s.on({ type: 'rebuy', who: 'you', amount: 300 });

    // Two showdowns: keep best 5-card hand
    s.on({ type: 'hand', handNo: 4 });
    s.on({ type: 'deal', order: ['you', 'p1'], you: ['9S', '9D'] });
    s.on({ type: 'showdown', hands: { you: ['9S', '9D'], p1: ['2C', '3C'] }, best: { you: { name: 'PAIR', cards: ['9S', '9D', 'AH', 'KC', '4D'] }, p1: { name: 'HIGH_CARD', cards: ['AH', 'KC', '8D', '5S', '3C'] } } });
    s.on({ type: 'award', pots: [{ amount: 200, winners: ['you'], shares: { you: 200 } }], winners: ['you'], amounts: { you: 200 } });
    s.on({ type: 'end', handNo: 4, stacks: { you: 950 } });

    s.on({ type: 'hand', handNo: 5 });
    s.on({ type: 'deal', order: ['you', 'p1'], you: ['AS', 'KS'] });
    s.on({ type: 'showdown', hands: { you: ['AS', 'KS'], p1: ['AH', 'KD'] }, best: { you: { name: 'FLUSH', cards: ['AS', 'KS', '9S', '5S', '2S'] }, p1: { name: 'PAIR', cards: ['AH', 'AS', 'KS', '9S', '5S'] } } });
    s.on({ type: 'award', pots: [{ amount: 350, winners: ['you'], shares: { you: 350 } }], winners: ['you'], amounts: { you: 350 } });
    s.on({ type: 'end', handNo: 5, stacks: { you: 1120 } });

    sNow += 125000;
    assert.deepEqual(s.summary({ stack: 1120 }), {
      seconds: 125,
      hands: 4,
      won: 3,
      boughtIn: 800,
      stack: 1120,
      net: 320,
      biggestPot: 350,
      best: { name: 'FLUSH', cards: ['AS', 'KS', '9S', '5S', '2S'] }
    });
  }

  // 10. Session against real createTable hands (net, award wins, refunds, rebuys, sitting out)
  {
    const sRng = mulberry32(0x5e5510);
    let sNow = 1766600000000;
    let simClock = 1000000;
    const session = new Session({ now: () => simClock });
    let expectedDealt = 0;
    let expectedWon = 0;
    let expectedBoughtIn = 500;
    let expectedBiggestPot = 0;
    let expectedShowdownsYou = 0;
    let lastStackYou = 500;

    const sTable = createTable({
      random: sRng,
      uuid: makeUuid(sRng),
      now: () => { sNow += 150; return sNow; },
      emit: async (ev) => {
        session.on(ev);
        if (ev.type === 'deal' && ev.you.length > 0) {
          expectedDealt += 1;
        } else if (ev.type === 'rebuy' && ev.who === 'you') {
          expectedBoughtIn += ev.amount;
          lastStackYou = ev.stacks.you;
        } else if (ev.type === 'showdown' && ev.best?.you) {
          expectedShowdownsYou += 1;
        } else if (ev.type === 'award') {
          let wonHand = 0;
          for (const pot of ev.pots) {
            if (!pot || typeof pot.returnUserId === 'string') continue;
            if (pot.winners.includes('you')) wonHand += Number(pot.shares?.you ?? 0);
          }
          if (wonHand > 0) {
            expectedWon += 1;
            if (wonHand > expectedBiggestPot) expectedBiggestPot = wonHand;
          }
          lastStackYou = ev.stacks.you;
        } else if (ev.type === 'end') {
          lastStackYou = ev.stacks.you;
        } else if (ev.stacks?.you != null) {
          lastStackYou = ev.stacks.you;
        }
      }
    });

    for (let h = 1; h <= 400; h += 1) {
      simClock += 1500;
      if (h === 1) await sTable.start();
      else if (h === 150) await sTable.next({ sitOut: true });
      else if (h === 155) await sTable.next({ sitOut: false });
      else await sTable.next();
      while (sTable.legal().canFold || sTable.legal().canCheck || sTable.legal().call > 0 || sTable.legal().raiseKind !== null) {
        const l = sTable.legal();
        const act = l.raiseKind && sRng() < 0.35
          ? { type: l.raiseKind, amount: l.maxRaise }
          : l.call > 0 ? { type: 'CALL' } : l.canCheck ? { type: 'CHECK' } : { type: 'FOLD' };
        await sTable.act(act);
      }
    }
    const { stack } = sTable.quit();
    assert.equal(stack, lastStackYou);
    const sum = session.summary({ stack });
    assert.equal(sum.seconds, 600);
    assert.equal(sum.hands, expectedDealt);
    assert.equal(sum.won, expectedWon);
    assert.equal(sum.boughtIn, expectedBoughtIn);
    assert.equal(sum.stack, stack);
    assert.equal(sum.net, stack - expectedBoughtIn);
    assert.equal(sum.biggestPot, expectedBiggestPot);
    assert.ok(expectedShowdownsYou > 0 && sum.best !== null);
    assert.equal(sum.best.cards.length, 5);
  }

  process.stdout.write(`comfort.check.mjs PASSED: ${JSON.stringify(stats)}\n`);
}
