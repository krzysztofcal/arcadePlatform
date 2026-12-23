import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as cloneSkinnedScene } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { solveTwoBoneIK } from './ik.js';
import { SEAT_LAYOUT, TABLE_Y } from './table.js';
import { createPoseState, computeCharacterPose } from './character-pose.js';
import { klog } from './klog.js';

const SHELL_COUNT_HIGH = 12;
const SHELL_COUNT_LOW = 6;

const _yAxis = new THREE.Vector3(0, 1, 0);
const _xAxis = new THREE.Vector3(1, 0, 0);
const _zAxis = new THREE.Vector3(0, 0, 1);

function getMaxFurLengthExpr() {
  // Hand vertices sit laterally beyond |x| > 0.19 (in rest A-pose)
  // Face front (+Z, y 0.10..0.30, |x| < 0.095) stays short (~0.005)
  // Side cheeks reach ~0.012; back/top of head & ears ~0.0105
  return `
    float foxIsHand = step(0.185, abs(p.x)) + (1.0 - step(0.06, p.y)) * step(0.08, p.z);
    foxIsHand = clamp(foxIsHand, 0.0, 1.0);
    float frontFace = smoothstep(0.03, 0.10, p.z) * (1.0 - smoothstep(0.085, 0.125, abs(p.x))) * smoothstep(0.08, 0.14, p.y) * (1.0 - smoothstep(0.28, 0.34, p.y));
    float sideCheek = smoothstep(0.095, 0.135, abs(p.x)) * (1.0 - step(0.185, abs(p.x)));
    float headBaseLen = mix(0.0105, 0.0125, sideCheek);
    float headLen = mix(headBaseLen, 0.0050, frontFace);
    float maxFurLen = mix(headLen, 0.0028, foxIsHand);
  `;
}

function createEnhancedBaseMaterial(srcMat) {
  const mat = new THREE.MeshPhysicalMaterial({
    map: srcMat.map || null,
    normalMap: srcMat.normalMap || null,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughnessMap: srcMat.roughnessMap || null,
    metalnessMap: srcMat.metalnessMap || null,
    roughness: 0.90,
    metalness: 0.02,
    sheen: 0.48,
    sheenRoughness: 0.65,
    sheenColor: new THREE.Color(0x88c4ff),
    clearcoat: 1.0,
    clearcoatRoughness: 0.12,
    side: THREE.DoubleSide
  });

  if (mat.map) mat.map.anisotropy = 4;

  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace(
        'void main() {',
        'attribute float _fur;\nattribute vec3 aRestPos;\nvarying float vFur;\nvarying vec3 vRestPos;\nvoid main() {\n  vFur = _fur;\n  vRestPos = aRestPos;'
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        'void main() {',
        'varying float vFur;\nvarying vec3 vRestPos;\nvoid main() {'
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        // Richer cobalt/cream ACES contrast under warm spotlight without washing out
        diffuseColor.rgb = pow(max(diffuseColor.rgb, vec3(0.0001)), vec3(1.06));
        `
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
        float hoodieMask = (1.0 - smoothstep(0.02, 0.08, vFur)) * smoothstep(-0.35, -0.31, vRestPos.y) * (1.0 - smoothstep(0.11, 0.15, vRestPos.y)) * (1.0 - smoothstep(0.185, 0.21, abs(vRestPos.x)));
        if (hoodieMask > 0.01) {
          float wx = cos(vRestPos.x * 520.0 + vRestPos.z * 140.0) * sin(vRestPos.y * 520.0);
          float wy = sin(vRestPos.x * 520.0 + vRestPos.z * 140.0) * cos(vRestPos.y * 520.0);
          normal = normalize(normal + vec3(wx, wy, 0.0) * (0.13 * hoodieMask));
        }`
      )
      .replace(
        '#include <lights_physical_fragment>',
        `#include <lights_physical_fragment>
        float noseMask = smoothstep(0.142, 0.156, vRestPos.z) * (1.0 - smoothstep(0.024, 0.036, abs(vRestPos.x))) * smoothstep(0.165, 0.182, vRestPos.y) * (1.0 - smoothstep(0.214, 0.230, vRestPos.y));
        float hoodieRoughMask = (1.0 - smoothstep(0.02, 0.08, vFur)) * smoothstep(-0.36, -0.30, vRestPos.y) * (1.0 - smoothstep(0.12, 0.16, vRestPos.y));
        material.clearcoat = noseMask * 0.96;
        material.roughness = mix(material.roughness, 0.94, hoodieRoughMask * 0.75);
        material.roughness = mix(material.roughness, 0.12, noseMask);
        if (vFur > 0.08) {
          // Darken fur undercoat slightly at roots so layered shell strands blend naturally
          material.diffuseColor *= mix(1.0, 0.78, smoothstep(0.08, 0.45, vFur));
          material.diffuseContribution = material.diffuseColor * (1.0 - material.metalness);
        }`
      );
  };
  mat.customProgramCacheKey = () => 'fox_base_physical_v1';
  return mat;
}

