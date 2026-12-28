import * as THREE from 'three';
import { skinned } from './models.js';
import { air } from './mood.js';

/** colours at the root and at the end of the strands */
export const TINT = { grandma: ['#77757a', '#bdbcc0'], student: ['#0b0908', '#2a201b'], marek: ['#231a14', '#6f5a48'], red: ['#4a2312', '#98532c'], young: ['#060607', '#25201f'], vegas: ['#100a0a', '#3d2723'], bruno: ['#51473f', '#b9b0a8'], nadia: ['#070607', '#241d1b'], wiera: ['#8d8476', '#e6dfd0'], omar: ['#0a0909', '#2a2422'], fur: ['#d6d1c9', '#f4f1ec', 0.12], santa: ['#b9b3a9', '#ebe6de', 0.16] };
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
    s.uniforms.rootTint = { value: new THREE.Color(TINT[name][0]) }; s.uniforms.endTint = { value: new THREE.Color(TINT[name][1]) }; s.uniforms.sheen = { value: TINT[name][2] ?? 0.75 }; s.uniforms.airCalm = air.calm;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 strand; attribute vec3 kind; varying vec3 vStrand; varying vec3 vKind;').replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n vStrand = normalMatrix * strand; vKind = kind;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 rootTint, endTint; uniform float sheen, airCalm; varying vec3 vStrand; varying vec3 vKind; vec3 hairs = vec3( .45 );')
      .replace('#include <map_fragment>', `hairs = texture2D( map, vMapUv ).rgb;
        { float away = airCalm * smoothstep( .3, 2., log2( max( length( dFdx( vMapUv * vec2( 1024., 512. ) ) ), length( dFdy( vMapUv * vec2( 1024., 512. ) ) ) ) + .001 ) ); hairs.r = mix( hairs.r, .45, away * .75 ); }
        float along = vKind.x, one = vKind.y, top = vKind.z, far_ = max( 0., log2( max( length( dFdx( vMapUv * vec2( 1024., 512. ) ) ), length( dFdy( vMapUv * vec2( 1024., 512. ) ) ) ) + .001 ) );
        diffuseColor.rgb = mix( rootTint, endTint, clamp( .25 + .35 * along + .75 * ( hairs.r - .45 ) + .14 * ( one - .5 ), 0., 1. ) ) * mix( .72, 1., smoothstep( 0., .35, along ) ) * mix( .72, 1.04, top );
        diffuseColor.a = hairs.g * ( 1. + .1 * far_ );`)
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize( vNormal ); nonPerturbedNormal = normal;')
      .replace('#include <lights_physical_pars_fragment>', THREE.ShaderChunk.lights_physical_pars_fragment
        .replace('vec3 irradiance = dotNL * directLight.color;', 'vec3 irradiance = saturate( ( dot( geometryNormal, directLight.direction ) + .35 ) / 1.35 ) * directLight.color;')
        .replace('vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );', `vec3 T_ = normalize( vStrand ), H_ = normalize( directLight.direction + geometryViewDir );
          float a_ = dot( normalize( T_ + geometryNormal * ( .10 + .04 * ( vKind.y - .5 ) + .16 * ( hairs.r - .45 ) ) ), H_ ), b_ = dot( normalize( T_ - geometryNormal * ( .16 - .04 * ( vKind.y - .5 ) - .2 * ( hairs.r - .45 ) ) ), H_ );
          float open_ = smoothstep( -.1, .5, dotNL ) * mix( .25, 1., vKind.z ) * smoothstep( .0, .35, vKind.x ) * ( .6 + .8 * hairs.r );
          vec3 specularBRDF = open_ * ( vec3( .022 ) * ( 1. - .85 * airCalm ) * pow( max( 0., 1. - a_ * a_ ), 60. ) + material.diffuseColor * sheen * ( 1. - .3 * airCalm ) * pow( max( 0., 1. - b_ * b_ ), 14. ) );`)
        .replace('reflectedLight.directSpecular += irradiance *', 'reflectedLight.directSpecular += directLight.color *'));
  };
  m.customProgramCacheKey = () => 'hair';
  return m;
}

/** the lining that closes holes in the clothes (`recipe/hair/mend.mjs`): cloth and neck */
export function line(parts, bones, makeSkin) {
  return parts.map(([g, wrap, roughness, key]) => {
    const m = Object.assign(makeSkin({ map: null, normalMap: null, normalScale: new THREE.Vector2(1, 1), roughnessMap: null }, wrap), { vertexColors: true, side: THREE.DoubleSide, roughness, customProgramCacheKey: () => key });
    const mesh = skinned(g, m, bones, 'lining');
    mesh.receiveShadow = true;
    return mesh;
  });
}

