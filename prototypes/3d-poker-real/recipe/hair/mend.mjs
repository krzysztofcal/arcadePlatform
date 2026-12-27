// Mends collars: node mend.mjs [name ...] writes assets/crew/<name>_mend.bin
// Loose crumbs of the scan and leftovers of the old neck are taken away; holes in the clothes get a lining a little below the cloth.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readHead } from './head.mjs';

const crew = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../../../poker/table3d/assets/crew');
/** parts of the body that belong to the old neck (p place in the space of the head bone, c colour) */
const NECK = { grandma: (p, c) => p[1] > -0.1 && Math.abs(p[0]) < 0.085 && c[0] > c[1] + 0.03 && (c[0] + c[1] + c[2]) / 3 > 0.2 };
/** dark spikes of the jacket that were scanned together with the head */
const SPIKE = { red: (p, c) => p[1] < 0.012 && p[2] > 0.03 && (c[0] + c[1] + c[2]) / 3 < 0.22 };
const BARE = ['vegas']; // no collar, no lining
const at = (a, i) => [a[i * 3], a[i * 3 + 1], a[i * 3 + 2]];

/** small loose pieces around the collar */
function crumbs(m, low, high) {
  const same = new Map(), id = new Int32Array(m.n);
  for (let i = 0; i < m.n; i += 1) { const k = at(m.pos, i).map((v) => Math.round(v * 20000)).join(); if (!same.has(k)) same.set(k, i); id[i] = same.get(k); }
  const up = Int32Array.from({ length: m.n }, (_, i) => i), top = (i) => { while (up[i] !== i) { up[i] = up[up[i]]; i = up[i]; } return i; };
  for (let t = 0; t < m.index.length; t += 3) { const a = top(id[m.index[t]]); up[top(id[m.index[t + 1]])] = a; up[top(id[m.index[t + 2]])] = a; }
  const size = new Map(), gone = new Set();
  for (let t = 0; t < m.index.length; t += 3) { const a = top(id[m.index[t]]); size.set(a, (size.get(a) || 0) + 1); }
  for (let t = 0; t < m.index.length; t += 3) { const y = m.pos[m.index[t] * 3 + 1]; if (y > low && y < high && size.get(top(id[m.index[t]])) < 150) gone.add(t / 3); }
  return gone;
}

