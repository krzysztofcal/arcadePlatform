// Grows hair on the scanned heads: node grow.mjs [name ...] writes assets/crew/<name>_hair.bin
// The scan has hair as one lump. The lump becomes a calm dark cushion a little further in, and thin strips of strands lie on it along the hairdo.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readHead } from './head.mjs';
import { STYLES } from './styles.mjs';

const crew = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../../../poker/table3d/assets/crew');
const POINTS = 7; // along one strip, as in src/hair.js
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const unit = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const flat = (d, n) => add(d, n, -dot(d, n));

/** 0..1 for every point of the head: how much of it is hair */
export function hairy(h) {
  const s = STYLES[h.name], m = new Float32Array(h.n), [ex, y0, y1, z0, z1] = s.ear;
  for (let i = 0; i < h.n; i += 1) {
    const p = [h.pos[i * 3], h.pos[i * 3 + 1], h.pos[i * 3 + 2]], c = [h.col[i * 3], h.col[i * 3 + 1], h.col[i * 3 + 2]];
    const x = Math.abs(p[0]), high = p[1] > y0 && p[1] < y1;
    if (high && ((s.tip && x > s.tip) || (x > ex && p[2] > z0 && p[2] < z1 && (!s.left || (p[0] > 0 && x < s.left))))) continue;
    m[i] = s.hair(p, c) ? 1 : 0;
  }
  return near(h, 0.004, (around, i) => { let a = 0; for (const j of around) a += m[j]; return a / around.length; }, m);
}

const key = (x, y, z) => (x + 512) * 1048576 + (y + 512) * 1024 + z + 512;
function grid(pos, n, size) {
  const g = new Map();
  for (let i = 0; i < n; i += 1) { const k = key(...[0, 1, 2].map((c) => Math.floor(pos[i * 3 + c] / size))); if (!g.has(k)) g.set(k, []); g.get(k).push(i); }
  return (p, r) => {
    const out = [], b = p.map((v) => Math.floor(v / size)), w = Math.ceil(r / size);
    for (let x = -w; x <= w; x += 1) for (let y = -w; y <= w; y += 1) for (let z = -w; z <= w; z += 1) for (const i of g.get(key(b[0] + x, b[1] + y, b[2] + z)) || []) if ((pos[i * 3] - p[0]) ** 2 + (pos[i * 3 + 1] - p[1]) ** 2 + (pos[i * 3 + 2] - p[2]) ** 2 < r * r) out.push(i);
    return out;
  };
}
function near(h, r, f) { const find = h.find ||= grid(h.pos, h.n, 0.005), out = new Float32Array(h.n); for (let i = 0; i < h.n; i += 1) out[i] = f(find([h.pos[i * 3], h.pos[i * 3 + 1], h.pos[i * 3 + 2]], r), i); return out; }

