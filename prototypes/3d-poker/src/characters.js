import * as THREE from 'three';
import { solveTwoBoneIK, aimBoneY } from './ik.js';
import { SEAT_LAYOUT, DECK_POSITION, TABLE_Y } from './table.js';
import { createStarryRobeTexture } from './textures.js';
import { mergeGroupByMaterial } from './merge-helper.js';

const UPPER_LEN = 0.198;
const LOWER_LEN = 0.198;

const SHARED_SCLERA_MAT = new THREE.MeshPhysicalMaterial({ color: 0xfbfbff, roughness: 0.14, clearcoat: 1.0, clearcoatRoughness: 0.08 });
const SHARED_PUPIL_MAT = new THREE.MeshBasicMaterial({ color: 0x080a10 });
const SHARED_GLINT_MAT = new THREE.MeshBasicMaterial({ color: 0xffffff });

function makeVinylMaterial(color, opts = {}) {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: opts.roughness ?? 0.62,
    metalness: opts.metalness ?? 0.04,
    sheen: opts.sheen ?? 0.55,
    sheenRoughness: opts.sheenRoughness ?? 0.65,
    sheenColor: new THREE.Color(opts.sheenColor ?? 0xffffff),
    clearcoat: opts.clearcoat ?? 0.08,
    clearcoatRoughness: opts.clearcoatRoughness ?? 0.45,
    map: opts.map || null
  });
}

function makeSculptedTorso(mat, collarMat, neckMat) {
  const pts = [
    new THREE.Vector2(0.00, 0.00),
    new THREE.Vector2(0.115, 0.00),
    new THREE.Vector2(0.130, 0.08),
    new THREE.Vector2(0.135, 0.20),
    new THREE.Vector2(0.145, 0.30),
    new THREE.Vector2(0.112, 0.365),
    new THREE.Vector2(0.062, 0.39),
    new THREE.Vector2(0.00, 0.395)
  ];
  const geo = new THREE.LatheGeometry(pts, 24);
  geo.scale(1.16, 1.0, 0.86);
  const torso = new THREE.Mesh(geo, mat);
  torso.castShadow = true;
  torso.receiveShadow = true;

  const group = new THREE.Group();
  group.add(torso);

  // Solid neck column connecting torso seamlessly into head base
  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.056, 0.068, 0.14, 16),
    neckMat || mat
  );
  neck.position.set(0, 0.42, 0.005);
  neck.castShadow = true;
  group.add(neck);

  if (collarMat) {
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.028, 12, 24), collarMat);
    collar.rotation.x = Math.PI / 2;
    collar.scale.set(1.12, 0.95, 1.0);
    collar.position.set(0, 0.372, 0.008);
    collar.castShadow = true;
    group.add(collar);
  }
  return group;
}

function makeGlossyEye(irisHex, scale = 1) {
  const eye = new THREE.Group();
  const sclera = new THREE.Mesh(
    new THREE.SphereGeometry(0.028 * scale, 16, 14),
    SHARED_SCLERA_MAT
  );
  sclera.scale.set(0.96, 1.08, 0.72);
  eye.add(sclera);

  const iris = new THREE.Mesh(
    new THREE.SphereGeometry(0.022 * scale, 14, 12),
    new THREE.MeshPhysicalMaterial({
      color: irisHex,
      emissive: irisHex,
      emissiveIntensity: 0.12,
      roughness: 0.12,
      clearcoat: 1.0
    })
  );
  iris.position.z = 0.0115 * scale;
  iris.scale.set(0.96, 1.04, 0.56);
  eye.add(iris);

  const pupil = new THREE.Mesh(
    new THREE.SphereGeometry(0.014 * scale, 12, 10),
    SHARED_PUPIL_MAT
  );
  pupil.position.z = 0.0180 * scale;
  pupil.scale.set(0.92, 1.0, 0.45);
  eye.add(pupil);

  // Specular highlight dots
  const glintA = new THREE.Mesh(
    new THREE.SphereGeometry(0.0052 * scale, 8, 8),
    SHARED_GLINT_MAT
  );
  glintA.position.set(0.007 * scale, 0.008 * scale, 0.022 * scale);
  eye.add(glintA);

  const glintB = new THREE.Mesh(
    new THREE.SphereGeometry(0.0026 * scale, 8, 8),
    SHARED_GLINT_MAT
  );
  glintB.position.set(-0.006 * scale, -0.006 * scale, 0.0215 * scale);
  eye.add(glintB);

  return eye;
}

