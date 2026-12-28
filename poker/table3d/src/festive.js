import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { weave } from './hair.js';

// Clothes for Christmas: a red hat for everybody, and a long beard and glasses for Santa. All of it is made here, nothing is loaded.
// Everything is in the space of the head bone: metres, x to their left, y up, z forward.
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = THREE.MathUtils.clamp, mix = THREE.MathUtils.lerp;
const smooth = (x) => { const k = clamp(x, 0, 1); return k * k * (3 - 2 * k); };
const dice = (seed) => { seed = seed * 7919 + 104729; return () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; };
const TURN = Math.PI * 2, SIDES = 40;
const LOWER = V(0, 0.124, 0.004), TILT = 0.3; // the hat sits lower at the back of the head

/** points of the scanned head in the space of its bone */
function points(head) {
  const bones = head.skeleton, m = bones.boneInverses[bones.bones.findIndex((b) => b.name === 'head')], a = head.geometry.attributes.position, out = [];
  for (let i = 0; i < a.count; i += 1) out.push(V().fromBufferAttribute(a, i).applyMatrix4(m));
  return out;
}
/** the longest reach of the points in every direction, with gaps closed and corners softened */
function ring(list, n, soft = 2) {
  let r = new Float32Array(n);
  for (const [a, d] of list) { const i = Math.round((a / TURN + 1) * n) % n; r[i] = Math.max(r[i], d); }
  for (let k = 0; k < n && r.some((x) => !x); k += 1) r = r.map((x, i) => x || Math.max(r[(i + 1) % n], r[(i + n - 1) % n]));
  for (let k = 0; k < soft; k += 1) r = r.map((x, i) => Math.max(x * 0.6 + 0.2 * (r[(i + 1) % n] + r[(i + n - 1) % n]), (x + r[(i + 1) % n] + r[(i + n - 1) % n]) / 3));
  return (a) => { const x = ((a / TURN + 1) * n) % n, i = Math.floor(x), k = x - i; return r[i % n] * (1 - k) + r[(i + 1) % n] * k; };
}
/** a closed tube from rings of points */
function tube(rings, sides) {
  const g = new THREE.BufferGeometry(), index = [];
  g.setAttribute('position', new THREE.Float32BufferAttribute(rings.flat().flatMap((p) => p.toArray()), 3));
  for (let i = 1; i < rings.length; i += 1) for (let k = 0; k < sides; k += 1) { const a = (i - 1) * sides + k, b = (i - 1) * sides + (k + 1) % sides; index.push(a, b, a + sides, b, b + sides, a + sides); }
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}
/** tufts of fur: roots(random) gives { at, out } for every tuft */
function fur(count, roots, seed, long = 0.013, wide = 0.0078) {
  const r = dice(seed), rows = [];
  for (let k = 0; k < count; k += 1) {
    const { at, out } = roots(r), way = V(r() - 0.5, r() - 0.6, r() - 0.5).normalize().addScaledVector(out, 0.35).normalize(), side = way.clone().cross(out).normalize(), l = long * (0.7 + 0.6 * r());
    if (side.lengthSq() < 0.5) continue;
    rows.push({ points: [0, 1, 2].map((i) => at.clone().addScaledVector(way, l * (i / 2 - 0.3)).addScaledVector(out, 0.0015 + 0.004 * Math.sin(i * 1.5))), normal: out, side, wide, tone: r(), level: k % 3 ? 1 : 0 });
  }
  return rows;
}
const CLOTH = { color: 0x9c0d13, roughness: 0.92 }, WHITE = { color: 0xe9e4dc, roughness: 1 };

