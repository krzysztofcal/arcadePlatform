import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createTable } from './src/table.js';
import { GIFT_CATALOG } from '../../shared/poker-domain/gift-catalog.mjs';
import {
  TURN_SECONDS,
  WARN_SECONDS,
  COOLDOWN,
  BUBBLE,
  GIFT_COOLDOWN,
  GIFTS_SHOWN,
  PURSE,
  REACTIONS,
  GIFTS,
  TurnClock,
  timeoutAction,
  BotChat,
  Purse,
  BotGifts
} from './src/social.js';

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

// 0. Pure module / constants / no Date or performance
assert.equal(TURN_SECONDS, 20);
assert.equal(WARN_SECONDS, 5);
assert.equal(COOLDOWN, 4);
assert.equal(BUBBLE, 3.5);

const socialSource = fs.readFileSync(new URL('./src/social.js', import.meta.url), 'utf8');
assert.equal(/\b(Date|performance|document|window|three)\b/.test(socialSource), false, 'social.js must not use Date, performance, DOM, or three');

const expectedHumanOrder = [
  'hello', 'nice_hand', 'well_played', 'thinking', 'haha', 'wow',
  'bad_beat', 'nice_bluff', 'good_luck', 'thanks', 'cheers', 'gg', 'hurry_up'
];
const expectedBotOnly = [
  'you_are_bluffing', 'i_was_bluffing', 'lucky', 'congrats', 'not_this_time',
  'all_in_oh_no', 'all_in_that_hurts', 'all_in_no_way', 'all_in_come_on'
];

const humanKeys = Object.entries(REACTIONS).filter(([, v]) => v.human).map(([k]) => k);
const botKeys = Object.entries(REACTIONS).filter(([, v]) => !v.human).map(([k]) => k);
assert.deepEqual(humanKeys, expectedHumanOrder);
assert.deepEqual(botKeys, expectedBotOnly);

for (const [k, v] of Object.entries(REACTIONS)) {
  assert.ok(typeof v.emoji === 'string' && v.emoji.length > 0, `Missing emoji for ${k}`);
  assert.ok(typeof v.pl === 'string' && v.pl.length > 0, `Missing pl for ${k}`);
  assert.ok(typeof v.en === 'string' && v.en.length > 0, `Missing en for ${k}`);
  assert.equal(typeof v.human, 'boolean', `Missing human flag for ${k}`);
  assert.equal(k.startsWith('ambient_'), false);
  assert.notEqual(k, 'all_in_censored');
}

// 1. timeoutAction
assert.deepEqual(timeoutAction({ canCheck: true, canFold: true }), { type: 'CHECK' });
assert.deepEqual(timeoutAction({ canCheck: false, canFold: true, call: 10 }), { type: 'FOLD' });
assert.deepEqual(timeoutAction({}), { type: 'FOLD' });
assert.deepEqual(timeoutAction(null), { type: 'FOLD' });

// 2. TurnClock
const clock = new TurnClock();
assert.equal(clock.tick(0.1), null, 'Not running initially');

clock.start('you');
const beats = [];
let expiries = 0;
for (let i = 0; i < 250; i += 1) {
  const res = clock.tick(0.1);
  if (!res) break;
  assert.equal(res.who, 'you');
  assert.ok(res.left >= 0 && res.left <= TURN_SECONDS);
  assert.ok(res.ratio >= 0 && res.ratio <= 1);
  assert.equal(res.warn, res.left <= WARN_SECONDS);
  if (res.beat) beats.push(Math.ceil(res.left));
  if (res.expired) expiries += 1;
}
assert.deepEqual(beats, [5, 4, 3, 2, 1], 'Beat fires once per whole second 5..1');
assert.equal(expiries, 1, 'Expired fires exactly once');
assert.equal(clock.tick(1), null, 'Clock stops after expiry');

// Large dt
clock.start('p1');
const jump = clock.tick(18);
assert.equal(jump.who, 'p1');
assert.equal(jump.left, 2);
assert.equal(jump.warn, true);
assert.equal(jump.beat, true);
assert.equal(jump.expired, false);
const finishJump = clock.tick(5);
assert.equal(finishJump.left, 0);
assert.equal(finishJump.ratio, 0);
assert.equal(finishJump.expired, true);
assert.equal(clock.tick(1), null);

