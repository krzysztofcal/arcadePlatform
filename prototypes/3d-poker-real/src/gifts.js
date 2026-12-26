import * as THREE from 'three';
import { TOP } from './props.js';
import { tween, ease } from './tween.js';

const rgb = (r, g, b) => new THREE.Color().setRGB(r, g, b);
const std = (o) => new THREE.MeshStandardMaterial(o);
const turned = (points, material, seg = 48) => { const m = new THREE.Mesh(new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), seg), material); m.castShadow = m.receiveShadow = true; return m; };
const hash = (n) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };

/** glass: almost nothing where you look straight at it, bright at its edges */
function glass(tint = [0.12, 0.13, 0.14], least = 0.03, most = 0.5) {
  const m = std({ color: rgb(...tint), roughness: 0.03, metalness: 0, envMapIntensity: 2.4, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `float rim = pow( 1. - abs( dot( normal, normalize( vViewPosition ) ) ), 2.2 ); diffuseColor.a = clamp( mix( ${least.toFixed(2)}, ${most.toFixed(2)}, rim ) + min( .6, dot( outgoingLight, vec3( .3 ) ) * smoothstep( .5, 1.6, outgoingLight.g ) ), 0., 1. );\n#include <opaque_fragment>`); };
  return m;
}
/** a drink with light in it: brighter towards the edge, where less of it lies behind */
function drink(deep, thin) {
  const m = std({ color: rgb(...deep), roughness: 0.08, envMapIntensity: 1.2 });
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `outgoingLight = outgoingLight * .3 + mix( vec3( ${deep.map((x) => x.toFixed(3))} ), vec3( ${thin.map((x) => x.toFixed(3))} ), pow( 1. - abs( dot( normal, normalize( vViewPosition ) ) ), 1.3 ) ) * .8;\n#include <opaque_fragment>`); };
  return m;
}
const paint = (size, draw) => { const c = document.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d'), size); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
/** the picture of something seen from above is laid straight down on a turned shape */
function fromAbove(mesh, radius, crop) {
  const p = mesh.geometry.attributes.position, uv = mesh.geometry.attributes.uv;
  for (let i = 0; i < p.count; i += 1) uv.setXY(i, 0.5 + (p.getX(i) / radius) * 0.5 * crop, 0.5 + (p.getZ(i) / radius) * 0.5 * crop);
  return mesh;
}
const handle = (points, thick, material) => { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(([x, y]) => new THREE.Vector3(x, y, 0))), 28, thick, 10), material); m.castShadow = true; return m; };

