import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { Person, makeSkin, makeCloth } from './person.js';

const query = new URLSearchParams(location.search);
const note = document.getElementById('note');
const canvas = document.getElementById('view');
if (query.get('ui') === '0') document.body.classList.add('ui-off');

const SHOTS = {
  gracz: { from: [0.05, 1.24, 1.02], to: [0, 0.98, -0.72], fov: 40, focus: 1.75 },
  twarz: { from: [-0.24, 1.27, -0.12], to: [0, 1.225, -0.86], fov: 27, focus: 0.74 },
  dlonie: { from: [0.2, 1.05, 0.12], to: [-0.02, 0.79, -0.44], fov: 34, focus: 0.6 },
  stol: { from: [-0.62, 1.12, 0.62], to: [0.05, 0.76, -0.12], fov: 40, focus: 0.98 }
};
let quality = query.get('q') === 'low' ? 'low' : 'high';
let shot = SHOTS[query.get('shot')] ? query.get('shot') : 'gracz';

const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.toneMapping = THREE.NoToneMapping;
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, 1, 0.05, 12);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.enablePan = false;
controls.minDistance = 0.35;
controls.maxDistance = 2.4;
controls.minPolarAngle = 0.5;
controls.maxPolarAngle = 1.62;
controls.minAzimuthAngle = -1.15;
controls.maxAzimuthAngle = 1.15;

// Lamp above the table: the only light computed live. Everything else is baked.
const key = new THREE.SpotLight(new THREE.Color().setRGB(1, 0.79, 0.56), 105 / (4 * Math.PI), 0, THREE.MathUtils.degToRad(64), 0.5, 2);
key.position.set(0, 1.81, 0);
key.target.position.set(0, 0, 0);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.camera.near = 0.3;
key.shadow.camera.far = 3;
key.shadow.radius = 5;
key.shadow.bias = -0.0016;
key.shadow.normalBias = 0.02;
scene.add(key, key.target);

// ---- final image: depth of field, bloom, film curve, grain ----
const target = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(4, 4) });
const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.07, 0.55, 2.2);
const finish = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, tDepth: { value: null }, size: { value: new THREE.Vector2() }, near: { value: 0.05 }, far: { value: 12 }, focus: { value: 1.6 }, blur: { value: 1 }, time: { value: 0 }, exposure: { value: 1.32 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
  fragmentShader: `
    #include <common>
    varying vec2 vUv; uniform sampler2D tDiffuse, tDepth; uniform vec2 size; uniform float near, far, focus, blur, time, exposure;
    float dist(vec2 p){ float z = texture2D(tDepth, p).x; return near * far / (far - z * (far - near)); }
    float coc(float d){ return clamp(abs(1. / focus - 1. / d) * .85 - .16, 0., 1.); }
    vec3 agxContrast(vec3 x){ vec3 a = x * x, b = a * a; return 15.5 * b * a - 40.14 * b * x + 31.96 * b - 6.868 * a * x + .4298 * a + .1191 * x - .00232; }
    vec3 agx(vec3 c){
      c = mat3(.6274, .0691, .0164, .3293, .9195, .0880, .0433, .0113, .8956) * c;
      c = mat3(.856627153315983, .137318972929847, .11189821299995, .0951212405381588, .761241990602591, .0767994186031903, .0482516061458583, .101439036467562, .811302368396859) * c;
      c = clamp((log2(max(c, 1e-10)) + 12.47393) / 16.5, 0., 1.);
      c = agxContrast(c);
      float l = dot(c, vec3(.2126, .7152, .0722)); c = pow(max(c, 0.), vec3(1.12)); c = l + 1.1 * (c - l);
      c = mat3(1.1271005818144368, -.1413297634984383, -.14132976349843826, -.11060664309660323, 1.157823702216272, -.11060664309660294, -.016493938717834573, -.016493938717834257, 1.2519364065950405) * c;
      c = pow(max(c, 0.), vec3(2.2));
      c = mat3(1.6605, -.1246, -.0182, -.5876, 1.1329, -.1006, -.0728, -.0083, 1.1187) * c;
      return clamp(c, 0., 1.);
    }
    void main(){
      float d = dist(vUv), r = coc(d) * blur * size.y * .016; vec3 c = texture2D(tDiffuse, vUv).rgb; float w = 1.;
      float a0 = rand(gl_FragCoord.xy) * .9;
      for (int i = 1; i <= TAPS; i++) {
        float f = sqrt(float(i) / float(TAPS)), a = a0 + float(i) * 2.39996; float R = max(r, blur * size.y * .010) * f; vec2 q = vUv + vec2(cos(a), sin(a)) * R / size;
        float dq = dist(q), k = coc(dq) * blur * size.y * .016; float m = dq > d - .03 ? min(k, r) : k; m = smoothstep(R - 1., R + .5, m); c += min(texture2D(tDiffuse, q).rgb, vec3(6.)) * m; w += m;
      }
      c /= w; vec2 v = vUv - .5; c *= 1. - dot(v, v) * .75; c = agx(c * exposure);
      c = mix(c * 12.92, 1.055 * pow(max(c, 0.), vec3(1. / 2.4)) - .055, step(.0031308, c));
      c += (rand(vUv + fract(time)) - .5) * .022; gl_FragColor = vec4(c, 1.);
    }`,
  defines: { TAPS: 30 }
});
finish.renderToScreen = true;

