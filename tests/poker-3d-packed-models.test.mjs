import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { Writer, writeMesh, writeStrands } from '../poker/table3d/pack/write.js';
import { open, mesh, strands } from '../poker/table3d/src/unpack.js';

const assets = new URL('../poker/table3d/assets/', import.meta.url);
const random = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/** a bumpy sheet with holes, a loose piece and triangles in a mixed order */
function sheet(size, r) {
  const points = [], tri = [];
  for (let y = 0; y <= size; y += 1) for (let x = 0; x <= size; x += 1) points.push(x / size, r() * 0.05, y / size);
  for (let y = 0; y < size; y += 1) for (let x = 0; x < size; x += 1) {
    if (r() < 0.08) continue;
    const a = y * (size + 1) + x, b = a + 1, c = a + size + 1, d = c + 1;
    tri.push([a, c, b], [b, c, d]);
  }
  const n = points.length / 3;
  points.push(2, 0, 0, 3, 0, 0, 2, 0, 1);
  tri.push([n, n + 1, n + 2]);
  tri.sort(() => r() - 0.5);
  return { points, index: tri.flat() };
}
const triangles = (index, lists) => {
  const point = (i) => lists.map(([data, n]) => Array.from({ length: n }, (_, c) => Math.round(data[i * n + c] * 1000) + 0).join()).join('|'), out = [];
  for (let i = 0; i < index.length; i += 3) { const p = [0, 1, 2].map((k) => point(index[i + k])), first = p.indexOf([...p].sort()[0]); out.push([p[first], p[(first + 1) % 3], p[(first + 2) % 3]].join(' ')); }
  return out.sort();
};

test('a packed mesh comes back with the same triangles, places and bones', async () => {
  for (const size of [1, 7, 60]) {
    const r = random(size + 3), { points, index } = sheet(size, r), n = points.length / 3, w = new Writer();
    const grid = points.map((x) => Math.round(x * 1000) / 1000), bone = Uint8Array.from({ length: n * 4 }, () => r() * 40), move = Array.from({ length: n * 3 }, () => (r() < 0.8 ? 0 : Math.round(r() * 900 - 450) / 1000));
    const about = { m: writeMesh(w, index, n, [{ name: 'position', n: 3, data: grid, bits: 16, kind: 'range' }, { name: 'skinIndex', n: 4, data: bone, kind: 'byte', flat: true }, { name: 'morph0', n: 3, data: move, bits: 8, kind: 'step', size: 0.001 }]) };
    const back = await open(w.file(about)), m = mesh(back.data, back.about.m);
    assert.deepEqual(triangles(m.index, [[m.position, 3], [m.skinIndex, 4], [m.morph0, 3]]), triangles(index, [[grid, 3], [bone, 4], [move, 3]]));
  }
});

test('strands of hair come back within half a step', async () => {
  const r = random(5), count = 50, points = 7, list = (k) => Array.from({ length: count * points * 3 }, () => (r() - 0.5) * k), w = new Writer();
  const hair = { count, points, place: list(0.3), normal: list(2), side: list(2), wide: new Uint8Array(count).fill(40), tone: new Uint8Array(count).map((_, i) => i), level: new Uint8Array(count).fill(1) };
  const { about, data } = await open(w.file({ h: writeStrands(w, hair, { step: 1e-4, top: 24 }) })), back = strands(data, about.h);
  assert.deepEqual([back.count, back.points, [...back.tone]], [count, points, [...hair.tone]]);
  hair.place.forEach((x, i) => assert.ok(Math.abs(x - back.place[i]) < 6e-5));
  hair.side.forEach((x, i) => assert.ok(Math.abs(x - back.side[i]) < 0.022));
});

test('every shipped figure opens and has all its parts', async () => {
  const names = (await readdir(new URL('crew/', assets))).filter((f) => f.endsWith('.p3d'));
  assert.equal(names.length, 11);
  for (const f of names) {
    const { about, data } = await open(await readFile(new URL('crew/' + f, assets))), body = mesh(data, about.meshes.body), joints = about.bones.filter((b) => b.bone !== undefined).length;
    assert.ok(body.skinIndex.every((k) => k < joints), f);
    assert.ok(about.bones.some((b) => b.name === 'handL') && about.bones.some((b) => b.name === 'head'), f);
    if (f === 'own.p3d') { assert.equal(about.meshes.head, undefined, 'your own body has no head in front of the camera'); continue; }
    const head = mesh(data, about.meshes.head);
    assert.equal(Object.keys(head).filter((k) => k.startsWith('morph')).length, about.faces.length, f);
    assert.ok(head.morph0.some((x) => x) && head.cover.some((x) => x > 0.5), f);
    const hair = strands(data, about.hair);
    assert.ok(hair.count > 1000 && hair.place.every((x) => Math.abs(x) < 0.4), f);
  }
});

test('the first download for a full table stays below 10 MB', async () => {
  const files = JSON.parse(await readFile(new URL('../files.json', assets), 'utf8')), size = (l) => l.reduce((n, f) => n + f.bytes, 0);
  const guests = Object.values(files.crew).map(size).sort((a, b) => b - a).slice(0, 5);
  assert.ok(size(files.core) + guests.reduce((a, b) => a + b, 0) < 10e6);
});
