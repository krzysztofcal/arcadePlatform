import * as THREE from 'three';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { Person, makeSkin } from './person.js';

/** Phone test of a full table: five opponents, a croupier and your own body, every person with their own textures. */
const SEATS = [
  ['man', -0.37, -1.0, 0.16], ['lady', 0.33, -0.905, -0.1],
  ['man', -1.44, -0.57, 0.96], ['lady', -1.375, 0.53, 2.18], ['man', 1.44, -0.57, -0.96], ['lady', 1.375, 0.53, -2.18]
];
export const BENCH_SHOTS = {
  caly: { from: [0, 1.5, 0.8], to: [0, 0.86, -0.5], fov: 72, wide: 0.62 },
  lewa: { from: [0.3, 1.32, 0.72], to: [-1.1, 0.95, -0.2], fov: 40, wide: 0.42 },
  prawa: { from: [-0.3, 1.32, 0.72], to: [1.1, 0.95, -0.2], fov: 40, wide: 0.42 }
};

/** its own copy of the picture on the graphics card, as a different person would need */
function ownTexture(t) {
  if (!t) return t;
  const c = new THREE.Texture(t.image);
  c.colorSpace = t.colorSpace; c.flipY = t.flipY; c.wrapS = t.wrapS; c.wrapT = t.wrapT; c.minFilter = t.minFilter; c.magFilter = t.magFilter; c.channel = t.channel; c.anisotropy = 4;
  c.needsUpdate = true;
  return c;
}
export function seatEverybody(scene, models) {
  const tint = [0xffffff, 0xffffff, 0xc7b49a, 0xb9c8e8, 0x9fb7a4, 0xe6b7b0], people = [];
  const add = (which, x, z, yaw, colour, mine) => {
    const model = models[which], root = clone(model.scene), place = new THREE.Group();
    root.traverse((o) => {
      if (!o.isMesh) return;
      const m = o.material, head = Boolean(o.morphTargetInfluences);
      if (mine && head) { o.visible = false; return; }
      o.frustumCulled = false; o.castShadow = o.receiveShadow = true;
      const own = { map: ownTexture(m.map), normalMap: ownTexture(m.normalMap), roughnessMap: ownTexture(m.roughnessMap), normalScale: m.normalScale };
      o.material = makeSkin(own, head ? [0.24, 0.12, 0.08] : [0.07, 0.06, 0.06]);
      if (!head) o.material.color.setHex(colour);
    });
    const person = new Person(root, model.animations);
    place.rotation.y = yaw;
    place.position.set(x + Math.sin(yaw), 0, z + Math.cos(yaw));
    place.add(root);
    scene.add(place);
    place.updateMatrixWorld(true);
    people.push(person);
  };
  SEATS.forEach(([w, x, z, yaw], i) => add(w, x, z, yaw, tint[i]));
  add('man', 0, 1.0, Math.PI, 0xffffff, true);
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
