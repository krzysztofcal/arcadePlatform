import * as THREE from 'three';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { Person, makeSkin } from './person.js';
import { Hand } from './hand.js';
import { dress, mend, TINT } from './hair.js';
import { Walker } from './legs.js';
import { asset } from './files.js';

/** Everybody at the table: id in the game, model, place of the chair (x, z) and turn. Seats go clockwise from your left. */
export const CREW = [
  ['p1', 'grandma', -1.375, 0.53, 2.18], ['p2', 'student', -1.44, -0.57, 0.96], ['p3', 'marek', -0.37, -1.0, 0.16],
  ['p4', 'red', 1.44, -0.57, -0.96], ['p5', 'young', 1.375, 0.53, -2.18], ['dealer', 'vegas', 0.33, -0.905, -0.1]
];
// The pictures of some people had heads too large for their bodies. [body size, head size, height of the neck above the floor, closer to the table]
// The croupier sits higher than the players, as at a real table: only then do her upper arms hang and her elbows stay at her sides.
const LIFT = 0.045; // the players sat a little low, which pushed their elbows up over the padded edge
const FIT = { vegas: [1.1, 0.8, 1.235, 0.09], red: [1.17, 0.84, 1.15, -0.06], grandma: [1.13, 0.87, 1.12, -0.06], young: [1.06, 0.92, 1.12, -0.03], wiera: [1.09, 0.92, 1.13, -0.04] };
// which pair of hands a person has, how their skin differs from the scanned hand, and the cuffs: colour, roughness, knitted
const HEM = { young: -0.4 }; // lower edge of the jacket in the scan, where the trousers need cleaning
const HANDS = { grandma: ['h_old', [1, 0.96, 0.93], [0x12402a, 0.8, false]], student: ['h_dark', [1, 1, 1], [0xb5832f, 0.85, true, 1.08, 1.12]], marek: ['h_man', [1, 0.95, 0.92], [0x2b2c36, 0.95, true]], red: ['h_lady', [1, 0.97, 0.96], [0x1d1a18, 0.5, false]], young: ['h_man', [1.06, 0.98, 0.92], [0x8ea3b8, 0.9, false]], vegas: ['h_lady', [1, 0.93, 0.86], [0x5b2470, 0.42, false, 0.98]],
  bruno: ['h_man', [1, 0.94, 0.9], [0x5a1a22, 0.95, true, 1.04]], nadia: ['h_lady', [0.86, 0.72, 0.6], [0x0f4f57, 0.45, false]], wiera: ['h_lady', [1, 0.94, 0.92], [0x1f2f85, 0.85, false]], omar: ['h_man', [0.95, 0.85, 0.77], [0x363f28, 0.88, false]] };
