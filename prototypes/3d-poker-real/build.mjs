// Usage: THREE_DIR=<node_modules/three> node prototypes/3d-poker-real/build.mjs
import { build } from 'esbuild';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { duelBuildPlugin } from './duel-build-plugin.mjs';
import { threeIds } from '../../poker/table3d/three-ids.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const three = process.env.THREE_DIR;
if (!three) throw new Error('THREE_DIR is required');
await build({
  entryPoints: [join(here, 'src/main.js')], outfile: join(here, 'scene.bundle.js'), bundle: true, minify: true, format: 'iife', target: 'es2020', legalComments: 'none',
  alias: { 'three/addons': join(three, 'examples/jsm'), three: join(three, 'build/three.module.js') },
  plugins: [duelBuildPlugin(), threeIds()],
  banner: { js: '/*! three.js 0.188.0, MIT License, Copyright (c) 2010-2026 three.js authors */' }
});
