import * as THREE from 'three';
import { solveTwoBoneIK } from './ik.js';
import { SEAT_LAYOUT, DECK_POSITION, TABLE_Y } from './table.js';
import {
  createStarryRobeTexture,
  createFurStrandBumpMap,
  createFurGradientTexture
} from './textures.js';
import { mergeGroupByMaterial } from './merge-helper.js';

const UPPER_LEN = 0.235;
const LOWER_LEN = 0.225;

const SHARED_SCLERA_MAT = new THREE.MeshPhysicalMaterial({ color: 0xf6f7fc, roughness: 0.14, clearcoat: 1.0, clearcoatRoughness: 0.08 });
const SHARED_PUPIL_MAT = new THREE.MeshBasicMaterial({ color: 0x07090f });
const SHARED_GLINT_MAT = new THREE.MeshBasicMaterial({ color: 0xffffff });
const FUR_BUMP_MAP = createFurStrandBumpMap();

function makeFurMaterial(baseHex, midHex, strandHex, sheenHex = 0xffffff) {
  return new THREE.MeshPhysicalMaterial({
    map: createFurGradientTexture(baseHex, midHex, strandHex),
    bumpMap: FUR_BUMP_MAP,
    bumpScale: 0.0055,
    roughness: 0.80,
    metalness: 0.01,
    sheen: 0.92,
    sheenRoughness: 0.55,
    sheenColor: new THREE.Color(sheenHex),
    clearcoat: 0.0
  });
}

function makeVinylMaterial(color, opts = {}) {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: opts.roughness ?? 0.58,
    metalness: opts.metalness ?? 0.04,
    sheen: opts.sheen ?? 0.45,
    sheenRoughness: opts.sheenRoughness ?? 0.65,
    sheenColor: new THREE.Color(opts.sheenColor ?? 0xffffff),
    clearcoat: opts.clearcoat ?? 0.10,
    clearcoatRoughness: opts.clearcoatRoughness ?? 0.42,
    map: opts.map || null
  });
}

function makeSculptedTorso(mat, collarMat, neckMat) {
  const pts = [
    new THREE.Vector2(0.00, 0.00),
    new THREE.Vector2(0.118, 0.00),
    new THREE.Vector2(0.132, 0.08),
    new THREE.Vector2(0.138, 0.20),
    new THREE.Vector2(0.148, 0.30),
    new THREE.Vector2(0.115, 0.365),
    new THREE.Vector2(0.064, 0.39),
    new THREE.Vector2(0.00, 0.395)
  ];
  const geo = new THREE.LatheGeometry(pts, 24);
  geo.scale(1.18, 1.0, 0.88);
  const torso = new THREE.Mesh(geo, mat);
  torso.castShadow = true;
  torso.receiveShadow = true;

  const group = new THREE.Group();
  group.add(torso);

  // Sculpted shoulder deltoid caps embedded smoothly at shoulder socket so rear views never show detached flaps
  for (const sx of [-1, 1]) {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.066, 16, 14), mat);
    cap.scale.set(1.22, 1.08, 1.04);
    cap.position.set(sx * 0.142, 0.316, 0.005);
    group.add(cap);
  }

  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.056, 0.068, 0.14, 16),
    neckMat || mat
  );
  neck.position.set(0, 0.42, 0.005);
  group.add(neck);

  if (collarMat) {
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.084, 0.028, 12, 24), collarMat);
    collar.rotation.x = Math.PI / 2;
    collar.scale.set(1.12, 0.96, 1.0);
    collar.position.set(0, 0.372, 0.008);
    group.add(collar);
  }
  return group;
}

function addFurTufts(parent, mat, specs) {
  for (let i = 0; i < specs.length; i += 1) {
    const [x, y, z, rx, ry, rz, rad, len, sz = 0.55] = specs[i];
    const tuft = new THREE.Mesh(new THREE.ConeGeometry(rad, len, 8), mat);
    tuft.scale.set(1.0, 1.0, sz);
    tuft.position.set(x, y, z);
    tuft.rotation.set(rx, ry, rz);
    parent.add(tuft);
  }
}

/**
 * Curved sculpted animal ear shell (not a straight cone) with recessed coloured inner ear
 * and optional darker tip overlay.
 */
function makeCurvedShellEar(outerMat, innerMat, tipMat, height = 0.135, width = 0.058) {
  const g = new THREE.Group();
  // Curved outer shell built from deformed tapered sphere/lathe slice
  const outerShape = new THREE.Shape();
  outerShape.moveTo(-width, 0);
  outerShape.quadraticCurveTo(-width * 1.05, height * 0.55, 0, height);
  outerShape.quadraticCurveTo(width * 1.05, height * 0.55, width, 0);
  outerShape.quadraticCurveTo(0, -width * 0.25, -width, 0);

  const outerGeo = new THREE.ExtrudeGeometry(outerShape, {
    depth: 0.018,
    bevelEnabled: true,
    bevelThickness: 0.010,
    bevelSize: 0.008,
    bevelSegments: 2,
    curveSegments: 8
  });
  // Curve the shell forward/concave slightly along Y
  const pos = outerGeo.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    const y = pos.getY(i);
    const x = pos.getX(i);
    const t = Math.max(0, y / height);
    pos.setZ(i, pos.getZ(i) + t * t * 0.022 - (x * x) * 1.6);
  }
  outerGeo.computeVertexNormals();
  const outer = new THREE.Mesh(outerGeo, outerMat);
  outer.position.z = -0.01;
  g.add(outer);

  // Recessed inner ear
  const innerShape = new THREE.Shape();
  const iw = width * 0.62;
  const ih = height * 0.72;
  innerShape.moveTo(-iw, 0.012);
  innerShape.quadraticCurveTo(-iw * 0.9, ih * 0.55, 0, ih);
  innerShape.quadraticCurveTo(iw * 0.9, ih * 0.55, iw, 0.012);
  innerShape.closePath();
  const innerGeo = new THREE.ExtrudeGeometry(innerShape, {
    depth: 0.006,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.003,
    bevelSegments: 1,
    curveSegments: 6
  });
  const ipos = innerGeo.attributes.position;
  for (let i = 0; i < ipos.count; i += 1) {
    const y = ipos.getY(i);
    const t = Math.max(0, y / height);
    ipos.setZ(i, ipos.getZ(i) + t * t * 0.022);
  }
  innerGeo.computeVertexNormals();
  const inner = new THREE.Mesh(innerGeo, innerMat);
  inner.position.z = 0.006;
  g.add(inner);

  if (tipMat) {
    const tip = new THREE.Mesh(new THREE.ConeGeometry(width * 0.42, height * 0.34, 10), tipMat);
    tip.scale.set(1.0, 1.0, 0.45);
    tip.position.set(0, height * 0.84, 0.016);
    tip.rotation.x = 0.24;
    g.add(tip);
  }
  return g;
}

