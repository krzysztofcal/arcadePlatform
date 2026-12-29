import * as THREE from 'three';
import { tween, wait, ease } from './tween.js';
import { Card, TOP } from './props.js';
import { gesture, Move } from './gestures.js';
import { HOLD } from './gifts.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
// Places in seat space: the person sits at -z, x is their left.
const SEATS = {
  // the recorded push goes straight forward, so the chips stand in front of the right hand
  you: { stack: [-0.2, -0.43], bet: [-0.14, -0.28], cards: [[0.067, -0.385], [0.02, -0.388]], show: [0.02, -0.27] },
  other: { stack: [-0.195, -0.44], bet: [-0.135, -0.28], cards: [[0.09, -0.39], [0.043, -0.393]], show: [0.14, -0.3] }
};
const OTHERS = ['p1', 'p2', 'p3', 'p4', 'p5'];
export const ALL = ['you', ...OTHERS];
export const place = (who) => SEATS[who] || SEATS.other;
const DECK = [0.0, -0.458];                       // seat space of the croupier
export const BOARD = { x: -0.142, step: 0.071, z: 0.045 }; // table space
export const POT = [0.17, -0.165];
const OPEN = { curl: [24, 24, 27, 32], thumb: 6, spread: 0.6, pace: 22 };
const GRIP = { curl: [38, 40, 45, 52], thumb: 34, spread: 0.25, pace: 22 };
const PINCH = { curl: [40, 46, 54, 60], thumb: 34, spread: 0 };
const FLAT = { curl: [10, 12, 14, 18], thumb: 0, spread: 0.12 };

/** Turns game events of the six-seat table into movement. Every event is awaited, so the picture never runs ahead of the game. */
export class Director {
  constructor({ scene, chips, materials, people, camera, sound, gifts, seats = {}, chairs = {} }) {
    Object.assign(this, { scene, chips, materials, people, cam: camera, sound, gifts, seats, chairs });
    this.hole = Object.fromEntries(ALL.map((w) => [w, []]));
    // places stay when people go
    this.frames = Object.fromEntries([...ALL, 'dealer'].map((w) => { const f = new THREE.Object3D(), s = seats[w]; if (s) { f.position.set(s.x + Math.sin(s.yaw), 0, s.z + Math.cos(s.yaw)); f.rotation.y = s.yaw; } else { people[w].root.updateWorldMatrix(true, false); f.applyMatrix4(people[w].root.matrixWorld); } f.updateMatrixWorld(true); return [w, f]; }));
    this.cast = Object.fromEntries(OTHERS.filter((w) => people[w]).map((w) => [people[w].guest, people[w]])); // everybody who is in memory
    this.board = [];
    this.shown = new Set();
    this.shine = null;
    this.actor = null;
    this.pool = [];
    this.moves = 0;
    this.recorded = true;                          // movements taken from films where there are any
    this.time = 0;
    this.quick = 1;                                // pace of the recorded movements, see live.js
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
    // the edge of the deck is a short slope, so that a finger on it does not jump
    people.dealer.floor = (x, z) => TOP + 0.0185 * Math.min(1, Math.max(0, Math.min((0.041 - Math.abs(x - this.deckAt.x)) / 0.013, (0.054 - Math.abs(z - this.deckAt.z)) / 0.013)));
    for (let i = 0; i < 11; i += 1) { const c = this.card(); c.position.copy(this.deckAt).setY(TOP + i * 0.0015); c.rotation.set(0, this.deckYaw, Math.PI); }
  }

  /** seat space to table space and back */
  at(who, x, z, y = TOP) { return this.frames[who].localToWorld(V(x, y, z)).setY(y); }
  seat(who, v) { return this.frames[who].worldToLocal(v.clone()); }
  /** things happen side by side, at the pace of the live server */
  get live() { return this.quick > 1; }
  /** everybody who sits at the table now, without you and the croupier */
  get others() { return OTHERS.filter((w) => this.people[w]); }
  card(code) { const c = this.pool.pop() || new Card(this.materials); if (code) c.set(code); c.bend(0); c.visible = true; this.scene.add(c); return c; }
  recycle(c) { c.visible = false; this.scene.remove(c); this.pool.push(c); }

  /** where a person looks; nothing here depends on hidden cards */
  watch(who, target, seconds = 1.6) {
    if (!this.people[who]) return;
    this.people[who].look.copy(this.seat(who, target));
    this.until[who] = this.time + seconds;
  }

  eyes(who) { if (who === 'you') return this.cam.position().clone(); const p = this.people[who], h = V(0, 0, 0); if (!p) return this.at(who, 0, -0.95, 1.2); p.bones.head.getWorldPosition(h); return h.add(V(0, 0.1, 0.05)); }

  tick(time) {
    this.time = time;
    const { dealer } = this.people;
    OTHERS.forEach((w, i) => {
      if (!this.people[w] || time < this.until[w]) return;
      // everybody follows the player whose turn it is, with short looks at the others
      const mood = Math.sin(time * (0.23 + i * 0.031) + i * 2.1), to = this.actor && this.actor !== w && mood > -0.35 ? this.actor : null;
      this.people[w].look.copy(this.seat(w, to ? this.eyes(to) : mood < -0.7 ? V(0, TOP, 0) : this.cam.position()));
    });
    if (time > this.until.dealer) dealer.look.copy(this.seat('dealer', this.actor && this.actor !== 'you' && Math.sin(time * 0.31) > -0.3 ? this.eyes(this.actor) : this.cam.position()));
    this.chips.draw();
    this.sound.moving('you', this.people.you.speed);
    this.sound.moving('bot', Math.max(dealer.speed, ...this.others.map((w) => this.people[w].speed)));
  }

  say(line) {
    const s = this.sound.voice('dealer_' + line, 0.12, -0.5);
    if (s) this.people.dealer.talkUntil = this.time + s;
  }

  async slide(c, to, seconds, { flip = null, lift = 0.012, yaw = null, curve = ease.io } = {}) {
    const from = c.position.clone(), y0 = c.rotation.y, z0 = c.rotation.z, y1 = yaw === null ? y0 : yaw, z1 = flip === null ? z0 : flip;
    await tween(seconds, (k) => {
      c.position.lerpVectors(from, to, k);
      c.position.y += Math.sin(k * Math.PI) * (z0 === z1 ? lift : Math.max(lift, 0.045));
      c.rotation.y = y0 + (y1 - y0) * k;
      c.rotation.z = z0 + (z1 - z0) * k;
    }, curve);
  }

  /** part of a pile (or all of it) becomes a pile of its own that can be held */
  take(from, amount, x, z) {
    const a = this.chips.piles.get(from), id = 'move-' + (this.moves += 1), m = this.chips.pile(id, x, z, a.flip);
    this.chips.set(from, a.amount - amount);
    this.chips.set(id, amount);
    m.at.y = TOP;
    return { id, m };
  }

  /** a moving pile becomes part of a resting one */
  join(id, to, amount) { this.chips.drop(id); this.chips.set(to, this.chips.piles.get(to).amount + amount); }

