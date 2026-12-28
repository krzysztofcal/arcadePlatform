import * as THREE from 'three';
import { soften, reflection } from './mood.js';

/** Halls around the table, one for every table colour as on the live table. 'classic' is the panelled 3D room; the others stand on pictures of the live table. */
export const ROOMS = [
  { id: 'classic', pl: 'Gabinet', en: 'Study', dot: '#5a3420' },
  { id: 'royal-gold', pl: 'Złota sala', en: 'Golden hall', dot: '#c8ad71', floor: '#1d1812', ceiling: '#1c140b', rim: [1, 0.66, 0.34, 1.6] },
  { id: 'neon-vegas', pl: 'Vegas nocą', en: 'Vegas by night', dot: '#8f4fe0', floor: '#17111d', ceiling: '#120b18', rim: [0.72, 0.36, 1, 2.1] },
  { id: 'midnight-sapphire', pl: 'Nad miastem', en: 'Above the city', dot: '#2b62ab', floor: '#141a26', ceiling: '#0e131c', rim: [0.42, 0.62, 1, 1.9] },
  { id: 'crimson-velvet', pl: 'Salon karmazynowy', en: 'Crimson salon', dot: '#a32a41', floor: '#1e120c', ceiling: '#1c0d07', rim: [1, 0.5, 0.3, 1.7] },
  { id: 'emerald-palace', pl: 'Pałacowy ogród', en: 'Palace garden', dot: '#1d8a68', floor: '#141c16', ceiling: '#1b1f14', rim: [1, 0.86, 0.6, 1.9],
    mood: {
      blur: 1.8, boost: 5, glow: 0.4, tint: [0.62, 0.62, 0.58], haze: [0.10, 0.12, 0.09, 0.25], vivid: 1.1, lamp: [22, 15, 9], window: [2.6, 2.8, 3, -3.2, 2.6, 2.6, 2.6], env: 0.42,
      key: [1, 0.81, 0.6, 13, 2.3, 0.35], rim: [0.78, 0.91, 1, 7, 1.4, 2.1, -2.1], front: [1, 0.87, 0.72, 2.2, -2.2, 1.7, 1.1], edge: [0.72, 0.84, 0.8], below: [0.32, 1], vignette: [0.5, 0.18], exposure: 1.36,
      seat: { from: [-0.01, 1.31, 0.86], to: [0.015, 1.03, -0.42], wide: 0.33 }
    } }
];

const R = 6.5, HIGH = 3.97, ARC = THREE.MathUtils.degToRad(160), BACK = -0.6; // metres; the picture covers ARC and goes on mirrored at the sides
const COMMON = `uniform sampler2D wall; uniform float gain, soft_;
vec3 wallAt(vec3 p, float soft) { float a = atan(p.x, -p.z); vec2 q = vec2(a / ${ARC.toFixed(5)} + .5, clamp(p.y / ${HIGH.toFixed(3)}, .004, .996)); return texture2D(wall, q, soft).rgb * gain; }`;
const END = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}';

