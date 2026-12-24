import * as THREE from 'three';
import { tween, wait, ease } from './tween.js';
import { Card, TOP } from './props.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
// Places in seat space: the person sits at -z, x is their left.
const SEATS = {
  you: { stack: [-0.225, -0.41], bet: [-0.03, -0.225], cards: [[0.025, -0.385], [-0.022, -0.388]], show: [0, -0.27] },
  other: { stack: [-0.18, -0.4], bet: [0.03, -0.235], cards: [[0.03, -0.39], [-0.017, -0.393]], show: [0.14, -0.3] }
};
const OTHERS = ['p1', 'p2', 'p3', 'p4', 'p5'];
const ALL = ['you', ...OTHERS];
const place = (who) => (who === 'you' ? SEATS.you : SEATS.other);
const DECK = [0.0, -0.458];                       // seat space of the croupier
const BOARD = { x: -0.142, step: 0.071, z: 0.07 }; // table space
const POT = [0.02, -0.075];
const OPEN = { curl: [8, 8, 10, 14], thumb: -12, spread: 0.55 };
const GRIP = { curl: [36, 38, 42, 48], thumb: 30, spread: 0.1 };
const PINCH = { curl: [40, 46, 54, 60], thumb: 34, spread: 0 };
const FLAT = { curl: [10, 12, 14, 18], thumb: 0, spread: 0.12 };

/** Turns game events of the six-seat table into movement. Every event is awaited, so the picture never runs ahead of the game. */
export class Director {
  constructor({ scene, chips, materials, people, camera, sound }) {
    Object.assign(this, { scene, chips, materials, people, cam: camera, sound });
    this.hole = Object.fromEntries(ALL.map((w) => [w, []]));
    this.board = [];
    this.actor = null;
    this.pool = [];
    this.moves = 0;
    this.time = 0;
    this.until = Object.fromEntries([...OTHERS, 'dealer'].map((w) => [w, 0]));
    for (const w of ALL) {
      const s = this.at(w, ...place(w).stack), b = this.at(w, ...place(w).bet), f = w === 'you' ? -1 : 1;
      chips.pile('stack-' + w, s.x, s.z, f);
      chips.pile('bet-' + w, b.x, b.z, f);
      chips.set('stack-' + w, 500);
    }
    chips.pile('pot', ...POT);
    this.deckAt = this.at('dealer', ...DECK);
    this.deckYaw = people.dealer.yawOfSeat() + 0.1;
    for (let i = 0; i < 11; i += 1) { const c = this.card(); c.position.copy(this.deckAt).setY(TOP + i * 0.0015); c.rotation.set(0, this.deckYaw, Math.PI); }
  }

  /** seat space to table space and back */
  at(who, x, z, y = TOP) { return this.people[who].root.localToWorld(V(x, y, z)).setY(y); }
  seat(who, v) { return this.people[who].root.worldToLocal(v.clone()); }
  card(code) { const c = this.pool.pop() || new Card(this.materials); if (code) c.set(code); c.bend(0); c.visible = true; this.scene.add(c); return c; }
  recycle(c) { c.visible = false; this.scene.remove(c); this.pool.push(c); }

  /** where a person looks; nothing here depends on hidden cards */
  watch(who, target, seconds = 1.6) {
    this.people[who].look.copy(this.seat(who, target));
    this.until[who] = this.time + seconds;
  }

  eyes(who) { if (who === 'you') return this.cam.position().clone(); const p = this.people[who], h = V(0, 0, 0); p.bones.head.getWorldPosition(h); return h.add(V(0, 0.1, 0.05)); }

  tick(time) {
    this.time = time;
    const { dealer } = this.people;
    OTHERS.forEach((w, i) => {
      if (time < this.until[w]) return;
      // everybody follows the player whose turn it is, with short looks at the others
      const mood = Math.sin(time * (0.23 + i * 0.031) + i * 2.1), to = this.actor && this.actor !== w && mood > -0.35 ? this.actor : null;
      this.people[w].look.copy(this.seat(w, to ? this.eyes(to) : mood < -0.7 ? V(0, TOP, 0) : this.cam.position()));
    });
    if (time > this.until.dealer) dealer.look.copy(this.seat('dealer', this.actor && this.actor !== 'you' && Math.sin(time * 0.31) > -0.3 ? this.eyes(this.actor) : this.cam.position()));
    this.chips.draw();
    this.sound.moving('you', this.people.you.speed);
    this.sound.moving('bot', Math.max(dealer.speed, ...OTHERS.map((w) => this.people[w].speed)));
  }

