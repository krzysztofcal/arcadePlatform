import * as THREE from 'three';

const POINTS = 7; // along one strip, as in recipe/hair/grow.mjs
/** colours at the root and at the end of the strands */
export const TINT = { grandma: ['#77757a', '#bdbcc0'], student: ['#0b0908', '#2a201b'], marek: ['#231a14', '#6f5a48'], red: ['#4a2312', '#98532c'], young: ['#060607', '#25201f'], vegas: ['#100a0a', '#3d2723'], bruno: ['#51473f', '#b9b0a8'], nadia: ['#070607', '#241d1b'], wiera: ['#8d8476', '#e6dfd0'], omar: ['#0a0909', '#2a2422'] };
const PATTERN = [0, 1, 2]; // dense, looser, single hairs

/** the strands of a strip: red is how light a hair is, green how much of the strip it covers. Four strips side by side: dense, looser, single hairs, tight curls */
let strands = null;
function pattern() {
  if (strands) return strands;
  const W = 1024, H = 512, col = W / 4, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d'); x.fillStyle = 'rgb(110,0,0)'; x.fillRect(0, 0, W, H);
  let seed = 5; const r = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (const [k, locks, each, thick] of [[0, 9, 15, 2.6], [1, 7, 10, 2.4], [2, 6, 2, 2.2], [3, 12, 4, 3.4]]) {
    x.save(); x.beginPath(); x.rect(k * col, 0, col, H); x.clip();
    for (let l = 0; l < locks; l += 1) {
      const middle = 0.09 + 0.82 * ((l + 0.5 + (r() - 0.5) * 0.7) / locks), shade = 40 + 150 * r(), last = 0.5 + 0.5 * Math.sqrt(r()), lean = (r() - 0.5) * 50, first = r() * 0.14, turn = r() * 6.28;
      for (let i = 0; i < each; i += 1) {
        const off = (r() - 0.5) * (0.95 / locks) * col, end = H * (k === 3 ? 0.55 + 0.45 * r() : last * (0.8 + 0.2 * r())), start = H * (k === 3 ? 0 : first + 0.06 * r()), light = Math.round(Math.min(255, Math.max(0, shade + 90 * (r() - 0.5)))), wave = k === 3 ? 14 + 10 * r() : 4, own = r() * 6.28, step = k === 3 ? 10 : 24;
        let old = null;
        for (let y = start; y <= end; y += step) {
          const t = y / H, to = y / end, p = [k * col + middle * col + off * (1 - 0.75 * to * to) + lean * t * t + Math.sin((k === 3 ? own : turn) + t * (k === 3 ? 26 : 5)) * wave, y];
          if (old) { x.strokeStyle = `rgb(${light},255,0)`; x.lineWidth = thick * Math.max(0.35, 1 - Math.max(0, to - 0.6) * 1.6); x.lineCap = 'round'; x.beginPath(); x.moveTo(...old); x.lineTo(...p); x.stroke(); }
          old = p;
        }
      }
    }
    x.restore();
  }
  strands = new THREE.CanvasTexture(c); strands.flipY = false; strands.anisotropy = 8;
  return strands;
}

/** Hair shines in two bands across the strands: a pale one on top and a wider one in the colour of the hair (Kajiya-Kay). */
function makeHair(name) {
  const m = new THREE.MeshStandardMaterial({ map: pattern(), roughness: 0.75, metalness: 0, side: THREE.DoubleSide, alphaTest: 0.42, envMapIntensity: 1.2 });
  m.alphaToCoverage = true;
  m.userData.keep = true;
  m.onBeforeCompile = (s) => {
    s.uniforms.rootTint = { value: new THREE.Color(TINT[name][0]) }; s.uniforms.endTint = { value: new THREE.Color(TINT[name][1]) };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 strand; attribute vec3 kind; varying vec3 vStrand; varying vec3 vKind;').replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n vStrand = normalMatrix * strand; vKind = kind;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 rootTint, endTint; varying vec3 vStrand; varying vec3 vKind; vec3 hairs = vec3( .45 );')
      .replace('#include <map_fragment>', `hairs = texture2D( map, vMapUv ).rgb;
        float along = vKind.x, one = vKind.y, top = vKind.z, far_ = max( 0., log2( max( length( dFdx( vMapUv * vec2( 1024., 512. ) ) ), length( dFdy( vMapUv * vec2( 1024., 512. ) ) ) ) + .001 ) );
        diffuseColor.rgb = mix( rootTint, endTint, clamp( .25 + .35 * along + .75 * ( hairs.r - .45 ) + .14 * ( one - .5 ), 0., 1. ) ) * mix( .72, 1., smoothstep( 0., .35, along ) ) * mix( .72, 1.04, top );
        diffuseColor.a = hairs.g * ( 1. + .1 * far_ );`)
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize( vNormal ); nonPerturbedNormal = normal;')
      .replace('#include <lights_physical_pars_fragment>', THREE.ShaderChunk.lights_physical_pars_fragment
        .replace('vec3 irradiance = dotNL * directLight.color;', 'vec3 irradiance = saturate( ( dot( geometryNormal, directLight.direction ) + .35 ) / 1.35 ) * directLight.color;')
        .replace('vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );', `vec3 T_ = normalize( vStrand ), H_ = normalize( directLight.direction + geometryViewDir );
          float a_ = dot( normalize( T_ + geometryNormal * ( .10 + .04 * ( vKind.y - .5 ) + .16 * ( hairs.r - .45 ) ) ), H_ ), b_ = dot( normalize( T_ - geometryNormal * ( .16 - .04 * ( vKind.y - .5 ) - .2 * ( hairs.r - .45 ) ) ), H_ );
          float open_ = smoothstep( -.1, .5, dotNL ) * mix( .25, 1., vKind.z ) * smoothstep( .0, .35, vKind.x ) * ( .6 + .8 * hairs.r );
          vec3 specularBRDF = open_ * ( vec3( .022 ) * pow( max( 0., 1. - a_ * a_ ), 60. ) + material.diffuseColor * .75 * pow( max( 0., 1. - b_ * b_ ), 14. ) );`)
        .replace('reflectedLight.directSpecular += irradiance *', 'reflectedLight.directSpecular += directLight.color *'));
  };
  m.customProgramCacheKey = () => 'hair';
  return m;
}

