import * as THREE from 'three';
import { open, mesh as unpack } from './unpack.js';
import { asset } from './files.js';

/** a packed model: { about, data } */
export async function load(file, manager) {
  const url = asset(file);
  manager?.itemStart(url);
  try {
    const r = await fetch(url);
    if (!r.ok) throw new Error('Not loaded: ' + url);
    return await open(await r.arrayBuffer());
  } catch (error) { manager?.itemError(url); throw error; } finally { manager?.itemEnd(url); }
}

const SIZE = { position: 3, normal: 3, color: 3, uv: 2, uv1: 2, skinIndex: 4, skinWeight: 4, cover: 1 };
/** a mesh of a packed model, ready to be drawn */
export function geometry(data, m, faces = []) {
  const g = new THREE.BufferGeometry(), parts = unpack(data, m), moves = [];
  const { index, shade } = parts;
  g.setIndex(new THREE.BufferAttribute(shade ? new index.constructor(index.length + shade.length) : index, 1));
  if (shade) { g.index.array.set(index); g.index.array.set(shade, index.length); g.setDrawRange(0, index.length); g.userData.shade = [index.length, shade.length]; }
  for (const [name, list] of Object.entries(parts)) {
    if (name === 'index' || name === 'shade') continue;
    if (name.startsWith('morph')) { const a = new THREE.BufferAttribute(list, 3); a.name = faces[+name.slice(5)]; moves.push(a); continue; }
    // weights are stored in 31 parts; the first bone gets what is missing, so that nothing shrinks
    if (name === 'skinWeight') for (let i = 0; i < list.length; i += 4) { for (let k = 1; k < 4; k += 1) list[i + k] = Math.round(list[i + k] * 255 / 31); list[i] = 255 - list[i + 1] - list[i + 2] - list[i + 3]; }
    g.setAttribute(name, new THREE.BufferAttribute(list, SIZE[name], name === 'skinWeight'));
  }
  if (moves.length) { g.morphAttributes.position = moves; g.morphTargetsRelative = true; }
  return g;
}

/** the shadow is drawn from the few triangles at the end of the list */
export function lightShadow(o) {
  const g = o.geometry, shade = g.userData.shade;
  o.castShadow = true;
  if (!shade) return o;
  o.onBeforeShadow = () => g.setDrawRange(...shade);
  o.onAfterShadow = () => g.setDrawRange(0, shade[0]);
  return o;
}

/** the bones of a figure; `rest` is the pose in which it sits */
export function skeleton(list) {
  const nodes = list.map((b) => {
    const o = b.bone === undefined ? new THREE.Object3D() : new THREE.Bone();
    o.name = b.name; o.position.fromArray(b.at); o.quaternion.fromArray(b.turn); if (b.size) o.scale.fromArray(b.size);
    if (b.rest) o.userData.rest = b.rest;
    if (b.moved) o.userData.moved = b.moved;
    return o;
  });
  const root = new THREE.Group(), bones = [], inverses = [];
  list.forEach((b, i) => { (nodes[b.up] || root).add(nodes[i]); if (b.bone !== undefined) { bones[b.bone] = nodes[i]; inverses[b.bone] = new THREE.Matrix4().fromArray(b.inverse); } });
  return { root, skeleton: new THREE.Skeleton(bones, inverses) };
}

export function skinned(g, material, bones, name) {
  const o = new THREE.SkinnedMesh(g, material);
  o.name = name;
  o.bind(bones, new THREE.Matrix4());
  return o;
}

/** pictures are unpacked outside the main thread, so that a newcomer does not stop the game */
export async function picture(file, { colour = false, repeat = false, manager } = {}) {
  const loader = new THREE.ImageBitmapLoader(manager);
  loader.setOptions({ premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
  const t = new THREE.Texture(await loader.loadAsync(asset(file)));
  t.colorSpace = colour ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.flipY = false;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.needsUpdate = true;
  return t;
}
export const surface = async (name, manager, parts = ['', '_n', '_r']) => {
  const [map, normalMap, roughnessMap = null] = await Promise.all(parts.map((p, i) => picture(name + p + '.webp', { colour: i === 0, manager })));
  return { map, normalMap, roughnessMap, normalScale: new THREE.Vector2(1, -1) }; // the pictures of the bumps have their green upwards
};

/** the light of the room, for reflections (pack/pictures.js): brightness from 2^-10 to 2^6 */
export async function light(file, manager) {
  const { image } = await picture(file, { manager }), c = document.createElement('canvas'), w = c.width = image.width, h = c.height = image.height, x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(image, 0, 0);
  image.close();
  const from = x.getImageData(0, 0, w, h).data, out = new Uint16Array(from.length), table = Uint16Array.from({ length: 256 }, (_, i) => THREE.DataUtils.toHalfFloat(i ? 2 ** (i / 255 * 16 - 10) : 0)), one = THREE.DataUtils.toHalfFloat(1);
  for (let i = 0; i < from.length; i += 1) out[i] = i % 4 === 3 ? one : table[from[i]];
  const t = new THREE.DataTexture(out, w, h, THREE.RGBAFormat, THREE.HalfFloatType);
  t.mapping = THREE.EquirectangularReflectionMapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; t.flipY = true; t.needsUpdate = true;
  return t;
}
