import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const FOX_GLB =
  '/mnt/HC_Volume_107462648/copilot-work/agy-3d-poker-prototype-runtime/artifacts/fox-model/fox_rigged.glb';
const MODELS_DIR =
  '/mnt/HC_Volume_107462648/copilot-work/agy-3d-poker-prototype-runtime/artifacts/models';

const CHARACTER_PRESETS = {
  fox: {
    glb: FOX_GLB,
    materialName: 'FoxMaterial',
    baseSize: 2048,
    normalSize: 1024,
    mrSize: 1024,
    baseQuality: 85,
    normalQuality: 82,
    mrQuality: 80,
    trimBelowY: -0.38,
    removeTailStump: true,
    tuckBackZ: -0.135,
    keepFur: true
  },
  cat: {
    glb: path.join(MODELS_DIR, 'cat_rigged.glb'),
    materialName: 'CatMaterial',
    baseSize: 1024,
    normalSize: 512,
    mrSize: 512,
    baseQuality: 84,
    normalQuality: 82,
    mrQuality: 80,
    trimBelowY: -0.38,
    tuckBackZ: -0.125,
    keepFur: true
  },
  panda: {
    glb: path.join(MODELS_DIR, 'panda_rigged.glb'),
    materialName: 'PandaMaterial',
    baseSize: 1024,
    normalSize: 512,
    mrSize: 512,
    baseQuality: 84,
    normalQuality: 82,
    mrQuality: 80,
    trimBelowY: -0.37,
    tuckBackZ: -0.125,
    keepFur: true
  },
  alien: {
    glb: path.join(MODELS_DIR, 'alien_rigged.glb'),
    materialName: 'AlienMaterial',
    baseSize: 1024,
    normalSize: 512,
    mrSize: 512,
    baseQuality: 84,
    normalQuality: 82,
    mrQuality: 80,
    trimBelowY: -0.37,
    tuckBackZ: -0.125,
    keepFur: false
  },
  wizard: {
    glb: path.join(MODELS_DIR, 'wizard_rigged.glb'),
    materialName: 'WizardMaterial',
    baseSize: 1024,
    normalSize: 512,
    mrSize: 512,
    baseQuality: 84,
    normalQuality: 82,
    mrQuality: 80,
    trimBelowY: -0.37,
    tuckBackZ: -0.132,
    keepFur: true
  },
  robot: {
    glb: path.join(MODELS_DIR, 'robot_rigged.glb'),
    materialName: 'RobotMaterial',
    baseSize: 1024,
    normalSize: 512,
    mrSize: 512,
    baseQuality: 84,
    normalQuality: 82,
    mrQuality: 80,
    trimBelowY: -0.37,
    tuckBackZ: -0.125,
    keepFur: false
  }
};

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

function packOctByteNormal(nx, ny, nz, outArr, off) {
  const len = Math.hypot(nx, ny, nz) || 1;
  outArr[off] = Math.max(-127, Math.min(127, Math.round((nx / len) * 127)));
  outArr[off + 1] = Math.max(-127, Math.min(127, Math.round((ny / len) * 127)));
  outArr[off + 2] = Math.max(-127, Math.min(127, Math.round((nz / len) * 127)));
  outArr[off + 3] = 0; // 4-byte aligned stride for WebGL2 INT8 normalized VEC3 / VEC4
}

