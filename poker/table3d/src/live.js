import { wait, ease } from './tween.js';
import { TOP } from './props.js';
import { Director, ALL, POT, BOARD, place, V } from './director.js';

const GAP = 0.07; // between two people who do the same

/**
 * The same table at the pace of the live server: a bot acts 2 to 4 seconds after the move before it, a new hand comes 5 seconds after a result.
 * Recorded movements run at most about 1.3 times as fast, faster hands look wrong. The rest of the time is won by doing things
 * side by side and by leaving out what nobody misses. Every event still ends in the same state as in the slow version.
 */
export class LiveDirector extends Director {
  constructor(o) {
    super(o);
    this.quick = 1.22;
    this.owed = {};     // blinds on their way to the table
    this.coming = {};   // newcomers who do not sit yet
    this.walking = {};  // figures who come later than the player they stand for
    this.going = {};    // people who are taking their chips away
    this.acted = new Set(); // who has moved in this hand
    this.moving = new Set(); // who is moving just now
    this.stay = 0;      // the camera shows the new cards until then
    this.trouble = null; // told when somebody could not come or go in the background
    this.lag = 0;       // seconds behind the server, set from outside
  }

  /** chips of people who are arriving or leaving move with their hands */
  sync(e) { if (e.stacks) for (const w of ALL) if (!this.coming[w] && !this.going[w]) this.chips.set('stack-' + w, e.stacks[w]); }

  async play(e) {
    switch (e.type) {
      case 'leave': {
        e.up?.();
        // what they have bet stays in the middle
        const left = Promise.resolve(this.owed[e.who]).then(() => { const n = this.chips.piles.get('bet-' + e.who).amount; return n > 0 ? this.chipsTo('bet-' + e.who, 'pot', n, 0.6) : null; });
        const p = Promise.all([this.coming[e.who], this.walking[e.who]]).then(() => (this.people[e.who] ? this.leave({ ...e, up: null }) : this.chips.set('stack-' + e.who, 0))).finally(() => { if (this.going[e.who] === p) delete this.going[e.who]; });
        p.catch((error) => this.trouble?.(error));
        this.going[e.who] = p;
        await left;
        return;
      }
      case 'join': {
        const p = Promise.resolve(this.going[e.who]).then(() => (e.guest ? this.arrive(e) : this.chips.set('stack-' + e.who, e.amount))).finally(() => { if (this.coming[e.who] === p) delete this.coming[e.who]; });
        p.catch((error) => this.trouble?.(error));
        this.coming[e.who] = p;
        return;
      }
      case 'hand': {
        this.actor = null;
        this.folded = new Set();
        this.acted.clear();
        this.shown.clear();
        this.shine?.winning(null);
        for (const w of this.others) this.people[w].mood = { smile: 0, frown: 0, browUp: 0 };
        this.cam.shot('caly');
        this.say(e.handNo === 1 ? 'welcome' : 'next_hand');
        const cards = this.board.length + this.hole.you.length > 0;
        this.clear({ lead: 0.3, gap: 0.012, seconds: 0.32 });
        for (const n of [...ALL.map((w) => 'bet-' + w), 'pot']) this.chips.set(n, 0);
        this.sync(e);
        if (cards) await wait(0.72);
        return;
      }
      case 'blind': {
        const b = this.at(e.who, ...place(e.who).bet);
        this.owed[e.who] = Promise.resolve(this.coming[e.who]).then(() => { this.sound.play(['chips_bet_1', 'chips_bet_2'], b.x, b.z, 0.45, 0.9); return this.push(e.who, e.amount, false); });
        return;
      }
      case 'deal': await this.dealAll(e); return;
      case 'turn': this.actor = e.who; this.follow(e.who); return;
      case 'think': // a newcomer may be asked before they sit
        if (this.people[e.who]) await super.play(e); else await wait(e.ms / 1000);
        return;
      case 'refund':
        await Promise.all([this.coming[e.who], this.owed[e.who]]);
        await super.play(e);
        return;
      case 'action':
        await Promise.all([this.coming[e.who], this.owed[e.who]]);
        this.acted.add(e.who);
        this.moving.add(e.who);
        try { await this.action(e); } finally { this.moving.delete(e.who); }
        return;
      case 'street': this.actor = null; this.cam.shot('stol'); await this.streetLive(e.cards, e.street || 'FLOP'); return;
      case 'showdown': {
        this.actor = null;
        this.cam.shot('caly');
        const pushed = await this.bets();
        await Promise.all(Object.keys(e.hands).map((w, i) => wait(i * GAP).then(() => Promise.all([pushed[w] && Promise.race([pushed[w], wait(1.15 - i * GAP)]), this.coming[w]])).then(() => this.show(w, e.hands[w])).then(() => { this.shown.add(w); e.shown?.(w); })));
        await Promise.all(Object.values(pushed));
        this.best = e.best || null;
        await wait(0.35);
        return;
      }
      default: await super.play(e);
    }
  }

