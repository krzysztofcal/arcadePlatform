// What is done once to the scanned figures before they are packed: hands cut off, slim wrists, clothes mended, scalp pushed in.
import * as THREE from 'three';

/** your own camera sits where your neck would be, so the neck is left out */
export function withoutNeck(mesh) {
  const g = mesh.geometry = mesh.geometry.clone(), k = mesh.skeleton.bones.findIndex((b) => b.name === 'head'), si = g.attributes.skinIndex, sw = g.attributes.skinWeight, idx = [...g.index.array], out = [];
  const tied = (i) => { let w = 0; for (let c = 0; c < 4; c += 1) if (si.getComponent(i, c) === k) w += sw.getComponent(i, c); return w > 0.12; };
  for (let i = 0; i < idx.length; i += 3) if (!tied(idx[i]) && !tied(idx[i + 1]) && !tied(idx[i + 2])) out.push(idx[i], idx[i + 1], idx[i + 2]);
  g.setIndex(out);
}

/** the end of the forearm or sleeve is brought onto the axis of the hand and made slim enough for the cuff; `half` is its new half width */
export function fineWrists(mesh, half, wide, long = 0.13) {
  const g = mesh.geometry, bones = mesh.skeleton.bones.map((b) => b.name), si = g.attributes.skinIndex = g.attributes.skinIndex.clone(), sw = g.attributes.skinWeight, pos = g.attributes.position = g.attributes.position.clone(), v = new THREE.Vector3();
  for (const s of ['L', 'R']) {
    const inv = mesh.skeleton.boneInverses[bones.indexOf('hand' + s)], back = inv.clone().invert(), mine = [], loose = bones.indexOf('hand' + s), arm = bones.indexOf('lower' + s);
    const axis = v.setFromMatrixPosition(mesh.skeleton.boneInverses[bones.indexOf('lower' + s)].clone().invert()).applyMatrix4(inv).clone().normalize();
    for (let i = 0; i < pos.count; i += 1) {
      let w = 0;
      for (let k = 0; k < 4; k += 1) if (si.getComponent(i, k) === loose || si.getComponent(i, k) === arm) w += sw.getComponent(i, k);
      const p = v.fromBufferAttribute(pos, i).applyMatrix4(inv).clone(), d = p.dot(axis);
      const near = p.lengthSq() - d * d < wide * wide; // stray points elsewhere on the body stay as they are
      if (w > 0.5 && near && d > 0 && d < 0.06) for (let k = 0; k < 4; k += 1) if (si.getComponent(i, k) === loose) si.setComponent(i, k, arm); // the stump follows the forearm alone
      if (w > 0.5 && near && d > -0.03 && d < long) mine.push([i, p.addScaledVector(axis, -d), d]);
    }
    const box = new THREE.Box3();
    for (const [, p, d] of mine) if (d > 0.034 && d < 0.055) box.expandByPoint(p);
    const mid = box.getCenter(new THREE.Vector3());
    mid.addScaledVector(axis, -mid.dot(axis));
    const size = box.getSize(new THREE.Vector3()), slim = Math.min(1, (2 * half) / Math.max(size.x, size.z));
    for (const [i, p, d] of mine) {
      const x = Math.min(1, Math.max(0, 1 - d / long)), k = x * x * (3 - 2 * x);
      p.addScaledVector(mid, -k).multiplyScalar(1 - (1 - slim) * k);
      const most = half * 1.05 + Math.max(0, d - 0.042) * 1.2; // the root of a thumb stays inside the cuff
      if (d < 0.07 && p.length() > most) p.setLength(most);
      p.addScaledVector(axis, d).applyMatrix4(back);
      pos.setXYZ(i, p.x, p.y, p.z);
    }
  }
}

