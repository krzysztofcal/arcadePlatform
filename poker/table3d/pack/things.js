import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptSimplifier } from 'three/addons/libs/meshopt_simplifier.module.js';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { Writer, writeMesh } from './write.js';
import { readModel, fewer, floats, tidy, bones, shadow } from './people.js';

const KIND = { position: { bits: 14, kind: 'range', even: true }, normal: { bits: 8, kind: 'oct' }, uv: { bits: 14, kind: 'range' }, uv1: { bits: 12, kind: 'range' } };
/** a mesh without a skeleton; `o`: { drop: names of numbers nobody needs, to: triangles, error, bits } */
function still(w, g, o = {}) {
  let plain = new THREE.BufferGeometry();
  for (const [n, a] of Object.entries(g.attributes)) if (!(o.drop || []).includes(n)) plain.setAttribute(n, new THREE.BufferAttribute(floats(a), a.itemSize));
  plain.setIndex([...g.index.array]);
  plain = mergeVertices(plain, 1e-5);
  const at = plain.attributes, n = at.position.count, names = Object.keys(at), was = g.index.count / 3;
  let index = plain.index.array, missed = 0;
  if (o.to) ({ index, missed } = fewer(index, at.position.array, names.filter((x) => x !== 'position').map((x) => ({ n: at[x].itemSize, data: at[x].array, weight: { normal: o.normal ?? 0.3, uv: 0.15, uv1: 0.5 }[x] })), was * o.to, o.error ?? 0.004));
  const m = writeMesh(w, index, n, names.map((x) => ({ name: x, n: at[x].itemSize, data: at[x].array, ...KIND[x] })));
  return [m, `${was | 0}->${m.t} tri, ${g.attributes.position.count}->${m.v} v, error ${missed.toFixed(5)}`];
}

export async function room(source) {
  await MeshoptSimplifier.ready;
  const b = await readFile(join(source, 'scene.glb')), { scene } = await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), ''), w = new Writer(), about = { parts: [] }, report = {};
  const how = { wall: { drop: ['normal'], to: 0.45, error: 0.002 }, floor: { drop: ['normal'] }, bulb: { drop: ['normal'], to: 0.3, error: 0.01 }, shade: { to: 0.8 }, brass: { to: 0.6 }, lampin: { to: 0.5 }, wood: { to: 0.6 }, leather: { to: 0.45 }, thread: { to: 0.5 }, felt: { to: 0.3, error: 0.001 }, line: { to: 0.6 }, dark: {} };
  scene.updateMatrixWorld(true);
  for (const group of scene.children) group.traverse((o) => {
    if (!o.isMesh) return;
    const [m, said] = still(w, o.geometry, how[o.material.name]);
    about.parts.push({ group: group.name, kind: o.material.name, at: group.position.toArray(), size: group.scale.x, m });
    report[o.material.name] = said;
  });
  return { bytes: w.file(about), report };
}

export async function cake(source) {
  const { scene } = await readModel(join(source, 'gifts'), 'cake.gltf'), w = new Writer(), about = {}, report = {};
  scene.traverse((o) => { if (o.isMesh) [about.m, report.cake] = still(w, o.geometry, { to: 0.16, error: 0.03 }); });
  return { bytes: w.file(about), report };
}

export async function hand(source, name) {
  const { scene } = await readModel(join(source, 'hands'), name + '.gltf'), w = new Writer(), about = { hand: JSON.parse(await readFile(join(source, 'hands', name + '.json'), 'utf8')) }, report = {};
  let mesh = null;
  scene.traverse((o) => { if (o.isSkinnedMesh) mesh = o; });
  const g = mesh.geometry, n = g.attributes.position.count, position = floats(g.attributes.position), normal = floats(g.attributes.normal), uv = floats(g.attributes.uv), [j, k] = tidy(g.attributes.skinIndex, g.attributes.skinWeight, n);
  about.bones = bones(scene, [mesh], []);
  about.m = writeMesh(w, g.index.array, n, [{ name: 'position', n: 3, data: position, bits: 13, kind: 'range', even: true }, { name: 'normal', n: 3, data: normal, bits: 8, kind: 'oct' }, { name: 'uv', n: 2, data: uv, bits: 12, kind: 'range' }, { name: 'skinIndex', n: 4, data: j, kind: 'byte', flat: true }, { name: 'skinWeight', n: 4, data: k, kind: 'byte', flat: true }], shadow(g.index.array, position, 450));
  report.hand = `${about.m.t} tri, shadow ${about.m.shade}`;
  return { bytes: w.file(about), report };
}
