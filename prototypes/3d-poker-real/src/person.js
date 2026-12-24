import * as THREE from 'three';
import { tween, ease } from './tween.js';

/** Skin: light wraps around the form and turns red at the edge of the shadow, like real skin. */
export function makeSkin(source, wrap) {
  const m = new THREE.MeshPhysicalMaterial({
    map: source.map, normalMap: source.normalMap, normalScale: source.normalScale, roughnessMap: source.roughnessMap,
    roughness: 1, metalness: 0, specularIntensity: 0.55, sheen: 0.18, sheenRoughness: 0.55, sheenColor: new THREE.Color(0.9, 0.72, 0.6)
  });
  m.onBeforeCompile = (s) => {
    s.uniforms.wrap = { value: new THREE.Vector3(...wrap) };
    const direct = THREE.ShaderChunk.lights_physical_pars_fragment.replace(
      'reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );',
      'vec3 softIrradiance = clamp( ( vec3( dot( geometryNormal, directLight.direction ) ) + wrap ) / ( 1. + wrap ), 0., 1. ) * directLight.color;\n\treflectedLight.directDiffuse += softIrradiance * diffuseBRDF * ( 1.0 - F );'
    );
    if (!direct.includes('softIrradiance')) return;
    s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_pars_fragment>', 'uniform vec3 wrap;\n' + direct);
  };
  return m;
}
export const makeCloth = (source) => makeSkin(source, [0.06, 0.05, 0.05]);

const smooth = (x) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
const noise = (t, s) => Math.sin(t * 0.61 + s) * 0.5 + Math.sin(t * 1.13 + s * 2.3) * 0.3 + Math.sin(t * 2.17 + s * 4.1) * 0.2;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const Q = () => new THREE.Quaternion();
const FINGERS = ['f1', 'f2', 'f3', 'f4'];
const basis = (d, n) => {
  const f = d.clone().normalize(), s = f.clone().cross(n).normalize(), u = s.clone().cross(f).normalize();
  return new THREE.Matrix4().makeBasis(s, f, u);
};

/**
 * A seated person. All targets are in seat space: the person sits at -z and looks towards +z, x is their left.
 * The second person at the table is the same model with the root turned by 180 degrees.
 */
export class Person {
  constructor(root, clips) {
    this.root = root;
    this.bones = {};
    this.bind = {};
    root.updateMatrixWorld(true);
    root.traverse((o) => { if (o.isBone) this.bones[o.name] = o; if (o.morphTargetInfluences) this.head = o; });
    for (const [n, b] of Object.entries(this.bones)) this.bind[n] = { q: b.getWorldQuaternion(Q()), p: b.getWorldPosition(V()), local: b.quaternion.clone() };
    const mixer = new THREE.AnimationMixer(root);
    for (const clip of clips) mixer.clipAction(clip).play();
    mixer.setTime(0);
    this.rest = {};
    for (const [n, b] of Object.entries(this.bones)) this.rest[n] = b.quaternion.clone();
    this.arms = {};
    for (const s of ['L', 'R']) {
      const p = (n) => this.bind[n + s].p, tip = (f) => p(f + 'b').clone().lerp(p(f + 'a'), -1), w = p('hand');
      const forward = tip('f2').add(tip('f3')).multiplyScalar(0.5).sub(w), back = tip('f1').sub(w).cross(tip('f4').sub(w)).normalize();
      if (back.z < 0) back.negate();
      this.arms[s] = { upper: p('upper').distanceTo(p('lower')), lower: p('lower').distanceTo(w), dUpper: p('lower').clone().sub(p('upper')).normalize(), dLower: w.clone().sub(p('lower')).normalize(), back, frame: basis(forward, back) };
    }
    const hand = (x, z, ax, az, roll, curl) => ({ at: V(x, 0.783, z), aim: V(ax, 0.755, az), roll, curl, thumb: 0, elbow: V(Math.sign(x) * 0.42, 0.7, -0.8) });
    this.home = { L: hand(0.175, -0.545, 0.09, -0.36, 6, [10, 12, 14, 18]), R: hand(-0.115, -0.55, -0.015, -0.375, -4, [7, 9, 12, 16]) };
    this.hands = { L: this.copy(this.home.L), R: this.copy(this.home.R) };
    this.face = { smile: 0, frown: 0, browUp: 0 };
    this.mood = { smile: 0, frown: 0, browUp: 0 };
    this.lean = 0;
    this.look = V(0, 1.2, 0.8);
    this.yaw = this.pitch = 0;
    this.seed = Math.random() * 20;
  }

