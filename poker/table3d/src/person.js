import * as THREE from 'three';
import { tween, wait, ease } from './tween.js';
import { Film } from './film.js';
import { air } from './mood.js';

/** Skin: light wraps around the form and turns red at the edge of the shadow, like real skin.
 * `hem`: height of the lower edge of a jacket in the scan. Below it are trousers; traces of the hands that lay there during the scan are painted over. */
export function makeSkin(source, wrap, hem = null, eyes = null) {
  const m = new THREE.MeshStandardMaterial({
    map: source.map, normalMap: source.normalMap, normalScale: source.normalScale.clone().multiplyScalar(wrap[0] > 0.2 ? 0.55 : 0.8), roughnessMap: source.roughnessMap,
    roughness: 1, metalness: 0, envMapIntensity: 1.7
  });
  m.onBeforeCompile = (s) => {
    s.uniforms.wrap = { value: new THREE.Vector3(...wrap) }; s.uniforms.airEdge = air.edge; s.uniforms.airBelow = air.below;
    const direct = THREE.ShaderChunk.lights_physical_pars_fragment.replace(
      'reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );',
      'vec3 softIrradiance = clamp( ( vec3( dot( geometryNormal, directLight.direction ) ) + wrap ) / ( 1. + wrap ), 0., 1. ) * directLight.color;\n\treflectedLight.directDiffuse += softIrradiance * diffuseBRDF * ( 1.0 - F );'
    );
    // skin shines less than plastic, dark hair even less
    s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n float shine = ' + (wrap[0] > 0.2 ? 'mix(.2, .55, smoothstep(.03, .10, dot(diffuseColor.rgb, vec3(.3333))))' : '.55') + '; material.roughness = max( material.roughness, .34 ); material.specularColor *= shine; material.specularColorBlended *= shine;');
    // light that comes back from the room: a warm edge from the lamps behind, a green breath from the felt below, and no hard black in the folds
    s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `{
      vec3 V = normalize( vViewPosition ), up = normalize( ( viewMatrix * vec4( 0., 1., 0., 0. ) ).xyz );
      float edge = pow( 1. - saturate( dot( normal, V ) ), 3. ), high = dot( normal, up );
      outgoingLight += diffuseColor.rgb * ( airEdge * edge * ( .55 + .45 * high ) * 1.5 + vec3( ${wrap[0] > 0.2 ? '.26, .17, .13' : '.10, .20, .13'} ) * saturate( -high ) * .8 );
      float level = cameraPosition.y + dot( viewMatrix[1].xyz, - vViewPosition ); // the lamps do not reach the lap
      outgoingLight *= mix( 1., mix( airBelow.x, 1., smoothstep( .74, 1.16, level ) ), airBelow.y * step( .55, viewMatrix[1].y ) );
    }
    #include <opaque_fragment>`);
    // painted wrinkles and seams are softened: very dark spots of the picture come closer to their surroundings
    s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
    #ifdef USE_MAP
    { vec3 calm = texture2D( map, vMapUv, 4.5 ).rgb; float l = dot( diffuseColor.rgb, vec3( .3333 ) ), m = dot( calm, vec3( .3333 ) );
      diffuseColor.rgb = mix( diffuseColor.rgb, calm, ${wrap[0] > 0.2 ? ".22" : ".6"} * smoothstep( .35, .85, 1. - l / max( m, .001 ) ) * smoothstep( .02, .08, m ) * ( 1. - smoothstep( .06, .16, distance( diffuseColor.rgb / max( l, .004 ), calm / max( m, .004 ) ) * .33 ) ) ); } // only from the same cloth: further away in the picture lies something else
    #endif`);
    if (hem !== null) {
      s.vertexShader = 'varying float high0;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n high0 = position.y;');
      s.fragmentShader = 'varying float high0;\n' + s.fragmentShader.replace('#include <lights_physical_fragment>', `diffuseColor.rgb = mix( diffuseColor.rgb, min( diffuseColor.rgb, vec3( .013, .0135, .016 ) ), 1. - smoothstep( ${(hem - 0.006).toFixed(4)}, ${(hem + 0.002).toFixed(4)}, high0 ) );
      #include <lights_physical_fragment>`);
    }
    s.fragmentShader = 'uniform vec3 airEdge; uniform vec2 airBelow;\n' + s.fragmentShader;
    if (eyes) lively(s, eyes);
    if (!direct.includes('softIrradiance')) return;
    s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_pars_fragment>', 'uniform vec3 wrap;\n' + direct);
  };
  m.customProgramCacheKey = () => `skin ${wrap[0] > 0.2} ${hem} ${Boolean(eyes)}`;
  return m;
}

