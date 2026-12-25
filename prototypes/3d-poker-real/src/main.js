import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { cardMaterials, Chips } from './props.js';
import { Director } from './director.js';
import { tickTweens } from './tween.js';
import { createTable } from './table.js';
import { Sound } from './sound.js';
import { CREW, seatEverybody, liven, Meter } from './crew.js';
import { createHud6 } from './hud6.js';

const query = new URLSearchParams(location.search);
const note = document.getElementById('note');
const canvas = document.getElementById('view');
if (query.get('ui') === '0') document.body.classList.add('ui-off');

// position, target, field of view (landscape), wide field of view limit (portrait)
const SHOTS = {
  gracz: { from: [-0.01, 1.33, 0.98], to: [-0.02, 0.91, -0.42], fov: 38, wide: 0.342 },
  karty: { from: [0, 0.965, 0.7], to: [0, 0.782, 0.41], fov: 25 },
  stol: { from: [-0.03, 1.42, 0.6], to: [-0.03, 0.76, -0.05], fov: 42, wide: 0.29 },
  caly: { from: [0, 1.72, 0.56], to: [0, 0.72, -0.34], fov: 66, wide: 0.72 },
  p1: { from: [0.42, 1.3, 0.62], to: [-1.0, 0.96, 0.42], fov: 38, wide: 0.36 },
  p2: { from: [0.3, 1.3, 0.72], to: [-1.05, 0.95, -0.36], fov: 38, wide: 0.36 },
  p3: { from: [0.08, 1.3, 0.72], to: [-0.27, 0.96, -0.75], fov: 36, wide: 0.33 },
  p4: { from: [-0.3, 1.3, 0.72], to: [1.05, 0.95, -0.36], fov: 38, wide: 0.36 },
  p5: { from: [-0.42, 1.3, 0.62], to: [1.0, 0.96, 0.42], fov: 38, wide: 0.36 }
};
const bench = query.get('test') === '6'; // the same table without a game, for measuring a phone
let quality = query.get('q') === 'low' ? 'low' : 'high';
let shot = SHOTS[query.get('shot')] ? query.get('shot') : 'gracz';

const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.toneMapping = THREE.NoToneMapping;
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
// soft shadows without the dotted noise of the default filter: eight fixed samples
THREE.ShaderChunk.shadowmap_pars_fragment = THREE.ShaderChunk.shadowmap_pars_fragment
  .replace(/float phi = interleavedGradientNoise\( gl_FragCoord\.xy \) \* PI2;\s*shadow = \([\s\S]*?\) \* 0\.2;/, 'shadow = 0.; for ( int i = 0; i < 8; i ++ ) shadow += texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( i, 8, .6 ) * radius, shadowCoord.z ) ); shadow *= .125;');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, 1, 0.05, 12);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.enablePan = false;
controls.minDistance = 0.35;
controls.maxDistance = 2.4;
controls.minPolarAngle = 0.5;
controls.maxPolarAngle = 1.62;
controls.minAzimuthAngle = -1.3;
controls.maxAzimuthAngle = 1.3;

