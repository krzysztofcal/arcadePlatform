export const TURN_SECONDS = 20;
export const WARN_SECONDS = 5;
export const COOLDOWN = 4;
export const BUBBLE = 3.5;
export const GIFT_COOLDOWN = 3;
export const GIFTS_SHOWN = 3;
export const PURSE = 5000;

export const GIFTS = {
  coffee: { emoji: '☕', price: 10, pl: 'Kawa', en: 'Coffee' },
  beer: { emoji: '🍺', price: 25, pl: 'Piwo', en: 'Beer' },
  whisky: { emoji: '🥃', price: 50, pl: 'Whisky', en: 'Whisky' },
  pizza: { emoji: '🍕', price: 100, pl: 'Pizza', en: 'Pizza' },
  cake: { emoji: '🎂', price: 250, pl: 'Tort', en: 'Cake' },
  diamond: { emoji: '💎', price: 1000, pl: 'Diament', en: 'Diamond' }
};

export const REACTIONS = {
  hello: { emoji: '👋', pl: 'Cześć', en: 'Hello', human: true },
  nice_hand: { emoji: '👍', pl: 'Niezłe rozdanie!', en: 'Nice hand!', human: true },
  well_played: { emoji: '👏', pl: 'Dobrze zagrane!', en: 'Well played!', human: true },
  thinking: { emoji: '🤔', pl: 'Myślę...', en: 'Thinking...', human: true },
  haha: { emoji: '😄', pl: 'Haha', en: 'Haha', human: true },
  wow: { emoji: '😮', pl: 'Wow!', en: 'Wow!', human: true },
  bad_beat: { emoji: '😢', pl: 'Pechowe rozdanie', en: 'Bad beat', human: true },
  nice_bluff: { emoji: '😎', pl: 'Niezły blef!', en: 'Nice bluff!', human: true },
  good_luck: { emoji: '🤝', pl: 'Powodzenia', en: 'Good luck', human: true },
  thanks: { emoji: '❤️', pl: 'Dzięki', en: 'Thanks', human: true },
  cheers: { emoji: '🥂', pl: 'Na zdrowie!', en: 'Cheers!', human: true },
  gg: { emoji: '🏆', pl: 'GG!', en: 'GG!', human: true },
  hurry_up: { emoji: '⏳', pl: 'Proszę, szybciej!', en: 'Please, hurry up!', human: true },
  you_are_bluffing: { emoji: '🧐', pl: 'Blefujesz!', en: 'You are bluffing!', human: false },
  i_was_bluffing: { emoji: '😏', pl: 'To był blef!', en: 'I was bluffing!', human: false },
  lucky: { emoji: '🍀', pl: 'Ale szczęście!', en: 'Lucky!', human: false },
  congrats: { emoji: '🎉', pl: 'Gratulacje!', en: 'Congrats!', human: false },
  not_this_time: { emoji: '😌', pl: 'Tym razem nie.', en: 'Not this time.', human: false },
  all_in_oh_no: { emoji: '😞', pl: 'O nie...', en: 'Oh no...', human: false },
  all_in_that_hurts: { emoji: '😣', pl: 'To boli.', en: 'That hurts.', human: false },
  all_in_no_way: { emoji: '😠', pl: 'Nie ma mowy...', en: 'No way...', human: false },
  all_in_come_on: { emoji: '😤', pl: 'No weź!', en: 'Come on!', human: false }
};

const BOTS = ['p1', 'p2', 'p3', 'p4', 'p5'];
const BOT_SET = new Set(BOTS);
const ALL_IN_LOSS_KEYS = ['all_in_oh_no', 'all_in_that_hurts', 'all_in_no_way', 'all_in_come_on'];
const MIN_UNPROMPTED_GAP = 8;
const BIG_POT = 80;
const MIN_GIFT_GAP = 60;
const GIFT_WEIGHTS = [
  ['coffee', 0.42],
  ['beer', 0.28],
  ['whisky', 0.16],
  ['pizza', 0.09],
  ['cake', 0.04],
  ['diamond', 0.01]
];
const RETURN_GIFTS = {
  coffee: ['coffee', 'beer'],
  beer: ['coffee', 'beer', 'whisky'],
  whisky: ['beer', 'whisky', 'pizza'],
  pizza: ['whisky', 'pizza'],
  cake: ['pizza', 'cake'],
  diamond: ['cake', 'cake', 'cake', 'diamond']
};