  copy(h) { return { at: h.at.clone(), aim: h.aim.clone(), roll: h.roll, curl: [...h.curl], thumb: h.thumb, elbow: h.elbow.clone() }; }

  /** move a hand to a new pose; `lift` raises it on the way */
  hand(side, to, seconds, lift = 0.03, curve = ease.io) {
    const h = this.hands[side], a = this.copy(h), b = { ...this.copy(h), ...to };
    h.token = {}; const mine = h.token;
    return tween(seconds, (k) => {
      if (h.token !== mine) return;
      h.at.lerpVectors(a.at, b.at, k); h.at.y += Math.sin(k * Math.PI) * lift;
      h.aim.lerpVectors(a.aim, b.aim, k); h.aim.y += Math.sin(k * Math.PI) * lift * 0.8;
      h.elbow.lerpVectors(a.elbow, b.elbow, k);
      h.roll = a.roll + (b.roll - a.roll) * k;
      h.thumb = a.thumb + (b.thumb - a.thumb) * k;
      h.curl = a.curl.map((c, i) => c + (b.curl[i] - c) * k);
    }, curve);
  }

  goHome(side, seconds = 0.5) { return this.hand(side, this.copy(this.home[side]), seconds); }
  leanTo(v, seconds = 0.5) { const a = this.lean; return tween(seconds, (k) => { this.lean = a + (v - a) * k; }); }

  rootQuat(bone, out) { bone.getWorldQuaternion(out); return out.premultiply(this.inv); }
  rootPos(bone, out) { bone.getWorldPosition(out); return this.root.worldToLocal(out); }
  setQuat(bone, q) {
    bone.quaternion.copy(this.rootQuat(bone.parent, Q()).invert().multiply(q));
    bone.updateWorldMatrix(false, true);
  }

  turn(name, axis, angle) {
    const b = this.bones[name];
    if (!b || !angle) return;
    const q = Q().setFromAxisAngle(axis, angle).multiply(this.rootQuat(b, Q()));
    this.setQuat(b, q);
  }

  arm(s) {
    const h = this.hands[s], A = this.arms[s], up = this.bones['upper' + s], lo = this.bones['lower' + s], hd = this.bones['hand' + s];
    const S = this.rootPos(up, V()), v = h.at.clone().sub(S), reach = Math.min(v.length(), (A.upper + A.lower) * 0.995);
    v.normalize();
    const T = S.clone().addScaledVector(v, reach), ca = (A.upper ** 2 + reach ** 2 - A.lower ** 2) / (2 * A.upper * reach);
    const p = h.elbow.clone().sub(S); p.addScaledVector(v, -p.dot(v)).normalize();
    const E = S.clone().addScaledVector(v, A.upper * ca).addScaledVector(p, A.upper * Math.sqrt(Math.max(0, 1 - ca * ca)));
    const place = (bone, name, dir, a, b) => {
      const q = this.rootQuat(bone.parent, Q()).multiply(Q().copy(this.bindParent(name)).invert()).multiply(this.bind[name].q);
      const now = dir.clone().applyQuaternion(q.clone().multiply(this.bind[name].q.clone().invert()));
      const w = Q().setFromUnitVectors(now, b.clone().sub(a).normalize()).multiply(q);
      this.setQuat(bone, w);
      return w;
    };
    place(up, 'upper' + s, A.dUpper, S, E);
    let ql = place(lo, 'lower' + s, A.dLower, E, T);
    const r = THREE.MathUtils.degToRad(h.roll), want = basis(h.aim.clone().sub(h.at), V(Math.sin(r), Math.cos(r), 0));
    const wq = Q().setFromRotationMatrix(want), hq = wq.clone().multiply(Q().setFromRotationMatrix(A.frame).invert());
    // the lower arm takes part of the wrist twist
    const ax = T.clone().sub(E).normalize(), flat = (x) => x.addScaledVector(ax, -x.dot(ax)).normalize();
    const f1 = flat(A.back.clone().applyQuaternion(ql.clone().multiply(this.bind['lower' + s].q.clone().invert()))), f2 = flat(A.back.clone().applyQuaternion(hq));
    const twist = Math.atan2(ax.dot(f1.clone().cross(f2)), f1.dot(f2));
    ql = Q().setFromAxisAngle(ax, twist * 0.55).multiply(ql);
    this.setQuat(lo, ql);
    this.setQuat(hd, hq.multiply(this.bind['hand' + s].q));
    const side = V().setFromMatrixColumn(want, 0), n = V().setFromMatrixColumn(want, 2);
    for (const [i, f] of FINGERS.entries()) {
      const c = -THREE.MathUtils.degToRad(h.curl[i]);
      this.turn(f + 'a' + s, side, c);
      this.turn(f + 'b' + s, side, c * 1.3);
    }
    if (h.thumb) { const k = THREE.MathUtils.degToRad(h.thumb) * (s === 'L' ? -1 : 1); this.turn('thumba' + s, n, k * 0.7); this.turn('thumbb' + s, n, k); }
  }

