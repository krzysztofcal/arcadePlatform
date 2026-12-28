import { evaluateBestHand } from '../../../ws-server/poker/shared/settlement/poker-eval.mjs';
import { toCardCodes } from '../../../ws-server/poker/shared/poker-primitives.mjs';
import { GUESTS } from './visits.js';

export const SETTINGS_KEY = 'arcade_3d_poker_settings_v1';
export const DEFAULT_SETTINGS = {
  autoNext: true,
  bubbles: true,
  reactionHistory: true,
  botReactions: true,
  handHint: true,
  celebrations: true,
  autoRebuy: false
};
export const AUTO_NEXT_SECONDS = 4;
export const PREACTION_DELAY_SECONDS = 0.35;
export const HISTORY_MAX = 20;
export const REACTION_HISTORY_MAX = 25;
export const REACTION_HISTORY_TTL_MS = 10 * 60 * 1000;
const BIG_POT_MIN = 3 * 500;
const WIN_STREAK_MIN = 3;
const START_STACK = 500;
const HAND_RANK = {
  HIGH_CARD: 1,
  PAIR: 2,
  TWO_PAIR: 3,
  TRIPS: 4,
  STRAIGHT: 5,
  FLUSH: 6,
  FULL_HOUSE: 7,
  QUADS: 8,
  STRAIGHT_FLUSH: 9,
  ROYAL_FLUSH: 10
};
const BIG_HAND_RANK = {
  STRAIGHT: 5,
  FLUSH: 6,
  FULL_HOUSE: 7,
  QUADS: 8,
  STRAIGHT_FLUSH: 9,
  ROYAL_FLUSH: 10
};

export const POKER_HANDS = [
  {
    key: 'ROYAL_FLUSH',
    pl: { name: 'Poker królewski', desc: 'A, K, Q, J, 10 w tym samym kolorze (najwyższy poker)' },
    en: { name: 'Royal Flush', desc: 'A, K, Q, J, 10 of the same suit (Ace-high straight flush)' },
    cards: ['AS', 'KS', 'QS', 'JS', 'TS']
  },
  {
    key: 'STRAIGHT_FLUSH',
    pl: { name: 'Poker', desc: 'Pięć kolejnych kart w tym samym kolorze' },
    en: { name: 'Straight Flush', desc: 'Five consecutive cards of the same suit' },
    cards: ['9D', '8D', '7D', '6D', '5D']
  },
  {
    key: 'QUADS',
    pl: { name: 'Kareta', desc: 'Cztery karty o tej samej wartości' },
    en: { name: 'Four of a Kind', desc: 'Four cards of the same numerical rank' },
    cards: ['AC', 'AD', 'AH', 'AS', '9S']
  },
  {
    key: 'FULL_HOUSE',
    pl: { name: 'Full', desc: 'Trójka połączona z parą' },
    en: { name: 'Full House', desc: 'Three of a kind combined with a pair' },
    cards: ['QS', 'QH', 'QD', 'JC', 'JH']
  },
  {
    key: 'FLUSH',
    pl: { name: 'Kolor', desc: 'Dowolne pięć kart w tym samym kolorze, nie po kolei' },
    en: { name: 'Flush', desc: 'Any five cards of the same suit, not in sequence' },
    cards: ['AD', 'JD', '9D', '7D', '2D']
  },
  {
    key: 'STRAIGHT',
    pl: { name: 'Strit', desc: 'Pięć kolejnych kart w różnych kolorach' },
    en: { name: 'Straight', desc: 'Five consecutive cards in rank, mixed suits' },
    cards: ['9S', '8D', '7H', '6C', '5S']
  },
  {
    key: 'TRIPS',
    pl: { name: 'Trójka', desc: 'Trzy karty o tej samej wartości' },
    en: { name: 'Three of a Kind', desc: 'Three cards of the same numerical rank' },
    cards: ['9S', '9H', '9D', 'KC', '2D']
  },
  {
    key: 'TWO_PAIR',
    pl: { name: 'Dwie pary', desc: 'Dwie różne pary' },
    en: { name: 'Two Pair', desc: 'Two distinct pairs of equal rank' },
    cards: ['AS', 'AD', 'QC', 'QH', '4S']
  },
  {
    key: 'PAIR',
    pl: { name: 'Jedna para', desc: 'Dwie karty o tej samej wartości' },
    en: { name: 'One Pair', desc: 'Two cards of the same numerical rank' },
    cards: ['9D', '9S', 'JH', '7C', '2D']
  },
  {
    key: 'HIGH_CARD',
    pl: { name: 'Wysoka karta', desc: 'Najwyższa pojedyncza karta, gdy brak innego układu' },
    en: { name: 'High Card', desc: 'Highest single card when no other hand is made' },
    cards: ['AS', 'KD', '9H', '6C', '2S']
  }
];