/** the wall itself: a wide bow around the table */
const wallShader = {
  vertexShader: 'varying vec3 at; void main(){ at = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `#include <common>\nvarying vec3 at; ${COMMON}
void main(){ vec3 c = wallAt(at, -.4 * (1. - soft_)); c *= mix(.55 - .2 * soft_, 1., smoothstep(0., .5 + .4 * soft_, at.y)); gl_FragColor = vec4(clamp(c, 0., 60.), 1.);${END}`
};
/** polished stone: the hall is mirrored in it, softly, and more the flatter you look */
const floorShader = {
  vertexShader: 'varying vec3 at, eye; void main(){ at = position; eye = (inverse(modelMatrix) * vec4(cameraPosition, 1.)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `#include <common>\nvarying vec3 at, eye; uniform vec3 stone; ${COMMON}
float noise2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(rand(i), rand(i + vec2(1., 0.)), f.x), mix(rand(i + vec2(0., 1.)), rand(i + 1.), f.x), f.y); }
void main(){
  vec3 r = normalize(at - eye); float flat_ = 1. - abs(r.y); r.y = -r.y;
  float a = dot(r.xz, r.xz), b = dot(at.xz, r.xz), c = dot(at.xz, at.xz) - ${(R * R).toFixed(3)}, t = (-b + sqrt(max(0., b * b - a * c))) / max(a, 1e-4);
  vec3 hit = at + r * t; float cloud = noise2(at.xz * 1.7) * .6 + noise2(at.xz * 5.3) * .4, vein = smoothstep(.02, .0, abs(noise2(at.xz * 1.3 + 7.) - .5)) * .22;
  vec3 mirror = wallAt(hit, 3.4 - .4 * soft_) * smoothstep(${(HIGH * 1.25).toFixed(2)}, ${(HIGH * 0.8).toFixed(2)}, hit.y);
  vec3 col = stone * (.75 + .4 * cloud + vein) + mirror * (.10 + .55 * pow(max(flat_, 0.), 3.) * (1. - .3 * soft_)) * (.88 + .24 * cloud);
  // the table keeps the light away from the floor under it
  col *= mix(.12, 1., smoothstep(.9, 2.1, length((at.xz - vec2(0., ${(-BACK).toFixed(2)})) * vec2(.8, 1.15))));
  gl_FragColor = vec4(clamp(col, 0., 60.), 1.);${END}`
};

export class Rooms {
  /** own: what belongs to the panelled room only; brass: the metal of all lamps in one mesh; rim: the light from behind the players */
  constructor(scene, own, brass, rim, tex, renderer = null, lit = () => {}) {
    Object.assign(this, { scene, own, brass, rim, tex, renderer, lit, id: 'classic', turn: 0 });
    this.old = { color: rim.color.clone(), power: rim.intensity };
  }

  build() {
    const g = this.hall = new THREE.Group(), u = this.uniforms = { wall: { value: null }, gain: { value: 1 }, soft_: { value: 0 }, stone: { value: new THREE.Color() } };
    const make = (geometry, shader, side) => { const m = new THREE.Mesh(geometry, new THREE.ShaderMaterial({ ...shader, uniforms: u, side })); m.matrixAutoUpdate = false; g.add(m); return m; };
    make(new THREE.CylinderGeometry(R, R, HIGH, 72, 1, true).translate(0, HIGH / 2, 0), wallShader, THREE.BackSide);
    make(new THREE.CircleGeometry(R * 1.01, 72).rotateX(-Math.PI / 2), floorShader, THREE.FrontSide);
    this.ceiling = new THREE.Mesh(new THREE.CircleGeometry(R, 48).rotateX(Math.PI / 2).translate(0, HIGH, 0), new THREE.MeshBasicMaterial());
    g.add(this.ceiling);
    this.lamps();
    g.position.z = BACK;
    g.traverse((o) => { o.castShadow = false; o.receiveShadow = false; });
    this.scene.add(g);
  }

  /** the wall lamps stay in the panelled room; the lamps over the table hang on longer rods from the higher ceiling */
  lamps() {
    const { brass } = this, geo = brass.geometry, p = geo.attributes.position, v = new THREE.Vector3(), over = [], rods = new Map();
    brass.updateWorldMatrix(true, false);
    const at = Array.from({ length: p.count }, (_, i) => v.fromBufferAttribute(p, i).applyMatrix4(brass.matrixWorld).toArray());
    const near = ([x, , z]) => Math.abs(x) < 1.35 && z > -1.1, index = geo.index.array;
    for (let i = 0; i < index.length; i += 3) if (near(at[index[i]])) over.push(index[i], index[i + 1], index[i + 2]);
    this.full = geo.index;
    this.part = new THREE.BufferAttribute(new index.constructor(over), 1);
    const top = Math.max(...at.filter(near).map((q) => q[1]));
    for (const q of at) if (near(q) && q[1] > top - 0.02) { const k = Math.round(q[0] / 0.4), r = rods.get(k) || rods.set(k, [0, 0, 0]).get(k); r[0] += q[0]; r[1] += q[2]; r[2] += 1; }
    for (const [x, z, n] of rods.values()) this.hall.add(new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, HIGH - top + 0.02, 8).translate(x / n, (HIGH + top) / 2, z / n - BACK), brass.material));
  }

  /** resolves when the hall is there; a picture that cannot be loaded leaves the panelled room */
  async use(id) {
    const r = ROOMS.find((q) => q.id === id) || ROOMS[0], turn = this.turn += 1;
    let picture = null;
    this.id = r.id;
    if (r.floor) {
      try { picture = await this.tex('rooms/' + r.id + '.webp'); } catch { return this.use('classic'); }
      if (turn !== this.turn) { picture.dispose(); return this.id; }
      if (!this.hall) this.build();
      picture.wrapS = THREE.MirroredRepeatWrapping; picture.wrapT = THREE.ClampToEdgeWrapping; picture.anisotropy = 4;
      this.bare();
      this.picture = picture;
      this.uniforms.wall.value = picture;
      this.uniforms.gain.value = r.gain || 1;
      this.uniforms.stone.value.set(r.floor);
      this.ceiling.material.color.set(r.ceiling);
      this.rim.color.setRGB(r.rim[0], r.rim[1], r.rim[2]); this.rim.intensity = r.rim[3];
    } else { this.rim.color.copy(this.old.color); this.rim.intensity = this.old.power; }
    if (this.hall) { this.hall.visible = Boolean(r.floor); this.brass.geometry.setIndex(r.floor ? this.part : this.full); }
    for (const o of this.own) o.visible = !r.floor;
    this.dress(r.mood && this.renderer ? r.mood : null);
    return r.id;
  }

  /** the light of the hall: a soft picture of it, its reflection, and lamps in its colours */
  dress(mood) {
    if (!mood) { if (!this.mood) return; this.bare(); this.mood = null; this.lit(null, null); return; }
    const { uniforms: u, renderer } = this;
    this.bare(this.picture);
    this.mood = mood;
    this.soft = soften(renderer, this.picture, mood);
    u.wall.value = this.soft.texture; u.soft_.value = 1;
    this.mirror = reflection(renderer, this.hall, mood, [0.004, 0.03, 0.02]);
    this.lit(mood, this.mirror.texture);
  }

  /** gives the pictures of the last hall back */
  bare(keep = null) {
    if (this.picture !== keep) { this.picture?.dispose(); this.picture = null; }
    this.soft?.dispose(); this.mirror?.dispose(); this.soft = this.mirror = null;
    if (this.uniforms) this.uniforms.soft_.value = 0;
  }
}

/** the look for this visit: any but the one of the last visit, so that a new game is never the same again */
export function pick(ids, last, random = Math.random) {
  const free = ids.filter((id) => id !== last), all = free.length ? free : ids;
  return all[Math.min(all.length - 1, Math.floor(random() * all.length))];
}