function makeEyelid(colorHex, scale = 1) {
  const lid = new THREE.Mesh(
    new THREE.SphereGeometry(0.029 * scale, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.48),
    new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.65 })
  );
  lid.scale.set(0.98, 1.06, 0.78);
  lid.rotation.x = -1.42; // tucked cleanly behind top brow when open
  return lid;
}

function makeArmRig(sleeveMat, handMat, cuffMat) {
  // Upper arm assembly pivoted at shoulder
  const upperGroup = new THREE.Group();
  const shoulderBall = new THREE.Mesh(new THREE.SphereGeometry(0.048, 14, 12), sleeveMat);
  shoulderBall.castShadow = true;
  upperGroup.add(shoulderBall);

  const upperCyl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.040, 0.044, UPPER_LEN, 14),
    sleeveMat
  );
  upperCyl.position.y = UPPER_LEN * 0.5;
  upperCyl.castShadow = true;
  upperGroup.add(upperCyl);

  const elbowBall = new THREE.Mesh(new THREE.SphereGeometry(0.041, 14, 12), sleeveMat);
  elbowBall.position.y = UPPER_LEN;
  elbowBall.castShadow = true;
  upperGroup.add(elbowBall);

  // Forearm assembly pivoted at elbow
  const lowerGroup = new THREE.Group();
  const foreCyl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.030, 0.040, LOWER_LEN, 14),
    sleeveMat
  );
  foreCyl.position.y = LOWER_LEN * 0.5;
  foreCyl.castShadow = true;
  lowerGroup.add(foreCyl);

  if (cuffMat) {
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.031, 0.009, 8, 16), cuffMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = LOWER_LEN - 0.015;
    lowerGroup.add(cuff);
  }

  // Sculpted hand angled softly downward/forward along reach
  const hand = new THREE.Group();
  hand.position.y = LOWER_LEN;
  hand.rotation.x = 0.45;

  const wristSphere = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 10), handMat);
  hand.add(wristSphere);

  const palm = new THREE.Mesh(new THREE.SphereGeometry(0.034, 14, 12), handMat);
  palm.scale.set(0.95, 1.05, 0.62);
  palm.position.set(0, 0.022, 0.004);
  palm.castShadow = true;
  hand.add(palm);

  const fingers = new THREE.Mesh(new THREE.CapsuleGeometry(0.021, 0.024, 6, 12), handMat);
  fingers.rotation.z = Math.PI / 2;
  fingers.rotation.y = 0.12;
  fingers.position.set(0, 0.046, 0.010);
  fingers.castShadow = true;
  hand.add(fingers);

  const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.020, 5, 10), handMat);
  thumb.position.set(0.023, 0.026, 0.013);
  thumb.rotation.z = -0.65;
  hand.add(thumb);

  lowerGroup.add(hand);

  return { upperGroup, lowerGroup };
}

