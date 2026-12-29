import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptSimplifier } from 'three/addons/libs/meshopt_simplifier.module.js';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { Writer, writeMesh, writeStrands } from './write.js';
import { withoutNeck, fineWrists, withoutHands, mend, pushScalp } from './figures.js';

const FACES = ['blink', 'smile', 'frown', 'browUp', 'talk'];
export async function readModel(dir, file) {
  const text = JSON.parse(await readFile(join(dir, file), 'utf8'));
  const bin = await readFile(join(dir, text.buffers[0].uri));
  text.buffers[0].uri = 'data:application/octet-stream;base64,' + bin.toString('base64');
  for (const m of text.materials || []) { delete m.normalTexture; delete m.pbrMetallicRoughness; }
  delete text.textures; delete text.images; delete text.samplers;
  text.extensionsUsed = (text.extensionsUsed || []).filter((e) => e !== 'EXT_texture_webp');
  text.extensionsRequired = (text.extensionsRequired || []).filter((e) => e !== 'EXT_texture_webp');
  return new GLTFLoader().parseAsync(JSON.stringify(text), '');
}
export const floats = (a) => { const out = new Float32Array(a.count * a.itemSize); for (let i = 0; i < a.count; i += 1) for (let k = 0; k < a.itemSize; k += 1) out[i * a.itemSize + k] = a.getComponent(i, k); return out; };

/** fewer triangles where nobody sees the difference; faces keep what moves them */
export function fewer(index, position, extra, target, error = 0.02, lock = null) {
  const count = position.length / 3, width = extra.reduce((n, e) => n + e.n, 0), list = new Float32Array(count * Math.max(1, width)), weights = [];
  let at = 0;
  for (const e of extra) { for (let k = 0; k < e.n; k += 1) weights.push(e.weight); for (let i = 0; i < count; i += 1) for (let k = 0; k < e.n; k += 1) list[i * width + at + k] = e.data[i * e.n + k]; at += e.n; }
  const [out, missed] = MeshoptSimplifier.simplifyWithAttributes(new Uint32Array(index), position, 3, list, width, weights, lock, Math.min(index.length, Math.round(target) * 3), error, []);
  return { index: out, missed };
}

const SHADE = { body: 1500, head: 1200 };
/** the same shape with far fewer triangles; what it misses (`error`: part of the size) is hidden by the softness of the shadow */
export const shadow = (index, position, target) => {
  const from = new Uint32Array(index), out = MeshoptSimplifier.simplify(from, position, 3, target * 3, 0.015, ['Permissive', 'Prune'])[0];
  return out.length <= target * 4.5 ? out : MeshoptSimplifier.simplifySloppy(from, position, 3, null, target * 3, 0.03)[0];
};

/** four bones per point, heaviest first, 5 bits each: nobody sees more */
export function tidy(si, sw, n) {
  const j = new Uint8Array(n * 4), w = new Uint8Array(n * 4);
  for (let i = 0; i < n; i += 1) {
    const l = [0, 1, 2, 3].map((k) => [si.getComponent(i, k), sw.getComponent(i, k)]).filter((x) => x[1] > 0.02).sort((a, b) => b[1] - a[1]), sum = l.reduce((s, x) => s + x[1], 0) || 1;
    let left = 31;
    l.forEach((x, k) => { const v = k ? Math.min(left, Math.round(x[1] / sum * 31)) : 0; if (k) { w[i * 4 + k] = v; left -= v; } j[i * 4 + k] = x[0]; });
    w[i * 4] = left;
    for (let k = Math.max(1, l.length); k < 4; k += 1) j[i * 4 + k] = 0;
    for (let k = 1; k < 4; k += 1) if (!w[i * 4 + k]) j[i * 4 + k] = 0;
  }
  return [j, w];
}

export function bones(scene, meshes, clips) {
  const body = meshes[0], joints = body.skeleton.bones, list = [];
  scene.updateMatrixWorld(true);
  const mixer = new THREE.AnimationMixer(scene), first = new Map();
  scene.traverse((o) => { if (!o.isMesh) first.set(o, [o.position.clone(), o.quaternion.clone(), o.scale.clone()]); });
  for (const c of clips) mixer.clipAction(c).play();
  mixer.setTime(0);
  const all = [...first.keys()], round = (v) => v.toArray().map((x) => +x.toFixed(6));
  for (const o of all) {
    const [p, q, s] = first.get(o), b = { name: o.name, up: all.indexOf(o.parent), at: round(p), turn: round(q) };
    if (s.distanceTo(new THREE.Vector3(1, 1, 1)) > 1e-5) b.size = round(s);
    if (o.quaternion.angleTo(q) > 1e-5) b.rest = round(o.quaternion);
    if (o.position.distanceTo(p) > 1e-5 || o.scale.distanceTo(s) > 1e-5) b.moved = [round(o.position), round(o.scale)];
    if (o.isBone) { b.bone = joints.indexOf(o); if (b.bone < 0) throw new Error('A bone without a skin: ' + o.name); b.inverse = body.skeleton.boneInverses[b.bone].toArray().map((x) => +x.toPrecision(8)); }
    list.push(b);
  }
  return list;
}

