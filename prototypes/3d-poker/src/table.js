import * as THREE from 'three';
import { mergeGroupByMaterial } from './merge-helper.js';
import {
  createFeltTextures,
  createLeatherTextures,
  createWoodTexture,
  createWallPanelTexture,
  createAbstractArtTexture,
  createContactShadowTexture,
  createGlowTexture,
  createDealerButtonTexture
} from './textures.js';

export const TABLE_Y = 0.74;
export const RAIL_TOP_Y = 0.816;
export const FELT_RX = 0.98;
export const FELT_RZ = 0.58;
export const CARD_W = 0.098;
export const CARD_H = 0.136;

export const BOARD_XS = [-0.228, -0.114, 0.0, 0.114, 0.228];
export const BOARD_Z = 0.035;

// Seat definitions: 0..4 players, 5 dealer
export const SEAT_LAYOUT = [
  {
    id: 0,
    name: 'Fox',
    pos: new THREE.Vector3(0.0, 0, 0.90),
    lookAt: new THREE.Vector3(0.0, 0.85, 0.0),
    holePos: new THREE.Vector3(0.0, TABLE_Y, 0.40),
    stackPos: new THREE.Vector3(0.118, TABLE_Y, 0.320),
    betPos: new THREE.Vector3(0.0, TABLE_Y, 0.24),
    btnPos: new THREE.Vector3(-0.20, TABLE_Y, 0.40)
  },
  {
    id: 1,
    name: 'Panda',
    pos: new THREE.Vector3(-0.94, 0, 0.64),
    lookAt: new THREE.Vector3(-0.20, 0.85, 0.05),
    holePos: new THREE.Vector3(-0.64, TABLE_Y, 0.28),
    stackPos: new THREE.Vector3(-0.50, TABLE_Y, 0.42),
    betPos: new THREE.Vector3(-0.42, TABLE_Y, 0.17),
    btnPos: new THREE.Vector3(-0.74, TABLE_Y, 0.14)
  },
  {
    id: 2,
    name: 'Nova',
    pos: new THREE.Vector3(-0.94, 0, -0.64),
    lookAt: new THREE.Vector3(-0.20, 0.85, -0.05),
    holePos: new THREE.Vector3(-0.64, TABLE_Y, -0.28),
    stackPos: new THREE.Vector3(-0.74, TABLE_Y, -0.11),
    betPos: new THREE.Vector3(-0.42, TABLE_Y, -0.17),
    btnPos: new THREE.Vector3(-0.50, TABLE_Y, -0.40)
  },
  {
    id: 3,
    name: 'Wizard',
    pos: new THREE.Vector3(0.94, 0, -0.64),
    lookAt: new THREE.Vector3(0.20, 0.85, -0.05),
    holePos: new THREE.Vector3(0.64, TABLE_Y, -0.28),
    stackPos: new THREE.Vector3(0.50, TABLE_Y, -0.42),
    betPos: new THREE.Vector3(0.42, TABLE_Y, -0.17),
    btnPos: new THREE.Vector3(0.74, TABLE_Y, -0.14)
  },
  {
    id: 4,
    name: 'Ace',
    pos: new THREE.Vector3(0.94, 0, 0.64),
    lookAt: new THREE.Vector3(0.20, 0.85, 0.05),
    holePos: new THREE.Vector3(0.64, TABLE_Y, 0.28),
    stackPos: new THREE.Vector3(0.74, TABLE_Y, 0.11),
    betPos: new THREE.Vector3(0.42, TABLE_Y, 0.17),
    btnPos: new THREE.Vector3(0.50, TABLE_Y, 0.40)
  },
  {
    id: 5,
    name: 'Krupier',
    pos: new THREE.Vector3(0.0, 0, -0.90),
    lookAt: new THREE.Vector3(0.0, 0.85, 0.0),
    isDealer: true
  }
];

