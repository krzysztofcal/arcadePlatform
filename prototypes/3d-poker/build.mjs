import path from 'node:path';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function resolveThreeDir() {
  const candidates = [
    process.env.THREE_DIR,
    process.env.THREE_PATH,
    path.join(process.env.TMPDIR || '/tmp', 'poker3d-deps', 'node_modules', 'three')
  ].filter(Boolean);

  for (const dir of candidates) {
    if (existsSync(path.join(dir, 'package.json'))) {
      return path.resolve(dir);
    }
  }
  throw new Error(
    'three.js not found. Install three@0.188.0 in $TMPDIR/poker3d-deps or set THREE_DIR=/path/to/node_modules/three'
  );
}

const threeDir = resolveThreeDir();
const pkg = JSON.parse(readFileSync(path.join(threeDir, 'package.json'), 'utf8'));
const licenseText = readFileSync(path.join(threeDir, 'LICENSE'), 'utf8').trim();
const outFile = path.join(__dirname, 'scene.bundle.js');

const resolveThreePlugin = {
  name: 'external-three-path',
  setup(pluginBuild) {
    pluginBuild.onResolve({ filter: /^three(\/.*)?$/ }, (args) => {
      if (args.path === 'three') {
        return { path: path.join(threeDir, 'build', 'three.module.js') };
      }
      if (args.path.startsWith('three/examples/jsm/')) {
        const sub = args.path.slice('three/examples/jsm/'.length);
        return { path: path.join(threeDir, 'examples', 'jsm', sub) };
      }
      return { path: path.join(threeDir, args.path.slice('three/'.length)) };
    });
  }
};

await build({
  entryPoints: [path.join(__dirname, 'src', 'scene.js')],
  bundle: true,
  minify: true,
  format: 'iife',
  target: ['es2020'],
  outfile: outFile,
  plugins: [resolveThreePlugin],
  banner: {
    js: `/* three.js ${pkg.version} (MIT)\n${licenseText}\n*/`
  }
});

const sizeBytes = statSync(outFile).size;
process.stdout.write(`Built ${outFile} (${(sizeBytes / 1024).toFixed(1)} KiB) using three@${pkg.version}\n`);