// Single huge dt
clock.start('p2');
const instant = clock.tick(50);
assert.equal(instant.who, 'p2');
assert.equal(instant.left, 0);
assert.equal(instant.ratio, 0);
assert.equal(instant.warn, true);
assert.equal(instant.expired, true);
assert.equal(clock.tick(0.5), null);

// stop() and restart
clock.start('p3');
assert.ok(clock.tick(2) !== null);
clock.stop();
assert.equal(clock.tick(0.5), null);
clock.start('p4');
const restarted = clock.tick(1);
assert.equal(restarted.who, 'p4');
assert.equal(restarted.left, 19);

// 3. BotChat + BotGifts over 500 simulated hands with real createTable
const rng = mulberry32(0x50c1a1);
const chat = new BotChat({ random: rng });
const gifts = new BotGifts({ random: rng });
let simTime = 0;
let lastUnpromptedTime = -100;
let lastUnpromptedKey = null;
const lastKeyByBot = new Map();
let totalUnprompted = 0;
let foldedBotReactions = 0;
let totalHands = 500;
let n = 0;

let lastGiftTime = -100;
let totalBotGifts = 0;
let handGiftCount = 0;
const giftCountsByKey = { coffee: 0, beer: 0, whisky: 0, pizza: 0, cake: 0, diamond: 0 };

let handReactionsByBot = new Set();
let foldedInHand = new Set();
let showdownInHand = false;
let seatedState = { p1: 'grandma', p2: 'student', p3: 'marek', p4: 'red', p5: 'young' };

const table = createTable({
  random: rng,
  uuid: () => `soc-${++n}`,
  now: () => 1766570000000 + Math.round(simTime * 1000),
  emit: async (ev) => {
    if (ev.type === 'seats') {
      seatedState = { ...ev.seated };
    } else if (ev.type === 'leave') {
      seatedState[ev.who] = null;
    } else if (ev.type === 'join') {
      seatedState[ev.who] = ev.guest;
    } else if (ev.type === 'hand') {
      handReactionsByBot = new Set();
      foldedInHand = new Set();
      showdownInHand = false;
      handGiftCount = 0;
    } else if (ev.type === 'think') {
      const dt = ev.ms / 1000;
      simTime += dt;
      chat.tick(dt);
      gifts.tick(dt);
    } else if (ev.type === 'turn' && ev.who === 'you') {
      const dt = 2.0;
      simTime += dt;
      chat.tick(dt);
      gifts.tick(dt);
    } else if (ev.type === 'action' && ev.action === 'FOLD') {
      foldedInHand.add(ev.who);
    } else if (ev.type === 'showdown') {
      showdownInHand = true;
    } else if (ev.type === 'street' || ev.type === 'award') {
      const dt = 1.8;
      simTime += dt;
      chat.tick(dt);
      gifts.tick(dt);
    }

    const out = chat.on(ev);
    assert.ok(Array.isArray(out));
    for (const r of out) {
      assert.ok(['p1', 'p2', 'p3', 'p4', 'p5'].includes(r.who), `Invalid bot: ${r.who}`);
      assert.ok(REACTIONS[r.key], `Unknown key: ${r.key}`);
      if (ev.type === 'leave') {
        assert.equal(r.who, ev.who);
        assert.equal(r.delay, 0);
        assert.ok(['gg', 'thanks'].includes(r.key));
        lastKeyByBot.set(r.who, r.key);
        continue;
      }
      assert.ok(seatedState[r.who] !== null, `Empty chair ${r.who} spoke on ${ev.type}`);
      if (ev.type === 'join') {
        assert.equal(r.key, 'hello');
        assert.ok(r.delay >= 0.4 && r.delay <= 2.5);
        lastKeyByBot.set(r.who, r.key);
        continue;
      }
      assert.ok(r.delay >= 0.4 && r.delay <= 2.5, `Bad delay: ${r.delay}`);
      assert.ok(simTime - lastUnpromptedTime >= 8 - 1e-9, `8s gap violated: ${simTime - lastUnpromptedTime}`);
      assert.equal(handReactionsByBot.has(r.who), false, `Bot ${r.who} reacted twice in one hand`);
      assert.notEqual(r.key, lastUnpromptedKey, `Same key twice in a row globally: ${r.key}`);
      assert.notEqual(r.key, lastKeyByBot.get(r.who), `Same key twice in a row for ${r.who}: ${r.key}`);
      if (r.key === 'i_was_bluffing') {
        assert.equal(showdownInHand, true, 'i_was_bluffing without showdown');
      }
      if (foldedInHand.has(r.who)) foldedBotReactions += 1;

      handReactionsByBot.add(r.who);
      lastUnpromptedKey = r.key;
      lastKeyByBot.set(r.who, r.key);
      lastUnpromptedTime = simTime;
      totalUnprompted += 1;
    }

    const gout = gifts.on(ev);
    assert.ok(Array.isArray(gout));
    for (const g of gout) {
      assert.ok(['p1', 'p2', 'p3', 'p4', 'p5'].includes(g.from), `Invalid gift from: ${g.from}`);
      assert.ok(seatedState[g.from] !== null, `Empty chair ${g.from} gave gift`);
      assert.ok(['you', 'p1', 'p2', 'p3', 'p4', 'p5'].includes(g.to), `Invalid gift to: ${g.to}`);
      assert.ok(g.to === 'you' || seatedState[g.to] !== null, `Empty chair ${g.to} received gift`);
      assert.notEqual(g.from, g.to, 'Gift from and to must differ');
      assert.ok(GIFTS[g.key], `Unknown gift key: ${g.key}`);
      assert.ok(g.delay >= 0.4 && g.delay <= 3, `Bad gift delay: ${g.delay}`);
      assert.ok(simTime - lastGiftTime >= 60 - 1e-9, `60s gift gap violated: ${simTime - lastGiftTime}`);
      handGiftCount += 1;
      assert.ok(handGiftCount <= 1, 'Max one bot gift per hand');
      giftCountsByKey[g.key] += 1;
      lastGiftTime = simTime;
      totalBotGifts += 1;
    }
  }
});