/** takes away loose crumbs around the collar and closes holes in the clothes with a lining (`recipe/hair/mend.mjs`) */
export function mend(head, body, file, makeSkin) {
  const data = new DataView(file), [offHead, offBody, count, faces, own] = [0, 4, 8, 12, 16].map((a) => data.getUint32(a, true));
  let o = 20;
  for (const [mesh, n] of [[head, offHead], [body, offBody]]) {
    const gone = new Set(); for (let i = 0; i < n; i += 1) { gone.add(data.getUint32(o, true)); o += 4; }
    const g = mesh.geometry = mesh.geometry.clone(); if (n) g.setIndex([...g.index.array].filter((_, i) => !gone.has(Math.floor(i / 3))));
  }
  if (!faces) return null;
  const from = body.geometry.attributes, place = new Float32Array(count * 3), color = new Float32Array(count * 3), joint = new Uint16Array(count * 4), weight = new Float32Array(count * 4), c = new THREE.Color(), top = body.skeleton.bones.findIndex((b) => b.name === 'head');
  for (let i = 0; i < count; i += 1) {
    const near = data.getUint32(o, true);
    for (let k = 0; k < 3; k += 1) place[i * 3 + k] = from.position.getComponent(near, k) + data.getInt16(o + 4 + k * 2, true) / 100000;
    c.setRGB(...[10, 11, 12].map((k) => data.getUint8(o + k) / 255), THREE.SRGBColorSpace).toArray(color, i * 3);
    for (let k = 0; k < 4; k += 1) { joint[i * 4 + k] = from.skinIndex.getComponent(near, k); weight[i * 4 + k] = from.skinWeight.getComponent(near, k); }
    const k = data.getUint8(o + 13) / 255; if (k) { for (let q = 0; q < 3; q += 1) weight[i * 4 + q] *= 1 - k; joint[i * 4 + 3] = top; weight[i * 4 + 3] = k; const sum = weight[i * 4] + weight[i * 4 + 1] + weight[i * 4 + 2]; for (let q = 0; q < 3 && sum; q += 1) weight[i * 4 + q] *= (1 - k) / sum; }
    o += 14;
  }
  const g = new THREE.BufferGeometry(), index = []; for (let i = 0; i < faces; i += 1) { index.push(data.getUint16(o, true)); o += 2; }
  for (const [n, a, w] of [['position', place, 3], ['color', color, 3], ['skinIndex', joint, 4], ['skinWeight', weight, 4]]) g.setAttribute(n, new THREE.BufferAttribute(a, w));
  g.setIndex(index); g.computeVertexNormals();
  const plain = (wrap, roughness, key) => Object.assign(makeSkin({ map: null, normalMap: null, normalScale: new THREE.Vector2(1, 1), roughnessMap: null }, wrap), { vertexColors: true, side: THREE.DoubleSide, roughness, customProgramCacheKey: () => key });
  g.addGroup(0, faces - own, 0); g.addGroup(faces - own, own, 1);
  const mesh = new THREE.SkinnedMesh(g, [plain([0.07, 0.06, 0.06], 0.9, 'lining'), plain([0.3, 0.22, 0.18], 0.6, 'neck')]); mesh.name = 'lining'; mesh.receiveShadow = true;
  mesh.position.copy(body.position); mesh.quaternion.copy(body.quaternion); mesh.scale.copy(body.scale);
  body.parent.add(mesh); mesh.bind(body.skeleton, body.bindMatrix);
  return mesh;
}

