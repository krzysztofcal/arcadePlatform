import * as THREE from 'three';
import MOTION from './motion.json';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const UP = V(0, 1, 0);
const smooth = (x) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };

/** the other hand of a movement that was measured on one hand only */
const mirrored = (d) => (d.other ||= { at: d.at.map(([x, y, z]) => [-x, y, z]), grip: d.grip.map(([x, y, z]) => [-x, y, z]), turn: d.turn.map(([x, y, z, w]) => [x, -y, -z, w]), digits: d.digits });

/**
 * Recorded movement of one hand. The numbers in motion.json were measured on films of real hands at a card table (see README).
 * A clip gives the place and the turn of the wrist and all joint angles; `keys` say where the grip has to be at some frames,
 * so the same movement reaches other places: { f: frame, to: [x, z] in seat space, yaw: turn about the vertical axis, high: raised by }.
 */
export class Film {
  constructor(name, side, keys, { from, till, rate = 1, blend = 0.22, stay = false } = {}) {
    const m = MOTION[name];
    this.first = m.first; this.fps = m.fps; this.data = m[side] || mirrored(m.R);
    this.stay = stay; this.next = []; this.speed = 0;
    this.frame = from; this.till = till; this.rate = rate; this.blend = blend; this.age = 0;
    this.keys = keys.map((k) => {
      const at = this.read('at', k.f, V()), grip = this.read('grip', k.f, V()).sub(at).applyAxisAngle(UP, k.yaw || 0);
      return { f: k.f, yaw: k.yaw || 0, off: V(k.to[0] - at.x - grip.x, k.high || 0, k.to[1] - at.z - grip.z) };
    });
    // whoever waits for a frame of a film that was broken off goes on at once
    this.done = new Promise((r) => { this.finish = (whole) => { this.over = true; r(whole); for (const n of [this, ...this.next]) if (n.there) n.there(); this.there = null; this.next = []; }; });
  }

  row(name, f) { const d = this.data[name], x = Math.min(d.length - 1, Math.max(0, f - this.first)), i = Math.min(d.length - 2, Math.floor(x)); return [d[i], d[i + 1], x - i]; }
  read(name, f, out) { const [a, b, k] = this.row(name, f); return out.set(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k); }

  /** the hand at the present frame: { at, turn, digits, grip }; the grip is the point between the fingers that hold something */
  now() {
    const f = this.frame, K = this.keys;
    let i = 0;
    while (i < K.length - 2 && f > K[i + 1].f) i += 1;
    const a = K[i], b = K[i + 1] || a, k = a === b ? 0 : smooth((f - a.f) / (b.f - a.f)), yaw = a.yaw + (b.yaw - a.yaw) * k;
    const at = this.read('at', f, V()).add(a.off.clone().lerp(b.off, k));
    const grip = this.read('grip', f, V()).sub(this.read('at', f, V())).applyAxisAngle(UP, yaw).add(at);
    const [p, q, w] = this.row('turn', f), turn = new THREE.Quaternion(...p).slerp(new THREE.Quaternion(...q), w).premultiply(new THREE.Quaternion().setFromAxisAngle(UP, yaw));
    const [c, d, u] = this.row('digits', f), digits = [0, 1, 2, 3, 4].map((n) => [0, 1, 2].map((j) => c[n * 3 + j] + (d[n * 3 + j] - c[n * 3 + j]) * u));
    return { at, turn, digits, grip };
  }

  /** seconds until a frame of the clip */
  until(f) { return Math.max(0, (f - this.frame) / this.fps / this.rate); }

  /** goes on to another frame, also backwards; the answer comes when the hand is there */
  run(till, rate = 1) { return new Promise((there) => { if (this.over) there(); else this.next.push({ till, rate, there }); }); }

  step(dt) {
    this.age += dt;
    const way = Math.sign(this.till - this.frame) || 1;
    // the pace never changes at once
    this.speed += (way * this.rate - this.speed) * (this.age < 0.03 ? 1 : 1 - Math.exp(-dt * 22));
    this.frame += dt * this.fps * this.speed;
    if ((this.till - this.frame) * way > 0) return false;
    if (this.there) { this.there(); this.there = null; }
    const n = this.next.shift();
    if (n) { this.till = n.till; this.rate = n.rate; this.there = n.there; return false; }
    this.frame = this.till;
    if (this.stay) { this.speed = 0; return false; }
    return true;
  }
}