const MAKE = {
  coffee({ tex }) {
    const white = std({ color: rgb(0.86, 0.84, 0.8), roughness: 0.16 }), g = new THREE.Group();
    const saucer = turned([[0, 0.003], [0.024, 0.003], [0.026, 0], [0.03, 0.001], [0.048, 0.006], [0.0625, 0.0115], [0.0632, 0.0128], [0.062, 0.0135], [0.046, 0.0085], [0.029, 0.0052], [0, 0.0052]], white);
    const cup = turned([[0, 0.006], [0.02, 0.006], [0.0215, 0.009], [0.027, 0.014], [0.0345, 0.026], [0.0385, 0.042], [0.0402, 0.0565], [0.0398, 0.0575], [0.0388, 0.0568], [0.037, 0.043], [0.033, 0.028], [0.02, 0.016], [0, 0.015]], white);
    const top = fromAbove(turned([[0.0381, 0.0512], [0.037, 0.0508], [0, 0.0508]], std({ map: tex('gifts/gift_coffee.webp', true), roughness: 0.32 })), 0.0381, 0.98);
    g.add(saucer, cup, top, handle([[0.0365, 0.047], [0.05, 0.0495], [0.0585, 0.041], [0.053, 0.028], [0.034, 0.0225]], 0.0036, white));
    const spoon = new THREE.Mesh(new THREE.SphereGeometry(0.009, 20, 12), std({ color: rgb(0.75, 0.74, 0.72), metalness: 1, roughness: 0.18 }));
    spoon.scale.set(1.5, 0.3, 1); spoon.position.set(-0.022, 0.0125, 0.046);
    const stem = new THREE.Mesh(new THREE.CapsuleGeometry(0.0016, 0.055, 4, 8), spoon.material); stem.rotation.set(0, 0, Math.PI / 2 + 0.05); stem.position.set(0.016, 0.0145, 0.046);
    spoon.castShadow = stem.castShadow = true;
    g.add(spoon, stem);
    return g;
  },
  beer() {
    const g = new THREE.Group(), bubbles = paint(256, (x, n) => { x.fillStyle = '#000'; x.fillRect(0, 0, n, n); for (let i = 0; i < 420; i += 1) { x.fillStyle = `rgba(255,255,255,${0.25 + hash(i) * 0.6})`; x.beginPath(); x.arc(hash(i + 0.3) * n, hash(i + 0.6) * n, 0.5 + hash(i + 0.9) * 1.3, 0, 7); x.fill(); } });
    const beer = drink([0.46, 0.13, 0.002], [0.95, 0.36, 0.012]); beer.emissive = rgb(1.6, 0.8, 0.2); beer.emissiveMap = bubbles;
    const froth = paint(256, (x, n) => { x.fillStyle = '#999'; x.fillRect(0, 0, n, n); for (let i = 0; i < 1500; i += 1) { const v = Math.round(100 + hash(i) * 155); x.fillStyle = `rgb(${v},${v},${v})`; x.beginPath(); x.arc(hash(i + 0.3) * n, hash(i + 0.6) * n, 1 + hash(i + 0.9) * 4, 0, 7); x.fill(); } });
    const wall = glass();
    g.add(turned([[0, 0.011], [0.0325, 0.011], [0.034, 0.02], [0.034, 0.098], [0, 0.098]], beer));
    g.add(turned([[0.0343, 0.0965], [0.0345, 0.112], [0.0365, 0.12], [0.036, 0.127], [0.029, 0.1335], [0.015, 0.136], [0, 0.1355]], std({ color: rgb(0.93, 0.86, 0.7), roughness: 0.95, bumpMap: froth, bumpScale: 0.6, emissive: rgb(0.24, 0.2, 0.13) })));
    const mug = turned([[0, 0], [0.037, 0], [0.0395, 0.004], [0.0385, 0.016], [0.0382, 0.11], [0.0388, 0.122], [0.0375, 0.1235], [0.0358, 0.121], [0.0352, 0.014], [0, 0.011]], wall, 12); // twelve flat sides, like a real mug
    mug.geometry = mug.geometry.toNonIndexed(); mug.geometry.computeVertexNormals(); mug.castShadow = false; mug.renderOrder = 3;
    const grip = handle([[0.037, 0.1], [0.062, 0.102], [0.07, 0.085], [0.069, 0.045], [0.06, 0.027], [0.037, 0.028]], 0.0056, glass([0.2, 0.21, 0.22], 0.12, 0.75)); grip.castShadow = false; grip.renderOrder = 2;
    g.add(mug, grip);
    return g;
  },
  whisky() {
    const g = new THREE.Group(), whisky = drink([0.24, 0.045, 0.001], [0.7, 0.19, 0.006]);
    g.add(turned([[0, 0.012], [0.03, 0.012], [0.032, 0.016], [0.0336, 0.042], [0, 0.042]], whisky));
    const ice = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.03, 4, 4, 4), glass([0.5, 0.5, 0.5], 0.16, 0.7)), p = ice.geometry.attributes.position;
    for (let i = 0; i < p.count; i += 1) { const v = new THREE.Vector3().fromBufferAttribute(p, i), k = 0.0205 / Math.max(0.0205, v.length()); p.setXYZ(i, v.x * k, v.y * k, v.z * k); }
    ice.geometry.computeVertexNormals(); ice.position.set(0.003, 0.0405, -0.002); ice.rotation.set(0.35, 0.6, 0.2); ice.renderOrder = 1;
    const wall = turned([[0, 0], [0.034, 0], [0.036, 0.003], [0.0372, 0.045], [0.0385, 0.084], [0.0375, 0.0852], [0.0362, 0.084], [0.0345, 0.045], [0.0325, 0.013], [0, 0.011]], glass()); wall.castShadow = false; wall.renderOrder = 3;
    // cut lines around the lower half
    const cut = std({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.16, depthWrite: false, envMapIntensity: 2.5 }), bar = new THREE.CylinderGeometry(0.0006, 0.0006, 0.036, 5), lines = new THREE.InstancedMesh(bar, cut, 48), m = new THREE.Matrix4(), q = new THREE.Quaternion();
    for (let i = 0; i < 48; i += 1) { const a = (i / 24) * Math.PI * 2, lean = i < 24 ? 0.5 : -0.5, out = new THREE.Vector3(Math.cos(a), 0, Math.sin(a)); lines.setMatrixAt(i, m.compose(out.clone().multiplyScalar(0.0372).setY(0.024), q.setFromAxisAngle(out, lean), new THREE.Vector3(1, 1, 1))); }
    lines.renderOrder = 4;
    g.add(ice, wall, lines);
    return g;
  },
  pizza({ tex }) {
    const g = new THREE.Group(), map = tex('gifts/gift_pizza.webp', true), wood = tex('gifts/gift_board.webp', true), r = 0.079;
    g.add(fromAbove(turned([[0, 0], [0.084, 0], [0.0865, 0.002], [0.0865, 0.0075], [0.085, 0.009], [0, 0.009]], std({ map: wood, roughness: 0.5 })), 0.0865, 0.97));
    const pizza = fromAbove(turned([[r - 0.004, 0.0092], [r, 0.0125], [r - 0.001, 0.0175], [r - 0.006, 0.0205], [r - 0.012, 0.0188], [r - 0.016, 0.0152], [r - 0.022, 0.0142], [r * 0.4, 0.0146], [0, 0.0146]], std({ map, bumpMap: map, bumpScale: 2.2, roughness: 0.42 }), 72), r, 0.965), p = pizza.geometry.attributes.position;
    // no pizza is quite round or quite flat
    for (let i = 0; i < p.count; i += 1) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = Math.hypot(p.getX(i), p.getZ(i)) / r, w = Math.sin(a * 5 + 1) * 0.4 + Math.sin(a * 9) * 0.35 + Math.sin(a * 14 + 2) * 0.25; p.setY(i, p.getY(i) + (k > 0.7 ? w * 0.0013 : Math.sin(p.getX(i) * 190) * Math.cos(p.getZ(i) * 170) * 0.0006)); }
    pizza.geometry.computeVertexNormals();
    g.add(pizza);
    return g;
  },
  cake({ cake }) {
    const g = new THREE.Group(), plate = turned([[0, 0.004], [0.05, 0.004], [0.052, 0], [0.056, 0.001], [0.0855, 0.008], [0.0865, 0.0092], [0.085, 0.0102], [0.057, 0.0058], [0, 0.0058]], std({ color: rgb(0.84, 0.82, 0.78), roughness: 0.18 }), 64), body = cake.clone();
    body.scale.setScalar(0.6); body.position.y = 0.0056;
    body.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
    g.add(plate, body);
    return g;
  },
  diamond() {
    const g = new THREE.Group(), n = 16, R = 0.026, at = (r, y, k, of = n) => { const a = ((k / of) * Math.PI * 2); return [r * Math.cos(a), y, r * Math.sin(a)]; }, tri = [];
    // brilliant cut: table, star and main facets, girdle, pavilion
    const T = (k) => at(0.55 * R, 0.0125, k, 8), M = (k) => at(0.79 * R, 0.0078, k + 0.5, 8), G = (k) => at(R, 0.001, k), B = (k) => at(R, -0.0005, k), tip = [0, -0.0235, 0], L = (k) => at(0.36 * R, -0.0155, k, 8);
    for (let k = 0; k < 8; k += 1) {
      tri.push([0, 0.0125, 0], T(k + 1), T(k), T(k), T(k + 1), M(k), T(k), M(k), M(k - 1));
      for (const [a, b] of [[2 * k, 2 * k + 1], [2 * k + 1, 2 * k + 2]]) tri.push(M(k), G(b), G(a), G(a), G(b), B(a), B(a), G(b), B(b));
      tri.push(M(k - 1), M(k), G(2 * k)); tri.push(L(k), B(2 * k), B(2 * k + 1), L(k), B(2 * k + 1), L(k + 1), L(k + 1), B(2 * k + 1), B(2 * k + 2), tip, L(k), L(k + 1));
    }
    const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(tri.flat(), 3)); geo.computeVertexNormals();
    const m = std({ color: 0x111418, roughness: 0.02, envMapIntensity: 1.6, flatShading: true, side: THREE.DoubleSide });
    // the light that goes in is followed to the lower facets, which throw it back bright or dark; the three colours leave at slightly different places
    m.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vIn, vEye;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvIn = position; vEye = ( inverse( modelMatrix ) * vec4( cameraPosition, 1. ) ).xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vIn, vEye;
        float facet( vec3 p, vec3 d, float turn ) {
          float light = 0.;
          for ( int n = 0; n < 3; n ++ ) {
            // the lower half is a cone with its tip at -.0235
            vec3 q = p + vec3( 0., .0235, 0. ); float c = .78, A = d.y * d.y - c * dot( d.xz, d.xz ), B = q.y * d.y - c * dot( q.xz, d.xz ), C = q.y * q.y - c * dot( q.xz, q.xz ), D = sqrt( max( 0., B * B - A * C ) );
            float t1 = ( -B - D ) / A, t2 = ( -B + D ) / A, t = max( .0004, min( t1 > .0004 ? t1 : 9., t2 > .0004 ? t2 : 9. ) );
            if ( t > .08 ) t = .02;
            p += d * t;
            float a = floor( ( atan( p.z, p.x ) + turn ) * 16. / 6.2832 + .5 ), g = a * 6.2832 / 16. - turn, h = fract( sin( a * 12.99 + floor( length( p.xz ) * 95. ) * 78.2 + float( n ) * 3.7 ) * 43758.5 );
            vec3 N = normalize( vec3( -cos( g ), .88, -sin( g ) ) );
            d = reflect( d, N );
            light += pow( h, 2.6 ) * ( d.y > 0. ? 1. : .35 ) / float( n + 1 );
          }
          return light;
        }`).replace('#include <opaque_fragment>', `{
          vec3 N = normalize( cross( dFdx( vIn ), dFdy( vIn ) ) ), V = normalize( vEye - vIn ); if ( dot( N, V ) < 0. ) N = -N;
          vec3 d = refract( -V, N, .413 ), f = vec3( facet( vIn, d, .0 ), facet( vIn, d, .035 ), facet( vIn, d, .07 ) );
          outgoingLight = outgoingLight * .85 + vec3( .012, .018, .028 ) + f * f * vec3( 1.25, 1.3, 1.4 );
        }
        #include <opaque_fragment>`);
    };
    const stone = new THREE.Mesh(geo, m); stone.position.y = 0.0405; stone.castShadow = true;
    const velvet = std({ color: rgb(0.045, 0.012, 0.075), roughness: 1 }), gold = std({ color: rgb(0.83, 0.58, 0.24), metalness: 1, roughness: 0.22 });
    g.add(stone, turned([[0, 0], [0.036, 0], [0.038, 0.002], [0.038, 0.0045], [0.0365, 0.006], [0.034, 0.006]], gold), turned([[0.0352, 0.0055], [0.034, 0.013], [0.028, 0.019], [0.018, 0.0205], [0.012, 0.0185], [0, 0.016]], velvet), turned([[0.0125, 0.0185], [0.0155, 0.0265], [0.0168, 0.0268], [0.0142, 0.0185]], gold));
    g.userData.shine = stone;
    return g;
  }
};
const ROUND = { coffee: 0.064, beer: 0.046, whisky: 0.04, pizza: 0.087, cake: 0.087, diamond: 0.039 }; // half the room a gift needs
/** where a hand holds it: how far beside the middle, how high */
export const HOLD = { coffee: [0.052, 0.03], beer: [0.03, 0.065], whisky: [0.04, 0.04], pizza: [0.078, 0.022], cake: [0.078, 0.02], diamond: [0.03, 0.02] };
// three places on the left of every seat, in seat space, as far as possible from chips and cards
const SPOTS = { p1: [[0.2, -0.45], [0.43, -0.29], [0.23, -0.17]], p2: [[0.24, -0.44], [0.32, -0.29], [0.21, -0.17]], p3: [[0.25, -0.42], [0.4, -0.34], [0.28, -0.22]], p4: [[0.22, -0.45], [0.42, -0.31], [0.51, -0.17]], p5: [[0.24, -0.44], [0.36, -0.32], [0.25, -0.18]], you: [[0.19, -0.36], [0.31, -0.24], [0.34, -0.44]] };