/** the hat for one head; hair that would come through is pressed down */
function hat(head, hair, seed) {
  const g = new THREE.Group(), r = dice(seed), side = seed % 2 ? -1 : 1, back = new THREE.Matrix4();
  g.position.copy(LOWER);
  g.rotation.x = -TILT;
  g.updateMatrix();
  back.copy(g.matrix).invert();
  const scalp = points(head).map((p) => p.applyMatrix4(back)), at = scalp.filter((p) => Math.abs(p.y) < 0.016), mid = (Math.max(...at.map((p) => p.z)) + Math.min(...at.map((p) => p.z))) / 2;
  const polar = (p) => [Math.atan2(p.x, p.z - mid), Math.hypot(p.x, p.z - mid)], reach = ring(at.map(polar).map(([a, d]) => [a, Math.min(d, 0.118)]), 36);
  const high = Math.max(...scalp.filter((p) => Math.hypot(p.x, p.z - mid) < 0.05).map((p) => p.y)) + 0.008, dome = (h) => (1 - clamp(h / high, 0, 1) ** 2.5) ** 0.4;
  // some heads are wider above the edge of the hat
  let wide = 1;
  for (const p of scalp) if (p.y > 0.01 && p.y < high * 0.7) { const [a, d] = polar(p); wide = Math.max(wide, d / (reach(a) * dome(p.y))); }
  wide = Math.min(1.12, wide);
  const edge = (a) => reach(a) + 0.004, on = (a, d, y) => V(Math.sin(a) * d, y, mid + Math.cos(a) * d), rings = [], cut = high * 0.6;
  const turns = Array.from({ length: SIDES }, (_, k) => k / SIDES * TURN);
  for (let i = 0; i <= 5; i += 1) { const y = mix(-0.012, cut, i / 5), k = mix(1, wide, smooth(y / 0.03)); rings.push(turns.map((a) => on(a, edge(a) * k * dome(y), y))); }
  // from there on the cloth stands up, folds over and hangs down beside the head
  const curve = new THREE.CubicBezierCurve3(V(0, cut, mid), V(side * 0.01, cut + 0.1, mid - 0.01), V(side * 0.12, cut + 0.135, mid - 0.045), V(side * 0.146, cut - 0.035 - 0.02 * r(), mid - 0.04)), STEPS = 16, own = r() * 6;
  let x = V(1, 0, 0);
  for (let i = 1; i <= STEPS; i += 1) {
    const t = i / STEPS, c = curve.getPoint(t), up = curve.getTangent(t * smooth(t / 0.65)), z = x.clone().cross(up).normalize();
    x = up.clone().cross(z).normalize();
    const folds = smooth(t / 0.2) * (1 - smooth((t - 0.65) / 0.35));
    rings.push(turns.map((a) => {
      const first = edge(a) * wide * dome(cut), d = mix(first, 0.046, smooth(t * 2.4)) * (1 - t) ** 0.75 + 0.009, k = 1 + folds * (0.07 * Math.sin(a * 3 + own + t * 7) + 0.085 * Math.sin(t * 30 + own + 1.4 * Math.sin(a * 2 + own)));
      return c.clone().addScaledVector(x, Math.sin(a) * d * k).addScaledVector(z, Math.cos(a) * d * k);
    }));
  }
  const cloth = new THREE.Mesh(tube(rings, SIDES), new THREE.MeshStandardMaterial({ ...CLOTH, side: THREE.DoubleSide }));
  const white = new THREE.MeshStandardMaterial(WHITE), trim = (a, b) => { const fluffy = 1 + 0.09 * Math.sin(a * 13 + 2 * Math.sin(b * 2)) + 0.07 * Math.sin(a * 21 + b * 3); return on(a, edge(a) + 0.004 + 0.011 * fluffy * Math.cos(b), 0.0175 * fluffy * Math.sin(b)); };
  const TRIM = 10, band = tube(Array.from({ length: TRIM + 1 }, (_, i) => turns.map((a) => trim(a, i / TRIM * TURN))), SIDES);
  const end = curve.getPoint(1), ball = new THREE.SphereGeometry(0.021, 14, 10).deleteAttribute('uv').translate(...end), soft = new THREE.Mesh(mergeGeometries([band, ball]), white);
  g.add(cloth, soft, weave([
    ...fur(1050, (q) => { const a = q() * TURN, b = (q() - 0.5) * 3.6; return { at: trim(a, b), out: V(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)) }; }, 11),
    ...fur(200, (q) => { const u = q() * 2 - 1, a = q() * TURN, s = Math.sqrt(1 - u * u), out = V(s * Math.cos(a), u, s * Math.sin(a)); return { at: end.clone().addScaledVector(out, 0.02), out }; }, 23, 0.012)], 'fur'));
  for (const m of [cloth, soft]) m.castShadow = m.receiveShadow = true;
  if (hair) {
    const a = hair.geometry.attributes.position, p = V(), fore = g.matrix;
    for (let i = 0; i < a.count; i += 1) {
      p.fromBufferAttribute(a, i).applyMatrix4(back);
      if (p.y < -0.006) continue;
      const [turn, d] = polar(p), y = Math.min(p.y, high - 0.012), most = (edge(turn) - 0.004) * dome(y);
      if (d < most && y === p.y) continue;
      a.setXYZ(i, ...on(turn, Math.min(d, most), y).applyMatrix4(fore).toArray());
    }
  }
  return g;
}