/** cuts the body's own hands off with a clean edge at the wrist, `end` metres along the hand */
export function withoutHands(mesh, end) {
  const g = mesh.geometry, bones = mesh.skeleton.bones.map((b) => b.name), names = Object.keys(g.attributes), sizes = names.map((n) => g.attributes[n].itemSize), idx = g.index.array;
  const out = names.map(() => []), v = new THREE.Vector3(), si = g.attributes.skinIndex, sw = g.attributes.skinWeight, keep = new Float32Array(si.count).fill(1), index = [];
  const sides = ['L', 'R'].map((s) => ({ back: mesh.skeleton.boneInverses[bones.indexOf('hand' + s)], arm: bones.map((n) => new RegExp('^(lower|hand|thumb.|f..)' + s + '$').test(n)), finger: bones.map((n) => new RegExp('^(thumb.|f..)' + s + '$').test(n)) }));
  for (let i = 0; i < si.count; i += 1) {
    names.forEach((n, k) => { for (let c = 0; c < sizes[k]; c += 1) out[k].push(g.attributes[n].getComponent(i, c)); });
    for (const s of sides) {
      let w = 0, fingers = 0;
      for (let k = 0; k < 4; k += 1) { const n = si.getComponent(i, k), x = sw.getComponent(i, k); if (s.arm[n]) w += x; if (s.finger[n]) fingers += x; }
      if (w > 0.5) keep[i] = end - v.fromBufferAttribute(g.attributes.position, i).applyMatrix4(s.back).y;
      if (fingers > 0.2) keep[i] = Math.min(keep[i], -0.004); // also a thumb that points backwards
    }
  }
  const made = new Map();
  const between = (a, b) => {
    const key = a < b ? a * 1e6 + b : b * 1e6 + a;
    if (made.has(key)) return made.get(key);
    const t = keep[a] / (keep[a] - keep[b]), id = out[0].length / sizes[0];
    names.forEach((n, k) => { for (let c = 0; c < sizes[k]; c += 1) { const x = out[k][a * sizes[k] + c]; out[k].push(/^skin/.test(n) ? x : x + (out[k][b * sizes[k] + c] - x) * t); } });
    made.set(key, id);
    return id;
  };
  for (let i = 0; i < idx.length; i += 3) {
    const t = [idx[i], idx[i + 1], idx[i + 2]], poly = [];
    t.forEach((a, k) => { const b = t[(k + 1) % 3]; if (keep[a] > 0) poly.push(a); if (keep[a] > 0 !== keep[b] > 0) poly.push(keep[a] > 0 ? between(a, b) : between(b, a)); });
    for (let k = 2; k < poly.length; k += 1) index.push(poly[0], poly[k - 1], poly[k]);
  }
  mesh.geometry = new THREE.BufferGeometry();
  names.forEach((n, k) => mesh.geometry.setAttribute(n, new THREE.BufferAttribute(n === 'skinIndex' ? new Uint16Array(out[k]) : new Float32Array(out[k]), sizes[k])));
  mesh.geometry.setIndex(index);
}

/** takes away loose crumbs around the collar and closes holes in the clothes with a lining (`recipe/hair/mend.mjs`) */
export function mend(head, body, file) {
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
  g.addGroup(0, faces - own, 0); g.addGroup(faces - own, own, 1);
  return { geometry: g };
}

/** the scanned lump of hair becomes a cushion a little further in; the answer is how much of each point is hair */
export function pushScalp(head, file) {
  const data = new DataView(file), n = data.getUint32(0, true), g = head.geometry = head.geometry.clone(), from = g.attributes.position, nor = g.attributes.normal, pos = new THREE.BufferAttribute(new Float32Array(from.count * 3), 3), cover = new Float32Array(n), v = new THREE.Vector3(), w = new THREE.Vector3();
  if (n !== from.count) throw new Error('The hair belongs to another head');
  for (let i = 0; i < n; i += 1) {
    cover[i] = data.getUint8(8 + i) / 255;
    v.fromBufferAttribute(from, i).addScaledVector(w.fromBufferAttribute(nor, i), data.getInt8(8 + n + i) / 10000);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  g.setAttribute('position', pos);
  return cover;
}