function pickSimpleAction(legal, r) {
  if (legal.canCheck && r() < 0.55) return { type: 'CHECK' };
  if (legal.call > 0 && r() < 0.65) return { type: 'CALL' };
  if (legal.raiseKind && legal.minRaise != null && r() < 0.3) {
    const amt = r() < 0.35 ? legal.maxRaise : legal.minRaise;
    return { type: legal.raiseKind, amount: amt };
  }
  if (legal.canCheck) return { type: 'CHECK' };
  if (legal.call > 0) return { type: 'CALL' };
  return { type: 'FOLD' };
}

for (let h = 1; h <= totalHands; h += 1) {
  let handEnded = false;
  if (h === 1) await table.start();
  else await table.next();

  let steps = 0;
  while (table.legal().canFold || table.legal().canCheck || table.legal().call > 0 || table.legal().raiseKind) {
    await table.act(pickSimpleAction(table.legal(), rng));
    steps += 1;
    if (steps > 60) throw new Error(`Hand ${h} stuck`);
  }
  chat.tick(2.5);
  gifts.tick(2.5);
  simTime += 2.5;
  handEnded = true;
  assert.ok(handEnded);
}

const perHand = totalUnprompted / totalHands;
assert.ok(perHand >= 0.35 && perHand <= 1.15, `Expected ~0.5..1 reaction per hand, got ${perHand.toFixed(3)} (${totalUnprompted}/${totalHands})`);
assert.ok(foldedBotReactions > 0, 'Expected folded bots to react at least once over 500 hands');
const handsPerGift = totalHands / Math.max(1, totalBotGifts);
assert.ok(handsPerGift >= 3.5 && handsPerGift <= 7.5, `Expected ~1 gift per 4..6 hands, got 1 per ${handsPerGift.toFixed(2)} (${totalBotGifts}/${totalHands})`);
assert.ok(giftCountsByKey.coffee + giftCountsByKey.beer > giftCountsByKey.cake * 3, 'Cheap gifts must outnumber cake');
assert.ok(giftCountsByKey.diamond <= 5, 'Diamond must be very rare');

// 4. Synthetic BotChat context + heard() non-cascading checks
const synRng = mulberry32(0x123456);
const synChat = new BotChat({ random: synRng });