/** painted eyes come alive: the lids throw a shadow on them, and a lamp is mirrored in the wet round surface. `eyes`: middle and half size of both, in the space of the head mesh */
function lively(s, eyes) {
  s.uniforms.eyeAt = { value: eyes.map((e) => e.at) }; s.uniforms.eyeSize = { value: eyes.map((e) => e.size) }; s.uniforms.airEyes = air.eyes;
  s.vertexShader = 'varying vec3 bound0;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n bound0 = position;');
  s.fragmentShader = 'varying vec3 bound0; uniform vec3 eyeAt[2]; uniform vec3 eyeSize[2]; uniform float airEyes;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `for ( int i = 0; i < 2; i ++ ) {
      vec2 e = ( bound0.xy - eyeAt[i].xy ) / eyeSize[i].xy; float in_ = ( 1. - smoothstep( .55, 1., length( e ) ) ) * step( abs( bound0.z - eyeAt[i].z ), .03 ) * airEyes;
      if ( in_ <= 0. ) continue;
      float l = dot( diffuseColor.rgb, vec3( .3333 ) ), pale = smoothstep( .12, .4, l );
      outgoingLight *= mix( 1., mix( .62, .36, smoothstep( -.3, .6, e.y ) ), in_ * mix( .55, 1., pale ) );
      // the pale rim that the scan painted under the eye belongs to the skin
      float grey = 1. - smoothstep( .25, .5, ( max( diffuseColor.r, max( diffuseColor.g, diffuseColor.b ) ) - min( diffuseColor.r, min( diffuseColor.g, diffuseColor.b ) ) ) / max( .001, max( diffuseColor.r, max( diffuseColor.g, diffuseColor.b ) ) ) );
      outgoingLight *= mix( vec3( 1. ), vec3( .72, .48, .38 ), in_ * pale * grey * ( 1. - smoothstep( -.4, -.08, e.y ) ) );
      vec2 g = ( e - vec2( -.16, .2 ) ) * eyeSize[i].xy / eyeSize[i].y; outgoingLight += vec3( 1., .95, .88 ) * in_ * ( 1.5 * ( 1. - smoothstep( .10, .2, length( g ) ) ) );
    }
    #include <opaque_fragment>`);
}
/** where the eyes are: the middle of what the lids move over */
export function findEyes(geometry, faces = []) {
  const i = Math.max(0, faces.indexOf('blink')), d = geometry.morphAttributes.position?.[i], p = geometry.attributes.position;
  if (!d) return null;
  let most = 0;
  for (let k = 0; k < d.count; k += 1) most = Math.max(most, Math.hypot(d.getX(k), d.getY(k), d.getZ(k)));
  const box = [new THREE.Box3(), new THREE.Box3()], v = new THREE.Vector3(), moved = [];
  for (let k = 0; k < d.count; k += 1) if (Math.hypot(d.getX(k), d.getY(k), d.getZ(k)) > most * 0.3) moved.push(v.fromBufferAttribute(p, k).clone());
  const middle = moved.reduce((n, q) => n + q.x, 0) / Math.max(1, moved.length);
  for (const q of moved) box[q.x < middle ? 0 : 1].expandByPoint(q);
  // the upper lid moves most: the eye itself is wider and lies a little lower
  return box.map((b) => { const at = b.getCenter(new THREE.Vector3()), size = b.getSize(new THREE.Vector3()).multiplyScalar(0.5); at.y -= size.y * 0.85; size.x *= 1.7; size.y *= 1.4; return { at, size }; });
}

const clampTo = (x) => Math.min(1, Math.max(0, x));
const smooth = (x) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
const noise = (t, s) => Math.sin(t * 0.61 + s) * 0.5 + Math.sin(t * 1.13 + s * 2.3) * 0.3 + Math.sin(t * 2.17 + s * 4.1) * 0.2;
/** critically damped follow: hands never start or stop like a machine and one movement flows into the next */
function follow(value, speed, target, omega, dt) {
  const k = omega * dt, e = 1 / (1 + k + 0.48 * k * k + 0.235 * k * k * k), d = value - target, t = (speed + omega * d) * dt;
  return [target + (d + t) * e, (speed - omega * t) * e];
}
const WING = 0.22; // how far a resting elbow stands off the body, in radians
const TABLE = 0.7415;                 // surface of the felt
const RAIL = { near: -0.735, far: -0.59, top: 0.806 }; // padded edge of the table in seat space
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const Q = () => new THREE.Quaternion();
const basis = (d, n) => {
  const f = d.clone().normalize(), s = f.clone().cross(n).normalize(), u = s.clone().cross(f).normalize();
  return new THREE.Matrix4().makeBasis(s, f, u);
};

const MOVED = /^(hips|spine|chest|head|clav|root|rig)/, SPARE = V(), SPARE2 = V(); // the other bones start from the pose in which the figure was made
/**
 * A seated person. All targets are in seat space: the person sits at -z and looks towards +z, x is their left.
 * The second person at the table is the same model with the root turned by 180 degrees.
 */