function makeGlossyEye(irisHex, scale = 1) {
  const eye = new THREE.Group();
  const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.028 * scale, 16, 14), SHARED_SCLERA_MAT);
  sclera.scale.set(0.96, 1.08, 0.72);
  eye.add(sclera);

  const iris = new THREE.Mesh(
    new THREE.SphereGeometry(0.022 * scale, 14, 12),
    new THREE.MeshPhysicalMaterial({
      color: irisHex,
      emissive: irisHex,
      emissiveIntensity: 0.14,
      roughness: 0.12,
      clearcoat: 1.0
    })
  );
  iris.position.z = 0.0115 * scale;
  iris.scale.set(0.96, 1.04, 0.56);
  eye.add(iris);

  const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.014 * scale, 12, 10), SHARED_PUPIL_MAT);
  pupil.position.z = 0.0180 * scale;
  pupil.scale.set(0.92, 1.0, 0.45);
  eye.add(pupil);

  const glintA = new THREE.Mesh(new THREE.SphereGeometry(0.0052 * scale, 8, 8), SHARED_GLINT_MAT);
  glintA.position.set(0.007 * scale, 0.008 * scale, 0.022 * scale);
  eye.add(glintA);

  const glintB = new THREE.Mesh(new THREE.SphereGeometry(0.0026 * scale, 8, 8), SHARED_GLINT_MAT);
  glintB.position.set(-0.006 * scale, -0.006 * scale, 0.0215 * scale);
  eye.add(glintB);

  return eye;
}

function makeEyelid(colorHex, scale = 1) {
  const lid = new THREE.Mesh(
    new THREE.SphereGeometry(0.029 * scale, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.48),
    new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.72 })
  );
  lid.scale.set(0.98, 1.06, 0.78);
  lid.rotation.x = -1.42;
  return lid;
}

/**
 * Continuous deformable tubular sleeve/arm mesh (zero visible ball joints!) + sculpted open relaxed hand.
 * Rings along the quadratic curve shoulder -> elbow -> wrist are updated seamlessly every frame.
 */
function createContinuousArmRig(sleeveMat, handMat, cuffMat, isPaw = false, isLeft = true) {
  const SEGMENTS_ALONG = 12;
  const RADIAL = 10;
  const vertCount = (SEGMENTS_ALONG + 1) * (RADIAL + 1);
  const positions = new Float32Array(vertCount * 3);
  const normals = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);
  const indices = [];

  for (let i = 0; i <= SEGMENTS_ALONG; i += 1) {
    const v = i / SEGMENTS_ALONG;
    for (let j = 0; j <= RADIAL; j += 1) {
      const u = j / RADIAL;
      const idx = i * (RADIAL + 1) + j;
      uvs[idx * 2] = u;
      uvs[idx * 2 + 1] = v;
    }
  }
  for (let i = 0; i < SEGMENTS_ALONG; i += 1) {
    for (let j = 0; j < RADIAL; j += 1) {
      const a = i * (RADIAL + 1) + j;
      const b = (i + 1) * (RADIAL + 1) + j;
      const c = (i + 1) * (RADIAL + 1) + (j + 1);
      const d = i * (RADIAL + 1) + (j + 1);
      // Outward winding: (d - a) x (b - a) = _bin x _tan = +_nrm
      indices.push(a, d, b, b, d, c);
    }
  }

  const armGeo = new THREE.BufferGeometry();
  armGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  armGeo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  armGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  armGeo.setIndex(indices);

  const armMesh = new THREE.Mesh(armGeo, sleeveMat);
  armMesh.frustumCulled = false;

  // Wrist cuff ring sized snugly to sleeve radius at t = 0.85
  const cuffMesh = cuffMat
    ? new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.0055, 8, 16), cuffMat)
    : null;

  // Open relaxed hand: palm + separated curved fingers + thumb (local +Z = fingers forward, +Y = back of hand)
  const handGroup = new THREE.Group();
  const palm = new THREE.Mesh(new THREE.SphereGeometry(0.030, 18, 14), handMat);
  palm.scale.set(1.05, 0.45, 1.15);
  palm.position.set(0, 0.0, 0.022);
  handGroup.add(palm);

  const fingerCount = isPaw ? 3 : 4;
  const fingerSpread = isPaw ? 0.015 : 0.0125;
  for (let f = 0; f < fingerCount; f += 1) {
    const offset = (f - (fingerCount - 1) * 0.5) * fingerSpread;
    const fg = new THREE.Group();
    fg.position.set(offset, 0.001, 0.048);
    fg.rotation.y = -offset * 2.2;
    fg.rotation.x = 0.28; // gently relaxed downward curl toward felt
    const len = f === 1 || (!isPaw && f === 2) ? 0.028 : 0.024;
    const fMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.0062, len, 8, 12), handMat);
    fMesh.rotation.x = Math.PI / 2;
    fMesh.position.z = len * 0.55;
    fg.add(fMesh);
    handGroup.add(fg);
  }

  // Separated thumb on inner side
  const thumbSide = isLeft ? -1 : 1;
  const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.0072, 0.022, 8, 12), handMat);
  thumb.position.set(thumbSide * 0.028, -0.002, 0.024);
  thumb.rotation.x = Math.PI / 2 + 0.2;
  thumb.rotation.z = thumbSide * 0.48;
  handGroup.add(thumb);

  mergeGroupByMaterial(handGroup);

  return { armMesh, armGeo, cuffMesh, handGroup, SEGMENTS_ALONG, RADIAL };
}

const _p0 = new THREE.Vector3();
const _p1 = new THREE.Vector3();
const _p2 = new THREE.Vector3();
const _pt = new THREE.Vector3();
const _tan = new THREE.Vector3();
const _prevTan = new THREE.Vector3();
const _nrm = new THREE.Vector3();
const _bin = new THREE.Vector3();
const _refUp = new THREE.Vector3(0, 1, 0);
const _rotQuat = new THREE.Quaternion();
const _handDir = new THREE.Vector3();
const _handSide = new THREE.Vector3();
const _handUp = new THREE.Vector3();
const _handMat = new THREE.Matrix4();
const _ptsCache = Array.from({ length: 13 }, () => new THREE.Vector3());