  say(line) {
    const s = this.sound.voice('dealer_' + line, 0.12, -0.5);
    if (s) this.people.dealer.talkUntil = this.time + s;
  }

  async slide(c, to, seconds, { flip = null, lift = 0.012, yaw = null } = {}) {
    const from = c.position.clone(), y0 = c.rotation.y, z0 = c.rotation.z, y1 = yaw === null ? y0 : yaw, z1 = flip === null ? z0 : flip;
    await tween(seconds, (k) => {
      c.position.lerpVectors(from, to, k);
      c.position.y += Math.sin(k * Math.PI) * (z0 === z1 ? lift : Math.max(lift, 0.045));
      c.rotation.y = y0 + (y1 - y0) * k;
      c.rotation.z = z0 + (z1 - z0) * k;
    });
  }

  /** `grab` is a person: the chips stick to their right hand on the way */
  async chipsTo(from, to, amount, seconds, grab) {
    if (amount <= 0) return;
    const P = this.chips.piles, a = P.get(from), b = P.get(to), id = 'move-' + (this.moves += 1), m = this.chips.pile(id, a.at.x, a.at.z, a.flip), start = a.at.clone(), end = b.at.clone(), grip = V(0, 0, 0);
    this.chips.set(from, a.amount - amount);
    this.chips.set(id, amount);
    await tween(seconds, (k) => {
      if (grab) {
        grab.held('R', grip);
        const take = Math.min(1, k * 6), land = Math.max(0, (k - 0.82) / 0.18);
        m.at.lerpVectors(start, grip, take * take * (3 - 2 * take)).lerp(end, land * land * (3 - 2 * land)).setY(TOP);
      } else { m.at.lerpVectors(start, end, k); m.at.y = TOP + Math.sin(k * Math.PI) * 0.02; }
      this.chips.dirty = true;
    }, grab ? ease.line : ease.io);
    this.chips.drop(id);
    this.chips.set(to, b.amount + amount);
  }

  /** hand pose with the fingertips over a point of the table, in seat space */
  over(p, side, x, z, y, extra) {
    const m = side === 'L' ? -1 : 1;
    return { at: V(x - 0.016 * m, y, z - p.grip), aim: V(x, y - 0.034, z + 0.004), roll: -7 * m, ...extra };
  }

  /** reach over, close the fingers around the stack, slide it, let go, come back */
  async push(who, amount, all) {
    const p = this.people[who], s = place(who).stack, b = place(who).bet, a = this.at(who, ...s), e = this.at(who, ...b);
    if (all) p.hand('L', this.over(p, 'L', s[0] + 0.05, s[1], 0.834, OPEN), 0.5, 0.05);
    await p.hand('R', this.over(p, 'R', s[0], s[1], 0.836, OPEN), 0.46, 0.05);
    if (all) p.hand('L', this.over(p, 'L', s[0] + 0.05, s[1], 0.806, GRIP), 0.2, 0);
    await p.hand('R', this.over(p, 'R', s[0], s[1], 0.808, GRIP), 0.2, 0);
    this.sound.play(['chips_bet_1', 'chips_bet_2'], a.x, a.z, 0.3);
    const seconds = all ? 0.75 : 0.55;
    const go = p.hand('R', this.over(p, 'R', b[0], b[1], 0.806, GRIP), seconds, 0);
    if (all) p.hand('L', this.over(p, 'L', b[0] + 0.05, b[1], 0.804, GRIP), seconds, 0);
    wait(seconds * 0.72).then(() => this.sound.play(all ? 'chips_allin' : ['chips_bet_1', 'chips_bet_2'], e.x, e.z, all ? 0.95 : 0.7));
    await Promise.all([go, this.chipsTo('stack-' + who, 'bet-' + who, amount, seconds + 0.16, p)]);
    if (all) p.hand('L', this.over(p, 'L', b[0] + 0.07, b[1] - 0.02, 0.824, OPEN), 0.18, 0.01).then(() => p.goHome('L', 0.62));
    p.hand('R', this.over(p, 'R', b[0] - 0.01, b[1] - 0.02, 0.826, OPEN), 0.18, 0.01).then(() => p.goHome('R', 0.62));
    await wait(0.34);
  }

