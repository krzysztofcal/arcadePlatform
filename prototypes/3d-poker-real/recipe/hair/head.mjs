// reads the head of a person: points in the space of the head bone, colours of the skin picture, triangles
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const SIZE = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 }, READ = { 5120: 'readInt8', 5121: 'readUInt8', 5122: 'readInt16LE', 5123: 'readUInt16LE', 5125: 'readUInt32LE', 5126: 'readFloatLE' };
const WIDE = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 }, FULL = { 5120: 127, 5121: 255, 5122: 32767, 5123: 65535 };

/** the head, or the body when `body` is set (both in the space of the head bone) */
export async function readHead(dir, name, body = false) {
  const g = JSON.parse(fs.readFileSync(path.join(dir, `${name}.gltf`))), bin = fs.readFileSync(path.join(dir, `${name}.bin`));
  const read = (n) => {
    const a = g.accessors[n], v = g.bufferViews[a.bufferView], w = WIDE[a.type], s = SIZE[a.componentType], step = v.byteStride || w * s, out = new Float32Array(a.count * w), from = (v.byteOffset || 0) + (a.byteOffset || 0);
    for (let i = 0; i < a.count; i += 1) for (let c = 0; c < w; c += 1) out[i * w + c] = bin[READ[a.componentType]](from + i * step + c * s) / (a.normalized ? FULL[a.componentType] : 1);
    return out;
  };
  const node = g.nodes.find((n) => n.mesh !== undefined && Boolean(g.meshes[n.mesh].primitives[0].targets) !== body), prim = g.meshes[node.mesh].primitives[0], skin = g.skins[node.skin];
  const bone = skin.joints.findIndex((j) => g.nodes[j].name === 'head'), M = read(skin.inverseBindMatrices).slice(bone * 16, bone * 16 + 16);
  const P = read(prim.attributes.POSITION), N = read(prim.attributes.NORMAL), uv = read(prim.attributes.TEXCOORD_0), joints = read(prim.attributes.JOINTS_0), weights = read(prim.attributes.WEIGHTS_0), index = Uint32Array.from(read(prim.indices)), n = P.length / 3;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), tied = new Float32Array(n);
  const mat = g.materials[prim.material], tex = g.textures[mat.pbrMetallicRoughness.baseColorTexture.index], img = g.images[tex.source ?? tex.extensions.EXT_texture_webp.source];
  const { data, info } = await sharp(path.join(dir, img.uri)).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < n; i += 1) {
    for (let r = 0; r < 3; r += 1) {
      pos[i * 3 + r] = M[r] * P[i * 3] + M[4 + r] * P[i * 3 + 1] + M[8 + r] * P[i * 3 + 2] + M[12 + r];
      nor[i * 3 + r] = M[r] * N[i * 3] + M[4 + r] * N[i * 3 + 1] + M[8 + r] * N[i * 3 + 2];
    }
    const x = Math.min(info.width - 1, Math.max(0, Math.round(uv[i * 2] * info.width - 0.5))), y = Math.min(info.height - 1, Math.max(0, Math.round(uv[i * 2 + 1] * info.height - 0.5)));
    for (let c = 0; c < 3; c += 1) col[i * 3 + c] = data[(y * info.width + x) * info.channels + c] / 255;
    for (let c = 0; c < 4; c += 1) if (joints[i * 4 + c] === bone) tied[i] += weights[i * 4 + c];
  }
  // from the space of the head bone back to that of the file (the bone only turns and moves)
  const size = M[0] ** 2 + M[1] ** 2 + M[2] ** 2, back = (p) => [0, 1, 2].map((r) => [0, 1, 2].reduce((v, c) => v + M[r * 4 + c] * (p[c] - M[12 + c]), 0) / size);
  return { raw: P, back, name, n, pos, nor, col, tied, index, uv, image: { data, ...info } };
}