function updateContinuousArm(arm, shoulder, elbow, wrist, handForwardTarget) {
  const { armGeo, cuffMesh, handGroup, SEGMENTS_ALONG, RADIAL } = arm;
  const posAttr = armGeo.attributes.position;
  const nrmAttr = armGeo.attributes.normal;

  _p0.copy(shoulder);
  // Smooth C2 midpoint through elbow kept gently above rail top so forearm drapes naturally
  _p1.copy(elbow);
  const railOverCheck = Math.hypot((shoulder.x + wrist.x) * 0.5, (shoulder.z + wrist.z) * 0.5);
  if (railOverCheck > 0.35 && _p1.y < 0.855) {
    _p1.y = 0.855;
  }

  _handDir.subVectors(handForwardTarget, wrist);
  if (_handDir.lengthSq() < 1e-6) _handDir.subVectors(wrist, elbow);
  _handDir.normalize();

  // Terminate sleeve slightly inside wrist/palm root so tube never appears hollow
  _p2.copy(wrist).addScaledVector(_handDir, 0.012);

  for (let i = 0; i <= SEGMENTS_ALONG; i += 1) {
    const t = i / SEGMENTS_ALONG;
    const pt = _ptsCache[i];
    const inv = 1 - t;
    pt.set(
      inv * inv * _p0.x + 2 * inv * t * _p1.x + t * t * _p2.x,
      inv * inv * _p0.y + 2 * inv * t * _p1.y + t * t * _p2.y,
      inv * inv * _p0.z + 2 * inv * t * _p1.z + t * t * _p2.z
    );
  }

  for (let i = 0; i <= SEGMENTS_ALONG; i += 1) {
    const t = i / SEGMENTS_ALONG;
    let radius = 0.058 * (1 - t * 0.46) + Math.sin(t * Math.PI) * 0.004;
    if (i === SEGMENTS_ALONG) radius = 0.016;
    const pt = _ptsCache[i];

    if (i === 0) {
      _tan.subVectors(_ptsCache[1], _ptsCache[0]);
    } else if (i === SEGMENTS_ALONG) {
      _tan.subVectors(_ptsCache[SEGMENTS_ALONG], _ptsCache[SEGMENTS_ALONG - 1]);
    } else {
      _tan.subVectors(_ptsCache[i + 1], _ptsCache[i - 1]);
    }
    if (_tan.lengthSq() < 1e-6) _tan.set(0, -1, 0);
    else _tan.normalize();

    if (i === 0) {
      _nrm.crossVectors(_refUp, _tan);
      if (_nrm.lengthSq() < 1e-5) _nrm.set(1, 0, 0).cross(_tan);
      _nrm.normalize();
    } else {
      _rotQuat.setFromUnitVectors(_prevTan, _tan);
      _nrm.applyQuaternion(_rotQuat).normalize();
    }
    _prevTan.copy(_tan);
    _bin.crossVectors(_tan, _nrm).normalize();

    for (let j = 0; j <= RADIAL; j += 1) {
      const ang = (j / RADIAL) * Math.PI * 2;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      const nx = _nrm.x * ca + _bin.x * sa;
      const ny = _nrm.y * ca + _bin.y * sa;
      const nz = _nrm.z * ca + _bin.z * sa;
      const idx = i * (RADIAL + 1) + j;
      posAttr.setXYZ(idx, pt.x + nx * radius, pt.y + ny * radius, pt.z + nz * radius);
      nrmAttr.setXYZ(idx, nx, ny, nz);
    }
  }
  posAttr.needsUpdate = true;
  nrmAttr.needsUpdate = true;

  _handSide.crossVectors(_refUp, _handDir);
  if (_handSide.lengthSq() < 1e-5) _handSide.set(1, 0, 0);
  _handSide.normalize();
  _handUp.crossVectors(_handDir, _handSide).normalize();

  _handMat.makeBasis(_handSide, _handUp, _handDir);
  handGroup.position.copy(wrist);
  handGroup.quaternion.setFromRotationMatrix(_handMat);

  if (cuffMesh) {
    const cuffIdx = SEGMENTS_ALONG - 2;
    const cuffTan = new THREE.Vector3().subVectors(_ptsCache[cuffIdx + 1], _ptsCache[cuffIdx - 1]).normalize();
    cuffMesh.position.copy(_ptsCache[cuffIdx]);
    cuffMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), cuffTan);
  }
}

function buildFoxBlue(headGroup, torsoGroup) {
  const furMat = makeFurMaterial('#1362df', '#0c44ad', '#2882ff', 0x80c6ff);
  const darkTipMat = makeVinylMaterial(0x092b78, { roughness: 0.72, sheen: 0.65, sheenColor: 0x3b7fff });
  const creamMat = makeFurMaterial('#f4ead5', '#e4d5b7', '#fff8eb', 0xfff8eb);
  const hoodieMat = makeVinylMaterial(0x104ab5, { roughness: 0.80, sheen: 0.55, sheenColor: 0x4588ff });
  const darkMat = new THREE.MeshPhysicalMaterial({ color: 0x111520, roughness: 0.25, clearcoat: 0.8 });
  const browSpotMat = new THREE.MeshStandardMaterial({ color: 0x6ce5ff, roughness: 0.5, emissive: 0x1a77aa, emissiveIntensity: 0.2 });

  torsoGroup.add(makeSculptedTorso(hoodieMat, hoodieMat, furMat));

  // Draped hoodie hood behind neck + thick hood rim + cream drawstrings
  const hoodBack = new THREE.Mesh(new THREE.SphereGeometry(0.115, 16, 12), hoodieMat);
  hoodBack.scale.set(1.18, 0.78, 0.92);
  hoodBack.position.set(0, 0.355, -0.068);
  torsoGroup.add(hoodBack);

  for (const sx of [-0.048, 0.048]) {
    const str = new THREE.Mesh(new THREE.CapsuleGeometry(0.006, 0.08, 4, 8), creamMat);
    str.position.set(sx, 0.275, 0.134);
    str.rotation.z = sx * 1.1;
    torsoGroup.add(str);

    const aglet = new THREE.Mesh(new THREE.SphereGeometry(0.010, 8, 8), creamMat);
    aglet.position.set(sx * 0.94, 0.225, 0.136);
    torsoGroup.add(aglet);
  }

  // Smooth cream chest bib flush over hoodie front
  const bib = new THREE.Mesh(new THREE.SphereGeometry(0.068, 16, 14), creamMat);
  bib.scale.set(0.95, 1.25, 0.26);
  bib.position.set(0, 0.282, 0.118);
  torsoGroup.add(bib);

  // Head + crown fur crest + layered cream cheek tufts
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.124, 24, 20), furMat);
  head.scale.set(1.06, 0.96, 1.0);
  head.castShadow = true;
  headGroup.add(head);

  addFurTufts(headGroup, furMat, [
    [0, 0.124, 0.015, 0.25, 0, 0.12, 0.028, 0.062],
    [-0.022, 0.118, 0.010, 0.20, 0, 0.45, 0.022, 0.052],
    [0.022, 0.118, 0.010, 0.20, 0, -0.45, 0.022, 0.052]
  ]);

  for (const sx of [-1, 1]) {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.056, 14, 12), creamMat);
    cheek.scale.set(1.05, 0.72, 0.78);
    cheek.position.set(sx * 0.076, -0.028, 0.070);
    headGroup.add(cheek);

    // Layered cheek fluff silhouette
    addFurTufts(headGroup, creamMat, [
      [sx * 0.124, -0.024, 0.038, 0, 0, -sx * 1.35, 0.026, 0.062],
      [sx * 0.116, -0.048, 0.042, 0, 0, -sx * 1.65, 0.022, 0.052]
    ]);
  }

  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.056, 16, 14), creamMat);
  muzzle.scale.set(1.08, 0.76, 1.15);
  muzzle.position.set(0, -0.032, 0.105);
  headGroup.add(muzzle);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.019, 12, 10), darkMat);
  nose.scale.set(1.25, 0.85, 0.9);
  nose.position.set(0, -0.015, 0.162);
  headGroup.add(nose);

  // Curved shell fox ears with darker tips and cream inner ears
  for (const sx of [-1, 1]) {
    const ear = makeCurvedShellEar(furMat, creamMat, darkTipMat, 0.145, 0.052);
    ear.position.set(sx * 0.088, 0.088, -0.006);
    ear.rotation.z = -sx * 0.28;
    ear.rotation.x = 0.08;
    ear.rotation.y = sx * 0.16;
    headGroup.add(ear);
  }

  // Expressive eyes + light cyan brow spots + dark eyebrows
  const lids = [];
  for (const sx of [-1, 1]) {
    const eye = makeGlossyEye(0x0088ff, 1.10);
    eye.position.set(sx * 0.052, 0.012, 0.106);
    eye.rotation.y = sx * 0.16;
    headGroup.add(eye);

    const lid = makeEyelid(0x0f49b5, 1.10);
    lid.position.copy(eye.position);
    lid.rotation.y = eye.rotation.y;
    headGroup.add(lid);
    lids.push(lid);

    // Light cyan-blue brow spots matching fox-blue.webp
    const bSpot = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), browSpotMat);
    bSpot.scale.set(1.15, 0.72, 0.45);
    bSpot.position.set(sx * 0.038, 0.068, 0.114);
    bSpot.rotation.z = sx * 0.22;
    headGroup.add(bSpot);

    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.006, 0.026, 4, 8), darkMat);
    brow.rotation.z = Math.PI / 2 - sx * 0.20;
    brow.position.set(sx * 0.054, 0.054, 0.113);
    headGroup.add(brow);
  }

  return { sleeveMat: hoodieMat, handMat: furMat, cuffMat: creamMat, lids, isPaw: true };
}