export class Purse {
  constructor(amount = PURSE) {
    this.amount = Number.isFinite(amount) && amount >= 0 ? Math.floor(amount) : 0;
  }

  canBuy(key) {
    const gift = GIFTS[key];
    return Boolean(gift && this.amount >= gift.price);
  }

  buy(key) {
    if (!this.canBuy(key)) return false;
    this.amount -= GIFTS[key].price;
    return true;
  }
}

export class TurnClock {
  constructor() {
    this._who = null;
    this._left = 0;
    this._running = false;
    this._lastBeat = null;
  }

  start(who) {
    this._who = who || null;
    this._left = TURN_SECONDS;
    this._running = Boolean(this._who);
    this._lastBeat = null;
  }

  stop() {
    this._running = false;
    this._who = null;
    this._left = 0;
    this._lastBeat = null;
  }

  tick(dt) {
    if (!this._running) return null;
    const step = Number.isFinite(dt) && dt > 0 ? dt : 0;
    this._left = Math.max(0, this._left - step);
    const left = this._left;
    const ratio = TURN_SECONDS > 0 ? Math.max(0, Math.min(1, left / TURN_SECONDS)) : 0;
    const warn = left <= WARN_SECONDS;
    const sec = Math.ceil(left);
    let beat = false;
    if (warn && sec >= 1 && sec <= WARN_SECONDS && sec !== this._lastBeat) {
      this._lastBeat = sec;
      beat = true;
    }
    const expired = left <= 0;
    const who = this._who;
    if (expired) {
      this._running = false;
    }
    return { who, left, ratio, warn, beat, expired };
  }
}

export function timeoutAction(legal) {
  return legal?.canCheck ? { type: 'CHECK' } : { type: 'FOLD' };
}

export class BotChat {
  constructor({ random = Math.random } = {}) {
    this._rand = typeof random === 'function' ? random : Math.random;
    this._time = 0;
    this._lastUnpromptedAt = -MIN_UNPROMPTED_GAP;
    this._lastGlobalKey = null;
    this._lastKeyByBot = new Map();
    this._reactedThisHand = new Set();
    this._seated = new Set(BOTS);
    this._handHasUnprompted = false;
    this._allInBots = new Set();
    this._showdownBest = null;
    this._lastWinners = [];
    this._turnWho = null;
    this._pot = 0;
  }

  sit(who) {
    if (!BOT_SET.has(who)) return;
    this._seated.add(who);
    this._reactedThisHand.delete(who);
    this._allInBots.delete(who);
  }

  leave(who) {
    if (!BOT_SET.has(who)) return;
    this._seated.delete(who);
    this._reactedThisHand.delete(who);
    this._allInBots.delete(who);
    this._lastWinners = this._lastWinners.filter((w) => w !== who);
    if (this._turnWho === who) this._turnWho = null;
  }

  tick(dt) {
    if (Number.isFinite(dt) && dt > 0) this._time += dt;
  }

  _roll() {
    const v = Number(this._rand());
    if (!Number.isFinite(v)) return 0;
    return Math.max(0, Math.min(0.999999, v));
  }

  _delay(min = 0.4, max = 2.5) {
    return Math.round((min + this._roll() * (max - min)) * 100) / 100;
  }

  _pick(list) {
    if (!list || list.length === 0) return null;
    return list[Math.floor(this._roll() * list.length)];
  }

  _eligibleBots(exclude = null) {
    return BOTS.filter((b) => this._seated.has(b) && b !== exclude && !this._reactedThisHand.has(b));
  }

  _pickKeyForBot(bot, keys, checkGlobal = true) {
    const prevBot = this._lastKeyByBot.get(bot);
    const filtered = keys.filter((k) => k !== prevBot && (!checkGlobal || k !== this._lastGlobalKey));
    return this._pick(filtered);
  }

