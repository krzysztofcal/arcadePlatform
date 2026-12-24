import * as THREE from 'three';
import { tween, wait, ease } from './tween.js';
import { Card, TOP } from './props.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const DECK = V(0.25, TOP, -0.29);
const POT = [0.005, -0.06];
const SPOT = { stack: [-0.235, -0.4], bet: [-0.03, -0.2], cards: [[0.025, -0.385], [-0.022, -0.388]], show: [[-0.036, -0.27], [0.036, -0.27]] };


/** Turns game events into movement. Every event is awaited, so the picture never runs ahead of the game. */
export class Director {
  constructor({ scene, chips, materials, people, camera }) {
    this.scene = scene; this.chips = chips; this.materials = materials; this.people = people; this.cam = camera;
    this.hole = { you: [], bot: [] };
    this.board = [];
    this.pool = [];
    this.stacks = { you: 500, bot: 500 };
    this.bets = { you: 0, bot: 0 };
    this.pot = 0;
    for (const w of ['you', 'bot']) {
      const f = w === 'you' ? -1 : 1;
      chips.pile('stack-' + w, SPOT.stack[0] * f, SPOT.stack[1] * f, f);
      chips.pile('bet-' + w, SPOT.bet[0] * f, SPOT.bet[1] * f, f);
      chips.set('stack-' + w, 500);
    }
    chips.pile('pot', ...POT);
    this.deck = [];
    for (let i = 0; i < 9; i += 1) { const c = this.card(); c.position.copy(DECK).setY(TOP + i * 0.0016); c.rotation.set(0, 0.12, Math.PI); this.deck.push(c); }
    this.moves = 0;
    this.attention();
  }

  /** seat space to table space */
  at(who, x, z, y = TOP) { const f = who === 'you' ? -1 : 1; return V(x * f, y, z * f); }
  card(code) { const c = this.pool.pop() || new Card(this.materials); if (code) c.set(code); c.bend(0); c.visible = true; this.scene.add(c); return c; }
  recycle(c) { c.visible = false; this.scene.remove(c); this.pool.push(c); }

  /** where the opponent looks; nothing here depends on their cards */
  attention(target) {
    const b = this.people.bot;
    if (target) { b.look.copy(target); this.lookUntil = this.time + 1.6; return; }
    this.lookUntil = 0;
  }

  tick(time) {
    this.time = time;
    const b = this.people.bot;
    if (time > (this.lookUntil || 0)) b.look.copy(this.cam.position());
    this.chips.draw();
  }

  async slide(c, to, seconds, { spin = 0, flip = null, lift = 0.012, yaw = null } = {}) {
    const from = c.position.clone(), y0 = c.rotation.y, y1 = (yaw === null ? c.rotation.y : yaw) + spin, z0 = c.rotation.z, z1 = flip === null ? z0 : flip;
    await tween(seconds, (k) => {
      c.position.lerpVectors(from, to, k);
      c.position.y += Math.sin(k * Math.PI) * (z0 === z1 ? lift : Math.max(lift, 0.045));
      c.rotation.y = y0 + (y1 - y0) * k;
      c.rotation.z = z0 + (z1 - z0) * k;
    });
    c.rotation.y = y1 - spin;
  }

  async chipsTo(from, to, amount, seconds, hand) {
    if (amount <= 0) return;
    const P = this.chips.piles, a = P.get(from), b = P.get(to), id = 'move-' + (this.moves += 1), m = this.chips.pile(id, a.at.x, a.at.z, a.flip), start = a.at.clone(), end = b.at.clone();
    this.chips.set(from, a.amount - amount);
    this.chips.set(id, amount);
    await tween(seconds, (k) => { m.at.lerpVectors(start, end, k); m.at.y = TOP + (hand ? 0 : Math.sin(k * Math.PI) * 0.02); this.chips.dirty = true; });
    this.chips.drop(id);
    this.chips.set(to, b.amount + amount);
  }

