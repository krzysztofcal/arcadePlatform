import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as cloneSkinnedScene } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { solveTwoBoneIK } from './ik.js';
import { SEAT_LAYOUT, TABLE_Y } from './table.js';
import { createPoseState, computeCharacterPose } from './character-pose.js';
import { klog } from './klog.js';

export const SCULPTED_MODEL_NAMES = ['fox', 'cat', 'panda', 'alien', 'wizard', 'robot'];

const _yAxis = new THREE.Vector3(0, 1, 0);
const _xAxis = new THREE.Vector3(1, 0, 0);
const _zAxis = new THREE.Vector3(0, 0, 1);

const CHARACTER_CONFIGS = {
  fox: {
    id: 'fox',
    modeId: 0,
    seatIndex: 0,
    url: './assets/fox/fox.gltf',
    scale: 1.12,
    baseY: 0.955,
    baseZ: -0.012,
    shellsHigh: [8, 5, 3],
    shellsLow: 4,
    furMode: 0, // 0=fox, 1=whiteFur, 2=beard
    sheen: 0.48,
    sheenRoughness: 0.65,
    sheenColor: 0x88c4ff,
    furSheenColor: 0x98d4ff,
    eyes: {
      posX: 0.049,
      posY: 0.199,
      posZ: 0.158,
      yaw: 0.19,
      pitch: -0.04,
      roll: -0.03,
      radius: 0.0185,
      scale: [1.02, 0.86, 0.42],
      lidColor: 0x2a7cd0,
      lidSheen: 0x98d4ff
    },
    restHandL: [0.165, 0.776, 0.36],
    restHandR: [-0.185, 0.776, 0.36]
  },
  cat: {
    id: 'cat',
    modeId: 1,
    seatIndex: 5,
    url: './assets/cat/cat.gltf',
    scale: 1.12,
    baseY: 0.952,
    baseZ: 0.006,
    shellsHigh: [7, 4, 2],
    shellsLow: 0,
    furMode: 1,
    sheen: 0.42,
    sheenRoughness: 0.72,
    sheenColor: 0xdce4ee,
    furSheenColor: 0xdde6f0,
    eyes: {
      posX: 0.063,
      posY: 0.214,
      posZ: 0.104,
      yaw: 0.12,
      pitch: -0.02,
      roll: -0.02,
      radius: 0.0170,
      scale: [1.04, 0.86, 0.44],
      lidColor: 0xe6eaef,
      lidSheen: 0xffffff
    },
    restHandL: [0.165, 0.776, 0.38],
    restHandR: [-0.185, 0.776, 0.38]
  },
  panda: {
    id: 'panda',
    modeId: 2,
    seatIndex: 1,
    url: './assets/panda/panda.gltf',
    scale: 1.12,
    baseY: 0.954,
    baseZ: 0.004,
    shellsHigh: [6, 3, 2],
    shellsLow: 0,
    furMode: 1,
    sheen: 0.44,
    sheenRoughness: 0.70,
    sheenColor: 0xe6e0ea,
    furSheenColor: 0xd8dee6,
    eyes: {
      posX: 0.054,
      posY: 0.225,
      posZ: 0.124,
      yaw: 0.13,
      pitch: -0.02,
      roll: -0.02,
      radius: 0.0175,
      scale: [1.04, 0.90, 0.56],
      lidColor: 0x1b1c22,
      lidSheen: 0x454852
    },
    restHandL: [0.165, 0.776, 0.43],
    restHandR: [-0.185, 0.776, 0.43]
  },
  alien: {
    id: 'alien',
    modeId: 3,
    seatIndex: 2,
    url: './assets/alien/alien.gltf',
    scale: 1.12,
    baseY: 0.954,
    baseZ: 0.002,
    shellsHigh: [0, 0, 0],
    shellsLow: 0,
    furMode: 0,
    sheen: 0.58,
    sheenRoughness: 0.42,
    sheenColor: 0x8ad8ff,
    iridescence: 0.38,
    eyes: {
      posX: 0.070,
      posY: 0.178,
      posZ: 0.118,
      yaw: 0.42,
      pitch: -0.03,
      roll: 0.08,
      radius: 0.029,
      scale: [1.10, 0.88, 0.34],
      lidColor: 0x7b63b8,
      lidSheen: 0xa694dc
    },
    restHandL: [0.165, 0.776, 0.43],
    restHandR: [-0.185, 0.776, 0.43]
  },
  wizard: {
    id: 'wizard',
    modeId: 4,
    seatIndex: 3,
    url: './assets/wizard/wizard.gltf',
    scale: 1.12,
    baseY: 0.952,
    baseZ: 0.014,
    shellsHigh: [8, 6, 4],
    shellsLow: 0,
    furMode: 2,
    sheen: 0.46,
    sheenRoughness: 0.78,
    sheenColor: 0xc2b0d8,
    furSheenColor: 0xe6e8f0,
    eyes: {
      posX: 0.045,
      posY: 0.218,
      posZ: 0.114,
      yaw: 0.10,
      pitch: 0.02,
      roll: 0.0,
      radius: 0.014,
      scale: [1.05, 0.84, 0.44],
      lidColor: 0xc79578,
      lidSheen: 0xe0b59c
    },
    restHandL: [0.165, 0.776, 0.43],
    restHandR: [-0.185, 0.776, 0.43]
  },
  robot: {
    id: 'robot',
    modeId: 5,
    seatIndex: 4,
    url: './assets/robot/robot.gltf',
    scale: 1.12,
    baseY: 0.954,
    baseZ: 0.004,
    shellsHigh: [0, 0, 0],
    shellsLow: 0,
    furMode: 0,
    sheen: 0.16,
    sheenRoughness: 0.45,
    sheenColor: 0xaad8ff,
    eyes: null,
    restHandL: [0.165, 0.776, 0.43],
    restHandR: [-0.185, 0.776, 0.43]
  }
};

