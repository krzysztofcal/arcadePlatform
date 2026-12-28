import * as THREE from 'three';
import { lightShadow } from './models.js';

export const TOP = 0.7404;
const W = 0.063, H = 0.088, NX = 6, NZ = 18;
const RANKS = 'A23456789TJQK', SUITS = 'SHDC';

function roundCorners(material) {
  material.onBeforeCompile = (s) => {
    s.vertexShader = 'attribute vec2 cuv; varying vec2 vCuv;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvCuv = cuv;');
    s.fragmentShader = 'varying vec2 vCuv;\n' + s.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nvec2 cp = abs(vCuv) - vec2(.0315, .044) + .0034; if (length(max(cp, 0.)) > .0034) discard;');
  };
  return material;
}

/** Playing card that can really bend. Local +y is the face side, -z the top edge. */
export class Card extends THREE.Group {
  constructor(materials) {
    super();
    const n = (NX + 1) * (NZ + 1);
    this.pos = new Float32Array(n * 3);
    const normal = new Float32Array(n * 3), uv = new Float32Array(n * 2), buv = new Float32Array(n * 2), cuv = new Float32Array(n * 2), up = [], down = [];
    for (let j = 0, k = 0; j <= NZ; j += 1) for (let i = 0; i <= NX; i += 1, k += 1) {
      const x = (i / NX - 0.5) * W, z = (j / NZ - 0.5) * H;
      this.pos.set([x, 0, z], k * 3);
      normal.set([0, 1, 0], k * 3);
      cuv.set([x, z], k * 2);
      buv.set([i / NX, j / NZ], k * 2);
      if (i < NX && j < NZ) { const a = k, b = k + 1, c = k + NX + 1, d = c + 1; up.push(a, c, b, b, c, d); down.push(a, b, c, b, d, c); }
    }
    const make = (index, u, sign) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.pos), 3));
      g.setAttribute('normal', new THREE.BufferAttribute(normal.map((v) => v * sign), 3));
      g.setAttribute('uv', new THREE.BufferAttribute(u, 2));
      g.setAttribute('cuv', new THREE.BufferAttribute(cuv, 2));
      g.setIndex(index);
      return g;
    };
    this.face = new THREE.Mesh(make(up, uv, 1), materials.face);
    this.back = new THREE.Mesh(make(down, buv, -1), materials.back);
    for (const m of [this.face, this.back]) { m.castShadow = m === this.back; m.receiveShadow = true; m.frustumCulled = false; this.add(m); }
    this.curl = 0;
    this.set('AS');
  }

  set(code) {
    this.code = code;
    const c = RANKS.indexOf(code[0]), r = SUITS.indexOf(code[1]), uv = this.face.geometry.attributes.uv;
    for (let j = 0, k = 0; j <= NZ; j += 1) for (let i = 0; i <= NX; i += 1, k += 1) uv.setXY(k, (c + 0.004 + (i / NX) * 0.992) / 13, (r + 0.004 + (j / NZ) * 0.992) / 4);
    uv.needsUpdate = true;
  }

  /** amount 0..1 rolls the near edge (local +z) towards the back side; side skews the roll to one corner */
  bend(amount, angle = 1.42, from = -0.02) {
    if (amount === this.curl) return;
    this.curl = amount;
    const roll = 0.022;
    for (const m of [this.face, this.back]) {
      const p = m.geometry.attributes.position, n = m.geometry.attributes.normal, sign = m === this.face ? 1 : -1;
      for (let k = 0; k < p.count; k += 1) {
        const x0 = this.pos[k * 3], z0 = this.pos[k * 3 + 2];
        const s = z0 - from;
        if (s <= 0) { p.setXYZ(k, x0, 0, z0); n.setXYZ(k, 0, sign, 0); continue; }
        const A = angle * amount, a = Math.min(1, s / roll) * A, R = roll / Math.max(A, 1e-4), over = Math.max(0, s - roll);
        const y = -(R * (1 - Math.cos(a)) + over * Math.sin(A)), z = from + R * Math.sin(a) + over * Math.cos(A);
        p.setXYZ(k, x0, y, z);
        n.setXYZ(k, 0, Math.cos(a) * sign, Math.sin(a) * sign);
      }
      p.needsUpdate = true;
      n.needsUpdate = true;
    }
  }
}
export function cardMaterials(tex) {
  const base = { roughness: 0.4 };
  return {
    face: roundCorners(new THREE.MeshStandardMaterial({ ...base, map: tex('deck.webp', true) })),
    back: roundCorners(new THREE.MeshStandardMaterial({ ...base, map: tex('back.webp', true) }))
  };
}