const A = 180, B = 66, STEP = Math.PI / 90, UP = Math.PI / 120, LOW = -0.36; // cells around and upwards, seen from inside the chest
function lining(b, gone, mid) {
  const r = new Float32Array(A * B), col = Array.from({ length: A * B }, () => [0, 0, 0]), hit = new Uint8Array(A * B), im = b.image;
  for (let t = 0; t < b.index.length; t += 3) {
    if (gone.has(t / 3)) continue;
    const I = [b.index[t], b.index[t + 1], b.index[t + 2]], p = I.map((i) => at(b.pos, i)); if (p[0][1] < -0.32) continue;
    const n = Math.min(40, Math.ceil(Math.max(Math.hypot(...p[0].map((v, c) => v - p[1][c])), Math.hypot(...p[0].map((v, c) => v - p[2][c]))) / 0.0015) + 1);
    for (let x = 0; x <= n; x += 1) for (let y = 0; y <= n - x; y += 1) {
      const w = [1 - (x + y) / n, x / n, y / n], q = [0, 1, 2].map((c) => w[0] * p[0][c] + w[1] * p[1][c] + w[2] * p[2][c] - mid[c]), l = Math.hypot(...q), a = Math.floor((Math.atan2(q[0], q[2]) + Math.PI) / STEP) % A, e = Math.floor((Math.asin(q[1] / l) - LOW) / UP);
      if (e < 0 || e >= B) continue;
      const k = e * A + a; if (hit[k] && r[k] >= l) continue;
      const u = I.reduce((s, i, j) => s + w[j] * b.uv[i * 2], 0), v = I.reduce((s, i, j) => s + w[j] * b.uv[i * 2 + 1], 0), o = (Math.min(im.height - 1, Math.max(0, Math.floor(v * im.height))) * im.width + Math.min(im.width - 1, Math.max(0, Math.floor(u * im.width)))) * im.channels;
      hit[k] = 1; r[k] = l; col[k] = [0, 1, 2].map((c) => im.data[o + c] / 255);
    }
  }
  // which gaps are holes: whatever a wide brush cannot reach from outside
  const grown = (src, wa, wb, any, edge) => { const f = (s, da, db, w) => { const out = new Uint8Array(A * B); for (let e = 0; e < B; e += 1) for (let a = 0; a < A; a += 1) { let v = any ? 0 : 1; for (let d = -w; d <= w; d += 1) { const y = e + d * db, x = (a + d * da + A) % A, s_ = y < 0 ? 1 : y >= B ? edge : s[y * A + x]; v = any ? v | s_ : v & s_; } out[e * A + a] = v; } return out; }; return f(f(src, 1, 0, wa), 0, 1, wb); };
  const whole = grown(grown(hit, 15, 6, true, 0), 15, 6, false, 0), hole = new Uint8Array(A * B);
  for (let k = 0; k < A * B; k += 1) hole[k] = whole[k] && !hit[k] ? 1 : 0;
  const patch = grown(hole, 3, 3, true, 0);
  // the shape and colour of the holes come from what lies around them
  let now = r.slice(), tint = col.map((c) => c.slice()); const known = Uint8Array.from(hit);
  for (let round = 0; round < 260; round += 1) {
    const next = now.slice(), paint = tint.slice(), fresh = [];
    for (let e = 0; e < B; e += 1) for (let a = 0; a < A; a += 1) {
      const k = e * A + a; if (hit[k] || !patch[k]) continue;
      let s = 0, n = 0; const c = [0, 0, 0];
      for (const [da, de] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const y = e + de; if (y < 0 || y >= B) continue; const j = y * A + (a + da + A) % A; if (!known[j]) continue; s += now[j]; n += 1; for (let i = 0; i < 3; i += 1) c[i] += tint[j][i]; }
      if (n) { next[k] = s / n; paint[k] = c.map((v) => v / n); fresh.push(k); }
    }
    for (const k of fresh) known[k] = 1; now = next; tint = paint;
  }
  const id = new Map(), points = [], faces = [], find = (p) => { let best = 0, d = 9; for (let i = 0; i < b.n; i += 1) { const q = (b.pos[i * 3] - p[0]) ** 2 + (b.pos[i * 3 + 1] - p[1]) ** 2 + (b.pos[i * 3 + 2] - p[2]) ** 2; if (q < d) { d = q; best = i; } } return best; };
  const point = (a, e) => {
    const k = e * A + a; if (id.has(k)) return id.get(k);
    const t = (a + 0.5) * STEP - Math.PI, f = (e + 0.5) * UP + LOW, l = now[k] - (hit[k] ? 0.004 : 0.0015), p = [mid[0] + Math.sin(t) * Math.cos(f) * l, mid[1] + Math.sin(f) * l, mid[2] + Math.cos(t) * Math.cos(f) * l], near = find(p);
    id.set(k, points.length); points.push({ p, near, c: tint[k] }); return points.length - 1;
  };
  for (let e = 0; e < B - 1; e += 1) for (let a = 0; a < A; a += 1) {
    const q = [[a, e], [(a + 1) % A, e], [(a + 1) % A, e + 1], [a, e + 1]], ks = q.map(([x, y]) => y * A + x);
    if (!ks.every((k) => patch[k] && known[k]) || Math.max(...ks.map((k) => now[k])) - Math.min(...ks.map((k) => now[k])) > 0.04) continue;
    const [w, x, y, z] = q.map((c) => point(...c)); faces.push(w, x, y, w, y, z);
  }
  return { points, faces, holes: hole.reduce((a, b_) => a + b_, 0) };
}

/**
 * The scans of head and body each brought a thin shell of the neck with torn edges, and the two slid over each other. One smooth neck takes their place:
 * its top goes with the head, its bottom with the chest. z: middle of the neck, low and high: its ends, shirt: skin above this height belongs to the neck
 */