  /** the croupier sweeps all bets into the pot, one after another in a single movement */
  async gather() {
    const bets = ALL.filter((w) => this.chips.piles.get('bet-' + w).amount > 0);
    if (!bets.length) return;
    const d = this.people.dealer, pot = this.seat('dealer', V(POT[0], TOP, POT[1])), far = bets.map((w) => ({ w, pile: this.chips.piles.get('bet-' + w) })).sort((a, b) => a.pile.at.x - b.pile.at.x);
    const first = this.seat('dealer', far[0].pile.at);
    this.watch('dealer', far[0].pile.at, 1.6);
    await d.hand('R', this.over(d, 'R', THREE.MathUtils.clamp(first.x, -0.3, 0.3), Math.min(first.z, -0.2), 0.822, OPEN), 0.42, 0.045);
    d.hand('R', this.over(d, 'R', pot.x, Math.min(pot.z, -0.2), 0.804, GRIP), 0.55 + far.length * 0.09, 0);
    this.sound.play(['chips_pot_1', 'chips_pot_2'], POT[0], POT[1], 0.6, 0.28);
    // the amounts are read before the first pile moves, so that no pile is counted twice
    await Promise.all(far.map(({ w, pile }, i) => { const amount = pile.amount; return wait(i * 0.09).then(() => this.chipsTo('bet-' + w, 'pot', amount, 0.5)); }));
    d.goHome('R', 0.5);
  }

  async peek(who, seconds = 1.5) {
    const p = this.people[who], cards = this.hole[who], c = place(who).cards[0][0] - 0.0235, here = this.at(who, c, -0.4);
    const cup = { curl: [20, 26, 34, 42], thumb: 14, spread: 0.1 };
    const hands = [p.hand('L', { at: V(c + 0.142, 0.79, -0.52), aim: V(c + 0.062, 0.768, -0.4), roll: 16, ...cup }, 0.45), p.hand('R', { at: V(c - 0.142, 0.79, -0.52), aim: V(c - 0.062, 0.768, -0.4), roll: -16, ...cup }, 0.45)];
    if (who !== 'you') { this.watch(who, here, seconds + 1); p.leanTo(0.07, 0.4); }
    await Promise.all(hands);
    await wait(0.08);
    this.sound.flex(here.x, here.z);
    const max = who === 'you' ? 1 : 0.62;
    await tween(0.42, (k) => cards.forEach((q, i) => q.bend(max * k * (i ? 0.95 : 1))));
    await wait(seconds);
    await tween(0.22, (k) => cards.forEach((q) => q.bend(max * (1 - k))), ease.in);
    this.sound.snap(here.x, here.z);
    if (who !== 'you') p.leanTo(0, 0.5);
    p.goHome('L', 0.5);
    p.goHome('R', 0.5);
  }

  // ---- the croupier ----
  holdDeck() {
    const d = this.people.dealer;
    return Promise.all([
      d.hand('L', { at: V(DECK[0] + 0.108, 0.794, DECK[1] - 0.105), aim: V(DECK[0] + 0.03, 0.772, DECK[1] + 0.015), roll: 14, curl: [24, 28, 34, 40], thumb: 16, spread: 0.1 }, 0.42),
      d.hand('R', this.over(d, 'R', DECK[0] - 0.02, DECK[1], 0.803, PINCH), 0.42)
    ]);
  }

  rest() { const d = this.people.dealer; d.goHome('L', 0.55); d.goHome('R', 0.55); }

  /** the right hand takes a card from the deck and sends it off */
  async flick(target, far = 0.11) {
    const d = this.people.dealer, from = V(DECK[0] - 0.02, 0, DECK[1]), dir = this.seat('dealer', target).sub(from).setY(0).normalize(), x = from.x + dir.x * far, z = from.z + dir.z * far;
    this.sound.play(['card_deal_1', 'card_deal_2'], this.deckAt.x, this.deckAt.z, 0.5);
    await d.hand('R', { at: V(x + 0.02, 0.807, z - d.grip), aim: V(x + dir.x * 0.05, 0.775, z + 0.02), roll: -10, curl: [12, 16, 24, 32], thumb: -4, spread: 0.1, pace: 25 }, 0.13, 0.006);
    d.hand('R', this.over(d, 'R', DECK[0] - 0.02, DECK[1], 0.803, { ...PINCH, pace: 24 }), 0.13, 0.004);
  }

  fromDeck(code) {
    const c = this.card(code);
    c.position.copy(this.deckAt).setY(TOP + 0.017);
    c.rotation.set(0, this.deckYaw, Math.PI);
    return c;
  }

