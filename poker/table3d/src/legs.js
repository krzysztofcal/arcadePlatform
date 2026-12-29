import * as THREE from 'three';
import { tween, wait, ease } from './tween.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const smooth = (x) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
const UP = 0.355;               // how much higher a standing person is than a sitting one
const HALF = 0.4;               // thigh and shin
const ANKLE = 0.085;
const STEP = 0.62;
const ROUND = 14, RINGS = 17;
const DARK = { grandma: 0x0b0d0c, student: 0x10131a, marek: 0x0f111b, red: 0x0c0c0f, young: 0x0c0d10, bruno: 0x111215, nadia: 0x0c0c10, wiera: 0x0d0d10, omar: 0x10100f };
const SHOE = { grandma: 0x17100d, student: 0xb9b4aa, marek: 0x2a1a12, red: 0x0d0b0b, young: 0xa8a7a5, bruno: 0x23150e, nadia: 0x0d0b0b, wiera: 0x0d0b0b, omar: 0x2a1a12 };

let shoe = null;
/** one shoe: rings from the heel to the toe, flat below; the ankle is the origin */
function shoeShape() {
  if (shoe) return shoe;
  const rows = [[-0.075, 0.012, 0.035], [-0.07, 0.03, 0.075], [-0.045, 0.037, 0.1], [0, 0.039, 0.1], [0.04, 0.042, 0.078], [0.09, 0.047, 0.058], [0.135, 0.046, 0.048], [0.165, 0.036, 0.04], [0.182, 0.014, 0.026]];
  const pos = [], idx = [], n = 16;
  rows.forEach(([z, w, h]) => { for (let i = 0; i < n; i += 1) { const a = (i / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); pos.push(Math.sign(c) * Math.abs(c) ** 0.7 * w, (s > 0 ? s ** 0.8 * (h - 0.02) + 0.02 : 0.02 - Math.abs(s) ** 0.35 * 0.02) - ANKLE, z); } });
  for (let r = 0; r + 1 < rows.length; r += 1) for (let i = 0; i < n; i += 1) { const a = r * n + i, b = r * n + ((i + 1) % n); idx.push(a, b, a + n, b, b + n, a + n); }
  for (const [r, flip] of [[0, 1], [rows.length - 1, 0]]) for (let i = 1; i + 1 < n; i += 1) { const a = r * n; idx.push(a, ...(flip ? [a + i + 1, a + i] : [a + i, a + i + 1])); }
  shoe = new THREE.BufferGeometry();
  shoe.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  shoe.setIndex(idx);
  shoe.computeVertexNormals();
  return shoe;
}

