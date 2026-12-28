import * as THREE from 'three';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const NAMES = ['t', 'f1', 'f2', 'f3', 'f4'];
// the palm looks along -z, the fingers point along +y
const THUMB = V(0.62, 0, -0.78).normalize();       // the thumb bends across the palm
const ROUND = [-86, 0, 24, 54, 88].map((a) => (a * Math.PI) / 180); // where the fingertips sit around a pile, seen from the wrist
const frame = (d, n) => { const f = d.clone().normalize(), s = n.clone().addScaledVector(f, -n.dot(f)).normalize(); return new THREE.Matrix4().makeBasis(s, f, s.clone().cross(f)); };
const clamp = THREE.MathUtils.clamp;
const smooth = (x) => { const k = clamp(x, 0, 1); return k * k * (3 - 2 * k); };

const RAD = Math.PI / 180;
// how far the joints of a real hand go, in radians: sideways, knuckle, middle joint; for the thumb: away from the hand, down, bend
const LIMIT = [[4, 46, -4, 62, 0, 48], ...[1, 2, 3, 4].map(() => [-7, 7, -10, 78, 4, 96])].map((l) => l.map((x) => x * RAD));
const CONVERGE = [0, 0.05, -0.02, -0.12, -0.22];  // bent fingers point towards the root of the thumb
/** angles of a finger for one curl number: a soft curl bends all joints alike, a fist mostly the middle ones */
const bent = (c) => [clamp(c * 0.75 * RAD, LIMIT[1][2], LIMIT[1][3]), clamp(c * (0.82 + 0.0062 * Math.max(0, c)) * RAD, LIMIT[1][4], LIMIT[1][5])];

/**
 * One detailed hand with its own skeleton. Everything is worked out in the space of a right hand; the left one is its mirror image.
 * Fingers are moved by the angles of their joints, never past what a real joint can do. The pose gives the angles; the table changes
 * only the knuckle, and something held changes all of them as little as possible. A finger that cannot reach stays relaxed.
 */
export class Hand {
  constructor(model, side, tint, size = 1) {
    const { joints, thick, thumb } = model.data;
    this.group = new THREE.Group();
    this.root = model.copy();
    this.root.scale.multiplyScalar(size);
    if (side === 'L') this.root.scale.x *= -1;
    this.group.add(this.root);
    this.mirror = side === 'L' ? -1 : 1;
    this.bones = {};
    this.root.traverse((o) => {
      if (o.isBone) this.bones[o.name] = o;
      if (o.isMesh) { this.mesh = o; o.material = o.material.clone(); o.material.color.setRGB(...tint); }
    });
    this.root.updateMatrixWorld(true);
    this.rest = {};
    // rest directions come from the joints, so mirrored matrices never enter the quaternions
    for (const [n, b] of Object.entries(this.bones)) { const q = b.quaternion.clone(); for (let p = b.parent; p && p !== this.root; p = p.parent) q.premultiply(p.quaternion); this.rest[n] = q; }
    const J = joints.map((j) => V(...j));
    this.digits = NAMES.map((name, i) => {
      const a = 1 + 4 * i, p = [J[a], J[a + 1], J[a + 2], J[a + 3]], seg = [0, 1, 2].map((k) => p[k + 1].clone().sub(p[k])), along = p[3].clone().sub(p[0]).normalize(), palm = i ? V(CONVERGE[i], 0, -1).normalize() : V(...thumb).lerp(THUMB, 0.3).normalize(), n = along.clone().cross(palm).normalize();
      return { name, i, at: p[0], l: seg.map((s) => s.length()), palm, tilt: Math.atan2(along.x, along.y), inverse: seg.map((s) => frame(s, n).invert()), r: Math.min(0.0085, Math.max(0.0055, thick[a + 3] / 2)), q: [0, 0, 0], d: V(), p: V(), pts: [V(), V(), V()], turn: [0, 0, 0] };
    });
    this.foreInverse = frame(V(0, -1, 0), V(1, 0, 0)).invert();
    this.wrist = thick[0];
    // places of the palm that could touch the table first
    this.palmSpots = [0, 1, 2, 5, 9, 13, 17].map((i) => ({ at: V(...joints[i]), r: thick[i] / 2 + 0.002 }));
    this.palmSpots.push({ at: V(...joints[0]).lerp(V(...joints[17]), 0.4), r: thick[17] / 2 + 0.006 });
    this.tmp = V();
    this.bones.fore.scale.set(0.8, 0.6, 0.8); // the cut end stays inside the cuff
  }

  /** something worn on the wrist */
  wear(thing) { this.worn = thing; this.bones.fore.scale.set(0.88, 0.6, 0.88); this.root.add(thing); }

  /** where the hand is; the bones of the fingers are worked out once, when the picture is drawn */
  placed() { this.group.updateMatrix(); this.group.matrixWorld.multiplyMatrices(this.group.parent.matrixWorld, this.group.matrix); this.root.matrixWorld.multiplyMatrices(this.group.matrixWorld, this.root.matrix); }