  async deal(codes, order) {
    await this.holdDeck();
    for (let i = 0; i < 2; i += 1) for (const w of order) {
      const spot = place(w).cards[i], to = this.at(w, spot[0], spot[1], TOP + i * 0.0007), c = this.fromDeck(w === 'you' ? codes[i] : 'AS');
      this.hole[w].push(c);
      this.watch('dealer', to, 0.5);
      this.flick(to);
      await wait(0.07);
      const yaw = w === 'you' ? 0 : Math.PI + this.people[w].yawOfSeat();
      this.slide(c, to, 0.36, { yaw: Math.atan2(Math.sin(yaw - this.deckYaw), Math.cos(yaw - this.deckYaw)) + this.deckYaw + (i ? -0.07 : 0.06), lift: 0.003 });
      await wait(0.16);
    }
    await wait(0.3);
    this.rest();
  }

  async street(cards, name) {
    const d = this.people.dealer;
    await this.gather();
    this.say(name.toLowerCase());
    await this.holdDeck();
    for (const code of cards) {
      const to = V(BOARD.x + this.board.length * BOARD.step, TOP, BOARD.z), c = this.fromDeck(code), t = this.seat('dealer', to), z = Math.min(t.z, -0.17);
      this.board.push(c);
      this.watch('dealer', to, 0.9);
      for (const w of OTHERS) this.watch(w, to, 1 + Math.random() * 0.8);
      this.sound.play(['card_deal_1', 'card_deal_2'], 0.2, -0.3, 0.32);
      // the hand carries the card most of the way and turns it over
      d.hand('R', { at: V(t.x * 0.72 + DECK[0] * 0.28 + 0.02, 0.822, z - 0.17), aim: V(t.x * 0.86 + DECK[0] * 0.14, 0.785, z), roll: -14, curl: [22, 26, 34, 42], thumb: 18, spread: 0.05, pace: 19 }, 0.42, 0.03)
        .then(() => d.hand('R', this.over(d, 'R', DECK[0] - 0.02, DECK[1], 0.803, { ...PINCH, pace: 17 }), 0.3, 0.03));
      wait(0.42).then(() => this.sound.play(['card_board_1', 'card_board_2'], to.x, to.z, 0.7));
      await this.slide(c, to, 0.54, { flip: 0, yaw: (Math.random() - 0.5) * 0.03 });
      await wait(0.2);
    }
    this.rest();
    await wait(0.2);
  }

  /** the croupier takes all cards back */
  async clear() {
    const all = [...this.board, ...ALL.flatMap((w) => this.hole[w])];
    this.hole = Object.fromEntries(ALL.map((w) => [w, []]));
    this.board = [];
    if (!all.length) return;
    const d = this.people.dealer, c = this.seat('dealer', V(-0.02, TOP, 0));
    d.hand('R', { at: V(c.x - 0.1, 0.81, -0.36), aim: V(c.x - 0.16, 0.772, -0.2), roll: -8, ...FLAT }, 0.5, 0.04).then(() => d.hand('R', this.over(d, 'R', DECK[0] - 0.02, DECK[1], 0.806, GRIP), 0.55, 0.01)).then(() => d.goHome('R', 0.5));
    this.sound.play('card_shuffle', this.deckAt.x, this.deckAt.z, 0.5, 0.75);
    await wait(0.35);
    await Promise.all(all.map((q, i) => wait(i * 0.025).then(() => this.slide(q, this.deckAt.clone().setY(TOP + 0.017), 0.45, { flip: Math.PI, yaw: this.deckYaw })).then(() => this.recycle(q))));
  }

  async show(who, codes) {
    const p = this.people[who], cards = this.hole[who], c = place(who).cards[0][0] - 0.0235, mid = this.at(who, ...place(who).show);
    await p.hand('R', { at: V(c - 0.045, 0.8, -0.535), aim: V(c, 0.765, -0.385), roll: -6, ...FLAT }, 0.32);
    cards.forEach((q, i) => q.set(codes[i]));
    this.sound.play(['card_board_1', 'card_board_2'], mid.x, mid.z, 0.8, 0.28);
    p.hand('R', { at: V(-0.045, 0.804, -0.44), aim: V(0, 0.768, -0.29), ...FLAT }, 0.42, 0.035).then(() => p.goHome('R', 0.55));
    // every hand is turned so that you can read it
    await Promise.all(cards.map((q, i) => this.slide(q, V(mid.x + (i ? 0.036 : -0.036), TOP, mid.z), 0.46, { flip: 0, yaw: 0 })));
  }

