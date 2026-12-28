import test from 'node:test';
import assert from 'node:assert/strict';
import { settlementHook, bestHandHook, mulberry32, generateSnapshots, generateTournament } from './helpers/poker-3d-snapshots.mjs';
import { LiveTable, card } from '../poker/table3d/src/live-table.js';
import { Foyer } from '../poker/table3d/src/foyer.js';
import { tickTweens, clearTweens, moving, wait } from '../poker/table3d/src/tween.js';

const CREW = ['grandma', 'student', 'marek', 'red', 'young', 'bruno', 'nadia', 'wiera', 'omar'];
const CHAIRS = ['you', 'p1', 'p2', 'p3', 'p4', 'p5'];

/** a scene without a picture: it moves chips and people like the real one and takes as long */
function fakeStage(rng) {
  const s = { stack: {}, bet: {}, pot: 0, board: [], hole: {}, shown: {}, log: [], social: [], gifts: {}, leaving: new Set(), people: {}, memory: new Set(), most: 0 };
  const sweep = () => { for (const c of CHAIRS) { s.pot += s.bet[c] || 0; s.bet[c] = 0; } };
  const seated = (c) => assert.ok(CHAIRS.includes(c), 'known chair ' + c);
  let going = {};
  const director = {
    people: s.people, lag: 0, react: async (c, key) => { seated(c); s.social.push(['react', c, key]); },
    give: async (a, b, key) => { seated(a); seated(b); await wait(1); s.social.push(['give', a, b, key]); (s.gifts[b] ||= []).unshift(key); s.gifts[b].length = Math.min(3, s.gifts[b].length); },
    keepGifts(c, keys) { seated(c); s.gifts[c] = keys.slice(); }, celebrate({ who }) { seated(who); },
    empty(c) { s.people[c] = null; },
    late: (c, guest) => wait(3).then(() => { s.people[c] = { guest }; }),
    jump(v) {
      for (const c of CHAIRS) { s.stack[c] = v.stacks[c]; s.bet[c] = v.bets[c] || 0; }
      Object.assign(s, { pot: v.pot, board: v.board.slice(), hole: { ...v.hole }, shown: { ...v.shown } });
      s.log.push('jump');
      going = {};
      s.leaving.clear();
    },
    async play(e) {
      s.log.push(e.type);
      if (e.who) seated(e.who);
      if (e.type === 'leave') {
        const p = s.people[e.who];
        s.pot += s.bet[e.who] || 0; s.bet[e.who] = 0;
        s.leaving.add(e.who);
        going[e.who] = wait(1.3).then(() => { s.leaving.delete(e.who); s.people[e.who] = null; s.stack[e.who] = 0; e.up(); });
        if (p) going[e.who].then(() => wait(4)).then(() => foyer.out(p.guest));
        return;
      }
      if (e.type === 'join') { await going[e.who]; if (e.guest) { assert.ok(s.memory.has(e.guest)); wait(2).then(() => { s.people[e.who] = { guest: e.guest }; }); } s.stack[e.who] = e.amount; return; }
      if (e.type === 'turn') return;
      await wait(e.type === 'think' ? e.ms / 1000 : 0.3 + rng() * 1.4);
      if (e.type === 'hand') { Object.assign(s, { pot: 0, board: [], hole: {}, shown: {}, stack: { ...e.stacks }, bet: {} }); } else if (e.type === 'deal') for (const c of e.order) s.hole[c] = c === 'you' ? e.you : true;
      else if (e.type === 'blind' || e.type === 'action') { if (e.action === 'FOLD') delete s.hole[e.who]; s.stack[e.who] -= e.amount; s.bet[e.who] = (s.bet[e.who] || 0) + e.amount; } else if (e.type === 'rebuy') s.stack[e.who] = e.stacks[e.who];
      else if (e.type === 'street') { sweep(); s.board.push(...e.cards); } else if (e.type === 'refund') { sweep(); s.pot -= e.amount; s.stack[e.who] += e.amount; } else if (e.type === 'showdown') { for (const [c, list] of Object.entries(e.hands)) { s.shown[c] = list; e.shown(c); } } else if (e.type === 'award') { sweep(); for (const p of e.pots) { s.pot -= p.amount; for (const c of CHAIRS) s.stack[c] += p.shares[c]; } for (const c of CHAIRS) assert.equal(s.stack[c], e.stacks[c], 'stack after the award ' + c); assert.equal(s.pot, 0, 'the pot is empty'); }
    }
  };
  let foyer = null;
  const stage = {
    s, director, season() { s.seasons = (s.seasons || 0) + 1; }, chips: {}, shine: { best: (list) => { s.glow = list; } }, busy: () => moving() > 0,
    async start(who, { next }) {
      for (const [c, g] of Object.entries(who)) { if (c === 'dealer') continue; s.people[c] = { guest: g }; s.memory.add(g); }
      foyer = stage.foyer = new Foyer({ next, load: async (g) => { await wait(2 + rng() * 5); s.memory.add(g); s.most = Math.max(s.most, s.memory.size); }, free: (g) => s.memory.delete(g) });
      foyer.begin(Object.values(who).filter((g) => g !== 'vegas'));
      await wait(1);
    },
    play() {},
    frame() {}
  };
  return stage;
}

