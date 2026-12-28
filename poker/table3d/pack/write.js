import { deflateRawSync } from 'node:zlib';

const zig = (x) => (x < 0 ? -2 * x - 1 : 2 * x);
/** collects the numbers of one file */
export class Writer {
  constructor() { this.parts = []; this.length = 0; }
  add(bytes) { const at = this.length; this.parts.push(Buffer.from(bytes)); this.length += bytes.length; return at; }
  numbers(list, wide) {
    const low = new Uint8Array(list.length), high = new Uint8Array(wide ? list.length : 0);
    list.forEach((x, i) => { const z = zig(x); if (z > (wide ? 65535 : 255)) throw new Error('A number is too large: ' + x); low[i] = z & 255; if (wide) high[i] = z >> 8; });
    const at = this.add(low); this.add(high);
    return at;
  }
  file(about) {
    const j = Buffer.from(JSON.stringify(about)), n = Buffer.alloc(4);
    n.writeUInt32LE(j.length);
    return deflateRawSync(Buffer.concat([n, j, ...this.parts]), { level: 9, memLevel: 9 });
  }
}

/** order of triangles and points in which every triangle grows on an earlier one (see `triangles` in src/unpack.js) */
function grow(index, count) {
  const at = new Map(), key = (a, b) => a * 1048576 + b, T = index.length / 3, used = new Uint8Array(T), done = new Set(), id = new Int32Array(count).fill(-1), from = [], ops = [], far = [], guess = [], stack = [];
  for (let t = 0; t < T; t += 1) for (let k = 0; k < 3; k += 1) { const e = key(index[t * 3 + k], index[t * 3 + (k + 1) % 3]); if (!at.has(e)) at.set(e, []); at.get(e).push(t); }
  const say = (x) => { if (x < 255) ops.push(x); else { if (x > 65535) throw new Error('Too far'); ops.push(255); far.push(x & 255, x >> 8); } };
  const add = (v, g) => { id[v] = from.length; from.push(v); guess.push(g); };
  const fill = (t, a, b, c) => { used[t] = 1; done.add(key(id[a], id[b])); done.add(key(id[b], id[c])); done.add(key(id[c], id[a])); };
  const order = [];
  for (let start = 0; ;) {
    if (!stack.length) {
      while (start < T && used[start]) start += 1;
      if (start === T) break;
      const t = [0, 1, 2].map((k) => index[start * 3 + k]);
      t.forEach((v, k) => { if (id[v] < 0) { say(0); add(v, [k ? id[t[k - 1]] : from.length - 1, -1, -1]); } else say(from.length - id[v]); });
      const [a, b, c] = t;
      fill(start, a, b, c); order.push(start);
      stack.push([b, a, c], [c, b, a], [a, c, b]);
      continue;
    }
    const [a, b, d] = stack.pop();
    if (done.has(key(id[a], id[b]))) continue;
    if (order.length === T) break; // the reader stops too
    const t = (at.get(key(a, b)) || []).find((x) => !used[x]);
    if (t === undefined) { say(0); continue; }
    const c = [0, 1, 2].map((k) => index[t * 3 + k]).find((v) => v !== a && v !== b);
    if (id[c] < 0) { say(1); add(c, [id[a], id[b], id[d]]); } else say(from.length - id[c] + 1);
    fill(t, a, b, c); order.push(t);
    stack.push([c, b, a], [a, c, b]);
  }
  return { from, ops, far, guess, t: T };
}

const oct = (x, y, z) => { const l = Math.abs(x) + Math.abs(y) + Math.abs(z) || 1; let u = x / l, v = y / l; if (z < 0) { const w = u; u = (1 - Math.abs(v)) * (w < 0 ? -1 : 1); v = (1 - Math.abs(w)) * (v < 0 ? -1 : 1); } return [u, v]; };

/**
 * writes a mesh; attrs: [{ name, n, data, bits, kind }], kind: 'range' (numbers between the smallest and the largest), 'step' (numbers around 0 in steps of `size`),
 * 'oct' (directions) or 'byte'. `shade`: far fewer triangles between the same points, only for the shadow. The answer is the description for the reader.
 */