function resize() {
  const w = innerWidth, h = innerHeight, dpr = Math.min(devicePixelRatio || 1, quality === 'high' ? 2 : 1.25);
  renderer.setPixelRatio(dpr);
  renderer.setSize(w, h, false);
  bloom.setSize(w * dpr, h * dpr);
  target.setSize(Math.round(w * dpr), Math.round(h * dpr));
  finish.uniforms.size.value.set(w * dpr, h * dpr);
  camera.aspect = w / h;
  applyFov();
}
function applyFov() {
  const base = SHOTS[shot].fov;
  // portrait: keep the width of the shot
  camera.fov = camera.aspect < 1 ? Math.min(62, THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(base) / 2) / Math.max(0.62, camera.aspect)))) : base;
  camera.updateProjectionMatrix();
}
const move = { t: 1, a: new THREE.Vector3(), b: new THREE.Vector3(), ta: new THREE.Vector3(), tb: new THREE.Vector3(), fa: 1.6, fb: 1.6 };
function go(name, now) {
  shot = name;
  const s = SHOTS[name];
  move.a.copy(camera.position); move.b.fromArray(s.from); move.ta.copy(controls.target); move.tb.fromArray(s.to); move.fa = finish.uniforms.focus.value; move.fb = s.focus; move.t = now ? 0.999 : 0;
  for (const b of document.querySelectorAll('[data-shot]')) b.setAttribute('aria-pressed', String(b.dataset.shot === name));
  applyFov();
}

// ---- assets ----
const manager = new THREE.LoadingManager();
const allLoaded = new Promise((done) => { manager.onLoad = done; });
manager.onProgress = (_url, done, total) => { if (!person) note.textContent = 'Wczytywanie… ' + Math.round((done / total) * 100) + '%'; };
const textures = new THREE.TextureLoader(manager);
const tex = (file, srgb, repeat) => {
  const t = textures.load('assets/' + file, undefined, undefined, () => { note.textContent = 'Nie udało się wczytać tekstury.'; });
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.flipY = false;
  t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat); }
  return t;
};
const rgb = (r, g, b) => new THREE.Color().setRGB(r, g, b);
const scan = (name, repeat, tint, extra) => new THREE.MeshPhysicalMaterial({ map: tex(name + '_diff.webp', true, repeat), normalMap: tex(name + '_nor.webp', false, repeat), roughnessMap: extra && extra.roughness ? null : tex(name + '_rough.webp', false, repeat), color: rgb(...tint), ...extra });
function materials(cfg) {
  const m = cfg.materials;
  return {
    felt: scan('scuba_suede', m.felt.scale, m.felt.tint, { roughness: 0.95, sheen: 0.12, sheenRoughness: 0.5, normalScale: new THREE.Vector2(1.6, 1.6) }),
    leather: scan('brown_leather', m.leather.scale, m.leather.tint, { normalScale: new THREE.Vector2(1.5, 1.5) }),
    wood: scan('sapele_veneer', m.wood.scale, m.wood.tint, { roughness: 0.32, clearcoat: 0.35, clearcoatRoughness: 0.12 }),
    wall: scan('sapele_veneer', m.wall.scale, m.wall.tint, { roughness: 0.45, clearcoat: 0.15, clearcoatRoughness: 0.12 }),
    floor: scan('herringbone_parquet', m.floor.scale, m.floor.tint),
    brass: new THREE.MeshStandardMaterial({ color: rgb(0.78, 0.53, 0.24), metalness: 1, roughness: 0.24 }),
    lampin: new THREE.MeshStandardMaterial({ color: rgb(0.9, 0.85, 0.75), roughness: 0.5, side: THREE.DoubleSide }),
    bulb: new THREE.MeshBasicMaterial({ color: rgb(30, 21.6, 12.6) }),
    shade: new THREE.MeshBasicMaterial({ color: rgb(3.2, 2.0, 1.0) }),
    line: new THREE.MeshStandardMaterial({ color: rgb(0.62, 0.52, 0.3), roughness: 0.8 }),
    thread: new THREE.MeshStandardMaterial({ color: rgb(0.55, 0.42, 0.3), roughness: 0.8 }),
    dark: new THREE.MeshStandardMaterial({ color: rgb(0.02, 0.02, 0.02), roughness: 0.5 }),
    cards: new THREE.MeshPhysicalMaterial({ map: tex('cards.webp', true), roughness: 0.38, clearcoat: 0.25, clearcoatRoughness: 0.25 }),
    chips: new THREE.MeshStandardMaterial({ map: tex('chips.webp', true), roughness: 0.55 })
  };
}
/** baked light replaces the diffuse part of the environment; reflections fade where the baked light is dark */
function baked(material, map, scale) {
  if (material.isMeshBasicMaterial) return material;
  const m = material.clone();
  m.lightMap = map;
  m.lightMapIntensity = scale * Math.PI;
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_maps>', THREE.ShaderChunk.lights_fragment_maps
      .replace('irradiance += getIBLIrradiance( geometryNormal );', '')
      + '\n#if defined(USE_LIGHTMAP) && defined(RE_IndirectSpecular)\n float lmL = clamp(dot(lightMapIrradiance, vec3(.33)) * 14., .06, 1.); radiance *= lmL;\n #ifdef USE_CLEARCOAT\n clearcoatRadiance *= lmL;\n #endif\n#endif');
  };
  return m;
}

