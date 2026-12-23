import * as THREE from 'three';
import { mergeGroupByMaterial } from './merge-helper.js';
import {
  createFeltTextures,
  createLeatherTextures,
  createWoodTexture,
  createWallPanelTexture,
  createContactShadowTexture,
  createGlowTexture,
  createDealerButtonTexture
} from './textures.js';

export const TABLE_Y = 0.74;
export const RAIL_TOP_Y = 0.816;

// Seat definitions: 0..4 players, 5 dealer
export const SEAT_LAYOUT = [
  {
    id: 0,
    name: 'Fox',
    pos: new THREE.Vector3(0.0, 0, 0.82),
    lookAt: new THREE.Vector3(0.0, 0.85, 0.0),
    holePos: new THREE.Vector3(0.0, TABLE_Y, 0.33),
    stackPos: new THREE.Vector3(0.16, TABLE_Y, 0.34),
    betPos: new THREE.Vector3(0.0, TABLE_Y, 0.19),
    btnPos: new THREE.Vector3(-0.13, TABLE_Y, 0.33)
  },
  {
    id: 1,
    name: 'Panda',
    pos: new THREE.Vector3(-0.85, 0, 0.57),
    lookAt: new THREE.Vector3(-0.20, 0.85, 0.05),
    holePos: new THREE.Vector3(-0.56, TABLE_Y, 0.25),
    stackPos: new THREE.Vector3(-0.46, TABLE_Y, 0.34),
    betPos: new THREE.Vector3(-0.36, TABLE_Y, 0.16),
    btnPos: new THREE.Vector3(-0.62, TABLE_Y, 0.14)
  },
  {
    id: 2,
    name: 'Nova',
    pos: new THREE.Vector3(-0.85, 0, -0.57),
    lookAt: new THREE.Vector3(-0.20, 0.85, -0.05),
    holePos: new THREE.Vector3(-0.56, TABLE_Y, -0.25),
    stackPos: new THREE.Vector3(-0.65, TABLE_Y, -0.14),
    betPos: new THREE.Vector3(-0.36, TABLE_Y, -0.16),
    btnPos: new THREE.Vector3(-0.46, TABLE_Y, -0.33)
  },
  {
    id: 3,
    name: 'Wizard',
    pos: new THREE.Vector3(0.85, 0, -0.57),
    lookAt: new THREE.Vector3(0.20, 0.85, -0.05),
    holePos: new THREE.Vector3(0.56, TABLE_Y, -0.25),
    stackPos: new THREE.Vector3(0.46, TABLE_Y, -0.34),
    betPos: new THREE.Vector3(0.36, TABLE_Y, -0.16),
    btnPos: new THREE.Vector3(0.64, TABLE_Y, -0.14)
  },
  {
    id: 4,
    name: 'Ace',
    pos: new THREE.Vector3(0.85, 0, 0.57),
    lookAt: new THREE.Vector3(0.20, 0.85, 0.05),
    holePos: new THREE.Vector3(0.56, TABLE_Y, 0.25),
    stackPos: new THREE.Vector3(0.65, TABLE_Y, 0.14),
    betPos: new THREE.Vector3(0.36, TABLE_Y, 0.16),
    btnPos: new THREE.Vector3(0.46, TABLE_Y, 0.33)
  },
  {
    id: 5,
    name: 'Krupier',
    pos: new THREE.Vector3(0.0, 0, -0.82),
    lookAt: new THREE.Vector3(0.0, 0.85, 0.0),
    isDealer: true
  }
];

export const BOARD_POSITIONS = [
  new THREE.Vector3(-0.160, TABLE_Y + 0.001, 0.025),
  new THREE.Vector3(-0.080, TABLE_Y + 0.001, 0.025),
  new THREE.Vector3(0.000, TABLE_Y + 0.001, 0.025),
  new THREE.Vector3(0.080, TABLE_Y + 0.001, 0.025),
  new THREE.Vector3(0.160, TABLE_Y + 0.001, 0.025)
];

export const POT_POSITION = new THREE.Vector3(0.0, TABLE_Y, -0.135);
export const DECK_POSITION = new THREE.Vector3(-0.21, TABLE_Y, -0.32);
export const TRAY_POSITION = new THREE.Vector3(0.0, TABLE_Y, -0.35);