  async push(who, amount, all) {
    const p = this.people[who], s = SPOT.stack, b = SPOT.bet;
    const over = (x, z) => ({ at: V(x + 0.02, 0.805, z - 0.165), aim: V(x, 0.765, z - 0.01), curl: [20, 22, 24, 28], thumb: 14, roll: -4 });
    if (all) p.hand('L', { ...over(s[0] + 0.12, s[1] - 0.01), at: V(-0.02, 0.805, -0.52), roll: 8 }, 0.42);
    await p.hand('R', over(...s), 0.42, 0.04);
    p.leanTo(0.1, 0.5);
    const go = p.hand('R', over(...b), 0.5, 0.0);
    if (all) p.hand('L', { ...over(b[0] + 0.12, b[1]), roll: 8 }, 0.5, 0.0);
    await Promise.all([go, this.chipsTo('stack-' + who, 'bet-' + who, amount, 0.5, true)]);
    p.leanTo(0, 0.6);
    p.goHome('R', 0.55);
    if (all) p.goHome('L', 0.55);
    await wait(0.2);
  }

  async gather() {
    const moves = [];
    for (const w of ['you', 'bot']) { const n = this.chips.piles.get('bet-' + w).amount; if (n > 0) moves.push(this.chipsTo('bet-' + w, 'pot', n, 0.45)); }
    if (moves.length) await Promise.all(moves);
  }

  async peek(who, seconds = 1.5) {
    const p = this.people[who], cards = this.hole[who], hands = [
      p.hand('L', { at: V(0.142, 0.79, -0.52), aim: V(0.062, 0.768, -0.4), curl: [14, 18, 26, 34], thumb: 6, roll: 16 }, 0.45),
      p.hand('R', { at: V(-0.142, 0.79, -0.52), aim: V(-0.062, 0.768, -0.4), curl: [14, 18, 26, 34], thumb: 6, roll: -16 }, 0.45)
    ];
    if (who === 'bot') { this.attention(V(0, 0.76, -0.4)); this.lookUntil = this.time + seconds + 1; p.leanTo(0.07, 0.4); }
    await Promise.all(hands);
    const max = who === 'you' ? 1 : 0.62;
    await tween(0.42, (k) => cards.forEach((c, i) => c.bend(max * k * (i ? 0.95 : 1))));
    await wait(seconds);
    await tween(0.22, (k) => cards.forEach((c) => c.bend(max * (1 - k))), ease.in);
    if (who === 'bot') p.leanTo(0, 0.5);
    p.goHome('L', 0.5);
    p.goHome('R', 0.5);
  }

  async deal(codes) {
    const bot = this.people.bot;
    await bot.hand('L', { at: V(0.262, 0.795, -0.46), aim: V(0.245, 0.765, -0.3), curl: [18, 20, 22, 26], roll: 4 }, 0.4);
    for (let i = 0; i < 2; i += 1) for (const w of ['you', 'bot']) {
      const c = this.card(w === 'you' ? codes[i] : 'AS'), spot = SPOT.cards[i], to = this.at(w, spot[0], spot[1], TOP + i * 0.0007);
      c.position.copy(DECK).setY(TOP + 0.016); c.rotation.set(0, 0.12, Math.PI);
      this.hole[w].push(c);
      bot.hand('L', { aim: V(w === 'you' ? 0.12 : 0.17, 0.765, -0.27) }, 0.13, 0.006).then(() => bot.hand('L', { aim: V(0.245, 0.765, -0.3) }, 0.13, 0));
      this.slide(c, to, 0.34, { yaw: (w === 'you' ? 0 : Math.PI) + (i ? -0.07 : 0.06), spin: 0, lift: 0.004 });
      await wait(0.21);
    }
    await wait(0.25);
    bot.goHome('L', 0.45);
  }