function buildInterleavedFurShellGeometry(baseGeo) {
  const posAttr = baseGeo.attributes.position;
  const nrmAttr = baseGeo.attributes.normal;
  const uvAttr = baseGeo.attributes.uv;
  const furAttr = baseGeo.attributes._fur || baseGeo.attributes._FUR;
  const skinIdxAttr = baseGeo.attributes.skinIndex;
  const skinWgtAttr = baseGeo.attributes.skinWeight;
  const srcIndex = baseGeo.index;

  if (!furAttr || !srcIndex || !skinIdxAttr || !skinWgtAttr) return null;

  // Extract triangles where any vertex has _FUR > 0.015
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

  // Order shells so indices [0 .. 6*tris*3) draw coarse full-height shells (0,2,4,6,8,10)
  // and [0 .. 12*tris*3) add interleaved fine shells (1,3,5,7,9,11) in one single draw call!
  const shellOrder = [0, 2, 4, 6, 8, 10, 1, 3, 5, 7, 9, 11];
  const totalVerts = subVertCount * SHELL_COUNT_HIGH;
  const totalIndices = subTriIndicesCount * SHELL_COUNT_HIGH;

  const outPos = new Float32Array(totalVerts * 3);
  const outRest = new Float32Array(totalVerts * 3);
  const outNrm = new Float32Array(totalVerts * 3);
  const outUv = new Float32Array(totalVerts * 2);
  const outFur = new Float32Array(totalVerts);
  const outShellT = new Float32Array(totalVerts);
  const outSkinIdx = new Uint16Array(totalVerts * 4);
  const outSkinWgt = new Float32Array(totalVerts * 4);
  const outIndices = new Uint32Array(totalIndices);

  for (let pass = 0; pass < SHELL_COUNT_HIGH; pass += 1) {
    const shellRank = shellOrder[pass];
    const shellT = (shellRank + 1) / SHELL_COUNT_HIGH;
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

function createFurShellMaterial(baseTex) {
  const mat = new THREE.MeshPhysicalMaterial({
    map: baseTex || null,
    roughness: 0.78,
    metalness: 0.0,
    sheen: 0.94,
    sheenRoughness: 0.50,
    sheenColor: new THREE.Color(0x98d4ff),
    side: THREE.DoubleSide
  });

  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace(
        'void main() {',
        `attribute float _fur;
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
        ${getMaxFurLengthExpr()}
        // Smooth radial-blended extrusion prevents sculpted tuft creases from splitting open, combed back/down
        float sideSign = p.x >= 0.0 ? 1.0 : -1.0;
        vec3 headRadial = normalize(p - vec3(0.0, 0.21, 0.01) + vec3(0.0, 0.0, 0.0001));
        vec3 smoothNormal = mix(objectNormal, headRadial, 0.62 * (1.0 - foxIsHand));
        vec3 headComb = normalize(vec3(sideSign * 0.34, -0.34, -0.82));
        vec3 handComb = normalize(vec3(sideSign * 0.25, 0.20, -0.65));
        vec3 combDir = mix(headComb, handComb, foxIsHand);
        vec3 strandDir = normalize(mix(smoothNormal, combDir, 0.35 * aShellT));
        float extrude = aShellT * maxFurLen * _fur;
        transformed += strandDir * extrude;
        transformed.y -= 0.22 * aShellT * aShellT * maxFurLen * _fur;`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        'void main() {',
        `varying float vFur;
varying float vShellT;
varying vec3 vRestPos;
vec4 foxHash43(vec3 p) {
  vec4 p4 = fract(vec4(p.xyzx) * vec4(0.1031, 0.1030, 0.0973, 0.1099));
  p4 += dot(p4, p4.wzxy + 33.33);
  return fract((p4.xxyz + p4.yzzw) * p4.zywx);
}
vec2 foxCell3(vec3 x) {
  // Fast loop-free 3D BCC two-lattice cellular noise (seamless across UV seams)
  vec3 cA = floor(x + 0.5);
  vec4 hA = foxHash43(cA);
  vec3 dA = (cA + (hA.xyz - 0.5) * 0.42) - x;
  float lenA = dot(dA, dA);

  vec3 cB = floor(x) + 0.5;
  vec4 hB = foxHash43(cB + 17.3);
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
        // Dense fine directional combed 3D strands (seamless across UV seams, no patchy holes)
        float isHandCoord = step(0.185, abs(vRestPos.x));
        float fScale = mix(330.0, 420.0, isHandCoord);
        vec3 combStretch = mix(vec3(fScale, fScale * 1.15, fScale * 0.72), vec3(fScale * 0.75, fScale * 1.1, fScale * 1.1), isHandCoord);
        vec2 cell = foxCell3(vRestPos * combStretch);
        float strandLen = mix(0.38, 1.0, cell.y);
        float tipT = clamp(vShellT / max(0.08, strandLen), 0.0, 1.25);
        float strandRadius = 0.78 * (1.0 - smoothstep(0.06, 1.0, tipT));
        if (vShellT > strandLen || cell.x > strandRadius) discard;

        // Rich velvety root-to-tip shading matching ref.png
        diffuseColor.rgb = pow(max(diffuseColor.rgb, vec3(0.0001)), vec3(1.06));
        float rootAO = mix(0.74, 1.06, smoothstep(0.0, 0.85, vShellT));
        diffuseColor.rgb *= rootAO;
        `
      )
      .replace(
        '#include <dithering_fragment>',
        `// Subtle anisotropic hair sheen + cool rim at tips
        vec3 viewD = normalize(vViewPosition);
        float rimF = pow(1.0 - abs(dot(normal, viewD)), 2.2);
        gl_FragColor.rgb += diffuseColor.rgb * (0.20 * rimF * vShellT) + vec3(0.06, 0.12, 0.20) * (rimF * vShellT * 0.35);
        #include <dithering_fragment>`
      );
  };
  mat.customProgramCacheKey = () => 'fox_shell_fur_v1';
  return mat;
}

export class SculptedCharacter {
  constructor(seatIndex, scene, gltfScene) {
    this.seatIndex = seatIndex;
    this.seat = SEAT_LAYOUT[seatIndex];
    this.root = new THREE.Group();
    this.root.position.set(this.seat.pos.x, 0, this.seat.pos.z);

    const dx = this.seat.lookAt.x - this.seat.pos.x;
    const dz = this.seat.lookAt.z - this.seat.pos.z;
    this.baseYaw = Math.atan2(dx, dz);
    this.root.rotation.y = this.baseYaw;

    // Position and scale sculpted fox cleanly in chair seat without rail/table/chair clipping
    this.modelPivot = new THREE.Group();
    this.modelScale = 1.12;
    this.baseModelY = 0.955;
    this.baseModelZ = -0.015; // slight backward shift away from front rail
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
      throw new Error('Sculpted fox GLTF has no SkinnedMesh');
    }
    this.baseMesh = skinned;
    this.skeleton = skinned.skeleton;

    // Ensure _fur and rest position attributes exist for seamless 3D fur & cotton weave shader coords
    const geo = skinned.geometry;
    const rawFur = geo.attributes._fur || geo.attributes._FUR;
    if (rawFur && !geo.attributes._fur) {
      geo.setAttribute('_fur', rawFur);
    }
    if (!geo.attributes.aRestPos) {
      geo.setAttribute('aRestPos', geo.attributes.position.clone());
    }

    const baseMat = createEnhancedBaseMaterial(skinned.material);
    skinned.material = baseMat;
    skinned.castShadow = true;
    skinned.receiveShadow = true;
    skinned.frustumCulled = false;

    // Build single interleaved shell-fur SkinnedMesh sharing the exact skeleton
    const furData = buildInterleavedFurShellGeometry(geo);
    this.furMesh = null;
    this.furTrisPerShell = 0;
    this.activeShellCount = SHELL_COUNT_HIGH;
    if (furData) {
      this.furTrisPerShell = furData.trisPerShell;
      const furMat = createFurShellMaterial(baseMat.map);
      this.furMesh = new THREE.SkinnedMesh(furData.geo, furMat);
      this.furMesh.bind(this.skeleton, skinned.bindMatrix);
      this.furMesh.castShadow = false;
      this.furMesh.receiveShadow = true;
      this.furMesh.frustumCulled = false;
      skinned.parent.add(this.furMesh);
      this.setFurQuality('high', 1.2);
    }

    // Index bones by name and snapshot rest transforms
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

    // Ensure world matrices at rest for eye dome alignment + limb lengths
    this.root.updateMatrixWorld(true);

    // Measure actual scaled arm bone lengths
    const shPos = new THREE.Vector3();
    const elPos = new THREE.Vector3();
    const wrPos = new THREE.Vector3();
    this.bones.upperL.getWorldPosition(shPos);
    this.bones.lowerL.getWorldPosition(elPos);
    this.bones.handL.getWorldPosition(wrPos);
    this.upperLen = shPos.distanceTo(elPos);
    this.lowerLen = elPos.distanceTo(wrPos);

    // Compute exact local anatomical basis for left/right hands from rest fingers
    this.handBasisL = this._computeHandRestBasis('L');
    this.handBasisR = this._computeHandRestBasis('R');

    // Attach glossy cornea domes, catch lights & fur-matched blinking eyelids onto head bone
    this.lids = [];
    this._attachEyesToHead();

    // Seat-relative resting wrist pose: forearms drape over rail, paws rest on felt near cards
    this.poseState = createPoseState(
      new THREE.Vector3(0.165, 0.758, 0.36),
      new THREE.Vector3(-0.185, 0.758, 0.36)
    );

    this.headVisible = true;
    this.torsoVisible = true;
    scene.add(this.root);

    // Reusable math scratch objects
    this._tmpShoulder = new THREE.Vector3();
    this._tmpElbowCur = new THREE.Vector3();
    this._tmpWristCur = new THREE.Vector3();
    this._tmpElbowOut = new THREE.Vector3();
    this._tmpWristOut = new THREE.Vector3();
    this._tmpDirA = new THREE.Vector3();
    this._tmpDirB = new THREE.Vector3();
    this._tmpSide = new THREE.Vector3();
    this._tmpUp = new THREE.Vector3();
    this._tmpFwd = new THREE.Vector3();
    this._tmpQ1 = new THREE.Quaternion();
    this._tmpQ2 = new THREE.Quaternion();
    this._tmpQ3 = new THREE.Quaternion();
    this._tmpMat = new THREE.Matrix4();
    this._tmpWorldMat = new THREE.Matrix4();
  }

  _computeHandRestBasis(side) {
    const hand = this.bones[`hand${side}`];
    const f1 = this.bones[`f1a${side}`];
    const f2 = this.bones[`f2a${side}`];
    const f3 = this.bones[`f3a${side}`];
    const hw = new THREE.Vector3();
    const p1 = new THREE.Vector3();
    const p2 = new THREE.Vector3();
    const p3 = new THREE.Vector3();
    hand.getWorldPosition(hw);
    f1.getWorldPosition(p1);
    f2.getWorldPosition(p2);
    f3.getWorldPosition(p3);

    const hWorldQ = new THREE.Quaternion();
    hand.getWorldQuaternion(hWorldQ);
    const invH = hWorldQ.clone().invert();

    // Forward along fingers in hand-local space
    const fwdLocal = p2.clone().sub(hw).normalize().applyQuaternion(invH).normalize();
    // Lateral direction from index (f1) -> ring (f3)
    const latLocal = p3.clone().sub(p1).normalize().applyQuaternion(invH).normalize();
    // Hand-up (back of hand) points upward in world A-pose (~+Y)
    const worldUpLocal = new THREE.Vector3(0, 1, 0).applyQuaternion(invH).normalize();
    let upLocal = new THREE.Vector3().crossVectors(fwdLocal, latLocal).normalize();
    if (upLocal.dot(worldUpLocal) < 0) upLocal.negate();
    const rightLocal = new THREE.Vector3().crossVectors(upLocal, fwdLocal).normalize();

    const basisMat = new THREE.Matrix4().makeBasis(rightLocal, upLocal, fwdLocal);
    return basisMat.transpose(); // M_handLocal^-1 for world * basisLocalInv
  }

  _attachEyesToHead() {
    const headBone = this.bones.head;
    if (!headBone) return;

    const corneaMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.14,
      roughness: 0.02,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      ior: 1.48,
      depthWrite: false
    });
    const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const lidMat = new THREE.MeshPhysicalMaterial({
      color: 0x2a7cd0,
      roughness: 0.78,
      sheen: 0.85,
      sheenColor: new THREE.Color(0x98d4ff)
    });

    // Real baked eyeball centers measured in glTF model space: [±0.048, 0.214, 0.168]
    const worldSockets = [
      { pos: new THREE.Vector3(0.047, 0.214, 0.168), yaw: 0.22, roll: -0.04 },
      { pos: new THREE.Vector3(-0.047, 0.214, 0.168), yaw: -0.22, roll: 0.04 }
    ];

    for (let i = 0; i < worldSockets.length; i += 1) {
      const ws = worldSockets[i];
      const worldInPivot = ws.pos.clone().applyMatrix4(this.modelPivot.matrixWorld);
      const localInHead = headBone.worldToLocal(worldInPivot);

      const eyeAnchor = new THREE.Group();
      eyeAnchor.position.copy(localInHead);
      eyeAnchor.rotation.set(-0.08, ws.yaw, ws.roll);
      headBone.add(eyeAnchor);

      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.022, 18, 14), corneaMat);
      dome.scale.set(1.06, 0.88, 0.56);
      eyeAnchor.add(dome);

      const glint = new THREE.Mesh(new THREE.SphereGeometry(0.0026, 8, 8), glintMat);
      glint.position.set(0.0045, 0.0055, 0.0118);
      eyeAnchor.add(glint);

      const glint2 = new THREE.Mesh(new THREE.SphereGeometry(0.0014, 6, 6), glintMat);
      glint2.position.set(-0.0045, -0.004, 0.0114);
      eyeAnchor.add(glint2);

      const lid = new THREE.Mesh(
        new THREE.SphereGeometry(0.024, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.54),
        lidMat
      );
      lid.scale.set(1.08, 0.92, 0.58);
      lid.rotation.x = -1.35;
      lid.visible = false;
      eyeAnchor.add(lid);
      this.lids.push(lid);
    }
  }

  setFurQuality(qualityMode, cameraDist = 1.2) {
    if (!this.furMesh || !this.furTrisPerShell) return;
    const useHigh = qualityMode === 'high' && cameraDist < 1.85;
    const targetShells = useHigh ? SHELL_COUNT_HIGH : SHELL_COUNT_LOW;
    if (targetShells !== this.activeShellCount) {
      this.activeShellCount = targetShells;
      this.furMesh.geometry.setDrawRange(0, targetShells * this.furTrisPerShell * 3);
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

    // Gentle clavicle protraction toward forward reach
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

    // Keep elbow comfortably above rail height unless tucked cleanly down
    if (gesture !== 'heroPeek' && this._tmpElbowOut.y < 0.828) {
      this._tmpElbowOut.y = 0.828;
    }

    // 1. Rotate upper arm toward solved elbow
    lower.getWorldPosition(this._tmpElbowCur);
    this._tmpDirA.subVectors(this._tmpElbowCur, this._tmpShoulder).normalize();
    this._tmpDirB.subVectors(this._tmpElbowOut, this._tmpShoulder).normalize();
    this._tmpQ1.setFromUnitVectors(this._tmpDirA, this._tmpDirB);
    upper.getWorldQuaternion(this._tmpQ2);
    clav.getWorldQuaternion(this._tmpQ3);
    this._tmpQ2.premultiply(this._tmpQ1);
    upper.quaternion.copy(this._tmpQ3.invert().multiply(this._tmpQ2));
    upper.updateWorldMatrix(true, true);

    // 2. Rotate lower arm toward solved wrist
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

    // 3. Orient hand with palm down on felt (or tilted inward for peek/celebration) + forearm twist spread
    this._tmpFwd.subVectors(handFwdTarget, this._tmpWristOut);
    if (this._tmpFwd.lengthSq() < 1e-6) this._tmpFwd.subVectors(this._tmpWristOut, this._tmpElbowOut);
    this._tmpFwd.normalize();

    if (gesture === 'celebrate') {
      this._tmpUp.set(side === 'L' ? -0.35 : 0.35, 0.55, -0.75).normalize();
    } else if (gesture === 'heroPeek') {
      // Tilt paw slightly left/back so palm/claws cup the right-top edge of bent cards naturally without piercing face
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
    this._tmpQ1.setFromRotationMatrix(this._tmpWorldMat); // Desired world quat for hand

    // Spread 50% of shortest-arc wrist twist along forearm bone (+Y axis) so sleeve/wrist never pinches
    lower.getWorldQuaternion(this._tmpQ2);
    const relQ = this._tmpQ3.copy(this._tmpQ2).invert().multiply(this._tmpQ1);
    if (relQ.w < 0) relQ.set(-relQ.x, -relQ.y, -relQ.z, -relQ.w);
    const twistAngle = 2.0 * Math.atan2(relQ.y, relQ.w);
    const clampedTwist = Math.max(-0.68, Math.min(0.68, twistAngle));
    this._tmpQ3.setFromAxisAngle(_yAxis, clampedTwist * 0.48);
    lower.quaternion.multiply(this._tmpQ3);
    lower.updateWorldMatrix(true, true);

    lower.getWorldQuaternion(this._tmpQ2);
    hand.quaternion.copy(this._tmpQ2.invert().multiply(this._tmpQ1));
    hand.updateWorldMatrix(true, true);

    // 4. Articulate fingers cleanly per gesture (curl around local Z: +Z on L, -Z on R)
    this._poseFingers(side, gesture, heroPeekBend);
  }

  _poseFingers(side, gesture, heroPeekBend) {
    const curlSign = side === 'L' ? 1 : -1;
    let prox = 0.34;
    let dist = 0.42;
    let thumbP = 0.24;
    let thumbD = 0.26;
    let spread = 0.04;

    if (gesture === 'check') {
      prox = 0.08;
      dist = 0.10;
      thumbP = 0.12;
      thumbD = 0.10;
      spread = 0.06;
    } else if (gesture === 'bet' || gesture === 'peek') {
      prox = 0.46;
      dist = 0.56;
      thumbP = 0.42;
      thumbD = 0.38;
      spread = 0.02;
    } else if (gesture === 'heroPeek') {
      // Gently open arch resting cleanly on top-right rim without poking into front card face
      prox = 0.08 + 0.14 * heroPeekBend;
      dist = 0.10 + 0.16 * heroPeekBend;
      thumbP = 0.08 + 0.10 * heroPeekBend;
      thumbD = 0.10 + 0.12 * heroPeekBend;
      spread = 0.05;
    } else if (gesture === 'celebrate') {
      // Wide open cheerful paws (no fists)
      prox = -0.10;
      dist = 0.08;
      thumbP = -0.12;
      thumbD = 0.05;
      spread = 0.16;
    }

    for (let f = 1; f <= 3; f += 1) {
      const a = this.bones[`f${f}a${side}`];
      const b = this.bones[`f${f}b${side}`];
      if (a) {
        this._tmpQ1.setFromAxisAngle(_zAxis, curlSign * (prox + (f - 1) * 0.04));
        a.quaternion.multiply(this._tmpQ1);
        this._tmpQ1.setFromAxisAngle(_xAxis, (f - 2) * spread * curlSign);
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

    // Subtle breathing on chest/hips + dynamic lean/pivot for sculpted arm reach & peek close-up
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
      // Lean & slide seated torso gently forward (remains well behind Moje karty camera at z=0.616)
      // so sculpted wrist & cuff reach comfortably into the close-up without over-extending the arm.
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

    // Head angles + blink + ear twitch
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

    for (const earSide of ['L', 'R']) {
      const ear = this.bones[`ear${earSide}`];
      if (!ear) continue;
      const twitch = Math.sin(globalT * 2.3 + (earSide === 'L' ? 0.0 : 1.7)) * 0.04;
      const perk = pose.gestureR === 'celebrate' ? 0.14 : 0.0;
      this._tmpQ1.setFromAxisAngle(_zAxis, (earSide === 'L' ? 1 : -1) * (twitch + perk));
      ear.quaternion.multiply(this._tmpQ1);
    }

    const blinkOpen = pose.blink > 0.05;
    for (let i = 0; i < this.lids.length; i += 1) {
      this.lids[i].visible = this.headVisible && blinkOpen;
      this.lids[i].rotation.x = -1.35 + pose.blink * 1.48;
    }

    // Tuck left arm cleanly out of close-up frame during heroPeek
    if (pose.gestureR === 'heroPeek' && this.bones.upperL) {
      this._tmpQ1.setFromAxisAngle(_zAxis, -0.35);
      this.bones.upperL.quaternion.multiply(this._tmpQ1);
    } else {
      this._solveArmIK('L', pose.targetL, pose.poleL, pose.handFwdL, pose.gestureL, pose.heroPeekBend);
    }

    this._solveArmIK('R', peekTargetR, pose.poleR, peekHandFwdR, pose.gestureR, pose.heroPeekBend);
  }
}

export function loadSculptedFox(seatIndex, scene, gltfUrl = './assets/fox/fox.gltf') {
  return new Promise((resolve, reject) => {
    const loader = new GLTFLoader();
    loader.load(
      gltfUrl,
      (gltf) => {
        try {
          const char = new SculptedCharacter(seatIndex, scene, gltf.scene);
          klog('sculpted_fox_loaded', { seatIndex });
          resolve(char);
        } catch (err) {
          reject(err);
        }
      },
      undefined,
      (err) => {
        reject(err || new Error('Failed to load fox.gltf'));
      }
    );
  });
}
