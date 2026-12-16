// Netlify build only. Keep the original portraits for other pages and packaged Android.
import { readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const page = 'poker/index.html';
let html = await readFile(page, 'utf8');
for (const name of ['online-v2', 'single-v2', 'offline-v1']) {
  const source = `poker/assets/lobby/${name}.webp`;
  const target = `poker/assets/lobby/${name}-card.webp`;
  if (!html.includes('/' + source)) continue;

  // poker.css .mc .im uses center 30% / cover and a height of at most 160px.
  // Keep the full width and the same focal point down to a 240px-wide card.
  const image = sharp(source);
  const { width, height } = await image.metadata();
  const cardHeight = Math.ceil(width * 160 / 240);
  if (height <= cardHeight) continue;
  const top = Math.round((height - cardHeight) * 0.3);
  const card = await image.extract({ left: 0, top, width, height: cardHeight }).webp({ quality: 75 }).toBuffer();
  await writeFile(target, card);
  // Both the CSS background and the hidden image must resolve to one request.
  html = html.replaceAll('/' + source, '/' + target);
}
await writeFile(page, html);