  /** a chair is free at once, without anybody walking away */
  empty(who) {
    const p = this.people[who];
    this.people[who] = null;
    p.walker.free(false);
    p.walker.place.visible = false;
    this.gifts.clear(who);
    this.chairs[who].put(0.14, 0.22);
  }

  /** a gift goes from hand to hand; when one of the two has no figure just now, `keepGifts` puts it down instead */
  async give(from, to, key) {
    const away = (w) => !this.people[w] || this.going[w] || this.coming[w] || this.walking[w];
    if (!away(from) && !away(to)) await super.give(from, to, key);
  }

  /** the gifts in front of a player are those the page knows (newest first), whatever has happened meanwhile */
  keepGifts(who, keys) {
    const want = keys.slice(), a = this.at(who, 0, 0), b = this.at(who, 0, 1);
    for (const g of this.gifts.all.filter((q) => q.userData.who === who).reverse()) { const i = want.indexOf(g.userData.key); if (i >= 0) want.splice(i, 1); else this.gifts.remove(g); }
    for (const key of want.reverse()) {
      const g = this.gifts.add(key, who);
      g.position.copy(this.at(who, ...g.userData.to));
      g.rotation.y = Math.atan2(b.x - a.x, b.z - a.z) + Math.PI;
    }
  }

  /** the figure of a player who is already in the game walks in and sits down; the game does not wait for it */
  late(who, guest) {
    const p = Promise.resolve(this.going[who]).then(() => this.arrive({ who, guest, amount: 0 })).finally(() => { if (this.walking[who] === p) delete this.walking[who]; });
    this.walking[who] = p;
    return p;
  }

  // The figure of a player can be missing for a while: it is still being loaded. Their chips and cards then move by themselves.
  async push(who, amount, all) {
    if (this.people[who]) { await super.push(who, amount, all); return; }
    const b = this.at(who, ...place(who).bet);
    this.sound.play(all ? 'chips_allin' : ['chips_bet_1', 'chips_bet_2'], b.x, b.z, 0.7);
    await this.chipsTo('stack-' + who, 'bet-' + who, amount, 0.5);
  }

  async rake(who, amount) { if (this.people[who]) await super.rake(who, amount); else await this.chipsTo('bet-' + who, 'stack-' + who, amount, 0.6); }

  async show(who, codes) {
    if (this.people[who]) { await super.show(who, codes); return; }
    const mid = this.at(who, ...place(who).show);
    this.hole[who].forEach((c, i) => c.set(codes[i]));
    this.sound.play(['card_board_1', 'card_board_2'], mid.x, mid.z, 0.8, 0.2);
    await Promise.all(this.hole[who].map((c, i) => this.slide(c, V(mid.x + (i ? 0.036 : -0.036), TOP, mid.z), 0.46, { flip: 0, yaw: 0 })));
  }

  async action(e) {
    if (this.people[e.who]) { await super.action(e); return; }
    if (e.action === 'FOLD') {
      this.folded.add(e.who);
      await Promise.all(this.hole[e.who].map((c, i) => this.slide(c, V(0.4 + i * 0.012, TOP + i * 0.0006 + this.folded.size * 0.001, -0.24), 0.5, { yaw: c.rotation.y + 0.5 + i * 0.4, lift: 0.002 })));
    } else if (e.action !== 'CHECK') await this.push(e.who, e.amount, e.allIn);
    else { const w = this.at(e.who, -0.055, -0.36); this.sound.knock(w.x, w.z, 0.46); await wait(0.3); }
  }

  /** the camera goes to whose turn it is, but new cards on the table stay in the picture for a moment and your own cards until you have seen them */
  follow(who) {
    if (this.peeking) return; // look() goes on to the player whose turn it is
    if (who === 'you' || this.time >= this.stay) { this.cam.shot(this.shotOf(who)); return; }
    wait(this.stay - this.time).then(() => { if (this.actor === who && !this.peeking) this.cam.shot(this.shotOf(who)); });
  }