function buildFoxBlue(headGroup, torsoGroup) {
  const furMat = makeVinylMaterial(0x1874f0, { sheen: 0.72, sheenColor: 0x70baff });
  const creamMat = makeVinylMaterial(0xf6edd8, { sheen: 0.5 });
  const hoodieMat = makeVinylMaterial(0x1152b8, { roughness: 0.76, sheen: 0.45 });
  const darkMat = new THREE.MeshPhysicalMaterial({ color: 0x131722, roughness: 0.25, clearcoat: 0.8 });

  torsoGroup.add(makeSculptedTorso(hoodieMat, furMat, furMat));
  // Hoodie drawstrings
  for (const sx of [-0.035, 0.035]) {
    const str = new THREE.Mesh(new THREE.CapsuleGeometry(0.006, 0.06, 4, 8), creamMat);
    str.position.set(sx, 0.29, 0.122);
    torsoGroup.add(str);
  }
  // Cream chest bib
  const bib = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 12), creamMat);
  bib.scale.set(0.95, 1.25, 0.45);
  bib.position.set(0, 0.27, 0.098);
  torsoGroup.add(bib);

  // Head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.125, 24, 20), furMat);
  head.scale.set(1.06, 0.96, 1.0);
  head.castShadow = true;
  headGroup.add(head);

  // Cheek tufts
  for (const sx of [-1, 1]) {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 12), creamMat);
    cheek.scale.set(1.0, 0.75, 0.8);
    cheek.position.set(sx * 0.078, -0.025, 0.072);
    headGroup.add(cheek);
  }

  // Snout & nose
  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.056, 16, 14), creamMat);
  muzzle.scale.set(1.08, 0.76, 1.15);
  muzzle.position.set(0, -0.032, 0.105);
  headGroup.add(muzzle);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.019, 12, 10), darkMat);
  nose.scale.set(1.25, 0.85, 0.9);
  nose.position.set(0, -0.015, 0.162);
  headGroup.add(nose);

  // Pointed fox ears
  for (const sx of [-1, 1]) {
    const earGroup = new THREE.Group();
    earGroup.position.set(sx * 0.088, 0.095, -0.01);
    earGroup.rotation.z = -sx * 0.28;
    earGroup.rotation.x = 0.12;
    const outer = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.135, 16), furMat);
    outer.position.y = 0.055;
    outer.castShadow = true;
    const inner = new THREE.Mesh(new THREE.ConeGeometry(0.034, 0.095, 14), creamMat);
    inner.position.set(0, 0.048, 0.018);
    earGroup.add(outer, inner);
    headGroup.add(earGroup);
  }

  // Expressive eyes + eyelids + brows
  const lids = [];
  for (const sx of [-1, 1]) {
    const eye = makeGlossyEye(0x0088ff, 1.08);
    eye.position.set(sx * 0.052, 0.012, 0.106);
    eye.rotation.y = sx * 0.16;
    headGroup.add(eye);

    const lid = makeEyelid(0x1462cc, 1.05);
    lid.position.copy(eye.position);
    lid.rotation.y = eye.rotation.y;
    headGroup.add(lid);
    lids.push(lid);

    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.007, 0.028, 4, 8), darkMat);
    brow.rotation.z = Math.PI / 2 - sx * 0.18;
    brow.position.set(sx * 0.052, 0.054, 0.112);
    headGroup.add(brow);
  }

  return {
    sleeveMat: hoodieMat,
    handMat: furMat,
    cuffMat: creamMat,
    lids
  };
}

function buildPandaPink(headGroup, torsoGroup) {
  const whiteMat = makeVinylMaterial(0xf5f2eb, { sheen: 0.65 });
  const blackMat = makeVinylMaterial(0x1b1d26, { roughness: 0.58 });
  const pinkMat = makeVinylMaterial(0xff3898, { roughness: 0.35, clearcoat: 0.55 });
  const blushMat = new THREE.MeshStandardMaterial({ color: 0xff77a8, roughness: 0.7 });

  torsoGroup.add(makeSculptedTorso(blackMat, pinkMat, whiteMat));
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 12), whiteMat);
  belly.scale.set(0.92, 1.15, 0.5);
  belly.position.set(0, 0.23, 0.088);
  torsoGroup.add(belly);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.128, 24, 20), whiteMat);
  head.scale.set(1.08, 0.95, 0.98);
  head.castShadow = true;
  headGroup.add(head);

  // Round black ears
  for (const sx of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.048, 16, 14), blackMat);
    ear.scale.set(1.0, 1.0, 0.65);
    ear.position.set(sx * 0.096, 0.105, -0.01);
    ear.castShadow = true;
    headGroup.add(ear);
  }

  // Iconic black eye patches + rosy cheeks + button nose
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

    const lid = makeEyelid(0x1b1d26, 1.0);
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

  // Hot pink DJ Headphones
  const headband = new THREE.Mesh(
    new THREE.TorusGeometry(0.142, 0.016, 10, 28, Math.PI),
    pinkMat
  );
  headband.position.set(0, 0.015, 0);
  headband.castShadow = true;
  headGroup.add(headband);

  for (const sx of [-1, 1]) {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.054, 0.044, 18), pinkMat);
    cup.rotation.z = Math.PI / 2;
    cup.position.set(sx * 0.144, 0.008, 0.0);
    cup.castShadow = true;
    headGroup.add(cup);

    const cushion = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.014, 10, 18), blackMat);
    cushion.rotation.y = Math.PI / 2;
    cushion.position.set(sx * 0.125, 0.008, 0.0);
    headGroup.add(cushion);
  }

  return {
    sleeveMat: blackMat,
    handMat: whiteMat,
    cuffMat: pinkMat,
    lids
  };
}

