import sharp from 'sharp';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import { FloatType } from 'three';
import { Writer } from './write.js';
import { STEP } from '../src/sound.js';

// [file, width, quality]; a phone shows a head with 150 to 300 pixels
const PEOPLE = [['_head', 1536, 84], ['_head_n', 1024, 78], ['_head_r', 256, 70], ['_body', 1024, 82], ['_body_n', 768, 66], ['_body_r', 256, 70]];
const THINGS = {
  'deck.webp': [3120, 78], 'back.webp': [312, 72], 'chips5.webp': [1600, 78], 'felt_mark.webp': [1024, 70],
  'brown_leather_diff.webp': [640, 70], 'brown_leather_nor.webp': [640, 70], 'brown_leather_rough.webp': [512, 60],
  'scuba_suede_diff.webp': [640, 70], 'scuba_suede_nor.webp': [640, 72], 'herringbone_parquet_diff.webp': [896, 72], 'sapele_veneer_diff.webp': [896, 72], 'sapele_veneer_nor.webp': [768, 72],
  'lm_room.webp': [1536, 84], 'lm_table.webp': [1024, 84], 'lm_lamp.webp': [512, 84],
  'gifts/cake_diff.webp': [512, 74], 'gifts/cake_nor.webp': [512, 70], 'gifts/cake_arm.webp': [256, 70], 'gifts/gift_pizza.webp': [640, 74], 'gifts/gift_board.webp': [384, 74], 'gifts/gift_coffee.webp': [0], 
  ...Object.fromEntries(['h_man', 'h_lady', 'h_old', 'h_dark'].flatMap((n) => [['hands/' + n + '_col.webp', [640, 78]], ['hands/' + n + '_nor.webp', [512, 76]]]))
};
export const pictures = (people) => ({ ...THINGS, ...Object.fromEntries(people.flatMap((n) => PEOPLE.map(([k, w, q]) => ['crew/' + n + k + '.webp', [w, q]]))) });

export async function picture(source, file, [width, quality]) {
  const own = await readFile(join(source, file));
  if (!width) return own;
  const p = sharp(own), { width: had } = await p.metadata(), out = await p.removeAlpha().resize(Math.min(width, had)).webp({ quality, effort: 6, smartSubsample: /_n(or)?\.webp$|deck/.test(file) }).toBuffer();
  return out.length < own.length ? out : own;
}

/** the reflections of the room: brightness on a logarithmic scale in an ordinary picture; `light` in src/models.js reads it */
export async function reflections(source) {
  const b = await readFile(join(source, 'env.hdr')), { width: W, height: H, data } = new HDRLoader().setDataType(FloatType).parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)), w = W / 2, h = H / 2, out = new Uint8Array(w * h * 3);
  let top = 0;
  for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) for (let c = 0; c < 3; c += 1) {
    let v = 0;
    for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) v += data[((y * 2 + j) * W + x * 2 + i) * 4 + c] / 4;
    top = Math.max(top, v);
    out[(y * w + x) * 3 + c] = Math.round(Math.min(1, Math.max(0, (Math.log2(Math.max(v, 1e-6)) + 10) / 16)) * 255); // 2^-10 .. 2^6
  }
  return { bytes: await sharp(out, { raw: { width: w, height: h, channels: 3 } }).webp({ quality: 92, effort: 6, smartSubsample: true }).toBuffer(), report: { brightest: top } };
}

/** all sounds in one file, four bits per sample (IMA ADPCM); `src/sound.js` reads it */
export async function sounds(source, names) {
  const w = new Writer(), about = {};
  for (const name of names) {
    const b = await readFile(join(source, 'snd', name + '.wav')), rate = b.readUInt32LE(24), start = b.indexOf('data') + 8, n = b.readUInt32LE(start - 4) >> 1, out = new Uint8Array(Math.ceil(n / 2));
    if (b.readUInt16LE(22) !== 1 || b.readUInt16LE(34) !== 16) throw new Error('Not a mono sound: ' + name);
    let guess = 0, k = 0;
    for (let i = 0; i < n; i += 1) {
      const step = STEP[k]; let d = b.readInt16LE(start + i * 2) - guess, code = 0, add = step >> 3;
      if (d < 0) { code = 8; d = -d; }
      if (d >= step) { code |= 4; d -= step; add += step; }
      if (d >= step >> 1) { code |= 2; d -= step >> 1; add += step >> 1; }
      if (d >= step >> 2) { code |= 1; add += step >> 2; }
      guess = Math.min(32767, Math.max(-32768, guess + (code & 8 ? -add : add)));
      k = Math.min(88, Math.max(0, k + [-1, -1, -1, -1, 2, 4, 6, 8][code & 7]));
      out[i >> 1] |= code << (i & 1 ? 4 : 0);
    }
    about[name] = [rate, n, w.add(out)];
  }
  return { bytes: w.file(about), report: { sounds: names.length } };
}