  /** one stroke of the croupier for the two cards of a player; whoever has cards looks at them while the others get theirs */
  async dealAll({ you, order }) {
    this.holdDeck();
    const first = order[2] || order[1], calm = this.lag < 1.5;
    for (const w of order) {
      const cards = [0, 1].map((i) => this.fromDeck(w === 'you' ? you[i] : 'AS')), turned = this.frames[w].rotation.y, yaw = w === 'you' ? 0 : Math.PI + turned;
      const ends = cards.map((_c, i) => { const s = place(w).cards[i]; return this.at(w, s[0], s[1], TOP + i * 0.0007); });
      this.hole[w].push(...cards);
      this.watch('dealer', ends[0], 0.6);
      await this.dealFilm(cards[0], ends[0], {
        go: 0.17, rate: 1.7, first: w === order[0], more: [cards[1]],
        lay: () => Promise.all(cards.map((c, i) => wait(i * 0.07).then(() => this.slide(c, ends[i], 0.36, { yaw: Math.atan2(Math.sin(yaw - this.deckYaw), Math.cos(yaw - this.deckYaw)) + this.deckYaw + (i ? -0.07 : 0.06), lift: 0.003, curve: ease.out })))).then(() => { if (w !== 'you' && calm) this.glance(w, w === first); })
      });
    }
    this.rest();
    await wait(0.15);
    if (this.hole.you.length) this.look(0.8);
  }

  /** a bot looks at its cards unless something more important is going on; its own move breaks this off at any time */
  async glance(w, soon) {
    await wait(soon ? 0.05 : 0.2 + Math.random() * 1.4);
    await this.owed[w];
    const p = this.people[w];
    if (!p || this.coming[w] || this.acted.has(w) || this.hole[w].length < 2 || p.films.R || p.carrying || p.keep) return;
    await this.peek(w, soon ? 0.3 : 0.4 + Math.random() * 0.5);
  }

  /** everybody pushes their own bet to the pot at once; gives the movement of each of them. The croupier has other things to do. */
  async bets() {
    await Promise.all(Object.values(this.owed));
    this.owed = {};
    const pot = V(POT[0], TOP, POT[1]), out = {};
    ALL.filter((w) => this.chips.piles.get('bet-' + w).amount > 0).forEach((w, i) => {
      const b = place(w).bet, t = this.seat(w, pot), dx = t.x - b[0], dz = t.z - b[1], l = Math.hypot(dx, dz) || 1, step = Math.min(0.075, l * 0.4);
      out[w] = wait(i * GAP * 0.6).then(() => {
        if (!this.people[w]) return this.chipsTo('bet-' + w, 'pot', this.chips.piles.get('bet-' + w).amount, 0.5);
        wait(0.75).then(() => this.sound.play(['chips_pot_1', 'chips_pot_2'], POT[0], POT[1], 0.4, 0.2));
        return this.pushFilm(w, 'bet-' + w, this.chips.piles.get('bet-' + w).amount, b, [b[0] + (dx / l) * step, b[1] + (dz / l) * step], { into: 'pot', slide: 0.4, rate: 1.3 });
      });
    });
    return out;
  }

  /** new shared cards come while the bets still slide to the pot; the flop is one stroke: laid down together, turned over and spread */
  async streetLive(codes, name) {
    const pushed = this.bets();
    this.say(name.toLowerCase());
    this.holdDeck();
    const cards = codes.map((c) => this.fromDeck(c)), n = this.board.length, spots = cards.map((_c, i) => V(BOARD.x + (n + i) * BOARD.step, TOP, BOARD.z));
    this.board.push(...cards);
    this.stay = this.time + 2.1;
    this.watch('dealer', spots[0], 1.2);
    for (const w of this.others) this.watch(w, spots[0], 1.2 + Math.random() * 0.8);
    if (Object.keys(await pushed).length) await wait(0.3); // chips first, then cards
    await this.dealFilm(cards[0], spots[0], {
      go: 0.3, rate: 1.25, first: true, more: cards.slice(1), early: true,
      lay: async () => {
        this.sound.play(['card_board_1', 'card_board_2'], spots[0].x, spots[0].z, 0.7, 0.2);
        const spin = () => (Math.random() - 0.5) * 0.03;
        await Promise.all(cards.map((c, i) => this.slide(c, spots[0].clone().setY(TOP + (cards.length - 1 - i) * 0.0008), 0.34, { flip: 0, lift: 0.03, yaw: spin(), curve: ease.out })));
        if (cards.length > 1) await Promise.all(cards.map((c, i) => this.slide(c, spots[i], 0.16 + i * 0.07, { lift: 0, curve: ease.out })));
      }
    });
    this.rest();
    await Promise.all(Object.values(await pushed));
  }