/** plays views at the pace of the server and checks the picture whenever it has caught up */
async function run(stream, { seed, listed = (payload) => payload.public.seats, social, isBot, santa, season, gap = () => 3, spoil = (list) => list, hide = () => null }) {
  clearTweens();
  const rng = mulberry32(seed), stage = fakeStage(rng), { s } = stage, troubles = [], plates = { log: [], ...Object.fromEntries(['show', 'seats', 'people', 'away', 'state', 'hand', 'turn', 'street', 'stacks', 'reveal', 'event', 'award', 'clock', 'best', 'bubbles', 'offers'].map((k) => [k, () => {}])) };
  let now = 0, ready = 0, results = 0, checks = 0, worst = 0;
  const sexes = (u) => (Number(u.split('_')[1]) % 2 ? 'male' : 'female');
  const table = new LiveTable({ stage, plates, crew: CREW, now: () => now, onReady: () => { ready += 1; }, onResult: () => { results += 1; }, onFail: (e) => { throw e; }, onTrouble: (e) => troubles.push(e) });
  table.attach({ settlement: settlementHook, bestHand: (hole, board) => (board.length === 5 ? bestHandHook(hole, board) : { name: '', cards: hole }), seat: (u) => ({ name: u, gender: sexes(u), isBot: isBot?.(u), character: u === santa ? 'santa' : null }), season, social: social && (() => social(table)) });
  const turn = () => new Promise((r) => { setImmediate(r); });
  const check = (payload) => {
    const pub = payload.public, done = pub.hand.status === 'SETTLED', me = pub.seats.find((x) => x.userId === 'viewer').seatNo, folded = done && pub.showdown.reason === 'all_folded';
    const chair = (n) => CHAIRS[(n - me + 6) % 6], used = new Set();
    let bets = 0;
    for (const x of listed(payload)) {
      const c = chair(x.seatNo), b = done ? 0 : pub.betThisRoundByUserId[x.userId] ?? 0;
      used.add(c); bets += b;
      assert.equal(s.stack[c], pub.stacks[x.userId], 'stack ' + c);
      assert.equal(s.bet[c] || 0, b, 'bet ' + c);
      assert.equal(table.at[c], x.userId);
      if (c !== 'you') assert.ok(s.people[c] || table.absent.has(c) || table.guests.has(x.userId), 'somebody or a reason ' + c);
    }
    for (const c of CHAIRS) if (!used.has(c) && !s.leaving.has(c)) assert.equal(s.stack[c] || 0, 0, 'nothing on a free place ' + c);
    assert.equal(s.pot, done ? 0 : pub.pot.total - bets, 'middle');
    if (!done) assert.equal(table.actor, pub.turn.userId, 'whose turn it is, also after somebody has come or gone');
    const board = pub.board.cards.map(card);
    assert.deepEqual(s.board, folded ? board.slice(0, s.board.length) : board, 'board');
    if (!done && s.hole.you) assert.deepEqual(s.hole.you, payload.private.holeCards.map(card), 'own cards');
    const guests = Object.values(s.people).filter(Boolean).map((p) => p.guest);
    assert.equal(new Set(guests).size, guests.length, 'everybody is here once');
    checks += 1;
  };
  const views = spoil(stream.map((x) => ({ payload: x.payload })));
  for (const [i, f] of views.entries()) {
    const h = hide(i);
    if (h !== null) table.visible(!h);
    if (h === false) table.jump(); // asked again while the first jump is still waiting
    table.frame(f);
    for (let left = gap(rng, f); left > 0; left -= 0.1) {
      now += 0.1;
      // the real scene goes on without drawing when it is far behind
      for (let n = 0; n < (table.behind() > 4 && !stage.yourTurn ? 40 : 1); n += 1) { tickTweens(0.1); table.tick(0.1); await turn(); }
    }
    worst = Math.max(worst, table.waited());
    if (ready && !table.asleep && !table.queue.length && !table.playing && table.hurry === null) check(f.payload);
  }
  for (let n = 0; n < 400; n += 1) { now += 0.1; tickTweens(0.1); table.tick(0.1); await turn(); }
  if (!table.asleep) check(views[views.length - 1].payload);
  table.close();
  return { s, ready, results, checks, worst, troubles, jumps: s.log.filter((x) => x === 'jump').length, table };
}

