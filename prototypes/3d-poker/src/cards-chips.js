import * as THREE from 'three';
import { mergeGroupByMaterial } from './merge-helper.js';
import {
  createCardTextures,
  createChipTextureSet,
  getCardAtlasRect
} from './textures.js';
import {
  TABLE_Y,
  CARD_W,
  CARD_H,
  SEAT_LAYOUT,
  BOARD_POSITIONS,
  POT_POSITION,
  DECK_POSITION,
  TRAY_POSITION
} from './table.js';

export const CARD_T = 0.0012;
export const CHIP_RADIUS = 0.030; // ~1.54x of 39 mm -> 60 mm stylized
export const CHIP_H = 0.0052;

function createRoundedCardShapeGeometry(w, h, r) {
  const hw = w * 0.5;
  const hh = h * 0.5;
  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return new THREE.ShapeGeometry(shape, 4);
}

function clampToRoundedRect(x, z, hw, hh, r) {
  const ix = hw - r;
  const iz = hh - r;
  if (Math.abs(x) <= ix || Math.abs(z) <= iz) {
    return [x, z];
  }
  const cx = Math.sign(x) * ix;
  const cz = Math.sign(z) * iz;
  const dx = x - cx;
  const dz = z - cz;
  const len = Math.hypot(dx, dz) || 1;
  const scale = Math.min(1, r / len);
  return [cx + dx * scale, cz + dz * scale];
}

/**
 * Creates a subdivided rounded-corner 3D card mesh with real thickness (front, back, and edge rim)
 * whose vertices can bend smoothly along a roll curve during Hero's hole-card peek.
 */
