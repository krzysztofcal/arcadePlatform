// Reads the packed models (`pack/`). A file is deflated: length of the description, description (JSON), numbers.
// The network does not compress models, and the page may not run WebAssembly, so this is plain code.

/** the description and the numbers of one file */
export async function open(bytes) {
  const raw = new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
  const n = new DataView(raw.buffer).getUint32(0, true);
  return { about: JSON.parse(new TextDecoder().decode(raw.subarray(4, 4 + n))), data: raw.subarray(4 + n) };
}

/** whole numbers with a sign were written as 0, -1, 1, -2, … and in two rows: the low bytes, then the high bytes */
function numbers(data, at, count, wide) {
  const out = new Int32Array(count);
  for (let i = 0; i < count; i += 1) { const z = data[at + i] | (wide ? data[at + count + i] << 8 : 0); out[i] = (z >>> 1) ^ -(z & 1); }
  return out;
}

/** triangles: every new one grows on an open edge of an old one; so a new point is guessed from the triangle next to it */
function triangles(data, m) {
  const index = new Uint32Array(m.t * 3), guess = new Int32Array(m.v * 3).fill(-1), done = new Set(), stack = [];
  let at = m.ops, far = m.far, known = 0, n = 0;
  const step = () => { const x = data[at]; at += 1; if (x < 255) return x; far += 2; return data[far - 2] | data[far - 1] << 8; };
  const fill = (a, b, c) => {
    index[n] = a; index[n + 1] = b; index[n + 2] = c; n += 3;
    done.add(a * 65536 + b); done.add(b * 65536 + c); done.add(c * 65536 + a);
  };
  while (n < index.length) {
    if (!stack.length) {
      const t = [0, 0, 0];
      for (let k = 0; k < 3; k += 1) { const x = step(); if (x) t[k] = known - x; else { t[k] = known; guess[known * 3] = k ? t[k - 1] : known - 1; known += 1; } }
      const [a, b, c] = t;
      fill(a, b, c);
      stack.push([b, a, c], [c, b, a], [a, c, b]);
      continue;
    }
    const [a, b, d] = stack.pop();
    if (done.has(a * 65536 + b)) continue;
    const x = step();
    if (!x) continue;
    let c = known - x + 1;
    if (x === 1) { c = known; guess[c * 3] = a; guess[c * 3 + 1] = b; guess[c * 3 + 2] = d; known += 1; }
    fill(a, b, c);
    stack.push([c, b, a], [a, c, b]);
  }
  return { index: m.v > 65535 ? index : new Uint16Array(index), guess };
}

/** the triangles for the shadow: from corner to corner of the one before */
function shadow(data, m) {
  const diff = numbers(data, m.shadeAt, m.shade * 3, true), out = new Uint16Array(diff.length);
  for (let i = 0; i < out.length; i += 3) { const a = (i ? out[i - 3] : 0) + diff[i]; out[i] = a; out[i + 1] = a + diff[i + 1]; out[i + 2] = a + diff[i + 2]; }
  return out;
}

/** one mesh: { index, shade (if there is one), name of the numbers: Float32Array or Uint8Array } */
export function mesh(data, m) {
  const { index, guess } = triangles(data, m), out = { index };
  if (m.shade) out.shade = shadow(data, m);
  for (const a of m.a) {
    const { n, bits } = a, count = m.v * n, diff = numbers(data, a.at, count, bits > 8), q = new Int32Array(count), round = 2 ** bits, half = round / 2;
    for (let i = 0; i < m.v; i += 1) {
      const p = guess[i * 3], r = guess[i * 3 + 1], s = guess[i * 3 + 2];
      for (let k = 0; k < n; k += 1) {
        let x = p < 0 ? 0 : q[p * n + k];
        if (r >= 0) x = a.flat ? x : x + q[r * n + k] - q[s * n + k];
        x += diff[i * n + k];
        q[i * n + k] = a.signed ? x : x & (round - 1); // plain numbers go round at the end of their range
      }
    }
    if (a.oct) {
      const f = new Float32Array(m.v * 3), top = round - 1;
      for (let i = 0; i < m.v; i += 1) {
        let x = q[i * 2] / top * 2 - 1, y = q[i * 2 + 1] / top * 2 - 1;
        const z = 1 - Math.abs(x) - Math.abs(y);
        if (z < 0) { const u = x; x = (1 - Math.abs(y)) * (u < 0 ? -1 : 1); y = (1 - Math.abs(u)) * (y < 0 ? -1 : 1); }
        const l = Math.hypot(x, y, z);
        f[i * 3] = x / l; f[i * 3 + 1] = y / l; f[i * 3 + 2] = z / l;
      }
      out[a.name] = f;
    } else if (a.step) {
      const f = new Float32Array(count);
      for (let i = 0; i < count; i += 1) f[i] = q[i] * a.step[i % n] + (a.from ? a.from[i % n] : 0);
      out[a.name] = f;
    } else out[a.name] = Uint8Array.from(q);
  }
  return out;
}

/** strands of hair: every strand is a row of points, written as the bend of the row */
export function strands(data, m) {
  const { count, points, rows, step } = m, out = { count, points };
  for (const r of rows) {
    const n = count * points * r.n, diff = numbers(data, r.at, n, r.wide), f = new Float32Array(n), q = new Int32Array(n);
    // written point by point over all strands: neighbours in the file are alike
    for (let k = 0; k < count; k += 1) for (let i = 0; i < points; i += 1) for (let c = 0; c < r.n; c += 1) {
      const at = (k * points + i) * r.n + c, d = diff[(c * points + i) * count + k];
      const guess = i === 0 ? (k ? q[at - points * r.n] : 0) : i === 1 || !r.bend ? q[at - r.n] : 2 * q[at - r.n] - q[at - 2 * r.n];
      q[at] = guess + d;
      f[at] = q[at] * (r.name === 'place' ? step : 1 / r.top);
    }
    out[r.name] = f;
  }
  out.wide = data.subarray(m.wide, m.wide + count); out.tone = data.subarray(m.tone, m.tone + count); out.level = data.subarray(m.level, m.level + count);
  return out;
}