function buildNovaPurple(headGroup, torsoGroup) {
  const skinMat = makeVinylMaterial(0x8e42ff, { sheen: 0.45, clearcoat: 0.35, roughness: 0.42 });
  const suitMat = makeVinylMaterial(0x5522b8, { roughness: 0.48, clearcoat: 0.25 });
  const silverMat = new THREE.MeshPhysicalMaterial({ color: 0xdfe4f2, metalness: 0.65, roughness: 0.24, clearcoat: 0.6 });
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

  // Pointed alien elf ears
  for (const sx of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.105, 12), skinMat);
    ear.rotation.z = -sx * 1.18;
    ear.rotation.y = -sx * 0.2;
    ear.position.set(sx * 0.142, 0.015, -0.01);
    ear.castShadow = true;
    headGroup.add(ear);
  }

  // 3 ball-tipped antennae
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

  // Forehead star emblem + cyan brow gem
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
    const eye = makeGlossyEye(0x6b28f0, 1.12);
    eye.position.set(sx * 0.054, -0.002, 0.106);
    eye.rotation.y = sx * 0.26;
    headGroup.add(eye);

    const lid = makeEyelid(0x7632dc, 1.12);
    lid.position.copy(eye.position);
    lid.rotation.y = eye.rotation.y;
    headGroup.add(lid);
    lids.push(lid);
  }

  return {
    sleeveMat: suitMat,
    handMat: skinMat,
    cuffMat: silverMat,
    lids
  };
}

function buildWizardIndigo(headGroup, torsoGroup) {
  const robeTex = createStarryRobeTexture();
  const robeMat = makeVinylMaterial(0x4c35b8, { map: robeTex, sheen: 0.55, roughness: 0.65 });
  const skinMat = makeVinylMaterial(0xf0b288, { roughness: 0.55, sheen: 0.25 });
  const beardMat = makeVinylMaterial(0xf6f6fa, { sheen: 0.7, roughness: 0.62 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe6b64c, metalness: 0.75, roughness: 0.28 });
  const gemMat = new THREE.MeshPhysicalMaterial({
    color: 0x35ecff,
    emissive: 0x16b8ff,
    emissiveIntensity: 0.7,
    roughness: 0.08,
    clearcoat: 1.0
  });

  torsoGroup.add(makeSculptedTorso(robeMat, goldMat, skinMat));

  // Inner head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.114, 22, 18), skinMat);
  head.position.z = 0.005;
  headGroup.add(head);

  // Draped pointed indigo wizard hood wrapping head
  const hood = new THREE.Mesh(
    new THREE.SphereGeometry(0.136, 22, 18, 0, Math.PI * 2, 0, Math.PI * 0.78),
    robeMat
  );
  hood.rotation.x = -0.35;
  hood.position.set(0, 0.014, -0.014);
  hood.castShadow = true;
  headGroup.add(hood);

  const hoodPeak = new THREE.Mesh(new THREE.ConeGeometry(0.125, 0.175, 18), robeMat);
  hoodPeak.position.set(0, 0.145, -0.048);
  hoodPeak.rotation.x = -0.45;
  hoodPeak.castShadow = true;
  headGroup.add(hoodPeak);

  // Cyan diamond gem on hood brow
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.025, 0), gemMat);
  gem.scale.set(0.85, 1.35, 0.55);
  gem.position.set(0, 0.095, 0.115);
  headGroup.add(gem);

  // Fluffy sculpted layered wizard beard & moustache
  const beardMain = new THREE.Mesh(new THREE.SphereGeometry(0.088, 16, 14), beardMat);
  beardMain.scale.set(0.95, 1.32, 0.72);
  beardMain.position.set(0, -0.092, 0.068);
  beardMain.castShadow = true;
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

    const eye = makeGlossyEye(0x1f8cff, 0.96);
    eye.position.set(sx * 0.045, 0.008, 0.098);
    eye.rotation.y = sx * 0.18;
    headGroup.add(eye);

    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.013, 0.035, 5, 10), beardMat);
    brow.rotation.z = Math.PI / 2 - sx * 0.25;
    brow.position.set(sx * 0.046, 0.042, 0.106);
    headGroup.add(brow);
  }

  return {
    sleeveMat: robeMat,
    handMat: skinMat,
    cuffMat: goldMat,
    lids: []
  };
}

