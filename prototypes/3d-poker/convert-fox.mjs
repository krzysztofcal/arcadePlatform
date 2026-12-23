import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_GLB =
  '/mnt/HC_Volume_107462648/copilot-work/agy-3d-poker-prototype-runtime/artifacts/fox-model/fox_rigged.glb';
const DEFAULT_OUT_DIR = path.join(__dirname, 'assets', 'fox');

function loadSharp() {
  const candidates = [
    process.env.SHARP_PATH,
    path.join(process.cwd(), 'package.json'),
    path.join(__dirname, '..', '..', 'package.json'),
    path.join(process.cwd(), '..', 'agy-1635-christmas-bots', 'package.json')
  ].filter(Boolean);
  for (const c of candidates) {
    try {
      const req = c.endsWith('.json') ? createRequire(c) : createRequire(path.join(c, 'package.json'));
      const mod = req('sharp');
      if (mod) return mod;
    } catch {
      // try next candidate
    }
  }
  throw new Error('Could not resolve sharp. Set SHARP_PATH=/path/to/node_modules/sharp');
}

function pad4(buf) {
  const rem = buf.length % 4;
  if (rem === 0) return buf;
  return Buffer.concat([buf, Buffer.alloc(4 - rem)]);
}

function readAccessorSlice(gltf, bin, accessorIdx) {
  const a = gltf.accessors[accessorIdx];
  const bv = gltf.bufferViews[a.bufferView];
  const byteOffset = (bv.byteOffset || 0) + (a.byteOffset || 0);
  const comps = a.type === 'VEC3' ? 3 : a.type === 'VEC2' ? 2 : a.type === 'VEC4' ? 4 : a.type === 'MAT4' ? 16 : 1;
  if (a.componentType === 5126) return new Float32Array(bin.buffer, bin.byteOffset + byteOffset, a.count * comps);
  if (a.componentType === 5123) return new Uint16Array(bin.buffer, bin.byteOffset + byteOffset, a.count * comps);
  if (a.componentType === 5121) return new Uint8Array(bin.buffer, bin.byteOffset + byteOffset, a.count * comps);
  throw new Error(`Unsupported componentType ${a.componentType}`);
}