function buildPandaPink(headGroup, torsoGroup) {
  const whiteMat = makeFurMaterial('#f2ede2', '#dfd7c8', '#ffffff', 0xffffff);
  const blackMat = makeFurMaterial('#1b1d26', '#101218', '#2c3040', 0x555c78);
  const pinkMat = makeVinylMaterial(0xff3394, { roughness: 0.32, clearcoat: 0.58 });
  const jacketMat = makeVinylMaterial(0x1e212d, { roughness: 0.74, sheen: 0.35 });
  const blushMat = new THREE.MeshStandardMaterial({ color: 0xff6da2, roughness: 0.7 });

  torsoGroup.add(makeSculptedTorso(jacketMat, pinkMat, whiteMat));
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 12), whiteMat);
  belly.scale.set(0.92, 1.15, 0.5);
  belly.position.set(0, 0.23, 0.088);
  torsoGroup.add(belly);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.128, 24, 20), whiteMat);
  head.scale.set(1.08, 0.95, 0.98);
  head.castShadow = true;
  headGroup.add(head);

  // Fluffy cheek & crown tufts
  addFurTufts(headGroup, whiteMat, [
    [-0.128, -0.028, 0.025, 0, 0, 1.45, 0.024, 0.052],
    [0.128, -0.028, 0.025, 0, 0, -1.45, 0.024, 0.052],
    [0, 0.124, 0.015, 0.2, 0, 0, 0.022, 0.045]
  ]);

  for (const sx of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.048, 16, 14), blackMat);
    ear.scale.set(1.0, 1.0, 0.62);
    ear.position.set(sx * 0.096, 0.105, -0.01);
    headGroup.add(ear);
  }

  const lids = [];
  for (const sx of [-1, 1]) {
    const patch = new THREE.Mesh(new THREE.SphereGeometry(0.044, 16, 14), blackMat);
    patch.scale.set(0.92, 1.16, 0.35);
    patch.position.set(sx * 0.052, 0.008, 0.111);
    patch.rotation.y = sx * 0.24;
    patch.rotation.z = sx * 0.16;
    headGroup.add(patch);

    const eye = makeGlossyEye(0xb01b6c, 1.08);
    eye.position.set(sx * 0.053, 0.010, 0.118);
    eye.rotation.y = sx * 0.18;
    headGroup.add(eye);

    const lid = makeEyelid(0x1b1d26, 1.08);
    lid.position.copy(eye.position);
    lid.rotation.y = eye.rotation.y;
    headGroup.add(lid);
    lids.push(lid);

    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 10), blushMat);
    cheek.scale.set(1.2, 0.72, 0.3);
    cheek.position.set(sx * 0.082, -0.036, 0.102);
    cheek.rotation.y = sx * 0.42;
    headGroup.add(cheek);
  }

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 10), blackMat);
  nose.scale.set(1.25, 0.85, 0.8);
  nose.position.set(0, -0.025, 0.130);
  headGroup.add(nose);

  const headband = new THREE.Mesh(new THREE.TorusGeometry(0.142, 0.016, 10, 28, Math.PI), pinkMat);
  headband.position.set(0, 0.015, 0);
  headGroup.add(headband);

  for (const sx of [-1, 1]) {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.054, 0.044, 18), pinkMat);
    cup.rotation.z = Math.PI / 2;
    cup.position.set(sx * 0.144, 0.008, 0.0);
    headGroup.add(cup);

    const cushion = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.014, 10, 18), blackMat);
    cushion.rotation.y = Math.PI / 2;
    cushion.position.set(sx * 0.125, 0.008, 0.0);
    headGroup.add(cushion);
  }

  return { sleeveMat: jacketMat, handMat: whiteMat, cuffMat: pinkMat, lids, isPaw: true };
}

function buildNovaPurple(headGroup, torsoGroup) {
  const skinMat = makeVinylMaterial(0x7d32eb, { sheen: 0.42, clearcoat: 0.35, roughness: 0.42 });
  const suitMat = makeVinylMaterial(0x4b1ca8, { roughness: 0.50, clearcoat: 0.25 });
  const silverMat = new THREE.MeshPhysicalMaterial({ color: 0xdce2f0, metalness: 0.65, roughness: 0.24, clearcoat: 0.6 });
  const gemMat = new THREE.MeshPhysicalMaterial({
    color: 0x26d8ff,
    emissive: 0x1096ff,
    emissiveIntensity: 0.65,
    roughness: 0.1,
    clearcoat: 1.0
  });
  const starMat = new THREE.MeshBasicMaterial({ color: 0xfff6dc });

  torsoGroup.add(makeSculptedTorso(suitMat, silverMat, skinMat));
  const chestGem = new THREE.Mesh(new THREE.SphereGeometry(0.028, 14, 12), gemMat);
  chestGem.scale.set(1.0, 1.0, 0.6);
  chestGem.position.set(0, 0.33, 0.118);
  torsoGroup.add(chestGem);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.124, 24, 20), skinMat);
  head.scale.set(1.06, 0.94, 0.96);
  head.castShadow = true;
  headGroup.add(head);

  for (const sx of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.105, 12), skinMat);
    ear.rotation.z = -sx * 1.18;
    ear.rotation.y = -sx * 0.2;
    ear.position.set(sx * 0.142, 0.015, -0.01);
    headGroup.add(ear);
  }

  const antAngles = [0, -0.45, 0.45];
  const antLens = [0.095, 0.075, 0.075];
  for (let i = 0; i < 3; i += 1) {
    const ag = new THREE.Group();
    ag.position.set(Math.sin(antAngles[i]) * 0.075, 0.105, 0.0);
    ag.rotation.z = -antAngles[i];
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.011, antLens[i], 10), skinMat);
    stalk.position.y = antLens[i] * 0.5;
    const tip = new THREE.Mesh(
      new THREE.SphereGeometry(0.022, 12, 10),
      makeVinylMaterial(0xc48aff, { clearcoat: 0.7, sheen: 0.4 })
    );
    tip.position.y = antLens[i];
    ag.add(stalk, tip);
    headGroup.add(ag);
  }

  const starGeo = new THREE.OctahedronGeometry(0.028, 0);
  starGeo.scale(1.0, 1.35, 0.28);
  const star = new THREE.Mesh(starGeo, starMat);
  star.position.set(0, 0.058, 0.114);
  headGroup.add(star);

  const browGem = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 8), gemMat);
  browGem.position.set(0, 0.012, 0.120);
  headGroup.add(browGem);

  const lids = [];
  for (const sx of [-1, 1]) {
    const eye = makeGlossyEye(0x5d20e0, 1.12);
    eye.position.set(sx * 0.054, -0.002, 0.106);
    eye.rotation.y = sx * 0.22;
    headGroup.add(eye);

    const lid = makeEyelid(0x6b28cc, 1.12);
    lid.position.copy(eye.position);
    lid.rotation.y = eye.rotation.y;
    headGroup.add(lid);
    lids.push(lid);
  }

  return { sleeveMat: suitMat, handMat: skinMat, cuffMat: silverMat, lids, isPaw: false };
}