export class Person {
  constructor(root, { home, lap = false } = {}) {
    this.lap = lap;
    this.root = root;
    this.bones = {};
    this.bind = {};
    root.updateMatrixWorld(true);
    root.traverse((o) => { if (o.isBone) this.bones[o.name] = o; if (o.morphTargetInfluences) this.head = o; });
    for (const [n, b] of Object.entries(this.bones)) this.bind[n] = { q: b.getWorldQuaternion(Q()), p: b.getWorldPosition(V()), local: b.quaternion.clone() };
    // the pose in which the figure sits
    root.traverse((o) => { if (o.userData.rest) o.quaternion.fromArray(o.userData.rest); if (o.userData.moved) { o.position.fromArray(o.userData.moved[0]); o.scale.fromArray(o.userData.moved[1]); } });
    this.rest = {};
    for (const [n, b] of Object.entries(this.bones)) this.rest[n] = b.quaternion.clone();
    this.arms = {};
    for (const s of ['L', 'R']) {
      const p = (n) => this.bind[n + s].p, tip = (f) => p(f + 'c').clone().lerp(p(f + 'b'), -0.85), w = p('hand');
      const forward = tip('f2').add(tip('f3')).multiplyScalar(0.5).sub(w), back = tip('f1').sub(w).cross(tip('f4').sub(w)).normalize();
      if (back.z < 0) back.negate();
      this.arms[s] = { upper: p('upper').distanceTo(p('lower')), lower: p('lower').distanceTo(w), dUpper: p('lower').clone().sub(p('upper')).normalize(), dLower: w.clone().sub(p('lower')).normalize(), back, frame: basis(forward, back) };
    }
    this.grip = 0.105;                               // from the wrist to the middle of what the hand holds
    this.floor = () => TABLE;                        // height of what lies under a fingertip
    this.touch = { L: null, R: null };               // the pile of chips in a hand
    this.firm = { L: 0, R: 0 };
    const hand = (x, z, ax, az, roll, curl) => ({ at: V(x, 0.806, z), aim: V(ax, 0.752, az), roll, tip: 0, curl, thumb: 8, spread: 0.25, pace: 15, elbow: V(Math.sign(x) * 0.3, 0.5, -0.9) });
    // the wrist is a little higher than the fingertips, so that the hand goes on where the forearm ends
    // relaxed hands: fingers close together and softly bent, tips on the felt
    this.home = home ? home(hand) : { L: hand(0.215, -0.55, 0.17, -0.385, 6, [20, 23, 27, 32]), R: hand(-0.1, -0.56, -0.078, -0.41, -5, [17, 21, 26, 32]) };
    this.desk = this.home; // on the table
    if (lap) this.home = Object.fromEntries([['L', 1], ['R', -1]].map(([s, m]) => [s, { ...this.copy(this.desk[s]), at: V(m * 0.13, 0.63, -0.83), aim: V(m * 0.1, 0.5, -0.78), roll: 0, elbow: V(m * 0.28, 0.72, -1.15) }]));
    this.hands = { L: this.copy(this.home.L), R: this.copy(this.home.R) };
    this.live = {};
    for (const k of ['L', 'R']) this.live[k] = { ...this.copy(this.home[k]), v: { at: V(0, 0, 0), aim: V(0, 0, 0), elbow: V(0, 0, 0), roll: 0, tip: 0, thumb: 0, spread: 0, curl: [0, 0, 0, 0] } };
    this.films = { L: null, R: null };
    this.speed = 0;
    this.reach = 0;
    this.extra = 0;
    this.lack = 0;
    this.sway = 0;
    this.body = { bend: 2.6, turn: 0.45, most: 0.14, back: 0, wrist: 46 }; // how much the torso bends and turns for a far hand, how soon it straightens, and how far a wrist bends
    this.drum = 0;
    this.face = { smile: 0, frown: 0, browUp: 0 };
    this.mood = { smile: 0, frown: 0, browUp: 0 };
    this.talkUntil = 0;
    this.lean = 0;
    this.gesture = { yaw: 0, pitch: 0, heave: 0 };      // what a reaction adds to the head and the chest
    this.shoulders = 0;
    this.upright = false;                            // the own body stays out of the picture during a reaction
    this.look = V(0, 1.2, 0.8);
    this.yaw = this.pitch = 0;
    this.seed = Math.random() * 20;
    this.afoot = false;                              // standing or walking: no table under the hands
    for (const [n, b] of Object.entries(this.bones)) if (!MOVED.test(n)) b.quaternion.copy(this.bind[n].local);
    this.chain();
  }