function createEnhancedBaseMaterial(srcMat, cfg) {
  const mat = new THREE.MeshPhysicalMaterial({
    map: srcMat.map || null,
    normalMap: srcMat.normalMap || null,
    normalScale: new THREE.Vector2(cfg.id === 'wizard' ? 0.72 : 0.85, cfg.id === 'wizard' ? 0.72 : 0.85),
    roughnessMap: srcMat.roughnessMap || null,
    metalnessMap: srcMat.metalnessMap || null,
    roughness: cfg.id === 'robot' ? 0.34 : 0.88,
    metalness: cfg.id === 'robot' ? 0.65 : 0.02,
    sheen: cfg.sheen ?? 0.45,
    sheenRoughness: cfg.sheenRoughness ?? 0.65,
    sheenColor: new THREE.Color(cfg.sheenColor ?? 0xffffff),
    iridescence: cfg.iridescence ?? 0.0,
    iridescenceIOR: 1.38,
    clearcoat: cfg.id === 'wizard' ? 0.01 : 1.0,
    clearcoatRoughness: cfg.id === 'wizard' ? 1.0 : (cfg.id === 'robot' ? 0.12 : 0.16),
    side: THREE.DoubleSide
  });

  if (mat.map) mat.map.anisotropy = 4;
  const modeVal = cfg.modeId;

  // All 6 sculpted characters share ONE unified PBR shader program keyed by uniform uCharMode (0..5)
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uCharMode = { value: modeVal };

    shader.vertexShader = shader.vertexShader.replace(
      'void main() {',
      'attribute float _fur;\nattribute vec3 aRestPos;\nvarying float vFur;\nvarying vec3 vRestPos;\nvoid main() {\n  vFur = _fur;\n  vRestPos = aRestPos;'
    );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        'void main() {',
        'uniform float uCharMode;\nvarying float vFur;\nvarying vec3 vRestPos;\nvoid main() {'
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        if (uCharMode < 0.5) {
          diffuseColor.rgb = pow(max(diffuseColor.rgb, vec3(0.0001)), vec3(1.06));
        } else if (uCharMode < 1.5) {
          float furArea = smoothstep(0.05, 0.25, vFur);
          diffuseColor.rgb = mix(diffuseColor.rgb, clamp(diffuseColor.rgb * 0.88 + vec3(0.02), vec3(0.0), vec3(0.84)), furArea);
        } else if (uCharMode < 2.5) {
          float furArea = smoothstep(0.05, 0.25, vFur);
          float whitePx = smoothstep(0.45, 0.75, min(min(diffuseColor.r, diffuseColor.g), diffuseColor.b));
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 0.88, furArea * whitePx);
        } else if (uCharMode > 3.5 && uCharMode < 4.5) {
          // Tone down wizard's overly red baked cheeks on face front
          float faceBox = smoothstep(0.02, 0.07, vRestPos.z) * (1.0 - smoothstep(0.08, 0.12, abs(vRestPos.x))) * smoothstep(0.13, 0.17, vRestPos.y) * (1.0 - smoothstep(0.24, 0.27, vRestPos.y));
          float redExcess = max(0.0, diffuseColor.r - max(diffuseColor.g, diffuseColor.b));
          float warmSkin = faceBox * smoothstep(0.04, 0.16, redExcess) * step(diffuseColor.b, 0.58);
          diffuseColor.r -= redExcess * 0.66 * warmSkin;
          diffuseColor.g += redExcess * 0.14 * warmSkin;
          diffuseColor.b += redExcess * 0.08 * warmSkin;
        } else if (uCharMode > 2.5 && uCharMode < 3.5) {
          float jacketZone = (1.0 - smoothstep(0.025, 0.055, vRestPos.y)) * (1.0 - smoothstep(0.285, 0.305, abs(vRestPos.x))) * smoothstep(-0.37, -0.32, vRestPos.y);
          float orbMask = step(0.055, vRestPos.z) * (1.0 - step(0.055, abs(vRestPos.x))) * step(-0.04, vRestPos.y);
          float cleanJacket = jacketZone * (1.0 - orbMask);
          float bleed = smoothstep(0.02, 0.12, diffuseColor.b - diffuseColor.r);
          float lumJ = dot(diffuseColor.rgb, vec3(0.30, 0.59, 0.11));
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(max(0.55, lumJ)), cleanJacket * bleed * 0.92);
        }`
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
        if (uCharMode < 0.5) {
          float hoodieMask = (1.0 - smoothstep(0.02, 0.08, vFur)) * smoothstep(-0.35, -0.31, vRestPos.y) * (1.0 - smoothstep(0.11, 0.15, vRestPos.y)) * (1.0 - smoothstep(0.185, 0.21, abs(vRestPos.x)));
          if (hoodieMask > 0.01) {
            float wx = cos(vRestPos.x * 520.0 + vRestPos.z * 140.0) * sin(vRestPos.y * 520.0);
            float wy = sin(vRestPos.x * 520.0 + vRestPos.z * 140.0) * cos(vRestPos.y * 520.0);
            normal = normalize(normal + vec3(wx, wy, 0.0) * (0.13 * hoodieMask));
          }
        } else if (uCharMode > 3.5 && uCharMode < 4.5) {
          float woolMask = (1.0 - smoothstep(0.04, 0.12, vFur)) * (step(vRestPos.y, 0.13) + step(0.26, vRestPos.y));
          if (woolMask > 0.01) {
            float wx = cos(vRestPos.x * 380.0 + vRestPos.y * 190.0) * sin(vRestPos.z * 380.0);
            float wy = sin(vRestPos.x * 380.0) * cos(vRestPos.y * 380.0 + vRestPos.z * 160.0);
            normal = normalize(normal + vec3(wx, wy, 0.0) * (0.11 * min(1.0, woolMask)));
          }
        } else if (uCharMode > 4.5) {
          float metalVal = smoothstep(0.25, 0.55, diffuseColor.r - diffuseColor.b * 0.4);
          if (metalVal > 0.05) {
            float brush = sin(vRestPos.y * 460.0 + vRestPos.x * 80.0);
            normal = normalize(normal + vec3(brush * 0.06, brush * 0.02, 0.0) * metalVal);
          }
        }`
      )
      .replace(
        '#include <lights_physical_fragment>',
        `#include <lights_physical_fragment>
        if (uCharMode < 0.5) {
          float noseMask = smoothstep(0.142, 0.156, vRestPos.z) * (1.0 - smoothstep(0.024, 0.036, abs(vRestPos.x))) * smoothstep(0.165, 0.182, vRestPos.y) * (1.0 - smoothstep(0.214, 0.230, vRestPos.y));
          float hoodieRoughMask = (1.0 - smoothstep(0.02, 0.08, vFur)) * smoothstep(-0.36, -0.30, vRestPos.y) * (1.0 - smoothstep(0.12, 0.16, vRestPos.y));
          material.clearcoat = noseMask * 0.96;
          material.roughness = mix(material.roughness, 0.94, hoodieRoughMask * 0.75);
          material.roughness = mix(material.roughness, 0.12, noseMask);
          if (vFur > 0.08) {
            material.diffuseColor *= mix(1.0, 0.78, smoothstep(0.08, 0.45, vFur));
            material.diffuseContribution = material.diffuseColor * (1.0 - material.metalness);
          }
        } else if (uCharMode < 1.5) {
          float bowArea = smoothstep(0.00, 0.025, vRestPos.y) * (1.0 - smoothstep(0.065, 0.095, vRestPos.y)) * (1.0 - smoothstep(0.055, 0.085, abs(vRestPos.x))) * smoothstep(0.035, 0.065, vRestPos.z);
          float vestArea = (1.0 - smoothstep(-0.02, 0.04, vRestPos.y)) * (1.0 - step(0.18, abs(vRestPos.x)));
          material.roughness = mix(material.roughness, 0.90, vestArea * 0.85);
          material.roughness = mix(material.roughness, 0.30, bowArea);
          material.clearcoat = bowArea * 0.22;
          if (vFur > 0.06) {
            material.roughness = max(material.roughness, 0.84);
            material.diffuseColor *= mix(1.0, 0.76, smoothstep(0.06, 0.45, vFur));
            material.diffuseContribution = material.diffuseColor * (1.0 - material.metalness);
          }
        } else if (uCharMode < 2.5) {
          float headphoneMask = smoothstep(0.115, 0.140, abs(vRestPos.x)) * smoothstep(0.14, 0.18, vRestPos.y) * (1.0 - smoothstep(0.28, 0.32, vRestPos.y)) * step(vFur, 0.05);
          material.clearcoat = headphoneMask * 0.28;
          material.roughness = mix(0.90, 0.36, headphoneMask);
          if (vFur > 0.06) {
            material.roughness = max(material.roughness, 0.86);
            material.diffuseColor *= mix(1.0, 0.76, smoothstep(0.06, 0.45, vFur));
            material.diffuseContribution = material.diffuseColor * (1.0 - material.metalness);
          }
        } else if (uCharMode < 3.5) {
          float isJacket = (1.0 - smoothstep(0.02, 0.075, vRestPos.y)) * (1.0 - step(0.185, abs(vRestPos.x)) * smoothstep(0.0, 0.04, abs(vRestPos.x) - 0.19));
          float sat = max(max(material.diffuseColor.r, material.diffuseColor.g), material.diffuseColor.b) - min(min(material.diffuseColor.r, material.diffuseColor.g), material.diffuseColor.b);
          float silverMask = isJacket * (1.0 - smoothstep(0.08, 0.18, sat));
          float skinMask = (1.0 - silverMask) * smoothstep(0.02, 0.15, sat);
          float isGem = step(0.08, material.diffuseColor.g - material.diffuseColor.r) * step(0.08, material.diffuseColor.b - material.diffuseColor.r);
          material.metalness = mix(material.metalness, 0.88, silverMask);
          material.roughness = mix(material.roughness, 0.26, silverMask);
          material.roughness = mix(material.roughness, 0.56, skinMask);
          material.clearcoat = isGem * 0.95;
          material.diffuseColor += vec3(0.20, 0.11, 0.28) * (skinMask * 0.08);
          material.diffuseContribution = material.diffuseColor * (1.0 - material.metalness);
        } else if (uCharMode < 4.5) {
          float faceMask = smoothstep(0.03, 0.08, vRestPos.z) * (1.0 - smoothstep(0.075, 0.11, abs(vRestPos.x))) * smoothstep(0.14, 0.17, vRestPos.y) * (1.0 - smoothstep(0.24, 0.27, vRestPos.y)) * (1.0 - smoothstep(0.02, 0.10, vFur));
          float robeMask = clamp(step(vRestPos.y, 0.13) + step(0.26, vRestPos.y), 0.0, 1.0) * (1.0 - smoothstep(0.02, 0.10, vFur));
          material.clearcoat = 0.0;
          material.roughness = mix(material.roughness, 0.74, faceMask);
          material.roughness = mix(material.roughness, 0.95, robeMask * 0.90);
          if (vFur > 0.06) {
            material.diffuseColor *= mix(1.0, 0.78, smoothstep(0.06, 0.45, vFur));
            material.diffuseContribution = material.diffuseColor * (1.0 - material.metalness);
          }
        } else {
          float goldArmor = smoothstep(0.10, 0.26, material.diffuseColor.r - material.diffuseColor.b) * smoothstep(0.18, 0.40, material.diffuseColor.r);
          float visorArea = smoothstep(0.105, 0.125, vRestPos.z) * smoothstep(0.12, 0.145, vRestPos.y) * (1.0 - smoothstep(0.185, 0.205, vRestPos.y)) * (1.0 - smoothstep(0.085, 0.108, abs(vRestPos.x)));
          float finArea = smoothstep(0.25, 0.30, vRestPos.y) * (1.0 - smoothstep(0.028, 0.048, abs(vRestPos.x)));
          material.metalness = mix(0.45, 0.88, goldArmor);
          material.roughness = mix(0.46, 0.25, goldArmor);
          material.metalness = mix(material.metalness, 0.08, visorArea);
          material.roughness = mix(material.roughness, 0.08, visorArea);
          material.clearcoat = max(visorArea * 1.0, finArea * 0.85);
          material.clearcoatRoughness = 0.06;
        }`
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        if (uCharMode > 2.5 && uCharMode < 3.5) {
          float isTealGlow = step(0.12, diffuseColor.g - diffuseColor.r) * step(0.12, diffuseColor.b - diffuseColor.r);
          totalEmissiveRadiance += vec3(0.04, 0.34, 0.36) * isTealGlow;
        } else if (uCharMode > 4.5) {
          float visorBox = smoothstep(0.100, 0.122, vRestPos.z) * smoothstep(0.125, 0.145, vRestPos.y) * (1.0 - smoothstep(0.185, 0.205, vRestPos.y)) * (1.0 - smoothstep(0.088, 0.112, abs(vRestPos.x)));
          float cyanMask = visorBox * smoothstep(0.05, 0.22, diffuseColor.b - diffuseColor.r);
          float finGlow = smoothstep(0.25, 0.30, vRestPos.y) * (1.0 - smoothstep(0.028, 0.048, abs(vRestPos.x))) * smoothstep(0.08, 0.24, diffuseColor.b - diffuseColor.r);
          totalEmissiveRadiance += vec3(0.14, 0.92, 1.45) * cyanMask + vec3(0.10, 0.36, 0.88) * (finGlow * 0.48);
        }`
      );
  };
  mat.customProgramCacheKey = () => 'sculpted_base_shared_v3';
  return mat;
}

function buildInterleavedFurShellGeometry(baseGeo, maxShells) {
  const posAttr = baseGeo.attributes.position;
  const nrmAttr = baseGeo.attributes.normal;
  const uvAttr = baseGeo.attributes.uv;
  const furAttr = baseGeo.attributes._fur || baseGeo.attributes._FUR;
  const skinIdxAttr = baseGeo.attributes.skinIndex;
  const skinWgtAttr = baseGeo.attributes.skinWeight;
  const srcIndex = baseGeo.index;

  if (!furAttr || !srcIndex || !skinIdxAttr || !skinWgtAttr || maxShells <= 0) return null;

  const furVertSet = new Int32Array(posAttr.count).fill(-1);
  const subVerts = [];
  const subTris = [];
  for (let t = 0; t < srcIndex.count; t += 3) {
    const i0 = srcIndex.getX(t);
    const i1 = srcIndex.getX(t + 1);
    const i2 = srcIndex.getX(t + 2);
    const maxF = Math.max(furAttr.getX(i0), furAttr.getX(i1), furAttr.getX(i2));
    if (maxF <= 0.015) continue;
    const mapped = [i0, i1, i2].map((vi) => {
      if (furVertSet[vi] === -1) {
        furVertSet[vi] = subVerts.length;
        subVerts.push(vi);
      }
      return furVertSet[vi];
    });
    subTris.push(mapped[0], mapped[1], mapped[2]);
  }

  const subVertCount = subVerts.length;
  const subTriIndicesCount = subTris.length;
  if (subVertCount === 0 || subTriIndicesCount === 0) return null;

  const shellOrder = [];
  for (let k = 0; k < maxShells; k += 2) shellOrder.push(k);
  for (let k = 1; k < maxShells; k += 2) shellOrder.push(k);

  const totalVerts = subVertCount * maxShells;
  const totalIndices = subTriIndicesCount * maxShells;

  const outPos = new Float32Array(totalVerts * 3);
  const outRest = new Float32Array(totalVerts * 3);
  const outNrm = new Float32Array(totalVerts * 3);
  const outUv = new Float32Array(totalVerts * 2);
  const outFur = new Float32Array(totalVerts);
  const outShellT = new Float32Array(totalVerts);
  const outSkinIdx = new Uint16Array(totalVerts * 4);
  const outSkinWgt = new Float32Array(totalVerts * 4);
  const outIndices = new Uint32Array(totalIndices);

  for (let pass = 0; pass < maxShells; pass += 1) {
    const shellRank = shellOrder[pass];
    const shellT = (shellRank + 1) / maxShells;
    const vBase = pass * subVertCount;
    const iBase = pass * subTriIndicesCount;

    for (let sv = 0; sv < subVertCount; sv += 1) {
      const srcVi = subVerts[sv];
      const dv = vBase + sv;
      const x = posAttr.getX(srcVi);
      const y = posAttr.getY(srcVi);
      const z = posAttr.getZ(srcVi);
      outPos[dv * 3] = x;
      outPos[dv * 3 + 1] = y;
      outPos[dv * 3 + 2] = z;
      outRest[dv * 3] = x;
      outRest[dv * 3 + 1] = y;
      outRest[dv * 3 + 2] = z;

      outNrm[dv * 3] = nrmAttr.getX(srcVi);
      outNrm[dv * 3 + 1] = nrmAttr.getY(srcVi);
      outNrm[dv * 3 + 2] = nrmAttr.getZ(srcVi);

      outUv[dv * 2] = uvAttr.getX(srcVi);
      outUv[dv * 2 + 1] = uvAttr.getY(srcVi);

      outFur[dv] = furAttr.getX(srcVi);
      outShellT[dv] = shellT;

      outSkinIdx[dv * 4] = skinIdxAttr.getX(srcVi);
      outSkinIdx[dv * 4 + 1] = skinIdxAttr.getY(srcVi);
      outSkinIdx[dv * 4 + 2] = skinIdxAttr.getZ(srcVi);
      outSkinIdx[dv * 4 + 3] = skinIdxAttr.getW(srcVi);

      outSkinWgt[dv * 4] = skinWgtAttr.getX(srcVi);
      outSkinWgt[dv * 4 + 1] = skinWgtAttr.getY(srcVi);
      outSkinWgt[dv * 4 + 2] = skinWgtAttr.getZ(srcVi);
      outSkinWgt[dv * 4 + 3] = skinWgtAttr.getW(srcVi);
    }

    for (let k = 0; k < subTriIndicesCount; k += 1) {
      outIndices[iBase + k] = vBase + subTris[k];
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(outPos, 3));
  geo.setAttribute('aRestPos', new THREE.BufferAttribute(outRest, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(outNrm, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(outUv, 2));
  geo.setAttribute('_fur', new THREE.BufferAttribute(outFur, 1));
  geo.setAttribute('aShellT', new THREE.BufferAttribute(outShellT, 1));
  geo.setAttribute('skinIndex', new THREE.BufferAttribute(outSkinIdx, 4));
  geo.setAttribute('skinWeight', new THREE.BufferAttribute(outSkinWgt, 4));
  geo.setIndex(new THREE.BufferAttribute(outIndices, 1));

  return {
    geo,
    trisPerShell: subTriIndicesCount / 3
  };
}

function createFurShellMaterial(baseTex, cfg) {
  const isWhite = cfg.furMode === 1;
  const mat = new THREE.MeshPhysicalMaterial({
    map: baseTex || null,
    roughness: isWhite ? 0.84 : 0.78,
    metalness: 0.0,
    sheen: isWhite ? 0.62 : 0.92,
    sheenRoughness: isWhite ? 0.66 : 0.50,
    sheenColor: new THREE.Color(cfg.furSheenColor ?? 0xffffff),
    side: THREE.DoubleSide
  });

  // Single shared GLSL fur shader driven by uFurMode (0=fox, 1=whiteFur, 2=beard)
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uFurMode = { value: cfg.furMode || 0 };

    shader.vertexShader = shader.vertexShader
      .replace(
        'void main() {',
        `uniform float uFurMode;
attribute float _fur;
attribute float aShellT;
attribute vec3 aRestPos;
varying float vFur;
varying float vShellT;
varying vec3 vRestPos;
void main() {
  vFur = _fur;
  vShellT = aShellT;
  vRestPos = aRestPos;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vec3 p = aRestPos;
        float sideSign = p.x >= 0.0 ? 1.0 : -1.0;
        vec3 headRadial = normalize(p - vec3(0.0, 0.21, 0.01) + vec3(0.0, 0.0, 0.0001));
        vec3 smoothNormal = mix(objectNormal, headRadial, 0.62);
        if (uFurMode > 1.5) {
          float maxFurLen = 0.0120;
          vec3 combDir = normalize(mix(smoothNormal, normalize(vec3(p.x * 0.2, -0.92, 0.22)), 0.58 * aShellT));
          float extrude = aShellT * maxFurLen * _fur;
          transformed += combDir * extrude;
          transformed.y -= 0.36 * aShellT * aShellT * maxFurLen * _fur;
        } else {
          float foxIsHand = step(0.185, abs(p.x)) + (1.0 - step(0.06, p.y)) * step(0.08, p.z);
          foxIsHand = clamp(foxIsHand, 0.0, 1.0);
          float frontFace = smoothstep(0.03, 0.10, p.z) * (1.0 - smoothstep(0.085, 0.125, abs(p.x))) * smoothstep(0.08, 0.14, p.y) * (1.0 - smoothstep(0.28, 0.34, p.y));
          float sideCheek = smoothstep(0.095, 0.135, abs(p.x)) * (1.0 - step(0.185, abs(p.x)));
          float headBaseLen = mix(uFurMode > 0.5 ? 0.0088 : 0.0105, uFurMode > 0.5 ? 0.0108 : 0.0125, sideCheek);
          float headLen = mix(headBaseLen, uFurMode > 0.5 ? 0.0040 : 0.0050, frontFace);
          float maxFurLen = mix(headLen, uFurMode > 0.5 ? 0.0024 : 0.0028, foxIsHand);
          smoothNormal = mix(objectNormal, headRadial, 0.62 * (1.0 - foxIsHand));
          vec3 headComb = normalize(vec3(sideSign * 0.34, -0.34, -0.82));
          vec3 handComb = normalize(vec3(sideSign * 0.25, 0.20, -0.65));
          vec3 combDir = mix(headComb, handComb, foxIsHand);
          vec3 strandDir = normalize(mix(smoothNormal, combDir, 0.35 * aShellT));
          float extrude = aShellT * maxFurLen * _fur;
          transformed += strandDir * extrude;
          transformed.y -= 0.22 * aShellT * aShellT * maxFurLen * _fur;
        }`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        'void main() {',
        `uniform float uFurMode;
varying float vFur;
varying float vShellT;
varying vec3 vRestPos;
vec4 furHash43(vec3 p) {
  vec4 p4 = fract(vec4(p.xyzx) * vec4(0.1031, 0.1030, 0.0973, 0.1099));
  p4 += dot(p4, p4.wzxy + 33.33);
  return fract((p4.xxyz + p4.yzzw) * p4.zywx);
}
vec2 furCell3(vec3 x) {
  vec3 cA = floor(x + 0.5);
  vec4 hA = furHash43(cA);
  vec3 dA = (cA + (hA.xyz - 0.5) * 0.42) - x;
  float lenA = dot(dA, dA);

  vec3 cB = floor(x) + 0.5;
  vec4 hB = furHash43(cB + 17.3);
  vec3 dB = (cB + (hB.xyz - 0.5) * 0.42) - x;
  float lenB = dot(dB, dB);

  return lenA < lenB ? vec2(sqrt(lenA), hA.w) : vec2(sqrt(lenB), hB.w);
}
void main() {`
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        if (vFur < 0.02) discard;
        float isHandCoord = step(0.185, abs(vRestPos.x));
        float baseScale = uFurMode > 1.5 ? 240.0 : 330.0;
        float fScale = mix(baseScale, 420.0, isHandCoord);
        vec3 combStretch = mix(vec3(fScale, fScale * 1.15, fScale * 0.72), vec3(fScale * 0.75, fScale * 1.1, fScale * 1.1), isHandCoord);
        vec2 cell = furCell3(vRestPos * combStretch);
        float strandLen = mix(0.38, 1.0, cell.y);
        float tipT = clamp(vShellT / max(0.08, strandLen), 0.0, 1.25);
        float strandRadius = 0.78 * (1.0 - smoothstep(0.06, 1.0, tipT));
        if (vShellT > strandLen || cell.x > strandRadius) discard;
        if (uFurMode > 0.5 && uFurMode < 1.5) {
          diffuseColor.rgb = mix(diffuseColor.rgb, clamp(diffuseColor.rgb * 0.87 + vec3(0.02), vec3(0.0), vec3(0.83)), 0.85);
          diffuseColor.rgb *= mix(0.68, 0.96, smoothstep(0.0, 0.85, vShellT));
        } else if (uFurMode > 1.5) {
          diffuseColor.rgb = clamp(diffuseColor.rgb * 0.90, vec3(0.0), vec3(0.88));
          diffuseColor.rgb *= mix(0.70, 1.00, smoothstep(0.0, 0.85, vShellT));
        } else {
          diffuseColor.rgb = pow(max(diffuseColor.rgb, vec3(0.0001)), vec3(1.06));
          diffuseColor.rgb *= mix(0.74, 1.06, smoothstep(0.0, 0.85, vShellT));
        }`
      )
      .replace(
        '#include <dithering_fragment>',
        `vec3 viewD = normalize(vViewPosition);
        float rimF = pow(1.0 - abs(dot(normal, viewD)), 2.2);
        if (uFurMode < 0.5) {
          gl_FragColor.rgb += diffuseColor.rgb * (0.20 * rimF * vShellT) + vec3(0.06, 0.12, 0.20) * (rimF * vShellT * 0.35);
        } else {
          gl_FragColor.rgb += diffuseColor.rgb * (0.07 * rimF * vShellT);
        }
        #include <dithering_fragment>`
      );
  };
  mat.customProgramCacheKey = () => 'sculpted_shell_fur_shared_v3';
  return mat;
}