// All-in -> wow or you_are_bluffing
let sawAllInReact = false;
for (let i = 0; i < 10; i += 1) {
  synChat.tick(10);
  synChat.on({ type: 'hand', handNo: i + 1, stacks: { you: 500, p1: 500, p2: 500, p3: 500, p4: 500, p5: 500 } });
  const r = synChat.on({ type: 'action', who: 'you', action: 'RAISE', allIn: true, amount: 500, pot: 503, stacks: { you: 0, p1: 500, p2: 500, p3: 500, p4: 500, p5: 500 } });
  if (r.length > 0) {
    assert.ok(['wow', 'you_are_bluffing'].includes(r[0].key));
    sawAllInReact = true;
  }
}
assert.ok(sawAllInReact, 'Expected reaction to all-in');

// Losing all-in -> all_in_* from that loser
let sawAllInLoss = false;
for (let i = 0; i < 10; i += 1) {
  synChat.tick(10);
  synChat.on({ type: 'hand', handNo: 20 + i, stacks: { you: 500, p1: 500, p2: 500, p3: 500, p4: 500, p5: 500 } });
  synChat.on({ type: 'action', who: 'p2', action: 'CALL', allIn: true, amount: 500, pot: 1000, stacks: { you: 0, p1: 500, p2: 0, p3: 500, p4: 500, p5: 500 } });
  synChat.tick(10);
  const r = synChat.on({ type: 'award', winners: ['you'], amounts: { you: 1000 }, stacks: { you: 1000, p1: 500, p2: 0, p3: 500, p4: 500, p5: 500 } });
  if (r.length > 0 && r[0].who === 'p2') {
    assert.ok(r[0].key.startsWith('all_in_'));
    sawAllInLoss = true;
  }
}
assert.ok(sawAllInLoss, 'Expected all_in_* reaction from losing all-in bot');

// heard() mappings + non-cascading
const heardTests = [
  ['hello', ['hello']],
  ['cheers', ['cheers']],
  ['good_luck', ['thanks', 'good_luck']],
  ['gg', ['gg']],
  ['haha', ['haha']]
];
for (const [trigger, expectedKeys] of heardTests) {
  let gotAnswer = false;
  for (let i = 0; i < 10; i += 1) {
    synChat.on({ type: 'hand', handNo: 100 + i, stacks: {} });
    const ans = synChat.heard('you', trigger);
    assert.ok(ans.length <= 2, `At most 2 answers for ${trigger}`);
    for (const a of ans) {
      assert.ok(expectedKeys.includes(a.key), `Unexpected answer ${a.key} for ${trigger}`);
      assert.ok(a.delay >= 0.4 && a.delay <= 2.5);
      // Answers must NEVER cause further answers
      assert.deepEqual(synChat.heard(a.who, a.key), [], 'Answers must not cascade');
      gotAnswer = true;
    }
  }
  assert.ok(gotAnswer, `Expected at least one answer for ${trigger}`);
}

// nice_hand -> thanks from last winner
synChat.on({ type: 'hand', handNo: 200, stacks: {} });
synChat.tick(10);
synChat.on({ type: 'award', winners: ['p3'], amounts: { p3: 40 }, stacks: { you: 480, p1: 500, p2: 500, p3: 520, p4: 500, p5: 500 } });
synChat.on({ type: 'hand', handNo: 201, stacks: {} });
let sawThanksFromWinner = false;
for (let i = 0; i < 10; i += 1) {
  synChat.on({ type: 'hand', handNo: 202 + i, stacks: {} });
  const ans = synChat.heard('you', 'nice_hand');
  for (const a of ans) {
    assert.equal(a.who, 'p3');
    assert.equal(a.key, 'thanks');
    assert.deepEqual(synChat.heard(a.who, a.key), []);
    sawThanksFromWinner = true;
  }
}
assert.ok(sawThanksFromWinner, 'Expected thanks from last winner');

// hurry_up -> thinking from bot on turn
let sawThinking = false;
for (let i = 0; i < 10; i += 1) {
  synChat.on({ type: 'hand', handNo: 300 + i, stacks: {} });
  synChat.on({ type: 'turn', who: 'p4' });
  const ans = synChat.heard('you', 'hurry_up');
  for (const a of ans) {
    assert.equal(a.who, 'p4');
    assert.equal(a.key, 'thinking');
    assert.deepEqual(synChat.heard(a.who, a.key), []);
    sawThinking = true;
  }
}
assert.ok(sawThinking, 'Expected thinking from bot on turn');