  /** the bones that are moved here, with everything between them and the root; only they are worked out again, and only when somebody asks */
  chain() {
    this.links = new Map();
    const add = (o) => { if (o === this.root || this.links.has(o)) return; add(o.parent); this.links.set(o, { below: [], old: true, start: null }); };
    for (const [n, b] of Object.entries(this.bones)) if (/^(spine|chest|clav[LR]|head|(upper|lower|hand)[LR])$/.test(n)) { add(b); this.links.get(b).start = MOVED.test(n) ? this.rest[n] : this.bind[n].local; }
    for (const [o, l] of this.links) for (let p = o.parent; p !== this.root; p = p.parent) this.links.get(p).below.push(l);
  }
  /** place and turn of a bone in the world */
  world(o) {
    const l = this.links.get(o);
    if (!l) return this.root.matrixWorld;
    if (l.old) { o.updateMatrix(); o.matrixWorld.multiplyMatrices(this.world(o.parent), o.matrix); l.old = false; }
    return o.matrixWorld;
  }

  copy(h) { return { at: h.at.clone(), aim: h.aim.clone(), roll: h.roll, tip: h.tip, curl: [...h.curl], thumb: h.thumb, spread: h.spread, pace: h.pace, elbow: h.elbow.clone() }; }

  /** move a hand to a new pose; `lift` raises it on the way; `tip` turns the back of the hand from up (0) towards the person (90) or away (-90); the answer is false when another movement took over */
  hand(side, to, seconds, lift = 0.03, curve = ease.io) {
    const h = this.hands[side], a = this.copy(h), b = { ...this.copy(h), tip: 0, ...to };
    h.token = {}; h.pace = to.pace || 15; h.fist = to.fist || 0; const mine = h.token;
    return tween(seconds, (k) => {
      if (h.token !== mine) return;
      h.at.lerpVectors(a.at, b.at, k); h.at.y += Math.sin(k * Math.PI) * lift;
      h.aim.lerpVectors(a.aim, b.aim, k); h.aim.y += Math.sin(k * Math.PI) * lift * 0.8;
      h.elbow.lerpVectors(a.elbow, b.elbow, k);
      h.roll = a.roll + (b.roll - a.roll) * k;
      h.tip = a.tip + (b.tip - a.tip) * k;
      h.thumb = a.thumb + (b.thumb - a.thumb) * k;
      h.spread = a.spread + (b.spread - a.spread) * k;
      h.curl = a.curl.map((c, i) => c + (b.curl[i] - c) * k);
    }, curve).then(() => h.token === mine);
  }

  /** turn of the whole seat about the vertical axis */
  yawOfSeat() { this.root.updateWorldMatrix(true, false); return new THREE.Euler().setFromQuaternion(this.root.getWorldQuaternion(Q()), 'YXZ').y; }

  /** point on the table held by the hand that is drawn now, in table space */
  held(side, out = V()) {
    const hd = this.rootPos(this.bones['hand' + side], V()), d = this.live[side].aim.clone().sub(hd).setY(0).normalize();
    return this.root.localToWorld(out.copy(hd).addScaledVector(d, this.grip));
  }

  /** place of a thing in the hand: how far along the fingers and how far sideways; and back to table space */
  inHand(side, at) { const c = this.held(side), w = this.root.localToWorld(this.rootPos(this.bones['hand' + side], V())), f = c.clone().sub(w).setY(0).normalize(), d = at.clone().sub(c); return [d.x * f.x + d.z * f.z, d.x * f.z - d.z * f.x]; }
  fromHand(side, [along, across]) { const c = this.held(side), w = this.root.localToWorld(this.rootPos(this.bones['hand' + side], V())), f = c.clone().sub(w).setY(0).normalize(); return c.set(c.x + f.x * along + f.z * across, c.y, c.z + f.z * along - f.x * across); }

  /** waits until the drawn hand has caught up with the planned one, so that fingers never close beside the thing */
  async settle(side, near = 0.006, longest = 0.3) {
    const h = this.hands[side], mine = h.token;
    for (let t = 0; t < longest && h.token === mine && this.live[side].at.distanceTo(h.at) > near; t += 0.03) await wait(0.03);
  }

  /** a recorded movement; it starts from where the hand is now and hands over to the planned movements without a jump */
  film(side, name, keys, options) {
    const h = this.hands[side], me = this.live[side], f = new Film(name, side, keys, options), s = f.now(), d = this.palms[side].digits;
    h.token = {}; f.token = h.token;
    f.offAt = me.at.clone().sub(V(s.at.x, s.at.y + TABLE, s.at.z));
    f.offTurn = (me.drawn || s.turn).clone().multiply(s.turn.clone().invert());
    f.offDigits = s.digits.map((q, i) => q.map((x, k) => d[i].q[k] - x));
    if (this.films[side]) this.films[side].finish(false);
    this.films[side] = f;
    return f;
  }