/** All gifts on the table. Everybody keeps the three newest ones, as in the live game. */
export class Gifts {
  constructor(scene, sources) { this.scene = scene; this.sources = sources; this.made = {}; this.all = []; }

  make(key) { const first = (this.made[key] ||= MAKE[key](this.sources)), g = first.clone(); g.userData = { key, round: ROUND[key], shine: first.userData.shine && g.children[0] }; return g; }

  /** a free place for one more gift; the oldest one leaves when there are three */
  place(who) {
    const mine = this.all.filter((g) => g.userData.who === who);
    if (mine.length >= 3) { const old = mine[0]; this.remove(old); return old.userData.spot; }
    return [0, 1, 2].find((i) => !mine.some((g) => g.userData.spot === i));
  }

  add(key, who) { const spot = this.place(who), g = this.make(key); Object.assign(g.userData, { who, spot, to: SPOTS[who][spot] }); this.all.push(g); this.scene.add(g); return g; }

  remove(g) {
    this.all = this.all.filter((o) => o !== g);
    g.userData.gone = true;
    tween(0.35, (k) => { g.scale.setScalar(1 - k * 0.999); }, ease.in).then(() => g.removeFromParent());
  }

  /** somebody has left the table */
  clear(who) { for (const g of this.all.filter((o) => o.userData.who === who)) this.remove(g); }