/** o: { source, name, own (your own body: no head), head, body (triangles) } */
export async function person({ source, name, own = false, head: headTo, body: bodyTo, hairKeep = 1 }) {
  await MeshoptSimplifier.ready;
  const crew = join(source, 'crew'), model = await readModel(crew, name + '.gltf'), file = (k, needed) => readFile(join(crew, name + '_' + k + '.bin')).then((b) => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)).catch((error) => { if (needed || error.code !== 'ENOENT') throw error; return null; });
  const all = [];
  model.scene.traverse((o) => { if (o.isMesh) all.push(o); });
  const head = all.find((o) => o.morphTargetInfluences), body = all.find((o) => !o.morphTargetInfluences);
  const hair = own ? null : await file('hair', true), mending = await file('mend');
  const lining = own ? null : mend(head, body, mending);
  fineWrists(body, name === 'vegas' ? 0.0215 : 0.0255, name === 'vegas' ? 0.05 : 0.08);
  withoutHands(body, -0.022);
  if (own) withoutNeck(body);
  const w = new Writer(), about = { name, bones: bones(model.scene, [body], model.animations), meshes: {} }, report = {};

  // everything lives in the space of the body, so that one skeleton is enough
  const same = new THREE.Matrix4().copy(body.skeleton.boneInverses[0]).invert().multiply(head.skeleton.boneInverses[0]);
  head.skeleton.boneInverses.forEach((m, i) => { const x = new THREE.Matrix4().copy(body.skeleton.boneInverses[i]).invert().multiply(m); if (x.elements.some((e, k) => Math.abs(e - same.elements[k]) > 2e-3) || head.skeleton.bones[i] !== body.skeleton.bones[i]) throw new Error('The head has another skeleton: ' + name); });

  const save = (id, g, target, extra = [], quality = {}) => {
    const position = floats(g.attributes.position), n = g.attributes.position.count, normal = floats(g.attributes.normal), uv = g.attributes.uv && floats(g.attributes.uv), box = new THREE.Box3().setFromBufferAttribute(new THREE.BufferAttribute(position, 3)), size = Math.max(...box.getSize(new THREE.Vector3()).toArray());
    const soft = [{ n: 3, data: normal, weight: quality.normal ?? 0.35 }, ...(uv ? [{ n: 2, data: uv, weight: quality.uv ?? 0.6 }] : []), ...extra.map((e) => ({ n: e.n, weight: e.weight, data: e.scale ? e.data.map((x) => x / size) : e.data }))];
    const { index, missed } = target ? fewer(g.index.array, position, soft, target, quality.error ?? 0.05) : { index: g.index.array, missed: 0 };
    const [j, k] = tidy(g.attributes.skinIndex, g.attributes.skinWeight, n), before = w.length, shade = own ? null : shadow(index, position, SHADE[id]);
    about.meshes[id] = writeMesh(w, index, n, [
      { name: 'position', n: 3, data: position, bits: quality.bits ?? 13, kind: 'range', even: true }, { name: 'normal', n: 3, data: normal, bits: 7, kind: 'oct' },
      ...(uv ? [{ name: 'uv', n: 2, data: uv, bits: 12, kind: 'range' }] : []), { name: 'skinIndex', n: 4, data: j, kind: 'byte', flat: true }, { name: 'skinWeight', n: 4, data: k, kind: 'byte', flat: true },
      ...extra.map((e) => ({ name: e.name, n: e.n, data: e.data, bits: e.bits, kind: e.kind, size: e.step }))
    ], shade);
    report[id] = `${g.index.count / 3 | 0}->${about.meshes[id].t} tri, ${n}->${about.meshes[id].v} v, shadow ${about.meshes[id].shade || 0}, error ${missed.toFixed(4)}, raw ${(w.length - before) >> 10} KB`;
  };
  save('body', body.geometry, bodyTo);
  if (!own) {
    const cover = hair ? pushScalp(head, hair) : null, g = head.geometry;
    const faces = FACES.map((f) => { const k = head.morphTargetDictionary[f]; if (k === undefined) throw new Error('No ' + f); return floats(g.morphAttributes.position[k]); });
    const at = new THREE.Vector3(), turn = new THREE.Matrix3().getNormalMatrix(same), linear = new THREE.Matrix3().setFromMatrix4(same), p = new THREE.BufferAttribute(floats(g.attributes.position), 3), nn = new THREE.BufferAttribute(floats(g.attributes.normal), 3);
    p.applyMatrix4(same); for (let i = 0; i < nn.count; i += 1) { at.fromBufferAttribute(nn, i).applyMatrix3(turn).normalize(); nn.setXYZ(i, at.x, at.y, at.z); }
    for (const f of faces) for (let i = 0; i < f.length; i += 3) at.fromArray(f, i).applyMatrix3(linear).toArray(f, i);
    g.setAttribute('position', p); g.setAttribute('normal', nn);
    const span = new THREE.Box3().setFromBufferAttribute(p).getSize(new THREE.Vector3()).y;
    save('head', g, headTo, [...faces.map((data, i) => ({ name: 'morph' + i, n: 3, data, weight: 1.5, scale: true, kind: 'step', bits: 8, step: +(span / 3000).toPrecision(4) })), ...(cover ? [{ name: 'cover', n: 1, data: cover, weight: 0.15, kind: 'range', bits: 5 }] : [])]);
    about.faces = FACES;
    if (lining) {
      const lg = lining.geometry, n = lg.attributes.position.count, [j, k] = tidy(lg.attributes.skinIndex, lg.attributes.skinWeight, n);
      about.lining = lg.groups.map((q, i) => writeMesh(w, lg.index.array.slice(q.start, q.start + q.count), n, [{ name: 'position', n: 3, data: floats(lg.attributes.position), bits: 12, kind: 'range', even: true }, { name: 'normal', n: 3, data: floats(lg.attributes.normal), bits: 6, kind: 'oct' }, { name: 'color', n: 3, data: floats(lg.attributes.color), bits: 7, kind: 'range' }, { name: 'skinIndex', n: 4, data: j, kind: 'byte', flat: true }, { name: 'skinWeight', n: 4, data: k, kind: 'byte', flat: true }]));
      report.lining = about.lining.map((m) => m.t + ' tri').join(', ');
    }
    if (hair) { const s = readStrands(hair, hairKeep); const before = w.length; about.hair = writeStrands(w, s, { step: 1e-4, top: 24 }); report.hair = `${s.all}->${s.count} strands, raw ${(w.length - before) >> 10} KB`; }
  }
  return { bytes: w.file(about), report };
}