/** Trousers and shoes. The bodies end at the top of the thighs; the legs go on from there. On the chair they are drawn once and then stay. */
class Legs {
  constructor(person, name) {
    this.person = person;
    const g = this.geometry = new THREE.BufferGeometry(), idx = [];
    this.pos = new Float32Array(2 * RINGS * ROUND * 3);
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(this.pos.length), 3));
    for (let l = 0; l < 2; l += 1) for (let r = 0; r + 1 < RINGS; r += 1) for (let i = 0; i < ROUND; i += 1) { const o = l * RINGS * ROUND, a = o + r * ROUND + i, b = o + r * ROUND + ((i + 1) % ROUND); idx.push(a, b, a + ROUND, b, b + ROUND, a + ROUND); }
    g.setIndex(idx);
    this.mesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: DARK[name] || 0x101114, roughness: 0.92, envMapIntensity: 1.2, side: THREE.DoubleSide }));
    this.shoes = [1, -1].map(() => { const m = new THREE.Mesh(shoeShape(), new THREE.MeshStandardMaterial({ color: SHOE[name] || 0x17100d, roughness: 0.55 })); m.userData.shared = true; return m; });
    this.group = new THREE.Group();
    this.group.add(this.mesh, ...this.shoes);
    this.group.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } });
    g.boundingSphere = new THREE.Sphere(V(0, 0.4, -0.95), 0.85); // walking and sitting
    person.root.add(this.group);
    this.feet = [1, -1].map((m) => ({ at: V(m * 0.1, ANKLE, -0.8), pitch: 0, turn: 0 })); // in the space of the person
    this.rest();
  }

  /** on the chair, knees under the table, as at the beginning of standing up */
  rest() { this.feet.forEach((f, l) => { const m = l ? -1 : 1; f.at.set(m * 0.085, ANKLE, -0.86); f.turn = m * 0.12; f.pitch = 0; }); this.draw(); }

  /** draws both legs from the hips to the feet */
  draw() {
    this.feet.forEach((f, l) => {
      const m = l ? -1 : 1, H = V(m * 0.084, 0.53, -1.04), A = f.at, d = A.clone().sub(H), long = Math.min(d.length(), HALF * 2 * 0.999);
      d.normalize();
      const fore = V(Math.sin(f.turn) * 0.5, 0, 1); fore.addScaledVector(d, -fore.dot(d)).normalize();
      const K = H.clone().addScaledVector(d, long / 2).addScaledVector(fore, Math.sqrt(Math.max(0, HALF * HALF - (long * long) / 4)));
      const end = A.clone().add(V(0, -0.012, 0)), at = (t) => (t < 0.5 ? H.clone().lerp(K, t * 2) : K.clone().lerp(end, t * 2 - 1));
      const curve = (t) => { const w = 0.13, a = Math.max(0, t - w), b = Math.min(1, t + w); return t < 0.02 || t > 0.98 ? at(t) : at(a).add(at(b)).add(at(t)).divideScalar(3).lerp(at(t), Math.abs(t - 0.5) > 0.3 ? 1 : smooth((Math.abs(t - 0.5) - 0.1) / 0.2)); };
      for (let r = 0; r < RINGS; r += 1) {
        const t = r / (RINGS - 1), c = curve(t), T = curve(Math.min(1, t + 0.04)).sub(curve(Math.max(0, t - 0.04))).normalize(), S = V(1, 0, 0).applyAxisAngle(V(0, 1, 0), f.turn * t), F = T.clone().cross(S).normalize();
        S.crossVectors(F, T).normalize();
        // thigh, knee, calf, hem
        const w = 0.079 - 0.022 * smooth(t / 0.5) + 0.004 * Math.sin(Math.max(0, t - 0.5) * 6), deep = 0.09 - 0.03 * smooth(t / 0.5) + 0.006 * Math.sin(Math.max(0, t - 0.5) * 6);
        for (let i = 0; i < ROUND; i += 1) {
          const a = (i / ROUND) * Math.PI * 2, fold = 1 + 0.03 * Math.sin(t * 34 + a * 2 + l) * smooth((t - 0.35) * 4) + 0.018 * Math.sin(t * 61 + a * 3), k = (l * RINGS * ROUND + r * ROUND + i) * 3;
          this.pos[k] = c.x + S.x * Math.cos(a) * w * fold + F.x * Math.sin(a) * deep * fold;
          this.pos[k + 1] = c.y + S.y * Math.cos(a) * w * fold + F.y * Math.sin(a) * deep * fold;
          this.pos[k + 2] = c.z + S.z * Math.cos(a) * w * fold + F.z * Math.sin(a) * deep * fold;
        }
      }
      this.shoes[l].position.copy(A);
      this.shoes[l].rotation.set(f.pitch, f.turn, 0, 'YXZ');
    });
    this.geometry.attributes.position.needsUpdate = true;
    this.geometry.computeVertexNormals();
  }
}

