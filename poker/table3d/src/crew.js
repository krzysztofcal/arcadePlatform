import * as THREE from 'three';
import { Person, makeSkin, findEyes } from './person.js';
import { Hand } from './hand.js';
import { dress, line, TINT } from './hair.js';
import { Walker } from './legs.js';
import { festive } from './festive.js';
import { strands } from './unpack.js';
import { load, geometry, skeleton, skinned, surface, lightShadow } from './models.js';

/** Everybody at the table: id in the game, model, place of the chair (x, z) and turn. Seats go clockwise from your left. */
export const CREW = [
  ['p1', 'grandma', -1.375, 0.53, 2.18], ['p2', 'student', -1.44, -0.57, 0.96], ['p3', 'marek', -0.37, -1.0, 0.16],
  ['p4', 'red', 1.44, -0.57, -0.96], ['p5', 'young', 1.375, 0.53, -2.18], ['dealer', 'vegas', 0.33, -0.905, -0.1]
];
// The pictures of some people had heads too large for their bodies. [body size, head size, height of the neck above the floor, closer to the table]
// The croupier sits higher than the players, as at a real table: only then do her upper arms hang and her elbows stay at her sides.
const LIFT = 0.045; // the players sat a little low, which pushed their elbows up over the padded edge
const FIT = { vegas: [1.1, 0.8, 1.235, 0.09], red: [1.17, 0.84, 1.15, -0.06], grandma: [1.13, 0.87, 1.12, -0.06], young: [1.06, 0.92, 1.12, -0.03], wiera: [1.09, 0.92, 1.13, -0.04], bruno: [1.07, 0.87, 1.135, -0.03] };
// which pair of hands a person has, how their skin differs from the scanned hand, the cuffs (colour, roughness, knitted), and larger hands for a broad man
const HEM = { young: -0.4 }; // lower edge of the jacket in the scan, where the trousers need cleaning
const HANDS = { grandma: ['h_old', [1, 0.96, 0.93], [0x12402a, 0.8, false]], student: ['h_dark', [1, 1, 1], [0xb5832f, 0.85, true, 1.08, 1.12]], marek: ['h_man', [1, 0.95, 0.92], [0x2b2c36, 0.95, true]], red: ['h_lady', [1, 0.97, 0.96], [0x1d1a18, 0.5, false]], young: ['h_man', [1.06, 0.98, 0.92], [0x8ea3b8, 0.9, false]], vegas: ['h_lady', [1, 0.93, 0.86], [0x5b2470, 0.42, false, 0.98]],
  bruno: ['h_man', [1, 0.94, 0.9], [0x5a1a22, 0.95, true, 1.04], 1.13], nadia: ['h_lady', [0.86, 0.72, 0.6], [0x0f4f57, 0.45, false]], wiera: ['h_lady', [1, 0.94, 0.92], [0x1f2f85, 0.85, false]], omar: ['h_man', [0.95, 0.85, 0.77], [0x363f28, 0.88, false]] };
export const HAND_FILES = ['h_man', 'h_lady', 'h_old', 'h_dark'];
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

/** the files of one person; 'own' is your own body: Marek without head, neck and hands */
export async function loadPerson(name, manager) {
  const wears = name === 'own' ? 'marek' : name, [m, body, head] = await Promise.all([load('crew/' + name + '.p3d', manager), surface('crew/' + wears + '_body', manager), name === 'own' ? null : surface('crew/' + name + '_head', manager)]);
  return Object.assign(m, { name, body, head });
}

/** makes a person out of a model, in steps: a newcomer is made during the game, one step per picture */
export function* makePerson(scene, id, model, hands, x, z, yaw, party = false) {
  const mine = model.name === 'own', name = mine ? 'marek' : model.name, { about, data } = model, { root: figure, skeleton: bones } = skeleton(about.bones), place = new THREE.Group();
  const pictures = new Set([model.body, model.head].filter(Boolean).flatMap((p) => [p.map, p.normalMap, p.roughnessMap]));
  for (const p of [model.body, model.head]) if (p) for (const t of [p.map, p.normalMap]) t.anisotropy = mine ? 1 : 4;
  yield;
  if (mine) figure.add(skinned(geometry(data, about.meshes.body), new THREE.MeshStandardMaterial({ ...model.body, side: THREE.DoubleSide, metalness: 0 }), bones, 'body'));
  else {
    figure.add(skinned(geometry(data, about.meshes.body), makeSkin(model.body, [0.07, 0.06, 0.06], HEM[name] ?? null), bones, 'body'));
    yield;
    const face = geometry(data, about.meshes.head, about.faces), head = skinned(face, makeSkin(model.head, [0.3, 0.22, 0.18], null, findEyes(face, about.faces)), bones, 'head');
    figure.add(head);
    for (const o of figure.children) if (o.isMesh) lightShadow(o).receiveShadow = true;
    yield;
    if (about.hair) { dress(head, strands(data, about.hair), name); yield; }
    if (about.lining) figure.add(...line(about.lining.map((m, i) => [geometry(data, m), ...[[[0.07, 0.06, 0.06], 0.9, 'lining'], [[0.3, 0.22, 0.18], 0.6, 'neck']][i]]).filter(([g]) => g.index.count), bones, makeSkin));
  }
  const root = mine ? figure : proportions(figure, name);
  yield;
  const person = new Person(root, id === 'dealer' ? { home: DEALER_HANDS } : { lap: true });
  yield;
  if (!mine && FIT[name]) person.bones.head.scale.setScalar(FIT[name][1]); // after the first pose, which resets it
  const [file, tint, sleeve, size] = HANDS[name];
  person.giveHands(...['L', 'R'].map((s) => {
    const h = new Hand(hands[file], s, tint, size);
    lightShadow(h.mesh).receiveShadow = true;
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
  if (party && !mine) { yield; festive(person); }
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

const poise = (dealer) => {
  dealer.lean = 0.03;
  Object.assign(dealer.body, { bend: 0.7, turn: 1.3, most: 0.42, back: 0.5 }); // she reaches by turning a shoulder forward, not by lying down on the table
  dealer.mood = { smile: 0.25, frown: 0, browUp: 0 };
};
/** seats all models; your own body is one of the models without a head. `who`: chair -> model, a chair without a name stays empty. `party`: dressed for Christmas. `breathe`: a pause between the steps, so that a page that is in use does not stop. `here`: people who sit already */
export async function seatEverybody(scene, models, hands, who, breathe = null, party = false, here = {}) {
  const people = { you: here.you || await inSteps(makePerson(scene, 'you', models.own, hands, 0, 1.0, Math.PI), breathe) };
  for (const [id, , x, z, yaw] of CREW) if (who[id]) people[id] = here[id] || await inSteps(makePerson(scene, id, models[who[id]], hands, x, z, yaw, party), breathe);
  if (!here.dealer) poise(people.dealer);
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