function createBendableCard(frontMat, backMat, edgeMat, contactShadowMat) {
  const NX = 10;
  const NZ = 18;
  const hw = CARD_W * 0.5;
  const hh = CARD_H * 0.5;
  const r = 0.008;

  const baseCoords = [];
  for (let iz = 0; iz <= NZ; iz += 1) {
    const vz = iz / NZ;
    const rawZ = -hh + vz * CARD_H;
    for (let ix = 0; ix <= NX; ix += 1) {
      const ux = ix / NX;
      const rawX = -hw + ux * CARD_W;
      const [rx, rz] = clampToRoundedRect(rawX, rawZ, hw, hh, r);
      baseCoords.push({ ux, vz, rx, rz });
    }
  }

  const gridCount = (NX + 1) * (NZ + 1);
  // 2 faces (front underside + back topside) + perimeter edge strip (2 * perimeter verts)
  const perimIndices = [];
  for (let ix = 0; ix <= NX; ix += 1) perimIndices.push(ix);
  for (let iz = 1; iz <= NZ; iz += 1) perimIndices.push(iz * (NX + 1) + NX);
  for (let ix = NX - 1; ix >= 0; ix -= 1) perimIndices.push(NZ * (NX + 1) + ix);
  for (let iz = NZ - 1; iz >= 0; iz -= 1) perimIndices.push(iz * (NX + 1));

  const perimCount = perimIndices.length;
  const totalVerts = gridCount * 2 + perimCount * 2;
  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const uvs = new Float32Array(totalVerts * 2);

  // Back face indices (top when face-down, 0..gridCount-1)
  const backIdx = [];
  const frontIdx = [];
  const edgeIdx = [];

  for (let iz = 0; iz < NZ; iz += 1) {
    for (let ix = 0; ix < NX; ix += 1) {
      const a = iz * (NX + 1) + ix;
      const b = a + 1;
      const c = a + (NX + 1);
      const d = c + 1;
      backIdx.push(a, c, b, b, c, d);
      const fa = gridCount + a;
      const fb = gridCount + b;
      const fc = gridCount + c;
      const fd = gridCount + d;
      frontIdx.push(fa, fb, fc, fb, fd, fc);
    }
  }

  const edgeBase = gridCount * 2;
  for (let p = 0; p < perimCount - 1; p += 1) {
    const t0 = edgeBase + p * 2;
    const b0 = t0 + 1;
    const t1 = edgeBase + (p + 1) * 2;
    const b1 = t1 + 1;
    edgeIdx.push(t0, b0, t1, t1, b0, b1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex([...backIdx, ...frontIdx, ...edgeIdx]);
  geo.addGroup(0, backIdx.length, 0);
  geo.addGroup(backIdx.length, frontIdx.length, 1);
  geo.addGroup(backIdx.length + frontIdx.length, edgeIdx.length, 2);

  const mesh = new THREE.Mesh(geo, [backMat, frontMat, edgeMat]);
  mesh.frustumCulled = false;

  const group = new THREE.Group();
  group.add(mesh);

  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(CARD_W * 1.24, CARD_H * 1.18), contactShadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.0004;
  group.add(shadow);

  group.visible = false;

  return {
    group,
    mesh,
    geo,
    shadow,
    baseCoords,
    perimIndices,
    gridCount,
    cardId: -1,
    lastBend: -1,
    lastFlip: -1
  };
}

function updateBendableCard(cardObj, cardId, bendAmount, showdownFlip = 0, hingeS = 0.28, maxAngle = 1.65) {
  if (
    cardObj.cardId === cardId &&
    Math.abs(cardObj.lastBend - bendAmount) < 0.001 &&
    Math.abs(cardObj.lastFlip - showdownFlip) < 0.001 &&
    cardObj.lastHinge === hingeS &&
    cardObj.lastMaxAngle === maxAngle
  ) {
    return;
  }
  cardObj.cardId = cardId;
  cardObj.lastBend = bendAmount;
  cardObj.lastFlip = showdownFlip;
  cardObj.lastHinge = hingeS;
  cardObj.lastMaxAngle = maxAngle;

  const { geo, baseCoords, perimIndices, gridCount } = cardObj;
  const pos = geo.attributes.position;
  const nrm = geo.attributes.normal;
  const uv = geo.attributes.uv;

  const rect = getCardAtlasRect(cardId);
  const halfT = CARD_T * 0.65;

  for (let i = 0; i < baseCoords.length; i += 1) {
    const { ux, vz, rx, rz } = baseCoords[i];
    // Corner-biased curl: near-left corner (-X, +Z) curls slightly higher & more open toward camera
    const cornerBias = 0.78 + 0.22 * (1 - ux);
    const localBend = Math.min(1.04, bendAmount * cornerBias);

    let x = rx;
    let y = 0.0018;
    let z = rz;
    let ny = 1;
    let nz = 0;

    if (localBend > 0.002 && vz > hingeS) {
      const arcSpan = (1 - hingeS) * CARD_H;
      const u = (vz - hingeS) / (1 - hingeS);
      const totalTheta = localBend * maxAngle;
      const R = arcSpan / Math.max(0.001, totalTheta);
      const phi = u * totalTheta;
      const hingeZ = -CARD_H * 0.5 + hingeS * CARD_H;
      z = hingeZ + R * Math.sin(phi);
      y = 0.0018 + R * (1 - Math.cos(phi));
      ny = Math.cos(phi);
      nz = -Math.sin(phi);
    }

    // Apply showdown flip around Z axis if flipping face-up at showdown
    let fx = x;
    let fy = y;
    let fny = ny;
    let fnx = 0;
    if (showdownFlip > 0.001) {
      const a = showdownFlip * Math.PI;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const dy = y - 0.0018;
      fx = x * ca - dy * sa;
      fy = 0.0018 + x * sa + dy * ca + Math.sin(a) * 0.036;
      fnx = -ny * sa;
      fny = ny * ca;
    }

    // Back surface (+normal)
    pos.setXYZ(i, fx + fnx * halfT, fy + fny * halfT, z + nz * halfT);
    nrm.setXYZ(i, fnx, fny, nz);
    uv.setXY(i, 1 - (rx / CARD_W + 0.5), 1 - (rz / CARD_H + 0.5));

    // Front surface (-normal when face-down, atlas mapped for upright BR index when curled)
    const fi = gridCount + i;
    pos.setXYZ(fi, fx - fnx * halfT, fy - fny * halfT, z - nz * halfT);
    nrm.setXYZ(fi, -fnx, -fny, -nz);
    const atlasNx = 1 - (rx / CARD_W + 0.5);
    const atlasNy = 1 - (rz / CARD_H + 0.5);
    uv.setXY(fi, rect.u0 + atlasNx * (rect.u1 - rect.u0), rect.v0 + atlasNy * (rect.v1 - rect.v0));
  }

  // Edge rim vertices
  const edgeBase = gridCount * 2;
  for (let p = 0; p < perimIndices.length; p += 1) {
    const src = perimIndices[p];
    const fi = gridCount + src;
    const tx = pos.getX(src);
    const ty = pos.getY(src);
    const tz = pos.getZ(src);
    const bx = pos.getX(fi);
    const by = pos.getY(fi);
    const bz = pos.getZ(fi);
    const ex = baseCoords[src].rx / CARD_W;
    const ez = baseCoords[src].rz / CARD_H;
    const len = Math.hypot(ex, ez) || 1;
    pos.setXYZ(edgeBase + p * 2, tx, ty, tz);
    pos.setXYZ(edgeBase + p * 2 + 1, bx, by, bz);
    nrm.setXYZ(edgeBase + p * 2, ex / len, 0, ez / len);
    nrm.setXYZ(edgeBase + p * 2 + 1, ex / len, 0, ez / len);
    uv.setXY(edgeBase + p * 2, 0.5, 0.5);
    uv.setXY(edgeBase + p * 2 + 1, 0.5, 0.5);
  }

  pos.needsUpdate = true;
  nrm.needsUpdate = true;
  uv.needsUpdate = true;

  // Soft shadow under lifted near edge
  cardObj.shadow.position.z = -bendAmount * 0.015;
  cardObj.shadow.scale.set(1.0 + bendAmount * 0.08, 1.0 - bendAmount * 0.14, 1);
}

export class CardsAndChipsSystem {
  constructor(scene, contactShadowMat) {
    this.scene = scene;
    this.root = new THREE.Group();
    scene.add(this.root);

    const { atlasMap, backMap } = createCardTextures();
    this.frontMat = new THREE.MeshStandardMaterial({
      map: atlasMap,
      roughness: 0.84,
      metalness: 0.0
    });
    this.backMat = new THREE.MeshStandardMaterial({
      map: backMap,
      roughness: 0.78,
      metalness: 0.02
    });

    const baseFrontGeo = createRoundedCardShapeGeometry(CARD_W, CARD_H, 0.008);
    const pos = baseFrontGeo.attributes.position;
    const normUvs = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i += 1) {
      normUvs[i * 2] = pos.getX(i) / CARD_W + 0.5;
      normUvs[i * 2 + 1] = pos.getY(i) / CARD_H + 0.5;
    }

    this.backGeo = baseFrontGeo.clone();
    this.backGeo.setAttribute('uv', new THREE.BufferAttribute(normUvs, 2));
    this.backGeo.rotateY(Math.PI);

    this.faceGeos = [];
    for (let id = 0; id < 52; id += 1) {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', baseFrontGeo.attributes.position);
      geo.setAttribute('normal', baseFrontGeo.attributes.normal);
      geo.setIndex(baseFrontGeo.getIndex());
      const rect = getCardAtlasRect(id);
      const uvs = new Float32Array(pos.count * 2);
      for (let i = 0; i < pos.count; i += 1) {
        uvs[i * 2] = rect.u0 + normUvs[i * 2] * (rect.u1 - rect.u0);
        uvs[i * 2 + 1] = rect.v0 + normUvs[i * 2 + 1] * (rect.v1 - rect.v0);
      }
      geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
      this.faceGeos.push(geo);
    }

    this.edgeMat = new THREE.MeshStandardMaterial({ color: 0xddd4c2, roughness: 0.72 });
    this.holeCardMeshes = [];
    this.heroBendCards = [];
    for (let s = 0; s < 5; s += 1) {
      if (s === 0) {
        const c0 = createBendableCard(this.frontMat, this.backMat, this.edgeMat, contactShadowMat);
        const c1 = createBendableCard(this.frontMat, this.backMat, this.edgeMat, contactShadowMat);
        this.root.add(c0.group, c1.group);
        this.heroBendCards.push(c0, c1);
        this.holeCardMeshes.push([c0, c1]);
      } else {
        this.holeCardMeshes.push([
          this._makeCardObject(contactShadowMat),
          this._makeCardObject(contactShadowMat)
        ]);
      }
    }
    this.boardCardMeshes = [];
    for (let b = 0; b < 5; b += 1) {
      this.boardCardMeshes.push(this._makeCardObject(contactShadowMat));
    }

    // Deck stack beside dealer
    this.deckGroup = new THREE.Group();
    this.deckGroup.position.copy(DECK_POSITION);
    this.deckHalfA = new THREE.Mesh(
      new THREE.BoxGeometry(CARD_W, 0.015, CARD_H),
      [
        new THREE.MeshStandardMaterial({ color: 0xe6dfd0, roughness: 0.75 }),
        new THREE.MeshStandardMaterial({ color: 0xe6dfd0, roughness: 0.75 }),
        this.backMat,
        this.backMat,
        new THREE.MeshStandardMaterial({ color: 0xe6dfd0, roughness: 0.75 }),
        new THREE.MeshStandardMaterial({ color: 0xe6dfd0, roughness: 0.75 })
      ]
    );
    this.deckHalfA.position.y = 0.0075;
    this.deckHalfB = this.deckHalfA.clone();
    this.deckHalfB.position.y = 0.0225;
    this.deckGroup.add(this.deckHalfA, this.deckHalfB);

    const deckShadow = new THREE.Mesh(new THREE.PlaneGeometry(CARD_W * 1.4, CARD_H * 1.3), contactShadowMat);
    deckShadow.rotation.x = -Math.PI / 2;
    deckShadow.position.y = 0.0007;
    this.deckGroup.add(deckShadow);
    this.root.add(this.deckGroup);

    // Chip InstancedMeshes (4 denominations: 5, 25, 100, 500)
    const chipSpecs = [
      { value: 5, primary: '#c82b38', accent: '#f5efe0', max: 360 },
      { value: 25, primary: '#1b8a4b', accent: '#f5efe0', max: 360 },
      { value: 100, primary: '#222630', accent: '#e5be6b', max: 360 },
      { value: 500, primary: '#6c35b5', accent: '#f5efe0', max: 260 }
    ];
    const chipGeo = new THREE.CylinderGeometry(CHIP_RADIUS, CHIP_RADIUS, CHIP_H, 14);
    this.chipPools = chipSpecs.map((spec) => {
      const tex = createChipTextureSet(spec.primary, spec.accent, spec.value);
      const mats = [
        new THREE.MeshStandardMaterial({ map: tex.sideMap, roughness: 0.44, metalness: 0.08 }),
        new THREE.MeshStandardMaterial({ map: tex.topMap, roughness: 0.44, metalness: 0.06 }),
        new THREE.MeshStandardMaterial({ map: tex.topMap, roughness: 0.44, metalness: 0.06 })
      ];
      const mesh = new THREE.InstancedMesh(chipGeo, mats, spec.max);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.count = 0;
      mesh.frustumCulled = false;
      this.root.add(mesh);
      return { value: spec.value, mesh, max: spec.max, count: 0 };
    });

    // Contact shadows under player chip racks (merged static), bet lines, and center pot
    this.stackShadowsGroup = new THREE.Group();
    this.betShadows = [];
    for (let s = 0; s < 5; s += 1) {
      const ss = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.24), contactShadowMat);
      ss.rotation.x = -Math.PI / 2;
      ss.position.set(SEAT_LAYOUT[s].stackPos.x, TABLE_Y + 0.0007, SEAT_LAYOUT[s].stackPos.z);
      this.stackShadowsGroup.add(ss);

      const bs = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.14), contactShadowMat);
      bs.rotation.x = -Math.PI / 2;
      bs.position.set(SEAT_LAYOUT[s].betPos.x, TABLE_Y + 0.0007, SEAT_LAYOUT[s].betPos.z);
      bs.visible = false;
      this.root.add(bs);
      this.betShadows.push(bs);
    }
    this.root.add(this.stackShadowsGroup);
    mergeGroupByMaterial(this.stackShadowsGroup);

    this.potShadow = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.22), contactShadowMat);
    this.potShadow.rotation.x = -Math.PI / 2;
    this.potShadow.position.set(POT_POSITION.x, TABLE_Y + 0.0007, POT_POSITION.z);
    this.potShadow.visible = false;
    this.root.add(this.potShadow);

    this._dummy = new THREE.Object3D();
    this._trayChips = this._buildTrayChips();
  }

  _makeCardObject(contactShadowMat) {
    const group = new THREE.Group();
    const cardPivot = new THREE.Group();
    cardPivot.position.y = 0.0018;

    const front = new THREE.Mesh(this.faceGeos[0], this.frontMat);
    front.rotation.x = -Math.PI / 2;
    front.position.set(0, CARD_T * 0.5, 0);

    const back = new THREE.Mesh(this.backGeo, this.backMat);
    back.rotation.x = -Math.PI / 2;
    back.position.set(0, -CARD_T * 0.5, 0);

    cardPivot.add(front, back);
    group.add(cardPivot);

    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(CARD_W * 1.24, CARD_H * 1.18), contactShadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.0003;
    group.add(shadow);

    group.visible = false;
    this.root.add(group);
    return { group, cardPivot, front, back, shadow, cardId: 0 };
  }

  setCardIdentity(cardObj, cardId) {
    if (cardObj.cardId !== cardId) {
      cardObj.front.geometry = this.faceGeos[cardId];
      cardObj.cardId = cardId;
    }
  }

  _buildTrayChips() {
    const items = [];
    const denoms = [3, 2, 1, 0];
    for (let col = 0; col < 4; col += 1) {
      const x = TRAY_POSITION.x + (col - 1.5) * 0.066;
      for (let c = 0; c < 9; c += 1) {
        items.push({
          poolIdx: denoms[col],
          x,
          y: TRAY_POSITION.y + 0.036,
          z: TRAY_POSITION.z - 0.036 + c * 0.0085,
          rx: Math.PI / 2,
          ry: 0,
          rz: 0
        });
      }
    }
    return items;
  }

  _resetChipCounts() {
    for (let i = 0; i < this.chipPools.length; i += 1) {
      this.chipPools[i].count = 0;
    }
  }

  _pushChip(poolIdx, x, y, z, ry = 0, rx = 0, rz = 0) {
    const pool = this.chipPools[poolIdx];
    if (!pool || pool.count >= pool.max) return;
    const d = this._dummy;
    d.position.set(x, y, z);
    d.rotation.set(rx, ry, rz);
    d.scale.set(1, 1, 1);
    d.updateMatrix();
    pool.mesh.setMatrixAt(pool.count, d.matrix);
    pool.count += 1;
  }

  /**
   * Renders 4-6 visible stacks of 5-14 chips in front of a player so stacks look rich & tangible.
   */
  _emitPlayerRack(seatIdx, baseX, baseZ, amount) {
    if (amount <= 0) return;
    const seat = SEAT_LAYOUT[seatIdx];
    const yaw = Math.atan2(seat.lookAt.x - seat.pos.x, seat.lookAt.z - seat.pos.z);
    const rightX = Math.cos(yaw);
    const rightZ = -Math.sin(yaw);
    const fwdX = Math.sin(yaw);
    const fwdZ = Math.cos(yaw);

    // 5 distinct stacks arranged in a tidy 3-front / 2-back arc
    const scale = Math.max(0.55, Math.min(1.25, amount / 1200));
    const stackSpecs = [
      { denom: 0, h: Math.max(5, Math.round(10 * scale)), ox: -1.05, oz: -0.45 },
      { denom: 1, h: Math.max(5, Math.round(12 * scale)), ox: 0.0, oz: -0.52 },
      { denom: 2, h: Math.max(5, Math.round(11 * scale)), ox: 1.05, oz: -0.45 },
      { denom: 2, h: Math.max(5, Math.round(9 * scale)), ox: -0.54, oz: 0.50 },
      { denom: 3, h: Math.max(4, Math.round(7 * scale)), ox: 0.54, oz: 0.50 }
    ];

    const step = CHIP_RADIUS * 2.15;
    for (let s = 0; s < stackSpecs.length; s += 1) {
      const sp = stackSpecs[s];
      const sx = baseX + rightX * (sp.ox * step) + fwdX * (sp.oz * step);
      const sz = baseZ + rightZ * (sp.ox * step) + fwdZ * (sp.oz * step);
      for (let lvl = 0; lvl < sp.h; lvl += 1) {
        const hash = Math.sin((lvl + 1) * 12.9898 + (seatIdx * 17 + s) * 78.233) * 43758.5453;
        const frac = hash - Math.floor(hash);
        const jx = (frac - 0.5) * 0.0022;
        const jz = (((hash * 7) % 1) - 0.5) * 0.0022;
        this._pushChip(
          sp.denom,
          sx + jx,
          TABLE_Y + CHIP_H * 0.5 + lvl * CHIP_H,
          sz + jz,
          frac * Math.PI * 2
        );
      }
    }
  }

  _emitBetStack(baseX, baseZ, amount, seedOffset) {
    if (amount <= 0) return;
    let rem = Math.round(amount);
    const counts = [0, 0, 0, 0];
    counts[3] = Math.min(6, Math.floor(rem / 500));
    rem -= counts[3] * 500;
    counts[2] = Math.min(10, Math.floor(rem / 100));
    rem -= counts[2] * 100;
    counts[1] = Math.min(10, Math.floor(rem / 25));
    rem -= counts[1] * 25;
    counts[0] = Math.min(10, Math.ceil(rem / 5));

    const chips = [];
    for (let p = 3; p >= 0; p -= 1) {
      for (let k = 0; k < counts[p]; k += 1) chips.push(p);
    }
    if (chips.length === 0) chips.push(0);

    const perCol = 10;
    const cols = Math.min(2, Math.ceil(chips.length / perCol));
    const spacing = CHIP_RADIUS * 2.18;

    for (let i = 0; i < chips.length; i += 1) {
      const col = Math.floor(i / perCol) % cols;
      const lvl = i % perCol;
      const colOffset = (col - (cols - 1) * 0.5) * spacing;
      const hash = Math.sin((i + 1) * 12.9898 + seedOffset * 78.233) * 43758.5453;
      const frac = hash - Math.floor(hash);
      this._pushChip(
        chips[i],
        baseX + colOffset + (frac - 0.5) * 0.0024,
        TABLE_Y + CHIP_H * 0.5 + lvl * CHIP_H,
        baseZ + (((hash * 7) % 1) - 0.5) * 0.0024,
        frac * Math.PI * 2
      );
    }
  }

  /**
   * Renders the pot as a substantial real multi-stack + loose-chip casino pile.
   */
  _emitPotPile(cx, cz, amount) {
    if (amount <= 0) return;
    const intensity = Math.max(0.6, Math.min(1.6, amount / 240));
    const piles = [
      { ox: 0.0, oz: 0.0, denom: 2, h: Math.round(7 * intensity) },
      { ox: -0.062, oz: 0.014, denom: 1, h: Math.round(6 * intensity) },
      { ox: 0.062, oz: 0.012, denom: 0, h: Math.round(6 * intensity) },
      { ox: -0.032, oz: -0.048, denom: 3, h: Math.round(4 * intensity) },
      { ox: 0.036, oz: -0.046, denom: 1, h: Math.round(5 * intensity) }
    ];
    for (let p = 0; p < piles.length; p += 1) {
      const pl = piles[p];
      const count = Math.max(2, Math.min(11, pl.h));
      for (let lvl = 0; lvl < count; lvl += 1) {
        const hash = Math.sin((lvl + 1) * 19.31 + p * 41.7) * 43758.5453;
        const frac = hash - Math.floor(hash);
        this._pushChip(
          pl.denom,
          cx + pl.ox + (frac - 0.5) * 0.0035,
          TABLE_Y + CHIP_H * 0.5 + lvl * CHIP_H,
          cz + pl.oz + (((hash * 5) % 1) - 0.5) * 0.0035,
          frac * Math.PI * 2
        );
      }
    }
    // Loose spilled accent chips around the base of the pot pile
    this._pushChip(0, cx - 0.072, TABLE_Y + CHIP_H * 0.5, cz - 0.025, 0.8);
    this._pushChip(2, cx + 0.076, TABLE_Y + CHIP_H * 0.5, cz - 0.018, 2.1);
  }

  _commitChips() {
    for (let i = 0; i < this.chipPools.length; i += 1) {
      const p = this.chipPools[i];
      p.mesh.count = p.count;
      p.mesh.instanceMatrix.needsUpdate = true;
    }
  }

  updateFromState(simState, heroPeekBend = 0, forceHeroPeekVisible = false) {
    this._resetChipCounts();

    for (let i = 0; i < this._trayChips.length; i += 1) {
      const tc = this._trayChips[i];
      this._pushChip(tc.poolIdx, tc.x, tc.y, tc.z, tc.ry, tc.rx, tc.rz);
    }

    const { hand, activeEvent, progress } = simState;
    const smooth = progress * progress * (3 - 2 * progress);

    if (activeEvent.type === 'shuffle') {
      const split = Math.sin(progress * Math.PI) * 0.055;
      const lift = Math.sin(progress * Math.PI * 2) * 0.015;
      this.deckHalfA.position.set(-split, 0.0075 + Math.max(0, lift), 0);
      this.deckHalfB.position.set(split, 0.0225 + Math.max(0, -lift), 0);
    } else {
      this.deckHalfA.position.set(0, 0.0075, 0);
      this.deckHalfB.position.set(0, 0.0225, 0);
    }

    const stacks = activeEvent.stacks.slice();
    const bets = activeEvent.streetBet.slice();
    let potAmount = activeEvent.pot;

    if (activeEvent.type === 'blind' || (activeEvent.type === 'action' && activeEvent.amount > 0)) {
      const s = activeEvent.seat;
      const slideT = Math.min(1, progress * 1.45);
      const ease = slideT * slideT * (3 - 2 * slideT);
      if (ease < 1) {
        const sp = SEAT_LAYOUT[s].stackPos;
        const bp = SEAT_LAYOUT[s].betPos;
        const cx = sp.x + (bp.x - sp.x) * ease;
        const cz = sp.z + (bp.z - sp.z) * ease;
        const arcY = Math.sin(ease * Math.PI) * 0.024;
        this._pushChip(activeEvent.amount >= 100 ? 2 : activeEvent.amount >= 25 ? 1 : 0, cx, TABLE_Y + CHIP_H * 0.5 + arcY, cz, ease * 2.0);
      }
    }

    if (activeEvent.type === 'gatherPot') {
      const fromBets = activeEvent.fromBets;
      potAmount = Math.max(0, activeEvent.pot - activeEvent.added);
      for (let s = 0; s < 5; s += 1) {
        if (fromBets[s] > 0) {
          const bp = SEAT_LAYOUT[s].betPos;
          const cx = bp.x + (POT_POSITION.x - bp.x) * smooth;
          const cz = bp.z + (POT_POSITION.z - bp.z) * smooth;
          this._emitBetStack(cx, cz, fromBets[s], s + 10);
        }
      }
    }

    if (activeEvent.type === 'awardPot' && activeEvent.awardedAmount > 0) {
      const winSeat = activeEvent.winners[0];
      const wp = SEAT_LAYOUT[winSeat].stackPos;
      const slideT = Math.min(1, progress * 1.35);
      const ease = slideT * slideT * (3 - 2 * slideT);
      if (ease < 0.99) {
        const cx = POT_POSITION.x + (wp.x - POT_POSITION.x) * ease;
        const cz = POT_POSITION.z + (wp.z - POT_POSITION.z) * ease;
        this._emitPotPile(cx, cz, activeEvent.awardedAmount);
      }
    }

    for (let s = 0; s < 5; s += 1) {
      this._emitPlayerRack(s, SEAT_LAYOUT[s].stackPos.x, SEAT_LAYOUT[s].stackPos.z, stacks[s]);
      if (bets[s] > 0) {
        this._emitBetStack(SEAT_LAYOUT[s].betPos.x, SEAT_LAYOUT[s].betPos.z, bets[s], s + 20);
        this.betShadows[s].visible = true;
      } else {
        this.betShadows[s].visible = false;
      }
    }

    if (potAmount > 0) {
      this._emitPotPile(POT_POSITION.x, POT_POSITION.z, potAmount);
      this.potShadow.visible = true;
    } else {
      this.potShadow.visible = false;
    }

    this._commitChips();

    const localT = simState.localTime;
    const isShowdown = activeEvent.type === 'showdown' || activeEvent.type === 'awardPot' || activeEvent.type === 'collect';
    const isCollect = activeEvent.type === 'collect';
    const isPeek = activeEvent.type === 'peek';

    const foldedNow = [false, false, false, false, false];
    for (let i = 0; i < hand.events.length; i += 1) {
      const ev = hand.events[i];
      if (ev.start > localT) break;
      if (ev.type === 'action' && ev.action === 'fold' && localT >= ev.start + 0.35) {
        foldedNow[ev.seat] = true;
      }
    }

    for (let s = 0; s < 5; s += 1) {
      const seat = SEAT_LAYOUT[s];
      const dx = seat.lookAt.x - seat.pos.x;
      const dz = seat.lookAt.z - seat.pos.z;
      const yaw = Math.atan2(dx, dz);
      const rightX = Math.cos(yaw);
      const rightZ = -Math.sin(yaw);

      for (let c = 0; c < 2; c += 1) {
        const cardObj = this.holeCardMeshes[s][c];
        const cardData = hand.holeCards[s][c];
        const isHeroBend = s === 0;
        if (!isHeroBend) this.setCardIdentity(cardObj, cardData.id);

        let dealEv = null;
        for (let i = 0; i < hand.events.length; i += 1) {
          const ev = hand.events[i];
          if (ev.type === 'dealHole' && ev.seat === s && ev.cardIndex === c) {
            dealEv = ev;
            break;
          }
        }

        if ((!dealEv || localT < dealEv.start) && !(isHeroBend && forceHeroPeekVisible)) {
          cardObj.group.visible = false;
          continue;
        }

        cardObj.group.visible = true;
        // Remember for seat 0 (yaw=PI), rightX = -1, so +offsetAlong puts c=0 LEFT and -offsetAlong puts c=1 RIGHT.
        // Card 0 lies slightly under/behind & curls taller; Card 1 lies on top/front & curls lower so both indices stack cleanly.
        const offsetAlong = isHeroBend ? (c === 0 ? 0.016 : -0.013) : (c === 0 ? -0.036 : 0.036);
        const offsetDepth = isHeroBend ? (c === 0 ? -0.010 : 0.008) : 0;
        const restX = seat.holePos.x + rightX * offsetAlong;
        const restZ = seat.holePos.z + rightZ * offsetAlong + offsetDepth;
        const restY = TABLE_Y + (isHeroBend ? (c === 0 ? 0.0002 : 0.0034) : 0.0012 + c * 0.0014);

        if (dealEv && localT < dealEv.end && !(isHeroBend && forceHeroPeekVisible)) {
          const p = (localT - dealEv.start) / (dealEv.end - dealEv.start);
          const ep = p * p * (3 - 2 * p);
          const px = DECK_POSITION.x + (restX - DECK_POSITION.x) * ep;
          const pz = DECK_POSITION.z + (restZ - DECK_POSITION.z) * ep;
          const py = TABLE_Y + 0.025 + Math.sin(p * Math.PI) * 0.09;
          cardObj.group.position.set(px, py, pz);
          cardObj.group.rotation.set(0, yaw + (1 - ep) * Math.PI * 1.3 + (c === 0 ? -0.1 : 0.12), 0);
          if (isHeroBend) {
            updateBendableCard(cardObj, cardData.id, 0, 0);
          } else {
            cardObj.cardPivot.rotation.set(0, 0, Math.PI);
            cardObj.cardPivot.position.y = 0.0018;
          }
          cardObj.shadow.visible = false;
        } else if (isCollect) {
          const px = restX + (DECK_POSITION.x - restX) * smooth;
          const pz = restZ + (DECK_POSITION.z - restZ) * smooth;
          const py = restY + Math.sin(smooth * Math.PI) * 0.06;
          cardObj.group.position.set(px, py, pz);
          cardObj.group.rotation.set(0, yaw + smooth * 0.9, 0);
          if (isHeroBend) {
            updateBendableCard(cardObj, cardData.id, 0, 0);
          } else {
            cardObj.cardPivot.rotation.set(0, 0, Math.PI);
            cardObj.cardPivot.position.y = 0.0018;
          }
          cardObj.shadow.visible = false;
        } else {
          cardObj.group.position.set(restX, restY, restZ);
          cardObj.group.rotation.set(0, isHeroBend ? (c === 0 ? 0.14 : -0.04) : (yaw + (c === 0 ? -0.12 : 0.14)), 0);
          cardObj.shadow.visible = true;

          if (foldedNow[s]) {
            const dirX = Math.sin(yaw);
            const dirZ = Math.cos(yaw);
            cardObj.group.position.x += dirX * 0.07;
            cardObj.group.position.z += dirZ * 0.07;
            if (isHeroBend) {
              updateBendableCard(cardObj, cardData.id, 0, 0);
            } else {
              cardObj.cardPivot.rotation.set(0, 0, Math.PI);
              cardObj.cardPivot.position.y = 0.0018;
            }
          } else if (isHeroBend && heroPeekBend > 0.002) {
            // Card 0 curls high (hingeS=0.22, maxAngle=1.62) while Card 1 curls lower in front (0.39, 1.30)
            // so both top-left corner indices stack one above the other with full suit clearance above the felt.
            if (c === 0) {
              updateBendableCard(cardObj, cardData.id, heroPeekBend, 0, 0.22, 1.62);
            } else {
              updateBendableCard(cardObj, cardData.id, heroPeekBend, 0, 0.39, 1.30);
            }
          } else if (isPeek) {
            const lift = Math.sin(progress * Math.PI);
            if (isHeroBend) {
              updateBendableCard(cardObj, cardData.id, lift, 0);
            } else {
              cardObj.cardPivot.position.y = 0.0018 + lift * 0.026;
              cardObj.cardPivot.rotation.set(-lift * 0.45, 0, Math.PI);
            }
          } else if (isShowdown && !hand.folded[s]) {
            const flipT = activeEvent.type === 'showdown' ? Math.min(1, progress * 2.2) : 1;
            if (isHeroBend) {
              updateBendableCard(cardObj, cardData.id, 0, flipT);
            } else {
              const flipAngle = Math.PI * (1 - flipT);
              cardObj.cardPivot.position.y = 0.0018 + Math.sin(flipT * Math.PI) * 0.036;
              cardObj.cardPivot.rotation.set(0, 0, flipAngle);
            }
          } else {
            // Lie face down on the table in every shot when not being peeked
            if (isHeroBend) {
              updateBendableCard(cardObj, cardData.id, 0, 0);
            } else {
              cardObj.cardPivot.position.y = 0.0018;
              cardObj.cardPivot.rotation.set(0, 0, Math.PI);
            }
          }
        }
      }
    }

    for (let b = 0; b < 5; b += 1) {
      const cardObj = this.boardCardMeshes[b];
      this.setCardIdentity(cardObj, hand.board[b].id);
      let boardEv = null;
      for (let i = 0; i < hand.events.length; i += 1) {
        const ev = hand.events[i];
        if (ev.type === 'dealBoard' && b >= ev.fromIdx && b < ev.toIdx) {
          boardEv = ev;
          break;
        }
      }

      if (!boardEv || localT < boardEv.start) {
        cardObj.group.visible = false;
        continue;
      }

      cardObj.group.visible = true;
      const targetPos = BOARD_POSITIONS[b];

      if (localT < boardEv.end) {
        const subCount = boardEv.toIdx - boardEv.fromIdx;
        const subIdx = b - boardEv.fromIdx;
        const evDur = boardEv.end - boardEv.start;
        const sliceStart = (subIdx / subCount) * 0.48;
        const p = Math.max(0, Math.min(1, ((localT - boardEv.start) / evDur - sliceStart) / (1 - sliceStart)));
        const ep = p * p * (3 - 2 * p);
        const px = DECK_POSITION.x + (targetPos.x - DECK_POSITION.x) * ep;
        const pz = DECK_POSITION.z + (targetPos.z - DECK_POSITION.z) * ep;
        const py = TABLE_Y + 0.002 + Math.sin(ep * Math.PI) * 0.075;
        cardObj.group.position.set(px, py, pz);
        cardObj.group.rotation.set(0, (1 - ep) * 0.5, 0);
        const flipP = Math.max(0, Math.min(1, (ep - 0.35) / 0.65));
        cardObj.cardPivot.rotation.set(0, 0, Math.PI * (1 - flipP));
        cardObj.cardPivot.position.y = 0.0018;
        cardObj.shadow.visible = ep > 0.85;
      } else if (isCollect) {
        const px = targetPos.x + (DECK_POSITION.x - targetPos.x) * smooth;
        const pz = targetPos.z + (DECK_POSITION.z - targetPos.z) * smooth;
        const py = targetPos.y + Math.sin(smooth * Math.PI) * 0.06;
        cardObj.group.position.set(px, py, pz);
        cardObj.group.rotation.set(0, smooth * 0.6, 0);
        cardObj.cardPivot.rotation.set(0, 0, Math.PI * smooth);
        cardObj.cardPivot.position.y = 0.0018;
        cardObj.shadow.visible = false;
      } else {
        cardObj.group.position.copy(targetPos);
        cardObj.group.rotation.set(0, 0, 0);
        cardObj.cardPivot.rotation.set(0, 0, 0);
        cardObj.cardPivot.position.y = 0.0018;
        cardObj.shadow.visible = true;
      }
    }
  }
}