// ---- chips ----
const VALUES = [500, 100, 25, 5, 1];
const R = 0.0195, T = 0.0033, SEG = 28, MAX = 150;
function chipGeometry(cell) {
  const pos = [], nor = [], uv = [], idx = [];
  const P = [[R - 0.0009, 0, -0.5], [R, 0.0007, 0], [R, T - 0.0007, 0], [R - 0.0009, T, 0.5]];
  for (let i = 0; i <= SEG; i += 1) {
    const a = (i / SEG) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    P.forEach(([r, y, ny], j) => { const l = Math.hypot(1, ny); pos.push(r * c, y, r * s); nor.push(c / l, ny / l, s / l); uv.push((cell + 0.004 + (i / SEG) * 0.992) / 5, 0.99 - 0.18 * (j / 3)); });
  }
  for (let i = 0; i < SEG; i += 1) for (let j = 0; j < 3; j += 1) { const a = i * 4 + j, b = a + 4; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  for (const [y, ny] of [[T, 1], [0, -1]]) {
    const c0 = pos.length / 3;
    pos.push(0, y, 0); nor.push(0, ny, 0); uv.push((cell + 0.5) / 5, 0.4);
    for (let i = 0; i <= SEG; i += 1) { const a = (i / SEG) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); pos.push((R - 0.0009) * c, y, (R - 0.0009) * s); nor.push(0, ny, 0); uv.push((cell + 0.5 + 0.487 * c) / 5, 0.4 + 0.39 * s); }
    for (let i = 1; i <= SEG; i += 1) if (ny > 0) idx.push(c0, c0 + i + 1, c0 + i); else idx.push(c0, c0 + i, c0 + i + 1);
  }
  const g = new THREE.BufferGeometry(), all = idx.length, top = (SEG + 1) * 4;
  // for the shadow: half the corners, a wall and a lid
  for (let i = 0; i < SEG; i += 2) { const a = i * 4, b = a + 8; idx.push(a, a + 3, b, b, a + 3, b + 3, top, top + i + 3, top + i + 1); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.setDrawRange(0, all);
  g.userData.shade = [all, idx.length - all];
  return g;
}
export function split(amount) {
  let left = Math.max(0, Math.round(amount));
  const out = {};
  out[1] = (left % 5) + (left >= 20 ? 5 : 0); left -= out[1];
  out[5] = (left / 5) % 5 + (left >= 60 ? 5 : 0); left -= out[5] * 5;
  out[25] = (left / 25) % 4 + (left >= 250 ? 4 : 0); left -= out[25] * 25;
  out[500] = Math.floor(left / 500) > 1 ? Math.floor(left / 500) - 1 : 0; left -= out[500] * 500;
  out[100] = left / 100;
  return out;
}
const hash = (n) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };

/** All chips on the table: piles with an amount and a position, drawn as five instanced meshes. */
export class Chips extends THREE.Group {
  constructor(tex) {
    super();
    const material = new THREE.MeshStandardMaterial({ map: tex('chips5.webp', true), roughness: 0.52 });
    this.meshes = VALUES.map((_v, i) => { const m = new THREE.InstancedMesh(chipGeometry(i), material, MAX); lightShadow(m).receiveShadow = true; m.frustumCulled = false; m.count = 0; this.add(m); return m; });
    this.piles = new Map();
    this.dirty = true;
    this.unit = 1; // rich tables play with chips of ten, a hundred or a thousand times the value
    this.tray(material);
  }

  /** rows of chips lying in the croupier's tray */
  tray(material) {
    const rows = [1, 1, 2, 2, 3, 3], n = 23, m = new THREE.Matrix4(), q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2), spin = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1);
    for (const kind of [1, 2, 3]) {
      const mine = rows.map((k, i) => (k === kind ? i : -1)).filter((i) => i >= 0), mesh = new THREE.InstancedMesh(this.meshes[kind].geometry, material, mine.length * n);
      let c = 0;
      for (const r of mine) for (let i = 0; i < n; i += 1) mesh.setMatrixAt(c++, m.compose(new THREE.Vector3(0.315 + (r - 2.5) * 0.0415, TOP + 0.0165, -0.585 + i * (T + 0.00005)), q.clone().multiply(spin.setFromAxisAngle(up, hash(r * 31 + i) * 6.283)), one));
      lightShadow(mesh).receiveShadow = true; mesh.frustumCulled = false;
      this.add(mesh);
    }
  }

  pile(id, x, z, flip = 1) {
    if (!this.piles.has(id)) this.piles.set(id, { amount: 0, at: new THREE.Vector3(x, TOP, z), flip, seed: this.piles.size * 17 + 3 });
    return this.piles.get(id);
  }

  set(id, amount) { this.piles.get(id).amount = Math.max(0, amount); this.dirty = true; }
  drop(id) { this.piles.delete(id); this.dirty = true; }

  /** the stacks of a pile: value, height in chips and place around the middle of the pile */
  layout(p) {
    const parts = split(Math.ceil(p.amount / this.unit)), columns = [];
    VALUES.forEach((value, kind) => { for (let left = parts[value]; left > 0; left -= 12) columns.push([kind, Math.min(12, left)]); });
    const wide = Math.max(1, Math.ceil(columns.length / 2)), all = columns.map(([kind, n], c) => { const row = c % 2, col = Math.floor(c / 2); return { kind, n, x: (col - (wide - 1) / 2) * 0.0415 + row * 0.0205, z: row * 0.0362 }; });
    const mx = all.reduce((a, c) => a + c.x, 0) / (all.length || 1), mz = all.reduce((a, c) => a + c.z, 0) / (all.length || 1);
    for (const c of all) { c.x = p.flip * (c.x - mx); c.z = p.flip * (c.z - mz); }
    return all;
  }

  /** what a hand feels when it closes around a pile */
  feel(id) { const p = this.piles.get(id); return { at: p.at, columns: this.layout(p).map((c) => ({ x: c.x, z: c.z, r: R + 0.0006, h: c.n * T })) }; }

  draw() {
    if (!this.dirty) return;
    this.dirty = false;
    const count = [0, 0, 0, 0, 0], m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
    for (const p of this.piles.values()) {
      this.layout(p).forEach(({ kind, n, x, z }, c) => {
        for (let k = 0; k < n && count[kind] < MAX; k += 1) {
          const h = p.seed * 31 + c * 13 + k;
          v.set(p.at.x + x + (hash(h) - 0.5) * 0.0016, p.at.y + k * T, p.at.z + z + (hash(h + 0.5) - 0.5) * 0.0016);
          this.meshes[kind].setMatrixAt(count[kind]++, m.compose(v, q.setFromAxisAngle(up, hash(h + 0.25) * 6.283), one));
        }
      });
    }
    this.meshes.forEach((mesh, i) => { mesh.count = count[i]; mesh.instanceMatrix.needsUpdate = true; });
  }
}