const WHOLE = { red: { z: 0.035, low: -0.062, high: 0.034, shirt: -0.05, wide: 0.05, top: [0.665, 0.51, 0.425], bottom: [0.62, 0.47, 0.395] } };
const skin = (c) => { const l = (c[0] + c[1] + c[2]) / 3, d = c[0] - c[2]; return l > 0.4 && d > 0.09 && d < 0.42 && c[0] > c[1]; };
const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
function neck(h, b, offHead, offBody, w, points, faces) {
  const N = 64, turn = (p) => Math.atan2(p[0], p[2] - w.z), far = (p) => Math.hypot(p[0], p[2] - w.z);
  // radius around the neck, from a band of one of the scans; gaps take the usual width, then everything is smoothed
  const ring = (m, y0, y1, r0, r1) => {
    const all = Array.from({ length: N }, () => []);
    for (let i = 0; i < m.n; i += 1) { const p = at(m.pos, i), d = far(p); if (p[1] > y0 && p[1] < y1 && d > r0 && d < r1 && skin(at(m.col, i))) all[Math.floor((turn(p) / 6.2832 + 1) * N) % N].push(d); }
    let v = all.map((q) => (q.length ? q.sort((a, c) => a - c)[q.length >> 1] : w.wide));
    for (let k = 0; k < 10; k += 1) v = v.map((x, i) => (v[(i + N - 1) % N] + 2 * x + v[(i + 1) % N]) / 4);
    return v;
  };
  const body = ring(b, -0.045, -0.012, 0.04, 0.062), jaws = [0.002, 0.012, 0.022].map((y) => ring(h, y - 0.006, y + 0.006, 0.055, 0.1)), rows = 34, first = points.length;
  let chest = 0, best = 9; for (let i = 0; i < b.n; i += 1) { const p = at(b.pos, i), d = Math.hypot(p[0], p[1] + 0.12, p[2] - 0.09); if (d < best) { best = d; chest = i; } }
  // it widens towards the jaw, covers the torn edge there and then dives into the head
  const wide = (a, y) => {
    const u = Math.min(1.999, Math.max(0, (y - 0.002) / 0.01)), l = Math.floor(u), jaw = jaws[l][a] * (1 - u + l) + jaws[l + 1][a] * (u - l);
    const front = Math.min(a + 0.5, N - a - 0.5) / N * 360, side = smooth(140, 105, front), room = 0.012 + 0.024 * smooth(12, 30, front);
    return body[a] + 0.0018 + smooth(-0.03, 0.003, y) * Math.min(room, Math.max(0, jaw + 0.0018 - body[a])) * side - 0.006 * smooth(-0.052, w.low, y) - 0.014 * smooth(0.013, 0.027, y);
  };
  for (let e = 0; e < rows; e += 1) for (let a = 0; a < N; a += 1) {
    const y = w.low + (w.high - w.low) * e / (rows - 1), t = ((a + 0.5) / N) * 6.2832, d = wide(a, y), k = smooth(-0.045, 0, y);
    points.push({ p: [Math.sin(t) * d, y, w.z + Math.cos(t) * d], near: chest, c: [0, 1, 2].map((i) => w.bottom[i] * (1 - k) + w.top[i] * k), head: smooth(-0.05, -0.004, y) });
  }
  const own = []; for (let e = 0; e < rows - 1; e += 1) for (let a = 0; a < N; a += 1) { const i = first + e * N, n = (a + 1) % N; own.push(i + a, i + n, i + N + n, i + a, i + N + n, i + N + a); }
  faces.push(...own);
  const inside = (m, t, ok) => [0, 1, 2].every((k) => ok(at(m.pos, m.index[t + k]), at(m.col, m.index[t + k])));
  for (let t = 0; t < h.index.length; t += 3) if (![0, 1, 2].every((k) => at(h.pos, h.index[t + k])[1] > 0.003) && inside(h, t, (p) => p[1] < 0.03 && p[2] < w.z + 0.074 && far(p) < 0.086)) offHead.add(t / 3);
  for (let t = 0; t < b.index.length; t += 3) if (inside(b, t, (p, c) => p[1] > w.shirt && far(p) < 0.064 && skin(c))) offBody.add(t / 3);
  return own.length;
}

for (const name of process.argv.length > 2 ? process.argv.slice(2) : ['grandma', 'student', 'marek', 'red', 'young', 'vegas']) {
  const h = await readHead(crew, name), b = await readHead(crew, name, true), offHead = crumbs(h, -0.2, 0.03), offBody = crumbs(b, -0.16, 0.2);
  if (NECK[name]) for (let t = 0; t < b.index.length; t += 3) if ([0, 1, 2].filter((k) => NECK[name](at(b.pos, b.index[t + k]), at(b.col, b.index[t + k]))).length > 1) offBody.add(t / 3);
  if (SPIKE[name]) for (let t = 0; t < h.index.length; t += 3) if ([0, 1, 2].some((k) => SPIKE[name](at(h.pos, h.index[t + k]), at(h.col, h.index[t + k])))) offHead.add(t / 3);
  const low = []; for (let i = 0; i < h.n; i += 1) if (h.pos[i * 3 + 1] < 0) low.push(h.pos[i * 3 + 2]); low.sort((x, y) => x - y);
  const mid = [0, -0.13, (low[Math.floor(low.length * 0.03)] + low[Math.floor(low.length * 0.97)]) / 2], { points, faces, holes } = BARE.includes(name) ? { points: [], faces: [], holes: 0 } : lining(b, offBody, mid);
  const own = WHOLE[name] ? neck(h, b, offHead, offBody, WHOLE[name], points, faces) : 0;
  // counts, loose triangles of head and body, how many of the last corners are skin, then the lining: place in tenths of a hundredth of a millimetre from the nearest point of the body, that point, colour, how much it goes with the head
  const out = Buffer.alloc(20 + (offHead.size + offBody.size) * 4 + points.length * 14 + faces.length * 2); let o = 0;
  for (const v of [offHead.size, offBody.size, points.length, faces.length, own]) { out.writeUInt32LE(v, o); o += 4; }
  for (const s of [offHead, offBody]) for (const t of s) { out.writeUInt32LE(t, o); o += 4; }
  for (const { p, near, c, head = 0 } of points) {
    out.writeUInt32LE(near, o); const d = b.back(p); for (let i = 0; i < 3; i += 1) out.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round((d[i] - b.raw[near * 3 + i]) * 100000))), o + 4 + i * 2);
    for (let i = 0; i < 3; i += 1) out[o + 10 + i] = Math.round(c[i] * 255); out[o + 13] = Math.round(head * 255); o += 14;
  }
  for (const f of faces) { out.writeUInt16LE(f, o); o += 2; }
  fs.writeFileSync(path.join(crew, `${name}_mend.bin`), out);
  console.log(name, 'crumbs', offHead.size, offBody.size, 'holes', holes, 'lining', points.length, faces.length / 3, Math.round(out.length / 1024) + ' KB');
}