  bindParent(name) { const p = this.bones[name].parent; return this.bind[p.name] ? this.bind[p.name].q : Q(); }

  blink(t) {
    const c = (t + this.seed) % 9.7;
    let k = 0;
    for (const at of [1.3, 4.9, 5.25, 8.4]) { const d = c - at; if (d > 0 && d < 0.24) k = Math.max(k, d < 0.08 ? smooth(d / 0.08) : 1 - smooth((d - 0.08) / 0.16)); }
    return k;
  }

  update(t, dt) {
    this.inv = this.root.getWorldQuaternion(Q()).invert();
    for (const [n, b] of Object.entries(this.bones)) b.quaternion.copy(/^(hips|spine|chest|head|clav|root|rig)/.test(n) ? this.rest[n] : this.bind[n].local);
    this.root.updateMatrixWorld(true);
    const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1), breath = Math.sin(t * 1.45 + this.seed);
    this.turn('spine', X, breath * 0.006 + noise(t * 0.5, 1 + this.seed) * 0.006 + this.lean * 0.5);
    this.turn('chest', X, -breath * 0.009 + this.lean * 0.5);
    this.turn('clavL', Z, breath * 0.012);
    this.turn('clavR', Z, -breath * 0.012);
    const head = this.bones.head;
    if (head) {
      const d = this.look.clone().sub(this.rootPos(head, V())), k = 1 - Math.exp(-dt * 5);
      this.yaw += (THREE.MathUtils.clamp(Math.atan2(d.x, d.z), -0.8, 0.8) * 0.85 - this.yaw) * k;
      this.pitch += (THREE.MathUtils.clamp(-Math.atan2(d.y - 0.1, Math.hypot(d.x, d.z)), -0.3, 0.62) * 0.8 - this.lean - this.pitch) * k;
      this.turn('chest', Y, this.yaw * 0.12);
      this.turn('head', Y, this.yaw * 0.88 + noise(t, 3 + this.seed) * 0.018);
      this.turn('head', V(Math.cos(this.yaw), 0, -Math.sin(this.yaw)), this.pitch + noise(t, 7 + this.seed) * 0.014);
      this.turn('head', Z, noise(t * 0.8, 11 + this.seed) * 0.02);
    }
    this.arm('L');
    this.arm('R');
    if (this.head) {
      const f = 1 - Math.exp(-dt * 4), m = this.head.morphTargetInfluences, names = this.head.morphTargetDictionary || {};
      for (const n of Object.keys(this.face)) { this.face[n] += (this.mood[n] - this.face[n]) * f; if (names[n] !== undefined) m[names[n]] = this.face[n]; }
      m[names.blink === undefined ? 0 : names.blink] = this.blink(t);
    }
  }
}