function buildWizardIndigo(headGroup, torsoGroup) {
  const robeTex = createStarryRobeTexture();
  const robeMat = makeVinylMaterial(0x412aa8, { map: robeTex, sheen: 0.55, roughness: 0.68 });
  const skinMat = makeVinylMaterial(0xd98f66, { roughness: 0.56, sheen: 0.25 });
  const beardMat = makeFurMaterial('#f2f1f7', '#e0dfeb', '#ffffff', 0xffffff);
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe6b64c, metalness: 0.78, roughness: 0.26 });
  const gemMat = new THREE.MeshPhysicalMaterial({
    color: 0x35ecff,
    emissive: 0x16b8ff,
    emissiveIntensity: 0.72,
    roughness: 0.08,
    clearcoat: 1.0
  });

  torsoGroup.add(makeSculptedTorso(robeMat, goldMat, skinMat));

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.114, 22, 18), skinMat);
  head.position.z = 0.005;
  head.castShadow = true;
  headGroup.add(head);

  // Classic wizard hat: wide curved brim + bent/drooping pointed starry cone + gold band + cyan gem
  const hatBand = new THREE.Mesh(new THREE.TorusGeometry(0.118, 0.016, 10, 26), goldMat);
  hatBand.rotation.x = Math.PI / 2 - 0.14;
  hatBand.position.set(0, 0.068, -0.008);
  headGroup.add(hatBand);

  const brimGeo = new THREE.CylinderGeometry(0.125, 0.195, 0.018, 26, 1, false);
  const brim = new THREE.Mesh(brimGeo, robeMat);
  brim.rotation.x = -0.14;
  brim.position.set(0, 0.062, -0.008);
  headGroup.add(brim);

  // Curved bent wizard hat crown using TubeGeometry along a drooping 3D spline
  const hatCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.060, -0.008),
    new THREE.Vector3(0, 0.145, -0.018),
    new THREE.Vector3(0.025, 0.215, -0.055),
    new THREE.Vector3(0.055, 0.235, -0.115)
  ]);
  const hatTubeGeo = new THREE.TubeGeometry(hatCurve, 14, 0.105, 14, false);
  // Taper radius smoothly from 0.112 at base down to 0.008 at bent tip
  const hPos = hatTubeGeo.attributes.position;
  for (let i = 0; i < hPos.count; i += 1) {
    const ring = Math.floor(i / 15);
    const t = Math.min(1, ring / 14);
    const center = hatCurve.getPointAt(t);
    const scale = 1.05 * (1 - t * 0.92);
    hPos.setXYZ(
      i,
      center.x + (hPos.getX(i) - center.x) * scale,
      center.y + (hPos.getY(i) - center.y) * scale,
      center.z + (hPos.getZ(i) - center.z) * scale
    );
  }
  hatTubeGeo.computeVertexNormals();
  const hatCrown = new THREE.Mesh(hatTubeGeo, robeMat);
  headGroup.add(hatCrown);

  // Golden star badges on hat
  const starGeo = new THREE.OctahedronGeometry(0.018, 0);
  starGeo.scale(1.0, 1.0, 0.35);
  const hatStar1 = new THREE.Mesh(starGeo, goldMat);
  hatStar1.position.set(-0.062, 0.142, 0.048);
  headGroup.add(hatStar1);
  const hatStar2 = new THREE.Mesh(starGeo, goldMat);
  hatStar2.position.set(0.058, 0.165, 0.024);
  headGroup.add(hatStar2);

  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.024, 0), gemMat);
  gem.scale.set(0.85, 1.35, 0.55);
  gem.position.set(0, 0.088, 0.118);
  headGroup.add(gem);

  // Fluffy layered beard & moustache
  const beardMain = new THREE.Mesh(new THREE.SphereGeometry(0.088, 16, 14), beardMat);
  beardMain.scale.set(0.95, 1.32, 0.72);
  beardMain.position.set(0, -0.092, 0.068);
  headGroup.add(beardMain);

  const beardTip = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.125, 14), beardMat);
  beardTip.rotation.x = Math.PI;
  beardTip.scale.set(1.0, 1.0, 0.65);
  beardTip.position.set(0, -0.155, 0.062);
  headGroup.add(beardTip);

  for (const sx of [-1, 1]) {
    const stache = new THREE.Mesh(new THREE.CapsuleGeometry(0.020, 0.036, 5, 10), beardMat);
    stache.rotation.z = Math.PI / 2 - sx * 0.35;
    stache.position.set(sx * 0.032, -0.036, 0.106);
    headGroup.add(stache);

    const eye = makeGlossyEye(0x1680f0, 0.96);
    eye.position.set(sx * 0.045, 0.008, 0.098);
    eye.rotation.y = sx * 0.16;
    headGroup.add(eye);

    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.013, 0.035, 5, 10), beardMat);
    brow.rotation.z = Math.PI / 2 - sx * 0.25;
    brow.position.set(sx * 0.046, 0.042, 0.106);
    headGroup.add(brow);
  }

  return { sleeveMat: robeMat, handMat: skinMat, cuffMat: goldMat, lids: [], isPaw: false };
}