export function writeMesh(w, index, count, attrs, shade = null) {
  // triangles without an area cannot be drawn and would confuse the order
  const clean = [];
  for (let i = 0; i < index.length; i += 3) { const [a, b, c] = [index[i], index[i + 1], index[i + 2]]; if (a !== b && b !== c && a !== c) clean.push(a, b, c); }
  const g = grow(clean, count), v = g.from.length, m = { v, t: g.t, ops: w.add(g.ops), far: 0, a: [] };
  if (v > 65535) throw new Error('Too many points');
  m.far = w.add(g.far);
  for (const a of attrs) {
    let n = a.n, bits = a.bits || 8, q;
    const d = { name: a.name };
    if (a.kind === 'oct') {
      n = 2; d.oct = 1; const top = 2 ** bits - 1;
      q = g.from.flatMap((i) => oct(a.data[i * 3], a.data[i * 3 + 1], a.data[i * 3 + 2]).map((x) => Math.round((x + 1) / 2 * top)));
    } else if (a.kind === 'range') {
      const low = Array(n).fill(Infinity), high = Array(n).fill(-Infinity);
      for (const i of g.from) for (let k = 0; k < n; k += 1) { const x = a.data[i * n + k]; low[k] = Math.min(low[k], x); high[k] = Math.max(high[k], x); }
      const span = a.even ? Array(n).fill(Math.max(...high.map((h, k) => h - low[k]))) : high.map((h, k) => h - low[k]), top = 2 ** bits - 1;
      d.step = span.map((s) => +(s / top || 1e-9).toPrecision(9)); d.from = low.map((x) => +x.toPrecision(9));
      q = g.from.flatMap((i) => d.step.map((s, k) => Math.min(top, Math.max(0, Math.round((a.data[i * n + k] - d.from[k]) / s)))));
    } else if (a.kind === 'step') {
      d.step = Array(n).fill(a.size); d.signed = 1;
      q = g.from.flatMap((i) => d.step.map((s, k) => Math.round(a.data[i * n + k] / s)));
    } else { bits = 8; if (a.flat) d.flat = 1; q = g.from.flatMap((i) => Array.from({ length: n }, (_, k) => a.data[i * n + k])); }
    const round = 2 ** bits, diff = new Int32Array(v * n);
    g.guess.forEach(([p, r, s], i) => {
      for (let k = 0; k < n; k += 1) {
        let x = p < 0 ? 0 : q[p * n + k];
        if (r >= 0 && !a.flat) x += q[r * n + k] - q[s * n + k];
        x = q[i * n + k] - x;
        if (!d.signed) { x = ((x % round) + round) % round; if (x >= round / 2) x -= round; }
        diff[i * n + k] = x;
      }
    });
    if (bits <= 8 && d.signed && diff.some((x) => zig(x) > 255)) bits = 16;
    // one row per direction: neighbours in the file are alike
    d.n = n; d.bits = bits; d.at = w.numbers(diff, bits > 8);
    m.a.push(d);
  }
  if (shade) {
    const id = new Int32Array(count).fill(-1), list = [];
    g.from.forEach((x, i) => { id[x] = i; });
    for (let i = 0; i < shade.length; i += 3) {
      const t = [0, 1, 2].map((k) => id[shade[i + k]]), k = t.indexOf(Math.min(...t));
      if (t[0] !== t[1] && t[1] !== t[2] && t[0] !== t[2]) list.push([t[k], t[(k + 1) % 3], t[(k + 2) % 3]]);
    }
    if (list.some((t) => t[0] < 0)) throw new Error('The shadow uses a point that is not drawn');
    list.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    m.shade = list.length;
    m.shadeAt = w.numbers(list.flatMap((t, i) => [t[0] - (i ? list[i - 1][0] : 0), t[1] - t[0], t[2] - t[0]]), true);
  }
  return m;
}

/** strands: place (metres), normal and side as [count * points * 3] */
export function writeStrands(w, { count, points, place, normal, side, wide, tone, level }, { step, top }) {
  const m = { count, points, step, rows: [] };
  for (const [name, list, scale, bend] of [['place', place, 1 / step, true], ['normal', normal, top, false], ['side', side, top, false]]) {
    const q = Array.from(list, (x) => Math.round(x * scale)), diff = new Int32Array(q.length);
    for (let k = 0; k < count; k += 1) for (let i = 0; i < points; i += 1) for (let c = 0; c < 3; c += 1) {
      const at = (k * points + i) * 3 + c, guess = i === 0 ? (k ? q[at - points * 3] : 0) : i === 1 || !bend ? q[at - 3] : 2 * q[at - 3] - q[at - 6];
      diff[(c * points + i) * count + k] = q[at] - guess;
    }
    const big = diff.some((x) => zig(x) > 255), r = { name, n: 3, at: w.numbers(diff, big) };
    if (big) r.wide = 1;
    if (bend) r.bend = 1; else r.top = top;
    m.rows.push(r);
  }
  m.wide = w.add(wide); m.tone = w.add(tone); m.level = w.add(level);
  return m;
}
