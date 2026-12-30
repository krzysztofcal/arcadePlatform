import * as THREE from 'three';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { cardMaterials, Chips } from './props.js';
import { Director } from './director.js';
import { LiveDirector } from './live.js';
import { tickTweens, clearTweens, moving, acting } from './tween.js';
import { Sound } from './sound.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { freeChairs } from './legs.js';
import { festive } from './festive.js';
import { CREW, HAND_FILES, seatEverybody, loadPerson, makePerson, forget, liven } from './crew.js';
import { Foyer } from './foyer.js';
import { halos, Contact } from './glow.js';
import { Look, EYES } from './look.js';
import { Gifts } from './gifts.js';
import { Themes, dyes, DYE } from './themes.js';
import { Shine } from './shine.js';
import { Rooms } from './rooms.js';
import { air, lens } from './mood.js';
import { asset } from './files.js';
import { load, geometry, skeleton, skinned, surface, light } from './models.js';

// position, target, field of view (landscape), wide field of view limit (portrait)
const SHOTS = {
  gracz: { from: [-0.01, 1.33, 0.98], to: [-0.02, 0.91, -0.42], fov: 38, wide: 0.342 },
  karty: { from: [-0.02, 1.08, 0.76], to: [-0.025, 0.815, 0.39], fov: 25 },
  stol: { from: [-0.03, 1.42, 0.6], to: [-0.03, 0.76, -0.05], fov: 42, wide: 0.29 },
  caly: { from: [0, 1.72, 0.56], to: [0, 0.72, -0.34], fov: 66, wide: 0.72 },
  krupierka: { from: [0.16, 1.2, 0.36], to: [0.24, 0.79, -0.28], fov: 34, wide: 0.27 },
  marek: { from: [-0.2, 1.2, 0.14], to: [-0.42, 0.8, -0.52], fov: 34, wide: 0.27 },
  odejscie: { from: [0, 1.74, 1.72], to: [0, 0.98, -0.5], fov: 52, wide: 0.56 },
  p1: { from: [0.12, 1.36, 0.46], to: [-1.05, 0.98, 0.4], fov: 40, wide: 0.42 },
  p2: { from: [0.3, 1.3, 0.72], to: [-1.05, 0.95, -0.36], fov: 38, wide: 0.36 },
  p3: { from: [0.08, 1.3, 0.72], to: [-0.27, 0.96, -0.75], fov: 36, wide: 0.33 },
  p4: { from: [-0.3, 1.3, 0.72], to: [1.05, 0.95, -0.36], fov: 38, wide: 0.36 },
  p5: { from: [-0.12, 1.36, 0.46], to: [1.05, 0.98, 0.4], fov: 40, wide: 0.42 }
};

// the film curve (AgX, a little more contrast); used by every material in the light mode and by the last pass in HD
const FILM = `
    vec3 agxContrast(vec3 x){ vec3 a = x * x, b = a * a; return 15.5 * b * a - 40.14 * b * x + 31.96 * b - 6.868 * a * x + .4298 * a + .1191 * x - .00232; }
    vec3 agx(vec3 c){
      c = mat3(.6274, .0691, .0164, .3293, .9195, .0880, .0433, .0113, .8956) * c;
      c = mat3(.856627153315983, .137318972929847, .11189821299995, .0951212405381588, .761241990602591, .0767994186031903, .0482516061458583, .101439036467562, .811302368396859) * c;
      c = clamp((log2(max(c, 1e-10)) + 12.47393) / 16.5, 0., 1.);
      c = agxContrast(c);
      float l = dot(c, vec3(.2126, .7152, .0722)); c = pow(max(c, 0.), vec3(1.13)); c = l + 1.09 * (c - l);
      c = mat3(1.1271005818144368, -.1413297634984383, -.14132976349843826, -.11060664309660323, 1.157823702216272, -.11060664309660294, -.016493938717834573, -.016493938717834257, 1.2519364065950405) * c;
      c = pow(max(c, 0.), vec3(2.2));
      c = mat3(1.6605, -.1246, -.0182, -.5876, 1.1329, -.1006, -.0728, -.0083, 1.1187) * c;
      return clamp(c, 0., 1.);
    }
`;
THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', FILM + 'vec3 CustomToneMapping( vec3 color ) { return agx( color * toneMappingExposure ); }');
const EXPOSURE = 1.32;
// soft shadows without the dotted noise of the default filter: five fixed samples
THREE.ShaderChunk.shadowmap_pars_fragment = THREE.ShaderChunk.shadowmap_pars_fragment
  .replace(/float phi = interleavedGradientNoise\( gl_FragCoord\.xy \) \* PI2;\s*shadow = \([\s\S]*?\) \* 0\.2;/, 'shadow = 0.; for ( int i = 0; i < 5; i ++ ) shadow += texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( i, 5, .6 ) * radius, shadowCoord.z ) ); shadow *= .2;');