function buildAceGold(headGroup, torsoGroup) {
  const goldArmor = new THREE.MeshPhysicalMaterial({
    color: 0xd99e28,
    metalness: 0.56,
    roughness: 0.28,
    clearcoat: 0.80,
    clearcoatRoughness: 0.16
  });
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x141822, metalness: 0.65, roughness: 0.35 });
  const blueScarf = makeVinylMaterial(0x155ee0, { roughness: 0.65, sheen: 0.45 });
  const visorGlow = new THREE.MeshBasicMaterial({ color: 0x32f2ff });
  const crestMat = new THREE.MeshPhysicalMaterial({
    color: 0x1982ff,
    emissive: 0x0b4ec2,
    emissiveIntensity: 0.48,
    roughness: 0.16,
    clearcoat: 1.0
  });

  torsoGroup.add(makeSculptedTorso(goldArmor, blueScarf, darkMetal));
  for (const sx of [-1, 1]) {
    const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.062, 14, 12), goldArmor);
    pauldron.scale.set(1.0, 0.8, 0.95);
    pauldron.position.set(sx * 0.165, 0.345, 0.01);
    torsoGroup.add(pauldron);
  }

  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.122, 24, 20), goldArmor);
  helmet.scale.set(0.98, 1.04, 1.02);
  helmet.castShadow = true;
  headGroup.add(helmet);

  const visorMask = new THREE.Mesh(new THREE.CylinderGeometry(0.106, 0.106, 0.078, 20, 1, false, -0.75, 1.5), darkMetal);
  visorMask.position.set(0, -0.004, 0.022);
  headGroup.add(visorMask);

  for (const sx of [-1, 1]) {
    const eyeGlow = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.018, 0.012), visorGlow);
    eyeGlow.position.set(sx * 0.040, 0.004, 0.124);
    eyeGlow.rotation.y = sx * 0.25;
    eyeGlow.rotation.z = -sx * 0.10;
    headGroup.add(eyeGlow);

    const earHub = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.028, 16), goldArmor);
    earHub.rotation.z = Math.PI / 2;
    earHub.position.set(sx * 0.122, 0.005, 0);
    headGroup.add(earHub);
  }

  // Real ace-silver Knight Mohawk Crest Fin (swept-back beveled sagittal fin, NOT a party cone!)
  const finShape = new THREE.Shape();
  finShape.moveTo(-0.045, 0.0);
  finShape.lineTo(-0.025, 0.068);
  finShape.quadraticCurveTo(0.025, 0.082, 0.082, 0.036);
  finShape.lineTo(0.072, -0.006);
  finShape.closePath();

  const finGeo = new THREE.ExtrudeGeometry(finShape, {
    depth: 0.016,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.005,
    bevelSegments: 2
  });
  finGeo.rotateY(Math.PI / 2);
  const crestFin = new THREE.Mesh(finGeo, crestMat);
  crestFin.position.set(-0.008, 0.108, -0.01);
  headGroup.add(crestFin);

  return { sleeveMat: goldArmor, handMat: darkMetal, cuffMat: blueScarf, lids: [], isPaw: false };
}

function buildCatDealer(headGroup, torsoGroup) {
  const whiteFur = makeFurMaterial('#f2f0f5', '#dfdce8', '#ffffff', 0xffffff);
  const earTipMat = makeVinylMaterial(0xc8c3d4, { roughness: 0.72, sheen: 0.65 });
  const waistcoatMat = makeVinylMaterial(0x281622, { roughness: 0.62, sheen: 0.35 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: 0xf4f4f8, roughness: 0.65 });
  const bowMat = makeVinylMaterial(0xc42038, { roughness: 0.38, clearcoat: 0.25 });
  const pinkMat = new THREE.MeshStandardMaterial({ color: 0xf28fab, roughness: 0.58 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe2b34a, metalness: 0.8, roughness: 0.25 });

  torsoGroup.add(makeSculptedTorso(waistcoatMat, shirtMat, whiteFur));

  const shirtFront = new THREE.Mesh(new THREE.SphereGeometry(0.058, 14, 12), shirtMat);
  shirtFront.scale.set(0.88, 1.25, 0.16);
  shirtFront.position.set(0, 0.288, 0.118);
  torsoGroup.add(shirtFront);

  const bowGroup = new THREE.Group();
  bowGroup.position.set(0, 0.345, 0.132);
  const bowKnot = new THREE.Mesh(new THREE.SphereGeometry(0.015, 10, 10), bowMat);
  bowGroup.add(bowKnot);
  for (const sx of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.044, 6), bowMat);
    wing.rotation.z = sx * Math.PI / 2;
    wing.scale.set(1.0, 1.0, 0.45);
    wing.position.x = sx * 0.022;
    bowGroup.add(wing);
  }
  torsoGroup.add(bowGroup);

  for (let b = 0; b < 3; b += 1) {
    const btn = new THREE.Mesh(new THREE.SphereGeometry(0.008, 8, 8), goldMat);
    btn.position.set(0, 0.21 - b * 0.042, 0.125);
    torsoGroup.add(btn);
  }

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.120, 24, 20), whiteFur);
  head.scale.set(1.08, 0.94, 0.98);
  head.castShadow = true;
  headGroup.add(head);

  // Cat cheek & crown fur tufts
  addFurTufts(headGroup, whiteFur, [
    [-0.125, -0.026, 0.024, 0, 0, 1.4, 0.024, 0.052],
    [0.125, -0.026, 0.024, 0, 0, -1.4, 0.024, 0.052],
    [0, 0.115, 0.012, 0.22, 0, 0, 0.022, 0.045]
  ]);

  // Curved shell cat ears with darker ear tips & pink inner ears
  for (const sx of [-1, 1]) {
    const ear = makeCurvedShellEar(whiteFur, pinkMat, earTipMat, 0.108, 0.044);
    ear.position.set(sx * 0.080, 0.088, -0.005);
    ear.rotation.z = -sx * 0.25;
    ear.rotation.y = sx * 0.14;
    headGroup.add(ear);
  }

  for (const sx of [-1, 1]) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 10), whiteFur);
    puff.position.set(sx * 0.022, -0.028, 0.114);
    headGroup.add(puff);
  }
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.013, 10, 8), pinkMat);
  nose.scale.set(1.2, 0.85, 0.8);
  nose.position.set(0, -0.016, 0.126);
  headGroup.add(nose);

  const lids = [];
  for (const sx of [-1, 1]) {
    const eye = makeGlossyEye(0x169458, 1.06);
    eye.position.set(sx * 0.048, 0.014, 0.104);
    eye.rotation.y = sx * 0.16;
    headGroup.add(eye);

    const lid = makeEyelid(0xf2f0f5, 1.06);
    lid.position.copy(eye.position);
    lid.rotation.y = eye.rotation.y;
    headGroup.add(lid);
    lids.push(lid);
  }

  return { sleeveMat: shirtMat, handMat: whiteFur, cuffMat: waistcoatMat, lids, isPaw: true };
}

const BUILDERS = [
  buildFoxBlue,
  buildPandaPink,
  buildNovaPurple,
  buildWizardIndigo,
  buildAceGold,
  buildCatDealer
];