function grow(h) {
  const s = STYLES[h.name], m = hairy(h), at = (a, i) => [a[i * 3], a[i * 3 + 1], a[i * 3 + 2]];
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  // the calm surface under a point: middle and direction of what lies around it
  const under = (p, r = s.calm || 0.009) => {
    let around = h.find(p, r); for (let k = r; around.length < 8 && k < 0.04; ) { k *= 1.6; around = h.find(p, k); }
    if (!around.length) return null;
    let c = [0, 0, 0], n = [0, 0, 0], w = 0, k = 0;
    for (const i of around) { const q = at(h.pos, i), g = Math.exp(-((q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 + (q[2] - p[2]) ** 2) / (r * r * 0.35)) + 1e-6; c = add(c, q, g); n = add(n, at(h.nor, i), g); w += g; k += g * m[i]; }
    c = c.map((v) => v / w); n = unit(n);
    return { p: add(p, n, -dot(add(p, c, -1), n)), n, hair: k / w };
  };
  // the cushion: calm, and a little inside
  const sink = new Int8Array(h.n);
  for (let i = 0; i < h.n; i += 1) if (m[i] > 0.02) { const u = under(at(h.pos, i)); sink[i] = Math.max(-127, Math.min(127, Math.round((dot(add(u.p, at(h.pos, i), -1), at(h.nor, i)) * m[i] - 0.0028 * m[i]) * 10000))); }
  // roots, spread evenly over the hair
  const tri = [], sum = []; let area = 0;
  for (let t = 0; t < h.index.length; t += 3) {
    const [a, b, c] = [h.index[t], h.index[t + 1], h.index[t + 2]]; if (Math.min(m[a], m[b], m[c]) < 0.55) continue;
    area += Math.hypot(...cross(add(at(h.pos, b), at(h.pos, a), -1), add(at(h.pos, c), at(h.pos, a), -1))) / 2; tri.push([a, b, c]); sum.push(area);
  }
  const strips = [], swirl = (p, k) => Math.sin(p[0] * 190 + k) + Math.sin(p[1] * 170 + k * 2.1) + Math.sin(p[2] * 210 + k * 3.3);
  const root = () => { const x = rnd() * area; let lo = 0, hi = sum.length - 1; while (lo < hi) { const mid = (lo + hi) >> 1; if (sum[mid] < x) lo = mid + 1; else hi = mid; } const [a, b, c] = tri[lo]; let u = rnd(), v = rnd(); if (u + v > 1) { u = 1 - u; v = 1 - v; } return add(add(at(h.pos, a).map((q) => q * (1 - u - v)), at(h.pos, b), u), at(h.pos, c), v); };
  for (let k = 0; k < s.cards; k += 1) {
    const deep = k / s.cards, level = deep < (s.dense ?? 0.45) ? 0 : deep < 0.88 ? 1 : 2, from = root(), r = rnd(), turn = rnd() * 6.28, pts = [];
    const long = s.long(from, r) * (level === 2 ? 0.85 : 1), base = [0.0002, 0.0018, 0.003][level], high = s.lift * [0.25, 0.8, 1.25][level] * (0.6 + 0.8 * rnd()), wide = s.wide * [1.15, 0.9, 0.55][level] * (0.8 + 0.4 * rnd());
    if (s.keep && rnd() > s.keep(from)) continue;
    let u = under(from); if (!u) continue;
    if (s.coil) { // short tight curls stand up
      const d = unit(add(flat([Math.cos(turn), Math.sin(turn * 1.7), Math.sin(turn)], u.n), u.n, 0.55 + 0.7 * r)), across = unit(cross(d, u.n));
      for (let q = 0; q < POINTS; q += 1) { const t = q / (POINTS - 1); pts.push({ p: add(add(u.p, d, long * t - 0.002), across, 0.0014 * Math.sin(t * 7 + turn)), n: u.n, side: across }); }
      strips.push({ pts, wide, r, level }); continue;
    }
    let p = u.p, d = null, ok = true, left = 0;
    for (let q = 0; q < POINTS; q += 1) {
      const t = q / (POINTS - 1), f = unit(s.flow(p)), bend = s.wave * 0.33 * (swirl(p, 0) * 0.8 + Math.sin(turn + t * 5) * 0.7), way = unit(flat(f, u.n)), side = cross(u.n, way), to = unit(add(way, side, bend));
      d = d ? unit(add(d.map((v) => v * 0.45), to, 0.55)) : to; d = unit(flat(d, u.n));
      const h_ = base + high * Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.85) + (level === 2 ? 0.002 * t : 0), roll = (r - 0.5) * (level === 2 ? 0.9 : 0.25), across = unit(add(cross(d, u.n).map((v) => v * Math.cos(roll)), u.n, Math.sin(roll)));
      pts.push({ p: add(p, u.n, h_), n: u.n, side: across });
      if (q === POINTS - 1) break;
      const next = add(p, d, long / (POINTS - 1)), v = under(next);
      if (!v) { ok = false; break; }
      if (v.hair < 0.5 || Math.hypot(...add(v.p, next, -1)) > 0.004) { left += long / (POINTS - 1); u = { n: u.n }; p = next; if (left > s.over) { shorten(pts, POINTS); break; } } else { u = v; p = v.p; }
    }
    if (ok && pts.length === POINTS && length(pts) > 0.008) strips.push({ pts, wide, r, level });
  }
  if (s.bun) for (let k = 0; k < 420; k += 1) { // hair wound around a knot
    const { at: c, size } = s.bun, tilt = (rnd() - 0.5) * 1.1, a0 = rnd() * 6.28, ring = 0.25 + 0.75 * Math.sqrt(rnd()), pts = [], r = rnd(), wind = 1.5 + rnd();
    for (let q = 0; q < POINTS; q += 1) {
      const a = a0 + (q / (POINTS - 1)) * wind, e = ring * (1 - 0.18 * q / (POINTS - 1)), o = [Math.cos(a) * e, Math.sin(a) * e, -Math.sqrt(Math.max(0, 1 - e * e)) + tilt * 0.1], n = unit([o[0] / size[0], o[1] / size[1], o[2] / size[2]]), t = unit([-Math.sin(a), Math.cos(a), 0]);
      pts.push({ p: add([c[0] + o[0] * size[0], c[1] + o[1] * size[1], c[2] + o[2] * size[2]], n, 0.001 * r), n, side: unit(cross(t, n)) });
    }
    strips.push({ pts, wide: 0.0085, r, level: k % 5 ? 1 : 0 });
  }
  if (s.base) for (let i = 0; i < h.n; i += 1) { const k = s.base(at(h.pos, i)); m[i] *= k; sink[i] = Math.round(sink[i] * k); }
  return { strips, m, sink };
}
const length = (pts) => pts.slice(1).reduce((a, q, i) => a + Math.hypot(...add(q.p, pts[i].p, -1)), 0);
/** the same number of points on a strand that had to stop early */
function shorten(pts, n) { const old = pts.splice(0); for (let q = 0; q < n; q += 1) { const x = (q / (n - 1)) * (old.length - 1), i = Math.min(old.length - 2, Math.floor(x)), k = x - i; if (old.length < 2) { pts.push(old[0]); continue; } const a = old[i], b = old[i + 1], mix = (u, v) => u.map((w, c) => w * (1 - k) + v[c] * k); pts.push({ p: mix(a.p, b.p), n: unit(mix(a.n, b.n)), side: unit(mix(a.side, b.side)) }); } }