  /** chips slide on over the felt after a push and lose their speed */
  async glide({ id, m }, to, amount, seconds) {
    const start = m.at.clone(), end = this.chips.piles.get(to).at;
    await tween(seconds, (k) => { m.at.lerpVectors(start, end, k); this.chips.dirty = true; }, (k) => 1 - (1 - k) ** 2.2);
    this.join(id, to, amount);
  }

  async chipsTo(from, to, amount, seconds) {
    if (amount <= 0) return;
    const a = this.chips.piles.get(from).at;
    await this.glide(this.take(from, amount, a.x, a.z), to, amount, seconds);
  }

  /**
   * A hand takes chips and moves them: it comes from above, the fingers close around the pile, the pile follows the hand, the fingers open.
   * from, to: points in seat space; with `slide` the chips are let go on the way and slide to the pile `to` by themselves.
   */
  async carry(who, pile, amount, from, to, { side = 'R', seconds = 0.6, into = null, slide = 0, haste = 1 } = {}) {
    const p = this.people[who], start = this.at(who, ...from), m = side === 'L' ? -1 : 1;
    await p.hand(side, this.over(p, side, from[0], from[1], 0.858, OPEN), 0.42 * haste, 0.045);
    await p.settle(side, 0.012);
    const load = this.take(pile, amount, start.x, start.z);
    p.hold(side, this.chips.feel(load.id));
    await p.hand(side, this.over(p, side, from[0], from[1], 0.824, GRIP), 0.17, 0);
    await p.settle(side);
    this.sound.play(['chips_bet_1', 'chips_bet_2'], start.x, start.z, 0.3);
    const place = p.inHand(side, load.m.at);
    let on = true;
    const follow = () => { if (!on) return; const q = p.fromHand(side, place); load.m.at.set(q.x, TOP, q.z); this.chips.dirty = true; };
    follow.side = side;
    p.carrying = follow;
    await p.hand(side, this.over(p, side, to[0], to[1], 0.824, GRIP), seconds, 0);
    if (!slide) await wait(0.1);
    on = false; p.carrying = null;
    p.letGo(side);
    const away = slide ? [to[0], to[1]] : [to[0] - 0.012 * m, to[1] - 0.02];
    p.hand(side, this.over(p, side, away[0], away[1], 0.862, OPEN), 0.2, 0.012).then((mine) => mine && p.goHome(side, 0.55));
    if (slide) await this.glide(load, into, amount, slide);
    else { const end = this.chips.piles.get(into).at, here = load.m.at.clone(); await tween(0.12, (k) => { load.m.at.lerpVectors(here, end, k); this.chips.dirty = true; }); this.join(load.id, into, amount); }
  }

  /** hand pose with the fingertips over a point of the table, in seat space */
  over(p, side, x, z, y, extra) {
    const m = side === 'L' ? -1 : 1;
    return { at: V(x - 0.021 * m, y, z - p.grip), aim: V(x - 0.013 * m, y - 0.024, z), roll: -4 * m, ...extra };
  }

  /** puts chips from the own stack in front of the line; everything goes with both hands */
  async push(who, amount, all) {
    const { stack: s, bet: b } = place(who), e = this.at(who, ...b), total = this.chips.piles.get('stack-' + who).amount;
    await this.people[who].ready(...(amount >= total ? ['R', 'L'] : ['R']));
    wait((all ? 1.1 : 0.95) / this.quick).then(() => this.sound.play(all ? 'chips_allin' : ['chips_bet_1', 'chips_bet_2'], e.x, e.z, all ? 0.95 : 0.7));
    if (this.recorded) { const whole = amount >= total; await this.pushFilm(who, 'stack-' + who, amount, whole ? s : [s[0], s[1] + 0.055], b, { both: whole, into: 'bet-' + who }); await wait(0.12); return; }
    // a part of the stack is taken from its front edge
    await this.carry(who, 'stack-' + who, amount, amount >= total ? s : [s[0], s[1] + 0.055], b, { seconds: all ? 0.72 : 0.55, into: 'bet-' + who });
    await wait(0.12);
  }

  /** the same with a recorded movement: one hand for a part of the stack, both hands for all of it */
  async pushFilm(who, pile, amount, a, b, { both = false, into, slide = 0, rate = (0.94 + Math.random() * 0.14) * this.quick } = {}) {
    const p = this.people[who], gap = both ? 0.05 : 0, films = [];
    await p.ready(...(both ? ['R', 'L'] : ['R']));
    for (const [side, m] of both ? [['R', -1], ['L', 1]] : [['R', -1]]) films.push(p.film(side, 'push', [{ f: 13, to: [a[0] + gap * m, a[1]] }, { f: 26, to: [b[0] + gap * m, b[1]] }], { from: 1, till: 34, rate, blend: 0.4 }));
    // fingers lie on the chips under them and never go through; the edge of a chip is a short slope, so no finger jumps
    this.ground(p, [pile]);
    const f = films[0];
    f.done.then((mine) => mine && this.ground(p, []));
    for (const [i, side] of (both ? ['R', 'L'] : ['R']).entries()) films[i].done.then((mine) => mine && p.goHome(side, 0.6));
    await wait(f.until(12.5));
    const start = this.at(who, ...a), all = this.chips.piles.get(pile).amount, load = this.take(pile, amount, start.x, start.z), g0 = f.now().grip;
    this.ground(p, amount < all ? [pile, load.id] : [load.id]);
    this.sound.play(['chips_bet_1', 'chips_bet_2'], start.x, start.z, 0.3);
    const follow = () => { const g = f.now().grip; load.m.at.copy(this.at(who, a[0] + g.x - g0.x, a[1] + g.z - g0.z)); this.chips.dirty = true; };
    follow.side = 'R'; p.carrying = follow;
    await wait(f.until(slide ? 23 : 26));
    if (p.carrying === follow) p.carrying = null;
    if (slide) { await this.glide(load, into, amount, slide); return; }
    const end = this.chips.piles.get(into).at, here = load.m.at.clone();
    await tween(0.14, (k) => { load.m.at.lerpVectors(here, end, k); this.chips.dirty = true; }, ease.out);
    this.join(load.id, into, amount);
  }

  /** the ground under the fingers of a person: the table and these piles; columns are read once, their places all the time */
  ground(p, ids) {
    const flat = (p.flat ||= p.floor), piles = ids.map((id) => this.chips.feel(id));
    p.floor = piles.length ? (x, z) => { let y = flat(x, z); for (const q of piles) for (const o of q.columns) y = Math.max(y, TOP + o.h * Math.min(1, Math.max(0, (o.r + 0.007 - Math.hypot(x - q.at.x - o.x, z - q.at.z - o.z)) / 0.013))); return y; } : flat;
  }