test('the 3D table shows every real hand as the server says, at its pace', async () => {
  const { stream } = generateSnapshots(120, 0x3d01);
  const r = await run(stream, { seed: 1, gap: (rng, f) => (f.payload.public.hand.status === 'SETTLED' ? 5 : 2 + rng() * 2) });
  assert.equal(r.ready, 1);
  assert.deepEqual(r.troubles, []);
  assert.ok(r.jumps <= 2, 'jumps ' + r.jumps);
  assert.ok(r.checks > stream.length * 0.6, 'checked ' + r.checks + ' of ' + stream.length);
  assert.ok(r.results >= 118, 'results ' + r.results);
  assert.ok(r.s.most <= 5, 'figures in memory ' + r.s.most);
});

test('missing, repeated and quick views and a hidden page end in the state of the server', async () => {
  const { stream } = generateSnapshots(120, 0x3d02), rng = mulberry32(7);
  const r = await run(stream, {
    seed: 2, gap: (q) => (q() < 0.3 ? 0.1 : q() < 0.05 ? 30 : 1.5),
    spoil: (list) => list.flatMap((f) => { const n = rng(); return n < 0.06 ? [] : n < 0.12 ? [f, f] : n < 0.14 ? [{ ...f, initial: true }] : [f]; }),
    hide: (i) => (i % 97 === 40 ? true : i % 97 === 55 ? false : null)
  });
  assert.deepEqual(r.troubles, []);
  assert.ok(r.jumps > 5 && r.checks > 100, JSON.stringify({ jumps: r.jumps, checks: r.checks }));
  assert.ok(r.worst < 14, 'never far behind: ' + r.worst);
});