const POINTS = 7;
/** the strands of `<name>_hair.bin`, neighbours one after the other */
function readStrands(file, keep) {
  const data = new DataView(file), n = data.getUint32(0, true), all = data.getUint32(4, true), list = [];
  let o = 8 + n * 2;
  for (let k = 0; k < all; k += 1) {
    const s = { place: [], normal: [], side: [] };
    for (let i = 0; i < POINTS; i += 1) { for (const b of [0, 2, 4]) s.place.push(data.getInt16(o + b, true) / 100000); for (const b of [6, 7, 8]) s.normal.push(data.getInt8(o + b) / 127); for (const b of [9, 10, 11]) s.side.push(data.getInt8(o + b) / 127); o += 12; }
    s.wide = data.getUint8(o); s.tone = data.getUint8(o + 1); s.level = data.getUint8(o + 2); o += 4;
    list.push(s);
  }
  const code = (s) => { let c = 0; const q = s.place.slice(0, 3).map((x) => Math.round((x + 0.35) / 0.7 * 255)); for (let b = 7; b >= 0; b -= 1) for (const x of q) c = c * 2 + ((x >> b) & 1); return c + s.level * 2 ** 24; };
  const kept = list.filter((_, i) => keep >= 1 || Math.floor((i + 1) * keep) > Math.floor(i * keep)).map((s) => [code(s), s]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  return { all, count: kept.length, points: POINTS, ...Object.fromEntries(['place', 'normal', 'side'].map((k) => [k, kept.flatMap((s) => s[k])])), ...Object.fromEntries(['wide', 'tone', 'level'].map((k) => [k, Uint8Array.from(kept, (s) => k === 'wide' ? Math.min(255, Math.round(s.wide / Math.min(1, keep))) : s[k])])) };
}