export class CharacterRig {
  constructor(seatIndex, scene) {
    this.seatIndex = seatIndex;
    this.seat = SEAT_LAYOUT[seatIndex];
    this.root = new THREE.Group();
    this.root.position.set(this.seat.pos.x, 0, this.seat.pos.z);

    const dx = this.seat.lookAt.x - this.seat.pos.x;
    const dz = this.seat.lookAt.z - this.seat.pos.z;
    this.baseYaw = Math.atan2(dx, dz);
    this.root.rotation.y = this.baseYaw;

    this.spinePivot = new THREE.Group();
    this.spinePivot.position.set(0, 0.50, 0);
    this.root.add(this.spinePivot);

    this.torsoGroup = new THREE.Group();
    this.spinePivot.add(this.torsoGroup);

    this.headPivot = new THREE.Group();
    this.headPivot.position.set(0, 0.485, 0.01);
    this.spinePivot.add(this.headPivot);

    this.headGroup = new THREE.Group();
    this.headPivot.add(this.headGroup);

    const rigInfo = BUILDERS[seatIndex](this.headGroup, this.torsoGroup);
    this.lids = rigInfo.lids || [];

    const primaryHeadMesh = this.headGroup.children[0];
    this.headGroup.traverse((o) => {
      if (o.isMesh && o !== primaryHeadMesh) o.castShadow = false;
    });
    mergeGroupByMaterial(this.headGroup, new Set(this.lids));
    mergeGroupByMaterial(this.torsoGroup);

    this.leftShoulderLocal = new THREE.Vector3(0.146, 0.316, 0.005);
    this.rightShoulderLocal = new THREE.Vector3(-0.146, 0.316, 0.005);

    this.leftArm = createContinuousArmRig(rigInfo.sleeveMat, rigInfo.handMat, rigInfo.cuffMat, rigInfo.isPaw, true);
    this.rightArm = createContinuousArmRig(rigInfo.sleeveMat, rigInfo.handMat, rigInfo.cuffMat, rigInfo.isPaw, false);

    scene.add(this.root);
    scene.add(this.leftArm.armMesh, this.leftArm.handGroup);
    scene.add(this.rightArm.armMesh, this.rightArm.handGroup);
    if (this.leftArm.cuffMesh) scene.add(this.leftArm.cuffMesh);
    if (this.rightArm.cuffMesh) scene.add(this.rightArm.cuffMesh);

    this._tmpShoulderL = new THREE.Vector3();
    this._tmpShoulderR = new THREE.Vector3();
    this._tmpTargetL = new THREE.Vector3();
    this._tmpTargetR = new THREE.Vector3();
    this._tmpElbowL = new THREE.Vector3();
    this._tmpElbowR = new THREE.Vector3();
    this._tmpWristL = new THREE.Vector3();
    this._tmpWristR = new THREE.Vector3();
    this._tmpPoleL = new THREE.Vector3();
    this._tmpPoleR = new THREE.Vector3();
    this._tmpHandFwdL = new THREE.Vector3();
    this._tmpHandFwdR = new THREE.Vector3();
    this._yAxis = new THREE.Vector3(0, 1, 0);

    // At rest: forearms rest gently across the leather rail (elbow ~0.835 -> wrist ~0.772)
    // and open relaxed hands rest flat on the green felt beside cards & stacks!
    this.restLocalL = new THREE.Vector3(0.155, 0.752, 0.42);
    this.restLocalR = new THREE.Vector3(this.seatIndex === 0 ? -0.195 : -0.155, 0.752, 0.42);
  }

  setHeadVisible(visible) {
    this.headGroup.visible = visible;
  }

  setTorsoVisible(visible) {
    this.torsoGroup.visible = visible;
  }

  getHeadWorldPos(outVec) {
    this.root.updateMatrixWorld(true);
    return this.headPivot.getWorldPosition(outVec);
  }

  _toWorldSeat(localVec, outVec) {
    return outVec.copy(localVec).applyAxisAngle(this._yAxis, this.baseYaw).add(this.root.position);
  }

  _updateArmIK(arm, shoulderWorld, targetWorld, poleWorld, handFwdTarget, outElbow, outWrist) {
    solveTwoBoneIK(shoulderWorld, targetWorld, poleWorld, UPPER_LEN, LOWER_LEN, outElbow, outWrist);

    // Keep elbow comfortably above rail height so forearm drapes over the rail without piercing it
    if (outElbow.y < 0.822) outElbow.y = 0.822;

    updateContinuousArm(arm, shoulderWorld, outElbow, outWrist, handFwdTarget);
  }

