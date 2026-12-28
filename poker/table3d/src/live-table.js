import { createLiveFeed } from './live-feed.mjs';

const CHAIRS = ['you', 'p1', 'p2', 'p3', 'p4', 'p5'];
const WOMEN = new Set(['grandma', 'red', 'nadia', 'wiera']);
/** two women and two men who are asked first; Santa has his own place */
export const likely = (crew) => [true, false].flatMap((w) => crew.filter((g) => g !== 'vegas' && g !== SANTA && WOMEN.has(g) === w).slice(0, 2));
const SANTA = 'bruno'; // the figure that wears the beard at Christmas
const BESIDE = new Set(['join', 'leave', 'rebuy']); // the player whose turn it is goes on thinking meanwhile
const TOO_LATE = 12, HURRY_YOU = 1.5, CALM_AT_MOST = 20; // seconds

/** cards of the page ("10H", "Th") in the way the scene writes them ("TH") */
export const card = (c) => String(c).toUpperCase().replace(/^10/, 'T');
const cards = (list) => (Array.isArray(list) ? list.map(card) : null);

/**
 * Lets the 3D table show a real game: views of the server come in, movements go out, one after the other.
 * The picture never decides anything. When it is too far behind, or a view is missing, it jumps to the state of the server.
 * o: stage, plates, crew (order of the figures), look() -> { table, room }, breathe, now() seconds, onReady, onResult, onFail(error)
 */
export class LiveTable {
  constructor(o) {
    this.o = o;
    this.queue = [];
    this.playing = null;        // what the scene shows just now: { e, at, frame }
    this.frames = 0;
    this.at = {};               // chair -> user
    this.guests = new Map();    // user -> figure
    this.absent = new Map();    // chair -> user whose figure is still being loaded
    this.fetched = new Set();   // real players for whom somebody else was asked to come
    this.opened = false;
    this.opening = false;
    this.asleep = false;
    this.closed = false;
    this.hurry = null;          // seconds since the scene was asked to come to rest for a jump
    this.failures = 0;
    this.actor = null;
    this.presents = [];         // gifts that still have to be handed over
    this.seen = null;           // the last reaction and the last gift of the page that the scene knows
    this.now = o.now || (() => performance.now() / 1000);
    this.rest();
  }

  rest() { this.calm = new Promise((done) => { this.calmed = done; }); }

  attach(tools) {
    this.tools = tools;
    this.feed = createLiveFeed({ settlement: tools.settlement, bestHand: (hole, board) => { const b = tools.bestHand?.(hole, board); return b ? { ...b, cards: cards(b.cards) || [] } : null; } });
  }

  /** a view of the server */
  frame({ payload, initial } = {}) {
    if (this.closed || !this.feed) return;
    const events = this.feed.push(payload, { initial });
    const seats = payload?.table?.maxSeats ?? payload?.maxSeats;
    if (Number.isInteger(seats) && seats > 1) this.size = seats;
    this.cup = Boolean(payload?.tournament);
    if (!this.opened) { this.open(); return; }
    if (this.asleep || !events.length || this.hurry !== null) return; // a jump shows the newest view in any case
    if (events[0].type === 'sync') { this.jump(); return; }
    this.frames += 1;
    const at = this.now();
    for (const e of events) this.queue.push({ e, at, frame: this.frames });
    if (this.waited() > TOO_LATE) this.jump(); else this.run();
  }

  /** the page is hidden: nothing is drawn, so nothing is played either */
  visible(on) {
    if (this.asleep === !on) return;
    this.asleep = !on;
    this.o.stage.paused = !on;
    if (on && this.opened) this.jump();
  }

  /** how long the oldest view that is not being shown yet has been waiting */
  waited() {
    const next = this.queue.find((q) => q.frame !== this.playing?.frame);
    return next ? this.now() - next.at : 0;
  }

  /** seconds behind the server as the scene should see it: it hurries when it is the player's turn and when it has to jump */
  behind() {
    if (this.hurry !== null) return 99;
    const late = this.waited();
    return late > HURRY_YOU && this.mine(this.feed.view()?.actor) ? Math.max(late, 4.5) : late;
  }