async function write(name) {
  const h = await readHead(crew, name), { strips, m, sink } = grow(h), one = POINTS * 12 + 4;
  // header: points of the head, number of strips; then hair and sink of every point, then the strips (tenths of a hundredth of a millimetre)
  const out = Buffer.alloc(8 + h.n * 2 + strips.length * one); out.writeUInt32LE(h.n, 0); out.writeUInt32LE(strips.length, 4);
  for (let i = 0; i < h.n; i += 1) { out[8 + i] = Math.round(m[i] * 255); out.writeInt8(sink[i], 8 + h.n + i); }
  let o = 8 + h.n * 2;
  for (const s of strips) {
    for (const q of s.pts) { for (let c = 0; c < 3; c += 1) { out.writeInt16LE(Math.round(q.p[c] * 100000), o + c * 2); out.writeInt8(Math.round(q.n[c] * 127), o + 6 + c); out.writeInt8(Math.round(q.side[c] * 127), o + 9 + c); } o += 12; }
    out[o] = Math.round(s.wide * 10000); out[o + 1] = Math.round(s.r * 255); out[o + 2] = s.level; o += 4;
  }
  fs.writeFileSync(path.join(crew, `${name}_hair.bin`), out);
  console.log(name, strips.length, 'strips', Math.round(out.length / 1024), 'KB');
}
if (process.argv[1] === fileURLToPath(import.meta.url)) for (const n of process.argv.length > 2 ? process.argv.slice(2) : Object.keys(STYLES)) await write(n);
