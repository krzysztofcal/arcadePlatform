// Usage: THREE_DIR=<node_modules/three> node poker/table3d/build.mjs
// Writes scene.js (the 3D table for the live page) and files.json (what the page loads before the player sits down).
import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { readdir, readFile, stat, writeFile } from 'node:fs/promises';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { threeIds } from './three-ids.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const three = process.env.THREE_DIR;
if (!three) throw new Error('THREE_DIR is required');
const paths = (await readdir(join(here, 'assets'), { recursive: true, withFileTypes: true })).filter((f) => f.isFile()).map((f) => join(f.parentPath, f.name)).sort(), hash = createHash('sha256');
for (const f of paths) hash.update(relative(here, f).split('\\').join('/') + '\0').update(await readFile(f));
const v = hash.digest('hex').slice(0, 12); // the page keeps the files under this name for good
await build({
  entryPoints: [join(here, 'src/table3d.js')], outfile: join(here, 'scene.js'), bundle: true, minify: true, format: 'iife', target: 'es2020', legalComments: 'none',
  alias: { 'three/addons': join(three, 'examples/jsm'), three: join(three, 'build/three.module.js') },
  plugins: [threeIds()], define: { ASSETS_VERSION: JSON.stringify(v) },
  banner: { js: '/*! three.js 0.188.0, MIT License, Copyright (c) 2010-2026 three.js authors */' }
});

const LATER = /^assets\/(gifts\/(?!cake)|rooms\/)|LICEN[CS]E|\.(md|txt)$/i; // loaded when needed
const core = [], crew = {};
for (const file of paths) {
  const path = relative(here, file).split('\\').join('/'), item = { path, bytes: (await stat(file)).size };
  const name = path.match(/^assets\/crew\/([a-z]+)[._]/)?.[1];
  // your own body wears the clothes of Marek; Marek himself only sits in the prototype
  if (name === 'marek') { if (path.includes('marek_body')) core.push(item); }
  else if (name && name !== 'own' && name !== 'vegas') (crew[name] ||= []).push(item);
  else if (!LATER.test(path)) core.push(item);
}
for (const path of ['scene.js', 'table3d.css']) core.unshift({ path, bytes: (await stat(join(here, path))).size });
const sorted = (list) => list.sort((a, b) => a.path.localeCompare(b.path));
const out = { v, core: sorted(core), crew: Object.fromEntries(Object.keys(crew).sort().map((n) => [n, sorted(crew[n])])) };
await writeFile(join(here, 'files.json'), JSON.stringify(out) + '\n');
const mb = (list) => (list.reduce((n, f) => n + f.bytes, 0) / 1e6).toFixed(1);
console.log('core ' + mb(core) + ' MB, ' + Object.entries(out.crew).map(([n, l]) => n + ' ' + mb(l)).join(', '));