  tick(time) { for (const g of this.all) if (g.userData.shine) g.userData.shine.rotation.y = time * 0.5; }

  /**
   * The way of a gift over the felt, around everything that lies there. `things`: [x, z, radius] in table space.
   * A search on a grid of three centimetres; passing through something is possible but very expensive.
   */
  way(a, b, round, things) {
    const step = 0.03, nx = 83, nz = 37, x0 = -1.23, z0 = -0.54, cost = new Float32Array(nx * nz), dist = new Float32Array(nx * nz).fill(1e9), from = new Int32Array(nx * nz).fill(-1), done = new Uint8Array(nx * nz);
    for (let j = 0; j < nz; j += 1) for (let i = 0; i < nx; i += 1) {
      const x = x0 + i * step, z = z0 + j * step;
      let c = 1 + (Math.hypot(Math.max(0, Math.abs(x) - 0.6), z) > 0.49 ? 6 : 0); // stays away from the padded edge
      for (const [p, q, r] of things) { const gap = Math.hypot(x - p, z - q) - r - round; if (gap < 0.03) c += gap < 0 ? 14 : 2.5 * (1 - gap / 0.03); }
      cost[j * nx + i] = c;
    }
    const cell = (v) => Math.min(nz - 1, Math.max(0, Math.round((v.z - z0) / step))) * nx + Math.min(nx - 1, Math.max(0, Math.round((v.x - x0) / step))), start = cell(a), end = cell(b), heap = [[0, start]];
    dist[start] = 0;
    while (heap.length) {
      let least = 0;
      for (let k = 1; k < heap.length; k += 1) if (heap[k][0] < heap[least][0]) least = k;
      const [, c] = heap[least]; heap[least] = heap[heap.length - 1]; heap.pop();
      if (done[c]) continue;
      done[c] = 1;
      if (c === end) break;
      const i = c % nx, j = (c - i) / nx;
      for (let dj = -1; dj <= 1; dj += 1) for (let di = -1; di <= 1; di += 1) {
        const n = (j + dj) * nx + i + di;
        if ((!di && !dj) || i + di < 0 || i + di >= nx || j + dj < 0 || j + dj >= nz || done[n]) continue;
        const d = dist[c] + Math.hypot(di, dj) * (cost[c] + cost[n]) * 0.5;
        if (d < dist[n]) { dist[n] = d; from[n] = c; heap.push([d, n]); }
      }
    }
    const points = [];
    for (let c = end; c >= 0 && points.length < 400; c = from[c]) points.unshift(new THREE.Vector3(x0 + (c % nx) * step, TOP, z0 + Math.floor(c / nx) * step));
    points[0] = a.clone().setY(TOP); if (points.length < 2) points.push(b.clone()); points[points.length - 1] = b.clone().setY(TOP);
    // corners of the grid are rounded off
    for (let n = 0; n < 12; n += 1) for (let i = 1; i < points.length - 1; i += 1) { points[i].x = points[i].x * 0.5 + (points[i - 1].x + points[i + 1].x) * 0.25; points[i].z = points[i].z * 0.5 + (points[i - 1].z + points[i + 1].z) * 0.25; }
    return new THREE.CatmullRomCurve3(points);
  }
}