  /** turns a bone so that its part points along `d` and bends about `n` */
  aim(name, inverse, d, n) {
    const abs = new THREE.Quaternion().setFromRotationMatrix(frame(d, n).multiply(inverse)).multiply(this.rest[name]), b = this.bones[name];
    b.userData.abs = abs;
    const parent = b.parent.userData.abs || this.rest[b.parent.name] || new THREE.Quaternion();
    b.quaternion.copy(parent.clone().invert().multiply(abs));
  }

  /** the finger for three joint angles: places of its joints and of its tip, in the space of the hand */
  bendTo(g, [a, b, c]) {
    if (g.i) { g.d.set(Math.sin(a), Math.cos(a), 0); g.turn[0] = b; g.turn[1] = b + c; g.turn[2] = b + c * 1.55; }
    else { g.d.set(-Math.sin(a) * Math.cos(b), Math.cos(a) * Math.cos(b), -Math.sin(b)); g.turn[0] = 0; g.turn[1] = c * 0.6; g.turn[2] = c * 1.5; }
    g.p.copy(g.palm).addScaledVector(g.d, -g.palm.dot(g.d)).normalize();
    for (let k = 0; k < 3; k += 1) g.pts[k].copy(k ? g.pts[k - 1] : g.at).addScaledVector(g.d, Math.cos(g.turn[k]) * g.l[k]).addScaledVector(g.p, Math.sin(g.turn[k]) * g.l[k]);
    return g.pts[2];
  }

  /** room between a finger and what lies under it; negative: it is inside */
  room(g, q, floor) {
    this.bendTo(g, q);
    let least = 1;
    for (let k = 0; k < 3; k += 1) { const w = this.tmp.copy(g.pts[k]).applyMatrix4(this.root.matrixWorld); least = Math.min(least, w.y - floor(w.x, w.z) - g.r - (k < 2 ? 0.0015 : 0)); }
    return least;
  }

  /** the pose, with the finger laid on the table by its first joint when the table is near */
  lay(g, q, floor, own = 0) {
    const free = this.room(g, q, floor), lim = LIMIT[g.i], near = free < 0 ? 1 : (1 - smooth((free - 0.022) / 0.02)) * (1 - own);
    if (near <= 0) return q;
    // a recorded finger opens only a little; the whole hand makes up the rest
    let lo = own > 0.5 ? Math.max(lim[2], q[1] - 14 * RAD) : lim[2], hi = Math.min(lim[3], q[1] + (g.i ? 38 : 45) * RAD);
    if (free < 0) hi = q[1]; else lo = q[1];
    const with1 = (m) => this.room(g, [q[0], m, q[2]], floor);
    // a few steps between a free and a touching angle; the lower one always stays free
    let a = free < 0 ? with1(lo) : free, b = free < 0 ? free : with1(hi);
    if (b > 0) lo = hi;
    else for (let n = 0; n < 5 && a > 0.0004; n += 1) { const m = lo + (hi - lo) * clamp(a / (a - b), 0.05, 0.95), r = with1(m); if (r > 0) { lo = m; a = r; } else { hi = m; b = r; } }
    const out = [q[0], q[1] + (lo - q[1]) * near, q[2]];
    // a flat hand close to the table: the finger also has to stretch
    for (let n = 0; n < 6 && own <= 0.5 && this.room(g, out, floor) < -0.0008; n += 1) out[2] = Math.max(lim[4], out[2] * 0.75);
    return out;
  }

  /** joint angles that bring the tip to a place, staying as close to the pose as possible; null when a real finger could not do it */
  touch(g, q, goal) {
    const lim = LIMIT[g.i], x = [...q], soft = [g.i ? 0.02 : 0.008, 0.005, 0.005], h = 0.004;
    for (let n = 0; n < 9; n += 1) {
      const e = this.bendTo(g, x).clone().sub(goal), J = [0, 1, 2].map((k) => { const y = [...x]; y[k] += h; return this.bendTo(g, y).clone().sub(goal).sub(e).divideScalar(h); });
      const A = new THREE.Matrix3(), r = V(), M = [];
      for (let i = 0; i < 3; i += 1) { for (let j = 0; j < 3; j += 1) M.push(J[i].dot(J[j]) + (i === j ? soft[i] ** 2 + 2e-6 : 0)); r.setComponent(i, -(J[i].dot(e) + soft[i] ** 2 * (x[i] - q[i]))); }
      r.applyMatrix3(A.set(...M).invert());
      for (let k = 0; k < 3; k += 1) x[k] = clamp(x[k] + clamp(r.getComponent(k), -0.5, 0.5), lim[2 * k] + (k ? 0 : g.i ? g.tilt : 0), lim[2 * k + 1] + (k ? 0 : g.i ? g.tilt : 0));
    }
    g.miss = this.bendTo(g, x).distanceTo(goal);
    return x;
  }