  /** both hands reach around a pile and draw it in */
  async rakeFilm(who, pile, amount, a, b, into, sides = ['R', 'L']) {
    const p = this.people[who];
    await p.ready(...sides);
    const films = sides.map((side) => p.film(side, 'rake', [{ f: 7, to: a }, { f: 26, to: b }, { f: 47, to: [b[0] + (side === 'R' ? -0.05 : 0.05), b[1] - 0.03] }], { from: 1, till: 27, rate: (side === 'R' ? 0.95 : 0.93) * this.quick, blend: 0.45 })), f = films[0];
    films.forEach((x, i) => { x.run(38, 3.2); x.run(45, 1.1); x.done.then((mine) => mine && p.goHome(sides[i], 0.6)); });
    await wait(f.until(7.5));
    if (!pile) return;
    const load = this.take(pile, amount, 0, 0), g0 = f.now().grip, start = this.chips.piles.get(pile).at.clone(), s = this.seat(who, start);
    const follow = () => { const g = f.now().grip; load.m.at.copy(this.at(who, s.x + g.x - g0.x, s.z + g.z - g0.z)); this.chips.dirty = true; };
    follow(); follow.side = 'R'; p.carrying = follow;
    await wait(f.until(26));
    if (p.carrying === follow) p.carrying = null;
    const end = this.chips.piles.get(into).at, here = load.m.at.clone();
    await tween(0.2, (k) => { load.m.at.lerpVectors(here, end, k); this.chips.dirty = true; }, ease.out);
    this.join(load.id, into, amount);
    if (!this.live) await f.done;
  }

  /** everybody pushes their own bet towards the middle, the croupier squares the pot */
  async gather() {
    const bets = ALL.filter((w) => this.chips.piles.get('bet-' + w).amount > 0);
    if (!bets.length) return;
    const pot = V(POT[0], TOP, POT[1]), d = this.people.dealer;
    this.watch('dealer', pot, 2);
    await Promise.all(bets.map((w, i) => wait(i * 0.09).then(() => this.people[w].ready('R')).then(() => {
      const b = place(w).bet, t = this.seat(w, pot), dx = t.x - b[0], dz = t.z - b[1], l = Math.hypot(dx, dz) || 1, step = Math.min(0.075, l * 0.4);
      wait(0.75).then(() => this.sound.play(['chips_pot_1', 'chips_pot_2'], POT[0], POT[1], 0.4, 0.2));
      if (this.recorded) return this.pushFilm(w, 'bet-' + w, this.chips.piles.get('bet-' + w).amount, b, [b[0] + (dx / l) * step, b[1] + (dz / l) * step], { into: 'pot', slide: 0.5, rate: 1.15 });
      return this.carry(w, 'bet-' + w, this.chips.piles.get('bet-' + w).amount, b, [b[0] + (dx / l) * step, b[1] + (dz / l) * step], { seconds: 0.3, into: 'pot', slide: 0.5, haste: 0.9 });
    })));
    const c = this.seat('dealer', pot);
    if (this.recorded) {
      this.ground(d, ['pot']);
      const f = d.film('R', 'push', [{ f: 13, to: [c.x, c.z - 0.012] }, { f: 26, to: [c.x, c.z + 0.004] }], { from: 1, till: 32, rate: 1.2, blend: 0.4 });
      f.done.then((mine) => { if (mine) { this.ground(d, []); d.goHome('R', 0.55); } });
      await f.done;
      return;
    }
    await d.hand('R', this.over(d, 'R', c.x, c.z, 0.858, OPEN), 0.4, 0.045);
    d.hold('R', this.chips.feel('pot'));
    await d.hand('R', this.over(d, 'R', c.x, c.z, 0.838, GRIP), 0.2, 0);
    await wait(0.12);
    d.letGo('R');
    d.hand('R', this.over(d, 'R', c.x, c.z - 0.02, 0.87, OPEN), 0.2, 0.01).then((mine) => mine && d.goHome('R', 0.5));
  }

  /**
   * The right hand takes both cards at their edge, lifts them and turns their faces to the player.
   * Gives { film, turn(angle), drop() }: 0 is face down on the table, 90 upright, 180 face up.
   */
  async lift(who, { rate = 1, top = 72, till = 40, unless = null } = {}) {
    const p = this.people[who], cards = this.hole[who], spots = place(who).cards, edge = [spots[1][0] - 0.026, spots[1][1] - 0.012];
    await p.ready('R');
    if (unless?.()) return null; // the hand was needed for a move meanwhile
    const f = p.film('R', 'peek', [{ f: 14, to: edge }, { f: 40, to: [edge[0] - 0.012, edge[1] + 0.012] }], { from: 1, till, rate, blend: 0.4, stay: true });
    await wait(f.until(17));
    if (unless && (f.over || this.hole[who] !== cards)) { f.stay = false; f.done.then((mine) => mine && p.goHome('R', 0.5)); return null; }
    const g0 = f.now().grip, axis = V(1, 0, 0).applyQuaternion(p.root.getWorldQuaternion(new THREE.Quaternion())), q = new THREE.Quaternion();
    const base = cards.map((c) => ({ at: c.position.clone(), turn: c.quaternion.clone(), off: c.position.clone().sub(this.at(who, g0.x, g0.z)).setY(0) }));
    const held = { film: f, angle: null };
    const follow = () => {
      if (this.hole[who] !== cards) return; // the croupier has taken them back
      const now = p.films.R; if (now) held.film = now;
      const g = held.film.now().grip, k = Math.min(1, Math.max(0, (held.film.frame - 17) / 19)), a = held.angle === null ? top * k * k * (3 - 2 * k) : held.angle, at = this.at(who, g.x, g.z);
      q.setFromAxisAngle(axis, (a * Math.PI) / 180);
      const low = 0.0445 * Math.sin((a * Math.PI) / 180);
      base.forEach((b, i) => { const o = b.off.clone().applyQuaternion(q); cards[i].position.set(at.x + o.x, Math.max(b.at.y + low, b.at.y + (g.y - g0.y) * 0.85 + o.y), at.z + o.z); cards[i].quaternion.copy(q).multiply(b.turn); });
    };
    follow.side = 'R'; p.carrying = follow;
    held.drop = (back) => { if (p.carrying === follow) p.carrying = null; if (back && this.hole[who] === cards) base.forEach((b, i) => { cards[i].position.copy(b.at); cards[i].quaternion.copy(b.turn); }); };
    return held;
  }

  async peekFilm(who, seconds) {
    const me = who === 'you', p = this.people[who], spots = place(who).cards, here = this.at(who, ...spots[0]);
    if (!me) { this.watch(who, here, seconds + 2.4); p.leanTo(0.05, 0.5); }
    const h = await this.lift(who, { rate: (me ? 1.25 : 1 + Math.random() * 0.2) * this.quick, top: me ? 112 : 80, unless: () => this.moving?.has(who) });
    if (!h) { if (!me) p.leanTo(0, 0.5); return; }
    const f = h.film;
    this.sound.flex(here.x, here.z);
    // the eyes stay on the cards while the hand never stands quite still
    f.run(37.5, 0.12 + 2.5 / 24 / Math.max(0.6, seconds));
    const back = f.run(14, 1.5 * this.quick);
    f.run(4, 1.2);
    await back;
    h.drop(true);
    this.sound.snap(here.x, here.z);
    f.stay = false;
    if (!me) p.leanTo(0, 0.5);
    f.done.then((mine) => mine && p.goHome('R', 0.55));
    await wait(0.2);
  }