  async street(cards) {
    const bot = this.people.bot;
    await this.gather();
    await bot.hand('L', { at: V(0.262, 0.795, -0.46), aim: V(0.245, 0.765, -0.3), curl: [18, 20, 22, 26], roll: 4 }, 0.35);
    for (const code of cards) {
      const c = this.card(code), i = this.board.length, to = V(-0.142 + i * 0.071, TOP, 0.08);
      c.position.copy(DECK).setY(TOP + 0.016); c.rotation.set(0, 0.12, Math.PI);
      this.board.push(c);
      this.attention(to);
      bot.hand('L', { at: V(0.2, 0.8, -0.38), aim: V(0.13, 0.765, -0.2) }, 0.26, 0.01).then(() => bot.hand('L', { at: V(0.262, 0.795, -0.46), aim: V(0.245, 0.765, -0.3) }, 0.26, 0.01));
      await this.slide(c, to, 0.46, { flip: 0, yaw: (Math.random() - 0.5) * 0.03 });
      await wait(0.06);
    }
    bot.goHome('L', 0.5);
    await wait(0.25);
  }

  async show(who, codes) {
    const p = this.people[who], cards = this.hole[who];
    await p.hand('R', { at: V(-0.05, 0.8, -0.53), aim: V(0, 0.765, -0.385), curl: [14, 16, 20, 24], roll: -6 }, 0.3);
    cards.forEach((c, i) => c.set(codes[i]));
    p.hand('R', { at: V(-0.05, 0.8, -0.44), aim: V(0, 0.765, -0.3) }, 0.4, 0.03).then(() => p.goHome('R', 0.5));
    await Promise.all(cards.map((c, i) => this.slide(c, this.at(who, SPOT.show[i][0], SPOT.show[i][1]), 0.45, { flip: 0, yaw: 0 })));
  }

  async clear() {
    const all = [...this.hole.you, ...this.hole.bot, ...this.board];
    this.hole = { you: [], bot: [] };
    this.board = [];
    await Promise.all(all.map((c, i) => wait(i * 0.03).then(() => this.slide(c, DECK.clone().setY(TOP + 0.016), 0.4, { flip: Math.PI, yaw: 0.12 })).then(() => this.recycle(c))));
  }

  sync(e) {
    if (e.stacks) for (const w of ['you', 'bot']) this.chips.set('stack-' + w, e.stacks[w]);
  }