export const HAND_FILES = ['h_man', 'h_lady', 'h_old', 'h_dark'];
/** your own camera sits where your neck would be, so the neck is left out */
function withoutNeck(mesh) {
  const g = mesh.geometry = mesh.geometry.clone(), k = mesh.skeleton.bones.findIndex((b) => b.name === 'head'), si = g.attributes.skinIndex, sw = g.attributes.skinWeight, idx = [...g.index.array], out = [];
  const tied = (i) => { let w = 0; for (let c = 0; c < 4; c += 1) if (si.getComponent(i, c) === k) w += sw.getComponent(i, c); return w > 0.12; };
  for (let i = 0; i < idx.length; i += 3) if (!tied(idx[i]) && !tied(idx[i + 1]) && !tied(idx[i + 2])) out.push(idx[i], idx[i + 1], idx[i + 2]);
  g.setIndex(out);
}
/** the end of the forearm or sleeve is brought onto the axis of the hand and made slim enough for the cuff; `half` is its new half width */
function fineWrists(mesh, half, wide, long = 0.13) {
  const g = mesh.geometry, bones = mesh.skeleton.bones.map((b) => b.name), si = g.attributes.skinIndex = g.attributes.skinIndex.clone(), sw = g.attributes.skinWeight, pos = g.attributes.position = g.attributes.position.clone(), v = new THREE.Vector3();
  for (const s of ['L', 'R']) {
    const inv = mesh.skeleton.boneInverses[bones.indexOf('hand' + s)], back = inv.clone().invert(), mine = [], loose = bones.indexOf('hand' + s), arm = bones.indexOf('lower' + s);
    const axis = v.setFromMatrixPosition(mesh.skeleton.boneInverses[bones.indexOf('lower' + s)].clone().invert()).applyMatrix4(inv).clone().normalize();
    for (let i = 0; i < pos.count; i += 1) {
      let w = 0;
      for (let k = 0; k < 4; k += 1) if (si.getComponent(i, k) === loose || si.getComponent(i, k) === arm) w += sw.getComponent(i, k);
      const p = v.fromBufferAttribute(pos, i).applyMatrix4(inv).clone(), d = p.dot(axis);
      const near = p.lengthSq() - d * d < wide * wide; // stray points elsewhere on the body stay as they are
      if (w > 0.5 && near && d > 0 && d < 0.06) for (let k = 0; k < 4; k += 1) if (si.getComponent(i, k) === loose) si.setComponent(i, k, arm); // the stump follows the forearm alone
      if (w > 0.5 && near && d > -0.03 && d < long) mine.push([i, p.addScaledVector(axis, -d), d]);
    }
    const box = new THREE.Box3();
    for (const [, p, d] of mine) if (d > 0.034 && d < 0.055) box.expandByPoint(p);
    const mid = box.getCenter(new THREE.Vector3());
    mid.addScaledVector(axis, -mid.dot(axis));
    const size = box.getSize(new THREE.Vector3()), slim = Math.min(1, (2 * half) / Math.max(size.x, size.z));
    for (const [i, p, d] of mine) {
      const x = Math.min(1, Math.max(0, 1 - d / long)), k = x * x * (3 - 2 * x);
      p.addScaledVector(mid, -k).multiplyScalar(1 - (1 - slim) * k);
      const most = half * 1.05 + Math.max(0, d - 0.042) * 1.2; // the root of a thumb stays inside the cuff
      if (d < 0.07 && p.length() > most) p.setLength(most);
      p.addScaledVector(axis, d).applyMatrix4(back);
      pos.setXYZ(i, p.x, p.y, p.z);
    }
  }
}
/** cuts the body's own hands off with a clean edge at the wrist, `end` metres along the hand */
function withoutHands(mesh, end) {
  const g = mesh.geometry, bones = mesh.skeleton.bones.map((b) => b.name), names = Object.keys(g.attributes), sizes = names.map((n) => g.attributes[n].itemSize), idx = g.index.array;
  const out = names.map(() => []), v = new THREE.Vector3(), si = g.attributes.skinIndex, sw = g.attributes.skinWeight, keep = new Float32Array(si.count).fill(1), index = [];
  const sides = ['L', 'R'].map((s) => ({ back: mesh.skeleton.boneInverses[bones.indexOf('hand' + s)], arm: bones.map((n) => new RegExp('^(lower|hand|thumb.|f..)' + s + '$').test(n)), finger: bones.map((n) => new RegExp('^(thumb.|f..)' + s + '$').test(n)) }));
  for (let i = 0; i < si.count; i += 1) {
    names.forEach((n, k) => { for (let c = 0; c < sizes[k]; c += 1) out[k].push(g.attributes[n].getComponent(i, c)); });
    for (const s of sides) {
      let w = 0, fingers = 0;
      for (let k = 0; k < 4; k += 1) { const n = si.getComponent(i, k), x = sw.getComponent(i, k); if (s.arm[n]) w += x; if (s.finger[n]) fingers += x; }
      if (w > 0.5) keep[i] = end - v.fromBufferAttribute(g.attributes.position, i).applyMatrix4(s.back).y;
      if (fingers > 0.2) keep[i] = Math.min(keep[i], -0.004); // also a thumb that points backwards
    }
  }
  const made = new Map();
  const between = (a, b) => {
    const key = a < b ? a * 1e6 + b : b * 1e6 + a;
    if (made.has(key)) return made.get(key);
    const t = keep[a] / (keep[a] - keep[b]), id = out[0].length / sizes[0];
    names.forEach((n, k) => { for (let c = 0; c < sizes[k]; c += 1) { const x = out[k][a * sizes[k] + c]; out[k].push(/^skin/.test(n) ? x : x + (out[k][b * sizes[k] + c] - x) * t); } });
    made.set(key, id);
    return id;
  };
  for (let i = 0; i < idx.length; i += 3) {
    const t = [idx[i], idx[i + 1], idx[i + 2]], poly = [];
    t.forEach((a, k) => { const b = t[(k + 1) % 3]; if (keep[a] > 0) poly.push(a); if (keep[a] > 0 !== keep[b] > 0) poly.push(keep[a] > 0 ? between(a, b) : between(b, a)); });
    for (let k = 2; k < poly.length; k += 1) index.push(poly[0], poly[k - 1], poly[k]);
  }
  mesh.geometry = new THREE.BufferGeometry();
  names.forEach((n, k) => mesh.geometry.setAttribute(n, new THREE.BufferAttribute(n === 'skinIndex' ? new Uint16Array(out[k]) : new Float32Array(out[k]), sizes[k])));
  mesh.geometry.setIndex(index);
}
/** the cuff of a sleeve lies along the forearm; sleeve and hand meet inside it */
function cuff([colour, roughness, ribs, size = 1, long = 1]) {
  const g = new THREE.LatheGeometry([[0.024, -0.058], [0.0305, -0.06], [0.0318, -0.056], [0.0308, -0.03], [0.0298, -0.012], [0.0288, -0.0085], [0.0265, -0.009], [0.0255, -0.016]].map(([x, y]) => new THREE.Vector2(x, y)), 60), q = g.attributes.position;
  if (ribs) for (let i = 0; i < q.count; i += 1) { const a = Math.round(i / 8), k = 1 + (a % 2 ? 0.014 : -0.014); q.setX(i, q.getX(i) * k); q.setZ(i, q.getZ(i) * k); }
  g.computeVertexNormals();
  const c = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: colour, roughness }));
  c.castShadow = c.receiveShadow = true;
  c.scale.set(1.07 * size, long, 1.02 * size);
  return c;
}
/** a narrow ribbon around a bare wrist; body and hand meet under it */
function ribbon(colour) {
  const g = new THREE.LatheGeometry([[0.0195, -0.036], [0.021, -0.0365], [0.0218, -0.035], [0.0221, -0.025], [0.0218, -0.015], [0.021, -0.0135], [0.0195, -0.014]].map(([x, y]) => new THREE.Vector2(x, y)), 60);
  const c = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: colour, roughness: 0.42 }));
  c.castShadow = c.receiveShadow = true;
  c.scale.set(1.17, 1, 1.15);
  return c;
}
/** corrects the proportions without changing where the person sits */
function proportions(scene, name) {
  const fit = FIT[name], root = new THREE.Group();
  root.add(scene);
  if (!fit) { scene.position.y += LIFT; return root; }
  const [body, , neck, near = 0] = fit, bone = scene.getObjectByName('head'), at = new THREE.Vector3();
  scene.updateMatrixWorld(true);
  bone.getWorldPosition(at);
  scene.scale.multiplyScalar(body);
  scene.position.set(0, neck + (name === 'vegas' ? 0 : LIFT) - at.y * body, at.z - at.z * body + near);
  return root;
}
const DEALER_HANDS = (hand) => {
  const home = { L: hand(0.138, -0.53, 0.066, -0.395, 8, [16, 18, 22, 28]), R: hand(-0.15, -0.555, -0.085, -0.415, -8, [24, 27, 32, 38]) };
  home.L.elbow.set(0.2, 0.45, -0.95); home.R.elbow.set(-0.21, 0.45, -0.95);
  return home;
};