  mine(user) { return Boolean(user) && user === this.at.you; }
  festive() { return this.tools?.season?.() === 'christmas'; }
  chair(user) { return CHAIRS.find((c) => this.at[c] === user) || null; }

  /** the scene counts its own time; also while it hurries without being drawn */
  tick(dt) {
    if (this.closed || !this.opened) return;
    if (this.hurry !== null) {
      this.hurry += dt;
      // a movement that has just ended may start the next one: it has to be quiet twice
      this.quiet = this.o.stage.busy() ? 0 : this.quiet + 1;
      if (this.quiet > 1) this.calmed();
      else if (this.hurry > CALM_AT_MOST) this.fail(new Error('The scene does not come to rest')); // a jump under a running movement would show a wrong table
      return;
    }
    this.o.stage.director.lag = this.waited();
    this.fill();
    this.company();
    this.o.plates.clock(this.tools.turnClock?.() || null, (user) => (user === this.actor ? this.chair(user) : null));
  }

  // ---- places and people ----

  chairAt(seatNo) { const size = this.size || 6; return CHAIRS[(((seatNo - this.seatNo) % size) + size) % size]; }

  /** the player sits at the bottom, the others clockwise from their left */
  places(view) {
    const me = view.seats.find((s) => s.userId === view.viewerId);
    if (!me) throw new Error('The player has no seat');
    this.seatNo = me.seatNo;
    const out = {};
    for (const s of view.seats) {
      const c = this.chairAt(s.seatNo);
      if (!c || out[c]) throw new Error('A table of this size cannot be shown');
      out[c] = s.userId;
    }
    return out;
  }

  /**
   * The next free figure; people keep it as long as they sit here. A bot with a woman's name gets a woman where possible.
   * A real player always gets the same person, chosen from the account id and never guessed from the name; if that person already sits here, the next one.
   * At Christmas one figure is dressed as Santa and kept for him.
   */
  pick(user, seated) {
    const info = user ? this.tools.seat?.(user) : null, taken = new Set(seated);
    if (this.festive()) {
      if (info?.character === 'santa' && !taken.has(SANTA)) return SANTA;
      if (this.o.crew.some((g) => g !== SANTA && !taken.has(g))) taken.add(SANTA);
    }
    if (info?.isBot === false) {
      const all = [...this.o.crew].sort();
      let n = 7;
      for (const c of user) n = (n * 31 + c.charCodeAt(0)) >>> 0;
      return all.map((_g, i) => all[(n + i) % all.length]).find((g) => !taken.has(g)) || null;
    }
    const sex = info?.gender, free = this.o.crew.filter((g) => !taken.has(g));
    return free.find((g) => (sex === 'female' ? WOMEN.has(g) : sex === 'male' ? !WOMEN.has(g) : true)) || free[0] || null;
  }

  /** whoever is loaded next should fit the player who has been waiting longest; nobody new comes to a tournament */
  next(skip) { const first = this.absent.values().next().value; return !first && this.cup ? null : this.pick(first, skip); }

  /** may this figure stand for this player? Somebody else is fetched only once per player, then whoever comes will do. */
  suits(user, guest) {
    const info = this.tools.seat?.(user), dressed = this.festive() && (info?.character === 'santa' || guest === SANTA);
    if ((info?.isBot !== false && !dressed) || this.fetched.has(user)) return true;
    const others = this.o.stage.foyer.loaded;
    others.delete(guest);
    return this.pick(user, others) === guest;
  }