  _canUnprompted() {
    return !this._handHasUnprompted && (this._time - this._lastUnpromptedAt >= MIN_UNPROMPTED_GAP);
  }

  _emitUnprompted(bot, keys) {
    if (!bot || !this._seated.has(bot) || this._reactedThisHand.has(bot)) return [];
    const key = this._pickKeyForBot(bot, keys, true);
    if (!key) return [];
    this._reactedThisHand.add(bot);
    this._lastKeyByBot.set(bot, key);
    this._lastGlobalKey = key;
    this._lastUnpromptedAt = this._time;
    this._handHasUnprompted = true;
    return [{ who: bot, key, delay: this._delay() }];
  }

  on(event) {
    if (!event || typeof event !== 'object') return [];
    switch (event.type) {
      case 'seats': {
        this._seated.clear();
        for (const [who, guest] of Object.entries(event.seated || {})) {
          if (BOT_SET.has(who) && guest) this._seated.add(who);
        }
        this._reactedThisHand.clear();
        this._lastKeyByBot.clear();
        this._allInBots.clear();
        this._lastWinners = [];
        this._turnWho = null;
        return [];
      }
      case 'leave': {
        const who = event.who;
        if (!this._seated.has(who)) {
          this.leave(who);
          return [];
        }
        const key = this._pickKeyForBot(who, ['gg', 'thanks'], false) || 'gg';
        this.leave(who);
        this._lastKeyByBot.set(who, key);
        return [{ who, key, delay: 0 }];
      }
      case 'join': {
        const who = event.who;
        if (!BOT_SET.has(who)) return [];
        this.sit(who);
        const out = [];
        if (this._roll() < 0.9) {
          this._lastKeyByBot.set(who, 'hello');
          out.push({ who, key: 'hello', delay: this._delay(0.4, 1.4) });
        }
        if (this._roll() < 0.6) {
          const others = BOTS.filter((b) => this._seated.has(b) && b !== who && this._lastKeyByBot.get(b) !== 'hello');
          const responder = this._pick(others);
          if (responder) {
            this._lastKeyByBot.set(responder, 'hello');
            out.push({ who: responder, key: 'hello', delay: this._delay(1.0, 2.4) });
          }
        }
        return out;
      }
      case 'hand': {
        this._reactedThisHand.clear();
        this._handHasUnprompted = false;
        this._allInBots.clear();
        this._showdownBest = null;
        this._turnWho = null;
        this._pot = 0;
        return [];
      }
      case 'blind': {
        this._pot = Number(event.pot ?? this._pot);
        return [];
      }
      case 'turn': {
        this._turnWho = event.who || null;
        return [];
      }
      case 'action': {
        this._turnWho = null;
        this._pot = Number(event.pot ?? this._pot);
        if (event.allIn) {
          if (BOT_SET.has(event.who)) this._allInBots.add(event.who);
          if (this._canUnprompted() && this._roll() < 0.7) {
            const candidates = this._eligibleBots(event.who);
            const bot = this._pick(candidates);
            if (bot) return this._emitUnprompted(bot, ['wow', 'you_are_bluffing']);
          }
        }
        return [];
      }
      case 'showdown': {
        this._showdownBest = event.best || null;
        return [];
      }
      case 'award': {
        const winners = Array.isArray(event.winners) ? event.winners : [];
        this._lastWinners = winners.slice();
        const awarded = Object.values(event.amounts || {}).reduce((s, n) => s + Number(n || 0), 0);
        const totalPot = Math.max(this._pot, awarded);
        this._pot = 0;

        if (!this._canUnprompted()) return [];

        const winSet = new Set(winners);
        const allInLoserSet = new Set(
          Array.from(this._allInBots).filter((b) => this._seated.has(b) && !winSet.has(b) && Number(event.stacks?.[b] ?? 0) === 0)
        );
        const allInLosers = Array.from(allInLoserSet).filter((b) => !this._reactedThisHand.has(b));
        if (allInLosers.length > 0 && this._roll() < 0.9) {
          const loser = this._pick(allInLosers);
          return this._emitUnprompted(loser, ALL_IN_LOSS_KEYS);
        }

        const isBigPot = totalPot >= BIG_POT;
        const chance = isBigPot ? 0.9 : 0.6;
        if (this._roll() >= chance) return [];

        const botWinners = winners.filter((w) => this._seated.has(w) && !this._reactedThisHand.has(w));
        const otherBots = this._eligibleBots().filter((b) => !winSet.has(b) && !allInLoserSet.has(b));

        if (botWinners.length > 0 && (otherBots.length === 0 || this._roll() < 0.45)) {
          const winner = this._pick(botWinners);
          const keys = isBigPot ? ['thanks', 'haha', 'gg'] : ['thanks', 'haha', 'not_this_time'];
          if (this._showdownBest?.[winner]?.name === 'HIGH_CARD') keys.push('i_was_bluffing');
          return this._emitUnprompted(winner, keys);
        }

        const reactor = this._pick(otherBots);
        if (!reactor) return [];
        const keys = isBigPot
          ? (this._showdownBest ? ['nice_hand', 'well_played', 'bad_beat', 'congrats'] : ['nice_hand', 'well_played', 'congrats'])
          : ['nice_hand', 'well_played', 'congrats', 'lucky'];
        return this._emitUnprompted(reactor, keys);
      }
      case 'end': {
        this._turnWho = null;
        return [];
      }
      default:
        return [];
    }
  }

