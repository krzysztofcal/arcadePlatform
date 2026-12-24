import * as THREE from 'three';
import { tween, wait, ease } from './tween.js';
import { Card, TOP } from './props.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const DECK = V(0.25, TOP, -0.29);
const POT = [0.005, -0.06];
const SPOT = { stack: [-0.235, -0.4], bet: [-0.035, -0.225], cards: [[0.025, -0.385], [-0.022, -0.388]], show: [[-0.036, -0.27], [0.036, -0.27]] };


/** Turns game events into movement. Every event is awaited, so the picture never runs ahead of the game. */
export class Director {
  constructor({ scene, chips, materials, people, camera, sound }) {
    this.sound = sound;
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
    for (const w of ['you', 'bot']) this.sound.moving(w, this.people[w].speed);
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

  /** `person`: the chips stick to that person's right hand on the way */
  async chipsTo(from, to, amount, seconds, person) {
    if (amount <= 0) return;
    const P = this.chips.piles, a = P.get(from), b = P.get(to), id = 'move-' + (this.moves += 1), m = this.chips.pile(id, a.at.x, a.at.z, a.flip), start = a.at.clone(), end = b.at.clone();
    this.chips.set(from, a.amount - amount);
    this.chips.set(id, amount);
    const grip = V(0, 0, 0), side = person && person.side ? person.side : 'R', who = person && (person.who || person);
    await tween(seconds, (k) => {
      if (who) {
        who.held(side, grip);
        const take = Math.min(1, k * 6), land = Math.max(0, (k - 0.82) / 0.18);
        m.at.lerpVectors(start, grip, take * take * (3 - 2 * take)).lerp(end, land * land * (3 - 2 * land)).setY(TOP);
      } else { m.at.lerpVectors(start, end, k); m.at.y = TOP + Math.sin(k * Math.PI) * 0.02; }
      this.chips.dirty = true;
    }, who ? ease.line : ease.io);
    this.chips.drop(id);
    this.chips.set(to, b.amount + amount);
  }

  /** reach over, close the fingers around the stack, slide it, let go, come back */
  async push(who, amount, all) {
    const p = this.people[who], f = who === 'you' ? -1 : 1, s = SPOT.stack, b = SPOT.bet;
    const open = { curl: [6, 4, 6, 10], thumb: -14 }, grip = { curl: [34, 36, 40, 46], thumb: 30 };
    const over = (x, z, y) => ({ at: V(x + 0.018, y, z - 0.158), aim: V(x + 0.002, y - 0.036, z + 0.004), roll: -6 });
    const left = (x, z, y) => ({ at: V(x + 0.05, y, z - 0.158), aim: V(x + 0.03, y - 0.036, z + 0.004), roll: 10 });
    if (all) p.hand('L', { ...left(s[0] + 0.03, s[1], 0.832), ...open }, 0.5, 0.05);
    await p.hand('R', { ...over(s[0], s[1], 0.834), ...open }, 0.46, 0.05);
    if (all) p.hand('L', { ...left(s[0] + 0.03, s[1], 0.806), ...grip }, 0.2, 0);
    await p.hand('R', { ...over(s[0], s[1], 0.808), ...grip }, 0.2, 0);
    this.sound.play(['chips_bet_1', 'chips_bet_2'], s[0] * f, s[1] * f, 0.3);
    const seconds = all ? 0.75 : 0.55;
    const go = p.hand('R', { ...over(b[0], b[1], 0.806), ...grip }, seconds, 0);
    if (all) p.hand('L', { ...left(b[0] + 0.03, b[1], 0.804), ...grip }, seconds, 0);
    wait(seconds * 0.72).then(() => this.sound.play(all ? 'chips_allin' : ['chips_bet_1', 'chips_bet_2'], b[0] * f, b[1] * f, all ? 0.95 : 0.7));
    await Promise.all([go, this.chipsTo('stack-' + who, 'bet-' + who, amount, seconds + 0.16, p)]);
    if (all) p.hand('L', { ...left(b[0] + 0.05, b[1] - 0.02, 0.822), ...open }, 0.18, 0.01).then(() => p.goHome('L', 0.62));
    p.hand('R', { ...over(b[0] - 0.01, b[1] - 0.02, 0.824), ...open }, 0.18, 0.01).then(() => p.goHome('R', 0.62));
    await wait(0.34);
  }

  async gather() {
    const moves = [];
    for (const w of ['you', 'bot']) { const n = this.chips.piles.get('bet-' + w).amount; if (n > 0) moves.push(this.chipsTo('bet-' + w, 'pot', n, 0.45)); }
    if (moves.length) { this.sound.play(['chips_pot_1', 'chips_pot_2'], 0, -0.05, 0.6, 0.3); await Promise.all(moves); }
  }

  async peek(who, seconds = 1.5) {
    const p = this.people[who], cards = this.hole[who], hands = [
      p.hand('L', { at: V(0.142, 0.79, -0.52), aim: V(0.062, 0.768, -0.4), curl: [14, 18, 26, 34], thumb: 6, roll: 16 }, 0.45),
      p.hand('R', { at: V(-0.142, 0.79, -0.52), aim: V(-0.062, 0.768, -0.4), curl: [14, 18, 26, 34], thumb: 6, roll: -16 }, 0.45)
    ];
    if (who === 'bot') { this.attention(V(0, 0.76, -0.4)); this.lookUntil = this.time + seconds + 1; p.leanTo(0.07, 0.4); }
    await Promise.all(hands);
    await wait(0.08);
    this.sound.flex(0, who === 'you' ? 0.4 : -0.4);
    const max = who === 'you' ? 1 : 0.62;
    await tween(0.42, (k) => cards.forEach((c, i) => c.bend(max * k * (i ? 0.95 : 1))));
    await wait(seconds);
    await tween(0.22, (k) => cards.forEach((c) => c.bend(max * (1 - k))), ease.in);
    this.sound.snap(0, who === 'you' ? 0.4 : -0.4);
    if (who === 'bot') p.leanTo(0, 0.5);
    p.goHome('L', 0.5);
    p.goHome('R', 0.5);
  }

  async deal(codes) {
    const bot = this.people.bot;
    await bot.hand('L', { at: V(0.262, 0.795, -0.46), aim: V(0.245, 0.765, -0.3), curl: [34, 38, 42, 46], thumb: 24, roll: 4 }, 0.45);
    for (let i = 0; i < 2; i += 1) for (const w of ['you', 'bot']) {
      const c = this.card(w === 'you' ? codes[i] : 'AS'), spot = SPOT.cards[i], to = this.at(w, spot[0], spot[1], TOP + i * 0.0007);
      c.position.copy(DECK).setY(TOP + 0.016); c.rotation.set(0, 0.12, Math.PI);
      this.hole[w].push(c);
      this.flick(w === 'you' ? V(0.215, 0.802, -0.4) : V(0.225, 0.8, -0.45), w === 'you' ? V(0.12, 0.768, -0.2) : V(0.11, 0.768, -0.36));
      this.sound.play(['card_deal_1', 'card_deal_2'], to.x * 0.5 + 0.12, to.z * 0.6, 0.55);
      this.slide(c, to, 0.34, { yaw: (w === 'you' ? 0 : Math.PI) + (i ? -0.07 : 0.06), spin: 0, lift: 0.004 });
      await wait(0.21);
    }
    await wait(0.25);
    bot.goHome('L', 0.45);
  }

  /** one card leaves the deck: thumb and fingers open towards the target, then close on the next card */
  flick(at, aim) {
    const b = this.people.bot;
    return b.hand('L', { at, aim, curl: [8, 10, 14, 20], thumb: -6, pace: 26 }, 0.11, 0.004).then(() => b.hand('L', { at: V(0.262, 0.795, -0.46), aim: V(0.245, 0.765, -0.3), curl: [34, 38, 42, 46], thumb: 24, pace: 24 }, 0.1, 0.002));
  }

  async street(cards) {
    const bot = this.people.bot;
    await this.gather();
    await bot.hand('L', { at: V(0.262, 0.795, -0.46), aim: V(0.245, 0.765, -0.3), curl: [34, 38, 42, 46], thumb: 24, roll: 4 }, 0.4);
    for (const code of cards) {
      const c = this.card(code), i = this.board.length, to = V(-0.142 + i * 0.071, TOP, 0.08);
      c.position.copy(DECK).setY(TOP + 0.016); c.rotation.set(0, 0.12, Math.PI);
      this.board.push(c);
      this.attention(to);
      const hx = Math.min(0.2, to.x * 0.55 + 0.09);
      bot.hand('L', { at: V(hx, 0.812, -0.27), aim: V(hx * 0.6 + to.x * 0.4, 0.772, -0.08), curl: [10, 12, 16, 22], thumb: -4, pace: 18 }, 0.36, 0.02).then(() => bot.hand('L', { at: V(0.262, 0.795, -0.46), aim: V(0.245, 0.765, -0.3), curl: [34, 38, 42, 46], thumb: 24, pace: 17 }, 0.3, 0.03));
      this.sound.play(['card_deal_1', 'card_deal_2'], 0.2, -0.25, 0.3);
      wait(0.4).then(() => this.sound.play(['card_board_1', 'card_board_2'], to.x, to.z, 0.7));
      await this.slide(c, to, 0.52, { flip: 0, yaw: (Math.random() - 0.5) * 0.03 });
      await wait(0.14);
    }
    bot.goHome('L', 0.5);
    await wait(0.25);
  }

  async show(who, codes) {
    const p = this.people[who], cards = this.hole[who];
    await p.hand('R', { at: V(-0.05, 0.8, -0.53), aim: V(0, 0.765, -0.385), curl: [14, 16, 20, 24], roll: -6 }, 0.3);
    cards.forEach((c, i) => c.set(codes[i]));
    this.sound.play(['card_board_1', 'card_board_2'], 0, who === 'you' ? 0.3 : -0.3, 0.8, 0.28);
    p.hand('R', { at: V(-0.05, 0.8, -0.44), aim: V(0, 0.765, -0.3) }, 0.4, 0.03).then(() => p.goHome('R', 0.5));
    await Promise.all(cards.map((c, i) => this.slide(c, this.at(who, SPOT.show[i][0], SPOT.show[i][1]), 0.45, { flip: 0, yaw: 0 })));
  }

  async clear() {
    const all = [...this.hole.you, ...this.hole.bot, ...this.board];
    this.hole = { you: [], bot: [] };
    this.board = [];
    if (all.length) this.sound.play('card_shuffle', 0.2, -0.3, 0.55, 0.25);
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
      case 'blind': this.sound.play(['chips_bet_1', 'chips_bet_2'], 0, e.who === 'you' ? 0.2 : -0.2, 0.45, 0.2); await this.chipsTo('stack-' + e.who, 'bet-' + e.who, e.amount, 0.3); break;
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
        if (Math.random() < 0.4) bot.drum = this.time + e.ms / 1000;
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
      const f = me ? -1 : 1, fist = { curl: [62, 66, 68, 70], thumb: 30, roll: -8 }, up = { at: V(-0.12, 0.822, -0.5), aim: V(-0.075, 0.782, -0.35) }, down = { at: V(-0.12, 0.79, -0.495), aim: V(-0.075, 0.742, -0.35) };
      await p.hand('R', { ...up, ...fist, pace: 18 }, 0.34, 0.02);
      for (let i = 0; i < 2; i += 1) {
        await p.hand('R', { ...down, pace: 42 }, 0.07, 0, ease.in);
        this.sound.knock(-0.09 * f, -0.36 * f, i ? 0.36 : 0.46);
        await p.hand('R', { ...up, pace: 30 }, 0.13, 0, ease.out);
      }
      p.goHome('R', 0.4);
      await wait(0.15);
    } else if (e.action === 'FOLD') {
      await p.hand('R', { at: V(-0.06, 0.8, -0.54), aim: V(0, 0.765, -0.39), curl: [10, 12, 16, 20], roll: -4 }, 0.32);
      p.hand('R', { at: V(-0.03, 0.8, -0.42), aim: V(0.05, 0.765, -0.27) }, 0.4, 0.0).then(() => p.goHome('R', 0.5));
      const cards = this.hole[e.who];
      this.sound.play('card_fold', 0.1, me ? 0.2 : -0.2, 0.7, 0.08);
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
    this.sound.play(total > 150 ? 'chips_win' : 'chips_payout', 0, e.winners[0] === 'you' ? 0.25 : -0.25, 0.85, split ? 0.1 : 0.75);
    if (split) await Promise.all(e.winners.map((w) => this.chipsTo('pot', 'stack-' + w, Math.floor(total / 2), 0.7)));
    else {
      // rakes the pot in with the arm nearer to it
      const w = e.winners[0], p = this.people[w], f = w === 'you' ? -1 : 1, x = POT[0] * f, z = POT[1] * f, reach = 'R', near = Math.min(z, -0.1);
      await p.hand(reach, { at: V(x - 0.02, 0.83, near - 0.13), aim: V(x, 0.79, near + 0.03), curl: [8, 8, 10, 14], thumb: -10, roll: -6 }, 0.58, 0.06);
      await p.hand(reach, { at: V(x - 0.02, 0.806, near - 0.13), aim: V(x, 0.768, near + 0.03), curl: [34, 36, 40, 44], thumb: 26, roll: -6 }, 0.18, 0);
      p.hand(reach, { at: V(SPOT.stack[0] + 0.03, 0.806, SPOT.stack[1] - 0.145), aim: V(SPOT.stack[0], 0.768, SPOT.stack[1] + 0.02) }, 0.72, 0).then(() => p.goHome(reach, 0.6));
      await this.chipsTo('pot', 'stack-' + w, total, 0.85, { who: p, side: reach });
    }
    this.chips.set('pot', 0);
    this.sync(e);
    if (this.cam.name() === 'stol') { await wait(1.1); this.cam.shot('twarz'); await wait(1.7); this.cam.shot('gracz'); } else await wait(0.8);
  }
}