  /**
   * pose: { curl: four angles in degrees, thumb, spread }, `floor(x, z)` height of what lies under a fingertip,
   * `chips`: { at, columns } a pile that is held, or { tips } a function that gives a place for each fingertip, `grip`: 0..1 how firmly.
   */
  update(pose, floor, chips, grip, elbow) {
    this.placed();
    // the palm never sinks into the table: the whole hand rises by what is missing
    let missing = 0;
    for (const s of this.palmSpots) { const w = this.tmp.copy(s.at).applyMatrix4(this.root.matrixWorld); missing = Math.max(missing, floor(w.x, w.z) + s.r - w.y); }
    if (missing > 0) { this.group.position.y += missing; this.placed(); }
    // a closed fist stays closed: it stops on the table as a whole instead of opening the fingers that touch
    const angles = (i) => { const [m, c] = bent(pose.curl[i - 1]); return [this.digits[i].tilt * (0.25 + 0.75 * pose.spread), m, c]; };
    const fist = (pose.fist || 0) * (1 - (pose.film ? pose.film.w : 0));
    if (fist > 0) {
      let deep = 0;
      for (let i = 1; i < 5; i += 1) deep = Math.max(deep, -this.room(this.digits[i], angles(i), floor));
      if (deep > 0) { this.group.position.y += (deep + 0.0005) * fist; this.placed(); }
    }
    const world = this.root.matrixWorld, back = world.clone().invert();
    const forward = V(0, 1, 0).transformDirection(world).setY(0).normalize(), side = V(1, 0, 0).transformDirection(world).setY(0).normalize();
    // a finger that finds no place at the side of a pile lies on top of it
    const above = (x, z) => { let y = floor(x, z); for (const o of chips.columns) if (Math.hypot(x - chips.at.x - o.x, z - chips.at.z - o.z) < o.r) y = Math.max(y, chips.at.y + o.h); return y; };
    this.digits.forEach((g, i) => {
      const t = pose.thumb;
      let q = i ? angles(i) : [(24 + pose.spread * 14 - Math.max(0, t) * 0.3) * RAD, (16 + t * 0.75) * RAD, (12 + Math.max(0, t) * 0.4) * RAD];
      // a recorded finger keeps its own angles; the table only pushes it out
      const film = pose.film;
      if (film) q = q.map((v, n) => v + (film.q[i][n] - v) * film.w);
      const loose = this.lay(g, q, grip > 0.3 && chips && chips.columns ? above : floor, Math.max(fist, film ? film.w : 0));
      // ---- contact with the thing that is held
      let goal = null;
      if (grip > 0.001 && chips) {
        if (chips.tips) goal = chips.tips(i, forward, side, g.r);
        else {
          // the nearest place on the outside of the pile, looked for on this finger's side of it
          const free = this.bendTo(g, q).clone().applyMatrix4(world);
          let best = 9;
          for (let n = -2; n <= 2; n += 1) {
            const a = ROUND[i] + n * (i ? 0.07 : 0.3), dir = forward.clone().multiplyScalar(Math.cos(a)).addScaledVector(side, Math.sin(a));
            let far = 0.012, high = 0.004;
            for (const o of chips.columns) {
              const on = o.x * dir.x + o.z * dir.z, off = Math.abs(o.x * dir.z - o.z * dir.x), sum = o.r + g.r;
              if (off < sum) { const reach = on + Math.sqrt(sum * sum - off * off); if (reach > far) { far = reach; high = o.h; } }
            }
            const at = V(chips.at.x + dir.x * far, chips.at.y + clamp(high * 0.55, g.r, 0.022), chips.at.z + dir.z * far), d = at.distanceTo(free);
            if (d < best) { best = d; goal = at; }
          }
        }
      }
      g.miss = 0;
      if (goal) { const held = this.touch(g, q, goal.applyMatrix4(back)), k = grip * (1 - smooth((g.miss - 0.012) / 0.02)); q = loose.map((v, n) => v + (held[n] - v) * k); if (this.room(g, q, floor) < 0) q = this.lay(g, q, floor); } else q = loose;
      g.q = q;
      this.bendTo(g, q);
      const nt = g.d.clone().cross(g.p).normalize();
      g.turn.forEach((a, k) => this.aim(g.name + 'abc'[k], g.inverse[k], g.d.clone().multiplyScalar(Math.cos(a)).addScaledVector(g.p, Math.sin(a)), nt));
    });
    // what the fingers could not make up by themselves is made up by the whole hand
    let deep = 0;
    for (const g of this.digits) deep = Math.max(deep, -this.room(g, g.q, floor));
    if (deep > 0) { this.group.position.y += Math.min(deep, 0.03); this.placed(); }
    if (elbow) { const e = elbow.clone().normalize().transformDirection(back); this.aim('fore', this.foreInverse, e, V(1, 0, 0)); if (this.worn) { this.worn.quaternion.setFromUnitVectors(V(0, -1, 0), e); } }
  }
}