  async open() {
    if (this.opening || this.closed) return;
    const view = this.feed.view();
    if (!view?.seats.some((s) => s.userId === view.viewerId)) return; // still waiting for a seat
    this.opening = true;
    const { stage, plates } = this.o;
    try {
      const places = this.places(view), who = { dealer: 'vegas' };
      const first = (c) => { const s = this.tools.seat?.(places[c]); return s?.character === 'santa' ? 2 : Number(s?.isBot === false); };
      for (const c of CHAIRS.slice(1).filter((x) => places[x]).sort((a, b) => first(b) - first(a))) {
        const g = this.pick(places[c], new Set(this.guests.values()));
        this.guests.set(places[c], g);
        who[c] = g;
      }
      this.at = { ...places };
      const size = this.size || 6;
      plates.seats(CHAIRS.map((_c, i) => (i < size ? ((this.seatNo - 1 + i) % size) + 1 : null)));
      await stage.start(who, { next: (skip) => this.next(skip), look: this.o.look?.(this.tools.theme?.()) || null, breathe: this.o.breathe, party: () => this.festive() });
      if (this.closed) return;
      this.opened = true;
      stage.director.trouble = (error) => { this.o.onTrouble?.(error); this.jump(); };
      this.sync();
      stage.frame(0.001); // the first picture takes a moment; the normal table stays until it is there
      stage.play();
      plates.show(true);
      this.o.onReady?.();
    } catch (error) { this.fail(error); }
  }

  /** a figure that has been loaded meanwhile walks in */
  fill() {
    const { foyer, director } = this.o.stage;
    if (!this.absent.size || !foyer.waiting) return;
    const [chair, user] = this.absent.entries().next().value, guest = foyer.waiting;
    if (!this.suits(user, guest)) { this.fetched.add(user); foyer.other(); return; }
    this.absent.delete(chair);
    this.guests.set(user, guest);
    foyer.sat(guest);
    director.late(chair, guest).catch(() => this.jump());
  }

  // ---- reactions and gifts ----

  /** what goes on beside the game: it is never waited for, and nothing of it starts before a jump. The page has already left out blocked players. */
  company(now = false) {
    const t = this.now();
    if (!this.tools.social || (!now && t - (this.asked ?? -1) < 0.14)) return;
    this.asked = t;
    const s = this.tools.social(), { stage, plates } = this.o, { director } = stage;
    if (!s) return;
    plates.bubbles(s.bubbles.map((b) => ({ id: b.id, chair: this.chair(b.who), user: b.who, emoji: b.emoji, text: b.text, to: b.to ? this.tools.seat?.(b.to)?.name || '' : '' })).filter((b) => b.chair), (c, user) => this.at[c] !== user || this.tools.seat?.(user)?.blocked === true);
    plates.offers(s.offers.map((u) => this.chair(u)));
    const last = (list) => Math.max(0, ...list.map((x) => x.seq)), seen = this.seen, calm = this.hurry === null && this.waited() < 4;
    this.seen = { gesture: Math.max(seen?.gesture || 0, last(s.gestures)), move: Math.max(seen?.move || 0, last(s.moves)) };
    if (seen && calm) {
      for (const g of s.gestures) { const c = g.seq > seen.gesture && this.chair(g.who); if (c) director.react(c, g.key).catch((error) => this.o.onTrouble?.(error)); }
      for (const g of s.moves) if (g.seq > seen.move) this.presents.push(g);
      this.deliver();
    }
    if (!now && t - (this.looked ?? -1) < 1) return;
    this.looked = t;
    plates.people(this.at, (u) => this.tools.seat?.(u)); // photos, badges and blocks can change at any time
    for (const c of CHAIRS) {
      const user = this.at[c];
      if ((user && (this.heading === user || this.presents.some((g) => g.to === user))) || director.going?.[c]) continue;
      director.keepGifts(c, (user && s.gifts[user] ? s.gifts[user] : []).map((g) => g.key));
    }
  }

  /** one gift after the other; when many come at once, the older ones just stand on the table */
  async deliver() {
    if (this.delivering) return;
    this.delivering = true;
    try {
      while (this.presents.length && !this.closed && this.hurry === null) {
        const g = this.presents.shift(), from = this.chair(g.from), to = this.chair(g.to);
        if (!from || !to || this.presents.length > 2 || this.tools.seat?.(g.from)?.blocked) continue; // blocked while the gift was waiting
        this.heading = g.to;
        await this.o.stage.director.give(from, to, g.key);
      }
    } catch (error) { this.o.onTrouble?.(error); this.jump(); } finally { this.delivering = false; this.heading = null; }
  }

  /** the plate of a player was tapped: the page knows what to do */
  tap(chair) { const user = this.at[chair]; if (user && !this.closed) this.tools.pick?.(user); }