function buildAceGold(headGroup, torsoGroup) {
  // Ace-silver style knight-robot rendered in rich clearcoat gold + cyan visor/crest/scarf
  const goldArmor = new THREE.MeshPhysicalMaterial({
    color: 0xe8b43c,
    metalness: 0.72,
    roughness: 0.22,
    clearcoat: 0.85,
    clearcoatRoughness: 0.14
  });
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x171b26, metalness: 0.65, roughness: 0.35 });
  const blueScarf = makeVinylMaterial(0x1866ee, { roughness: 0.65, sheen: 0.45 });
  const visorGlow = new THREE.MeshBasicMaterial({ color: 0x32f2ff });

  torsoGroup.add(makeSculptedTorso(goldArmor, blueScarf, darkMetal));
  // Pauldron shoulder domes
  for (const sx of [-1, 1]) {
    const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.062, 14, 12), goldArmor);
    pauldron.scale.set(1.0, 0.8, 0.95);
    pauldron.position.set(sx * 0.165, 0.345, 0.01);
    pauldron.castShadow = true;
    torsoGroup.add(pauldron);
  }

  // Helmet head
  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.122, 24, 20), goldArmor);
  helmet.scale.set(0.98, 1.04, 1.02);
  helmet.castShadow = true;
  headGroup.add(helmet);

  // Dark visor recess + glowing cyan dual visor slits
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

  // Sapphire cyan crest fin
  const crest = new THREE.Mesh(
    new THREE.ConeGeometry(0.034, 0.095, 6),
    new THREE.MeshPhysicalMaterial({
      color: 0x1e88ff,
      emissive: 0x0d55cc,
      emissiveIntensity: 0.45,
      roughness: 0.15,
      clearcoat: 1.0
    })
  );
  crest.scale.set(0.45, 1.0, 1.35);
  crest.position.set(0, 0.145, 0.01);
  headGroup.add(crest);

  return {
    sleeveMat: goldArmor,
    handMat: darkMetal,
    cuffMat: blueScarf,
    lids: []
  };
}

