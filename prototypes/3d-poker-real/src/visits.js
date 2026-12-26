export const GUESTS = {
  grandma: { name: 'Halina', profile: 'TIGHT' },
  student: { name: 'Leon', profile: 'LOOSE' },
  marek: { name: 'Marek', profile: 'NORMAL' },
  red: { name: 'Ruta', profile: 'TIGHT' },
  young: { name: 'Kai', profile: 'LOOSE' },
  bruno: { name: 'Bruno', profile: 'TIGHT' },
  nadia: { name: 'Nadia', profile: 'LOOSE' },
  wiera: { name: 'Wiera', profile: 'NORMAL' },
  omar: { name: 'Omar', profile: 'NORMAL' }
};

const DEFAULT_CHAIRS = ['p1', 'p2', 'p3', 'p4', 'p5'];
const MIN_STACK = 2;
const BUY_IN = 500;
const AHEAD_MULT = 2.2;
const AHEAD_CHANCE = 0.35;
const MIN_VISIT = 8;
const MAX_VISIT = 20;
const MIN_EMPTY = 1;
const MAX_EMPTY = 3;
const MIN_RETURN_GAP = 2;
const FIRST_LEAVE_HAND = 3;

export class Visits {
  constructor({ random = Math.random, guests = GUESTS, chairs = DEFAULT_CHAIRS, least = 3, ready = () => true, first = null } = {}) {
    this._rand = typeof random === 'function' ? random : Math.random;
    this._guests = guests;
    const rawKeys = Object.keys(guests);
    if (first && typeof first !== 'string' && typeof first[Symbol.iterator] === 'function') {
      const seen = new Set();
      const ordered = [];
      for (const k of first) {
        if (Object.prototype.hasOwnProperty.call(guests, k) && !seen.has(k)) {
          seen.add(k);
          ordered.push(k);
        }
      }
      for (const k of rawKeys) {
        if (!seen.has(k)) ordered.push(k);
      }
      this._guestKeys = ordered;
    } else {
      this._guestKeys = rawKeys;
    }
    this._chairs = chairs.slice();
    this._least = Math.max(0, Math.min(this._chairs.length, this._guestKeys.length, Math.floor(least)));
    this._ready = typeof ready === 'function' ? ready : () => true;
    this._init();
  }

  _roll() {
    const v = Number(this._rand());
    if (!Number.isFinite(v)) return 0;
    return Math.max(0, Math.min(0.999999, v));
  }

  _int(min, max) {
    return min + Math.floor(this._roll() * (max - min + 1));
  }

  _pick(list) {
    if (!list || list.length === 0) return null;
    return list[Math.floor(this._roll() * list.length)];
  }

  _spreadStartLengths(count) {
    if (count <= 0) return [];
    if (count === 1) return [8];
    const span = MAX_VISIT - MIN_VISIT;
    const out = [];
    for (let i = 0; i < count; i += 1) {
      out.push(MIN_VISIT + Math.round((i * span) / (count - 1)));
    }
    return out;
  }

  _init() {
    this._hand = 0;
    this._seated = {};
    this._visitLen = {};
    this._handsSeated = {};
    this._emptyHands = {};
    this._emptyTarget = {};
    this._awaySince = {};
    this._lastLeftGuest = null;
    this._hasSat = new Set();

    const startCount = this._chairs.length > this._least
      ? Math.min(this._guestKeys.length, this._chairs.length - 1)
      : Math.min(this._guestKeys.length, this._chairs.length);
    const lengths = this._spreadStartLengths(startCount);

    for (let i = 0; i < this._chairs.length; i += 1) {
      const chair = this._chairs[i];
      if (i < startCount) {
        const guest = this._guestKeys[i];
        this._seated[chair] = guest;
        this._visitLen[chair] = lengths[i];
        this._handsSeated[chair] = 0;
        this._hasSat.add(guest);
      } else {
        this._seated[chair] = null;
        this._emptyHands[chair] = 0;
        this._emptyTarget[chair] = this._int(MIN_EMPTY, MAX_EMPTY);
      }
    }
    for (let i = startCount; i < this._guestKeys.length; i += 1) {
      this._awaySince[this._guestKeys[i]] = -MIN_RETURN_GAP;
    }
  }

  start() {
    this._init();
    return { ...this._seated };
  }

  get seated() {
    return { ...this._seated };
  }

  _seatedChairs() {
    return this._chairs.filter((c) => this._seated[c] !== null);
  }

