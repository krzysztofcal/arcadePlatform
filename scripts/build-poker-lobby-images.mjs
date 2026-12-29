// Netlify build only. Keep the original portraits for other pages and packaged Android.
import { createHash } from 'node:crypto';
import { readFile, writeFile, readdir } from 'node:fs/promises';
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

// Generate the WWW-only offline pack from the two actual pages. Android already
// bundles the assets. Never derive cache keys from a player's requests.
const files = new Set([page, 'poker/offline/play.html', 'css/seasonal/christmas.css', 'poker/assets/lobby/sitgo-v2.webp']);
for (const name of [page, 'poker/offline/play.html']) {
  const markup = await readFile(name, 'utf8');
  for (const [, ref] of markup.matchAll(/(?:src|href)="([^"]+\.(?:js|css|webp|png))"/g)) {
    const url = new URL(ref, 'https://local/' + name);
    if (url.origin === 'https://local' && /^\/(?:js|css|poker)\//.test(url.pathname)) files.add(url.pathname.slice(1));
  }
}
for (const dir of ['poker/assets/avatars', 'poker/assets/themes', 'poker/assets/scene', 'poker/assets/seasonal', 'assets/avatars/arcade']) {
  for (const file of await readdir(dir, { recursive: true })) {
    if (/\.(?:svg|webp|png)$/.test(file)) files.add(dir + '/' + file);
  }
}
// Build metadata changes on every release. Keep the much larger game pack
// independent so an unrelated web deploy does not download the table again.
const packs = [];
for (const game of [true, false]) {
  const paths = [...files].filter(file => /^(?:poker\/(?:offline\/|assets\/(?!lobby\/)|poker-v2\.css)|assets\/avatars\/)/.test(file) === game).sort();
  const hash = createHash('sha256');
  for (const file of paths) hash.update(file).update(await readFile(file));
  packs.push({ version: hash.digest('hex'), files: paths.map(file => '/' + file) });
}
const worker = await readFile('scripts/poker-offline-worker.js', 'utf8');
await writeFile('poker/offline-worker.js', 'const packs = ' + JSON.stringify(packs) + ';\n' + worker);