assert.ok(sawThinking, 'Expected thinking from bot on turn');

// 5. GIFTS catalogue matches shared/poker-domain/gift-catalog.mjs
assert.equal(GIFT_COOLDOWN, 3);
assert.equal(GIFTS_SHOWN, 3);
assert.equal(PURSE, 5000);
assert.deepEqual(
  Object.entries(GIFTS).map(([giftKey, g]) => ({ giftKey, priceCh: g.price })),
  GIFT_CATALOG
);
for (const [k, g] of Object.entries(GIFTS)) {
  assert.ok(typeof g.emoji === 'string' && g.emoji.length > 0, `Missing gift emoji for ${k}`);
  assert.ok(typeof g.pl === 'string' && g.pl.length > 0, `Missing gift pl for ${k}`);
  assert.ok(typeof g.en === 'string' && g.en.length > 0, `Missing gift en for ${k}`);
  assert.ok(Number.isInteger(g.price) && g.price > 0, `Bad price for ${k}`);
}

// 6. Purse
const purse = new Purse();
assert.equal(purse.amount, PURSE);
assert.equal(purse.canBuy('unknown'), false);
assert.equal(purse.buy('unknown'), false);
assert.equal(purse.buy('diamond'), true);
assert.equal(purse.amount, 4000);
const smallPurse = new Purse(30);
assert.equal(smallPurse.canBuy('whisky'), false);
assert.equal(smallPurse.buy('whisky'), false);
assert.equal(smallPurse.amount, 30);
assert.equal(smallPurse.buy('beer'), true);
assert.equal(smallPurse.amount, 5);
assert.equal(smallPurse.canBuy('coffee'), false);
assert.equal(smallPurse.buy('coffee'), false);
assert.equal(smallPurse.amount, 5);
const zeroPurse = new Purse(0);
assert.equal(zeroPurse.amount, 0);
assert.equal(zeroPurse.buy('coffee'), false);

// 7. BotChat.gifted
const giftChat = new BotChat({ random: mulberry32(0x91f7) });
assert.deepEqual(giftChat.gifted('p1', 'you', 'coffee'), []);
assert.deepEqual(giftChat.gifted('you', 'p1', 'unknown'), []);

const g1 = giftChat.gifted('you', 'p1', 'coffee');
assert.equal(g1.length, 1);
assert.equal(g1[0].who, 'p1');
assert.equal(g1[0].key, 'thanks');
assert.ok(g1[0].delay >= 0.6 && g1[0].delay <= 1.6);

// Same gift again must not repeat same key twice in a row for p1
const g2 = giftChat.gifted('you', 'p1', 'coffee');
assert.equal(g2.length, 1);
assert.notEqual(g2[0].key, g1[0].key);

// Diamond fallback -> wow or haha when thanks was just used
const gd1 = giftChat.gifted('you', 'p2', 'diamond');
assert.equal(gd1[0].key, 'thanks');
const gd2 = giftChat.gifted('you', 'p2', 'diamond');
assert.equal(gd2.length, 1);
assert.ok(['haha', 'wow'].includes(gd2[0].key));

// Beer/whisky -> cheers, ignores once-per-hand limit
giftChat.on({ type: 'hand', handNo: 1, stacks: {} });
giftChat.on({ type: 'turn', who: 'p3' });
giftChat.heard('you', 'hurry_up'); // marks p3 as reacted this hand
const gb = giftChat.gifted('you', 'p3', 'beer');
assert.equal(gb.length, 1);
assert.equal(gb[0].key, 'cheers');

// Bot -> bot gift answers ~50%
let botToBotReplies = 0;
for (let i = 0; i < 200; i += 1) {
  const res = giftChat.gifted('p1', 'p4', 'pizza');
  assert.ok(res.length <= 1);
  if (res.length === 1) {
    assert.equal(res[0].who, 'p4');
    assert.ok(res[0].delay >= 0.6 && res[0].delay <= 1.6);
    botToBotReplies += 1;
  }
}
assert.ok(botToBotReplies >= 70 && botToBotReplies <= 130, `Expected ~50% bot-to-bot gift replies, got ${botToBotReplies}/200`);