  /** every winner gets all their chips at once, also from several pots; the croupier pushes to the first one, the rest slides over at the same time */
  async award(e) {
    const { dealer } = this.people;
    this.actor = null;
    await Promise.all(Object.values(await this.bets()));
    const total = this.chips.piles.get('pot').amount, sums = {};
    for (const pot of e.pots) for (const w of pot.winners) sums[w] = (sums[w] || 0) + pot.shares[w];
    const winners = Object.keys(sums), first = winners[0];
    for (const w of this.others) this.people[w].mood = e.winners.includes(w) ? { smile: 2, frown: 0, browUp: 0.4 } : this.folded.has(w) ? { smile: 0, frown: 0, browUp: 0.2 } : { smile: 0, frown: 1.5, browUp: 0 };
    dealer.mood = { smile: 0.6, frown: 0, browUp: 0.2 };
    if (total > 150) this.say('winner');
    if (first) {
      const c = this.seat('dealer', V(POT[0], TOP, POT[1]));
      this.watch('dealer', this.eyes(first), 2.4);
      for (const w of this.others) this.watch(w, w === first ? this.at(w, ...place(w).bet) : this.eyes(first), 2);
      this.sound.play(total > 150 ? 'chips_win' : 'chips_payout', 0, first === 'you' ? 0.25 : -0.25, 0.85, 0.8);
      await Promise.all(winners.map(async (w, i) => {
        const to = this.seat('dealer', this.at(w, ...place(w).bet)), dx = to.x - c.x, dz = to.z - c.z, l = Math.hypot(dx, dz) || 1, step = Math.min(0.1, l * 0.4);
        if (i) { await wait(0.8 + i * 0.1); await this.chipsTo('pot', 'bet-' + w, sums[w], 0.6); } else await this.pushFilm('dealer', 'pot', sums[w], [c.x, c.z], [c.x + (dx / l) * step, c.z + (dz / l) * step], { into: 'bet-' + w, slide: 0.45, rate: 1.25 });
        await this.coming[w];
        await this.rake(w, sums[w]);
      }));
    }
    this.sync(e);
    const star = winners.find((w) => w !== 'you' && this.people[w]);
    this.cam.shot(star && !winners.includes('you') ? star : 'gracz');
    wait(1.8).then(() => { dealer.mood = { smile: 0.25, frown: 0, browUp: 0 }; });
  }

  /** the table exactly as it is, without a movement: after a break, or when the picture is too far behind. Nothing may be moving any more. */
  jump({ stacks, bets = {}, pot = 0, board = [], hole = {}, shown = {}, folded = [], actor = null }) {
    for (const c of [...this.board, ...ALL.flatMap((w) => this.hole[w])]) this.recycle(c);
    this.owed = {}; this.coming = {}; this.going = {}; this.walking = {};
    this.acted.clear(); this.moving.clear();
    this.best = null;
    this.peeking = false;
    this.shine?.winning(null);
    this.board = board.map((code, i) => { const c = this.card(code); c.position.set(BOARD.x + i * BOARD.step, TOP, BOARD.z); c.rotation.set(0, 0, 0); return c; });
    this.folded = new Set(folded);
    this.shown = new Set(Object.keys(shown));
    this.hole = Object.fromEntries(ALL.map((w) => [w, !hole[w] && !shown[w] ? [] : [0, 1].map((i) => {
      const open = shown[w], c = this.card(open ? open[i] : w === 'you' ? hole.you[i] : 'AS'), s = place(w).cards[i], mid = this.at(w, ...place(w).show);
      if (open) { c.position.set(mid.x + (i ? 0.036 : -0.036), TOP, mid.z); c.rotation.set(0, 0, 0); } else { c.position.copy(this.at(w, s[0], s[1], TOP + i * 0.0007)); c.rotation.set(0, (w === 'you' ? 0 : Math.PI + this.frames[w].rotation.y) + (i ? -0.07 : 0.06), Math.PI); }
      return c;
    })]));
    this.sync({ stacks });
    for (const w of ALL) this.chips.set('bet-' + w, bets[w] || 0);
    this.chips.set('pot', pot);
    this.actor = actor;
    this.cam.shot(actor ? this.shotOf(actor) : 'gracz');
  }
}