async function main() {
  const glbPath = process.argv[2] || process.env.FOX_GLB_PATH || DEFAULT_GLB;
  const outDir = process.argv[3] || process.env.FOX_OUT_DIR || DEFAULT_OUT_DIR;
  fs.mkdirSync(outDir, { recursive: true });

  const sharp = loadSharp();
  const glb = fs.readFileSync(glbPath);
  if (glb.readUInt32LE(0) !== 0x46546c67) throw new Error('Invalid GLB magic');

  const jsonLen = glb.readUInt32LE(12);
  const gltf = JSON.parse(glb.subarray(20, 20 + jsonLen).toString('utf8'));
  const binChunkOff = 20 + jsonLen;
  const binLen = glb.readUInt32LE(binChunkOff);
  const bin = glb.subarray(binChunkOff + 8, binChunkOff + 8 + binLen);

  const prim = gltf.meshes[0].primitives[0];
  const pos = readAccessorSlice(gltf, bin, prim.attributes.POSITION);
  const nrm = readAccessorSlice(gltf, bin, prim.attributes.NORMAL);
  const uv = readAccessorSlice(gltf, bin, prim.attributes.TEXCOORD_0);
  const fur = readAccessorSlice(gltf, bin, prim.attributes._FUR);
  const jnt = readAccessorSlice(gltf, bin, prim.attributes.JOINTS_0);
  const wgt = readAccessorSlice(gltf, bin, prim.attributes.WEIGHTS_0);
  const srcIndices = readAccessorSlice(gltf, bin, prim.indices);
  const ibmBuf = (() => {
    const bv = gltf.bufferViews[gltf.accessors[gltf.skins[0].inverseBindMatrices].bufferView];
    const off = bv.byteOffset || 0;
    return Buffer.from(bin.subarray(off, off + bv.byteLength));
  })();

  // Identify tail-stump triangles to remove cleanly without cutting holes in the hoodie/jeans back:
  // Tail sits at lower back (y < -0.16, protruding behind z < -0.064, or bright stretched tail below y < -0.25 & z < -0.055)
  const keptIndices = [];
  let removedTris = 0;
  for (let t = 0; t < srcIndices.length; t += 3) {
    const i0 = srcIndices[t];
    const i1 = srcIndices[t + 1];
    const i2 = srcIndices[t + 2];
    const cy = (pos[i0 * 3 + 1] + pos[i1 * 3 + 1] + pos[i2 * 3 + 1]) / 3;
    const cz = (pos[i0 * 3 + 2] + pos[i1 * 3 + 2] + pos[i2 * 3 + 2]) / 3;
    const minZ = Math.min(pos[i0 * 3 + 2], pos[i1 * 3 + 2], pos[i2 * 3 + 2]);
    if (cy < -0.16 && (cz < -0.064 || (cy < -0.29 && minZ < -0.062))) {
      removedTris += 1;
      continue;
    }
    keptIndices.push(i0, i1, i2);
  }

  // Zero _FUR below chest/belly so lower torso/hoodie never spawns stray shell fur
  const cleanFur = new Float32Array(fur.length);
  for (let i = 0; i < fur.length; i += 1) {
    cleanFur[i] = pos[i * 3 + 1] < 0.02 && Math.abs(pos[i * 3]) < 0.18 ? 0 : fur[i];
  }

  // Re-index to compact only referenced vertices (keeps file small and clean)
  const usedMap = new Int32Array(fur.length).fill(-1);
  const newIndices = new Uint16Array(keptIndices.length);
  let vertCount = 0;
  for (let k = 0; k < keptIndices.length; k += 1) {
    const oldIdx = keptIndices[k];
    let ni = usedMap[oldIdx];
    if (ni === -1) {
      ni = vertCount;
      usedMap[oldIdx] = ni;
      vertCount += 1;
    }
    newIndices[k] = ni;
  }

  const outFur = new Float32Array(vertCount);
  const outPos = new Float32Array(vertCount * 3);
  const outNrm = new Float32Array(vertCount * 3);
  const outUv = new Float32Array(vertCount * 2);
  const outJnt = new Uint8Array(vertCount * 4);
  const outWgt = new Float32Array(vertCount * 4);

  const posMin = [Infinity, Infinity, Infinity];
  const posMax = [-Infinity, -Infinity, -Infinity];
  for (let oldIdx = 0; oldIdx < fur.length; oldIdx += 1) {
    const ni = usedMap[oldIdx];
    if (ni === -1) continue;
    outFur[ni] = cleanFur[oldIdx];
    for (let k = 0; k < 3; k += 1) {
      const p = pos[oldIdx * 3 + k];
      outPos[ni * 3 + k] = p;
      posMin[k] = Math.min(posMin[k], p);
      posMax[k] = Math.max(posMax[k], p);
      outNrm[ni * 3 + k] = nrm[oldIdx * 3 + k];
    }
    outUv[ni * 2] = uv[oldIdx * 2];
    outUv[ni * 2 + 1] = uv[oldIdx * 2 + 1];
    for (let k = 0; k < 4; k += 1) {
      outJnt[ni * 4 + k] = jnt[oldIdx * 4 + k];
      outWgt[ni * 4 + k] = wgt[oldIdx * 4 + k];
    }
  }

  // Export WebP textures: normal (1024), baseColor (2048), metallicRoughness (1024)
  const texSpecs = [
    { glbTexIdx: gltf.materials[0].normalTexture.index, file: 'fox_normal.webp', size: 1024, quality: 84 },
    { glbTexIdx: gltf.materials[0].pbrMetallicRoughness.baseColorTexture.index, file: 'fox_base.webp', size: 2048, quality: 86 },
    { glbTexIdx: gltf.materials[0].pbrMetallicRoughness.metallicRoughnessTexture.index, file: 'fox_mr.webp', size: 1024, quality: 82 }
  ];

  const outImages = [];
  const outTextures = [];
  let totalAssetBytes = 0;

  for (let i = 0; i < texSpecs.length; i += 1) {
    const spec = texSpecs[i];
    const imgIdx = gltf.textures[spec.glbTexIdx].source;
    const bv = gltf.bufferViews[gltf.images[imgIdx].bufferView];
    const rawBytes = bin.subarray(bv.byteOffset || 0, (bv.byteOffset || 0) + bv.byteLength);
    const outPath = path.join(outDir, spec.file);
    await sharp(rawBytes)
      .resize(spec.size, spec.size, { fit: 'fill' })
      .webp({ quality: spec.quality })
      .toFile(outPath);
    totalAssetBytes += fs.statSync(outPath).size;
    outImages.push({ uri: spec.file });
    outTextures.push({ sampler: 0, source: i });
  }

  const chunks = [];
  const bufferViews = [];
  const appendView = (typedArr, target) => {
    const raw = Buffer.from(typedArr.buffer, typedArr.byteOffset, typedArr.byteLength);
    const padded = pad4(raw);
    const byteOffset = chunks.reduce((a, b) => a + b.length, 0);
    chunks.push(padded);
    const bvIdx = bufferViews.length;
    const view = { buffer: 0, byteOffset, byteLength: raw.byteLength };
    if (target) view.target = target;
    bufferViews.push(view);
    return bvIdx;
  };

  const bvFur = appendView(outFur, 34962);
  const bvPos = appendView(outPos, 34962);
  const bvNrm = appendView(outNrm, 34962);
  const bvUv = appendView(outUv, 34962);
  const bvJnt = appendView(outJnt, 34962);
  const bvWgt = appendView(outWgt, 34962);
  const bvIdx = appendView(newIndices, 34963);
  const bvIbm = appendView(ibmBuf, undefined);

  const binBuf = Buffer.concat(chunks);
  const binPath = path.join(outDir, 'fox.bin');
  fs.writeFileSync(binPath, binBuf);
  totalAssetBytes += binBuf.length;

  const outGltf = {
    asset: { generator: 'convert-fox.mjs', version: '2.0' },
    scene: gltf.scene ?? 0,
    scenes: gltf.scenes,
    nodes: gltf.nodes,
    skins: [
      {
        name: gltf.skins[0].name,
        joints: gltf.skins[0].joints,
        inverseBindMatrices: 7
      }
    ],
    samplers: gltf.samplers,
    images: outImages,
    textures: outTextures,
    materials: [
      {
        name: 'FoxMaterial',
        doubleSided: true,
        normalTexture: { index: 0 },
        pbrMetallicRoughness: {
          baseColorTexture: { index: 1 },
          metallicRoughnessTexture: { index: 2 }
        }
      }
    ],
    meshes: [
      {
        name: gltf.meshes[0].name,
        primitives: [
          {
            attributes: {
              _FUR: 0,
              POSITION: 1,
              NORMAL: 2,
              TEXCOORD_0: 3,
              JOINTS_0: 4,
              WEIGHTS_0: 5
            },
            indices: 6,
            material: 0
          }
        ]
      }
    ],
    accessors: [
      { bufferView: bvFur, componentType: 5126, count: vertCount, type: 'SCALAR' },
      { bufferView: bvPos, componentType: 5126, count: vertCount, type: 'VEC3', min: posMin, max: posMax },
      { bufferView: bvNrm, componentType: 5126, count: vertCount, type: 'VEC3' },
      { bufferView: bvUv, componentType: 5126, count: vertCount, type: 'VEC2' },
      { bufferView: bvJnt, componentType: 5121, count: vertCount, type: 'VEC4' },
      { bufferView: bvWgt, componentType: 5126, count: vertCount, type: 'VEC4' },
      { bufferView: bvIdx, componentType: 5123, count: newIndices.length, type: 'SCALAR' },
      { bufferView: bvIbm, componentType: 5126, count: gltf.skins[0].joints.length, type: 'MAT4' }
    ],
    bufferViews,
    buffers: [{ uri: 'fox.bin', byteLength: binBuf.length }]
  };

  const gltfPath = path.join(outDir, 'fox.gltf');
  fs.writeFileSync(gltfPath, JSON.stringify(outGltf, null, 2));
  totalAssetBytes += fs.statSync(gltfPath).size;

  process.stdout.write(
    `Converted fox: verts=${vertCount}, tris=${newIndices.length / 3} (removedTail=${removedTris}), totalSize=${(totalAssetBytes / (1024 * 1024)).toFixed(2)} MiB\n`
  );
}

main().catch((err) => {
  process.stderr.write(String(err && err.stack ? err.stack : err) + '\n');
  process.exit(1);
});