  _pickLeave(stacks) {
    const seated = this._seatedChairs();
    if (this._hand < FIRST_LEAVE_HAND || seated.length <= this._least) return null;

    const busted = seated.filter((c) => Number(stacks?.[c] ?? 0) < MIN_STACK);
    if (busted.length > 0) {
      const who = this._pick(busted);
      return { who, guest: this._seated[who], reason: 'bust' };
    }

    const aheadThreshold = AHEAD_MULT * BUY_IN;
    const ahead = seated.filter((c) => Number(stacks?.[c] ?? 0) >= aheadThreshold);
    for (const who of ahead) {
      if (this._roll() < AHEAD_CHANCE) {
        return { who, guest: this._seated[who], reason: 'ahead' };
      }
    }

    const timedOut = seated
      .filter((c) => this._handsSeated[c] >= this._visitLen[c])
      .sort((a, b) => (this._handsSeated[b] - this._visitLen[b]) - (this._handsSeated[a] - this._visitLen[a]));
    if (timedOut.length > 0) {
      const who = timedOut[0];
      return { who, guest: this._seated[who], reason: 'time' };
    }
    return null;
  }

  next(skip = []) {
    const skipSet = skip instanceof Set ? skip : new Set(skip || []);
    const seatedGuests = new Set(Object.values(this._seated).filter(Boolean));
    const candidates = this._guestKeys.filter((g) => !seatedGuests.has(g) && !skipSet.has(g));
    if (candidates.length === 0) return null;

    const others = candidates.filter((g) => g !== this._lastLeftGuest);
    if (others.length === 0) return candidates[0];

    const neverSat = others.filter((g) => !this._hasSat.has(g));
    if (neverSat.length > 0) return this._pick(neverSat);

    let longest = others[0];
    let earliest = this._awaySince[longest] ?? -MIN_RETURN_GAP;
    for (let i = 1; i < others.length; i += 1) {
      const g = others[i];
      const since = this._awaySince[g] ?? -MIN_RETURN_GAP;
      if (since < earliest) {
        earliest = since;
        longest = g;
      }
    }
    return longest;
  }

  _pickJoin(excludeChair) {
    const readyChairs = this._chairs.filter(
      (c) => c !== excludeChair && this._seated[c] === null && this._emptyHands[c] >= this._emptyTarget[c]
    );
    if (readyChairs.length === 0) return null;

    const seatedGuests = new Set(Object.values(this._seated).filter(Boolean));
    const allAwayReady = this._guestKeys.filter((g) => !seatedGuests.has(g) && Boolean(this._ready(g)));
    if (allAwayReady.length === 0) return null;

    const otherAway = allAwayReady.filter((g) => g !== this._lastLeftGuest);
    const pool = otherAway.length > 0 ? otherAway : allAwayReady;
    const eligible = pool.filter((g) => this._hand - (this._awaySince[g] ?? -MIN_RETURN_GAP) >= MIN_RETURN_GAP);
    if (eligible.length === 0) return null;

    readyChairs.sort((a, b) => this._emptyHands[b] - this._emptyHands[a]);
    const who = readyChairs[0];
    const guest = this._pick(eligible);
    return { who, guest };
  }

  between(stacks) {
    this._hand += 1;

    for (const chair of this._chairs) {
      if (this._seated[chair] !== null) {
        this._handsSeated[chair] = (this._handsSeated[chair] || 0) + 1;
      } else {
        this._emptyHands[chair] = (this._emptyHands[chair] || 0) + 1;
      }
    }

    const leave = [];
    const join = [];
    let leftChair = null;

    const leaving = this._pickLeave(stacks);
    if (leaving) {
      this._seated[leaving.who] = null;
      delete this._handsSeated[leaving.who];
      delete this._visitLen[leaving.who];
      this._emptyHands[leaving.who] = 0;
      this._emptyTarget[leaving.who] = this._int(MIN_EMPTY, MAX_EMPTY);
      this._awaySince[leaving.guest] = this._hand;
      this._lastLeftGuest = leaving.guest;
      leftChair = leaving.who;
      leave.push(leaving);
    }

    const joining = this._pickJoin(leftChair);
    if (joining) {
      const taken = new Set(
        this._chairs
          .filter((c) => this._seated[c] !== null)
          .map((c) => (this._visitLen[c] || 0) - (this._handsSeated[c] || 0))
      );
      const freeLens = [];
      for (let len = MIN_VISIT; len <= MAX_VISIT; len += 1) {
        if (!taken.has(len)) freeLens.push(len);
      }
      const len = freeLens.length > 0 ? this._pick(freeLens) : this._int(MIN_VISIT, MAX_VISIT);
      this._seated[joining.who] = joining.guest;
      this._handsSeated[joining.who] = 0;
      this._visitLen[joining.who] = len;
      this._hasSat.add(joining.guest);
      delete this._emptyHands[joining.who];
      delete this._emptyTarget[joining.who];
      delete this._awaySince[joining.guest];
      join.push(joining);
    }

    return { leave, join };
  }
}