  async play(e) {
    const bot = this.people.bot;
    switch (e.type) {
      case 'hand': {
        bot.mood = { smile: 0, frown: 0, browUp: 0 };
        this.cam.shot('gracz');
        await this.clear();
        for (const n of ['bet-you', 'bet-bot', 'pot']) this.chips.set(n, 0);
        this.sync(e);
        break;
      }
      case 'rebuy': this.chips.set('stack-' + e.who, e.amount || 500); break;
      case 'blind': await this.chipsTo('stack-' + e.who, 'bet-' + e.who, e.amount, 0.3); break;
      case 'deal':
        await this.deal(e.you);
        this.peek('bot', 1.1);
        await this.look();
        break;
      case 'think': {
        const n = Math.random();
        bot.mood = { smile: 0, frown: n < 0.5 ? 0.45 : 0, browUp: n >= 0.5 ? 0.4 : 0 };
        this.attention(n < 0.4 && this.board.length ? V(0, TOP, 0) : n < 0.75 ? V(0.2, TOP, -0.4) : this.cam.position());
        this.lookUntil = this.time + e.ms / 1000;
        await wait(e.ms / 1000);
        break;
      }
      case 'action': await this.action(e); break;
      case 'refund': {
        const from = this.chips.piles.get('bet-' + e.who).amount >= e.amount ? 'bet-' + e.who : 'pot';
        await this.chipsTo(from, 'stack-' + e.who, e.amount, 0.45);
        break;
      }
      case 'street': await this.street(e.cards); break;
      case 'showdown':
        await this.gather();
        this.cam.shot('stol');
        await Promise.all([this.show('you', e.you), wait(0.25).then(() => this.show('bot', e.bot))]);
        await wait(0.9);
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
    if (!me) { p.mood = { smile: 0, frown: 0, browUp: 0 }; }
    else this.attention();
    if (e.action === 'CHECK') {
      const tap = { at: V(-0.12, 0.802, -0.52), aim: V(-0.07, 0.775, -0.37), curl: [58, 62, 64, 66], thumb: 26, roll: -6 };
      await p.hand('R', tap, 0.3);
      for (let i = 0; i < 2; i += 1) { await p.hand('R', { at: V(-0.12, 0.782, -0.52), aim: V(-0.07, 0.748, -0.37) }, 0.08, 0); await p.hand('R', { at: V(-0.12, 0.802, -0.52), aim: V(-0.07, 0.775, -0.37) }, 0.1, 0); }
      p.goHome('R', 0.4);
      await wait(0.15);
    } else if (e.action === 'FOLD') {
      await p.hand('R', { at: V(-0.06, 0.8, -0.54), aim: V(0, 0.765, -0.39), curl: [10, 12, 16, 20], roll: -4 }, 0.32);
      p.hand('R', { at: V(-0.03, 0.8, -0.42), aim: V(0.05, 0.765, -0.27) }, 0.4, 0.0).then(() => p.goHome('R', 0.5));
      const cards = this.hole[e.who];
      await Promise.all(cards.map((c, i) => this.slide(c, V(0.19 + i * 0.012, TOP + i * 0.0006, -0.17), 0.5, { yaw: 0.5 + i * 0.4 })));
      if (!me) p.mood = { smile: 0, frown: 0.5, browUp: 0 };
    } else {
      if (!me && e.allIn) p.mood = { smile: 0, frown: 0.35, browUp: 0.3 };
      if (me) this.attention(V(0, TOP, 0.16));
      await this.push(e.who, e.amount, e.allIn);
    }
  }

  async award(e) {
    const bot = this.people.bot;
    await this.gather();
    const split = e.winners.length > 1;
    bot.mood = split ? { smile: 0.25, frown: 0, browUp: 0.5 } : e.winners[0] === 'bot' ? { smile: 1, frown: 0, browUp: 0.25 } : { smile: 0, frown: 0.9, browUp: 0 };
    this.attention(e.winners.includes('bot') && !split ? this.cam.position() : V(0, TOP, 0.2));
    const total = this.chips.piles.get('pot').amount;
    if (split) await Promise.all(e.winners.map((w) => this.chipsTo('pot', 'stack-' + w, Math.floor(total / 2), 0.7)));
    else {
      const w = e.winners[0], p = this.people[w], f = w === 'you' ? -1 : 1, x = POT[0] * f, z = POT[1] * f;
      p.leanTo(0.16, 0.5);
      const reach = x > 0 ? 'L' : 'R', s = x > 0 ? 1 : -1;
      await p.hand(reach, { at: V(x * 0.8, 0.805, z - 0.16 < -0.2 ? -0.2 : z - 0.16), aim: V(x, 0.77, z + 0.02), curl: [30, 32, 34, 38], thumb: 12, roll: 6 * s }, 0.5, 0.05);
      p.hand(reach, { at: V(-0.2 + (x > 0 ? 0.18 : 0), 0.81, -0.52), aim: V(SPOT.stack[0], 0.77, SPOT.stack[1] + 0.03) }, 0.65, 0).then(() => p.goHome(reach, 0.5));
      p.leanTo(0, 0.7);
      await this.chipsTo('pot', 'stack-' + w, total, 0.65, true);
    }
    this.chips.set('pot', 0);
    this.sync(e);
    if (this.cam.name() === 'stol') { await wait(1.1); this.cam.shot('twarz'); await wait(1.7); this.cam.shot('gracz'); } else await wait(0.8);
  }
}