/** Santa: a long white beard, a moustache and thin golden glasses, fitted to the face of Bruno */
function santa(head) {
  const g = new THREE.Group(), all = points(head), r = dice(77), ROWS = 26, LOW = -0.03, STEP = 0.006, AXIS = 0.012;
  // how far the face reaches in every direction, row by row
  const rows = Array.from({ length: ROWS }, (_, i) => ring(all.filter((p) => Math.abs(p.y - LOW - i * STEP) < 0.005).map((p) => [Math.atan2(p.x, p.z - AXIS), Math.hypot(p.x, p.z - AXIS)]), 48, 1));
  const face = (a, y, off = 0) => { const x = clamp((y - LOW) / STEP, 0, ROWS - 1.001), i = Math.floor(x), d = mix(rows[i](a), rows[i + 1](a), x - i) + off; return V(Math.sin(a) * d, y, AXIS + Math.cos(a) * d); };
  // the outside of the beard: u from ear to ear, v from the cheek (0) to the tip (1), `deep` below the surface
  const top = (u) => { const a = Math.abs(u); return a < 0.3 ? mix(0.031, 0.044, smooth(a / 0.3)) : mix(0.044, 0.098, smooth((a - 0.3) / 0.7)); };
  const beard = (u, v, deep = 0) => {
    const a = u * 1.42, s = face(a, top(u), 0.001), m = face(a * 0.98, 0.004 + 0.02 * u * u, 0.016 - 0.006 * Math.abs(u) - deep), t = V(0.052 * Math.sin(u * 1.5), -0.128 + 0.06 * u * u, 0.088 + 0.022 * Math.cos(u * 1.5) - deep * 1.5), k = v * v, one = 1 - v;
    const c = m.clone().multiplyScalar(2).addScaledVector(s, -0.42).addScaledVector(t, -0.58); // the curve passes the jaw
    return s.multiplyScalar(one * one).addScaledVector(c, 2 * v * one).addScaledVector(t, k);
  };
  const normal = (u, v) => beard(u + 0.02, v).sub(beard(u - 0.02, v)).cross(beard(u, v + 0.02).sub(beard(u, v - 0.02))).normalize().negate();
  const strands = [];
  for (let k = 0; k < 1200; k += 1) {
    const u0 = (r() * 2 - 1) * 0.98, v0 = r() ** 1.35 * 0.72, long = 0.24 + 0.2 * r(), own = r() * TURN, deep = 0.006 * r(), list = [];
    for (let i = 0; i < 8; i += 1) { const t = i / 7, v = Math.min(1.05, v0 + long * t); list.push(beard(u0 * (1 - 0.1 * t) + 0.028 * Math.sin(own + t * 4.2 + v0 * 9) * t, v, deep - 0.005 * Math.sin(t * 2.6))); }
    const n = normal(clamp(u0, -0.95, 0.95), clamp(v0 + long * 0.5, 0.03, 0.97));
    strands.push({ points: list, normal: n, side: list[7].clone().sub(list[0]).cross(n).normalize(), wide: 0.0068 * (0.7 + 0.6 * r()), tone: r(), level: k % 7 ? 1 : 0 });
  }
  for (const s of [-1, 1]) for (let k = 0; k < 260; k += 1) { // the moustache: a roll from below the nose outwards and down
    const from = 0.34 * r() ** 1.5, long = 0.36 + 0.24 * r(), turn = (r() - 0.42) * 2.8, wild = (r() - 0.6) * 0.016, list = [];
    const at = (t) => { const a = from + long * t, x = clamp(a / 0.85, 0, 1), thick = 0.0075 * Math.sin(0.5 + x * 2.6) + 0.001; return face(s * a, 0.056 - 0.012 * x - 0.034 * x * x + thick * Math.sin(turn) + wild * t, 0.002 + thick * (0.35 + Math.cos(turn)) + Math.abs(wild) * t); };
    for (let i = 0; i < 8; i += 1) list.push(at(i / 7));
    const a = from + long / 2, n = V(s * Math.sin(a) * Math.cos(turn), Math.sin(turn), Math.cos(a) * Math.cos(turn)).normalize();
    strands.push({ points: list, normal: n, side: list[7].clone().sub(list[0]).cross(n).normalize(), wide: 0.0038, tone: r(), level: k % 4 ? 1 : 0 });
  }
  // a quiet cushion below, so that nothing shines through
  const N = 26, M = 12, sheet = new THREE.PlaneGeometry(1, 1, N, M), a = sheet.attributes.position;
  for (let j = 0; j <= M; j += 1) for (let i = 0; i <= N; i += 1) a.setXYZ(j * (N + 1) + i, ...beard((i / N * 2 - 1) * 0.97, j / M * 0.94, 0.007 * smooth(j / 3)).toArray());
  sheet.computeVertexNormals();
  const cushion = new THREE.Mesh(sheet, new THREE.MeshStandardMaterial({ color: 0xc9c3b9, roughness: 1, side: THREE.DoubleSide }));
  cushion.castShadow = cushion.receiveShadow = true;
  const gold = new THREE.MeshStandardMaterial({ color: 0xd9a441, metalness: 1, roughness: 0.25 }), glass = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.1, depthWrite: false });
  const EYE = 0.034, HIGH = 0.1, FRONT = Math.max(face(0.33, HIGH).z, face(-0.33, HIGH).z) + 0.013, metal = [], lenses = [], wire = (list) => metal.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(list), 12, 0.0011, 6));
  for (const s of [-1, 1]) {
    const put = (x) => x.scale(1, 0.86, 1).rotateY(s * 0.12).translate(s * EYE, HIGH - 0.004, FRONT);
    metal.push(put(new THREE.TorusGeometry(0.0205, 0.0012, 8, 36)));
    lenses.push(put(new THREE.CircleGeometry(0.0205, 28)));
    wire([V(s * (EYE + 0.02), HIGH, FRONT - 0.002), V(s * 0.068, HIGH + 0.001, FRONT - 0.02), V(s * 0.084, HIGH + 0.003, 0.02), V(s * 0.085, HIGH - 0.004, -0.005)]);
  }
  wire([V(-EYE + 0.0195, HIGH, FRONT), V(0, HIGH + 0.006, FRONT + 0.004), V(EYE - 0.0195, HIGH, FRONT)]);
  g.add(cushion, weave(strands, 'santa'), new THREE.Mesh(mergeGeometries(metal), gold), new THREE.Mesh(mergeGeometries(lenses), glass));
  return g;
}

export const SANTA = 'bruno'; // the figure that plays Santa

/** dresses a person for Christmas; person.undress() takes everything off again */
export function festive(person) {
  const bone = person.bones.head, hair = bone.children.find((o) => o.name === 'hair'), place = hair?.geometry.attributes.position, before = place?.array.slice();
  const worn = [hat(person.head, hair, [...person.guest].reduce((a, c) => a + c.charCodeAt(0), 0))];
  if (person.guest === SANTA) worn.push(santa(person.head));
  bone.add(...worn);
  person.undress = () => {
    person.undress = null;
    for (const g of worn) { g.removeFromParent(); g.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); }
    if (place) { place.array.set(before); place.needsUpdate = true; }
  };
}