/** Chairs were part of the table; each one becomes a thing of its own that can be pulled out. */
export function freeChairs(room, crew) {
  const chairs = {}, v = V(0, 0, 0), mid = V(0, 0, 0), meshes = [];
  room.updateMatrixWorld(true);
  room.traverse((o) => { if (o.isMesh && /leather|wood/.test(o.userData.kind) && o.geometry.index) meshes.push(o); });
  for (const [who, , x, z, yaw] of crew) {
    if (who === 'dealer') continue;
    const chair = chairs[who] = new THREE.Group(), s = Math.sin(yaw), c = Math.cos(yaw);
    chair.userData = { x, z, s, c };
    for (const o of meshes) {
      const g = o.geometry, p = g.attributes.position, idx = g.index.array, mine = [], rest = [];
      for (let i = 0; i < idx.length; i += 3) {
        mid.set(0, 0, 0);
        for (let k = 0; k < 3; k += 1) mid.add(v.fromBufferAttribute(p, idx[i + k]).applyMatrix4(o.matrixWorld));
        mid.divideScalar(3);
        const dx = mid.x - x, dz = mid.z - z, side = dx * c - dz * s, back = -(dx * s + dz * c);
        (Math.abs(side) < 0.32 && back > -0.33 && back < 0.45 && mid.y > 0.004 && (mid.y < 0.55 || back > -0.12) ? mine : rest).push(idx[i], idx[i + 1], idx[i + 2]);
      }
      if (!mine.length) continue;
      g.setIndex(rest);
      const part = new THREE.BufferGeometry();
      for (const [n, a] of Object.entries(g.attributes)) part.setAttribute(n, a);
      part.setIndex(mine);
      const mesh = new THREE.Mesh(part, o.material);
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.applyMatrix4(o.matrixWorld);
      mesh.frustumCulled = false;
      chair.add(mesh);
    }
    room.add(chair);
    /** back: metres away from the table; turn: about its own middle */
    chair.put = (back, turn = 0) => { chair.userData.back = back; chair.userData.turn = turn; const q = Math.sin(turn), w = Math.cos(turn); chair.rotation.y = turn; chair.position.set(x - (x * w + z * q) - s * back, 0, z - (-x * q + z * w) - c * back); };
    chair.move = (back, turn, seconds) => { const a = chair.userData.back, b = chair.userData.turn; return tween(seconds, (k) => chair.put(a + (back - a) * k, b + (turn - b) * k)); };
    chair.put(0);
  }
  return chairs;
}

// Ways behind the chairs, in table space; both sides of the room are mirrored. The way out ends behind you.
const WAYS = {
  p1: [[-1.0, 1.02], [-1.2, 1.42], [-1.55, 1.85], [-1.75, 2.35]],
  p2: [[-1.83, -0.1], [-2.12, 0.28], [-2.14, 1.1], [-1.95, 1.8], [-1.8, 2.35]],
  p3: [[-0.93, -1.0], [-1.03, -1.42], [-1.55, -1.68], [-2.06, -1.3], [-2.15, -0.5], [-2.14, 1.0], [-1.95, 1.8], [-1.8, 2.35]]
};
WAYS.p5 = WAYS.p1.map(([x, z]) => [-x, z]);
WAYS.p4 = WAYS.p2.map(([x, z]) => [-x, z]);

/** Somebody who can stand up, walk and sit down. `seat`: { x, z, yaw } of a chair. */
export class Walker {
  constructor(person, place, name) {
    Object.assign(this, { person, place });
    this.legs = new Legs(person, name);
    this.on = false;
  }

  /** the person stands at (x, z) with the face towards `yaw`, `up` metres higher than on a chair */
  put(x, z, yaw, up) { Object.assign(this, { x, z, yaw, up }); this.place.position.set(x + Math.sin(yaw), up, z + Math.cos(yaw)); this.place.rotation.y = yaw; this.place.updateMatrixWorld(true); }

  /** a point of the floor (table space) in the space of the person */
  own(x, y, z) { return this.person.root.worldToLocal(V(x, y, z)); }

  foot(l, x, z, yaw, high = 0, pitch = 0) { const f = this.legs.feet[l]; f.at.copy(this.own(x, ANKLE + high, z)); f.turn = Math.atan2(Math.sin(yaw - this.yaw), Math.cos(yaw - this.yaw)); f.pitch = pitch; }