const SUIT_SET = new Set(['S', 'H', 'D', 'C']);
const RANK_MAP = { A: 14, K: 13, Q: 12, J: 11, T: 10 };
const MAKING_COUNT = {
  HIGH_CARD: 1,
  PAIR: 2,
  TWO_PAIR: 4,
  TRIPS: 3,
  STRAIGHT: 5,
  FLUSH: 5,
  FULL_HOUSE: 5,
  QUADS: 4,
  STRAIGHT_FLUSH: 5,
  ROYAL_FLUSH: 5
};

function parseCard(card) {
  if (typeof card === 'string') {
    const code = card.trim().toUpperCase();
    if (code.length < 2) return null;
    const suit = code.slice(-1);
    if (!SUIT_SET.has(suit)) return null;
    const rawRank = code.slice(0, -1);
    const r = RANK_MAP[rawRank] ?? Number(rawRank);
    if (!Number.isInteger(r) || r < 2 || r > 14) return null;
    const normRank = r === 10 ? 'T' : rawRank;
    return { r, s: suit, code: `${normRank}${suit}` };
  }
  if (card && typeof card === 'object') {
    const code = toCardCodes([card])[0];
    return code ? parseCard(code) : null;
  }
  return null;
}

/**
 * Evaluate the best poker hand for 2, 5, 6, or 7 cards using the shared engine evaluator.
 * Returns { name, cards } where cards are only the cards that form the made hand.
 */
export function bestOf(hole = [], board = []) {
  const holeCards = (Array.isArray(hole) ? hole : []).map(parseCard).filter(Boolean);
  const boardCards = (Array.isArray(board) ? board : []).map(parseCard).filter(Boolean);
  const all = holeCards.concat(boardCards);
  if (all.length === 2) {
    const [a, b] = all;
    if (a.code === b.code) return null;
    if (a.r === b.r) return { name: 'PAIR', cards: [a.code, b.code] };
    return { name: 'HIGH_CARD', cards: [a.r >= b.r ? a.code : b.code] };
  }
  if (all.length < 5) return null;
  const hand = evaluateBestHand(all);
  const isRoyal = hand.name === 'STRAIGHT_FLUSH' && hand.ranks?.[0] === 14;
  const name = isRoyal ? 'ROYAL_FLUSH' : hand.name;
  const count = MAKING_COUNT[name] || 5;
  return { name, cards: hand.best5.slice(0, count).map((c) => c.code) };
}

/**
 * Evaluate the best 5-card hand and return { name, cards, best5 }.
 * `cards` holds the making cards ([] for HIGH_CARD), `best5` holds all 5 cards in evaluation order.
 */