/** the files of one person; `gltf` is the loader. Somebody without a tint has no hair to grow. */
export async function loadPerson(gltf, name) {
  const file = (k) => fetch(asset('crew/' + name + '_' + k + '.bin')).then((r) => { if (!r.ok) throw new Error('No ' + k + ' for ' + name); return r.arrayBuffer(); });
  const [m, hair, mend] = await Promise.all([gltf.loadAsync(asset('crew/' + name + '.gltf')), TINT[name] ? file('hair') : null, file('mend')]);
  return Object.assign(m, { name, hair, mend });
}

/** makes a person out of a model, in steps: a newcomer is made during the game, one step per picture */
export function* makePerson(scene, id, model, hands, x, z, yaw, mine) {
  const name = mine ? 'marek' : model.name, root = mine ? clone(model.scene) : proportions(model.scene, model.name), place = new THREE.Group();
  const meshes = [];
  root.traverse((o) => { if (o.isMesh) meshes.push(o); }); // first the list: hair is added on the way
  const pictures = new Set(meshes.flatMap((o) => [o.material.map, o.material.normalMap, o.material.roughnessMap]).filter(Boolean));
  if (!mine && model.mend) mend(meshes.find((o) => o.morphTargetInfluences), meshes.find((o) => !o.morphTargetInfluences), model.mend, makeSkin);
  yield;
  for (const o of meshes) {
    const head = Boolean(o.morphTargetInfluences);
    if (!head) fineWrists(o, name === 'vegas' ? 0.0215 : 0.0255, name === 'vegas' ? 0.05 : 0.08);
    yield;
    if (!head) withoutHands(o, -0.022);
    if (mine) { if (head) o.visible = false; else withoutNeck(o); continue; }
    o.castShadow = o.receiveShadow = true;
    for (const t of [o.material.map, o.material.normalMap]) if (t) t.anisotropy = 8;
    o.material = makeSkin(o.material, head ? [0.3, 0.22, 0.18] : [0.07, 0.06, 0.06], head ? null : HEM[name] ?? null);
    if (head && model.hair) dress(o, model.hair, name);
    yield;
  }
  const person = new Person(root, model.animations, id === 'dealer' ? { home: DEALER_HANDS } : { lap: true });
  yield;
  if (!mine && FIT[model.name]) person.bones.head.scale.setScalar(FIT[model.name][1]); // after the first pose, which resets it
  const [file, tint, sleeve] = HANDS[name];
  person.giveHands(...['L', 'R'].map((s) => {
    const h = new Hand(hands[file], s, tint);
    h.mesh.castShadow = h.mesh.receiveShadow = true;
    h.mesh.material = Object.assign(makeSkin(h.mesh.material, [0.3, 0.22, 0.18]), { roughness: 0.55 });
    h.mesh.material.color.setRGB(...tint);
    h.wear(name === 'vegas' ? ribbon(sleeve[0]) : cuff(sleeve));
    return h;
  }));
  place.rotation.y = yaw;
  place.position.set(x + Math.sin(yaw), 0, z + Math.cos(yaw)); // the chair stands one metre behind the centre of seat space
  place.add(root);
  scene.add(place);
  place.updateMatrixWorld(true);
  person.chin = name === 'marek' || name === 'red' ? -0.075 : -0.113; // from the root of the head to the hand under the chin
  person.guest = name;
  person.pictures = pictures;
  person.place = place;
  if (!mine && id !== 'dealer') person.walker = new Walker(person, place, name);
  // a fixed sphere around the person: whoever is outside the picture (or the light of a lamp) is not drawn
  root.traverse((o) => { if (o.isSkinnedMesh && o.name !== 'hand_mesh') o.boundingSphere = new THREE.Sphere(o.worldToLocal(new THREE.Vector3(x + Math.sin(yaw) * 0.2, 0.95, z + Math.cos(yaw) * 0.2)), 0.85 / o.getWorldScale(new THREE.Vector3()).x); });
  return person;
}
const inSteps = async (steps, breathe) => { for (;;) { const s = steps.next(); if (s.done) return s.value; if (breathe) await breathe(); } };