export class SculptedCharacter {
  constructor(seatIndex, scene, gltfScene, modelKey = 'fox') {
    const cfg = CHARACTER_CONFIGS[modelKey] || CHARACTER_CONFIGS.fox;
    this.cfg = cfg;
    this.modelKey = cfg.id;
    this.seatIndex = seatIndex;
    this.seat = SEAT_LAYOUT[seatIndex];
    this.root = new THREE.Group();
    this.root.position.set(this.seat.pos.x, 0, this.seat.pos.z);

    const dx = this.seat.lookAt.x - this.seat.pos.x;
    const dz = this.seat.lookAt.z - this.seat.pos.z;
    this.baseYaw = Math.atan2(dx, dz);
    this.root.rotation.y = this.baseYaw;

    this.modelPivot = new THREE.Group();
    this.modelScale = cfg.scale;
    this.baseModelY = cfg.baseY;
    this.baseModelZ = cfg.baseZ;
    this.modelPivot.position.set(0, this.baseModelY, this.baseModelZ);
    this.modelPivot.scale.setScalar(this.modelScale);
    this.root.add(this.modelPivot);

    const cloned = cloneSkinnedScene(gltfScene);
    this.modelPivot.add(cloned);

    let skinned = null;
    cloned.traverse((o) => {
      if (o.isSkinnedMesh && !skinned) skinned = o;
    });
    if (!skinned) {
      throw new Error(`Sculpted ${cfg.id} GLTF has no SkinnedMesh`);
    }
    this.baseMesh = skinned;
    this.skeleton = skinned.skeleton;

    const geo = skinned.geometry;
    const rawFur = geo.attributes._fur || geo.attributes._FUR;
    if (rawFur && !geo.attributes._fur) {
      geo.setAttribute('_fur', rawFur);
    } else if (!rawFur && !geo.attributes._fur) {
      geo.setAttribute('_fur', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count), 1));
    }
    if (!geo.attributes.aRestPos) {
      geo.setAttribute('aRestPos', geo.attributes.position.clone());
    }

    const baseMat = createEnhancedBaseMaterial(skinned.material, cfg);
    skinned.material = baseMat;
    skinned.castShadow = true;
    skinned.receiveShadow = true;
    skinned.frustumCulled = false;

    this.furMesh = null;
    this.furTrisPerShell = 0;
    this.maxShells = cfg.shellsHigh[0] || 0;
    this.activeShellCount = this.maxShells;
    if (this.maxShells > 0 && rawFur) {
      const furData = buildInterleavedFurShellGeometry(geo, this.maxShells);
      if (furData) {
        this.furTrisPerShell = furData.trisPerShell;
        const furMat = createFurShellMaterial(baseMat.map, cfg);
        this.furMesh = new THREE.SkinnedMesh(furData.geo, furMat);
        this.furMesh.bind(this.skeleton, skinned.bindMatrix);
        this.furMesh.castShadow = false;
        this.furMesh.receiveShadow = true;
        this.furMesh.frustumCulled = false;
        skinned.parent.add(this.furMesh);
        this.setFurQuality('high', 1.6);
      }
    }

    this.bones = {};
    this.restPose = {};
    this.skeleton.bones.forEach((b) => {
      this.bones[b.name] = b;
      this.restPose[b.name] = {
        pos: b.position.clone(),
        quat: b.quaternion.clone(),
        scale: b.scale.clone()
      };
    });

    this.fingerCount = this.bones.f4aL ? 4 : 3;
    this.hasEars = Boolean(this.bones.earL && this.bones.earR);
    this.root.updateMatrixWorld(true);

    const shPos = new THREE.Vector3();
    const elPos = new THREE.Vector3();
    const wrPos = new THREE.Vector3();
    this.bones.upperL.getWorldPosition(shPos);
    this.bones.lowerL.getWorldPosition(elPos);
    this.bones.handL.getWorldPosition(wrPos);
    this.upperLen = shPos.distanceTo(elPos);
    this.lowerLen = elPos.distanceTo(wrPos);

    this.handBasisL = this._computeHandRestBasis('L');
    this.handBasisR = this._computeHandRestBasis('R');

    this.lids = [];
    this.glints = [];
    if (cfg.eyes) {
      this._attachEyesToHead(cfg.eyes);
    }

    this.poseState = createPoseState(
      new THREE.Vector3(...cfg.restHandL),
      new THREE.Vector3(...cfg.restHandR)
    );
    this.headVisible = true;
    this.torsoVisible = true;

    this._tmpShoulder = new THREE.Vector3();
    this._tmpElbowCur = new THREE.Vector3();
    this._tmpWristCur = new THREE.Vector3();
    this._tmpElbowOut = new THREE.Vector3();
    this._tmpWristOut = new THREE.Vector3();
    this._tmpDirA = new THREE.Vector3();
    this._tmpDirB = new THREE.Vector3();
    this._tmpFwd = new THREE.Vector3();
    this._tmpUp = new THREE.Vector3();
    this._tmpSide = new THREE.Vector3();
    this._tmpQ1 = new THREE.Quaternion();
    this._tmpQ2 = new THREE.Quaternion();
    this._tmpQ3 = new THREE.Quaternion();
    this._tmpMat = new THREE.Matrix4();
    this._tmpWorldMat = new THREE.Matrix4();

    scene.add(this.root);
  }

  _computeHandRestBasis(side) {
    const hand = this.bones[`hand${side}`];
    const f1a = this.bones[`f1a${side}`];
    const f2a = this.bones[`f2a${side}`];
    const f2b = this.bones[`f2b${side}`];
    const f3a = this.bones[`f3a${side}`];
    const outerFinger = this.bones[`f${this.fingerCount}a${side}`] || f3a;
    const thumba = this.bones[`thumba${side}`];

    const pHand = new THREE.Vector3();
    const pF2a = new THREE.Vector3();
    const pF2b = new THREE.Vector3();
    const pThumb = new THREE.Vector3();
    const pOuter = new THREE.Vector3();

    hand.getWorldPosition(pHand);
    (f2a || f1a).getWorldPosition(pF2a);
    (f2b || f2a).getWorldPosition(pF2b);
    thumba.getWorldPosition(pThumb);
    outerFinger.getWorldPosition(pOuter);

    const handWorldQuat = new THREE.Quaternion();
    hand.getWorldQuaternion(handWorldQuat);
    const invHand = handWorldQuat.clone().invert();

    const p0 = pHand.clone().sub(pHand);
    const fMid = pF2a.clone().sub(pHand).applyQuaternion(invHand);
    const fMidTip = pF2b.clone().sub(pHand).applyQuaternion(invHand);
    const pT = pThumb.clone().sub(pHand).applyQuaternion(invHand);
    const pO = pOuter.clone().sub(pHand).applyQuaternion(invHand);

    const fwdLocal = fMidTip.clone().sub(fMid);
    if (fwdLocal.lengthSq() < 1e-6) fwdLocal.copy(fMid).sub(p0);
    fwdLocal.normalize();

    const latLocal = pT.clone().sub(pO);
    let upLocal = new THREE.Vector3().crossVectors(fwdLocal, latLocal);
    if (side === 'L') upLocal.negate();
    if (upLocal.lengthSq() < 1e-6) upLocal.set(0, 1, 0);
    upLocal.normalize();

    const rightLocal = new THREE.Vector3().crossVectors(upLocal, fwdLocal).normalize();
    upLocal.crossVectors(fwdLocal, rightLocal).normalize();

    const basisMat = new THREE.Matrix4().makeBasis(rightLocal, upLocal, fwdLocal);
    return basisMat.transpose();
  }

  _attachEyesToHead(eyeCfg) {
    const headBone = this.bones.head;
    if (!headBone) return;

    const corneaMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: this.modelKey === 'alien' ? 0.085 : 0.055,
      roughness: 0.02,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      ior: 1.48,
      depthWrite: false
    });
    const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const lidMat = new THREE.MeshPhysicalMaterial({
      color: eyeCfg.lidColor,
      roughness: 0.80,
      sheen: 0.72,
      sheenColor: new THREE.Color(eyeCfg.lidSheen)
    });

    const r = eyeCfg.radius;
    const sc = eyeCfg.scale;
    const worldSockets = [
      { pos: new THREE.Vector3(eyeCfg.posX, eyeCfg.posY, eyeCfg.posZ), yaw: eyeCfg.yaw, roll: eyeCfg.roll },
      { pos: new THREE.Vector3(-eyeCfg.posX, eyeCfg.posY, eyeCfg.posZ), yaw: -eyeCfg.yaw, roll: -eyeCfg.roll }
    ];

    for (let i = 0; i < worldSockets.length; i += 1) {
      const ws = worldSockets[i];
      const worldInPivot = ws.pos.clone().applyMatrix4(this.modelPivot.matrixWorld);
      const localInHead = headBone.worldToLocal(worldInPivot);

      const eyeAnchor = new THREE.Group();
      eyeAnchor.position.copy(localInHead);
      eyeAnchor.rotation.set(eyeCfg.pitch || 0, ws.yaw, ws.roll);
      headBone.add(eyeAnchor);

      const dome = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), corneaMat);
      dome.scale.set(sc[0], sc[1], sc[2]);
      eyeAnchor.add(dome);

      const glint = new THREE.Mesh(new THREE.SphereGeometry(r * 0.10, 8, 8), glintMat);
      glint.position.set(r * 0.18, r * 0.18, r * sc[2] * 0.86);
      eyeAnchor.add(glint);
      this.glints.push(glint);

      const glint2 = new THREE.Mesh(new THREE.SphereGeometry(r * 0.055, 6, 6), glintMat);
      glint2.position.set(-r * 0.16, -r * 0.14, r * sc[2] * 0.84);
      eyeAnchor.add(glint2);

      const lid = new THREE.Mesh(
        new THREE.SphereGeometry(r * 1.12, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.56),
        lidMat
      );
      lid.scale.set(sc[0] * 1.03, sc[1] * 1.04, sc[2] * 1.06);
      lid.rotation.x = -1.35;
      lid.visible = false;
      eyeAnchor.add(lid);
      this.lids.push(lid);
    }
  }

  setFurQuality(qualityMode, cameraDist = 1.6) {
    if (!this.furMesh || !this.furTrisPerShell) return;
    let targetShells = 0;
    if (qualityMode === 'low') {
      targetShells = this.cfg.shellsLow || 0;
    } else {
      const tiers = this.cfg.shellsHigh;
      targetShells = cameraDist < 1.08 ? tiers[0] : cameraDist < 1.85 ? tiers[1] : tiers[2];
    }
    this.furMesh.visible = targetShells > 0;
    if (targetShells !== this.activeShellCount) {
      this.activeShellCount = targetShells;
      this.furMesh.geometry.setDrawRange(0, targetShells * this.furTrisPerShell * 3);
    }
  }

  setShellCount(count) {
    if (!this.furMesh || !this.furTrisPerShell) return;
    const clamped = Math.max(0, Math.min(this.maxShells, count));
    this.furMesh.visible = clamped > 0;
    if (clamped !== this.activeShellCount) {
      this.activeShellCount = clamped;
      this.furMesh.geometry.setDrawRange(0, clamped * this.furTrisPerShell * 3);
    }
  }

  setHeadVisible(visible) {
    this.headVisible = Boolean(visible);
  }

  setTorsoVisible(visible) {
    this.torsoVisible = Boolean(visible);
  }

  getHeadWorldPos(outVec) {
    this.root.updateMatrixWorld(true);
    if (this.bones.head) {
      this.bones.head.getWorldPosition(outVec);
      outVec.y += 0.14 * this.modelScale;
      return outVec;
    }
    return outVec.set(this.seat.pos.x, 1.15, this.seat.pos.z);
  }

  dispose(scene) {
    scene.remove(this.root);
    this.root.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) {
        if (Array.isArray(o.material)) o.material.forEach((m) => m.dispose());
        else o.material.dispose();
      }
    });
  }

  _resetBonesToRest() {
    const names = Object.keys(this.bones);
    for (let i = 0; i < names.length; i += 1) {
      const name = names[i];
      const b = this.bones[name];
      const r = this.restPose[name];
      b.position.copy(r.pos);
      b.quaternion.copy(r.quat);
      b.scale.copy(r.scale);
    }
  }

  _solveArmIK(side, targetWorld, poleWorld, handFwdTarget, gesture, heroPeekBend) {
    const clav = this.bones[`clav${side}`];
    const upper = this.bones[`upper${side}`];
    const lower = this.bones[`lower${side}`];
    const hand = this.bones[`hand${side}`];
    if (!clav || !upper || !lower || !hand) return;

    this.root.updateMatrixWorld(true);
    upper.getWorldPosition(this._tmpShoulder);
    const reachDist = this._tmpShoulder.distanceTo(targetWorld);
    const reachRatio = Math.max(0, Math.min(1, (reachDist - this.upperLen * 1.1) / (this.lowerLen * 0.9)));
    const sign = side === 'L' ? 1 : -1;
    this._tmpQ1.setFromAxisAngle(_zAxis, sign * reachRatio * 0.14);
    clav.quaternion.multiply(this._tmpQ1);
    this._tmpQ1.setFromAxisAngle(_yAxis, -sign * reachRatio * 0.12);
    clav.quaternion.multiply(this._tmpQ1);

    this.root.updateMatrixWorld(true);
    upper.getWorldPosition(this._tmpShoulder);

    solveTwoBoneIK(
      this._tmpShoulder,
      targetWorld,
      poleWorld,
      this.upperLen,
      this.lowerLen,
      this._tmpElbowOut,
      this._tmpWristOut
    );

    if (gesture !== 'heroPeek' && this._tmpElbowOut.y < 0.828) {
      this._tmpElbowOut.y = 0.828;
    }

    lower.getWorldPosition(this._tmpElbowCur);
    this._tmpDirA.subVectors(this._tmpElbowCur, this._tmpShoulder).normalize();
    this._tmpDirB.subVectors(this._tmpElbowOut, this._tmpShoulder).normalize();
    this._tmpQ1.setFromUnitVectors(this._tmpDirA, this._tmpDirB);
    upper.getWorldQuaternion(this._tmpQ2);
    clav.getWorldQuaternion(this._tmpQ3);
    this._tmpQ2.premultiply(this._tmpQ1);
    upper.quaternion.copy(this._tmpQ3.invert().multiply(this._tmpQ2));
    upper.updateWorldMatrix(true, true);

    lower.getWorldPosition(this._tmpElbowCur);
    hand.getWorldPosition(this._tmpWristCur);
    this._tmpDirA.subVectors(this._tmpWristCur, this._tmpElbowCur).normalize();
    this._tmpDirB.subVectors(this._tmpWristOut, this._tmpElbowCur).normalize();
    this._tmpQ1.setFromUnitVectors(this._tmpDirA, this._tmpDirB);
    lower.getWorldQuaternion(this._tmpQ2);
    upper.getWorldQuaternion(this._tmpQ3);
    this._tmpQ2.premultiply(this._tmpQ1);
    lower.quaternion.copy(this._tmpQ3.invert().multiply(this._tmpQ2));
    lower.updateWorldMatrix(true, true);

    this._tmpFwd.subVectors(handFwdTarget, this._tmpWristOut);
    if (this._tmpFwd.lengthSq() < 1e-6) this._tmpFwd.subVectors(this._tmpWristOut, this._tmpElbowOut);
    this._tmpFwd.normalize();

    if (gesture === 'celebrate') {
      this._tmpUp.set(side === 'L' ? -0.35 : 0.35, 0.55, -0.75).normalize();
    } else if (gesture === 'heroPeek') {
      this._tmpUp.set(-0.24 * heroPeekBend, 0.95, 0.14 * heroPeekBend).normalize();
    } else {
      this._tmpUp.set(0, 1, 0);
    }

    this._tmpSide.crossVectors(this._tmpUp, this._tmpFwd);
    if (this._tmpSide.lengthSq() < 1e-5) this._tmpSide.set(1, 0, 0);
    this._tmpSide.normalize();
    this._tmpUp.crossVectors(this._tmpFwd, this._tmpSide).normalize();

    this._tmpMat.makeBasis(this._tmpSide, this._tmpUp, this._tmpFwd);
    const basisInv = side === 'L' ? this.handBasisL : this.handBasisR;
    this._tmpWorldMat.multiplyMatrices(this._tmpMat, basisInv);
    this._tmpQ1.setFromRotationMatrix(this._tmpWorldMat);

    lower.getWorldQuaternion(this._tmpQ2);
    const relQ = this._tmpQ3.copy(this._tmpQ2).invert().multiply(this._tmpQ1);
    if (relQ.w < 0) relQ.set(-relQ.x, -relQ.y, -relQ.z, -relQ.w);
    const twistAngle = 2.0 * Math.atan2(relQ.y, relQ.w);
    const clampedTwist = Math.max(-0.58, Math.min(0.58, twistAngle));
    this._tmpQ3.setFromAxisAngle(_yAxis, clampedTwist * 0.62);
    lower.quaternion.multiply(this._tmpQ3);
    lower.updateWorldMatrix(true, true);

    lower.getWorldQuaternion(this._tmpQ2);
    hand.quaternion.copy(this._tmpQ2.invert().multiply(this._tmpQ1));
    hand.updateWorldMatrix(true, true);

    this._poseFingers(side, gesture, heroPeekBend);
  }

  _poseFingers(side, gesture, heroPeekBend) {
    const curlSign = side === 'L' ? 1 : -1;
    let prox = 0.16;
    let dist = 0.20;
    let thumbP = 0.14;
    let thumbD = 0.16;
    let spread = 0.092;

    if (gesture === 'check') {
      prox = 0.06;
      dist = 0.08;
      thumbP = 0.10;
      thumbD = 0.08;
      spread = 0.095;
    } else if (gesture === 'bet' || gesture === 'peek') {
      prox = 0.38;
      dist = 0.48;
      thumbP = 0.34;
      thumbD = 0.30;
      spread = 0.055;
    } else if (gesture === 'heroPeek') {
      prox = 0.08 + 0.14 * heroPeekBend;
      dist = 0.10 + 0.16 * heroPeekBend;
      thumbP = 0.08 + 0.10 * heroPeekBend;
      thumbD = 0.10 + 0.12 * heroPeekBend;
      spread = 0.06;
    } else if (gesture === 'celebrate') {
      prox = -0.10;
      dist = 0.08;
      thumbP = -0.12;
      thumbD = 0.05;
      spread = 0.16;
    }

    const midIdx = (this.fingerCount + 1) * 0.5;
    for (let f = 1; f <= this.fingerCount; f += 1) {
      const a = this.bones[`f${f}a${side}`];
      const b = this.bones[`f${f}b${side}`];
      if (a) {
        this._tmpQ1.setFromAxisAngle(_zAxis, curlSign * (prox + (f - 1) * 0.035));
        a.quaternion.multiply(this._tmpQ1);
        this._tmpQ1.setFromAxisAngle(_xAxis, (f - midIdx) * spread * curlSign);
        a.quaternion.multiply(this._tmpQ1);
      }
      if (b) {
        this._tmpQ1.setFromAxisAngle(_zAxis, curlSign * dist);
        b.quaternion.multiply(this._tmpQ1);
      }
    }

    const ta = this.bones[`thumba${side}`];
    const tb = this.bones[`thumbb${side}`];
    if (ta) {
      this._tmpQ1.setFromAxisAngle(_zAxis, curlSign * thumbP);
      ta.quaternion.multiply(this._tmpQ1);
      this._tmpQ1.setFromAxisAngle(_xAxis, -0.22 * curlSign);
      ta.quaternion.multiply(this._tmpQ1);
    }
    if (tb) {
      this._tmpQ1.setFromAxisAngle(_zAxis, curlSign * thumbD);
      tb.quaternion.multiply(this._tmpQ1);
    }
  }

  update(simState, globalT, heroPeekInfo = null) {
    const pose = computeCharacterPose(
      this.seatIndex,
      this.seat,
      this.baseYaw,
      this.root.position,
      simState,
      globalT,
      heroPeekInfo,
      this.poseState
    );

    this._resetBonesToRest();

    if (this.bones.hips) {
      this.bones.hips.position.y += pose.breath * 0.003;
    }

    let totalLean = pose.leanForward;
    let pivotShiftZ = 0;
    let peekTargetR = pose.targetR;
    let peekHandFwdR = pose.handFwdR;

    if (pose.gestureR === 'heroPeek') {
      const slide = pose.heroPeekSlide;
      const bend = pose.heroPeekBend;
      pivotShiftZ = 0.075 * slide;
      totalLean = 0.24 * slide + 0.14 * bend;
      this._tmpPeekTarget = this._tmpPeekTarget || new THREE.Vector3();
      this._tmpPeekFwd = this._tmpPeekFwd || new THREE.Vector3();
      const wx = 0.172 + (0.132 - 0.172) * slide;
      const wy = TABLE_Y + 0.028 + 0.068 * bend;
      const wz = 0.518 - 0.036 * slide - 0.004 * bend;
      this._tmpPeekTarget.set(wx, wy, wz);
      this._tmpPeekFwd.set(0.044, TABLE_Y + 0.026 + 0.068 * bend, 0.398 - 0.004 * bend);
      peekTargetR = this._tmpPeekTarget;
      peekHandFwdR = this._tmpPeekFwd;
    } else if (pose.gestureR === 'bet' || pose.gestureR === 'peek' || pose.gestureR === 'check' || pose.gestureR === 'fold') {
      totalLean += 0.16;
      pivotShiftZ = 0.025;
    }
    this.modelPivot.position.z = this.baseModelZ + pivotShiftZ;

    if (this.bones.spine) {
      this._tmpQ1.setFromAxisAngle(_xAxis, totalLean * 0.45);
      this.bones.spine.quaternion.multiply(this._tmpQ1);
    }
    if (this.bones.chest) {
      this._tmpQ1.setFromAxisAngle(_xAxis, totalLean * 0.55);
      this.bones.chest.quaternion.multiply(this._tmpQ1);
    }

    if (this.bones.head) {
      if (!this.headVisible) {
        this.bones.head.scale.setScalar(0.0001);
      } else {
        this._tmpQ1.setFromEuler(
          new THREE.Euler(pose.headPitch - totalLean * 0.35, pose.headYaw, pose.headRoll, 'YXZ')
        );
        this.bones.head.quaternion.multiply(this._tmpQ1);
      }
    }

    if (this.glints.length >= 2 && this.cfg.eyes) {
      const gShift = Math.max(-0.0025, Math.min(0.0025, pose.headYaw * 0.004));
      const baseG = this.cfg.eyes.radius * 0.22;
      this.glints[0].position.x = baseG + gShift;
      this.glints[1].position.x = baseG + gShift;
    }

    if (this.hasEars) {
      for (const earSide of ['L', 'R']) {
        const ear = this.bones[`ear${earSide}`];
        if (!ear) continue;
        const twitch = Math.sin(globalT * 2.3 + (earSide === 'L' ? 0.0 : 1.7)) * 0.04;
        const perk = pose.gestureR === 'celebrate' ? 0.14 : 0.0;
        this._tmpQ1.setFromAxisAngle(_zAxis, (earSide === 'L' ? 1 : -1) * (twitch + perk));
        ear.quaternion.multiply(this._tmpQ1);
      }
    }

    const blinkOpen = pose.blink > 0.05;
    for (let i = 0; i < this.lids.length; i += 1) {
      this.lids[i].visible = this.headVisible && blinkOpen;
      this.lids[i].rotation.x = -1.35 + pose.blink * 1.48;
    }

    if (pose.gestureR === 'heroPeek' && this.bones.upperL) {
      this._tmpQ1.setFromAxisAngle(_zAxis, -0.35);
      this.bones.upperL.quaternion.multiply(this._tmpQ1);
    } else {
      this._solveArmIK('L', pose.targetL, pose.poleL, pose.handFwdL, pose.gestureL, pose.heroPeekBend);
    }

    this._solveArmIK('R', peekTargetR, pose.poleR, peekHandFwdR, pose.gestureR, pose.heroPeekBend);
  }
}

export function loadSculptedCharacter(modelKey, seatIndex, scene, customUrl) {
  const cfg = CHARACTER_CONFIGS[modelKey];
  if (!cfg) {
    return Promise.reject(new Error(`Unknown sculpted model: ${modelKey}`));
  }
  const url = customUrl || cfg.url;
  return new Promise((resolve, reject) => {
    const loader = new GLTFLoader();
    loader.load(
      url,
      (gltf) => {
        try {
          const char = new SculptedCharacter(seatIndex, scene, gltf.scene, cfg.id);
          klog('sculpted_character_loaded', { model: cfg.id, seatIndex });
          resolve(char);
        } catch (err) {
          reject(err);
        }
      },
      undefined,
      (err) => {
        reject(err || new Error(`Failed to load ${url}`));
      }
    );
  });
}

export function loadSculptedFox(seatIndex, scene, gltfUrl = './assets/fox/fox.gltf') {
  return loadSculptedCharacter('fox', seatIndex, scene, gltfUrl);
}