/**
 * The room, the people and the picture, without any rules of the game. The prototype and the live table both build on it.
 * o: canvas, live (pace of the server), hd, shot, still, plain (no buttons over the picture), progress(0..1), free(bool: the player looks around),
 * behind() seconds behind the server, plates { plate(id, x, y, visible), size(id) }, everyFrame(dt), afterStep(dt, skipped)
 */
export function createStage(o) {
const { canvas, live = false, still = false, plain = false } = o;
let W = 1, H = 1; // size of the picture in points
let quality = o.hd ? 'high' : 'low'; // the light mode is the default: it keeps the phone cool
let sharp = o.android ? 1.25 : 1.5; // pixels per point in the light mode; it goes down by itself on a slow phone
let shot = SHOTS[o.shot] ? o.shot : 'gracz';
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: o.android ? 'low-power' : 'default' });
renderer.toneMapping = THREE.CustomToneMapping;
renderer.toneMappingExposure = EXPOSURE;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, 1, 0.05, 12);
const controls = new Look(camera, canvas, () => {
  auto = false;
  o.free?.(true);
  // from wherever the game was showing something, back to the own chair
  shot = 'gracz';
  move.a.copy(controls.place); move.b.fromArray(EYES); move.ta.copy(controls.target); move.tb.copy(controls.target); move.fa = finish.uniforms.focus.value; move.fb = 1.5; move.t = 0;
  applyFov();
});

// One live light above the middle of the table stands for the three lamps. Walls, floor and all soft light are baked.
const key = new THREE.SpotLight(new THREE.Color().setRGB(1, 0.82, 0.64), 17, 0, THREE.MathUtils.degToRad(66), 0.3, 2);
key.position.set(0, 2.62, 0.12);
key.castShadow = true;
key.shadow.mapSize.set(1024, 1024);
key.shadow.camera.near = 0.6;
key.shadow.camera.far = 3.6;
key.shadow.radius = 2.2;
key.shadow.bias = -0.0016;
key.shadow.normalBias = 0.02;
key.shadow.autoUpdate = false; // see frame()
key.shadow.needsUpdate = true;
scene.add(key, key.target);
// two small lights without shadows: the wall lamps behind the players draw their outline, a soft one in front opens the faces
const rim = new THREE.DirectionalLight(new THREE.Color().setRGB(1, 0.62, 0.34), 1.5), front = new THREE.DirectionalLight(new THREE.Color().setRGB(0.86, 0.92, 1), 0.3);
rim.position.set(0.4, 1.7, -2.2); front.position.set(-0.6, 1.1, 2.4);
scene.add(rim, front);
const glass = lens(scene);
/** the lamps, the air and the seat for the light of a hall (see `lightOf` in rooms.js); `mirror`: its reflection, without one the panelled room is mirrored */
let exposure = EXPOSURE;
function lit(m, mirror) {
  const set = (l, c) => { l.color.setRGB(c[0], c[1], c[2]); l.intensity = c[3]; };
  set(key, m.key); key.position.y = m.key[4]; key.position.z = m.key[5];
  set(front, m.front); front.position.fromArray(m.front, 4);
  set(rim, m.rim); rim.position.fromArray(m.rim, 4);
  air.edge.value.setRGB(...m.edge);
  if (within) within.emissive.setRGB(2.6, 1.7, 0.95);
  glass.userData.set(...m.vignette);
  scene.environment = mirror || panelled(); scene.environmentIntensity = m.env;
  exposure = m.exposure;
  renderer.toneMappingExposure = finish.uniforms.exposure.value = exposure * (shot === 'karty' ? 1.75 : 1);
  key.shadow.needsUpdate = true;
  Object.assign(SHOTS.gracz, m.seat);
  if (shot === 'gracz' && !controls.free) go('gracz', true);
}
let within = null; // the inside of the lamps over the table
let study = null; // what is mirrored in the panelled room
let reflected = null; // the picture for it
function panelled() {
  if (study) return study;
  const pmrem = new THREE.PMREMGenerator(renderer);
  study = pmrem.fromEquirectangular(reflected).texture;
  pmrem.dispose(); reflected.dispose(); reflected = null;
  return study;
}
let sinceShadow = 0;