/** gives the memory of somebody who has left back to the phone; `kept` pictures are still worn by somebody else */
export function forget(person, kept = new Set()) {
  person.place.removeFromParent();
  person.place.traverse((o) => {
    if (o.isSkinnedMesh) o.skeleton.dispose();
    if (!o.isMesh) return;
    if (o.name !== 'hand_mesh' && !o.userData.shared) o.geometry.dispose();
    for (const m of [o.material].flat()) m.dispose();
  });
  for (const t of person.pictures) if (!kept.has(t)) { t.dispose(); t.source.data?.close?.(); }
}

/** seats all models; your own body is one of the models without a head. `who`: chair -> model, a chair without a name stays empty. `breathe`: a pause between the steps, so that a page that is in use does not stop */
export async function seatEverybody(scene, models, hands, who, breathe = null) {
  const people = { you: await inSteps(makePerson(scene, 'you', models.marek, hands, 0, 1.0, Math.PI, true), breathe) };
  for (const [id, , x, z, yaw] of CREW) if (who[id]) people[id] = await inSteps(makePerson(scene, id, models[who[id]], hands, x, z, yaw), breathe);
  people.dealer.lean = 0.03;
  Object.assign(people.dealer.body, { bend: 0.7, turn: 1.3, most: 0.42, back: 0.5 }); // she reaches by turning a shoulder forward, not by lying down on the table
  people.dealer.mood = { smile: 0.25, frown: 0, browUp: 0 };
  return people;
}