/** strips of hair in one mesh; `curls`: the column of the pattern when all of them are alike */
function strips(rows, name, curls = null) {
  const { count, points } = rows;
  const n = count * points, place = new Float32Array(n * 6), normal = new Float32Array(n * 6), strand = new Float32Array(n * 6), kind = new Float32Array(n * 6), uv = new Float32Array(n * 4), index = n * 2 > 65535 ? new Uint32Array(count * (points - 1) * 6) : new Uint16Array(count * (points - 1) * 6);
  const { place: P, normal: N, side: S } = rows;
  let q = 0;
  for (let k = 0; k < count; k += 1) {
    const wide = rows.wide[k] / 10000, r = rows.tone[k] / 255, level = rows.level[k], from = k * points;
    const column = curls ?? PATTERN[level], flip = r * 97 % 1 < 0.5;
    for (let i = 0; i < points; i += 1) {
      const t = i / (points - 1), p = (from + i) * 3, a = (from + Math.max(0, i - 1)) * 3, b = (from + Math.min(points - 1, i + 1)) * 3, half = wide * 0.5 * (1 - 0.25 * t * t);
      for (const s of [-1, 1]) {
        const at = (from + i) * 2 + (s > 0 ? 1 : 0);
        for (let c = 0; c < 3; c += 1) { place[at * 3 + c] = P[p + c] + S[p + c] * half * s - N[p + c] * 0.0006; normal[at * 3 + c] = N[p + c] + S[p + c] * 0.18 * s; strand[at * 3 + c] = P[b + c] - P[a + c]; }
        kind[at * 3] = t; kind[at * 3 + 1] = r; kind[at * 3 + 2] = [0.1, 0.75, 1][level];
        uv[at * 2] = (column + (((s > 0) !== flip) ? 0.98 : 0.02)) / 4; uv[at * 2 + 1] = t;
      }
      if (i) { const a0 = (from + i) * 2; index.set([a0 - 2, a0 - 1, a0, a0 - 1, a0 + 1, a0], q); q += 6; }
    }
  }
  const h = new THREE.BufferGeometry();
  h.setAttribute('position', new THREE.BufferAttribute(place, 3)); h.setAttribute('normal', new THREE.BufferAttribute(normal, 3)); h.setAttribute('strand', new THREE.BufferAttribute(strand, 3)); h.setAttribute('kind', new THREE.BufferAttribute(kind, 3)); h.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); h.setIndex(new THREE.BufferAttribute(index, 1));
  const mesh = new THREE.Mesh(h, makeHair(name));
  mesh.name = 'hair'; mesh.receiveShadow = true;
  return mesh;
}

/** strips that are made in the page: { points, normal, side, wide in metres, tone 0..1, level } */
export function weave(list, name) {
  const count = list.length, points = list[0].points.length, rows = { count, points, place: new Float32Array(count * points * 3), normal: new Float32Array(count * points * 3), side: new Float32Array(count * points * 3), wide: new Float32Array(count), tone: new Float32Array(count), level: new Uint8Array(count) };
  list.forEach((s, k) => {
    rows.wide[k] = s.wide * 10000; rows.tone[k] = s.tone * 255; rows.level[k] = s.level;
    s.points.forEach((p, i) => { const at = (k * points + i) * 3; p.toArray(rows.place, at); s.normal.toArray(rows.normal, at); s.side.toArray(rows.side, at); });
  });
  return strips(rows, name);
}

/** puts the grown hair (`recipe/hair/grow.mjs`) on a head and turns the scanned lump below it into a calm, dark cushion */
export function dress(head, rows, name) {
  const skin = head.material, before = skin.onBeforeCompile;
  skin.onBeforeCompile = (s) => {
    before(s);
    s.uniforms.airCalm = air.calm;
    s.uniforms.cushion = { value: new THREE.Color(TINT[name][0]).lerp(new THREE.Color(TINT[name][1]), 0.3).multiplyScalar(0.85) };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float cover; varying float vCover;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vCover = cover;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 cushion; uniform float airCalm; varying float vCover;').replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb = mix( diffuseColor.rgb, cushion, smoothstep( .35, .9, vCover ) );').replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n { float dull = 1. - .95 * airCalm * smoothstep( .2, .7, vCover ); material.specularColor *= dull; material.specularColorBlended *= dull; material.specularF90 *= dull; }');
  };
  skin.customProgramCacheKey = () => 'dressed';
  head.skeleton.bones.find((b) => b.name === 'head').add(strips(rows, name, name === 'student' ? 3 : null));
}