// ---- HD only: depth of field, film curve, grain ----
const target = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(4, 4) });
const finish = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, tDepth: { value: null }, size: { value: new THREE.Vector2() }, near: { value: 0.05 }, far: { value: 12 }, focus: { value: 1.6 }, blur: { value: 1 }, time: { value: 0 }, exposure: { value: 1.32 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
  fragmentShader: `
    #include <common>
    varying vec2 vUv; uniform sampler2D tDiffuse, tDepth; uniform vec2 size; uniform float near, far, focus, blur, time, exposure;
    float dist(vec2 p){ float z = texture2D(tDepth, p).x; return near * far / (far - z * (far - near)); }
    float coc(float d){ return clamp((1. / focus - 1. / d) * .62 - .14, 0., 1.); }
    ${FILM}
    void main(){
      float d = dist(vUv), r = coc(d) * blur * size.y * .016; vec3 c = texture2D(tDiffuse, vUv).rgb; float w = 1.;
      float a0 = rand(gl_FragCoord.xy) * 1.3;
      for (int i = 1; i <= TAPS; i++) {
        float f = sqrt(float(i) / float(TAPS)), a = a0 + float(i) * 2.39996; float R = max(r, blur * size.y * .010) * f; vec2 q = vUv + vec2(cos(a), sin(a)) * R / size;
        float dq = dist(q), k = coc(dq) * blur * size.y * .016; float m = dq > d - .03 ? min(k, r) : k; m = smoothstep(R - 1., R + .5, m); c += min(texture2D(tDiffuse, q).rgb, vec3(6.)) * m; w += m;
      }
      c /= w; vec2 v = vUv - .5; c *= 1. - dot(v, v) * .75; c = agx(c * exposure);
      c = mix(c * 12.92, 1.055 * pow(max(c, 0.), vec3(1. / 2.4)) - .055, step(.0031308, c));
      c += (rand(vUv + fract(time)) - .5) * .008; gl_FragColor = vec4(c, 1.);
    }`,
  defines: { TAPS: 18 }
});
finish.renderToScreen = true;
finish.material.toneMapped = false; // it brings its own film curve

function resize() {
  W = canvas.clientWidth || innerWidth; H = canvas.clientHeight || innerHeight;
  const w = W, h = H, dpr = Math.min(devicePixelRatio || 1, quality === 'high' ? 2.2 : sharp);
  renderer.setPixelRatio(dpr);
  renderer.setSize(w, h, false);
  if (quality === 'high') target.setSize(Math.round(w * dpr), Math.round(h * dpr));
  finish.uniforms.size.value.set(w * dpr, h * dpr);
  camera.aspect = w / h;
  applyFov(true);
}
function applyFov(now) {
  const base = SHOTS[shot].fov;
  // portrait: keep the width of the shot
  const wide = SHOTS[shot].wide;
  const fov = camera.aspect < 1 && wide ? THREE.MathUtils.radToDeg(2 * Math.atan(wide / camera.aspect)) : camera.aspect < 1 ? Math.min(72, THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(base) / 2) / Math.max(0.62, camera.aspect)))) : base;
  // the buttons cover the bottom of the screen, so the picture moves up a little
  const w = W, h = H, off = plain ? 0 : shot === 'karty' ? 0.1 : 0.115;
  if (camera.aspect < 1) camera.setViewOffset(w, h, 0, h * off, w, h);
  else camera.setViewOffset(w, h, 0, h * (plain ? 0 : 0.07), w, h);
  if (now) camera.fov = fov;
  move.va = camera.fov; move.vb = fov;
  camera.updateProjectionMatrix();
}
const move = { t: 1, va: 40, vb: 40, a: new THREE.Vector3(), b: new THREE.Vector3(), ta: new THREE.Vector3(), tb: new THREE.Vector3(), fa: 1.6, fb: 1.6 };
function go(name, now) {
  shot = name;
  const s = SHOTS[name];
  controls.release();
  move.a.copy(camera.position).sub(controls.lean); move.b.fromArray(s.from); move.ta.copy(controls.target); move.tb.fromArray(s.to); if (name === 'odejscie' && camera.aspect > 1.2) move.tb.x -= 0.7; /* beside the summary */ if (camera.aspect < 1 && /^p\d$/.test(name)) move.tb.y += 0.12; /* room for the name above the head */ move.fa = finish.uniforms.focus.value; move.fb = s.focus || move.b.distanceTo(move.tb); move.t = now ? 0.999 : 0;
  applyFov(now);
}