  heard(from, key) {
    if (!from || BOT_SET.has(from) || !REACTIONS[key]) return [];

    const addReply = (out, bot, keys, minDelay, maxDelay) => {
      if (!bot || !this._seated.has(bot) || this._reactedThisHand.has(bot)) return false;
      const chosen = this._pickKeyForBot(bot, keys, false);
      if (!chosen) return false;
      this._reactedThisHand.add(bot);
      this._lastKeyByBot.set(bot, chosen);
      out.push({ who: bot, key: chosen, delay: this._delay(minDelay, maxDelay) });
      return true;
    };

    const out = [];
    if (key === 'nice_hand' || key === 'well_played') {
      const botWinner = this._pick(this._lastWinners.filter((w) => this._seated.has(w) && !this._reactedThisHand.has(w)));
      if (botWinner && this._roll() < 0.85) addReply(out, botWinner, ['thanks'], 0.4, 1.8);
      return out;
    }
    if (key === 'hurry_up') {
      if (this._seated.has(this._turnWho) && this._roll() < 0.85) addReply(out, this._turnWho, ['thinking'], 0.4, 1.5);
      return out;
    }

    const map = {
      hello: ['hello'],
      cheers: ['cheers'],
      good_luck: ['thanks', 'good_luck'],
      gg: ['gg'],
      haha: ['haha']
    };
    const choices = map[key];
    if (!choices) return [];

    const r = this._roll();
    const count = r < 0.12 ? 0 : r < 0.78 ? 1 : 2;
    if (count === 0) return [];

    const pool = this._eligibleBots(from);
    for (let i = 0; i < count && pool.length > 0; i += 1) {
      const idx = Math.floor(this._roll() * pool.length);
      const bot = pool.splice(idx, 1)[0];
      const minD = i === 0 ? 0.4 : 1.1;
      const maxD = i === 0 ? 1.4 : 2.5;
      addReply(out, bot, choices, minD, maxD);
    }
    return out;
  }

  gifted(from, to, key) {
    if (!to || !this._seated.has(to) || !GIFTS[key] || from === to) return [];
    if (from !== 'you' && !this._seated.has(from)) return [];
    if (from !== 'you' && this._roll() >= 0.5) return [];

    const primary = (key === 'beer' || key === 'whisky') ? 'cheers' : 'thanks';
    const fallbacks = key === 'diamond'
      ? ['wow', 'haha']
      : (primary === 'cheers' ? ['thanks', 'haha'] : ['haha', 'cheers']);
    const prev = this._lastKeyByBot.get(to);
    const chosen = prev !== primary ? primary : this._pick(fallbacks.filter((k) => k !== prev));
    if (!chosen) return [];

    this._lastKeyByBot.set(to, chosen);
    return [{ who: to, key: chosen, delay: this._delay(0.6, 1.6) }];
  }
}