  sync(e) { if (e.stacks) for (const w of ALL) this.chips.set('stack-' + w, e.stacks[w]); }

  async play(e) {
    switch (e.type) {
      case 'hand': {
        this.actor = null;
        this.folded = new Set();
        for (const w of OTHERS) this.people[w].mood = { smile: 0, frown: 0, browUp: 0 };
        this.cam.shot('gracz');
        this.say(e.handNo === 1 ? 'welcome' : 'next_hand');
        await this.clear();
        for (const n of [...ALL.map((w) => 'bet-' + w), 'pot']) this.chips.set(n, 0);
        this.sync(e);
        break;
      }
      case 'rebuy': this.chips.set('stack-' + e.who, e.stacks[e.who]); break;
      case 'blind': { const b = this.at(e.who, ...place(e.who).bet); this.sound.play(['chips_bet_1', 'chips_bet_2'], b.x, b.z, 0.45, 0.2); await this.chipsTo('stack-' + e.who, 'bet-' + e.who, e.amount, 0.3); break; }
      case 'deal':
        this.cam.shot('caly');
        await this.deal(e.you, e.order);
        OTHERS.forEach((w) => { wait(0.2 + Math.random() * 2.4).then(() => this.peek(w, 0.7 + Math.random() * 0.8)); });
        await this.look();
        break;
      case 'turn':
        this.actor = e.who;
        this.cam.shot(e.who === 'you' ? 'gracz' : e.who);
        break;
      case 'think': {
        const n = Math.random(), p = this.people[e.who];
        p.mood = { smile: 0, frown: n < 0.5 ? 0.45 : 0, browUp: n >= 0.5 ? 0.4 : 0 };
        this.watch(e.who, n < 0.4 && this.board.length ? V(0, TOP, BOARD.z) : n < 0.75 ? this.at(e.who, ...SEATS.other.stack) : this.cam.position(), e.ms / 1000);
        this.watch('dealer', this.eyes(e.who), e.ms / 1000 + 0.6);
        if (Math.random() < 0.4) p.drum = this.time + e.ms / 1000;
        await wait(e.ms / 1000);
        break;
      }
      case 'action': await this.action(e); break;
      case 'refund': await this.chipsTo(this.chips.piles.get('bet-' + e.who).amount >= e.amount ? 'bet-' + e.who : 'pot', 'stack-' + e.who, e.amount, 0.45); break;
      case 'street': this.actor = null; this.cam.shot('stol'); await this.street(e.cards, e.street || 'FLOP'); break;
      case 'showdown':
        this.actor = null;
        this.cam.shot('caly');
        await this.gather();
        await Promise.all(Object.keys(e.hands).map((w, i) => wait(i * 0.3).then(() => this.show(w, e.hands[w]))));
        await wait(1.4);
        break;
      case 'award': await this.award(e); break;
      default: break;
    }
  }

  /** the player looks at their own cards from close up */
  async look() {
    if (this.peeking || !this.hole.you.length) return;
    this.peeking = true;
    this.cam.shot('karty');
    await wait(0.25);
    await this.peek('you', 1.9);
    this.cam.shot('gracz');
    this.peeking = false;
  }