// Three lamps above the table are the only lights computed live. Everything else is baked.
const lamps = [0, -0.86, 0.86].map((x) => {
  const l = new THREE.SpotLight(new THREE.Color().setRGB(1, 0.79, 0.56), 62 / (4 * Math.PI), 0, THREE.MathUtils.degToRad(66), 0.5, 2);
  l.position.set(x, 1.89, 0);
  l.target.position.set(x, 0, 0);
  l.castShadow = true;
  l.shadow.mapSize.set(1024, 1024);
  l.shadow.camera.near = 0.3;
  l.shadow.camera.far = 3;
  l.shadow.radius = 2.8;
  l.shadow.bias = -0.0016;
  l.shadow.normalBias = 0.02;
  l.shadow.autoUpdate = false; // one lamp per frame, see frame()
  l.shadow.needsUpdate = true;
  scene.add(l, l.target);
  return l;
});
let turnOfLamp = 0;
// soft light from the player's side, only while the own cards are looked at
const fill = new THREE.PointLight(new THREE.Color().setRGB(1, 0.86, 0.7), 0, 1.4, 2);
fill.position.set(0, 1.12, 0.86);
scene.add(fill);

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
    float coc(float d){ return clamp(abs(1. / focus - 1. / d) * .62 - .12, 0., 1.); }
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
      float a0 = rand(gl_FragCoord.xy) * 1.3;
      if (blur > 0.) for (int i = 1; i <= TAPS; i++) {
        float f = sqrt(float(i) / float(TAPS)), a = a0 + float(i) * 2.39996; float R = max(r, blur * size.y * .010) * f; vec2 q = vUv + vec2(cos(a), sin(a)) * R / size;
        float dq = dist(q), k = coc(dq) * blur * size.y * .016; float m = dq > d - .03 ? min(k, r) : k; m = smoothstep(R - 1., R + .5, m); c += min(texture2D(tDiffuse, q).rgb, vec3(6.)) * m; w += m;
      }
      c /= w; vec2 v = vUv - .5; c *= 1. - dot(v, v) * .75; c = agx(c * exposure);
      c = mix(c * 12.92, 1.055 * pow(max(c, 0.), vec3(1. / 2.4)) - .055, step(.0031308, c));
      c += (rand(vUv + fract(time)) - .5) * .022; gl_FragColor = vec4(c, 1.);
    }`,
  defines: { TAPS: 18 }
});
finish.renderToScreen = true;

function resize() {
  const w = innerWidth, h = innerHeight, dpr = Math.min(devicePixelRatio || 1, quality === 'high' ? 1.6 : 1.2);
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
  const wide = SHOTS[shot].wide;
  camera.fov = camera.aspect < 1 && wide ? THREE.MathUtils.radToDeg(2 * Math.atan(wide / camera.aspect)) : camera.aspect < 1 ? Math.min(72, THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(base) / 2) / Math.max(0.62, camera.aspect)))) : base;
  // the buttons cover the bottom of the screen, so the picture moves up a little
  const w = innerWidth, h = innerHeight, off = query.get('ui') === '0' ? 0 : shot === 'karty' ? 0.1 : 0.115;
  if (camera.aspect < 1) camera.setViewOffset(w, h, 0, h * off, w, h);
  else camera.setViewOffset(w, h, 0, h * (query.get('ui') === '0' ? 0 : 0.07), w, h);
  camera.updateProjectionMatrix();
}
const move = { t: 1, a: new THREE.Vector3(), b: new THREE.Vector3(), ta: new THREE.Vector3(), tb: new THREE.Vector3(), fa: 1.6, fb: 1.6 };
function go(name, now) {
  shot = name;
  const s = SHOTS[name];
  move.a.copy(camera.position); move.b.fromArray(s.from); move.ta.copy(controls.target); move.tb.fromArray(s.to); move.fa = finish.uniforms.focus.value; move.fb = s.focus || move.b.distanceTo(move.tb); move.t = now ? 0.999 : 0;
    applyFov();
}

// ---- assets ----
const manager = new THREE.LoadingManager();
const allLoaded = new Promise((done) => { manager.onLoad = done; });
manager.onProgress = (_url, done, total) => { if (!director) note.textContent = 'Wczytywanie… ' + Math.round((done / total) * 100) + '%'; };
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
    cards: new THREE.MeshBasicMaterial()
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

let people = null;
let director = null;
const sound = new Sound();
let chips = null;
let hud = null;
let meter = null;
async function start() {
  manager.itemStart('scene');
  const gltf = new GLTFLoader(manager);
  const cfg = await (await fetch('assets/scene.json')).json();
  const [env, room, ...crew] = await Promise.all([
    new HDRLoader(manager).loadAsync('assets/env.hdr'),
    gltf.loadAsync('assets/scene.glb'),
    ...CREW.map(([, n]) => gltf.loadAsync((n === 'man' ? 'assets/lite/' : 'assets/crew/') + n + '.gltf'))
  ]);
  env.mapping = THREE.EquirectangularReflectionMapping;
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromEquirectangular(env).texture;
  env.dispose();
  const mats = materials(cfg), old = [];
  room.scene.traverse((o) => {
    if (!o.isMesh) return;
    const group = ['props', ...Object.keys(cfg.lightmaps)].find((g) => o.name.startsWith(g) || (o.parent && o.parent.name.startsWith(g)));
    if (group === 'props') { old.push(o); return; }
    const lm = (mats['lm_' + group] ||= Object.assign(tex('lm_' + group + '.webp', true), { channel: 1 }));
    o.material = baked(mats[o.material.name] || mats.dark, lm, cfg.lightmaps[group]);
    o.receiveShadow = true;
    o.castShadow = group === 'table' && o.material.name !== 'felt';
  });
  for (const o of old) o.removeFromParent();
  scene.add(room.scene);

  people = seatEverybody(scene, Object.fromEntries(CREW.map(([, n], k) => [n, crew[k]])));
  chips = new Chips(tex);
  scene.add(chips);
  if (!bench) director = new Director({ scene, chips, materials: cardMaterials(tex), people, sound, camera: { position: () => camera.position, name: () => shot, shot: (n) => { if (auto) go(n); } } });
  manager.itemEnd('scene');
  await allLoaded;
  renderer.compile(scene, camera);
  note.textContent = '';
}

/** the picture is played first, then the numbers change; the message about an action comes before its movement */
function startGame() {
  let table = null;
  const act = async (fn) => { hud.setBusy(true); try { await fn(); } finally { hud.setBusy(false); } };
  hud = createHud6(document.getElementById('hud'), {
    lang: query.get('lang') === 'en' ? 'en' : 'pl',
    onAct: (a) => { act(() => table.act(a)); },
    onNext: () => { act(() => table.next()); },
    onPeek: () => { director.look(); }
  });
  const early = new Set(['hand', 'think', 'action', 'rebuy', 'turn']);
  table = createTable({
    emit: async (e) => {
      yourTurn = e.type === 'end' || (e.type === 'turn' && e.who === 'you');
      if (e.type === 'turn' && yourTurn) hud.setBusy(false);
      if (early.has(e.type)) hud.handle(e);
      await director.play(e);
      if (!early.has(e.type)) hud.handle(e);
    }
  });
  window.__real.table = { legal: () => table.legal(), hud };
  table.start().catch(() => { note.textContent = 'Nie udało się rozpocząć gry. Odśwież stronę.'; });
}

/** name plates follow the heads */
const spot = new THREE.Vector3();
function plates() {
  if (!hud) return;
  const w = innerWidth, h = innerHeight, close = shot === 'karty';
  for (const [id] of CREW) {
    if (id === 'dealer') continue;
    people[id].bones.head.getWorldPosition(spot);
    spot.y += 0.33;
    spot.project(camera);
    const x = (spot.x * 0.5 + 0.5) * w, y = (0.5 - spot.y * 0.5) * h;
    hud.plate(id, Math.min(w - 52, Math.max(52, x)), Math.max(74, y), !close && spot.z < 1 && x > -30 && x < w + 30 && y < h * 0.62);
  }
}

let yourTurn = false;
let auto = true;
const still = query.get('still') === '1';
controls.addEventListener('start', () => { auto = false; document.body.classList.add('free-camera'); });
let last = 0;
let touching = false;
let touched = 0;
controls.addEventListener('start', () => { touching = true; });
controls.addEventListener('end', () => { touching = false; touched = performance.now(); });
let cpu = 0;
let drawn = { triangles: 0 };
let time = 0;
function step(dt) {
  time += dt;
  if (move.t < 1) {
    move.t = Math.min(1, move.t + dt / 1.1);
    const k = move.t * move.t * (3 - 2 * move.t);
    camera.position.lerpVectors(move.a, move.b, k);
    controls.target.lerpVectors(move.ta, move.tb, k);
    finish.uniforms.focus.value = move.fa + (move.fb - move.fa) * k;
    fill.intensity += ((shot === 'karty' ? 0.55 : 0) - fill.intensity) * k;
  }
  controls.update();
  tickTweens(dt);
  if (director) director.tick(time);
  else if (people) liven(Object.values(people), time, camera);
  if (people) for (const p of Object.values(people)) p.update(time, dt);
  finish.uniforms.time.value = time;
}
function frame(dt) {
  const begin = performance.now();
  step(dt);
  cpu = performance.now() - begin;
  finish.uniforms.tDepth.value = target.depthTexture;
  // one shadow map per picture: every second time the lamp nearest to the view, otherwise the other two in turn
  if (still) for (const l of lamps) l.shadow.needsUpdate = true;
  else {
    const near = controls.target.x < -0.43 ? 1 : controls.target.x > 0.43 ? 2 : 0;
    turnOfLamp = (turnOfLamp + 1) % 4;
    lamps[turnOfLamp % 2 ? near : (near + 1 + turnOfLamp / 2) % 3].shadow.needsUpdate = true;
  }
  renderer.setRenderTarget(target);
  renderer.render(scene, camera);
  drawn = { triangles: renderer.info.render.triangles };
  // bloom is added into the scene image, then the final pass draws to the screen
  renderer.autoClear = false;
  bloom.render(renderer, null, target, dt, false);
  finish.render(renderer, null, target);
  renderer.autoClear = true;
  plates();
}
function loop(now) {
  requestAnimationFrame(loop);
  if (document.hidden) return;
  const gap = now - last;
  // 60 pictures a second only while the camera moves, otherwise 30: half of the work and a cooler phone
  const quick = move.t < 1 || touching || now - touched < 700 || meter;
  if (gap < (quick ? 13 : 30)) return;
  frame(Math.min(0.05, Math.max(0, gap / 1000)));
  last = now;
  if (meter && gap < 1000) meter.frame(gap, cpu, drawn);
}
document.getElementById('camera').addEventListener('click', () => {
  auto = true;
  document.body.classList.remove('free-camera');
  go('gracz');
});
document.getElementById('sound').addEventListener('click', (e) => {
  const on = sound.toggle();
  e.currentTarget.setAttribute('aria-pressed', String(on));
  e.currentTarget.textContent = on ? 'Dźwięk' : 'Cisza';
});
document.getElementById('quality').addEventListener('click', (e) => {
  quality = quality === 'high' ? 'low' : 'high';
  e.currentTarget.textContent = quality === 'high' ? 'HD' : 'SD';
  finish.uniforms.blur.value = quality === 'high' ? 1 : 0;
  for (const l of lamps) { l.shadow.mapSize.setScalar(quality === 'high' ? 1024 : 512); if (l.shadow.map) { l.shadow.map.dispose(); l.shadow.map = null; } l.shadow.needsUpdate = true; }
  resize();
});
addEventListener('resize', resize);
resize();
go(shot, true);
start().then(async () => {
  window.__real = {
    // steps the picture without waiting for real time (used by checks)
    run: (seconds, fps = 12, draw = true) => { const n = Math.max(1, Math.round(seconds * fps)); return (async () => { for (let i = 0; i < n; i += 1) { if (draw && i === n - 1) frame(1 / fps); else step(1 / fps); await null; await null; await null; await new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); }); } })(); },
    sound, focus: (d) => { finish.uniforms.focus.value = d; }, play: (e) => director.play(e), shot: (n) => go(n, true), camera, controls, people
  };
  if (still) { if (query.get('gra')) startGame(); return; }
  requestAnimationFrame(loop);
  if (bench) {
    const panel = document.getElementById('bench');
    panel.hidden = false;
    go('caly', true);
    window.__real.meter = meter = new Meter(panel, (level) => { quality = level === 0 ? 'high' : 'low'; finish.uniforms.blur.value = level === 2 ? 0 : 1; resize(); go(['caly', 'p2', 'p4'][level]); });
    return;
  }
  const door = document.getElementById('sit');
  door.hidden = false;
  door.querySelector('button').addEventListener('click', () => {
    door.hidden = true;
    sound.start().catch(() => {});
    startGame();
  }, { once: true });
}).catch(() => { note.textContent = 'Nie udało się wczytać sceny. Odśwież stronę.'; });
