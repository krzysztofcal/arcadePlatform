/** Times of the live poker server (ws-server): a bot moves 2 to 4 seconds after the state before it, the next hand comes 5 seconds after a result. */
const BOT = [2, 4], REVEAL = 5;

/**
 * The clock of a pretended live server for ?tempo=live. The server does not wait for the picture: every move has a time,
 * and the scene only gets what is left of it. `late` says how many seconds the picture is behind.
 */
export class ServerPace {
  constructor({ random = Math.random } = {}) { this.random = random; this.now = 0; this.at = 0; this.ended = 0; this.late = 0; this.log = []; }

  tick(dt) { this.now += dt; }

  /** seconds until the next hand */
  rest() { return Math.max(0.3, this.at + REVEAL - this.now); }

  /** gives the event as the scene should play it */
  on(e) {
    if (e.type === 'end') { this.ended = this.now; this.late = 0; }
    if (e.type === 'hand') {
      const due = this.at + REVEAL, waited = e.handNo === 1 || this.now > Math.max(due, this.ended) + 1; // the game stood still because of the player, not of the picture
      this.at = waited ? this.now : Math.min(due, this.now);
      this.late = this.now - this.at;
    }
    if (e.type === 'action' && e.who === 'you') { this.at = this.now; this.late = 0; } // the server answers at once
    if (e.type !== 'think') return e;
    this.at += BOT[0] + this.random() * (BOT[1] - BOT[0]);
    this.late = Math.max(0, this.now - this.at);
    this.log.push(this.late);
    return { ...e, ms: Math.max(0, this.at - this.now) * 1000 };
  }
}