function buildCatDealer(headGroup, torsoGroup) {
  // Friendly stylized white cat croupier in waistcoat and crimson bow tie
  const whiteFur = makeVinylMaterial(0xf5f4f8, { sheen: 0.68, sheenColor: 0xffffff });
  const waistcoatMat = makeVinylMaterial(0x281622, { roughness: 0.62, sheen: 0.3 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: 0xf8f8fc, roughness: 0.55 });
  const bowMat = makeVinylMaterial(0xc42038, { roughness: 0.38, clearcoat: 0.25 });
  const pinkMat = new THREE.MeshStandardMaterial({ color: 0xf595b2, roughness: 0.55 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe2b34a, metalness: 0.8, roughness: 0.25 });

  torsoGroup.add(makeSculptedTorso(waistcoatMat, shirtMat, whiteFur));
  // Crisp white shirt V-front (smooth rounded bib flush on waistcoat) + crimson bow tie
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

  // Cat head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.120, 24, 20), whiteFur);
  head.scale.set(1.08, 0.94, 0.98);
  head.castShadow = true;
  headGroup.add(head);

  // Cute cat ears
  for (const sx of [-1, 1]) {
    const earGroup = new THREE.Group();
    earGroup.position.set(sx * 0.082, 0.095, 0);
    earGroup.rotation.z = -sx * 0.25;
    const outer = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.098, 16), whiteFur);
    outer.position.y = 0.042;
    outer.castShadow = true;
    const inner = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.068, 12), pinkMat);
    inner.position.set(0, 0.036, 0.014);
    earGroup.add(outer, inner);
    headGroup.add(earGroup);
  }

  // Cat cheeks & pink button nose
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

    const lid = makeEyelid(0xf5f4f8, 1.0);
    lid.position.copy(eye.position);
    lid.rotation.y = eye.rotation.y;
    headGroup.add(lid);
    lids.push(lid);
  }

  return {
    sleeveMat: shirtMat,
    handMat: whiteFur,
    cuffMat: waistcoatMat,
    lids
  };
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

    // Spine / torso pivot at seated hip height (y = 0.50 on chair cushion)
    this.spinePivot = new THREE.Group();
    this.spinePivot.position.set(0, 0.50, 0);
    this.root.add(this.spinePivot);

    this.torsoGroup = new THREE.Group();
    this.spinePivot.add(this.torsoGroup);

    // Head pivot nestled cleanly into neck/collar
    this.headPivot = new THREE.Group();
    this.headPivot.position.set(0, 0.485, 0.01);
    this.spinePivot.add(this.headPivot);

    this.headGroup = new THREE.Group();
    this.headPivot.add(this.headGroup);

    const rigInfo = BUILDERS[seatIndex](this.headGroup, this.torsoGroup);
    this.lids = rigInfo.lids || [];

    // Merge static meshes inside headGroup (excluding animated lids) and torsoGroup for low draw calls
    const primaryHeadMesh = this.headGroup.children[0];
    this.headGroup.traverse((o) => {
      if (o.isMesh && o !== primaryHeadMesh) o.castShadow = false;
    });
    mergeGroupByMaterial(this.headGroup, new Set(this.lids));
    mergeGroupByMaterial(this.torsoGroup);

    // Shoulder anchors inside torso
    this.leftShoulderLocal = new THREE.Vector3(0.165, 0.34, 0.01);
    this.rightShoulderLocal = new THREE.Vector3(-0.165, 0.34, 0.01);

    this.leftArm = makeArmRig(rigInfo.sleeveMat, rigInfo.handMat, rigInfo.cuffMat);
    this.rightArm = makeArmRig(rigInfo.sleeveMat, rigInfo.handMat, rigInfo.cuffMat);
    for (const arm of [this.leftArm, this.rightArm]) {
      arm.upperGroup.traverse((o) => { if (o.isMesh) o.castShadow = false; });
      arm.lowerGroup.traverse((o) => { if (o.isMesh) o.castShadow = false; });
    }
    mergeGroupByMaterial(this.leftArm.upperGroup);
    mergeGroupByMaterial(this.leftArm.lowerGroup);
    mergeGroupByMaterial(this.rightArm.upperGroup);
    mergeGroupByMaterial(this.rightArm.lowerGroup);

    // Arms live in root/world space positioned via IK each frame
    scene.add(this.root);
    scene.add(this.leftArm.upperGroup, this.leftArm.lowerGroup);
    scene.add(this.rightArm.upperGroup, this.rightArm.lowerGroup);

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

    // Default resting rail targets in seat local space (resting comfortably forward on rail)
    this.restLocalL = new THREE.Vector3(0.145, 0.838, 0.255);
    this.restLocalR = new THREE.Vector3(-0.145, 0.838, 0.255);
  }

  setHeadVisible(visible) {
    this.headGroup.visible = visible;
  }

  getHeadWorldPos(outVec) {
    this.root.updateMatrixWorld(true);
    return this.headPivot.getWorldPosition(outVec);
  }

  _updateArmIK(arm, shoulderWorld, targetWorld, poleWorld, outElbow, outWrist) {
    // Rail clearance guard: keep hand cleanly above rail top when crossing rail annulus
    const distFromTableCenter = Math.hypot(targetWorld.x, targetWorld.z);
    if (distFromTableCenter > 0.44 && distFromTableCenter < 0.74 && targetWorld.y < 0.838) {
      targetWorld.y = Math.max(targetWorld.y, 0.838);
    }

    solveTwoBoneIK(shoulderWorld, targetWorld, poleWorld, UPPER_LEN, LOWER_LEN, outElbow, outWrist);

    arm.upperGroup.position.copy(shoulderWorld);
    aimBoneY(arm.upperGroup, shoulderWorld, outElbow, poleWorld.clone().sub(shoulderWorld));

    arm.lowerGroup.position.copy(outElbow);
    aimBoneY(arm.lowerGroup, outElbow, outWrist, poleWorld.clone().sub(shoulderWorld));
  }

  update(simState, globalT) {
    const { activeEvent, progress, hand } = simState;
    const isDealer = Boolean(this.seat.isDealer);
    const s = this.seatIndex;
    const phaseOffset = s * 1.17;

    // 1. Idle life: breathing, blinking, subtle head tilt
    const breath = Math.sin(globalT * 2.1 + phaseOffset);
    this.spinePivot.position.y = 0.50 + breath * 0.004;

    // Periodic blink every ~3.4s
    const blinkCycle = (globalT + s * 0.73) % 3.6;
    const blink = blinkCycle < 0.14 ? Math.sin((blinkCycle / 0.14) * Math.PI) : 0;
    for (let i = 0; i < this.lids.length; i += 1) {
      this.lids[i].rotation.x = -1.42 + blink * 1.45;
    }

    // 2. Determine expressive posture, look target, and hand targets
    let leanForward = 0.02 + breath * 0.008;
    let headPitch = 0.04;
    let headYaw = Math.sin(globalT * 0.85 + phaseOffset) * 0.08;
    let headRoll = Math.sin(globalT * 0.65 + phaseOffset) * 0.04;

    // Default hands resting naturally on padded leather rail
    this._tmpTargetL.copy(this.restLocalL).applyAxisAngle(new THREE.Vector3(0, 1, 0), this.baseYaw).add(this.root.position);
    this._tmpTargetR.copy(this.restLocalR).applyAxisAngle(new THREE.Vector3(0, 1, 0), this.baseYaw).add(this.root.position);

    const isFolded = !isDealer && hand.folded[s] && activeEvent.type !== 'dealHole' && activeEvent.type !== 'shuffle' && activeEvent.type !== 'blind';

    if (isDealer) {
      if (activeEvent.type === 'shuffle') {
        leanForward = 0.16;
        headPitch = 0.24;
        const w = Math.sin(progress * Math.PI * 4) * 0.045;
        this._tmpTargetL.set(DECK_POSITION.x - 0.055, TABLE_Y + 0.04 + Math.abs(w) * 0.4, DECK_POSITION.z - 0.02);
        this._tmpTargetR.set(DECK_POSITION.x + 0.045, TABLE_Y + 0.04 + Math.abs(w) * 0.4, DECK_POSITION.z - 0.02);
      } else if (activeEvent.type === 'dealHole') {
        leanForward = 0.16;
        headPitch = 0.16;
        const targetSeat = SEAT_LAYOUT[activeEvent.seat];
        const aim = Math.sin(progress * Math.PI);
        const dirX = targetSeat.holePos.x - DECK_POSITION.x;
        const dirZ = targetSeat.holePos.z - DECK_POSITION.z;
        headYaw = Math.atan2(targetSeat.pos.x, targetSeat.pos.z) * 0.25;
        this._tmpTargetR.set(
          DECK_POSITION.x + dirX * aim * 0.35,
          TABLE_Y + 0.05 + aim * 0.03,
          DECK_POSITION.z + dirZ * aim * 0.35
        );
        this._tmpTargetL.set(-0.14, TABLE_Y + 0.085, -0.53);
      } else if (activeEvent.type === 'dealBoard' || activeEvent.type === 'collect') {
        leanForward = 0.22;
        headPitch = 0.22;
        const reach = Math.sin(progress * Math.PI);
        this._tmpTargetR.set(0.08 * (1 - reach), TABLE_Y + 0.06 + reach * 0.04, -0.30 + reach * 0.24);
      } else if (activeEvent.type === 'action' || activeEvent.type === 'blind') {
        // Dealer glances at acting player
        const actorPos = SEAT_LAYOUT[activeEvent.seat].pos;
        const angToActor = Math.atan2(actorPos.x - this.seat.pos.x, actorPos.z - this.seat.pos.z) - this.baseYaw;
        headYaw = Math.max(-0.55, Math.min(0.55, angToActor * 0.45));
      }
    } else {
      // Player animations
      if (activeEvent.type === 'peek' && !isFolded) {
        leanForward = 0.20;
        headPitch = 0.28 * Math.sin(progress * Math.PI);
        const pLift = Math.sin(progress * Math.PI);
        const hp = this.seat.holePos;
        this._tmpTargetL.set(hp.x, TABLE_Y + 0.035 + pLift * 0.025, hp.z);
        this._tmpTargetR.set(hp.x, TABLE_Y + 0.03 + pLift * 0.02, hp.z);
      } else if ((activeEvent.type === 'action' || activeEvent.type === 'blind') && activeEvent.seat === s) {
        const reach = Math.sin(progress * Math.PI);
        if (activeEvent.action === 'fold') {
          leanForward = 0.14;
          headPitch = 0.14;
          headYaw = Math.sin(progress * Math.PI * 2) * 0.22;
          const hp = this.seat.holePos;
          this._tmpTargetR.set(hp.x, TABLE_Y + 0.04, hp.z);
        } else if (activeEvent.action === 'check') {
          leanForward = 0.16;
          headPitch = 0.10;
          const tap = Math.abs(Math.sin(progress * Math.PI * 2));
          const hp = this.seat.holePos;
          this._tmpTargetR.set(hp.x * 0.85, TABLE_Y + 0.025 + tap * 0.035, hp.z * 0.85);
        } else {
          // Bet / Call / Raise / Blind / All-in: hand moves from stack to bet line!
          leanForward = 0.22;
          headPitch = 0.15;
          const sp = this.seat.stackPos;
          const bp = this.seat.betPos;
          const tMove = Math.min(1, progress * 1.4);
          this._tmpTargetR.set(
            sp.x + (bp.x - sp.x) * tMove,
            TABLE_Y + 0.035 + Math.sin(tMove * Math.PI) * 0.04,
            sp.z + (bp.z - sp.z) * tMove
          );
          if (reach < 0.2) this._tmpTargetR.y += 0.03;
        }
      } else if ((activeEvent.type === 'action' || activeEvent.type === 'blind') && activeEvent.seat !== s) {
        // Glance toward whoever is acting!
        const actor = SEAT_LAYOUT[activeEvent.seat];
        const worldAng = Math.atan2(actor.pos.x - this.seat.pos.x, actor.pos.z - this.seat.pos.z);
        let rel = worldAng - this.baseYaw;
        while (rel > Math.PI) rel -= Math.PI * 2;
        while (rel < -Math.PI) rel += Math.PI * 2;
        headYaw = Math.max(-0.55, Math.min(0.55, rel * 0.55));
      } else if (activeEvent.type === 'awardPot') {
        const isWinner = activeEvent.winners.includes(s);
        if (isWinner) {
          // Winner celebrates!
          const bounce = Math.abs(Math.sin(progress * Math.PI * 3));
          leanForward = -0.05;
          headPitch = -0.14;
          headRoll = Math.sin(progress * Math.PI * 4) * 0.12;
          this._tmpTargetL.set(0.24, 1.06 + bounce * 0.09, 0.08).applyAxisAngle(new THREE.Vector3(0, 1, 0), this.baseYaw).add(this.root.position);
          this._tmpTargetR.set(-0.24, 1.06 + bounce * 0.09, 0.08).applyAxisAngle(new THREE.Vector3(0, 1, 0), this.baseYaw).add(this.root.position);
        } else {
          // Losers shrug / shake head subtly
          headYaw = Math.sin(progress * Math.PI * 3) * 0.20;
          headPitch = 0.12;
        }
      } else if (isFolded) {
        leanForward = -0.06;
        headPitch = 0.08;
      }
    }

    this.spinePivot.rotation.set(leanForward, 0, 0);
    this.headPivot.rotation.set(headPitch, headYaw, headRoll);
    this.root.updateMatrixWorld(true);

    // Compute world-space shoulder sockets & solve two-bone IK for both arms
    this._tmpShoulderL.copy(this.leftShoulderLocal).applyMatrix4(this.spinePivot.matrixWorld);
    this._tmpShoulderR.copy(this.rightShoulderLocal).applyMatrix4(this.spinePivot.matrixWorld);

    // Relaxed natural downward-outward elbow poles beside the ribcage
    this._tmpPoleL.set(0.24, 0.69, -0.04).applyAxisAngle(new THREE.Vector3(0, 1, 0), this.baseYaw).add(this.root.position);
    this._tmpPoleR.set(-0.24, 0.69, -0.04).applyAxisAngle(new THREE.Vector3(0, 1, 0), this.baseYaw).add(this.root.position);

    this._updateArmIK(this.leftArm, this._tmpShoulderL, this._tmpTargetL, this._tmpPoleL, this._tmpElbowL, this._tmpWristL);
    this._updateArmIK(this.rightArm, this._tmpShoulderR, this._tmpTargetR, this._tmpPoleR, this._tmpElbowR, this._tmpWristR);
  }
}