  /** the recorded hand replaces the planned one while a film runs */
  project(side, dt) {
    const f = this.films[side], h = this.hands[side], me = this.live[side];
    if (!f) { me.taken = Math.max(0, (me.taken || 0) - dt / 0.3); return false; }
    if (h.token !== f.token) { this.films[side] = null; f.finish(false); return false; }
    const over = f.step(dt), s = f.now(), k = 1 - smooth(f.age / f.blend), was = me.at.clone(), was2 = me.aim.clone();
    this.clock = (this.clock || this.seed) + dt * 0.5;
    me.at.set(s.at.x + noise(this.clock, 5) * 0.0012, s.at.y + TABLE + noise(this.clock, 8) * 0.0008, s.at.z + noise(this.clock, 2) * 0.0012).addScaledVector(f.offAt, k);
    me.turn = Q().slerp(f.offTurn, k).multiply(s.turn);
    me.digits = s.digits.map((q, i) => q.map((x, n) => x + f.offDigits[i][n] * k));
    me.taken = 1;
    // the same pose in the words of the planned movements, for the moment when the film ends
    const along = V(0, 1, 0).applyQuaternion(me.turn), up = V(0, 0, 1).applyQuaternion(me.turn), n = up.multiplyScalar(along.z).addScaledVector(along, -up.z / (along.z || 1));
    me.aim.copy(me.at).addScaledVector(along, 0.14);
    me.roll = THREE.MathUtils.radToDeg(Math.atan2(n.x, n.y));
    if (dt > 0) { me.v.at.copy(me.at).sub(was).divideScalar(dt); me.v.aim.copy(me.aim).sub(was2).divideScalar(dt); me.v.roll = 0; }
    me.curl = me.digits.slice(1).map((q) => THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(q[1] + q[2]) / 1.75, 0, 70));
    me.tip = h.tip = me.v.tip = 0;
    h.at.copy(me.at); h.aim.copy(me.aim); h.roll = me.roll; h.curl = [...me.curl];
    if (over) { this.films[side] = null; f.finish(true); }
    return true;
  }

  goHome(side, seconds = 0.5) {
    // never exactly the same resting place twice
    const h = this.copy(this.home[side]), r = (n) => (Math.random() - 0.5) * n;
    h.at.x += r(0.03); h.at.z += r(0.024); h.aim.x += r(0.04); h.aim.z += r(0.02); h.roll += r(8);
    h.curl = h.curl.map((c) => c + r(9));
    if (!this.lap) return this.hand(side, h, seconds, 0.045);
    if (this.resting(side)) return this.hand(side, h, 0.4, 0);
    // back over the padded edge, then down
    return this.hand(side, this.edge(side), seconds * 0.8, 0.03, ease.in).then((mine) => mine && this.hand(side, h, 0.4, 0, ease.out));
  }

  /** just above the padded edge: every way between the lap and the table goes through here */
  edge(side) { const m = side === 'L' ? 1 : -1, d = this.desk[side]; return { ...this.copy(d), at: V(m * 0.15, 0.89, -0.785), aim: V(m * 0.12, 0.85, -0.65), roll: 0 }; }

  resting(side) { const q = this.live[side].at; return q.y < 0.83 && q.z < RAIL.near; }

  /** a hand that rests in the lap comes up before it does something on the table */
  async ready(...sides) { if (this.lap) await Promise.all(sides.filter((s) => this.resting(s)).map((s) => this.hand(s, { ...this.edge(s), pace: 24 }, 0.3, 0, ease.in))); }

  /** the drawn hands follow the planned ones with weight; small tremor and finger life on top */
  ease(t, dt) {
    let fastest = 0;
    for (const s of ['L', 'R']) {
      const to = this.hands[s], me = this.live[s], v = me.v, w = to.pace, n = s === 'L' ? 3 : 9;
      if (this.project(s, dt)) { this.squeeze(s, dt); for (const c of ['x', 'y', 'z']) [me.elbow[c], v.elbow[c]] = follow(me.elbow[c], v.elbow[c], to.elbow[c], w * 0.6, dt); fastest = Math.max(fastest, v.at.length()); continue; }
      for (const [key, omega, wobble] of [['at', w, 0.0016], ['aim', w * 0.8, 0.003], ['elbow', w * 0.6, 0.012]]) for (const [i, c] of ['x', 'y', 'z'].entries()) {
        const goal = to[key][c] + noise(t * 1.3, n + i * 5 + this.seed) * wobble * (c === 'y' && key !== 'elbow' ? 0.3 : 1);
        [me[key][c], v[key][c]] = follow(me[key][c], v[key][c], goal, omega, dt);
      }
      [me.roll, v.roll] = follow(me.roll, v.roll, to.roll + noise(t, n + 2) * 1.5, w * 0.8, dt);
      [me.tip, v.tip] = follow(me.tip, v.tip, to.tip, w * 0.8, dt);
      [me.thumb, v.thumb] = follow(me.thumb, v.thumb, to.thumb, w, dt);
      [me.spread, v.spread] = follow(me.spread, v.spread, to.spread, w, dt);
      me.fist = (me.fist || 0) + ((to.fist || 0) - (me.fist || 0)) * (1 - Math.exp(-dt * 40));
      for (let i = 0; i < 4; i += 1) {
        let goal = to.curl[i] + noise(t * 0.9, n * 2 + i * 3 + this.seed) * 2.2;
        if (s === 'L' && this.drum > t) { const p = (t * 1.55 - (3 - i) * 0.13) % 1; if (p > 0 && p < 0.34) goal -= Math.sin((p / 0.34) * Math.PI) * 15; }
        [me.curl[i], v.curl[i]] = follow(me.curl[i], v.curl[i], goal, w * (1.25 - i * 0.1), dt);
      }
      this.squeeze(s, dt);
      fastest = Math.max(fastest, v.at.length());
    }
    this.speed = fastest;
    // the body helps: leans in for far targets and turns towards the working hand
    const far = Math.max(this.live.L.at.z, this.live.R.at.z), k = 1 - Math.exp(-dt * 6);
    // whoever cannot reach leans in further, exactly as much as is missing
    this.extra = this.afoot ? 0 : THREE.MathUtils.clamp(this.extra + (this.upright ? -1.2 * dt : this.lack > 0.003 ? this.lack * 28 * dt : far < -0.47 ? -1.2 * dt : -this.body.back * dt), 0, 0.42);
    this.lack = 0;
    this.reach += ((this.upright || this.afoot ? 0 : THREE.MathUtils.clamp((far + 0.52) * this.body.bend, 0, 0.5)) + this.extra - this.reach) * (1 - Math.exp(-dt * 9));
    this.sway += (THREE.MathUtils.clamp((this.live.L.at.z - this.live.R.at.z) * this.body.turn, -this.body.most, this.body.most) - this.sway) * k;
  }
  squeeze(s, dt) {
    const on = this.closing && this.closing[s];
    this.firm[s] += ((on ? 1 : 0) - this.firm[s]) * (1 - Math.exp(-dt * 16));
    if (this.firm[s] < 0.01 && !on) this.touch[s] = null;
  }
  /** how far the head has come from its place at rest because the body reaches for something (in the world); breathing does not count */
  leaning(out) {
    const at = this.bones.head.getWorldPosition(new THREE.Vector3());
    if (this.reach < 0.004 || !this.restAt) this.restAt = at.clone();
    return out.lerp(at.sub(this.restAt), 0.5);
  }
  leanTo(v, seconds = 0.5) { const a = this.lean; return tween(seconds, (k) => { this.lean = a + (v - a) * k; }); }

  rootQuat(bone, out) { this.world(bone).decompose(SPARE, out, SPARE2); return out.premultiply(this.inv); }
  rootPos(bone, out) { bone.getWorldPosition(out); return this.root.worldToLocal(out); }
  setQuat(bone, q) {
    bone.quaternion.copy(this.rootQuat(bone.parent, Q()).invert().multiply(q));
    const l = this.links.get(bone);
    l.old = true;
    for (const b of l.below) b.old = true;
  }

  turn(name, axis, angle) {
    const b = this.bones[name];
    if (!b || !angle) return;
    const q = Q().setFromAxisAngle(axis, angle).multiply(this.rootQuat(b, Q()));
    this.setQuat(b, q);
  }

  arm(s) {
    const h = this.live[s], A = this.arms[s], up = this.bones['upper' + s], lo = this.bones['lower' + s], hd = this.bones['hand' + s];
    const S = V().setFromMatrixPosition(this.world(up)).applyMatrix4(this.back), at = h.at.clone();
    // the wrist never sinks into the felt, and a hand over the padded edge lies on top of it
    if (!this.afoot) at.y = Math.max(at.y, TABLE + 0.034, at.z < RAIL.far ? RAIL.top + 0.034 : 0);
    if (!this.afoot && at.z < RAIL.near) at.y = Math.max(h.at.y, RAIL.top + 0.034 - (RAIL.near - at.z) * 6); // behind the edge there is room down to the lap
    at.y += h.rise || 0;
    const total = A.upper + A.lower, out = s === 'L' ? 1 : -1;
    // shoulder, elbow and wrist for a place of the wrist; the elbow hangs down and back, `wing` turns it outwards about the line from shoulder to wrist
    const solve = (goal, wing) => {
      const v = goal.clone().sub(S), need = v.length() - total * 0.99, reach = Math.min(v.length(), total * 0.995);
      v.normalize();
      const T = S.clone().addScaledVector(v, reach), ca = (A.upper ** 2 + reach ** 2 - A.lower ** 2) / (2 * A.upper * reach);
      const down = V(0, -0.6, -0.8); down.addScaledVector(v, -down.dot(v)).normalize();
      const wide = down.clone().cross(v).multiplyScalar(out).normalize();
      if (wide.x * out < 0) wide.negate();
      const E = S.clone().addScaledVector(v, A.upper * ca).addScaledVector(down.multiplyScalar(Math.cos(wing)).addScaledVector(wide, Math.sin(wing)), A.upper * Math.sqrt(Math.max(0, 1 - ca * ca)));
      return { T, E, need };
    };
    // the lower arm passes over the padded edge: the smallest turn that leaves room for it
    const room = ({ T, E }) => {
      if (this.afoot || T.z <= RAIL.near) return 0.02;
      const k = clampTo((-0.665 - T.z) / Math.min(-0.001, E.z - T.z)), past = clampTo((E.z + 0.64) / 0.14); // an elbow beyond the edge only has the table under it
      return T.y + (E.y - T.y) * k - RAIL.top - 0.046 + past * past * (3 - 2 * past) * (RAIL.top - TABLE);
    };
    let wing = WING, before = room(solve(at, WING));
    while (before < 0 && wing < 1.7) { const next = room(solve(at, wing + 0.15)); if (next >= 0) { wing += (0.15 * before) / (before - next); break; } wing += 0.15; before = next; }
    // a shoulder turns smoothly: the elbow has weight of its own
    [h.wing, h.wingV] = h.wing === undefined ? [wing, 0] : follow(h.wing, h.wingV, wing, wing > h.wing ? 12 : 7, this.dt);
    let { T, E, need } = solve(at, h.wing);
    this.lack = Math.max(this.lack, need);
    const r = THREE.MathUtils.degToRad(h.roll), t = THREE.MathUtils.degToRad(h.tip), wq = Q().setFromRotationMatrix(basis(h.aim.clone().sub(T), V(Math.sin(r), Math.cos(r) * Math.cos(t), -Math.cos(r) * Math.sin(t))));
    if (h.taken > 0 && h.turn) wq.slerp(h.turn, smooth(h.taken));
    h.drawn = wq.clone();
    // no wrist bends further than a real one: the fingers stay where they are, the wrist and the elbow give way
    for (let n = 0; n < 2; n += 1) {
      const line = T.clone().sub(E).normalize(), points = V(0, 1, 0).applyQuaternion(wq), bend = line.angleTo(points), most = this.body.wrist * Math.PI / 180, free = most * 0.7, soft = most - free;
      if (bend <= free) break;
      const over = bend - free, turn = Q().setFromAxisAngle(points.clone().cross(line).normalize(), over - soft * (1 - Math.exp(-over / soft))), hold = T.clone().addScaledVector(points, 0.13);
      wq.premultiply(turn);
      ({ T, E } = solve(hold.addScaledVector(points.applyQuaternion(turn), -0.13), h.wing));
    }
    const place = (bone, name, dir, a, b) => {
      const q = this.rootQuat(bone.parent, Q()).multiply(Q().copy(this.bindParent(name)).invert()).multiply(this.bind[name].q);
      const now = dir.clone().applyQuaternion(q.clone().multiply(this.bind[name].q.clone().invert()));
      const w = Q().setFromUnitVectors(now, b.clone().sub(a).normalize()).multiply(q);
      this.setQuat(bone, w);
      return w;
    };
    place(up, 'upper' + s, A.dUpper, S, E);
    let ql = place(lo, 'lower' + s, A.dLower, E, T);
    const hq = wq.clone().multiply(Q().setFromRotationMatrix(A.frame).invert());
    // the lower arm takes part of the wrist twist
    const ax = T.clone().sub(E).normalize(), flat = (x) => x.addScaledVector(ax, -x.dot(ax)).normalize();
    const f1 = flat(A.back.clone().applyQuaternion(ql.clone().multiply(this.bind['lower' + s].q.clone().invert()))), f2 = flat(A.back.clone().applyQuaternion(hq));
    const twist = Math.atan2(ax.dot(f1.clone().cross(f2)), f1.dot(f2));
    ql = Q().setFromAxisAngle(ax, twist * 0.55).multiply(ql);
    this.setQuat(lo, ql);
    this.setQuat(hd, hq.multiply(this.bind['hand' + s].q));
    if (!this.palms) return;
    if (this.carrying && this.carrying.side === s) this.carrying(); // the chips move with the hand before the fingers look for them
    const palm = this.palms[s], held = this.touch[s];
    palm.group.position.copy(T);
    palm.group.quaternion.copy(wq);
    // fingers that rest in the lap are worked out only now and then
    if (!held && !this.afoot && !(h.taken > 0) && this.resting(s) && h.v.at.lengthSq() < 0.0025 && (h.nap = (h.nap || 0) + 1) % 5) { palm.placed(); return; }
    palm.update({ curl: h.curl, thumb: h.thumb, spread: h.spread, fist: h.fist, film: h.taken > 0 ? { q: h.digits, w: smooth(h.taken) } : null }, palm.ground = this.afoot || T.z < RAIL.near ? () => -9 : this.floor, held, this.firm[s], E.clone().applyMatrix4(this.root.matrixWorld).sub(T.clone().applyMatrix4(this.root.matrixWorld)));
    // when the table pushed the hand up, the arm follows, so that hand and sleeve stay together
    const pushed = palm.group.position.y - T.y;
    h.rise = THREE.MathUtils.clamp((h.rise || 0) + (pushed > 0.0004 ? pushed * 0.8 : -0.0012), 0, 0.04);
  }

  /** hands made separately, with all their detail; the hands of the body are left out of its mesh */
  giveHands(L, R) {
    this.palms = { L, R };
    this.root.add(L.group, R.group);
  }

  /** the fingers close around a pile of chips or let it go */
  hold(side, chips) { this.touch[side] = chips; this.closing = { ...this.closing, [side]: true }; }
  letGo(side) { this.closing = { ...this.closing, [side]: false }; }

  bindParent(name) { const p = this.bones[name].parent; return this.bind[p.name] ? this.bind[p.name].q : Q(); }

  blink(t) {
    const c = (t + this.seed) % 9.7;
    let k = 0;
    for (const at of [1.3, 4.9, 5.25, 8.4]) { const d = c - at; if (d > 0 && d < 0.24) k = Math.max(k, d < 0.08 ? smooth(d / 0.08) : 1 - smooth((d - 0.08) / 0.16)); }
    return k;
  }

  update(t, dt) {
    this.inv = this.root.getWorldQuaternion(Q()).invert(); // brings the root up to date
    this.back = this.root.matrixWorld.clone().invert();
    for (const [o, l] of this.links) { if (l.start) o.quaternion.copy(l.start); l.old = true; }
    this.dt = dt;
    this.ease(t, dt);
    const lean = this.lean + this.reach;
    const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1), breath = Math.sin(t * 1.45 + this.seed);
    this.turn('spine', X, breath * 0.006 + noise(t * 0.5, 1 + this.seed) * 0.006 + lean * 0.5);
    this.turn('chest', X, -breath * 0.009 + lean * 0.5 + this.gesture.heave * 0.03);
    this.turn('chest', Y, -this.sway);
    this.turn('clavL', Z, breath * 0.012 + this.shoulders * 0.16);
    this.turn('clavR', Z, -breath * 0.012 - this.shoulders * 0.16);
    const head = this.bones.head;
    if (head) {
      const d = this.look.clone().sub(V().setFromMatrixPosition(this.world(head)).applyMatrix4(this.back)), k = 1 - Math.exp(-dt * 5);
      this.yaw += (THREE.MathUtils.clamp(Math.atan2(d.x, d.z), -0.8, 0.8) * 0.85 - this.yaw) * k;
      this.pitch += (THREE.MathUtils.clamp(-Math.atan2(d.y - 0.1, Math.hypot(d.x, d.z)), -0.3, 0.52) * 0.8 - lean - this.pitch) * k;
      this.turn('chest', Y, this.yaw * 0.12);
      this.turn('head', Y, this.yaw * 0.88 + this.sway * 0.8 + this.gesture.yaw + noise(t, 3 + this.seed) * 0.018);
      this.turn('head', V(Math.cos(this.yaw), 0, -Math.sin(this.yaw)), this.pitch + this.gesture.pitch + noise(t, 7 + this.seed) * 0.014);
      this.turn('head', Z, noise(t * 0.8, 11 + this.seed) * 0.02);
    }
    this.arm('L');
    this.arm('R');
    if (this.walker) this.walker.draw();
    if (this.keep) this.keep(); // a thing that a reaction holds
    if (this.head) {
      const f = 1 - Math.exp(-dt * 4), m = this.head.morphTargetInfluences, names = this.head.morphTargetDictionary || {};
      for (const n of Object.keys(this.face)) { this.face[n] += (this.mood[n] - this.face[n]) * f; if (names[n] !== undefined) m[names[n]] = this.face[n]; }
      if (names.talk !== undefined) m[names.talk] = t < this.talkUntil ? 0.35 + 0.65 * Math.abs(Math.sin(t * 13) * Math.sin(t * 7.3 + 1)) : m[names.talk] * 0.7;
      // looking down lowers the eyelids a little
      m[names.blink === undefined ? 0 : names.blink] = Math.max(this.blink(t), THREE.MathUtils.clamp((this.pitch + lean - 0.12) * 1.1, 0, 0.42));
    }
  }
}