test('real players keep their person, reactions and gifts of the page reach the table once', async () => {
  const { stream } = generateSnapshots(40, 0x3d03), person = {}, social = { bubbles: [], gestures: [{ seq: 1, who: 'viewer', key: 'hello' }], gifts: {}, moves: [], offers: [] };
  let n = 0, last = null;
  const r = await run(stream, {
    seed: 3, gap: () => 4, isBot: (u) => u !== 'viewer' && Number(u.split('_')[1]) % 2 === 0,
    social: (table) => {
      const views = table.feed.view(), others = views.seats.map((s) => s.userId).filter((u) => u !== 'viewer');
      for (const [u, g] of table.guests) if (Number(u.split('_')[1]) % 2) { person[u] ||= g; assert.equal(person[u], g, 'the same person for ' + u); }
      n += 1;
      if (n === 60) { last = others[0]; social.gestures.push({ seq: 2, who: last, key: 'wow' }); social.moves.push({ seq: 3, from: 'viewer', to: last, key: 'cake' }); social.gifts = { [last]: [{ key: 'cake' }] }; }
      return social;
    }
  });
  assert.deepEqual(r.troubles, []);
  assert.deepEqual(r.s.social.map((x) => x[0]).sort(), ['give', 'react'], 'once each, and nothing from before the picture');
  assert.ok(Object.keys(person).length > 2);
  const chair = r.table.chair(last);
  if (chair) assert.deepEqual(r.s.gifts[chair], ['cake']);
  for (const c of CHAIRS) if (c !== chair) assert.deepEqual(r.s.gifts[c], []);
});

test('at Christmas one figure is kept for Santa, and afterwards it is a guest like the others', async () => {
  const { stream } = generateSnapshots(60, 0x3d05), users = stream.flatMap((x) => x.payload.public.seats.map((y) => y.userId)).filter((u) => u !== 'viewer');
  const first = users[0], late = users.find((u) => !stream[0].payload.public.seats.some((x) => x.userId === u));
  for (const santa of [first, late]) {
    let seen = 0, others = 0;
    const watch = (table) => { for (const [u, g] of table.guests) { if (u === santa) { seen += 1; assert.equal(g, 'bruno'); } else if (g === 'bruno') others += 1; } return null; };
    const r = await run(stream, { seed: 5, santa, season: () => 'christmas', social: watch, isBot: (u) => u !== users[1] });
    assert.deepEqual(r.troubles, []);
    assert.ok(seen > 0 && others === 0, JSON.stringify({ seen, others }));
    assert.ok(r.s.seasons > 50, 'every hand asks whether Christmas is over');
  }
  const crew = new LiveTable({ crew: CREW, stage: {}, plates: {} });
  crew.tools = { season: () => null, seat: () => ({ gender: 'male' }) };
  assert.equal(crew.pick('bot_1', new Set(CREW.filter((g) => g !== 'bruno'))), 'bruno');
});

test('whole tournaments: eliminated players walk out, nobody new is loaded, and the player stays to watch', async () => {
  let watched = 0;
  for (const seed of [3, 4, 5]) {
    const { stream, places } = generateTournament(seed), gone = new Set(), out = new Map();
    // who is still at the table: everybody dealt into the hand of this view, and the player
    for (const x of stream) { if (x.meta.start) for (const s of x.payload.public.seats) if (s.userId !== 'viewer' && !x.meta.dealt.includes(s.userId)) gone.add(s.userId); out.set(x.payload, new Set(gone)); }
    const r = await run(stream, { seed, listed: (payload) => payload.public.seats.filter((s) => ![...out].find(([p]) => p === payload)[1].has(s.userId)), gap: (rng, f) => (f.payload.public.hand.status === 'SETTLED' ? 5 : 2 + rng() * 2) });
    assert.deepEqual(r.troubles, []);
    assert.ok(r.jumps <= 2, 'jumps ' + r.jumps);
    assert.ok(r.checks > stream.length * 0.6, 'checked ' + r.checks + ' of ' + stream.length);
    assert.equal(r.s.log.filter((t) => t === 'leave').length, gone.size, 'everybody who is out has left once');
    assert.ok(!r.s.log.includes('join'));
    assert.equal(r.s.memory.size, 5 - gone.size, 'the figures of those who left are free, and nobody waits outside');
    if (places.viewer > 2) watched += 1;
  }
  assert.ok(watched > 0, 'the player was out before the end');
});