  async action(e) {
    const p = this.people[e.who], me = e.who === 'you';
    if (!me) p.mood = { smile: 0, frown: 0, browUp: 0 };
    if (e.action === 'CHECK') {
      const fist = { curl: [66, 70, 72, 74], thumb: 34, roll: -8, spread: 0 }, up = { at: V(-0.12, 0.822, -0.5), aim: V(-0.075, 0.782, -0.35) }, down = { at: V(-0.12, 0.79, -0.495), aim: V(-0.075, 0.742, -0.35) }, w = this.at(e.who, -0.09, -0.36);
      await p.hand('R', { ...up, ...fist, pace: 18 }, 0.34, 0.02);
      for (let i = 0; i < 2; i += 1) {
        await p.hand('R', { ...down, pace: 42 }, 0.07, 0, ease.in);
        this.sound.knock(w.x, w.z, i ? 0.36 : 0.46);
        await p.hand('R', { ...up, pace: 30 }, 0.13, 0, ease.out);
      }
      p.goHome('R', 0.4);
      await wait(0.15);
    } else if (e.action === 'FOLD') {
      this.folded.add(e.who);
      const c = place(e.who).cards[0][0] - 0.0235, w = this.at(e.who, 0, -0.25);
      await p.hand('R', { at: V(c - 0.045, 0.8, -0.54), aim: V(c, 0.765, -0.39), roll: -4, ...FLAT }, 0.32);
      p.hand('R', { at: V(c - 0.03, 0.8, -0.42), aim: V(c + 0.03, 0.765, -0.27) }, 0.4, 0).then(() => p.goHome('R', 0.55));
      this.sound.play('card_fold', w.x, w.z, 0.7, 0.08);
      const cards = this.hole[e.who];
      await Promise.all(cards.map((q, i) => this.slide(q, V(0.15 + i * 0.012 + Math.random() * 0.03, TOP + i * 0.0006 + this.folded.size * 0.001, -0.22 + Math.random() * 0.03), 0.5, { yaw: q.rotation.y + 0.5 + i * 0.4 })));
      if (!me) p.mood = { smile: 0, frown: 0.5, browUp: 0 };
    } else {
      if (!me && e.allIn) p.mood = { smile: 0, frown: 0.35, browUp: 0.3 };
      const b = this.at(e.who, ...place(e.who).bet);
      for (const w of OTHERS) if (w !== e.who && Math.random() < 0.6) this.watch(w, b, 1.2);
      this.watch('dealer', b, 1.6);
      if (e.allIn) wait(0.9).then(() => this.say('all_in'));
      await this.push(e.who, e.amount, e.allIn);
    }
  }

  /** the croupier pushes every pot to its winners, who take it in; the main pot goes first */
  async award(e) {
    const { dealer } = this.people;
    this.actor = null;
    await this.gather();
    const total = this.chips.piles.get('pot').amount;
    for (const w of OTHERS) this.people[w].mood = e.winners.includes(w) ? { smile: 1, frown: 0, browUp: 0.25 } : this.folded.has(w) ? { smile: 0, frown: 0, browUp: 0.2 } : { smile: 0, frown: 0.8, browUp: 0 };
    dealer.mood = { smile: 0.6, frown: 0, browUp: 0.2 };
    if (total > 150) this.say('winner');
    for (const pot of e.pots) {
      const first = pot.winners[0], centre = this.seat('dealer', V(POT[0], TOP, POT[1])), z = Math.min(centre.z, -0.2), to = this.seat('dealer', this.at(first, ...place(first).bet));
      this.watch('dealer', this.eyes(first), 2.4);
      for (const w of OTHERS) this.watch(w, w === first ? this.at(w, ...SEATS.other.bet) : this.eyes(first), 2);
      await dealer.hand('R', this.over(dealer, 'R', centre.x + 0.03, z, 0.824, OPEN), 0.45, 0.045);
      await dealer.hand('R', this.over(dealer, 'R', centre.x + 0.03, z, 0.804, GRIP), 0.15, 0);
      dealer.hand('R', this.over(dealer, 'R', THREE.MathUtils.clamp((centre.x + to.x) / 2, -0.3, 0.3), Math.min((centre.z + to.z) / 2, -0.2), 0.804, GRIP), 0.45, 0).then(() => this.rest());
      for (const w of pot.winners) await this.chipsTo('pot', 'bet-' + w, pot.shares[w], 0.5);
      this.sound.play(pot.amount > 150 ? 'chips_win' : 'chips_payout', 0, first === 'you' ? 0.25 : -0.25, 0.85, 0.45);
      await Promise.all(pot.winners.map((w) => this.rake(w, pot.shares[w])));
    }
    this.sync(e);
    const star = e.winners.find((w) => w !== 'you');
    if (star && !e.winners.includes('you')) { this.cam.shot(star); await wait(1.6); }
    this.cam.shot('gracz');
    await wait(0.4);
    dealer.mood = { smile: 0.25, frown: 0, browUp: 0 };
  }

  async rake(w, amount) {
    const p = this.people[w], s = place(w).stack, b = place(w).bet;
    await p.hand('R', this.over(p, 'R', b[0], b[1] + 0.012, 0.832, OPEN), 0.5, 0.06);
    await p.hand('R', this.over(p, 'R', b[0], b[1] + 0.012, 0.806, GRIP), 0.17, 0);
    p.hand('R', this.over(p, 'R', s[0] + 0.01, s[1], 0.806, GRIP), 0.68, 0).then(() => p.goHome('R', 0.6));
    await this.chipsTo('bet-' + w, 'stack-' + w, amount, 0.8, p);
  }
}