export function bestFiveOf(hole = [], board = []) {
  const holeCards = (Array.isArray(hole) ? hole : []).map(parseCard).filter(Boolean);
  const boardCards = (Array.isArray(board) ? board : []).map(parseCard).filter(Boolean);
  const all = holeCards.concat(boardCards);
  if (all.length < 5) return null;
  const hand = evaluateBestHand(all);
  const isRoyal = hand.name === 'STRAIGHT_FLUSH' && hand.ranks?.[0] === 14;
  const name = isRoyal ? 'ROYAL_FLUSH' : hand.name;
  const count = name === 'HIGH_CARD' ? 0 : (MAKING_COUNT[name] || 5);
  const best5 = hand.best5.map((c) => c.code);
  return { name, cards: best5.slice(0, count), best5 };
}

/** Pure state machine for pre-selected off-turn actions. */
export class Ahead {
  constructor() {
    this._slot = null;
    this._mode = null;
    this._amount = null;
  }

  get slot() {
    return this._slot;
  }

  get mode() {
    return this._mode;
  }

  get amount() {
    return this._amount;
  }

  choose(slot, legal, amount = null) {
    if (this._slot === slot) {
      this.clear();
      return false;
    }
    if (!legal || typeof legal !== 'object') return false;
    if (slot === 'fold') {
      if (!legal.canFold) return false;
      this._slot = 'fold';
      this._mode = 'FOLD';
      this._amount = null;
      return true;
    }
    if (slot === 'call') {
      const callAmt = Number(legal.call ?? 0);
      if (callAmt > 0) {
        this._slot = 'call';
        this._mode = 'CALL';
        this._amount = callAmt;
        return true;
      }
      if (legal.canCheck) {
        this._slot = 'call';
        this._mode = 'CHECK';
        this._amount = 0;
        return true;
      }
      return false;
    }
    if (slot === 'allIn') {
      if (!legal.raiseKind || legal.allIn == null) return false;
      this._slot = 'allIn';
      this._mode = 'ALL_IN';
      this._amount = null;
      return true;
    }
    if (slot === 'bet') {
      if (!legal.raiseKind || !this._within(amount, legal)) return false;
      this._slot = 'bet';
      this._mode = legal.raiseKind;
      this._amount = amount;
      return true;
    }
    return false;
  }

  _within(amount, legal) {
    return Number.isFinite(amount) && legal.minRaise != null && legal.maxRaise != null && amount >= legal.minRaise && amount <= legal.maxRaise;
  }

  /** the slider moves while the bet is already chosen */
  resize(amount, legal) {
    if (this._slot === 'bet' && legal && this._within(amount, legal)) this._amount = amount;
  }

  sync(legal) {
    if (!this._slot) return { active: false, cancelled: false, slot: null };
    if (!legal || typeof legal !== 'object') {
      this.clear();
      return { active: false, cancelled: true, slot: null };
    }
    let valid = false;
    if (this._mode === 'FOLD') {
      valid = Boolean(legal.canFold || legal.canCheck);
    } else if (this._mode === 'CHECK') {
      valid = Boolean(legal.canCheck && !(Number(legal.call ?? 0) > 0));
    } else if (this._mode === 'CALL') {
      valid = Number(legal.call ?? 0) === this._amount && this._amount > 0;
    } else if (this._mode === 'ALL_IN') {
      valid = Boolean(legal.raiseKind && legal.allIn != null);
    } else if (this._slot === 'bet') {
      valid = legal.raiseKind === this._mode && this._within(this._amount, legal);
    }
    if (!valid) {
      this.clear();
      return { active: false, cancelled: true, slot: null };
    }
    return { active: true, cancelled: false, slot: this._slot };
  }