  /** where the hands hang; `swing` -1..1 */
  arms(swing, pace = 14) {
    for (const [s, m] of [['L', 1], ['R', -1]]) {
      const h = this.person.hands[s], k = swing * m;
      h.token = {}; h.fist = 0; h.pace = pace;
      h.at.set(m * 0.235, 0.515 + 0.03 * Math.abs(k), -1.0 + 0.15 * k); h.aim.set(m * 0.225, 0.38 + 0.03 * Math.abs(k), -0.965 + 0.2 * k);
      h.roll = m * 80; h.tip = 0; h.curl = [28, 31, 35, 40]; h.thumb = 16; h.spread = 0.1;
    }
  }

  free(on) { this.on = on; this.person.afoot = on; if (!on) this.legs.rest(); }

  sit(seat) { this.free(false); this.put(seat.x, seat.z, seat.yaw, 0); this.place.visible = true; const p = this.person; for (const s of ['L', 'R']) { const h = p.copy(p.home[s]); Object.assign(p.hands[s], h, { token: {} }); } p.lean = 0; p.look.set(0, 1.15, 1); }

  /** up from the chair with both hands on the padded edge, or down again (`down`) */
  async rise(seat, chair, down = false) {
    const p = this.person, s = Math.sin(seat.yaw), c = Math.cos(seat.yaw), left = [c, -s];
    this.free(true);
    if (!down) for (const side of ['L', 'R']) p.hands[side].token = {};
    const from = Object.fromEntries(['L', 'R'].map((side) => [side, p.copy(p.hands[side])]));
    const pose = (t) => { // 0 on the chair, 1 upright
      const lift = smooth((t - 0.22) / 0.72), bow = Math.sin(Math.min(1, t / 0.92) * Math.PI) ** 1.2, near = 0.05 * smooth(t), ahead0 = 0.14 - 0.05 * lift;
      this.put(seat.x + s * near, seat.z + c * near, seat.yaw, UP * lift);
      p.lean = 0.42 * bow;
      for (const [l, m] of [[0, 1], [1, -1]]) this.foot(l, seat.x + s * ahead0 + left[0] * m * 0.085, seat.z + c * ahead0 + left[1] * m * 0.085, seat.yaw + m * 0.12 * (1 - lift));
      // the hands push on the edge until the arms are long enough, then they hang
      const hold = smooth(t / 0.2) * (1 - smooth((t - 0.55) / 0.35)), hang = smooth((t - 0.55) / 0.4);
      for (const [side, m] of [['L', 1], ['R', -1]]) {
        const h = p.hands[side], a = down ? p.home[side] : from[side], y = UP * lift, rail = V(m * 0.2, 0.845 - y, -0.7 - near), ahead = V(m * 0.16, 0.825 - y, -0.57 - near), low = V(m * 0.235, 0.515, -1), under = V(m * 0.225, 0.38, -0.965);
        h.pace = 20; h.fist = 0; h.tip = 0;
        h.at.copy(a.at).lerp(rail, hold).lerp(low, hang); h.aim.copy(a.aim).lerp(ahead, hold).lerp(under, hang);
        // around the edge, never through it
        if (hold > 0.02 && hold < 0.98 && hang < 0.02) h.at.y += Math.sin(hold * Math.PI) * 0.05;
        h.roll = a.roll * (1 - hold) * (1 - hang) + m * 80 * hang; h.curl = [22, 24, 28, 33]; h.thumb = 12;
      }
      p.look.set(0, 1.1 - 0.35 * bow, 0.4);
    };
    const seconds = 1.35;
    if (down) { chair.move(0, 0, seconds * 0.95); await tween(seconds, (k) => pose(1 - k), ease.line); this.sit(seat); return; }
    wait(0.18).then(() => chair.move(0.36, 0, 0.75));
    await tween(seconds, pose, ease.line);
  }

