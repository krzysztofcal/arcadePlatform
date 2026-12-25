import * as THREE from 'three';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const NAMES = ['t', 'f1', 'f2', 'f3', 'f4'];
const PALM = V(0, 0, -1);                          // the palm looks along -z, the fingers point along +y
const THUMB = V(0.62, 0, -0.78).normalize();       // the thumb bends across the palm
const ROUND = [-118, -38, 2, 42, 84].map((a) => (a * Math.PI) / 180); // where the fingertips sit around a pile, seen from the wrist
const frame = (d, n) => { const f = d.clone().normalize(), s = n.clone().addScaledVector(f, -n.dot(f)).normalize(); return new THREE.Matrix4().makeBasis(s, f, s.clone().cross(f)); };
const clamp = THREE.MathUtils.clamp;
const smooth = (x) => { const k = clamp(x, 0, 1); return k * k * (3 - 2 * k); };

/** bend of the middle joint for a finger of three parts that has to span `reach` */
function bendFor(l, reach) {
  let lo = 0, hi = 2;
  for (let i = 0; i < 11; i += 1) {
    const b = (lo + hi) / 2, x = l[0] + l[1] * Math.cos(b) + l[2] * Math.cos(b * 1.62), y = l[1] * Math.sin(b) + l[2] * Math.sin(b * 1.62);
    if (Math.hypot(x, y) > reach) lo = b; else hi = b;
  }
  return (lo + hi) / 2;
}

/**
 * One detailed hand with its own skeleton. Everything is worked out in the space of a right hand; the left one is its mirror image.
 * Each finger gets a place for its tip: from the pose, from the table under it, or from the chips it holds.
 */
