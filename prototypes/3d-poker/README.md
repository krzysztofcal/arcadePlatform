# Arcade Poker 3D (Prototype)

Self-contained real-time WebGL (`three.js`) 3D poker table prototype showing 5 animated stylized players and a cat croupier playing Texas Hold'em in a warm dark card room.

## Build

`three@0.188.0` is NOT added to the root `package.json` or lockfile. Install it into a temporary directory outside the repository (e.g. `$TMPDIR`), then run `build.mjs`:

```bash
mkdir -p "$TMPDIR/poker3d-deps"
npm --prefix "$TMPDIR/poker3d-deps" install --no-save three@0.188.0
THREE_DIR="$TMPDIR/poker3d-deps/node_modules/three" node prototypes/3d-poker/build.mjs
```

`build.mjs` bundles `prototypes/3d-poker/src/scene.js` into a minified IIFE `prototypes/3d-poker/scene.bundle.js` using the repository's `esbuild` dependency, preserving the MIT license notice in the bundle header.

### Character Asset Conversion

To regenerate `prototypes/3d-poker/assets/<name>/` (`<name>.gltf`, `<name>.bin`, and external WebP textures cleanly without `blob:` URLs) for `fox`, `cat`, `panda`, `alien`, `wizard`, `robot`, or `all`:

```bash
node prototypes/3d-poker/convert-character.mjs all
# or a single character:
node prototypes/3d-poker/convert-character.mjs <name> [path/to/model_rigged.glb]
```

## Query Parameters & Verification API

- `?shot=<rezyser|gracz|mojekarty|krupier|gora|karty|przelot>&t=<seconds>&ui=0&seed=<int>&quality=<auto|high|low>`
- `window.__scene3d`: `{ seek(t), state(), setShot(name, t), setView(pos, target, fov, t), triggerPeek(), setPaused(bool), setQuality(mode) }`

## Licenses

### Three.js (v0.188.0) — MIT License

Copyright © 2010-2026 three.js authors

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
