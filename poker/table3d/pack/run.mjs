// Usage: THREE_DIR=<node_modules/three> SOURCE=<assets of the prototype> node poker/table3d/pack/run.mjs [person ...]
import { build } from 'esbuild';
import { mkdtemp, rm } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), three = process.env.THREE_DIR;
if (!three || !process.env.SOURCE) throw new Error('THREE_DIR and SOURCE are required');
globalThis.ProgressEvent ||= class extends Event {}; // the model loader of three.js expects a browser
const dir = await mkdtemp(join(here, '.tmp-'));
try {
  await build({ entryPoints: [join(here, 'bake.js')], outfile: join(dir, 'bake.mjs'), bundle: true, platform: 'node', format: 'esm', target: 'node20', alias: { 'three/addons': join(three, 'examples/jsm'), three: join(three, 'build/three.module.js') }, external: ['sharp'], logLevel: 'warning' });
  await (await import(pathToFileURL(join(dir, 'bake.mjs')))).bake({ source: process.env.SOURCE, out: join(here, '../assets'), only: process.argv.slice(2) });
} finally { await rm(dir, { recursive: true }); }