// 8. BotGifts.answered
const bg = new BotGifts({ random: mulberry32(0xa115e) });
assert.deepEqual(bg.answered('p1', 'p2', 'coffee'), []);
assert.deepEqual(bg.answered('p1', 'you', 'coffee'), []);
assert.deepEqual(bg.answered('you', 'p1', 'unknown'), []);

let answeredCount = 0;
for (let i = 0; i < 400; i += 1) {
  const res = bg.answered('you', 'p1', 'whisky');
  assert.ok(res.length <= 1);
  if (res.length === 1) {
    assert.equal(res[0].from, 'p1');
    assert.equal(res[0].to, 'you');
    assert.ok(['beer', 'whisky', 'pizza'].includes(res[0].key), `Unexpected return gift for whisky: ${res[0].key}`);
    assert.ok(res[0].delay >= 4 && res[0].delay <= 8, `Bad return delay: ${res[0].delay}`);
    answeredCount += 1;
  }
}
assert.ok(answeredCount >= 70 && answeredCount <= 130, `Expected ~25% answered rate, got ${answeredCount}/400`);

// 9. Empty chairs never speak, give, receive, or answer; join greetings & leave farewells
const dynChat = new BotChat({ random: mulberry32(0x7e57) });
const dynGifts = new BotGifts({ random: mulberry32(0x7e57) });
const seatMap = { p1: 'grandma', p2: 'student', p3: 'marek', p4: null, p5: null };
dynChat.on({ type: 'seats', seated: seatMap });
dynGifts.on({ type: 'seats', seated: seatMap });

assert.deepEqual(dynChat.gifted('you', 'p4', 'coffee'), []);
assert.deepEqual(dynChat.gifted('p4', 'p1', 'coffee'), []);
assert.deepEqual(dynGifts.answered('you', 'p5', 'coffee'), []);

// Leave -> farewell with delay 0, then silent
const leaveEv = { type: 'leave', who: 'p3', guest: 'marek', reason: 'time', amount: 600 };
const leaveRes = dynChat.on(leaveEv);
dynGifts.on(leaveEv);
assert.equal(leaveRes.length, 1);
assert.equal(leaveRes[0].who, 'p3');
assert.equal(leaveRes[0].delay, 0);
assert.ok(['gg', 'thanks'].includes(leaveRes[0].key));
assert.deepEqual(dynChat.gifted('you', 'p3', 'coffee'), []);
assert.deepEqual(dynGifts.answered('you', 'p3', 'coffee'), []);

// Join greeting rates (~90% newcomer, ~60% responder)
let newcomerHellos = 0;
let responderHellos = 0;
for (let i = 0; i < 200; i += 1) {
  dynChat.on({ type: 'seats', seated: { p1: 'grandma', p2: 'student', p3: 'marek', p4: null, p5: null } });
  const j = dynChat.on({ type: 'join', who: 'p4', guest: 'red', amount: 500 });
  for (const r of j) {
    assert.ok(['p1', 'p2', 'p3', 'p4'].includes(r.who), `Empty chair spoke on join: ${r.who}`);
    assert.equal(r.key, 'hello');
    if (r.who === 'p4') newcomerHellos += 1;
    else responderHellos += 1;
  }
}
assert.ok(newcomerHellos >= 160 && newcomerHellos <= 198, `Expected ~90% newcomer hello, got ${newcomerHellos}/200`);
assert.ok(responderHellos >= 90 && responderHellos <= 150, `Expected ~60% responder hello, got ${responderHellos}/200`);

// sit() / leave() explicit methods also work
dynChat.leave('p1');
dynGifts.leave('p1');
assert.deepEqual(dynChat.gifted('you', 'p1', 'coffee'), []);
assert.deepEqual(dynGifts.answered('you', 'p1', 'coffee'), []);
dynChat.sit('p1');
dynGifts.sit('p1');
assert.equal(dynChat.gifted('you', 'p1', 'coffee').length, 1);

process.stdout.write(`social.check.mjs PASSED: hands=${totalHands}, unprompted=${totalUnprompted} (${perHand.toFixed(2)}/hand), foldedReactions=${foldedBotReactions}, botGifts=${totalBotGifts} (${handsPerGift.toFixed(2)} hands/gift), gifts=${JSON.stringify(giftCountsByKey)}\n`);