/** hands and heads keep moving, so that the test costs as much as a real game */
export function liven(people, time, camera) {
  people.forEach((p, i) => {
    const beat = Math.floor(time / 1.3 + i * 0.37);
    if (p.beat === beat) return;
    p.beat = beat;
    const r = (n) => { const x = Math.sin((beat * 7 + i * 13 + n) * 12.9898) * 43758.5; return x - Math.floor(x); };
    if (r(1) < 0.55) { const s = r(2) < 0.5 ? 'L' : 'R', m = s === 'L' ? 1 : -1; p.hand(s, { at: new THREE.Vector3(m * (0.05 + r(3) * 0.16), 0.8, -0.38 - r(4) * 0.14), aim: new THREE.Vector3(m * r(3) * 0.1, 0.768, -0.2 - r(4) * 0.14), curl: [30, 34, 38, 44], thumb: 20 }, 0.6, 0.06).then(() => p.goHome(s, 0.6)); }
    p.look.copy(p.root.worldToLocal(r(5) < 0.5 ? camera.position.clone() : new THREE.Vector3((r(6) - 0.5) * 1.6, 0.8, (r(7) - 0.5) * 0.6)));
    p.mood = { smile: r(8) < 0.3 ? 1 : 0, frown: r(8) > 0.8 ? 0.8 : 0, browUp: r(9) * 0.5 };
  });
}

/** two rounds of eight seconds, light mode and HD; the text is what the OWNER sends back */
export class Meter {
  constructor(panel, setLevel) {
    this.panel = panel; this.setLevel = setLevel; this.levels = ['Eko', 'HD']; this.results = []; this.round = -1; this.wait = 0; this.next();
  }

  next() { this.round += 1; this.frames = []; this.cpu = 0; this.time = 0; if (this.round < this.levels.length) this.setLevel(this.round); }

  frame(ms, cpu, info) {
    if (this.round >= this.levels.length) return;
    this.time += ms;
    if (this.time > 2500) { this.frames.push(ms); this.cpu += cpu; }
    if (this.time > 10500) {
      const f = [...this.frames].sort((a, b) => a - b), avg = f.reduce((a, b) => a + b, 0) / f.length;
      this.results.push(`${this.levels[this.round]}: ${Math.round(1000 / avg)} kl./s, najwolniej ${Math.round(1000 / f[Math.floor(f.length * 0.98)])}, ruch ${(this.cpu / f.length).toFixed(1)} ms`);
      this.next();
      if (this.round >= this.levels.length) { this.setLevel(0); this.show(info, 'Gotowe. Zrób zrzut ekranu.'); return; }
    }
    if ((this.wait += ms) > 500) { this.wait = 0; this.show(info, `Mierzę: ${this.levels[this.round]}… ${Math.round(1000 / ms)} kl./s`); }
  }

  show(info, text) {
    this.panel.replaceChildren(...[text, ...this.results, `Trójkąty: ${Math.round(info.triangles / 1000)} tys., ekran ${innerWidth}×${innerHeight} × ${(devicePixelRatio || 1).toFixed(1)}`].map((t) => { const p = document.createElement('p'); p.textContent = t; return p; }));
  }
}