export const BOARD_POSITIONS = BOARD_XS.map((x) => new THREE.Vector3(x, TABLE_Y + 0.001, BOARD_Z));
export const POT_POSITION = new THREE.Vector3(0.0, TABLE_Y, -0.19);
export const DECK_POSITION = new THREE.Vector3(-0.27, TABLE_Y, -0.37);
export const TRAY_POSITION = new THREE.Vector3(0.0, TABLE_Y, -0.41);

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
  path.add(new THREE.LineCurve3(new THREE.Vector3(-straight, y, -rz), new THREE.Vector3(straight, y, -rz)));
  const rightPts = [];
  for (let i = 0; i <= 24; i += 1) {
    const a = -Math.PI / 2 + (i / 24) * Math.PI;
    rightPts.push(new THREE.Vector3(straight + Math.cos(a) * rz, y, Math.sin(a) * rz));
  }
  path.add(new THREE.CatmullRomCurve3(rightPts));
  path.add(new THREE.LineCurve3(new THREE.Vector3(straight, y, rz), new THREE.Vector3(-straight, y, rz)));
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
    chair.add(leg);

    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.015, 0.025, 10), brassMat);
    cap.position.set(lx * 1.07, 0.012, lz * 1.07);
    chair.add(cap);
  }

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
    opacity: 0.78
  });

  // 1. Card Room: Wood floor + wood-wainscoted paneled walls + framed abstract pictures + wall lamps
  const floorWoodMap = createWoodTexture('#351a0f', '#180a05', true);
  const floorMat = new THREE.MeshStandardMaterial({
    map: floorWoodMap,
    roughness: 0.48,
    metalness: 0.06
  });
  const floor = new THREE.Mesh(new THREE.CircleGeometry(6.5, 48), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  root.add(floor);

  const wallTex = createWallPanelTexture();
  const wallMat = new THREE.MeshStandardMaterial({
    map: wallTex,
    roughness: 0.78,
    metalness: 0.05,
    side: THREE.BackSide
  });
  const roomWalls = new THREE.Mesh(new THREE.CylinderGeometry(5.0, 5.0, 3.6, 36, 1, true), wallMat);
  roomWalls.position.y = 1.8;
  root.add(roomWalls);

  const ceiling = new THREE.Mesh(
    new THREE.CircleGeometry(5.1, 32),
    new THREE.MeshStandardMaterial({ color: 0x0c0a0f, roughness: 0.9 })
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = 3.55;
  root.add(ceiling);

  const glowTex = createGlowTexture('rgba(255, 192, 108, 0.75)');
  const sconceMat = new THREE.SpriteMaterial({
    map: glowTex,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    opacity: 0.62
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd4a44a,
    roughness: 0.28,
    metalness: 0.86
  });
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffe8ba });

  for (let i = 0; i < 6; i += 1) {
    const ang = (i / 6) * Math.PI * 2 + 0.35;
    const wallR = 4.94;
    const sx = Math.cos(ang) * wallR;
    const sz = Math.sin(ang) * wallR;
    const nx = -Math.cos(ang);
    const nz = -Math.sin(ang);

    const sprite = new THREE.Sprite(sconceMat);
    sprite.position.set(sx + nx * 0.18, 1.86, sz + nz * 0.18);
    sprite.scale.set(3.4, 3.1, 1);
    root.add(sprite);

    const backplate = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.03, 14), brassMat);
    backplate.rotation.z = Math.PI / 2;
    backplate.rotation.y = -ang;
    backplate.position.set(sx, 1.76, sz);
    root.add(backplate);

    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.024, 0.024), brassMat);
    arm.rotation.y = -ang;
    arm.position.set(sx + nx * 0.06, 1.72, sz + nz * 0.06);
    root.add(arm);

    const sconce = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.042, 0.20, 12), brassMat);
    sconce.position.set(sx + nx * 0.12, 1.76, sz + nz * 0.12);
    root.add(sconce);

    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 10), bulbMat);
    bulb.position.set(sx + nx * 0.12, 1.87, sz + nz * 0.12);
    root.add(bulb);
  }

  // Two pairs of framed abstract pictures on back & front walls (visible in Rezyser, Gracz, Krupier, Przelot)
  const artMats = [
    new THREE.MeshStandardMaterial({ map: createAbstractArtTexture(0), roughness: 0.48 }),
    new THREE.MeshStandardMaterial({ map: createAbstractArtTexture(1), roughness: 0.48 })
  ];
  const frameConfigs = [
    { ang: -Math.PI / 2 - 0.30, artIdx: 0 },
    { ang: -Math.PI / 2 + 0.30, artIdx: 1 },
    { ang: Math.PI / 2 - 0.30, artIdx: 1 },
    { ang: Math.PI / 2 + 0.30, artIdx: 0 }
  ];
  for (let i = 0; i < frameConfigs.length; i += 1) {
    const fc = frameConfigs[i];
    const r = 4.90;
    const fg = new THREE.Group();
    fg.position.set(Math.cos(fc.ang) * r, 1.78, Math.sin(fc.ang) * r);
    fg.lookAt(0, 1.78, 0);

    const outerFrame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.86, 0.045), brassMat);
    fg.add(outerFrame);
    const canvasPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 0.74), artMats[fc.artIdx]);
    canvasPlane.position.z = 0.026;
    fg.add(canvasPlane);
    root.add(fg);
  }

  // 2. Hanging casino lamp over table center
  const lampGroup = new THREE.Group();
  const cord = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.012, 1.45, 10),
    new THREE.MeshStandardMaterial({ color: 0x1a1715, roughness: 0.6, metalness: 0.5 })
  );
  cord.position.y = 2.86;
  lampGroup.add(cord);

  const shadePts = [
    new THREE.Vector2(0.06, 0.22),
    new THREE.Vector2(0.14, 0.16),
    new THREE.Vector2(0.42, 0.02),
    new THREE.Vector2(0.44, 0.0)
  ];
  const shadeGeo = new THREE.LatheGeometry(shadePts, 32);
  const shadeMat = new THREE.MeshStandardMaterial({
    color: 0x143825,
    roughness: 0.34,
    metalness: 0.45,
    side: THREE.DoubleSide
  });
  const shade = new THREE.Mesh(shadeGeo, shadeMat);
  shade.position.y = 2.06;
  lampGroup.add(shade);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.435, 0.012, 10, 36), brassMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 2.06;
  lampGroup.add(rim);

  const lampGlow = new THREE.Mesh(
    new THREE.CircleGeometry(0.38, 24),
    new THREE.MeshBasicMaterial({ color: 0xffe5b4, side: THREE.DoubleSide })
  );
  lampGlow.rotation.x = Math.PI / 2;
  lampGlow.position.y = 2.05;
  lampGroup.add(lampGlow);

  const lampHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.34
    })
  );
  lampHalo.position.set(0, 2.02, 0);
  lampHalo.scale.set(1.6, 1.1, 1);
  lampGroup.add(lampHalo);
  root.add(lampGroup);

  // 3. Poker Table
  const tableWoodTex = createWoodTexture('#4a2112', '#230d06', false);
  const woodMat = new THREE.MeshStandardMaterial({
    map: tableWoodTex,
    roughness: 0.34,
    metalness: 0.08
  });
  const feltTex = createFeltTextures(BOARD_XS, BOARD_Z, CARD_W, CARD_H, FELT_RX, FELT_RZ);
  const feltMat = new THREE.MeshStandardMaterial({
    map: feltTex.colorMap,
    bumpMap: feltTex.bumpMap,
    bumpScale: 0.0024,
    roughness: 0.90,
    metalness: 0.01
  });
  const leatherTex = createLeatherTextures();
  const leatherMat = new THREE.MeshPhysicalMaterial({
    map: leatherTex.colorMap,
    bumpMap: leatherTex.bumpMap,
    bumpScale: 0.0032,
    roughness: 0.48,
    metalness: 0.04,
    clearcoat: 0.16,
    clearcoatRoughness: 0.48
  });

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
  for (const px of [-0.46, 0.46]) {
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
  const stretcher = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.07, 0.12), woodMat);
  stretcher.position.set(0, 0.12, 0);
  stretcher.castShadow = true;
  root.add(stretcher);

  const tableFloorShadow = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.7), contactShadowMat);
  tableFloorShadow.rotation.x = -Math.PI / 2;
  tableFloorShadow.position.y = 0.002;
  root.add(tableFloorShadow);

  const apronShape = createStadiumShape(1.09, 0.69);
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

  const feltShape = createStadiumShape(FELT_RX, FELT_RZ);
  const feltGeo = new THREE.ShapeGeometry(feltShape, 48);
  feltGeo.rotateX(-Math.PI / 2);
  const posAttr = feltGeo.attributes.position;
  const uvArr = new Float32Array(posAttr.count * 2);
  for (let i = 0; i < posAttr.count; i += 1) {
    const vx = posAttr.getX(i);
    const vz = posAttr.getZ(i);
    uvArr[i * 2] = (vx + FELT_RX) / (FELT_RX * 2);
    uvArr[i * 2 + 1] = 1 - (vz + FELT_RZ) / (FELT_RZ * 2);
  }
  feltGeo.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));
  const feltMesh = new THREE.Mesh(feltGeo, feltMat);
  feltMesh.position.y = TABLE_Y;
  feltMesh.receiveShadow = true;
  root.add(feltMesh);

  const railCurve = createStadiumRingCurve(1.02, 0.62, 0, 128);
  const railGeo = new THREE.TubeGeometry(railCurve, 128, 0.070, 18, true);
  railGeo.scale(1, 0.72, 1);
  const railMesh = new THREE.Mesh(railGeo, leatherMat);
  railMesh.position.y = TABLE_Y + 0.027;
  railMesh.castShadow = true;
  railMesh.receiveShadow = true;
  root.add(railMesh);

  const trimCurve = createStadiumRingCurve(1.092, 0.692, 0, 112);
  const trimGeo = new THREE.TubeGeometry(trimCurve, 112, 0.008, 8, true);
  const trimMesh = new THREE.Mesh(trimGeo, brassMat);
  trimMesh.position.y = TABLE_Y - 0.005;
  root.add(trimMesh);

  // 4. Dealer chip tray + contact shadow (sized cleanly for larger 60mm chips)
  const trayGroup = new THREE.Group();
  trayGroup.position.copy(TRAY_POSITION);
  const trayBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.022, 0.12),
    new THREE.MeshStandardMaterial({ color: 0x151519, roughness: 0.35, metalness: 0.3 })
  );
  trayBase.position.y = 0.011;
  trayGroup.add(trayBase);
  const trayShadow = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.15), contactShadowMat);
  trayShadow.rotation.x = -Math.PI / 2;
  trayShadow.position.y = 0.001;
  trayGroup.add(trayShadow);
  root.add(trayGroup);

  // 5. Dealer Button ("D") + contact shadow
  const btnTex = createDealerButtonTexture();
  const btnGroup = new THREE.Group();
  const btnMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.032, 0.009, 24),
    [
      new THREE.MeshStandardMaterial({ color: 0xd4a44a, roughness: 0.3, metalness: 0.7 }),
      new THREE.MeshStandardMaterial({ map: btnTex, roughness: 0.45 }),
      new THREE.MeshStandardMaterial({ map: btnTex, roughness: 0.45 })
    ]
  );
  btnMesh.position.y = 0.0045;
  btnGroup.add(btnMesh);
  const btnShadow = new THREE.Mesh(new THREE.PlaneGeometry(0.085, 0.085), contactShadowMat);
  btnShadow.rotation.x = -Math.PI / 2;
  btnShadow.position.y = 0.0008;
  btnGroup.add(btnShadow);
  btnGroup.position.copy(SEAT_LAYOUT[0].btnPos);
  root.add(btnGroup);

  // 6. Six Leather Chairs
  const chairLeatherMat = new THREE.MeshPhysicalMaterial({
    color: 0x1d1311,
    bumpMap: leatherTex.bumpMap,
    bumpScale: 0.002,
    roughness: 0.50,
    clearcoat: 0.14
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

  mergeGroupByMaterial(root, new Set([lampGroup, btnGroup]));

  scene.add(root);

  return {
    root,
    dealerButton: btnGroup,
    lampGroup,
    contactShadowMat
  };
}