  gone(user) { this.fetched.delete(user); const g = this.guests.get(user); this.guests.delete(user); return g || null; }

  // ---- showing ----

  async run() {
    if (this.running) return;
    this.running = true;
    while (this.queue.length && !this.closed) {
      const item = this.playing = this.queue.shift();
      try {
        if (item.e.type === 'sync') { await this.calm; if (this.closed) break; this.sync(); } else await Promise.race([this.play(item.e), this.calm]);
        if (item.e.type === 'end') this.failures = 0;
        if (this.hurry === null) this.rest(); // nobody keeps waiting for the old promise
      } catch (error) {
        this.failures += 1;
        this.o.onTrouble?.(error);
        if (this.failures > 2) { this.fail(error); break; }
        this.jump();
      }
    }
    this.playing = null;
    this.running = false;
    this.idle();
  }

  idle() { const { stage } = this.o; stage.yourTurn = !this.queue.length && this.mine(this.actor); stage.waiting = performance.now(); }

  /** forget what is waiting; as soon as nothing moves any more, show the table as it is */
  jump() {
    if (this.closed || !this.opened || this.hurry !== null) return; // one jump at a time; it shows the newest view
    this.queue.length = 0;
    this.presents.length = 0;
    this.queue.push({ e: { type: 'sync' }, at: this.now(), frame: -1 });
    this.o.stage.yourTurn = false;
    this.hurry = 0;
    this.quiet = 0;
    this.run();
  }

  sync() {
    const { stage, plates } = this.o, { director, foyer } = stage, view = this.feed.view();
    this.hurry = null;
    this.rest();
    const places = this.places(view);
    for (const c of CHAIRS.slice(1)) {
      if (places[c] === this.at[c] && (director.people[c] || this.absent.has(c))) continue;
      const p = director.people[c], old = this.at[c], lost = old && (old !== places[c] || !p) ? this.gone(old) : null;
      if (lost && !p) foyer.out(lost); // was on the way in and never sat down
      this.absent.delete(c);
      const free = p && places[c] !== old;
      if (free) director.empty(c);
      if (places[c] && !director.people[c]) this.absent.set(c, places[c]);
      if (free) foyer.out(p.guest);
    }
    for (const c of CHAIRS) if (places[c]) this.at[c] = places[c]; else delete this.at[c];
    const by = (o, f = (v) => v) => Object.fromEntries(Object.entries(o || {}).map(([u, v]) => [this.chair(u), f(v, u)]).filter(([c, v]) => c && v !== undefined));
    const hole = by(view.hole, (v, u) => (this.mine(u) ? cards(v) || undefined : true)), stacks = this.stacks(view.stacks), shown = by(view.shown, cards);
    this.unit(view.stacks, view.bets, view.pot);
    this.actor = view.actor;
    director.jump({ stacks, bets: by(view.bets), pot: view.pot, board: cards(view.board), hole, shown, folded: view.folded.map((u) => this.chair(u)).filter(Boolean), actor: this.chair(view.actor) });
    stage.cut?.();
    plates.people(this.at, (u) => this.tools.seat?.(u));
    plates.state({ stacks, button: this.chair(view.button), folded: view.folded.map((u) => this.chair(u)), actor: this.chair(view.actor), shown, pot: view.pot + Object.values(view.bets).reduce((a, b) => a + b, 0) });
    this.hand = hole.you || null;
    this.best(cards(view.board));
    this.company(true);
    if (view.phase === 'SETTLED') this.o.onResult?.();
    this.idle();
  }

  /** the best hand of the player: its cards on the table glow, name and cards stand over the own plate */
  best(board) {
    let b = null;
    try { b = (this.hand && board?.length && this.tools.bestHand?.(this.hand, board)) || null; } catch { /* only a hint */ }
    const list = cards(b?.cards) || [];
    this.o.stage.shine?.best(list);
    this.o.plates.best(list.length ? { name: b.name, cards: list } : null);
  }

  stacks(of) { return Object.fromEntries(CHAIRS.map((c) => [c, (this.at[c] && of?.[this.at[c]]) || 0])); }