export class BotGifts {
  constructor({ random = Math.random } = {}) {
    this._rand = typeof random === 'function' ? random : Math.random;
    this._time = 0;
    this._lastGiftAt = -MIN_GIFT_GAP;
    this._handsSinceGift = 2;
    this._giftedThisHand = false;
    this._seated = new Set(BOTS);
    this._allInPlayers = new Set();
  }

  sit(who) {
    if (!BOT_SET.has(who)) return;
    this._seated.add(who);
    this._allInPlayers.delete(who);
  }

  leave(who) {
    if (!BOT_SET.has(who)) return;
    this._seated.delete(who);
    this._allInPlayers.delete(who);
  }

  tick(dt) {
    if (Number.isFinite(dt) && dt > 0) this._time += dt;
  }

  _roll() {
    const v = Number(this._rand());
    if (!Number.isFinite(v)) return 0;
    return Math.max(0, Math.min(0.999999, v));
  }

  _delay(min, max) {
    return Math.round((min + this._roll() * (max - min)) * 100) / 100;
  }

  _pick(list) {
    if (!list || list.length === 0) return null;
    return list[Math.floor(this._roll() * list.length)];
  }

  _pickWeightedGift() {
    let r = this._roll();
    for (const [key, w] of GIFT_WEIGHTS) {
      if (r < w) return key;
      r -= w;
    }
    return 'coffee';
  }

  on(event) {
    if (!event || typeof event !== 'object') return [];
    switch (event.type) {
      case 'seats': {
        this._seated.clear();
        for (const [who, guest] of Object.entries(event.seated || {})) {
          if (BOT_SET.has(who) && guest) this._seated.add(who);
        }
        this._allInPlayers.clear();
        return [];
      }
      case 'leave': {
        this.leave(event.who);
        return [];
      }
      case 'join': {
        this.sit(event.who);
        return [];
      }
      case 'hand': {
        this._handsSinceGift += 1;
        this._giftedThisHand = false;
        this._allInPlayers.clear();
        return [];
      }
      case 'action': {
        if (event.allIn && event.who && (event.who === 'you' || this._seated.has(event.who))) {
          this._allInPlayers.add(event.who);
        }
        return [];
      }
      case 'award': {
        if (this._giftedThisHand || this._handsSinceGift < 3 || this._time - this._lastGiftAt < MIN_GIFT_GAP) {
          return [];
        }
        if (this._roll() >= 0.38) return [];

        const winners = Array.isArray(event.winners)
          ? event.winners.filter((p) => p === 'you' || this._seated.has(p))
          : [];
        const winSet = new Set(winners);
        const allInLosers = Array.from(this._allInPlayers).filter(
          (p) => (p === 'you' || this._seated.has(p)) && !winSet.has(p) && Number(event.stacks?.[p] ?? 0) === 0
        );

        let to = null;
        if (allInLosers.length > 0 && (winners.length === 0 || this._roll() < 0.45)) {
          to = this._pick(allInLosers);
        } else if (winners.length > 0) {
          to = this._pick(winners);
        }
        if (!to) return [];

        const from = this._pick(BOTS.filter((b) => this._seated.has(b) && b !== to));
        if (!from) return [];

        const key = this._pickWeightedGift();
        this._giftedThisHand = true;
        this._handsSinceGift = 0;
        this._lastGiftAt = this._time;
        return [{ from, to, key, delay: this._delay(0.8, 2.4) }];
      }
      default:
        return [];
    }
  }

  answered(from, to, key) {
    if (from !== 'you' || !this._seated.has(to) || !GIFTS[key]) return [];
    if (this._roll() >= 0.25) return [];
    const options = RETURN_GIFTS[key] || ['coffee'];
    const backKey = this._pick(options);
    if (!backKey) return [];
    return [{ from: to, to: from, key: backKey, delay: this._delay(4, 8) }];
  }
}