  take(legal) {
    if (!this._slot) return { action: null, cancelled: false };
    const mode = this._mode;
    const amount = this._amount;
    this.clear();
    if (!legal || typeof legal !== 'object') {
      return { action: null, cancelled: true };
    }
    if (mode === 'FOLD') {
      if (legal.canCheck && !(Number(legal.call ?? 0) > 0)) {
        return { action: { type: 'CHECK' }, cancelled: false };
      }
      if (legal.canFold) return { action: { type: 'FOLD' }, cancelled: false };
      return { action: null, cancelled: true };
    }
    if (mode === 'CHECK') {
      if (legal.canCheck && !(Number(legal.call ?? 0) > 0)) {
        return { action: { type: 'CHECK' }, cancelled: false };
      }
      return { action: null, cancelled: true };
    }
    if (mode === 'CALL') {
      if (Number(legal.call ?? 0) === amount && amount > 0) {
        return { action: { type: 'CALL' }, cancelled: false };
      }
      return { action: null, cancelled: true };
    }
    if (mode === 'ALL_IN') {
      if (legal.raiseKind && legal.allIn != null) {
        return { action: { type: legal.raiseKind, amount: legal.allIn }, cancelled: false };
      }
      return { action: null, cancelled: true };
    }
    if (mode === 'BET' || mode === 'RAISE') {
      if (legal.raiseKind === mode && this._within(amount, legal)) return { action: { type: mode, amount }, cancelled: false };
    }
    return { action: null, cancelled: true };
  }

  clear() {
    this._slot = null;
    this._mode = null;
    this._amount = null;
  }
}

/** Pure ring buffer of finished hands for the current visit, newest first. */
export class History {
  constructor({ max = HISTORY_MAX, now = () => Date.now() } = {}) {
    this._max = Math.max(1, Math.floor(max));
    this._now = typeof now === 'function' ? now : () => Date.now();
    this._seated = {};
    this._entries = [];
    this._hand = null;
  }

  get entries() {
    return this._entries.slice();
  }

  clear() {
    this._seated = {};
    this._entries = [];
    this._hand = null;
  }

  _nameOf(who) {
    if (who === 'you') return 'you';
    const guest = this._seated[who];
    if (guest && GUESTS[guest]?.name) return GUESTS[guest].name;
    return guest || who;
  }

  on(event) {
    if (!event || typeof event !== 'object') return;
    switch (event.type) {
      case 'seats': {
        this._seated = { ...(event.seated || {}) };
        break;
      }
      case 'leave': {
        if (event.who) this._seated[event.who] = null;
        break;
      }
      case 'join': {
        if (event.who) this._seated[event.who] = event.guest || null;
        break;
      }
      case 'hand': {
        const names = { you: 'you' };
        for (const id of Object.keys(this._seated)) {
          names[id] = this._nameOf(id);
        }
        this._hand = {
          handNo: event.handNo,
          names,
          startStackYou: Number(event.stacks?.you ?? 0),
          hole: [],
          board: [],
          potTotal: 0,
          refundAmount: 0,
          showdownBest: null,
          award: null
        };
        break;
      }
      case 'blind': {
        if (this._hand) this._hand.potTotal = Number(event.pot ?? this._hand.potTotal);
        break;
      }
      case 'deal': {
        if (this._hand) this._hand.hole = Array.isArray(event.you) ? event.you.slice() : [];
        break;
      }
      case 'action': {
        if (this._hand) this._hand.potTotal = Number(event.pot ?? this._hand.potTotal);
        break;
      }
      case 'street': {
        if (!this._hand) break;
        this._hand.board = Array.isArray(event.board)
          ? event.board.slice()
          : this._hand.board.concat(event.cards || []);
        this._hand.potTotal = Number(event.pot ?? this._hand.potTotal);
        break;
      }
      case 'showdown': {
        if (this._hand) this._hand.showdownBest = event.best || {};
        break;
      }
      case 'refund': {
        if (this._hand) this._hand.refundAmount += Number(event.amount ?? 0);
        break;
      }
      case 'award': {
        if (!this._hand) break;
        const pots = Array.isArray(event.pots) ? event.pots : [];
        const pot = pots.length > 0
          ? pots.reduce((sum, p) => sum + Number(p?.amount ?? 0), 0)
          : Math.max(0, this._hand.potTotal - this._hand.refundAmount);
        const winnersList = Array.isArray(event.winners) ? event.winners : [];
        const amounts = event.amounts || {};
        const seen = new Set();
        const winners = [];
        for (const who of winnersList) {
          if (seen.has(who)) continue;
          seen.add(who);
          const amount = Number(amounts[who] ?? 0);
          if (amount <= 0) continue;
          winners.push({
            who,
            name: this._hand.names[who] || this._nameOf(who),
            amount,
            handName: this._hand.showdownBest?.[who]?.name || null
          });
        }
        this._hand.award = { pot, winners };
        break;
      }
      case 'end': {
        if (!this._hand) break;
        const endStackYou = Number(event.stacks?.you ?? 0);
        const yourResult = endStackYou - this._hand.startStackYou;
        const pot = this._hand.award
          ? this._hand.award.pot
          : Math.max(0, this._hand.potTotal - this._hand.refundAmount);
        const winners = this._hand.award ? this._hand.award.winners : [];
        this._entries.unshift({
          handNo: this._hand.handNo,
          time: this._now(),
          pot,
          board: this._hand.board.slice(),
          hole: this._hand.hole.slice(),
          yourResult,
          showdown: Boolean(this._hand.showdownBest),
          winners
        });
        if (this._entries.length > this._max) this._entries.length = this._max;
        this._hand = null;
        break;
      }
    }
  }
}