let person = null;
async function start() {
  manager.itemStart('scene');
  const gltf = new GLTFLoader(manager);
  const cfg = await (await fetch('assets/scene.json')).json();
  const [env, room, man] = await Promise.all([
    new HDRLoader(manager).loadAsync('assets/env.hdr'),
    gltf.loadAsync('assets/scene.glb'),
    query.get('man') === '0' ? null : gltf.loadAsync('assets/man.gltf')
  ]);
  env.mapping = THREE.EquirectangularReflectionMapping;
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromEquirectangular(env).texture;
  env.dispose();
  const mats = materials(cfg);
  room.scene.traverse((o) => {
    if (!o.isMesh) return;
    const group = Object.keys(cfg.lightmaps).find((g) => o.name.startsWith(g) || (o.parent && o.parent.name.startsWith(g)));
    const lm = (mats['lm_' + group] ||= Object.assign(tex('lm_' + group + '.webp', true), { channel: 1 }));
    const base = mats[o.material.name] || mats.dark;
    o.material = baked(base, lm, cfg.lightmaps[group]);
    o.receiveShadow = true;
    o.castShadow = group === 'props' || (group === 'table' && o.material.name !== 'felt');
  });
  scene.add(room.scene);
  if (man) {
    person = new Person(man, { makeSkin, makeCloth });
    scene.add(man.scene);
  }
  manager.itemEnd('scene');
  await allLoaded;
  renderer.compile(scene, camera);
  note.textContent = '';
}

let last = 0;
let time = 0;
function frame(dt) {
  time += dt;
  if (move.t < 1) {
    move.t = Math.min(1, move.t + dt / 1.1);
    const k = move.t * move.t * (3 - 2 * move.t);
    camera.position.lerpVectors(move.a, move.b, k);
    controls.target.lerpVectors(move.ta, move.tb, k);
    finish.uniforms.focus.value = move.fa + (move.fb - move.fa) * k;
  }
  controls.update();
  if (person) person.update(time, camera);
  finish.uniforms.time.value = time;
  finish.uniforms.tDepth.value = target.depthTexture;
  renderer.setRenderTarget(target);
  renderer.render(scene, camera);
  // bloom is added into the scene image, then the final pass draws to the screen
  renderer.autoClear = false;
  bloom.render(renderer, null, target, dt, false);
  finish.render(renderer, null, target);
  renderer.autoClear = true;
}
function loop(now) {
  requestAnimationFrame(loop);
  if (document.hidden) return;
  frame(Math.min(0.05, Math.max(0, (now - last) / 1000)));
  last = now;
}
document.getElementById('bar').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.shot) go(b.dataset.shot);
  else {
    quality = quality === 'high' ? 'low' : 'high';
    b.textContent = quality === 'high' ? 'Jakość: wysoka' : 'Jakość: niska';
    finish.uniforms.blur.value = quality === 'high' ? 1 : 0;
    resize();
  }
});
addEventListener('resize', resize);
resize();
go(shot, true);
start().then(() => {
  window.__real = { ready: true, step: (t) => { time = t; for (let i = 0; i < 4; i += 1) frame(0.02); }, shot: (n) => { go(n, true); frame(0.02); } };
  if (query.get('still') !== '1') requestAnimationFrame(loop);
}).catch(() => { note.textContent = 'Nie udało się wczytać sceny. Odśwież stronę.'; });