  async peek(who, seconds = 1.5) {
    if (this.recorded) { await this.peekFilm(who, seconds); return; }
    const p = this.people[who], cards = this.hole[who], c = place(who).cards[0][0] - 0.0235, here = this.at(who, c, -0.4);
    const cup = { curl: [26, 32, 44, 52], thumb: 8, spread: 0.1 }, root = p.root;
    const hands = [p.hand('L', { at: V(c + 0.116, 0.797, -0.527), aim: V(c + 0.08, 0.774, -0.4), roll: 4, ...cup }, 0.45), p.hand('R', { at: V(c - 0.116, 0.797, -0.527), aim: V(c - 0.08, 0.774, -0.4), roll: -4, ...cup }, 0.45)];
    let up = 0;
    const pinch = (m) => ({ tips: (i, _f, _s, r) => (i > 2 ? null : root.localToWorld(i ? V(c + m * (i === 1 ? 0.044 : 0.058), TOP + 0.0016 + r, -0.372 - (i === 1 ? 0 : 0.012)) : V(c + m * 0.05, TOP + 0.002 + r * 0.4 + up * 0.011, -0.4345 + up * 0.012))) });
    wait(0.28).then(() => { p.hold('L', pinch(1)); p.hold('R', pinch(-1)); });
    if (who !== 'you') { this.watch(who, here, seconds + 1); p.leanTo(0.07, 0.4); }
    await Promise.all(hands);
    await wait(0.08);
    this.sound.flex(here.x, here.z);
    const max = who === 'you' ? 1 : 0.62;
    await tween(0.42, (k) => { up = k * max; cards.forEach((q, i) => q.bend(max * k * (i ? 0.95 : 1))); });
    await wait(seconds);
    await tween(0.22, (k) => { up = max * (1 - k); cards.forEach((q) => q.bend(max * (1 - k))); }, ease.in);
    p.letGo('L'); p.letGo('R');
    this.sound.snap(here.x, here.z);
    if (who !== 'you') p.leanTo(0, 0.5);
    p.goHome('L', 0.5);
    p.goHome('R', 0.5);
  }

  /** three fingertips lie on a card and the thumb is at its edge */
  onCard(c, wide = 0) {
    return { tips: (i, forward, side, r) => {
      if (i === 4) return null;
      const [x, z, y] = i ? [(i - 2) * 0.0165 + wide, 0.014 - (i === 3 ? 0.006 : 0), 0.0008] : [-0.037, -0.016, 0];
      return c.position.clone().addScaledVector(side, x).addScaledVector(forward, z).setY(c.position.y + y + r);
    } };
  }

  /**
   * The croupier's hand moves a card with its fingertips and lets it go; the card slides on by itself.
   * `step`: how far the hand goes along, `flip`: the card turns over after it was let go.
   */
  async send(c, to, { step = 0.1, seconds = 0.14, slide = 0.34, yaw = null, flip = null, lift = 0.003, pace = 34 } = {}) {
    const d = this.people.dealer, from = V(DECK[0], 0, DECK[1]), dir = this.seat('dealer', to).sub(from).setY(0), l = dir.length() || 1, go = Math.min(step, l * 0.7), held = V(0, 0, 0), first = c.position.y;
    dir.normalize();
    d.hold('R', this.onCard(c));
    const start = d.held('R', V(0, 0, 0)).setY(0), off = c.position.clone().setY(0).sub(start);
    let on = true;
    const follow = () => {
      if (!on) return;
      d.held('R', held); c.position.x = held.x + off.x; c.position.z = held.z + off.z;
      const gone = Math.hypot(c.position.x - this.deckAt.x, c.position.z - this.deckAt.z);
      c.position.y = Math.max(TOP + 0.0012, first - Math.max(0, gone - 0.05) * 0.5);
    };
    follow.side = 'R'; d.carrying = follow;
    this.sound.play(['card_deal_1', 'card_deal_2'], this.deckAt.x, this.deckAt.z, 0.5);
    await d.hand('R', { ...this.over(d, 'R', from.x + dir.x * go, from.z + dir.z * go, 0.826, FLAT), pace }, seconds, step > 0.15 ? 0.02 : 0);
    on = false; d.carrying = null; d.letGo('R');
    d.hand('R', { ...this.over(d, 'R', DECK[0], DECK[1], 0.838, PINCH), pace: 26 }, 0.15, 0.012);
    return this.slide(c, to, slide, { yaw, flip, lift });
  }

  /**
   * One card from the deck with a recorded movement: the fingers draw it, lay it down and come back for the next one.
   * `go`: how far the hand carries it; the rest of the way the card slides alone. `more`: cards that lie on it and go along,
   * `lay`: what happens to all of them when the hand lets go, instead of sliding; `early`: the answer does not wait for the hand.
   */
  async dealFilm(c, to, { go = 0.2, rate = 1.6, slide = 0.4, yaw = null, flip = null, lift = 0.003, first = false, from: start = first ? 20 : 22, more = [], lay: put = null, early = false, till = 40 } = {}) {
    const d = this.people.dealer, t = this.seat('dealer', to), dx = t.x - DECK[0], dz = t.z - DECK[1], l = Math.hypot(dx, dz) || 1, far = Math.min(go, l), turn = Math.atan2(dx, dz) * 0.45;
    const edge = [DECK[0] - 0.016, DECK[1] + 0.012], lay = [edge[0] + (dx / l) * far, edge[1] + (dz / l) * far];
    const f = d.film('R', 'deal', [{ f: 24, to: edge, high: 0.006 }, { f: 32, to: lay, yaw: turn }, { f: 40, to: edge, high: 0.006 }], { from: start, till, rate, blend: first ? 0.3 : 0.12 });
    await wait(f.until(24.5));
    this.sound.play(['card_deal_1', 'card_deal_2'], this.deckAt.x, this.deckAt.z, 0.5);
    const g0 = f.now().grip, from = c.position.clone(), y0 = c.rotation.y, tip = V(0, 0, 0);
    const follow = () => {
      const g = f.now().grip, k = Math.min(1, Math.max(0, (f.frame - 24.5) / 7)), q = this.at('dealer', DECK[0] + g.x - g0.x, DECK[1] + g.z - g0.z), index = d.palms.R.digits[1];
      tip.copy(index.pts[2]).applyMatrix4(d.palms.R.root.matrixWorld);
      c.position.set(q.x, from.y + (Math.max(TOP + 0.0012, tip.y - index.r - 0.001) - from.y) * Math.min(1, k * 3), q.z);
      c.rotation.y = y0 + turn * k;
      more.forEach((q, i) => { q.position.copy(c.position).setY(c.position.y + (i + 1) * 0.0008); q.rotation.copy(c.rotation); });
    };
    follow.side = 'R'; d.carrying = follow;
    await wait(f.until(31.6));
    if (d.carrying === follow) d.carrying = null;
    const there = put ? put() : this.slide(c, to, slide, { yaw, flip, lift, curve: ease.out }); // the hand does not wait for the card
    await (early ? there : f.done);
  }

  // ---- the croupier ----
  holdDeck() {
    const d = this.people.dealer;
    // a recorded hand comes to the deck by itself
    return Promise.all([
      d.hand('L', { at: V(DECK[0] + 0.108, 0.794, DECK[1] - 0.105), aim: V(DECK[0] + 0.03, 0.772, DECK[1] + 0.015), roll: 14, curl: [24, 28, 34, 40], thumb: 16, spread: 0.1 }, 0.42),
      this.recorded ? null : d.hand('R', this.over(d, 'R', DECK[0], DECK[1], 0.838, PINCH), 0.42)
    ]);
  }