// ---- assets ----
const manager = new THREE.LoadingManager();
const allLoaded = new Promise((done, fail) => { manager.onLoad = done; manager.onError = (url) => fail(new Error('Not loaded: ' + url)); });
allLoaded.catch(() => {}); // start() reports it
manager.onProgress = (_url, done, total) => { if (!director) o.progress?.(done / total); };
const textures = new THREE.TextureLoader(manager);
const tex = (file, srgb, repeat) => {
  const t = textures.load(asset(file));
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.flipY = false;
  t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat); }
  return t;
};
const rgb = (r, g, b) => new THREE.Color().setRGB(r, g, b);
const scan = (name, repeat, tint, extra) => new THREE.MeshStandardMaterial({ map: tex(name + '_diff.webp', true, repeat), normalMap: tex(name + '_nor.webp', false, repeat), roughnessMap: extra && extra.roughness ? null : tex(name + '_rough.webp', false, repeat), color: rgb(...tint), ...extra });
/** dark walnut instead of glowing red: less colour, and the shadows keep a little light */
function calmWood(m) {
  m.name = 'wall';
  return m;
}
const quiet = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight = mix( vec3( dot( outgoingLight, vec3( .3, .55, .15 ) ) ) * vec3( 1.16, .94, .66 ), outgoingLight, .38 ) * .72 + vec3( .0030, .0023, .0017 );\n#include <opaque_fragment>'); };
function materials(cfg) {
  const m = cfg.materials;
  return {
    felt: new THREE.MeshLambertMaterial({ name: 'pool', map: tex('scuba_suede_diff.webp', true, m.felt.scale), normalMap: tex('scuba_suede_nor.webp', false, m.felt.scale), normalScale: new THREE.Vector2(1.6, 1.6), color: rgb(0.045, 0.25, 0.12) }),
    leather: scan('brown_leather', m.leather.scale, m.leather.tint, { normalScale: new THREE.Vector2(1.5, 1.5) }),
    wood: scan('sapele_veneer', m.wood.scale, m.wood.tint, { roughness: 0.28 }),
    wall: calmWood(new THREE.MeshBasicMaterial({ map: tex('sapele_veneer_diff.webp', true, m.wall.scale), color: rgb(...m.wall.tint) })),
    floor: new THREE.MeshBasicMaterial({ map: tex('herringbone_parquet_diff.webp', true, m.floor.scale), color: rgb(...m.floor.tint) }),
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
/** fabric over a bulb: brightest near the middle, warmer towards the edges */
function lampshade(old) {
  const m = old.clone();
  m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vN, vE;').replace('#include <project_vertex>', '#include <project_vertex>\nvN = normalMatrix * normal; vE = -mvPosition.xyz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vN, vE;').replace('#include <opaque_fragment>', 'float mid = pow( abs( dot( normalize( vN ), normalize( vE ) ) ), 1.6 ); outgoingLight *= mix( vec3( .30, .17, .09 ), vec3( .85, .74, .55 ), mid );\n#include <opaque_fragment>'); };
  return m;
}
/** the lamps above the table leave a pool of light on the felt; the house mark is printed into the cloth in front of the shared cards */
const MARK = { x: 0, z: 0.205, w: 0.44, h: 0.269 };
let printed = null;
function pool(s) {
  s.uniforms.mark = { value: printed ||= tex('felt_mark.webp', false) };
  s.uniforms.inkColor = dyes.ink;
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 onTable;').replace('#include <project_vertex>', '#include <project_vertex>\nonTable = ( modelMatrix * vec4( transformed, 1. ) ).xz;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 onTable; uniform sampler2D mark; uniform vec3 inkColor;').replace('#include <map_fragment>', `#include <map_fragment>
{ vec2 q = ( onTable - vec2( ${MARK.x.toFixed(3)}, ${MARK.z.toFixed(3)} ) ) / vec2( ${MARK.w.toFixed(3)}, ${MARK.h.toFixed(3)} ) + .5; vec2 in2 = step( abs( q - .5 ), vec2( .5 ) ); float ink = texture2D( mark, q ).r * in2.x * in2.y; float weave = dot( diffuseColor.rgb, vec3( .3, .6, .1 ) ); diffuseColor.rgb = mix( diffuseColor.rgb, inkColor * ( .06 + weave * 1.5 ), ink * .52 ); }` + '\n{ float d = length( onTable * vec2( .72, 1.15 ) ); diffuseColor.rgb *= mix( 1.3, .3, smoothstep( .0, 1.0, d ) ); }');
}
/** baked light replaces the diffuse part of the environment; reflections fade where the baked light is dark */
function baked(material, map, scale, dye = null) {
  if (material.isMeshBasicMaterial && !material.map) return material;
  const m = material.clone();
  m.lightMap = map;
  m.lightMapIntensity = scale * Math.PI;
  if (m.isMeshBasicMaterial) { m.onBeforeCompile = quiet; return m; }
  m.onBeforeCompile = (s) => {
    if (material.name === 'pool') pool(s);
    if (dye) {
      s.uniforms.dye = dye;
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec4 dye;').replace('#include <map_fragment>', '#include <map_fragment>' + DYE);
    }
    s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_maps>', THREE.ShaderChunk.lights_fragment_maps
      .replace('irradiance += getIBLIrradiance( geometryNormal );', '')
      + '\n#if defined(USE_LIGHTMAP) && defined(RE_IndirectSpecular)\n float lmL = clamp(dot(lightMapIrradiance, vec3(.33)) * 14., .06, 1.); radiance *= lmL;\n #ifdef USE_CLEARCOAT\n clearcoatRadiance *= lmL;\n #endif\n#endif');
  };
  m.customProgramCacheKey = () => 'baked-' + material.name + (dye ? '-dye' : '');
  return m;
}

let people = null;
let crowd = [];
let director = null;
const sound = new Sound();
let chips = null;
let contact = null;
let gifts = null;
let themes = null;
let rooms = null;
let shine = null;
let foyer = null; // loads whoever comes next and forgets those who have left
let stopped = false;
/** closed while files were on their way: nothing may be built any more */
const wanted = () => { if (stopped) throw new Error('The table was closed'); };
/** the hall with the table: one mesh per material and group (lamp, room, table) */
async function loadRoom() {
  const { about, data } = await load('room.p3d', manager), all = new THREE.Group();
  for (const p of about.parts) {
    const o = new THREE.Mesh(geometry(data, p.m));
    o.name = p.group; o.userData = { group: p.group, kind: p.kind };
    o.position.fromArray(p.at); o.scale.setScalar(p.size);
    all.add(o);
  }
  return all;
}
async function loadCake() {
  const [{ about, data }, s] = await Promise.all([load('gifts/cake.p3d', manager), surface('gifts/cake', manager, ['_diff', '_nor', '_arm'])]), all = new THREE.Group();
  all.add(new THREE.Mesh(geometry(data, about.m), new THREE.MeshStandardMaterial({ ...s, side: THREE.DoubleSide, metalnessMap: s.roughnessMap, metalness: 1 })));
  return all;
}
const loadHands = async () => Object.fromEntries(await Promise.all(HAND_FILES.map(async (f) => {
  const [{ about, data }, s] = await Promise.all([load('hands/' + f + '.p3d', manager), surface('hands/' + f, manager, ['_col', '_nor'])]), { root, skeleton: bones } = skeleton(about.bones);
  root.add(skinned(geometry(data, about.m), new THREE.MeshStandardMaterial({ ...s, metalness: 0, roughness: 0.5 }), bones, 'hand_mesh'));
  return [f, { data: about.hand, copy: () => clone(root) }];
})));
let festivity = () => false;
let ground = null;
const models = new Map(); // people whose files are on their way
const model = (n) => models.get(n) || models.set(n, loadPerson(n)).get(n); // without the manager: a wrong guess must not hold the table up
/** gives back the pictures of people who were guessed wrong */
function dropModels(used = []) {
  for (const [n, m] of models) if (!used.includes(n)) m.then((q) => { for (const p of [q.body, q.head]) for (const t of [p.map, p.normalMap, p.roughnessMap]) t?.source.data?.close?.(); }, () => {});
  models.clear();
}
let hands = null;
/**
 * Everything that does not depend on the other players: the hall, the croupier, your own body and the light, already in the memory of the graphics chip.
 * A page that waits for a seat calls it early, so that only the players are missing when they are known. look: { table, room }; likely: people who will probably come, their files are unpacked in advance
 */
const prepare = (o_ = {}) => (ground ||= furnish(o_));
async function furnish({ look = null, breathe = null, likely = [] }) {
  manager.itemStart('scene');
  for (const n of likely) model(n).catch(() => {}); // start() reports it
  const cfg = await (await fetch(asset('scene.json'))).json();
  wanted();
  let room, cake, own, vegas;
  [reflected, room, cake, hands, own, vegas] = await Promise.all([light('env.webp', manager), loadRoom(), loadCake(), loadHands(), loadPerson('own', manager), loadPerson('vegas', manager)]);
  wanted();
  const mats = materials(cfg), table3d = Object.assign([], { room: [] });
  let brass = null;
  for (const o of room.children) {
    const { group, kind } = o.userData, lm = (mats['lm_' + group] ||= Object.assign(tex('lm_' + group + '.webp', true), { channel: 1 }));
    o.userData.shade = kind === 'shade';
    o.material = baked(mats[kind] || mats.dark, lm, cfg.lightmaps[group], group === 'table' ? dyes[kind] : null);
    if (group === 'table') table3d.push(o);
    if (group === 'room' || o.userData.shade) table3d.room.push(o);
    if (kind === 'brass') brass = o;
    if (kind === 'lampin') within = o.material;
    o.receiveShadow = true;
    o.castShadow = group === 'table' && kind !== 'felt';
  }
  for (const o of room.children) if (o.userData.shade) o.material = lampshade(o.material);
  scene.add(room);
  const glows = halos(scene, room);
  themes = new Themes(table3d);
  rooms = new Rooms(scene, [...table3d.room, ...glows], brass, (file) => new THREE.TextureLoader().loadAsync(asset(file)).then((t) => { t.colorSpace = THREE.SRGBColorSpace; return t; }), renderer, lit);
  await dressAs(look);
  shine = new Shine(scene);
  const here = await seatEverybody(scene, { own, vegas }, hands, { dealer: 'vegas' }, breathe);
  wanted();
  chips = new Chips(tex);
  scene.add(chips);
  gifts = new Gifts(scene, { tex, cake });
  if (breathe) await warm(Object.values(here), breathe);
  return { room, here };
}
/** the colours of the table and the hall around it */
let worn = null;
async function dressAs(look) {
  const { table, room } = look || { table: 'classic', room: 'classic' }, id = table + ' ' + room;
  if (worn === id) return;
  themes.use(table);
  await rooms.use(room);
  wanted();
  worn = id;
}
/** pictures and programs go to the graphics chip one by one, so that the page does not stop at the first picture */
async function warm(who, breathe) {
  await renderer.compileAsync(scene, camera);
  for (const t of who.flatMap((q) => [...q.pictures])) { await breathe(); wanted(); renderer.initTexture(t); }
  await breathe();
  wanted();
}
/** who: chair -> person, with the croupier. next(skip) names whoever could come later; without it nobody comes or goes. party() -> dressed for Christmas? */
async function start(who, { next = null, look = null, breathe = null, party = festivity } = {}) {
  festivity = party;
  const names = [...new Set(Object.values(who))].filter((n) => n && n !== 'vegas'), coming = Promise.all(names.map(model));
  coming.catch(() => {}); // reported below, after the hall
  const { room, here } = await prepare({ look, breathe });
  await dressAs(look);
  const crew = await coming;
  wanted();
  dropModels(names);
  if (party()) festive(here.dealer);
  people = await seatEverybody(scene, Object.fromEntries(crew.map((m) => [m.name, m])), hands, who, breathe, party(), here);
  wanted();
  const seats = Object.fromEntries(CREW.map(([id, , x, z, yaw]) => [id, { x, z, yaw }]));
  crowd = Object.values(people); // also those who are away from the table
  contact = new Contact(scene, crowd, chips, gifts);
  director = new (live ? LiveDirector : Director)({ scene, chips, materials: cardMaterials(tex), people, sound, gifts, seats, chairs: freeChairs(room, CREW), camera: { position: () => camera.position, name: () => shot, shot: (n) => { if (n === 'odejscie') { controls.shut = true; auto = true; o.free?.(false); } else if (controls.shut) return; if (auto) go(n); } } });
  director.shine = shine;
  manager.itemEnd('scene');
  await allLoaded;
  wanted();
  if (breathe) await warm(crowd.filter((q) => q !== here.you && q !== here.dealer), breathe); else renderer.compile(scene, camera);
  wanted();
  if (!next) return;
  for (const [id] of CREW) if (!who[id]) director.chairs[id].put(0.14, 0.22);
  foyer = new Foyer({ load: invite, free: dismiss, next });
  director.gone = (g) => foyer.out(g);
  foyer.begin(Object.entries(who).filter(([id, g]) => g && id !== 'dealer').map(([, g]) => g));
}

/** a newcomer gets ready while the game goes on: small steps with pictures in between, so that nothing stops */
const pause = () => new Promise((done) => { setTimeout(done, 40); });
async function invite(name) {
  wanted();
  const model = await loadPerson(name);
  wanted();
  const steps = makePerson(scene, 'guest', model, hands, 0, 3, 0, festivity());
  let made = null;
  while (!made) { await pause(); wanted(); const s = steps.next(); if (s.done) made = s.value; }
  made.place.visible = false;
  director.cast[name] = made;
  await renderer.compileAsync(made.place, camera, scene);
  for (const t of made.pictures) { await pause(); wanted(); renderer.initTexture(t); }
  wanted();
  crowd.push(made);
  if (!festivity()) made.undress?.(); // Christmas ended meanwhile
}
function dismiss(name) {
  const p = director.cast[name];
  if (!p) return;
  delete director.cast[name];
  const i = crowd.indexOf(p);
  if (i >= 0) crowd.splice(i, 1);
  forget(p, people.you.pictures);
}

/** name plates follow the heads */
const spot = new THREE.Vector3();
const placed = new Map(); // where the plates with open cards are, so that they do not jump
function plates() {
  const hud = api.plates;
  if (!hud || !people) return;
  const w = W, h = H, close = shot === 'karty', top = w < 520 ? 134 : 74, open = [];
  // at the reveal everybody's cards stay readable: also of those who sit half outside the picture
  const all = director && director.shown.size > 0 && ['caly', 'stol', 'gracz', 'odejscie'].includes(shot);
  for (const [id] of CREW) {
    if (id === 'dealer') continue;
    if (people[id]) people[id].bones.head.getWorldPosition(spot);
    else if (hud.head) spot.set(CREW.find((c) => c[0] === id)[2], 1.24, CREW.find((c) => c[0] === id)[3]); // the player is here, only the figure is still on its way
    else { hud.plate(id, 0, 0, false); placed.delete(id); continue; }
    spot.y += w > h ? -0.3 : people[id]?.undress ? 0.42 : 0.33; // in a wide picture there is no room above the heads; a hat needs more
    spot.project(camera);
    const x = (spot.x * 0.5 + 0.5) * w, y = (0.5 - spot.y * 0.5) * h, front = spot.z < 1;
    hud.head?.(id, front ? x : w - x, y, front);
    if (director && director.shown.has(id)) {
      const size = hud.size(id), sw = size[0] || 96, sh = size[1] || 96;
      if (front && (all || (x > -30 && x < w + 30 && y < h * 0.62))) { open.push({ id, x, y, sw: sw + 6, sh: sh + 6 }); continue; }
      placed.delete(id);
    }
    hud.plate(id, Math.min(w - 52, Math.max(52, x)), Math.max(top, y), !close && front && x > -30 && x < w + 30 && y < h * 0.62);
  }
  if (open.length) apart(open, w, h, top - 22);
  else placed.clear();
  hud.arrange?.(w, h, top);
}
/** pushes plates that lie on each other apart (sideways where there is no room for two rows) and keeps them inside the picture, above the own cards and the buttons */
function apart(list, w, h, top) {
  const low = h * (w < h ? 0.6 : 0.66), keep = (p) => { p.x = Math.min(w - p.sw / 2, Math.max(p.sw / 2, p.x)); p.y = Math.min(low - p.sh / 2, Math.max(top + p.sh / 2, p.y)); };
  let calm = false;
  list.forEach(keep);
  for (let n = 0; n < 24 && !calm; n += 1) {
    calm = true;
    for (let i = 0; i < list.length; i += 1) for (let j = i + 1; j < list.length; j += 1) {
      const a = list[i], b = list[j], dx = b.x - a.x, dy = b.y - a.y, ox = (a.sw + b.sw) / 2 - Math.abs(dx), oy = (a.sh + b.sh) / 2 - Math.abs(dy);
      if (ox <= 0.5 || oy <= 0.5) continue;
      calm = false;
      if (ox < oy || low - top < a.sh + b.sh) { const s = (dx < 0 ? -1 : 1) * ox / 2; a.x -= s; b.x += s; } else { const s = (dy < 0 ? -1 : 1) * oy / 2; a.y -= s; b.y += s; }
      keep(a); keep(b);
    }
  }
  if (!calm) {
    // too crowded: straight rows, those who sit further back above
    const rows = Math.max(1, Math.floor((low - top) / Math.max(...list.map((p) => p.sh)))), each = Math.ceil(list.length / rows);
    const sorted = list.slice().sort((a, b) => a.y - b.y);
    for (let i = 0; i < rows; i += 1) {
      const row = sorted.slice(i * each, (i + 1) * each).sort((a, b) => a.x - b.x), free = Math.max(0, w - row.reduce((n, p) => n + p.sw, 0)) / Math.max(1, row.length - 1);
      let x = row.length > 1 ? 0 : w / 2 - (row[0]?.sw || 0) / 2;
      for (const p of row) { p.x = x + p.sw / 2; p.y = top + p.sh * (i + 0.5); x += p.sw + free; }
    }
  }
  for (const p of list) {
    const old = placed.get(p.id);
    if (old) { p.x = old.x + (p.x - old.x) * 0.25; p.y = old.y + (p.y - old.y) * 0.25; }
    placed.set(p.id, { x: p.x, y: p.y });
    api.plates.plate(p.id, p.x, p.y, shot !== 'karty');
  }
}

let auto = true;
let last = 0;
let cpu = 0;
let drawn = { triangles: 0 };
let time = 0;
let turn = 0;
const view = new THREE.Frustum();
const room = new THREE.Matrix4();
function step(dt, skipped = false) {
  time += dt;
  o.afterStep?.(dt, skipped);
  if (move.t < 1) {
    move.t = Math.min(1, move.t + dt / 1.1);
    const k = move.t * move.t * (3 - 2 * move.t);
    controls.place.lerpVectors(move.a, move.b, k);
    if (!controls.free) controls.target.lerpVectors(move.ta, move.tb, k);
    if (camera.fov !== move.vb) { camera.fov = move.va + (move.vb - move.va) * k; camera.updateProjectionMatrix(); }
    finish.uniforms.focus.value = move.fa + (move.fb - move.fa) * k;
    // the own cards are looked at with a longer exposure instead of a second lamp
    renderer.toneMappingExposure += ((shot === 'karty' ? 1.75 : 1) * exposure - renderer.toneMappingExposure) * k;
    finish.uniforms.exposure.value = renderer.toneMappingExposure;
  }
  if (people) people.you.leaning(controls.lean);
  controls.update(dt);
  tickTweens(dt);
  api.everyFrame?.(dt);
  if (director && !api.meter) director.tick(time);
  else if (people) liven(Object.values(people), time, camera);
  if (people) {
    // people outside the picture are moved only every fourth time
    turn += 1;
    camera.updateMatrixWorld();
    view.setFromProjectionMatrix(room.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    crowd.forEach((p, i) => {
      if (p.walker && !p.walker.place.visible) return;
      p.late = (p.late || 0) + dt;
      if (!still && p.head && !view.intersectsObject(p.head) && (turn + i) % 4) return;
      p.update(time, p.late);
      p.late = 0;
    });
  }
  if (shine && director) shine.tick(dt, director.open());
  if (gifts) gifts.tick(time);
  if (contact) contact.update();
  finish.uniforms.time.value = time;
}
function frame(dt) {
  const begin = performance.now();
  step(dt);
  cpu = performance.now() - begin;
  // shadows follow the hands: often while somebody moves, rarely while everybody sits still
  sinceShadow += 1;
  const busy = crowd.some((p) => p.speed > 0.12);
  if (still || sinceShadow >= (busy ? 2 : 8)) { key.shadow.needsUpdate = true; sinceShadow = 0; }
  glass.visible = quality !== 'high'; // the last pass has a lens of its own
  if (quality === 'high') {
    finish.uniforms.tDepth.value = target.depthTexture;
    renderer.setRenderTarget(target);
    renderer.render(scene, camera);
    drawn = { triangles: renderer.info.render.triangles };
    renderer.autoClear = false;
    finish.render(renderer, null, target);
    renderer.autoClear = true;
  } else {
    renderer.setRenderTarget(null);
    renderer.render(scene, camera);
    drawn = { triangles: renderer.info.render.triangles };
  }
  plates();
}
/** a phone that cannot keep 30 pictures a second gets fewer pixels, never the other way round while you play */
let slow = 0;
function keepUp(gap, calm) {
  if (calm) return;
  slow = Math.max(0, slow + (gap > 44 ? 1 : -0.5));
  if (slow > 45 && sharp > 1) { sharp -= 0.25; slow = 0; resize(); }
}
/** more than 4 seconds behind the server: the movements go on without being drawn until the picture has caught up */
let skipping = false;
let lively = 0; // when something moved last
const LONGEST = 0.068; // of one picture, in seconds; 20 pictures a second are 56 ms apart on a screen with 90 Hz
const behind = () => o.behind?.() || 0;
async function catchUp() {
  skipping = true;
  try {
    for (let n = 0; n < 400 && behind() > 1 && !api.yourTurn && !stopped && !api.paused; n += 1) {
      step(0.05, true);
      await new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });
    }
    o.caughtUp?.(api.yourTurn);
  } finally { skipping = false; }
}
/** an error in the picture must not leave a frozen table: the page goes back to the normal view */
function broken(error) { if (stopped) return; if (!o.failed) throw error; o.failed(error); }
function loop(now) {
  if (stopped) return;
  requestAnimationFrame(loop);
  if (document.hidden || skipping || api.paused) return;
  if (behind() > 4 && !api.yourTurn) { catchUp().catch(broken); return; }
  const gap = now - last;
  // 60 pictures a second only while you turn the camera on the web, 30 while something moves, 20 while everybody sits and thinks
  if (acting() || move.t < 1 || crowd.some((p) => p.speed > 0.12 || p.films.L || p.films.R)) lively = now;
  const quick = controls.active || api.meter, calm = now - lively > 700;
  if (gap < (quick && !o.android ? 13 : calm && !quick ? 46 : 30)) return;
  try { frame(Math.min(LONGEST, Math.max(0, gap / 1000)) * api.tempo); } catch (error) { broken(error); return; }
  if (gap / 1000 > LONGEST && gap < 1000) o.afterStep?.(gap / 1000 - LONGEST, false); // the server does not wait for a slow phone
  if (quality === 'low' && !api.meter && gap < 500) keepUp(gap, calm);
  last = now;
  if (api.meter && gap < 1000) api.meter.frame(gap, cpu, drawn);
}
/** steps the picture without waiting for real time (used by checks) */
async function runFor(seconds, fps = 12, draw = true) {
  const n = Math.max(1, Math.round(seconds * fps));
  for (let i = 0; i < n; i += 1) { if (draw && i === n - 1) frame(1 / fps); else step(1 / fps); await null; await null; await null; await new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); }); }
}
/** gives everything back to the phone */
function close() {
  stopped = true;
  dropModels();
  sound.close();
  clearTweens();
  scene.traverse((q) => { if (q.isMesh) { q.geometry.dispose(); for (const m of [q.material].flat()) { for (const t of Object.values(m)) if (t?.isTexture) t.dispose(); m.dispose(); } } });
  rooms?.close();
  study?.dispose(); reflected?.dispose();
  target.dispose();
  renderer.dispose();
  renderer.forceContextLoss();
}
resize();
go(shot, true);
const api = {
  // set from outside
  yourTurn: false, waiting: 0, tempo: 1, paused: false, meter: null, plates: o.plates || null, everyFrame: o.everyFrame || null,
  prepare, start, close, resize, go, step, frame, catchUp, run: runFor, sound, renderer, camera, controls, scene,
  /** true while anybody or anything on the table still moves */
  busy: () => moving() > 0 || crowd.some((p) => p.keep || p.carrying || p.films?.R || p.films?.L),
  /** Christmas may end while the page is open: hats off */
  season: () => { if (people && !festivity()) for (const p of crowd) p.undress?.(); },
  play: () => { last = performance.now(); requestAnimationFrame(loop); },
  /** the camera is there at once instead of flying */
  cut: () => { move.t = Math.max(move.t, 0.999); },
  home: () => { auto = true; o.free?.(false); go('gracz'); },
  setQuality: (q) => { quality = q; resize(); },
  focus: (d) => { finish.uniforms.focus.value = d; },
  get quality() { return quality; }, get shot() { return shot; }, get still() { return still; },
  get director() { return director; }, get people() { return people; }, get crowd() { return crowd; }, get chips() { return chips; }, get gifts() { return gifts; },
  get shine() { return shine; }, get themes() { return themes; }, get rooms() { return rooms; }, get foyer() { return foyer; }
};
return api;
}