/** puts the grown hair (`recipe/hair/grow.mjs`) on a head and turns the scanned lump below it into a calm, dark cushion */
export function dress(head, file, name) {
  const data = new DataView(file), n = data.getUint32(0, true), count = data.getUint32(4, true), g = head.geometry = head.geometry.clone(), from = g.attributes.position, pos = new THREE.BufferAttribute(new Float32Array(from.count * 3), 3), nor = g.attributes.normal, cover = new Float32Array(n), v = new THREE.Vector3(), w = new THREE.Vector3();
  if (n !== pos.count) return;
  // the file stores places in a fixed range; a point moved past its end would come back on the other side, so they become plain numbers first
  for (let i = 0; i < n; i += 1) pos.setXYZ(i, from.getX(i), from.getY(i), from.getZ(i));
  for (let i = 0; i < n; i += 1) {
    cover[i] = data.getUint8(8 + i) / 255;
    const k = data.getInt8(8 + n + i) / 10000;
    if (k) pos.setXYZ(i, ...v.fromBufferAttribute(pos, i).addScaledVector(w.fromBufferAttribute(nor, i), k).toArray());
  }
  g.attributes.position = pos;
  g.setAttribute('cover', new THREE.BufferAttribute(cover, 1));
  const skin = head.material, before = skin.onBeforeCompile;
  skin.onBeforeCompile = (s) => {
    before(s);
    s.uniforms.cushion = { value: new THREE.Color(TINT[name][0]).lerp(new THREE.Color(TINT[name][1]), 0.3).multiplyScalar(0.85) };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float cover; varying float vCover;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vCover = cover;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 cushion; varying float vCover;').replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb = mix( diffuseColor.rgb, cushion, smoothstep( .35, .9, vCover ) );');
  };
  skin.customProgramCacheKey = () => 'dressed';
  const place = new Float32Array(count * POINTS * 6), normal = new Float32Array(place.length), strand = new Float32Array(place.length), kind = new Float32Array(place.length), uv = new Float32Array(count * POINTS * 4), index = new Uint32Array(count * (POINTS - 1) * 6);
  let o = 8 + n * 2, q = 0;
  for (let k = 0; k < count; k += 1) {
    const p = [], nn = [], side = [], from = o; o += POINTS * 12;
    const wide = data.getUint8(o) / 10000, r = data.getUint8(o + 1) / 255, level = data.getUint8(o + 2); o += 4;
    for (let i = 0; i < POINTS; i += 1) { const a = from + i * 12, i8 = (b) => data.getInt8(a + b) / 127; p.push([0, 2, 4].map((b) => data.getInt16(a + b, true) / 100000)); nn.push([6, 7, 8].map(i8)); side.push([9, 10, 11].map(i8)); }
    const column = name === 'student' ? 3 : PATTERN[level], flip = r * 97 % 1 < 0.5;
    for (let i = 0; i < POINTS; i += 1) {
      const t = i / (POINTS - 1), a = p[Math.max(0, i - 1)], b = p[Math.min(POINTS - 1, i + 1)], half = wide * 0.5 * (1 - 0.25 * t * t);
      for (const s of [-1, 1]) {
        const at = (k * POINTS + i) * 2 + (s > 0 ? 1 : 0);
        for (let c = 0; c < 3; c += 1) { place[at * 3 + c] = p[i][c] + side[i][c] * half * s - nn[i][c] * 0.0006; normal[at * 3 + c] = nn[i][c] + side[i][c] * 0.18 * s; strand[at * 3 + c] = b[c] - a[c]; }
        kind[at * 3] = t; kind[at * 3 + 1] = r; kind[at * 3 + 2] = [0.1, 0.75, 1][level];
        uv[at * 2] = (column + (((s > 0) !== flip) ? 0.98 : 0.02)) / 4; uv[at * 2 + 1] = t;
      }
      if (i) { const a0 = (k * POINTS + i) * 2; index.set([a0 - 2, a0 - 1, a0, a0 - 1, a0 + 1, a0], q); q += 6; }
    }
  }
  const h = new THREE.BufferGeometry();
  h.setAttribute('position', new THREE.BufferAttribute(place, 3)); h.setAttribute('normal', new THREE.BufferAttribute(normal, 3)); h.setAttribute('strand', new THREE.BufferAttribute(strand, 3)); h.setAttribute('kind', new THREE.BufferAttribute(kind, 3)); h.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); h.setIndex(new THREE.BufferAttribute(index, 1));
  const mesh = new THREE.Mesh(h, makeHair(name));
  mesh.name = 'hair'; mesh.receiveShadow = true;
  head.skeleton.bones.find((b) => b.name === 'head').add(mesh);
}
