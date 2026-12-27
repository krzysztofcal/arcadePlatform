// The house mark of Arcade Poker (poker/assets/scene/felt-house-mark.svg) as a mask for the cloth: node recipe/felt-mark.mjs
import { readFileSync } from 'node:fs';
import sharp from 'sharp';

const root = new URL('../../../', import.meta.url);
const svg = readFileSync(new URL('poker/assets/scene/felt-house-mark.svg', root), 'utf8').replace(/#e2eee4/g, '#fff').replace('Georgia,serif', 'Liberation Serif').replace('Arial,sans-serif', 'Liberation Sans');
const out = new URL('../../../poker/table3d/assets/felt_mark.webp', import.meta.url).pathname;
await sharp(Buffer.from(svg), { density: 72 * 1024 / 360 }).resize(1024, 626, { fit: 'fill' }).flatten({ background: '#000' }).linear(1.9, 0).toColourspace('b-w').webp({ quality: 82 }).toFile(out);
