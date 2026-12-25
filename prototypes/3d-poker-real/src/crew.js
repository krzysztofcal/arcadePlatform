import * as THREE from 'three';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { Person, makeSkin } from './person.js';

/** Everybody at the table: id in the game, model, place of the chair (x, z) and turn. Seats go clockwise from your left. */
export const CREW = [
  ['p1', 'grandma', -1.375, 0.53, 2.18], ['p2', 'student', -1.44, -0.57, 0.96], ['p3', 'man', -0.37, -1.0, 0.16],
  ['p4', 'red', 1.44, -0.57, -0.96], ['p5', 'kai', 1.375, 0.53, -2.18], ['dealer', 'vegas', 0.33, -0.905, -0.1]
];
// The pictures of some people had heads too large for their bodies. [body size, head size, height of the neck above the floor]
const FIT = { vegas: [1.1, 0.8, 1.1], red: [1.17, 0.84, 1.12], grandma: [1.13, 0.87, 1.09], kai: [1.04, 0.93, 1.12] };
/** corrects the proportions without changing where the person sits */
function proportions(scene, name) {
  const fit = FIT[name], root = new THREE.Group();
  root.add(scene);
  if (!fit) return root;
  const [body, , neck] = fit, bone = scene.getObjectByName('head'), at = new THREE.Vector3();
  scene.updateMatrixWorld(true);
  bone.getWorldPosition(at);
  scene.scale.multiplyScalar(body);
  scene.position.set(0, neck - at.y * body, at.z - at.z * body);
  return root;
}
const DEALER_HANDS = (hand) => {
  const home = { L: hand(0.12, -0.53, 0.035, -0.385, 14, [24, 28, 32, 36]), R: hand(-0.12, -0.53, -0.04, -0.385, -14, [22, 26, 31, 36]) };
  home.L.elbow.set(0.34, 0.74, -0.86); home.R.elbow.set(-0.34, 0.74, -0.86); // elbows close to the body
  return home;
};

/** seats all models; your own body is one of the models without a head */
export function seatEverybody(scene, models) {
  const people = {};
  const add = (id, model, x, z, yaw, mine) => {
    const root = mine ? clone(model.scene) : proportions(model.scene, model.name), place = new THREE.Group();
    root.traverse((o) => {
      if (!o.isMesh) return;
      const head = Boolean(o.morphTargetInfluences);
      if (mine) { if (head) o.visible = false; return; }
      o.castShadow = o.receiveShadow = true;
      for (const t of [o.material.map, o.material.normalMap]) if (t) t.anisotropy = 8;
      o.material = makeSkin(o.material, head ? [0.24, 0.12, 0.08] : [0.07, 0.06, 0.06]);
    });
    const person = new Person(root, model.animations, id === 'dealer' ? { home: DEALER_HANDS } : {});
    if (!mine && FIT[model.name]) person.bones.head.scale.setScalar(FIT[model.name][1]); // after the first pose, which resets it
    place.rotation.y = yaw;
    place.position.set(x + Math.sin(yaw), 0, z + Math.cos(yaw)); // the chair stands one metre behind the centre of seat space
    place.add(root);
    scene.add(place);
    place.updateMatrixWorld(true);
    people[id] = person;
    // a fixed sphere around the person: whoever is outside the picture (or the light of a lamp) is not drawn
    root.traverse((o) => { if (o.isSkinnedMesh) o.boundingSphere = new THREE.Sphere(o.worldToLocal(new THREE.Vector3(x + Math.sin(yaw) * 0.2, 0.95, z + Math.cos(yaw) * 0.2)), 0.85 / o.getWorldScale(new THREE.Vector3()).x); });
  };
  add('you', models.man, 0, 1.0, Math.PI, true);
  for (const [id, name, x, z, yaw] of CREW) add(id, { ...models[name], name }, x, z, yaw);
  people.dealer.lean = 0.06;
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

/** three rounds of eight seconds: HD, SD and SD without blur; the text is what the OWNER sends back */
export class Meter {
  constructor(panel, setLevel) {
    this.panel = panel; this.setLevel = setLevel; this.levels = ['HD', 'SD', 'SD bez rozmycia']; this.results = []; this.round = -1; this.wait = 0; this.next();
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