  rest() { const d = this.people.dealer; d.goHome('L', 0.55); d.goHome('R', 0.55); }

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
      const yaw = w === 'you' ? 0 : Math.PI + this.people[w].yawOfSeat();
      const end = { yaw: Math.atan2(Math.sin(yaw - this.deckYaw), Math.cos(yaw - this.deckYaw)) + this.deckYaw + (i ? -0.07 : 0.06) };
      if (this.recorded) await this.dealFilm(c, to, { ...end, go: 0.17, first: !i && w === order[0] }); else { this.send(c, to, end); await wait(0.29); }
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
      const to = V(BOARD.x + this.board.length * BOARD.step, TOP, BOARD.z), c = this.fromDeck(code);
      this.board.push(c);
      this.watch('dealer', to, 0.9);
      for (const w of this.others) this.watch(w, to, 1 + Math.random() * 0.8);
      wait(0.62).then(() => this.sound.play(['card_board_1', 'card_board_2'], to.x, to.z, 0.7));
      // the hand carries the card most of the way, then it turns over and slides into its place
      if (this.recorded) await this.dealFilm(c, to, { go: 0.3, rate: 1.05, slide: 0.4, flip: 0, lift: 0.03, yaw: (Math.random() - 0.5) * 0.03, first: code === cards[0] });
      else await this.send(c, to, { step: 0.24, seconds: 0.36, slide: 0.36, flip: 0, lift: 0.03, yaw: (Math.random() - 0.5) * 0.03, pace: 22 });
      await wait(0.2);
    }
    this.rest();
    await wait(0.2);
  }

  /** the croupier takes all cards back */
  async clear({ lead = 0.35, gap = 0.025, seconds = 0.45 } = {}) {
    const all = [...this.board, ...ALL.flatMap((w) => this.hole[w])];
    this.hole = Object.fromEntries(ALL.map((w) => [w, []]));
    this.board = [];
    if (!all.length) return;
    const d = this.people.dealer, c = this.seat('dealer', V(-0.02, TOP, 0));
    if (this.recorded) this.rakeFilm('dealer', null, 0, [c.x * 0.85, -0.3], [DECK[0] - 0.03, DECK[1] + 0.02], null, ['R']);
    else d.hand('R', { at: V(c.x - 0.1, 0.81, -0.36), aim: V(c.x - 0.16, 0.772, -0.2), roll: -8, ...FLAT }, 0.5, 0.04).then(() => d.hand('R', this.over(d, 'R', DECK[0] - 0.02, DECK[1], 0.806, GRIP), 0.55, 0.01)).then((mine) => mine && d.goHome('R', 0.5));
    this.sound.play('card_shuffle', this.deckAt.x, this.deckAt.z, 0.5, 0.75);
    await wait(lead);
    await Promise.all(all.map((q, i) => wait(i * gap).then(() => this.slide(q, this.deckAt.clone().setY(TOP + 0.017), seconds, { flip: Math.PI, yaw: this.deckYaw })).then(() => this.recycle(q))));
  }

  async show(who, codes) {
    const p = this.people[who], cards = this.hole[who], c = place(who).cards[0][0] - 0.0235, mid = this.at(who, ...place(who).show);
    if (this.recorded) {
      cards.forEach((q, i) => q.set(codes[i]));
      const h = await this.lift(who, { rate: 1.5 * this.quick, top: 80, till: 34 });
      await wait(h.film.until(33.5));
      const g = h.film.now().grip, s = place(who).show, start = h.angle = 80 * 0.97;
      // the same hand lays them open on the table
      const f = p.film('R', 'deal', [{ f: 28, to: [g.x, g.z], high: 0.05 }, { f: 33, to: [s[0] - 0.05, s[1] - 0.02] }, { f: 40, to: [s[0] - 0.09, s[1] - 0.08] }], { from: 28, till: 38, rate: 0.62, blend: 0.2 });
      const time = f.until(32.5);
      this.sound.play(['card_board_1', 'card_board_2'], mid.x, mid.z, 0.8, time);
      await tween(time, (k) => { h.angle = start + (180 - start) * k; }, ease.line);
      h.drop();
      f.done.then((mine) => mine && p.goHome('R', 0.55));
      const flat = new THREE.Quaternion();
      await Promise.all(cards.map((q, i) => { const a = q.position.clone(), b = V(mid.x + (i ? 0.036 : -0.036), TOP, mid.z), t = q.quaternion.clone(); return tween(0.3, (k) => { q.position.lerpVectors(a, b, k); q.quaternion.copy(t).slerp(flat, k); }, ease.out).then(() => q.rotation.set(0, 0, 0)); }));
      return;
    }
    await p.hand('R', { at: V(c - 0.045, 0.8, -0.535), aim: V(c, 0.765, -0.385), roll: -6, ...FLAT }, 0.32);
    cards.forEach((q, i) => q.set(codes[i]));
    this.sound.play(['card_board_1', 'card_board_2'], mid.x, mid.z, 0.8, 0.28);
    p.hand('R', { at: V(-0.045, 0.804, -0.44), aim: V(0, 0.768, -0.29), ...FLAT }, 0.42, 0.035).then((mine) => mine && p.goHome('R', 0.55));
    // every hand is turned so that you can read it
    await Promise.all(cards.map((q, i) => this.slide(q, V(mid.x + (i ? 0.036 : -0.036), TOP, mid.z), 0.46, { flip: 0, yaw: 0 })));
  }

  /** cards whose faces everybody can see: the shared ones and those shown at the end */
  open() { return [...this.board, ...ALL.flatMap((w) => (this.shown.has(w) ? this.hole[w] : []))]; }

  /** you stand up and step back from the table; the others say goodbye */
  goodbye() {
    this.actor = null;
    this.left = true;
    this.shine?.best([]);
    this.people.you.place.visible = false;
    this.cam.shot('odejscie');
    const { dealer } = this.people;
    dealer.mood = { smile: 1, frown: 0, browUp: 0.2 };
    this.others.forEach((w, i) => {
      this.watch(w, V(0, 1.7, 1.75), 9);
      wait(0.7 + i * 0.45).then(() => { const p = this.people[w]; if (p) gesture(p, i % 2 ? 'thanks' : 'hello', false, { clap: () => {}, tap: () => {} }).catch(() => {}); });
    });
    this.watch('dealer', V(0, 1.7, 1.75), 9);
  }

  /** golden sparks: over the chips of the winner, for your own win a little nearer to the middle of the table */
  celebrate(win) {
    if (!this.shine || !win) return;
    const p = this.at(win.who, ...place(win.who).bet);
    if (win.who === 'you') p.set(0, p.y, p.z * 0.6);
    this.shine.burst(p, win.who === 'you' ? 1 : 0.4);
  }

  sync(e) { if (e.stacks) for (const w of ALL) this.chips.set('stack-' + w, e.stacks[w]); }

  async play(e) {
    switch (e.type) {
      case 'seats': this.seated(e.seated); this.sync(e); break;
      case 'leave': await this.leave(e); break;
      case 'join': await this.arrive(e); break;
      case 'hand': {
        this.actor = null;
        this.folded = new Set();
        this.shown.clear();
        this.shine?.winning(null);
        for (const w of this.others) this.people[w].mood = { smile: 0, frown: 0, browUp: 0 };
        this.cam.shot('gracz');
        this.say(e.handNo === 1 ? 'welcome' : 'next_hand');
        await this.clear();
        for (const n of [...ALL.map((w) => 'bet-' + w), 'pot']) this.chips.set(n, 0);
        this.sync(e);
        break;
      }
      case 'rebuy': this.chips.set('stack-' + e.who, e.stacks[e.who]); break;
      case 'blind': { const b = this.at(e.who, ...place(e.who).bet); this.sound.play(['chips_bet_1', 'chips_bet_2'], b.x, b.z, 0.45, 0.9); await this.push(e.who, e.amount, false); break; }
      case 'deal':
        this.cam.shot('caly');
        await this.deal(e.you, e.order);
        this.others.forEach((w) => { wait(0.2 + Math.random() * 2.4).then(() => this.peek(w, 0.7 + Math.random() * 0.8)); });
        await this.look();
        break;
      case 'turn':
        this.actor = e.who;
        this.cam.shot(this.shotOf(e.who));
        break;
      case 'think': {
        const n = Math.random(), p = this.people[e.who];
        p.mood = { smile: 0, frown: n < 0.5 ? 0.45 : 0, browUp: n >= 0.5 ? 0.4 : 0 };
        this.watch(e.who, n < 0.4 && this.board.length ? V(0, TOP, BOARD.z) : n < 0.75 ? this.at(e.who, ...place(e.who).stack) : this.cam.position(), e.ms / 1000);
        this.watch('dealer', this.eyes(e.who), e.ms / 1000 + 0.6);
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
        await Promise.all(Object.keys(e.hands).map((w, i) => wait(i * 0.3).then(() => this.show(w, e.hands[w])).then(() => { this.shown.add(w); e.shown?.(w); })));
        this.best = e.best || null;
        await wait(1.4);
        break;
      case 'award':
        if (this.shown.size && this.best) this.shine?.winning([...new Set(e.winners.flatMap((w) => this.best[w]?.cards || []))]);
        await this.award(e);
        break;
      default: break;
    }
  }

  /** somebody shows a reaction; the others look there for a moment. It never holds up the game. */
  react(who, key) {
    const p = this.people[who];
    if (!p) return Promise.resolve();
    const at = this.at(who, 0, -0.45), eyes = this.eyes(who);
    if (who !== 'you') this.watch(who, this.actor && this.actor !== who && Math.random() < 0.4 ? this.eyes(this.actor) : this.cam.position(), 2.2);
    for (const w of this.others) if (w !== who && this.time >= this.until[w] && Math.random() < 0.7) this.watch(w, eyes, 1.2 + Math.random());
    return gesture(p, key, who === 'you', { clap: () => this.sound.clap(at.x, at.z), tap: () => this.sound.burst(900, 1.4, 0.035, 0.1, at.x, at.z, 0.001) });
  }

  /** what lies on the table and must not be pushed around: [x, z, radius] */
  things(without) {
    const cards = [...this.board, ...ALL.flatMap((w) => this.hole[w])].map((c) => [c.position.x, c.position.z, 0.05]);
    const piles = [...this.chips.piles.values()].filter((p) => p.amount > 0).map((p) => [p.at.x, p.at.z, 0.05]);
    return [...cards, ...piles, ...this.gifts.all.filter((g) => g !== without).map((g) => [g.position.x, g.position.z, g.userData.round]), [this.deckAt.x, this.deckAt.z, 0.06], [0.315, -0.53, 0.13]];
  }

  /** chips between the lap and the place on the table: `up` brings them, otherwise the hand takes them away */
  async purse(p, who, amount, up) {
    const pile = 'stack-' + who, [x, z] = place(who).stack, id = 'move-' + (this.moves += 1), beside = 0.072, high = 0.034;
    const put = (at, rise, open) => { const q = V(x - beside, TOP + high + rise, at - 0.085); return { R: { at: q, aim: q.clone().add(V(0.05, -0.006, 0.125)), roll: -66, tip: 0, curl: open ? [20, 22, 26, 31] : [35, 38, 42, 47], thumb: open ? 8 : 24, spread: 0.15, pace: 20 } }; };
    const m = new Move(p, ['R']), me = p.palms.R.group.position, spot = this.at(who, x, z);
    let load = null;
    const follow = () => { if (!load) return; const c = this.at(who, me.x + beside, me.z + 0.085); load.at.set(c.x, Math.max(me.z > -0.85 && me.z < -0.6 ? 0.812 : me.z >= -0.6 ? TOP : 0, me.y - high), c.z); this.chips.dirty = true; };
    if (up) { load = this.chips.pile(id, spot.x, spot.z); this.chips.set(id, amount); follow(); p.keep = follow; }
    let ok = await m.to(put(z, 0.05, !up), up ? 0.6 : 0.45, 0.04) && await m.to(put(z, 0, !up), 0.2, 0);
    if (ok) await p.settle('R', 0.008);
    this.sound.play(['chips_bet_1', 'chips_bet_2'], spot.x, spot.z, 0.6);
    if (up) {
      p.keep = null;
      const a = load.at.clone();
      await tween(0.12, (k) => { load.at.lerpVectors(a, spot, k); this.chips.dirty = true; });
      this.join(id, pile, amount);
      if (ok && m.on) await m.to(put(z, 0.03, true), 0.16, 0);
      m.home(0.6);
      return;
    }
    if (ok) ok = await m.to(put(z, 0, false), 0.16, 0);
    load = this.chips.pile(id, spot.x, spot.z); this.chips.set(id, amount); this.chips.set(pile, 0); load.at.y = TOP;
    if (ok) { p.keep = follow; await m.to(put(z - 0.1, 0.05, false), 0.35, 0.02); m.home(0.7); await wait(1); }
    p.keep = null;
    this.chips.drop(id);
  }

  /** who sits where when the game begins; everybody else waits outside */
  seated(map) {
    for (const p of Object.values(this.cast)) p.walker.place.visible = false;
    for (const w of OTHERS) {
      const p = this.people[w] = map[w] ? this.cast[map[w]] : null;
      this.chairs[w]?.put(p ? 0 : 0.14, p ? 0 : 0.22);
      if (p) p.walker.sit(this.seats[w]);
      this.chips.set('stack-' + w, p ? 500 : 0);
    }
  }

  /** somebody takes their chips, gets up and walks out behind the others; the game goes on as soon as they have left the chair */
  async leave({ who, amount, up }) {
    const p = this.people[who], w = p.walker, seat = this.seats[who], chair = this.chairs[who];
    if (!this.live) { this.actor = null; this.cam.shot(who); }
    await wait(0.4); // a farewell first
    for (let t = 0; t < 4 && (p.films.R || p.films.L || p.carrying || !p.resting('R') || !p.resting('L')); t += 0.2) await wait(0.2);
    this.watch('dealer', this.eyes(who), 3);
    for (const o of this.others) if (o !== who) this.watch(o, this.eyes(who), 2 + Math.random() * 1.5);
    this.until[who] = this.time + 9;
    p.look.set(0, 1.1, 0.9);
    p.mood = { smile: amount > 500 ? 1.4 : amount ? 0.5 : 0, frown: amount ? 0 : 0.6, browUp: 0 };
    if (amount > 0) { p.look.set(-0.2, 0.75, -0.4); await this.purse(p, who, amount, false); }
    this.gifts.clear(who);
    this.people[who] = null;
    if (up) up();
    this.chips.set('stack-' + who, 0);
    this.sound.chair?.(seat.x, seat.z);
    await w.rise(seat, chair);
    const all = w.way(who, seat).getLength();
    p.away = w.walk(who, seat, 0, all, { step: (x, z) => this.sound.step?.(x, z) }).then(() => { w.free(false); w.place.visible = false; p.away = null; this.gone?.(p.guest); });
    wait(1.7).then(() => { if (!this.people[who]) chair.move(0.14, 0.22, 0.9); });
    await wait(1.3);
  }

  /** a newcomer walks in, sits down and puts chips on the table */
  async arrive({ who, guest, amount }) {
    const p = this.cast[guest], w = p.walker, seat = this.seats[who], chair = this.chairs[who];
    if (!this.live) this.actor = null;
    if (p.away) await p.away;
    if (!this.live) this.cam.shot(who);
    for (const s of ['L', 'R']) p.hands[s].token = {};
    p.keep = null; p.carrying = null;
    p.mood = { smile: 1, frown: 0, browUp: 0.3 };
    const far = Math.min(2.7, w.way(who, seat).getLength());
    wait(1.0).then(() => chair.move(0.36, 0, 0.8));
    const come = w.walk(who, seat, far, 0, { speed: 1.12 * this.quick, eyes: this.eyes('dealer'), step: (x, z) => this.sound.step?.(x, z) });
    w.place.visible = true;
    this.watch('dealer', this.at(who, 0, -0.95, 1.5), 3);
    for (const o of this.others) this.watch(o, this.at(who, 0, -0.95, 1.5), 2.2 + Math.random());
    await come;
    this.sound.chair?.(seat.x, seat.z);
    await w.rise(seat, chair, true);
    this.people[who] = p;
    this.until[who] = 0;
    if (amount > 0) await this.purse(p, who, amount, true);
  }

  /** a gift: the giver puts it on the table and pushes it over to the other one. The game goes on meanwhile. */
  async give(from, to, key) {
    const p = this.people[from], taker = this.people[to], here = () => this.people[from] === p && this.people[to] === taker && !this.going?.[from] && !this.going?.[to], free = () => here() && !p.keep && !p.films.R && !p.carrying && p.resting('R');
    if (!p || !taker) return;
    for (let t = 0; t < 6 && here() && !free(); t += 0.25) await wait(0.25);
    if (!here()) return; // one of them has left
    const mine = from === 'you' || to === 'you', before = this.cam.name(), g = this.gifts.add(key, to), end = this.at(to, ...g.userData.to), [beside, high] = HOLD[key], turn = this.people[to].yawOfSeat() + Math.PI;
    if (mine && before !== 'karty' && !(this.live && this.actor === 'you')) this.cam.shot('caly'); // not while you have to decide
    g.rotation.y = p.yawOfSeat(); g.visible = false;
    const flat = high < 0.03, put = (z, up) => { const at = V(-0.06 - beside - (flat ? 0.012 : 0.02), TOP + high + up, z - 0.085); return { R: { at, aim: at.clone().add(V(0.035, flat ? -0.012 : -0.004, 0.13)), roll: flat ? -28 : -78, tip: 0, curl: flat ? [16, 18, 22, 26] : [34, 37, 41, 46], thumb: flat ? 30 : 24, spread: 0.15, pace: 20 } }; };
    if (free()) {
      const m = new Move(p, ['R']), me = p.palms.R.group.position, q = V(0, 0, 0);
      if (from === 'you') p.upright = false;
      const follow = p.keep = () => { q.set(me.x + beside + (flat ? 0.012 : 0.02) + 0.008, 0, me.z + 0.085); g.position.copy(this.at(from, q.x, q.z, Math.max(q.z > -0.76 && q.z < -0.56 ? 0.815 : q.z >= -0.56 ? TOP : 0, me.y - high))); g.visible = true; };
      const ok = await m.to(put(-0.42, 0.05), 0.5, 0.05) && await m.to(put(-0.42, 0), 0.22, 0) && await p.settle('R', 0.008).then(() => m.on);
      if (ok) { this.sound.touch(key, g.position.x, g.position.z, 0.7); await m.hold(0.1); if (m.on) await m.to(put(-0.33, 0), 0.24, 0, ease.in); }
      if (p.keep === follow) p.keep = null;
      m.home(0.6);
    }
    // a hand that was needed elsewhere leaves the gift at the edge of the table
    const local = this.seat(from, g.position);
    if (!g.visible || local.z < -0.52) { const a = g.visible ? g.position.clone() : this.at(from, -0.06, -0.66, 0.82), b = this.at(from, -0.06, -0.45); g.visible = true; await tween(0.35, (k) => { g.position.lerpVectors(a, b, k); g.position.y = Math.max(g.position.y, k < 0.6 ? 0.815 : TOP); }); }
    const start = g.position.clone(), way = this.gifts.way(start, end, g.userData.round, this.things(g)), long = way.getLength(), seconds = 0.5 + long * 1.05, y0 = g.rotation.y, spin = Math.atan2(Math.sin(turn - y0), Math.cos(turn - y0));
    this.watch(to, start, seconds * 0.6);
    for (const w of [...this.others, 'dealer']) if (w !== to && w !== from && this.time >= this.until[w] && Math.random() < 0.7) this.watch(w, end, seconds + 0.6);
    if (from !== 'you') this.watch(from, this.eyes(to), seconds + 1.2);
    this.sound.slide(seconds, start.x, start.z);
    await tween(seconds, (k) => { if (g.userData.gone) return; way.getPointAt(Math.min(1, k), g.position); g.position.y = TOP + Math.max(0, start.y - TOP) * Math.max(0, 1 - k * 8); g.rotation.y = y0 + spin * k; }, (k) => 1 - (1 - k) ** 2.1);
    this.sound.touch(key, end.x, end.z, 0.35);
    if (to !== 'you') { this.watch(to, this.eyes(from), 2); if (this.people[to]) this.people[to].mood = { smile: 2, frown: 0, browUp: key === 'diamond' || key === 'cake' ? 1.5 : 0.5 }; }
    await wait(mine ? 0.9 : 0.2);
    if (mine && this.cam.name() === 'caly' && before !== 'caly' && before !== 'karty') this.cam.shot(this.actor && this.actor !== 'you' ? this.actor : 'gracz');
  }

  shotOf(who) { return who === 'you' ? 'gracz' : who; }

  /** the player looks at their own cards from close up */
  async look(seconds = 1.9) {
    if (this.peeking || !this.hole.you.length) return;
    this.peeking = true;
    this.cam.shot('karty');
    await wait(0.25);
    await this.peek('you', seconds);
    this.peeking = false;
    if (this.live && this.cam.name() !== 'karty') return; // the game shows something else by now
    this.cam.shot(this.live && this.actor && this.people[this.actor] ? this.shotOf(this.actor) : 'gracz');
  }

  async action(e) {
    const p = this.people[e.who], me = e.who === 'you';
    if (!me) p.mood = { smile: 0, frown: 0, browUp: 0 };
    if (e.action === 'CHECK') {
      await p.ready('R');
      // two short knocks with the knuckles, beside the chips; the wrist leads and the fist stays closed
      const fist = { fist: 1, curl: [68, 72, 75, 76], thumb: 36, roll: -10, spread: 0 }, x = -0.075, turn = me ? -0.05 : 0.005, w = this.at(e.who, x + 0.02, -0.36);
      const up = { at: V(x - 0.03, 0.832, -0.485), aim: V(x + turn, 0.812, -0.345), ...fist }, down = { at: V(x - 0.03, 0.806, -0.475), aim: V(x + turn, 0.748, -0.345), ...fist };
      await p.hand('R', { ...up, pace: 20 * this.quick }, 0.36 / this.quick, 0.03);
      await p.settle('R', 0.012);
      for (let i = 0; i < 2; i += 1) {
        await p.hand('R', { ...down, pace: 40 }, 0.09, 0, ease.in);
        await wait(0.03);
        this.sound.knock(w.x, w.z, i ? 0.36 : 0.46);
        await p.hand('R', { ...up, pace: 28 }, 0.15, 0, ease.out);
      }
      p.goHome('R', 0.45);
      await wait(0.15);
    } else if (e.action === 'FOLD' && this.recorded) {
      this.folded.add(e.who);
      const cards = this.hole[e.who], s = place(e.who).cards[1], edge = [s[0] - 0.02, s[1] + 0.01], w = this.at(e.who, 0, -0.25);
      await p.ready('R');
      const f = p.film('R', 'deal', [{ f: 24, to: edge, high: -0.012 }, { f: 32, to: [edge[0] + 0.02, edge[1] + 0.13] }, { f: 40, to: [edge[0] - 0.05, edge[1] - 0.03] }], { from: 20, till: 38, rate: 1.05 * this.quick, blend: 0.35 });
      f.done.then((mine) => mine && p.goHome('R', 0.5));
      await wait(f.until(24.5));
      const g0 = f.now().grip, from = cards.map((q) => q.position.clone());
      const follow = () => { const g = f.now().grip, d = this.at(e.who, g.x, g.z).sub(this.at(e.who, g0.x, g0.z)), up = Math.sin(Math.min(1, Math.max(0, (f.frame - 24.5) / 6.5)) * Math.PI) * 0.018; cards.forEach((q, i) => q.position.set(from[i].x + d.x, from[i].y + up, from[i].z + d.z)); };
      follow.side = 'R'; p.carrying = follow;
      this.sound.play('card_fold', w.x, w.z, 0.7, 0.2);
      await wait(f.until(31));
      if (p.carrying === follow) p.carrying = null;
      await Promise.all(cards.map((q, i) => this.slide(q, V(0.4 + i * 0.012 + Math.random() * 0.03, TOP + i * 0.0006 + this.folded.size * 0.001, -0.25 + Math.random() * 0.03), 0.5 / this.quick, { yaw: q.rotation.y + 0.5 + i * 0.4, lift: 0.002, curve: ease.out })));
      if (!me) p.mood = { smile: 0, frown: 0.5, browUp: 0 };
    } else if (e.action === 'FOLD') {
      this.folded.add(e.who);
      const c = place(e.who).cards[0][0] - 0.0235, w = this.at(e.who, 0, -0.25);
      const cards = this.hole[e.who], spot = place(e.who).cards[0], held = V(0, 0, 0);
      const left = p.desk.L; // the other hand makes room
      p.hand('L', { at: left.at.clone().add(V(0.035, 0, 0)), aim: left.aim.clone().add(V(0.045, 0, 0)) }, 0.35, 0.01).then((mine) => mine && wait(0.7)).then(() => p.goHome('L', 0.6));
      await p.hand('R', this.over(p, 'R', c, spot[1], 0.83, FLAT), 0.36);
      p.hold('R', this.onCard(cards[1]));
      await wait(0.08);
      const base = p.held('R', V(0, 0, 0)), off = cards.map((q) => q.position.clone().sub(base).setY(0));
      let on = true;
      const follow = () => { if (on) { p.held('R', held); cards.forEach((q, i) => { q.position.x = held.x + off[i].x; q.position.z = held.z + off[i].z; }); } };
      follow.side = 'R'; p.carrying = follow;
      this.sound.play('card_fold', w.x, w.z, 0.7, 0.08);
      await p.hand('R', this.over(p, 'R', c + 0.02, spot[1] + 0.1, 0.83, FLAT), 0.3, 0);
      on = false; p.carrying = null; p.letGo('R');
      p.hand('R', this.over(p, 'R', c + 0.02, spot[1] + 0.09, 0.865, OPEN), 0.2, 0.01).then((mine) => mine && p.goHome('R', 0.55));
      await Promise.all(cards.map((q, i) => this.slide(q, V(0.4 + i * 0.012 + Math.random() * 0.03, TOP + i * 0.0006 + this.folded.size * 0.001, -0.25 + Math.random() * 0.03), 0.42, { yaw: q.rotation.y + 0.5 + i * 0.4, lift: 0.002 })));
      if (!me) p.mood = { smile: 0, frown: 0.5, browUp: 0 };
    } else {
      if (!me && e.allIn) p.mood = { smile: 0, frown: 0.35, browUp: 0.3 };
      const b = this.at(e.who, ...place(e.who).bet);
      for (const w of this.others) if (w !== e.who && Math.random() < 0.6) this.watch(w, b, 1.2);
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
    for (const w of this.others) this.people[w].mood = e.winners.includes(w) ? { smile: 2, frown: 0, browUp: 0.4 } : this.folded.has(w) ? { smile: 0, frown: 0, browUp: 0.2 } : { smile: 0, frown: 1.5, browUp: 0 };
    dealer.mood = { smile: 0.6, frown: 0, browUp: 0.2 };
    if (total > 150) this.say('winner');
    for (const pot of e.pots) {
      const first = pot.winners[0], centre = this.seat('dealer', V(POT[0], TOP, POT[1]));
      this.watch('dealer', this.eyes(first), 2.4);
      for (const w of this.others) this.watch(w, w === first ? this.at(w, ...place(w).bet) : this.eyes(first), 2);
      for (const w of pot.winners) {
        const to = this.seat('dealer', this.at(w, ...place(w).bet)), dx = to.x - centre.x, dz = to.z - centre.z, l = Math.hypot(dx, dz) || 1, step = Math.min(0.1, l * 0.4);
        if (this.recorded) await this.pushFilm('dealer', 'pot', pot.shares[w], [centre.x, centre.z], [centre.x + (dx / l) * step, centre.z + (dz / l) * step], { into: 'bet-' + w, slide: 0.55, rate: 1.1 });
        else await this.carry('dealer', 'pot', pot.shares[w], [centre.x, centre.z], [centre.x + (dx / l) * step, centre.z + (dz / l) * step], { seconds: 0.36, into: 'bet-' + w, slide: 0.55 });
      }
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
    const { stack: s, bet: b } = place(w);
    if (this.recorded) { await this.rakeFilm(w, 'bet-' + w, amount, b, s, 'stack-' + w); return; }
    await this.carry(w, 'bet-' + w, amount, b, s, { seconds: 0.75, into: 'stack-' + w });
  }
}