function createStadiumShape(rx, rz) {
  const straight = Math.max(0, rx - rz);
  const shape = new THREE.Shape();
  shape.moveTo(-straight, -rz);
  shape.lineTo(straight, -rz);
  shape.absarc(straight, 0, rz, -Math.PI / 2, Math.PI / 2, false);
  shape.lineTo(-straight, rz);
  shape.absarc(-straight, 0, rz, Math.PI / 2, -Math.PI / 2, false);
  return shape;
}

function createStadiumRingCurve(rx, rz, y, segments = 96) {
  const straight = Math.max(0, rx - rz);
  const path = new THREE.CurvePath();
  // Top straight
  path.add(new THREE.LineCurve3(new THREE.Vector3(-straight, y, -rz), new THREE.Vector3(straight, y, -rz)));
  // Right arc
  const rightPts = [];
  for (let i = 0; i <= 24; i += 1) {
    const a = -Math.PI / 2 + (i / 24) * Math.PI;
    rightPts.push(new THREE.Vector3(straight + Math.cos(a) * rz, y, Math.sin(a) * rz));
  }
  path.add(new THREE.CatmullRomCurve3(rightPts));
  // Bottom straight
  path.add(new THREE.LineCurve3(new THREE.Vector3(straight, y, rz), new THREE.Vector3(-straight, y, rz)));
  // Left arc
  const leftPts = [];
  for (let i = 0; i <= 24; i += 1) {
    const a = Math.PI / 2 + (i / 24) * Math.PI;
    leftPts.push(new THREE.Vector3(-straight + Math.cos(a) * rz, y, Math.sin(a) * rz));
  }
  path.add(new THREE.CatmullRomCurve3(leftPts));
  return new THREE.CatmullRomCurve3(path.getSpacedPoints(segments), true, 'catmullrom', 0.2);
}

function createChair(leatherMat, woodMat, brassMat, shadowMat) {
  const chair = new THREE.Group();

  // Four tapered legs + central hub
  const legGeo = new THREE.CylinderGeometry(0.017, 0.012, 0.42, 10);
  const footOffsets = [
    [-0.17, -0.16], [0.17, -0.16],
    [-0.18, 0.17], [0.18, 0.17]
  ];
  for (let i = 0; i < footOffsets.length; i += 1) {
    const [lx, lz] = footOffsets[i];
    const leg = new THREE.Mesh(legGeo, woodMat);
    leg.position.set(lx, 0.21, lz);
    leg.rotation.z = lx > 0 ? 0.08 : -0.08;
    leg.rotation.x = lz > 0 ? -0.08 : 0.08;
    leg.castShadow = true;
    chair.add(leg);

    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.015, 0.025, 10), brassMat);
    cap.position.set(lx * 1.07, 0.012, lz * 1.07);
    chair.add(cap);
  }

  // Seat cushion (rounded bevel box)
  const seatShape = new THREE.Shape();
  const sw = 0.21;
  const sd = 0.20;
  seatShape.moveTo(-sw + 0.04, -sd);
  seatShape.lineTo(sw - 0.04, -sd);
  seatShape.quadraticCurveTo(sw, -sd, sw, -sd + 0.04);
  seatShape.lineTo(sw, sd - 0.04);
  seatShape.quadraticCurveTo(sw, sd, sw - 0.04, sd);
  seatShape.lineTo(-sw + 0.04, sd);
  seatShape.quadraticCurveTo(-sw, sd, -sw, sd - 0.04);
  seatShape.lineTo(-sw, -sd + 0.04);
  seatShape.quadraticCurveTo(-sw, -sd, -sw + 0.04, -sd);

  const seatGeo = new THREE.ExtrudeGeometry(seatShape, {
    depth: 0.065,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.025,
    bevelSegments: 3
  });
  seatGeo.rotateX(Math.PI / 2);
  const seat = new THREE.Mesh(seatGeo, leatherMat);
  seat.position.set(0, 0.47, 0);
  seat.castShadow = true;
  seat.receiveShadow = true;
  chair.add(seat);

  // Curved backrest
  const backGeo = new THREE.CylinderGeometry(0.24, 0.23, 0.44, 20, 1, true, -0.75, 1.5);
  const backShell = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.42, 0.07),
    leatherMat
  );
  // Sculpted padded back using extruded rounded shape
  const backShape = new THREE.Shape();
  backShape.moveTo(-0.20, 0);
  backShape.lineTo(-0.18, 0.36);
  backShape.quadraticCurveTo(0, 0.44, 0.18, 0.36);
  backShape.lineTo(0.20, 0);
  backShape.closePath();
  const paddedBackGeo = new THREE.ExtrudeGeometry(backShape, {
    depth: 0.05,
    bevelEnabled: true,
    bevelThickness: 0.024,
    bevelSize: 0.022,
    bevelSegments: 3
  });
  const backMesh = new THREE.Mesh(paddedBackGeo, leatherMat);
  backMesh.position.set(0, 0.47, -0.22);
  backMesh.rotation.x = -0.11;
  backMesh.castShadow = true;
  backMesh.receiveShadow = true;
  chair.add(backMesh);

  // Unused helper reference silenced by avoiding dead geometry
  backGeo.dispose();
  backShell.geometry.dispose();

  // Floor contact shadow under chair
  const cShadow = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.56), shadowMat);
  cShadow.rotation.x = -Math.PI / 2;
  cShadow.position.y = 0.003;
  chair.add(cShadow);

  return chair;
}