  update(simState, globalT, heroPeekInfo = null) {
    const { activeEvent, progress, hand } = simState;
    const isDealer = Boolean(this.seat.isDealer);
    const s = this.seatIndex;
    const phaseOffset = s * 1.17;

    const breath = Math.sin(globalT * 2.1 + phaseOffset);
    this.spinePivot.position.y = 0.50 + breath * 0.004;

    const blinkCycle = (globalT + s * 0.73) % 3.6;
    const blink = blinkCycle < 0.14 ? Math.sin((blinkCycle / 0.14) * Math.PI) : 0;
    for (let i = 0; i < this.lids.length; i += 1) {
      this.lids[i].rotation.x = -1.42 + blink * 1.45;
    }

    let leanForward = 0.04 + breath * 0.008;
    let headPitch = 0.04;
    let headYaw = Math.sin(globalT * 0.85 + phaseOffset) * 0.08;
    let headRoll = Math.sin(globalT * 0.65 + phaseOffset) * 0.04;

    // Default relaxed open hands resting on the felt beside cards
    this._toWorldSeat(this.restLocalL, this._tmpTargetL);
    this._toWorldSeat(this.restLocalR, this._tmpTargetR);
    this._toWorldSeat(new THREE.Vector3(0.145, 0.750, 0.54), this._tmpHandFwdL);
    this._toWorldSeat(new THREE.Vector3(-0.145, 0.750, 0.54), this._tmpHandFwdR);

    const isFolded = !isDealer && hand.folded[s] && activeEvent.type !== 'dealHole' && activeEvent.type !== 'shuffle' && activeEvent.type !== 'blind';

    if (isDealer) {
      if (activeEvent.type === 'shuffle') {
        leanForward = 0.16;
        headPitch = 0.24;
        const w = Math.sin(progress * Math.PI * 4) * 0.05;
        this._tmpTargetL.set(DECK_POSITION.x - 0.06, TABLE_Y + 0.04 + Math.abs(w) * 0.4, DECK_POSITION.z - 0.02);
        this._tmpTargetR.set(DECK_POSITION.x + 0.05, TABLE_Y + 0.04 + Math.abs(w) * 0.4, DECK_POSITION.z - 0.02);
        this._tmpHandFwdL.set(DECK_POSITION.x, TABLE_Y + 0.02, DECK_POSITION.z + 0.08);
        this._tmpHandFwdR.set(DECK_POSITION.x, TABLE_Y + 0.02, DECK_POSITION.z + 0.08);
      } else if (activeEvent.type === 'dealHole') {
        leanForward = 0.16;
        headPitch = 0.16;
        const targetSeat = SEAT_LAYOUT[activeEvent.seat];
        const aim = Math.sin(progress * Math.PI);
        const dirX = targetSeat.holePos.x - DECK_POSITION.x;
        const dirZ = targetSeat.holePos.z - DECK_POSITION.z;
        headYaw = Math.atan2(targetSeat.pos.x, targetSeat.pos.z) * 0.25;
        this._tmpTargetR.set(
          DECK_POSITION.x + dirX * aim * 0.28,
          TABLE_Y + 0.045 + aim * 0.03,
          DECK_POSITION.z + dirZ * aim * 0.28
        );
        this._tmpHandFwdR.copy(targetSeat.holePos);
      } else if (activeEvent.type === 'dealBoard' || activeEvent.type === 'collect') {
        leanForward = 0.20;
        headPitch = 0.22;
        const reach = Math.sin(progress * Math.PI);
        this._tmpTargetR.set(-0.08 * (1 - reach), TABLE_Y + 0.05 + reach * 0.04, -0.34 + reach * 0.22);
        this._tmpHandFwdR.set(0, TABLE_Y, 0.03);
      } else if (activeEvent.type === 'action' || activeEvent.type === 'blind') {
        const actorPos = SEAT_LAYOUT[activeEvent.seat].pos;
        const angToActor = Math.atan2(actorPos.x - this.seat.pos.x, actorPos.z - this.seat.pos.z) - this.baseYaw;
        headYaw = Math.max(-0.55, Math.min(0.55, angToActor * 0.45));
      }
    }
    if (!isDealer) {
      if (s === 0 && heroPeekInfo && heroPeekInfo.active) {
        // Hero close-up peek: left paw relaxes wide left, right paw slides in & bends card corner up
        const slide = heroPeekInfo.slide;
        const bend = heroPeekInfo.bend;
        leanForward = 0.16 * bend;
        headPitch = 0.24 * bend;
        this._toWorldSeat(new THREE.Vector3(0.22, 0.750, 0.42), this._tmpTargetL);
        this._toWorldSeat(new THREE.Vector3(0.22, 0.748, 0.54), this._tmpHandFwdL);

        const wx = 0.140 + (0.064 - 0.140) * slide - 0.002 * bend;
        const wy = TABLE_Y + 0.015 + 0.032 * bend;
        const wz = 0.452 - 0.004 * slide - 0.014 * bend;
        this._tmpTargetR.set(wx, wy, wz);
        this._tmpHandFwdR.set(0.024, TABLE_Y + 0.012 + 0.042 * bend, 0.390 - 0.008 * bend);
      } else if (activeEvent.type === 'peek' && !isFolded) {
        leanForward = 0.18;
        headPitch = 0.28 * Math.sin(progress * Math.PI);
        const pLift = Math.sin(progress * Math.PI);
        const hp = this.seat.holePos;
        this._tmpTargetL.set(hp.x + 0.06, TABLE_Y + 0.024 + pLift * 0.022, hp.z + 0.04);
        this._tmpTargetR.set(hp.x - 0.06, TABLE_Y + 0.024 + pLift * 0.022, hp.z + 0.04);
        this._tmpHandFwdL.set(hp.x, TABLE_Y, hp.z - 0.05);
        this._tmpHandFwdR.set(hp.x, TABLE_Y, hp.z - 0.05);
      } else if ((activeEvent.type === 'action' || activeEvent.type === 'blind') && activeEvent.seat === s) {
        if (activeEvent.action === 'fold') {
          leanForward = 0.12;
          headPitch = 0.14;
          headYaw = Math.sin(progress * Math.PI * 2) * 0.22;
          this._tmpTargetR.copy(this.seat.holePos).setY(TABLE_Y + 0.025);
          this._tmpHandFwdR.set(0, TABLE_Y, 0);
        } else if (activeEvent.action === 'check') {
          leanForward = 0.14;
          headPitch = 0.10;
          const tap = Math.abs(Math.sin(progress * Math.PI * 2));
          this._tmpTargetR.set(this.seat.holePos.x * 0.92, TABLE_Y + 0.015 + tap * 0.028, this.seat.holePos.z * 0.92);
        } else {
          leanForward = 0.18;
          headPitch = 0.15;
          const sp = this.seat.stackPos;
          const bp = this.seat.betPos;
          const tMove = Math.min(1, progress * 1.4);
          this._tmpTargetR.set(
            sp.x + (bp.x - sp.x) * tMove,
            TABLE_Y + 0.028 + Math.sin(tMove * Math.PI) * 0.035,
            sp.z + (bp.z - sp.z) * tMove
          );
          this._tmpHandFwdR.set(0, TABLE_Y, 0);
        }
      } else if ((activeEvent.type === 'action' || activeEvent.type === 'blind') && activeEvent.seat !== s) {
        const actor = SEAT_LAYOUT[activeEvent.seat];
        const worldAng = Math.atan2(actor.pos.x - this.seat.pos.x, actor.pos.z - this.seat.pos.z);
        let rel = worldAng - this.baseYaw;
        while (rel > Math.PI) rel -= Math.PI * 2;
        while (rel < -Math.PI) rel += Math.PI * 2;
        headYaw = Math.max(-0.55, Math.min(0.55, rel * 0.55));
      } else if (activeEvent.type === 'awardPot') {
        const isWinner = activeEvent.winners.includes(s);
        if (isWinner) {
          const bounce = Math.abs(Math.sin(progress * Math.PI * 3));
          leanForward = -0.05;
          headPitch = -0.14;
          headRoll = Math.sin(progress * Math.PI * 4) * 0.12;
          this._toWorldSeat(new THREE.Vector3(0.24, 1.06 + bounce * 0.09, 0.10), this._tmpTargetL);
          this._toWorldSeat(new THREE.Vector3(-0.24, 1.06 + bounce * 0.09, 0.10), this._tmpTargetR);
          this._toWorldSeat(new THREE.Vector3(0.24, 1.15, 0.25), this._tmpHandFwdL);
          this._toWorldSeat(new THREE.Vector3(-0.24, 1.15, 0.25), this._tmpHandFwdR);
        } else {
          headYaw = Math.sin(progress * Math.PI * 3) * 0.20;
          headPitch = 0.12;
        }
      } else if (isFolded) {
        leanForward = -0.05;
        headPitch = 0.08;
      }
    }

    this.spinePivot.rotation.set(leanForward, 0, 0);
    this.headPivot.rotation.set(headPitch, headYaw, headRoll);
    this.root.updateMatrixWorld(true);

    this._tmpShoulderL.copy(this.leftShoulderLocal).applyMatrix4(this.spinePivot.matrixWorld);
    this._tmpShoulderR.copy(this.rightShoulderLocal).applyMatrix4(this.spinePivot.matrixWorld);

    this._toWorldSeat(new THREE.Vector3(0.24, 0.87, 0.16), this._tmpPoleL);
    this._toWorldSeat(new THREE.Vector3(-0.24, 0.87, 0.16), this._tmpPoleR);

    this._updateArmIK(this.leftArm, this._tmpShoulderL, this._tmpTargetL, this._tmpPoleL, this._tmpHandFwdL, this._tmpElbowL, this._tmpWristL);
    this._updateArmIK(this.rightArm, this._tmpShoulderR, this._tmpTargetR, this._tmpPoleR, this._tmpHandFwdR, this._tmpElbowR, this._tmpWristR);
  }
}