function compareRankArrays(a, b) {
  const len = Math.max(a.length, b.length);
  for (let i = 0; i < len; i += 1) {
    const diff = (a[i] || 0) - (b[i] || 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

/** Pure big-win detector fed with table events. */
export class Wins {
  constructor() {
    this.reset();
  }

  reset() {
    this._seated = {};
    this._streaks = {};
    this._sittingOut = false;
    this._hand = null;
  }

  on(event) {
    if (!event || typeof event !== 'object') return null;
    switch (event.type) {
      case 'seats': {
        this._seated = { ...(event.seated || {}) };
        this._streaks = {};
        return null;
      }
      case 'leave': {
        if (event.who) {
          this._seated[event.who] = null;
          this._streaks[event.who] = 0;
        }
        return null;
      }
      case 'join': {
        if (event.who) {
          this._seated[event.who] = event.guest || null;
          this._streaks[event.who] = 0;
        }
        return null;
      }
      case 'sit': {
        if (event.who === 'you') {
          this._sittingOut = Boolean(event.out);
          if (this._sittingOut) this._streaks.you = 0;
        }
        return null;
      }
      case 'hand': {
        const order = Array.isArray(event.order) ? event.order.slice() : [];
        if (this._sittingOut || !order.includes('you')) {
          this._streaks.you = 0;
        }
        this._hand = {
          order,
          folded: new Set(),
          showdown: null
        };
        return null;
      }
      case 'action': {
        if (this._hand && event.action === 'FOLD' && event.who) {
          this._hand.folded.add(event.who);
          this._streaks[event.who] = 0;
        }
        return null;
      }
      case 'showdown': {
        if (this._hand) {
          this._hand.showdown = {
            hands: event.hands || {},
            best: event.best || {}
          };
        }
        return null;
      }
      case 'award': {
        if (!this._hand) return null;
        const hand = this._hand;
        this._hand = null;

        const wonByUser = {};
        const pots = Array.isArray(event.pots) ? event.pots : [];
        if (pots.length > 0) {
          for (const pot of pots) {
            if (!pot || typeof pot.returnUserId === 'string') continue;
            const potWinners = Array.isArray(pot.winners) ? pot.winners : [];
            for (const who of potWinners) {
              const share = Number(pot.shares?.[who] ?? 0);
              if (share > 0) wonByUser[who] = (wonByUser[who] || 0) + share;
            }
          }
        } else if (event.amounts && typeof event.amounts === 'object') {
          for (const [who, amt] of Object.entries(event.amounts)) {
            const n = Number(amt ?? 0);
            if (n > 0) wonByUser[who] = n;
          }
        }

        const participants = new Set(hand.order);
        for (const who of Object.keys(wonByUser)) participants.add(who);
        for (const who of participants) {
          if (hand.folded.has(who) || !(wonByUser[who] > 0)) {
            this._streaks[who] = 0;
          } else {
            this._streaks[who] = (this._streaks[who] || 0) + 1;
          }
        }
        if (this._sittingOut) this._streaks.you = 0;

        const contestedWinners = Object.keys(wonByUser).filter((who) => wonByUser[who] > 0);
        if (contestedWinners.length === 0) return null;

        // 1. Straight or better at a real showdown (best hand first, 'you' first on tie)
        if (hand.showdown) {
          const bestHands = [];
          for (const who of contestedWinners) {
            const entry = hand.showdown.best?.[who];
            const name = entry?.name;
            if (!name || !(BIG_HAND_RANK[name] >= BIG_HAND_RANK.STRAIGHT)) continue;
            const parsed = Array.isArray(entry.cards) ? entry.cards.map(parseCard).filter(Boolean) : [];
            if (parsed.length !== 5) continue;
            let evaluated;
            try {
              evaluated = evaluateBestHand(parsed);
            } catch {
              continue;
            }
            const evalRank = evaluated.name === 'STRAIGHT_FLUSH' && evaluated.ranks?.[0] === 14
              ? BIG_HAND_RANK.ROYAL_FLUSH
              : BIG_HAND_RANK[evaluated.name] || BIG_HAND_RANK[name];
            bestHands.push({
              who,
              name,
              cards: parsed.map((c) => c.code),
              evalRank,
              ranks: evaluated.ranks || []
            });
          }
          if (bestHands.length > 0) {
            bestHands.sort((a, b) => {
              if (b.evalRank !== a.evalRank) return b.evalRank - a.evalRank;
              const cmp = compareRankArrays(b.ranks, a.ranks);
              if (cmp !== 0) return cmp;
              if (a.who === 'you' && b.who !== 'you') return -1;
              if (b.who === 'you' && a.who !== 'you') return 1;
              return a.who.localeCompare(b.who);
            });
            const pick = bestHands[0];
            return { kind: 'hand', who: pick.who, name: pick.name, cards: pick.cards };
          }
        }

        // 2. Monster pot (>= 3 x 500 from contested pots; refunds never count)
        const bigPots = contestedWinners
          .filter((who) => wonByUser[who] >= BIG_POT_MIN)
          .map((who) => ({ who, amount: wonByUser[who] }));
        if (bigPots.length > 0) {
          bigPots.sort((a, b) => {
            if (a.who === 'you' && b.who !== 'you') return -1;
            if (b.who === 'you' && a.who !== 'you') return 1;
            if (b.amount !== a.amount) return b.amount - a.amount;
            return a.who.localeCompare(b.who);
          });
          return { kind: 'pot', who: bigPots[0].who, amount: bigPots[0].amount };
        }

        // 3. Win streak >= 3 hands in a row
        const streaks = contestedWinners
          .filter((who) => (this._streaks[who] || 0) >= WIN_STREAK_MIN)
          .map((who) => ({ who, count: this._streaks[who] }));
        if (streaks.length > 0) {
          streaks.sort((a, b) => {
            if (a.who === 'you' && b.who !== 'you') return -1;
            if (b.who === 'you' && a.who !== 'you') return 1;
            if (b.count !== a.count) return b.count - a.count;
            return a.who.localeCompare(b.who);
          });
          return { kind: 'streak', who: streaks[0].who, count: streaks[0].count };
        }

        return null;
      }
      case 'end': {
        this._hand = null;
        return null;
      }
      default:
        return null;
    }
  }
}

export function normalizeSettings(raw) {
  return {
    autoNext: raw?.autoNext !== false,
    bubbles: raw?.bubbles !== false,
    reactionHistory: raw?.reactionHistory !== false,
    botReactions: raw?.botReactions !== false,
    handHint: raw?.handHint !== false,
    celebrations: raw?.celebrations !== false,
    autoRebuy: raw?.autoRebuy === true
  };
}

export function loadSettings(storage) {
  try {
    const store = storage === undefined
      ? (typeof globalThis.localStorage !== 'undefined' ? globalThis.localStorage : null)
      : storage;
    if (!store || typeof store.getItem !== 'function') return { ...DEFAULT_SETTINGS };
    const raw = store.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    return normalizeSettings(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings, storage) {
  const clean = normalizeSettings(settings);
  try {
    const store = storage === undefined
      ? (typeof globalThis.localStorage !== 'undefined' ? globalThis.localStorage : null)
      : storage;
    if (store && typeof store.setItem === 'function') {
      store.setItem(SETTINGS_KEY, JSON.stringify(clean));
    }
  } catch {
    // ignore storage errors
  }
  return clean;
}

/** Game-time countdown for automatically starting the next hand. */
export class AutoNext {
  constructor(seconds = AUTO_NEXT_SECONDS) {
    this._duration = seconds;
    this._left = 0;
    this._armed = false;
  }

  get armed() {
    return this._armed;
  }

  get left() {
    return this._left;
  }

  get secondsLeft() {
    return this._armed ? Math.max(0, Math.ceil(this._left)) : 0;
  }

  start(seconds = this._duration) {
    this._left = seconds;
    this._armed = true;
  }

  stop() {
    this._armed = false;
    this._left = 0;
  }

  tick(dt, { enabled = true, paused = false } = {}) {
    if (!this._armed || !enabled || paused) {
      return { armed: this._armed, sec: this.secondsLeft, trigger: false };
    }
    const step = Number.isFinite(dt) && dt > 0 ? dt : 0;
    this._left = Math.max(0, this._left - step);
    if (this._left <= 0) {
      this.stop();
      return { armed: false, sec: 0, trigger: true };
    }
    return { armed: true, sec: Math.ceil(this._left), trigger: false };
  }
}

/** Pure bounded reaction history for the current visit (newest last, 10-minute TTL). */
export class ReactionHistory {
  constructor({ max = REACTION_HISTORY_MAX, ttlMs = REACTION_HISTORY_TTL_MS, now = () => Date.now() } = {}) {
    this._max = Math.max(1, Math.floor(max));
    this._ttlMs = Math.max(1, Math.floor(ttlMs));
    this._now = typeof now === 'function' ? now : () => Date.now();
    this._entries = [];
  }

  prune(nowMs = this._now()) {
    const cutoff = Number(nowMs) - this._ttlMs;
    this._entries = this._entries.filter((item) => item.time > cutoff);
    if (this._entries.length > this._max) {
      this._entries = this._entries.slice(-this._max);
    }
  }

  add({ who, name, key } = {}) {
    if (!who || !key) return null;
    const time = Number(this._now());
    this.prune(time);
    const entry = {
      who,
      name: typeof name === 'string' && name ? name : who,
      key,
      time
    };
    this._entries.push(entry);
    if (this._entries.length > this._max) {
      this._entries = this._entries.slice(-this._max);
    }
    return entry;
  }

  get entries() {
    this.prune();
    return this._entries.slice();
  }

  clear() {
    this._entries = [];
  }
}

/** Pure session tracker fed with table events and an injectable clock. */
export class Session {
  constructor({ now = () => Date.now(), startStack = START_STACK } = {}) {
    this._now = typeof now === 'function' ? now : () => Date.now();
    this._startStack = Math.max(0, Math.round(Number(startStack) || 0));
    this.reset();
  }

  reset() {
    this._startedAt = Number(this._now());
    this._hands = 0;
    this._won = 0;
    this._boughtIn = this._startStack;
    this._biggestPot = 0;
    this._best = null;
    this._bestEval = null;
    this._board = [];
  }

  on(event) {
    if (!event || typeof event !== 'object') return;
    switch (event.type) {
      case 'hand': {
        this._board = [];
        break;
      }
      case 'deal': {
        if (Array.isArray(event.you) && event.you.length > 0) {
          this._hands += 1;
        }
        break;
      }
      case 'street': {
        this._board = Array.isArray(event.board)
          ? event.board.slice()
          : this._board.concat(event.cards || []);
        break;
      }
      case 'rebuy': {
        if (event.who === 'you') {
          const added = Number(event.amount ?? 0);
          if (Number.isFinite(added) && added > 0) this._boughtIn += added;
        }
        break;
      }
      case 'showdown': {
        const youBest = event.best?.you;
        let parsed = Array.isArray(youBest?.cards) ? youBest.cards.map(parseCard).filter(Boolean) : [];
        let candidateName = youBest?.name || null;
        if (parsed.length !== 5 && Array.isArray(event.hands?.you)) {
          const hole = event.hands.you.map(parseCard).filter(Boolean);
          const board = this._board.map(parseCard).filter(Boolean);
          if (hole.length + board.length >= 5) {
            const evalFull = evaluateBestHand(hole.concat(board));
            parsed = evalFull.best5 || [];
            candidateName = evalFull.name === 'STRAIGHT_FLUSH' && evalFull.ranks?.[0] === 14
              ? 'ROYAL_FLUSH'
              : evalFull.name;
          }
        }
        if (parsed.length !== 5) break;
        let evaluated;
        try {
          evaluated = evaluateBestHand(parsed);
        } catch {
          break;
        }
        const evalName = evaluated.name === 'STRAIGHT_FLUSH' && evaluated.ranks?.[0] === 14
          ? 'ROYAL_FLUSH'
          : evaluated.name;
        const evalRank = HAND_RANK[evalName] || 0;
        const ranks = evaluated.ranks || [];
        if (
          !this._bestEval
          || evalRank > this._bestEval.evalRank
          || (evalRank === this._bestEval.evalRank && compareRankArrays(ranks, this._bestEval.ranks) > 0)
        ) {
          this._bestEval = { evalRank, ranks };
          this._best = {
            name: candidateName || evalName,
            cards: parsed.map((c) => c.code)
          };
        }
        break;
      }
      case 'award': {
        let wonAmount = 0;
        const pots = Array.isArray(event.pots) ? event.pots : [];
        if (pots.length > 0) {
          for (const pot of pots) {
            if (!pot || typeof pot.returnUserId === 'string') continue;
            const potWinners = Array.isArray(pot.winners) ? pot.winners : [];
            if (!potWinners.includes('you')) continue;
            const share = Number(pot.shares?.you ?? 0);
            if (share > 0) wonAmount += share;
          }
        } else if (event.amounts && typeof event.amounts === 'object') {
          const share = Number(event.amounts.you ?? 0);
          if (share > 0) wonAmount = share;
        }
        if (wonAmount > 0) {
          this._won += 1;
          if (wonAmount > this._biggestPot) this._biggestPot = wonAmount;
        }
        break;
      }
    }
  }

  summary({ stack = 0 } = {}) {
    const elapsedMs = Math.max(0, Number(this._now()) - this._startedAt);
    const cleanStack = Math.max(0, Math.round(Number(stack) || 0));
    return {
      seconds: Math.floor(elapsedMs / 1000),
      hands: this._hands,
      won: this._won,
      boughtIn: this._boughtIn,
      stack: cleanStack,
      net: cleanStack - this._boughtIn,
      biggestPot: this._biggestPot,
      best: this._best ? { name: this._best.name, cards: this._best.cards.slice() } : null
    };
  }
}