export function buildCardRoomAndTable(scene) {
  const root = new THREE.Group();
  const contactShadowTex = createContactShadowTexture();
  const contactShadowMat = new THREE.MeshBasicMaterial({
    map: contactShadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.72
  });

  // 1. Room: Wood floor + soft dark paneled walls + warm sconce glows
  const floorWoodMap = createWoodTexture('#351c12', '#1b0c07', true);
  const floorMat = new THREE.MeshStandardMaterial({
    map: floorWoodMap,
    roughness: 0.44,
    metalness: 0.08
  });
  const floor = new THREE.Mesh(new THREE.CircleGeometry(6.5, 48), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  root.add(floor);

  const wallTex = createWallPanelTexture();
  const wallMat = new THREE.MeshStandardMaterial({
    map: wallTex,
    roughness: 0.82,
    metalness: 0.06,
    side: THREE.BackSide
  });
  const roomWalls = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.2, 3.6, 32, 1, true), wallMat);
  roomWalls.position.y = 1.8;
  root.add(roomWalls);

  const ceiling = new THREE.Mesh(
    new THREE.CircleGeometry(5.3, 32),
    new THREE.MeshStandardMaterial({ color: 0x0d0b10, roughness: 0.9 })
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = 3.55;
  root.add(ceiling);

  // Blurred warm background glow sprites + wall sconces
  const glowTex = createGlowTexture('rgba(255, 192, 108, 0.72)');
  const sconceMat = new THREE.SpriteMaterial({
    map: glowTex,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    opacity: 0.54
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd4a44a,
    roughness: 0.28,
    metalness: 0.86
  });
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffe4ad });

  for (let i = 0; i < 6; i += 1) {
    const ang = (i / 6) * Math.PI * 2 + 0.35;
    const wallR = 5.15;
    const sx = Math.cos(ang) * wallR;
    const sz = Math.sin(ang) * wallR;
    const nx = -Math.cos(ang);
    const nz = -Math.sin(ang);

    const sprite = new THREE.Sprite(sconceMat);
    sprite.position.set(sx + nx * 0.16, 1.82, sz + nz * 0.16);
    sprite.scale.set(3.2, 3.0, 1);
    root.add(sprite);

    const backplate = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.03, 16), brassMat);
    backplate.rotation.z = Math.PI / 2;
    backplate.rotation.y = -ang;
    backplate.position.set(sx, 1.76, sz);
    root.add(backplate);

    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.024, 0.024), brassMat);
    arm.rotation.y = -ang;
    arm.position.set(sx + nx * 0.06, 1.72, sz + nz * 0.06);
    root.add(arm);

    const sconce = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.034, 0.20, 12), brassMat);
    sconce.position.set(sx + nx * 0.12, 1.76, sz + nz * 0.12);
    root.add(sconce);

    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 10), bulbMat);
    bulb.position.set(sx + nx * 0.12, 1.87, sz + nz * 0.12);
    root.add(bulb);
  }

  // 2. Hanging casino lamp over table center
  const lampGroup = new THREE.Group();
  const cord = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.012, 1.45, 10),
    new THREE.MeshStandardMaterial({ color: 0x1a1715, roughness: 0.6, metalness: 0.5 })
  );
  cord.position.y = 2.82;
  lampGroup.add(cord);

  const shadePts = [
    new THREE.Vector2(0.06, 0.22),
    new THREE.Vector2(0.14, 0.16),
    new THREE.Vector2(0.42, 0.02),
    new THREE.Vector2(0.44, 0.0)
  ];
  const shadeGeo = new THREE.LatheGeometry(shadePts, 32);
  const shadeMat = new THREE.MeshStandardMaterial({
    color: 0x183d2b,
    roughness: 0.32,
    metalness: 0.45,
    side: THREE.DoubleSide
  });
  const shade = new THREE.Mesh(shadeGeo, shadeMat);
  shade.position.y = 2.02;
  lampGroup.add(shade);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.435, 0.012, 10, 36), brassMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 2.02;
  lampGroup.add(rim);

  const lampGlow = new THREE.Mesh(
    new THREE.CircleGeometry(0.38, 24),
    new THREE.MeshBasicMaterial({ color: 0xffe5b4, side: THREE.DoubleSide })
  );
  lampGlow.rotation.x = Math.PI / 2;
  lampGlow.position.y = 2.01;
  lampGroup.add(lampGlow);

  const lampHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.32
    })
  );
  lampHalo.position.set(0, 1.98, 0);
  lampHalo.scale.set(1.6, 1.1, 1);
  lampGroup.add(lampHalo);
  root.add(lampGroup);

  // 3. Poker Table
  const tableWoodTex = createWoodTexture('#4c2414', '#261008', false);
  const woodMat = new THREE.MeshStandardMaterial({
    map: tableWoodTex,
    roughness: 0.32,
    metalness: 0.08
  });
  const feltTex = createFeltTextures();
  const feltMat = new THREE.MeshStandardMaterial({
    map: feltTex.colorMap,
    bumpMap: feltTex.bumpMap,
    bumpScale: 0.0022,
    roughness: 0.88,
    metalness: 0.02
  });
  const leatherTex = createLeatherTextures();
  const leatherMat = new THREE.MeshPhysicalMaterial({
    map: leatherTex.colorMap,
    bumpMap: leatherTex.bumpMap,
    bumpScale: 0.003,
    roughness: 0.56,
    metalness: 0.04,
    clearcoat: 0.14,
    clearcoatRoughness: 0.5
  });

  // Table wooden base & twin turned columns
  const colPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.24, 0.0),
    new THREE.Vector2(0.22, 0.04),
    new THREE.Vector2(0.11, 0.10),
    new THREE.Vector2(0.085, 0.35),
    new THREE.Vector2(0.12, 0.55),
    new THREE.Vector2(0.18, 0.67),
    new THREE.Vector2(0.0, 0.67)
  ];
  const colGeo = new THREE.LatheGeometry(colPts, 28);
  for (const px of [-0.42, 0.42]) {
    const col = new THREE.Mesh(colGeo, woodMat);
    col.position.set(px, 0, 0);
    col.castShadow = true;
    col.receiveShadow = true;
    root.add(col);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.012, 10, 28), brassMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(px, 0.036, 0);
    root.add(ring);
  }
  const stretcher = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.07, 0.12), woodMat);
  stretcher.position.set(0, 0.12, 0);
  stretcher.castShadow = true;
  root.add(stretcher);

  const tableFloorShadow = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.5), contactShadowMat);
  tableFloorShadow.rotation.x = -Math.PI / 2;
  tableFloorShadow.position.y = 0.002;
  root.add(tableFloorShadow);

  // Outer wooden table apron (positioned so top incl. bevel sits just beneath felt)
  const apronShape = createStadiumShape(1.03, 0.63);
  const apronGeo = new THREE.ExtrudeGeometry(apronShape, {
    depth: 0.075,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.014,
    bevelSegments: 3
  });
  apronGeo.rotateX(Math.PI / 2);
  const apron = new THREE.Mesh(apronGeo, woodMat);
  apron.position.y = TABLE_Y - 0.018;
  apron.castShadow = true;
  apron.receiveShadow = true;
  root.add(apron);

  // Felt playing surface (planar UV mapped cleanly to [0..1] across stadium!)
  const feltShape = createStadiumShape(0.93, 0.53);
  const feltGeo = new THREE.ShapeGeometry(feltShape, 48);
  feltGeo.rotateX(-Math.PI / 2);
  const posAttr = feltGeo.attributes.position;
  const uvArr = new Float32Array(posAttr.count * 2);
  for (let i = 0; i < posAttr.count; i += 1) {
    const vx = posAttr.getX(i);
    const vz = posAttr.getZ(i);
    uvArr[i * 2] = (vx + 0.93) / 1.86;
    uvArr[i * 2 + 1] = 1 - (vz + 0.53) / 1.06;
  }
  feltGeo.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));
  const feltMesh = new THREE.Mesh(feltGeo, feltMat);
  feltMesh.position.y = TABLE_Y;
  feltMesh.receiveShadow = true;
  root.add(feltMesh);

  // Padded leather rail along oval centerline
  const railCurve = createStadiumRingCurve(0.96, 0.56, 0, 128);
  const railGeo = new THREE.TubeGeometry(railCurve, 128, 0.068, 18, true);
  // Flatten tube slightly vertically for realistic armrest cushion profile
  railGeo.scale(1, 0.72, 1);
  const railMesh = new THREE.Mesh(railGeo, leatherMat);
  railMesh.position.y = TABLE_Y + 0.027;
  railMesh.castShadow = true;
  railMesh.receiveShadow = true;
  root.add(railMesh);

  // Subtle brass outer trim molding below rail
  const trimCurve = createStadiumRingCurve(1.032, 0.632, 0, 112);
  const trimGeo = new THREE.TubeGeometry(trimCurve, 112, 0.008, 8, true);
  const trimMesh = new THREE.Mesh(trimGeo, brassMat);
  trimMesh.position.y = TABLE_Y - 0.005;
  root.add(trimMesh);

  // 4. Dealer chip tray + contact shadow
  const trayGroup = new THREE.Group();
  trayGroup.position.copy(TRAY_POSITION);
  const trayBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.016, 0.105),
    new THREE.MeshStandardMaterial({ color: 0x16161a, roughness: 0.35, metalness: 0.3 })
  );
  trayBase.position.y = 0.008;
  trayBase.castShadow = true;
  trayGroup.add(trayBase);
  for (let r = -1.5; r <= 1.5; r += 1) {
    const slot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.021, 0.021, 0.25, 12, 1, true, 0, Math.PI),
      new THREE.MeshStandardMaterial({ color: 0x0d0d10, roughness: 0.5, side: THREE.DoubleSide })
    );
    slot.rotation.z = Math.PI / 2;
    slot.rotation.x = Math.PI;
    slot.position.set(0, 0.015, r * 0.024);
    trayGroup.add(slot);
  }
  const trayShadow = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.14), contactShadowMat);
  trayShadow.rotation.x = -Math.PI / 2;
  trayShadow.position.y = 0.001;
  trayGroup.add(trayShadow);
  root.add(trayGroup);

  // 5. Dealer Button ("D") + contact shadow
  const btnTex = createDealerButtonTexture();
  const btnGroup = new THREE.Group();
  const btnMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.024, 0.024, 0.007, 24),
    [
      new THREE.MeshStandardMaterial({ color: 0xd4a44a, roughness: 0.3, metalness: 0.7 }),
      new THREE.MeshStandardMaterial({ map: btnTex, roughness: 0.35 }),
      new THREE.MeshStandardMaterial({ map: btnTex, roughness: 0.35 })
    ]
  );
  btnMesh.position.y = 0.0035;
  btnMesh.castShadow = true;
  btnGroup.add(btnMesh);
  const btnShadow = new THREE.Mesh(new THREE.PlaneGeometry(0.068, 0.068), contactShadowMat);
  btnShadow.rotation.x = -Math.PI / 2;
  btnShadow.position.y = 0.0008;
  btnGroup.add(btnShadow);
  btnGroup.position.copy(SEAT_LAYOUT[0].btnPos);
  root.add(btnGroup);

  // 6. Six Leather Chairs
  const chairLeatherMat = new THREE.MeshPhysicalMaterial({
    color: 0x241715,
    bumpMap: leatherTex.bumpMap,
    bumpScale: 0.002,
    roughness: 0.52,
    clearcoat: 0.12
  });
  for (let i = 0; i < SEAT_LAYOUT.length; i += 1) {
    const s = SEAT_LAYOUT[i];
    const chair = createChair(chairLeatherMat, woodMat, brassMat, contactShadowMat);
    chair.position.set(s.pos.x, 0, s.pos.z);
    const dx = s.lookAt.x - s.pos.x;
    const dz = s.lookAt.z - s.pos.z;
    chair.rotation.y = Math.atan2(dx, dz);
    root.add(chair);
  }

  // Collapse static environment, table, chair, and sconce meshes by material (< 20 draw calls!)
  mergeGroupByMaterial(root, new Set([lampGroup, btnGroup]));

  scene.add(root);

  return {
    root,
    dealerButton: btnGroup,
    lampGroup,
    contactShadowMat
  };
}
