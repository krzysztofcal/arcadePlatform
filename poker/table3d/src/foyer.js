export class Foyer {
  constructor({ load, free, next, most = 5 } = {}) {
    this._load = typeof load === 'function' ? load : () => Promise.resolve();
    this._free = typeof free === 'function' ? free : () => {};
    this._next = typeof next === 'function' ? next : () => null;
    this._most = Math.max(0, Math.floor(most));
    this._seated = new Set();
    this._leaving = new Set();
    this._waiting = null;
    this._loading = null;
    this._failed = new Set();
    this._failuresInRow = 0;
    this._gen = 0;
    this._loadToken = 0;
  }

  _count() {
    return this._seated.size
      + this._leaving.size
      + (this._waiting !== null ? 1 : 0)
      + (this._loading !== null ? 1 : 0);
  }

  _has(guest) {
    return this._seated.has(guest)
      || this._leaving.has(guest)
      || this._waiting === guest
      || this._loading === guest;
  }

  _safeFree(guest) {
    try {
      this._free(guest);
    } catch {
      // Ignore cleanup errors from caller's free callback.
    }
  }

  _pump() {
    if (this._loading !== null || this._waiting !== null) return;
    if (this._count() >= this._most || this._failuresInRow >= 3) return;

    const skip = this.loaded;
    for (const g of this._failed) skip.add(g);
    let guest = this._next(skip);
    if (guest == null && this._failed.size > 0) {
      guest = this._next(this.loaded);
    }
    if (guest == null || this._has(guest)) return;

    const gen = this._gen;
    const token = ++this._loadToken;
    this._loading = guest;
    let p;
    try {
      p = Promise.resolve(this._load(guest));
    } catch (err) {
      p = Promise.reject(err);
    }
    p.then(
      () => {
        if (gen !== this._gen || token !== this._loadToken || this._loading !== guest) return;
        this._loading = null;
        this._waiting = guest;
        this._failed.delete(guest);
        this._failuresInRow = 0;
      },
      () => {
        if (gen !== this._gen || token !== this._loadToken || this._loading !== guest) return;
        this._loading = null;
        this._safeFree(guest);
        this._failed.add(guest);
        this._failuresInRow += 1;
        if (this._failuresInRow < 3) this._pump();
      }
    );
  }

  begin(guests = []) {
    this._gen += 1;
    this._seated.clear();
    this._leaving.clear();
    this._waiting = null;
    this._loading = null;
    this._failed.clear();
    this._failuresInRow = 0;
    for (const g of guests) {
      if (g != null) this._seated.add(g);
    }
    this._pump();
  }

  /** a new hand: after a lost connection it is time to try again */
  again() {
    this._failuresInRow = 0;
    this._pump();
  }

  ready(guest) {
    if (guest == null) return false;
    return this._seated.has(guest) || this._waiting === guest;
  }

  sat(guest) {
    if (guest == null) return;
    if (this._waiting === guest) this._waiting = null;
    if (this._loading === guest) this._loading = null;
    this._leaving.delete(guest);
    this._failed.delete(guest);
    this._seated.add(guest);
    this._failuresInRow = 0;
    this._pump();
  }

  leaving(guest) {
    if (guest == null || !this._has(guest)) return;
    this._seated.delete(guest);
    if (this._waiting === guest) this._waiting = null;
    if (this._loading === guest) this._loading = null;
    this._leaving.add(guest);
  }

  out(guest) {
    if (guest == null || !this._has(guest)) return;
    this._seated.delete(guest);
    this._leaving.delete(guest);
    if (this._waiting === guest) this._waiting = null;
    if (this._loading === guest) this._loading = null;
    this._safeFree(guest);
    this._failuresInRow = 0;
    this._pump();
  }

  /** whoever is ready does not suit the player who has come: somebody else gets ready */
  other() {
    const guest = this._waiting;
    if (guest === null) return;
    this._waiting = null;
    this._safeFree(guest);
    this._pump();
  }

  /** somebody who is ready to come in, or null */
  get waiting() { return this._waiting; }

  get loaded() {
    const out = new Set(this._seated);
    for (const g of this._leaving) out.add(g);
    if (this._waiting !== null) out.add(this._waiting);
    if (this._loading !== null) out.add(this._loading);
    return out;
  }
}