  /** chips of a rich table are worth more, so that nobody sits behind a wall of them */
  unit(...maps) {
    const total = maps.flatMap((m) => (typeof m === 'number' ? [m] : Object.values(m || {}))).reduce((a, b) => a + b, 0);
    let unit = 1;
    while (total / unit > 30000) unit *= 10;
    this.o.stage.chips.unit = unit;
  }

  async play(e) {
    const { stage, plates } = this.o, { director, foyer } = stage, who = e.who ? this.chair(e.who) : null;
    stage.waiting = performance.now();
    if (e.type !== 'turn') { stage.yourTurn = false; if (!BESIDE.has(e.type)) this.actor = null; }
    const m = { ...e, who };
    if (e.stacks) m.stacks = this.stacks(e.stacks);
    switch (e.type) {
      case 'leave': {
        const guest = this.gone(e.who), user = e.who;
        this.absent.delete(who);
        delete this.at[who];
        if (guest) foyer.leaving(guest);
        await director.play({ ...m, up: () => { if (!this.at[who]) plates.away(who, user); } });
        return;
      }
      case 'join': {
        const chair = this.chairAt(e.seatNo), guest = foyer.waiting && this.suits(e.who, foyer.waiting) ? foyer.waiting : null;
        if (!chair || this.at[chair]) throw new Error('No chair for a newcomer');
        this.at[chair] = e.who;
        if (guest) { this.guests.set(e.who, guest); foyer.sat(guest); } else this.absent.set(chair, e.who); // fill() gets the right person
        plates.people(this.at, (u) => this.tools.seat?.(u));
        plates.stacks(this.stacks(e.stacks));
        await director.play({ ...m, who: chair, guest });
        return;
      }
      case 'hand':
        foyer.again();
        stage.season?.();
        this.hand = null;
        this.best(null);
        this.unit(e.stacks);
        plates.hand({ button: this.chair(e.button), stacks: m.stacks });
        await director.play({ type: 'hand', handNo: 2, stacks: m.stacks });
        return;
      case 'deal': this.hand = cards(e.you); await director.play({ type: 'deal', you: cards(e.you), order: e.order.map((u) => this.chair(u)).filter((c) => c && (c !== 'you' || e.you)) }); return;
      case 'turn':
        this.actor = e.who;
        plates.turn(who);
        if (!this.queue.length && who === 'you') stage.yourTurn = true;
        await director.play({ type: 'turn', who });
        if (who !== 'you' && director.people[who]) director.play({ type: 'think', who, ms: 1600 }).catch(() => {});
        return;
      case 'street':
        if (e.extra) return; // nobody waits for these cards
        plates.street();
        await director.play({ type: 'street', street: e.street, cards: cards(e.cards) });
        this.best(cards(e.board));
        return;
      case 'showdown': {
        const hands = {}, best = {};
        for (const [u, list] of Object.entries(e.hands)) { const c = this.chair(u); if (c) { hands[c] = cards(list); best[c] = e.best[u]; } }
        plates.turn(null);
        await director.play({ type: 'showdown', hands, best, shown: (c) => plates.reveal(c, hands[c], best[c]) });
        return;
      }
      case 'award': {
        const pots = e.pots.map((p) => ({ amount: p.amount, winners: p.winners.map((u) => this.chair(u)).filter(Boolean), shares: this.stacks(p.shares) })), amounts = this.stacks(e.amounts), winners = e.winners.map((u) => this.chair(u)).filter(Boolean);
        plates.award(amounts, winners);
        if (winners[0]) director.celebrate({ who: winners[0] });
        await director.play({ type: 'award', pots, winners, stacks: m.stacks });
        plates.stacks(m.stacks);
        this.o.onResult?.();
        return;
      }
      default:
        if (!who && e.who) return;
        plates.event(m);
        if (e.action === 'FOLD' && who === 'you') { this.hand = null; this.best(null); }
        await director.play(m);
    }
  }

  fail(error) { if (this.closed) return; this.close(); this.o.onFail?.(error); }
  close() { this.closed = true; this.queue.length = 0; this.calmed(); }
}