export class Hand {
  constructor(model, side, tint) {
    const { joints, thick } = model.data;
    this.group = new THREE.Group();
    this.root = model.copy();
    if (side === 'L') this.root.scale.x = -1;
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
      const a = 1 + 4 * i, p = [J[a], J[a + 1], J[a + 2], J[a + 3]], seg = [0, 1, 2].map((k) => p[k + 1].clone().sub(p[k])), along = p[3].clone().sub(p[0]).normalize(), palm = i ? PALM : THUMB, n = along.clone().cross(palm).normalize();
      return { name, at: p[0], l: seg.map((s) => s.length()), along, palm, tilt: Math.atan2(along.x, along.y), inverse: seg.map((s) => frame(s, n).invert()), r: thick[a + 3] / 2 + 0.0004, down: 0 }; // down: how steeply the last part points at the table
    });
    this.foreInverse = frame(V(0, -1, 0), V(1, 0, 0)).invert();
    this.wrist = thick[0];
    // places of the palm that could touch the table first
    this.palmSpots = [0, 1, 2, 5, 9, 13, 17].map((i) => ({ at: V(...joints[i]), r: thick[i] / 2 + 0.002 }));
    this.palmSpots.push({ at: V(...joints[0]).lerp(V(...joints[17]), 0.4), r: thick[17] / 2 + 0.006 });
    this.more = 0;
    this.bones.fore.scale.set(0.84, 1, 0.84); // the cut end stays inside the cuff
  }

  /** something worn on the wrist */
  wear(thing) { this.worn = thing; const k = Math.max(1.06, this.wrist / 0.043); thing.scale.multiply(V(k, 1.05, k * 1.08)); this.root.add(thing); }

  /** turns a bone so that its part points along `d` and bends about `n` */
  aim(name, inverse, d, n) {
    const abs = new THREE.Quaternion().setFromRotationMatrix(frame(d, n).multiply(inverse)).multiply(this.rest[name]), b = this.bones[name];
    b.userData.abs = abs;
    const parent = b.parent.userData.abs || this.rest[b.parent.name] || new THREE.Quaternion();
    b.quaternion.copy(parent.clone().invert().multiply(abs));
  }

  /**
   * pose: { curl: four angles in degrees, thumb, spread }, `floor(x, z)` height of what lies under a fingertip,
   * `chips`: { at, columns } a pile that is held, or { tips } a function that gives a place for each fingertip, `grip`: 0..1 how firmly.
   */
  update(pose, floor, chips, grip, elbow) {
    this.group.updateMatrixWorld(true);
    // the palm never sinks into the table: the whole hand rises by what is missing
    let missing = this.more;
    for (const s of this.palmSpots) { const w = s.at.clone().applyMatrix4(this.root.matrixWorld); missing = Math.max(missing, floor(w.x, w.z) + s.r - w.y); }
    if (missing > 0) { this.group.position.y += missing; this.group.updateMatrixWorld(true); }
    this.more = Math.max(0, this.more - 0.002);
    const world = this.root.matrixWorld, back = world.clone().invert(), up = V(0, 1, 0).transformDirection(back);
    const forward = V(0, 1, 0).transformDirection(world).setY(0).normalize(), side = V(1, 0, 0).transformDirection(world).setY(0).normalize();
    this.digits.forEach((g, i) => {
      // ---- the tip in the free pose
      const rad = Math.PI / 180, c = (i ? pose.curl[i - 1] : 14 + pose.thumb * 0.9) * rad, open = i ? g.tilt * (0.3 + 0.7 * pose.spread) : g.tilt;
      const d = i ? V(Math.sin(open), Math.cos(open), g.along.z).normalize() : g.along, n = d.clone().cross(g.palm).normalize(), p = n.clone().cross(d);
      const turn = i ? [c * 0.75, c * 1.55, c * 2.15] : [c * 0.45, c * 0.95, c * 1.5], tip = g.at.clone();
      turn.forEach((t, k) => tip.addScaledVector(d, Math.cos(t) * g.l[k]).addScaledVector(p, Math.sin(t) * g.l[k]));
      // ---- contact with the chips
      const w = tip.applyMatrix4(world);
      const spot = chips && chips.tips && chips.tips(i, forward, side, g.r);
      if (spot) w.lerp(spot, grip * (1 - smooth((w.distanceTo(spot) - 0.1) / 0.05))); // never stretches after something far away
      else if (chips && chips.columns && grip > 0.001) {
        const a = ROUND[i], dir = forward.clone().multiplyScalar(Math.cos(a)).addScaledVector(side, Math.sin(a));
        let far = 0.012, high = 0.004;
        for (const q of chips.columns) {
          const along = q.x * dir.x + q.z * dir.z, off = Math.abs(q.x * dir.z - q.z * dir.x), sum = q.r + g.r;
          if (off < sum) { const reach = along + Math.sqrt(sum * sum - off * off); if (reach > far) { far = reach; high = q.h; } }
        }
        w.lerp(V(chips.at.x + dir.x * far, chips.at.y + clamp(high * 0.55, g.r, 0.022), chips.at.z + dir.z * far), grip);
      }
      // ---- the table: near it the fingertips rest on it, and they never go below
      const ground = floor(w.x, w.z) + g.r + 0.0095 * g.down, near = 1 - smooth((w.y - ground - 0.022) / 0.02);
      if (w.y < ground) w.y = ground; else if (grip < 0.5) w.y += (ground - w.y) * near * (1 - grip * 2);
      // ---- bend the three parts so that the tip gets there
      const v = w.applyMatrix4(back).sub(g.at), full = g.l[0] + g.l[1] + g.l[2], reach = clamp(v.length(), full * 0.36, full * 0.997), dt = v.normalize();
      const palm = i ? g.palm.clone().addScaledVector(up, -0.35).normalize() : g.palm, nt = dt.clone().cross(palm).normalize(), pt = nt.clone().cross(dt), b = bendFor(g.l, reach);
      const f = Math.atan2(g.l[1] * Math.sin(b) + g.l[2] * Math.sin(b * 1.62), g.l[0] + g.l[1] * Math.cos(b) + g.l[2] * Math.cos(b * 1.62));
      const last = dt.clone().multiplyScalar(Math.cos(b * 1.62 - f)).addScaledVector(pt, Math.sin(b * 1.62 - f));
      g.down += (Math.max(0, -last.dot(up)) - g.down) * 0.6;
      const joint = g.at.clone();
      [-f, b - f].forEach((t, k) => { // middle joints
        joint.addScaledVector(dt, Math.cos(t) * g.l[k]).addScaledVector(pt, Math.sin(t) * g.l[k]);
        const q = joint.clone().applyMatrix4(world), under = floor(q.x, q.z) + g.r + 0.002 - q.y;
        if (under > 0) this.more = Math.max(this.more, Math.min(0.03, under + 0.002));
      });
      [-f, b - f, b * 1.62 - f].forEach((t, k) => this.aim(g.name + 'abc'[k], g.inverse[k], dt.clone().multiplyScalar(Math.cos(t)).addScaledVector(pt, Math.sin(t)), nt));
    });
    if (elbow) { const e = elbow.clone().normalize().transformDirection(back); this.aim('fore', this.foreInverse, e, V(1, 0, 0)); if (this.worn) { const m = e.clone().multiplyScalar(0.62).add(V(0, -0.38, 0)).normalize(); this.worn.quaternion.setFromUnitVectors(V(0, -1, 0), m); this.worn.position.copy(m).multiplyScalar(0.001); } }
  }
}