  /** the way between a chair and the dark end of the room behind you */
  way(who, seat) {
    const s = Math.sin(seat.yaw), c = Math.cos(seat.yaw);
    return new THREE.CatmullRomCurve3([[seat.x + s * 0.05, seat.z + c * 0.05], ...WAYS[who]].map(([x, z]) => V(x, 0, z)), false, 'centripetal');
  }

  /** walks along the way; feet stay where they touch the floor. `from`, `to`: metres from the chair; `eyes`: a place in table space to look at while coming */
  async walk(who, seat, from, to, { speed = 1.12, eyes = null, step = () => {} } = {}) {
    const path = this.way(who, seat), back = to < from, long = Math.abs(to - from), p = this.person, q = V(0, 0, 0), d = V(0, 0, 0);
    path.arcLengthDivisions = 300;
    const all = path.getLength();
    const spot = (u) => path.getPointAt(Math.min(1, Math.max(0, u / all)), V(0, 0, 0));
    // next to the chair the face stays towards the table and turns on the way
    const yawAt = (u) => { path.getTangentAt(Math.min(1, Math.max(0, u / all)), d); if (back) d.negate(); const go = Math.atan2(d.x, d.z), k = smooth(u / 0.55); return seat.yaw + Math.atan2(Math.sin(go - seat.yaw), Math.cos(go - seat.yaw)) * k; };
    const metre = (w) => from + (back ? -w : w), clamp = (w) => Math.min(long, Math.max(0, w));
    const plant = (l, n) => { const w = clamp(n * STEP), a = spot(metre(w)), y = yawAt(metre(w)), m = l ? -1 : 1; return { x: a.x + Math.cos(y) * m * 0.085 + Math.sin(y) * 0.04, z: a.z - Math.sin(y) * m * 0.085 + Math.cos(y) * 0.04, yaw: y }; };
    this.free(true);
    const seconds = long / speed + 0.35;
    let heard = 0;
    await tween(seconds, (k) => {
      // short run-up and run-out
      const e = 0.35 / seconds, w = long * (k < e ? (k * k) / (2 * e) : k > 1 - e ? 1 - e - ((1 - k) ** 2) / (2 * e) : k - e / 2) / (1 - e), u = w / STEP, a = spot(metre(w)), yaw = yawAt(metre(w)), busy = Math.min(1, w / 0.3, (long - w) / 0.3);
      this.put(a.x, a.z, yaw, UP - 0.022 * busy + 0.016 * busy * Math.cos(u * Math.PI * 2));
      if (Math.floor(u + 0.55) > heard) { heard = Math.floor(u + 0.55); step(a.x, a.z); }
      p.lean = 0.05 * busy;
      for (const l of [0, 1]) {
        const n = l + 2 * Math.floor((u - l + 1.4) / 2), t = u - n; // n: the footprint this foot stands on or is on its way to
        const A = plant(l, t < -0.6 ? n - 2 : n), B = plant(l, n), g = t < -0.6 ? (t + 1.4) / 0.8 : 0, f = smooth(g), far = Math.hypot(B.x - A.x, B.z - A.z), lift = Math.min(1, far / 0.5);
        this.foot(l, A.x + (B.x - A.x) * f, A.z + (B.z - A.z) * f, A.yaw + Math.atan2(Math.sin(B.yaw - A.yaw), Math.cos(B.yaw - A.yaw)) * f, (0.075 * Math.sin(g * Math.PI) + (g > 0 && g < 0.4 ? 0.03 * Math.sin((g / 0.4) * Math.PI) : 0)) * lift, g > 0 ? (g < 0.5 ? 0.55 * Math.sin((g / 0.5) * Math.PI) : -0.28 * Math.sin(((g - 0.5) / 0.5) * Math.PI)) * lift : 0);
      }
      this.arms(-Math.cos(u * Math.PI) * busy);
      if (eyes && w > long * 0.35) p.look.copy(p.root.worldToLocal(q.copy(eyes))); else p.look.set(0, 1.08, 1.4);
    }, ease.line);
  }

  /** called with every picture, after the movement of the body */
  draw() { if (this.on) this.legs.draw(); }
}