export async function convertCharacter(name, overrideGlb, overrideOutDir) {
  const preset = CHARACTER_PRESETS[name];
  if (!preset) {
    throw new Error(`Unknown character "${name}". Expected one of: ${Object.keys(CHARACTER_PRESETS).join(', ')}`);
  }

  const glbPath = overrideGlb || preset.glb;
  const outDir = overrideOutDir || path.join(__dirname, 'assets', name);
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
  const srcPos = readAccessorSlice(gltf, bin, prim.attributes.POSITION);
  const pos = new Float32Array(srcPos); // copy so back-tuck mutations are safe
  const nrm = readAccessorSlice(gltf, bin, prim.attributes.NORMAL);
  const uv = readAccessorSlice(gltf, bin, prim.attributes.TEXCOORD_0);
  const fur = prim.attributes._FUR !== undefined ? readAccessorSlice(gltf, bin, prim.attributes._FUR) : null;
  const jnt = readAccessorSlice(gltf, bin, prim.attributes.JOINTS_0);
  const wgt = readAccessorSlice(gltf, bin, prim.attributes.WEIGHTS_0);
  const srcIndices = readAccessorSlice(gltf, bin, prim.indices);
  const ibmBuf = (() => {
    const bv = gltf.bufferViews[gltf.accessors[gltf.skins[0].inverseBindMatrices].bufferView];
    const off = bv.byteOffset || 0;
    return Buffer.from(bin.subarray(off, off + bv.byteLength));
  })();

  // Gently tuck lower-back torso/robe vertices forward so nothing ever protrudes through chair backrests
  const totalVertsSrc = pos.length / 3;
  let tuckedBackVerts = 0;
  if (typeof preset.tuckBackZ === 'number') {
    for (let i = 0; i < totalVertsSrc; i += 1) {
      const vx = pos[i * 3];
      const vy = pos[i * 3 + 1];
      const vz = pos[i * 3 + 2];
      if (vy < -0.10 && Math.abs(vx) < 0.22 && vz < preset.tuckBackZ) {
        const blend = Math.min(1, (-0.10 - vy) / 0.14);
        pos[i * 3 + 2] = vz + (preset.tuckBackZ - vz) * blend;
        tuckedBackVerts += 1;
      }
    }
  }

  // Trim below-cushion triangles (buried inside chair seat cushion) and Fox tail stump
  const keptIndices = [];
  let removedTris = 0;
  for (let t = 0; t < srcIndices.length; t += 3) {
    const i0 = srcIndices[t];
    const i1 = srcIndices[t + 1];
    const i2 = srcIndices[t + 2];
    const cy = (pos[i0 * 3 + 1] + pos[i1 * 3 + 1] + pos[i2 * 3 + 1]) / 3;
    const cz = (pos[i0 * 3 + 2] + pos[i1 * 3 + 2] + pos[i2 * 3 + 2]) / 3;
    const minZ = Math.min(pos[i0 * 3 + 2], pos[i1 * 3 + 2], pos[i2 * 3 + 2]);

    if (typeof preset.trimBelowY === 'number' && cy < preset.trimBelowY) {
      removedTris += 1;
      continue;
    }
    if (preset.removeTailStump && cy < -0.16 && (cz < -0.064 || (cy < -0.29 && minZ < -0.062))) {
      removedTris += 1;
      continue;
    }
    keptIndices.push(i0, i1, i2);
  }

  // Filter _FUR: keep head/paws (and wizard beard/hair); zero stray lower-torso fur
  const hasFurAttr = Boolean(fur && preset.keepFur);
  const cleanFur = hasFurAttr ? new Float32Array(totalVertsSrc) : null;
  if (cleanFur) {
    for (let i = 0; i < totalVertsSrc; i += 1) {
      const y = pos[i * 3 + 1];
      const x = pos[i * 3];
      cleanFur[i] = y < 0.02 && Math.abs(x) < 0.18 ? 0 : fur[i];
    }
  }

  // Compact referenced vertices
  const usedMap = new Int32Array(totalVertsSrc).fill(-1);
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

  const outFur = hasFurAttr ? new Uint8Array(vertCount) : null;
  const outPos = new Float32Array(vertCount * 3);
  const outNrm = new Int8Array(vertCount * 3);
  const outUv = new Uint16Array(vertCount * 2);
  const outJnt = new Uint8Array(vertCount * 4);
  const outWgt = new Uint8Array(vertCount * 4);

  const posMin = [Infinity, Infinity, Infinity];
  const posMax = [-Infinity, -Infinity, -Infinity];
  for (let oldIdx = 0; oldIdx < totalVertsSrc; oldIdx += 1) {
    const ni = usedMap[oldIdx];
    if (ni === -1) continue;
    if (outFur) {
      outFur[ni] = Math.max(0, Math.min(255, Math.round(cleanFur[oldIdx] * 255)));
    }
    for (let k = 0; k < 3; k += 1) {
      const p = pos[oldIdx * 3 + k];
      outPos[ni * 3 + k] = p;
      posMin[k] = Math.min(posMin[k], p);
      posMax[k] = Math.max(posMax[k], p);
    }
    // Quantize normalized normals as INT8 (-127..127)
    const nx = nrm[oldIdx * 3];
    const ny = nrm[oldIdx * 3 + 1];
    const nz = nrm[oldIdx * 3 + 2];
    const nLen = Math.hypot(nx, ny, nz) || 1;
    outNrm[ni * 3] = Math.max(-127, Math.min(127, Math.round((nx / nLen) * 127)));
    outNrm[ni * 3 + 1] = Math.max(-127, Math.min(127, Math.round((ny / nLen) * 127)));
    outNrm[ni * 3 + 2] = Math.max(-127, Math.min(127, Math.round((nz / nLen) * 127)));

    // Quantize UVs [0..1] as UNSIGNED_SHORT normalized
    outUv[ni * 2] = Math.max(0, Math.min(65535, Math.round(Math.max(0, Math.min(1, uv[oldIdx * 2])) * 65535)));
    outUv[ni * 2 + 1] = Math.max(
      0,
      Math.min(65535, Math.round(Math.max(0, Math.min(1, uv[oldIdx * 2 + 1])) * 65535))
    );

    // Pack weights as normalized UINT8 summing cleanly to 255
    let wSum = 0;
    let maxWIdx = 0;
    let maxWVal = -1;
    for (let k = 0; k < 4; k += 1) {
      outJnt[ni * 4 + k] = jnt[oldIdx * 4 + k];
      const wq = Math.max(0, Math.min(255, Math.round(wgt[oldIdx * 4 + k] * 255)));
      outWgt[ni * 4 + k] = wq;
      wSum += wq;
      if (wq > maxWVal) {
        maxWVal = wq;
        maxWIdx = k;
      }
    }
    if (wSum > 0 && wSum !== 255) {
      outWgt[ni * 4 + maxWIdx] = Math.max(0, Math.min(255, outWgt[ni * 4 + maxWIdx] + (255 - wSum)));
    }
  }

  // Note: GLTF 2.0 requires NORMAL byteStride >= 4 or unpadded? Wait: packed VEC3 INT8 = 3 bytes,
  // glTF spec mandates vertex attribute byteOffset/byteStride multiples of 4 for bufferViews!
  // Store VEC3 INT8 in a byteStride=4 bufferView so WebGL2 alignment is always 4-byte valid.
  const alignedNrm = Buffer.alloc(vertCount * 4);
  for (let i = 0; i < vertCount; i += 1) {
    alignedNrm.writeInt8(outNrm[i * 3], i * 4);
    alignedNrm.writeInt8(outNrm[i * 3 + 1], i * 4 + 1);
    alignedNrm.writeInt8(outNrm[i * 3 + 2], i * 4 + 2);
  }
  const alignedFur = outFur ? Buffer.alloc(vertCount * 4) : null;
  if (alignedFur) {
    for (let i = 0; i < vertCount; i += 1) {
      alignedFur.writeUInt8(outFur[i], i * 4);
    }
  }

  const texSpecs = [
    { glbTexIdx: gltf.materials[0].normalTexture.index, file: `${name}_normal.webp`, size: preset.normalSize, quality: preset.normalQuality },
    { glbTexIdx: gltf.materials[0].pbrMetallicRoughness.baseColorTexture.index, file: `${name}_base.webp`, size: preset.baseSize, quality: preset.baseQuality },
    { glbTexIdx: gltf.materials[0].pbrMetallicRoughness.metallicRoughnessTexture.index, file: `${name}_mr.webp`, size: preset.mrSize, quality: preset.mrQuality }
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
  const appendView = (bufOrTyped, target, byteStride) => {
    const raw = Buffer.isBuffer(bufOrTyped)
      ? bufOrTyped
      : Buffer.from(bufOrTyped.buffer, bufOrTyped.byteOffset, bufOrTyped.byteLength);
    const padded = pad4(raw);
    const byteOffset = chunks.reduce((a, b) => a + b.length, 0);
    chunks.push(padded);
    const bvIdx = bufferViews.length;
    const view = { buffer: 0, byteOffset, byteLength: raw.byteLength };
    if (target) view.target = target;
    if (byteStride) view.byteStride = byteStride;
    bufferViews.push(view);
    return bvIdx;
  };

  const accessors = [];
  const attrs = {};
  const addAcc = (acc) => {
    const idx = accessors.length;
    accessors.push(acc);
    return idx;
  };

  if (alignedFur) {
    const bvFur = appendView(alignedFur, 34962, 4);
    attrs._FUR = addAcc({ bufferView: bvFur, componentType: 5121, normalized: true, count: vertCount, type: 'SCALAR' });
  }
  const bvPos = appendView(outPos, 34962);
  attrs.POSITION = addAcc({ bufferView: bvPos, componentType: 5126, count: vertCount, type: 'VEC3', min: posMin, max: posMax });
  const bvNrm = appendView(alignedNrm, 34962, 4);
  attrs.NORMAL = addAcc({ bufferView: bvNrm, componentType: 5120, normalized: true, count: vertCount, type: 'VEC3' });
  const bvUv = appendView(outUv, 34962);
  attrs.TEXCOORD_0 = addAcc({ bufferView: bvUv, componentType: 5123, normalized: true, count: vertCount, type: 'VEC2' });
  const bvJnt = appendView(outJnt, 34962);
  attrs.JOINTS_0 = addAcc({ bufferView: bvJnt, componentType: 5121, count: vertCount, type: 'VEC4' });
  const bvWgt = appendView(outWgt, 34962);
  attrs.WEIGHTS_0 = addAcc({ bufferView: bvWgt, componentType: 5121, normalized: true, count: vertCount, type: 'VEC4' });
  const bvIdx = appendView(newIndices, 34963);
  const accIdx = addAcc({ bufferView: bvIdx, componentType: 5123, count: newIndices.length, type: 'SCALAR' });
  const bvIbm = appendView(ibmBuf, undefined);
  const accIbm = addAcc({ bufferView: bvIbm, componentType: 5126, count: gltf.skins[0].joints.length, type: 'MAT4' });

  const binBuf = Buffer.concat(chunks);
  const binPath = path.join(outDir, `${name}.bin`);
  fs.writeFileSync(binPath, binBuf);
  totalAssetBytes += binBuf.length;

  const outGltf = {
    asset: { generator: 'convert-character.mjs', version: '2.0' },
    scene: gltf.scene ?? 0,
    scenes: gltf.scenes,
    nodes: gltf.nodes,
    skins: [
      {
        name: gltf.skins[0].name,
        joints: gltf.skins[0].joints,
        inverseBindMatrices: accIbm
      }
    ],
    samplers: gltf.samplers,
    images: outImages,
    textures: outTextures,
    materials: [
      {
        name: preset.materialName,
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
            attributes: attrs,
            indices: accIdx,
            material: 0
          }
        ]
      }
    ],
    accessors,
    bufferViews,
    buffers: [{ uri: `${name}.bin`, byteLength: binBuf.length }]
  };

  const gltfPath = path.join(outDir, `${name}.gltf`);
  fs.writeFileSync(gltfPath, JSON.stringify(outGltf, null, 2));
  totalAssetBytes += fs.statSync(gltfPath).size;

  process.stdout.write(
    `Converted ${name}: verts=${vertCount}, tris=${newIndices.length / 3} (removed=${removedTris}, tucked=${tuckedBackVerts}), size=${(totalAssetBytes / (1024 * 1024)).toFixed(2)} MiB (${Math.round(totalAssetBytes / 1024)} KB)\n`
  );
  return totalAssetBytes;
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const arg = process.argv[2] || 'fox';
  if (arg === 'all') {
    let sum = 0;
    for (const name of Object.keys(CHARACTER_PRESETS)) {
      sum += await convertCharacter(name);
    }
    process.stdout.write(`ALL 6 CHARACTERS TOTAL: ${(sum / (1024 * 1024)).toFixed(2)} MiB (${sum} bytes)\n`);
  } else {
    await convertCharacter(arg, process.argv[3], process.argv[4]);
  }
}
