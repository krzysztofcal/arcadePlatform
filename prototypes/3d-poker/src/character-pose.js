import * as THREE from 'three';
import { SEAT_LAYOUT, DECK_POSITION, TABLE_Y } from './table.js';

const _yAxis = new THREE.Vector3(0, 1, 0);
const _tmpVec = new THREE.Vector3();

// Small per-seat resting hand variations so players look natural and alive, never robotic clones
const SEAT_REST_VARIATION = [
  { lx: 0.0, ly: 0.008, lz: 0.0, rx: 0.0, ry: 0.008, rz: 0.0 },
  { lx: 0.014, ly: 0.006, lz: -0.014, rx: -0.012, ry: 0.009, rz: 0.010 },
  { lx: -0.010, ly: 0.009, lz: 0.012, rx: 0.016, ry: 0.006, rz: -0.012 },
  { lx: 0.018, ly: 0.007, lz: 0.006, rx: -0.014, ry: 0.008, rz: 0.014 },
  { lx: -0.014, ly: 0.008, lz: -0.008, rx: 0.010, ry: 0.007, rz: -0.014 },
  { lx: 0.024, ly: 0.008, lz: -0.018, rx: -0.024, ry: 0.008, rz: -0.018 }
];

function toWorldSeat(localVec, baseYaw, rootPos, outVec) {
  return outVec.copy(localVec).applyAxisAngle(_yAxis, baseYaw).add(rootPos);
}

/**
 * Shared state holder for character pose calculation (reused per frame without allocations).
 */
export function createPoseState(restLocalL, restLocalR) {
  return {
    restLocalL: restLocalL.clone(),
    restLocalR: restLocalR.clone(),
    breath: 0,
    blink: 0,
    leanForward: 0,
    headPitch: 0,
    headYaw: 0,
    headRoll: 0,
    isFolded: false,
    gestureL: 'rest',
    gestureR: 'rest',
    heroPeekSlide: 0,
    heroPeekBend: 0,
    targetL: new THREE.Vector3(),
    targetR: new THREE.Vector3(),
    handFwdL: new THREE.Vector3(),
    handFwdR: new THREE.Vector3(),
    poleL: new THREE.Vector3(),
    poleR: new THREE.Vector3()
  };
}

/**
 * Shared character event pose solver used by both CharacterRig and SculptedCharacter.
 * Computes breathing, blinking, torso lean, head angles, world hand targets, poles, and gestures.
 */
export function computeCharacterPose(seatIndex, seat, baseYaw, rootPos, simState, globalT, heroPeekInfo, out) {
  const { activeEvent, progress, hand } = simState;
  const isDealer = Boolean(seat.isDealer);
  const s = seatIndex;
  const phaseOffset = s * 1.17;
  const v = SEAT_REST_VARIATION[s] || SEAT_REST_VARIATION[0];

  const breath = Math.sin(globalT * 2.1 + phaseOffset);
  const blinkCycle = (globalT + s * 0.73) % 3.6;
  const blink = blinkCycle < 0.14 ? Math.sin((blinkCycle / 0.14) * Math.PI) : 0;

  let leanForward = 0.04 + breath * 0.008;
  let headPitch = 0.04;
  let headYaw = Math.sin(globalT * 0.85 + phaseOffset) * 0.08;
  let headRoll = Math.sin(globalT * 0.65 + phaseOffset) * 0.04;
  let gestureL = 'rest';
  let gestureR = 'rest';
  let heroPeekSlide = 0;
  let heroPeekBend = 0;

  // Apply subtle natural asymmetric hand offsets around each character's rest felt spot
  _tmpVec.set(out.restLocalL.x + v.lx, out.restLocalL.y + v.ly, out.restLocalL.z + v.lz);
  toWorldSeat(_tmpVec, baseYaw, rootPos, out.targetL);
  _tmpVec.set(out.restLocalR.x + v.rx, out.restLocalR.y + v.ry, out.restLocalR.z + v.rz);
  toWorldSeat(_tmpVec, baseYaw, rootPos, out.targetR);

  toWorldSeat(_tmpVec.set(0.145 + v.lx * 1.3, 0.754, 0.54 + v.lz), baseYaw, rootPos, out.handFwdL);
  toWorldSeat(_tmpVec.set(-0.145 + v.rx * 1.3, 0.754, 0.54 + v.rz), baseYaw, rootPos, out.handFwdR);

  const isFolded =
    !isDealer &&
    hand.folded[s] &&
    activeEvent.type !== 'dealHole' &&
    activeEvent.type !== 'shuffle' &&
    activeEvent.type !== 'blind';

  if (isDealer) {
    // At idle rest, Cat dealer frames outside the chip tray (±0.16) & deck (-0.27) on felt
    if (activeEvent.type !== 'shuffle' && activeEvent.type !== 'dealHole' && activeEvent.type !== 'dealBoard' && activeEvent.type !== 'collect') {
      out.targetL.set(0.285, TABLE_Y + 0.028, DECK_POSITION.z - 0.12);
      out.targetR.set(-0.425, TABLE_Y + 0.028, DECK_POSITION.z - 0.09);
      out.handFwdL.set(0.275, TABLE_Y + 0.015, DECK_POSITION.z + 0.03);
      out.handFwdR.set(-0.405, TABLE_Y + 0.015, DECK_POSITION.z + 0.04);
    }

    if (activeEvent.type === 'shuffle') {
      leanForward = 0.16;
      headPitch = 0.24;
      gestureL = 'peek';
      gestureR = 'peek';
      const w = Math.sin(progress * Math.PI * 4) * 0.024;
      out.targetL.set(DECK_POSITION.x + 0.052, TABLE_Y + 0.072 + Math.abs(w) * 0.45, DECK_POSITION.z + 0.015);
      out.targetR.set(DECK_POSITION.x - 0.052, TABLE_Y + 0.072 + Math.abs(w) * 0.45, DECK_POSITION.z + 0.015);
      out.handFwdL.set(DECK_POSITION.x, TABLE_Y + 0.036, DECK_POSITION.z + 0.06);
      out.handFwdR.set(DECK_POSITION.x, TABLE_Y + 0.036, DECK_POSITION.z + 0.06);
    } else if (activeEvent.type === 'dealHole') {
      leanForward = 0.16;
      headPitch = 0.16;
      gestureL = 'peek';
      gestureR = 'bet';
      const targetSeat = SEAT_LAYOUT[activeEvent.seat];
      const aim = Math.sin(progress * Math.PI);
      const dirX = targetSeat.holePos.x - DECK_POSITION.x;
      const dirZ = targetSeat.holePos.z - DECK_POSITION.z;
      const worldAng = Math.atan2(targetSeat.pos.x - seat.pos.x, targetSeat.pos.z - seat.pos.z);
      let rel = worldAng - baseYaw;
      while (rel > Math.PI) rel -= Math.PI * 2;
      while (rel < -Math.PI) rel += Math.PI * 2;
      headYaw = Math.max(-0.55, Math.min(0.55, rel * 0.55));
      // Left paw rests lightly steadying deck; right paw slides the dealt card along the arc
      out.targetL.set(DECK_POSITION.x + 0.072, TABLE_Y + 0.042, DECK_POSITION.z - 0.04);
      out.handFwdL.set(DECK_POSITION.x, TABLE_Y + 0.025, DECK_POSITION.z + 0.02);
      out.targetR.set(
        DECK_POSITION.x + dirX * aim * 0.28,
        TABLE_Y + 0.048 + aim * 0.028,
        DECK_POSITION.z + dirZ * aim * 0.28
      );
      out.handFwdR.copy(targetSeat.holePos);
    } else if (activeEvent.type === 'dealBoard' || activeEvent.type === 'collect') {
      leanForward = 0.20;
      headPitch = 0.22;
      gestureL = 'peek';
      gestureR = 'bet';
      const reach = Math.sin(progress * Math.PI);
      out.targetL.set(DECK_POSITION.x + 0.072, TABLE_Y + 0.042, DECK_POSITION.z - 0.04);
      out.handFwdL.set(DECK_POSITION.x, TABLE_Y + 0.025, DECK_POSITION.z + 0.02);
      out.targetR.set(-0.08 * (1 - reach), TABLE_Y + 0.05 + reach * 0.04, -0.34 + reach * 0.22);
      out.handFwdR.set(0, TABLE_Y, 0.03);
    } else if (activeEvent.type === 'action' || activeEvent.type === 'blind') {
      const actorPos = SEAT_LAYOUT[activeEvent.seat].pos;
      const angToActor = Math.atan2(actorPos.x - seat.pos.x, actorPos.z - seat.pos.z);
      let rel = angToActor - baseYaw;
      while (rel > Math.PI) rel -= Math.PI * 2;
      while (rel < -Math.PI) rel += Math.PI * 2;
      headYaw = Math.max(-0.62, Math.min(0.62, rel * 0.58));
      headPitch = 0.08;
    }
  } else if (s === 0 && heroPeekInfo && heroPeekInfo.active) {
    heroPeekSlide = heroPeekInfo.slide;
    heroPeekBend = heroPeekInfo.bend;
    gestureR = 'heroPeek';
    leanForward = 0.16 * heroPeekBend;
    headPitch = 0.24 * heroPeekBend;
    toWorldSeat(_tmpVec.set(0.22, 0.758, 0.42), baseYaw, rootPos, out.targetL);
    toWorldSeat(_tmpVec.set(0.22, 0.752, 0.54), baseYaw, rootPos, out.handFwdL);

    const wx = 0.140 + (0.064 - 0.140) * heroPeekSlide - 0.002 * heroPeekBend;
    const wy = TABLE_Y + 0.015 + 0.032 * heroPeekBend;
    const wz = 0.452 - 0.004 * heroPeekSlide - 0.014 * heroPeekBend;
    out.targetR.set(wx, wy, wz);
    out.handFwdR.set(0.024, TABLE_Y + 0.012 + 0.042 * heroPeekBend, 0.390 - 0.008 * heroPeekBend);
  } else if (activeEvent.type === 'peek' && !isFolded) {
    leanForward = 0.18;
    headPitch = 0.28 * Math.sin(progress * Math.PI);
    gestureL = 'peek';
    gestureR = 'peek';
    const pLift = Math.sin(progress * Math.PI);
    const hp = seat.holePos;
    out.targetL.set(hp.x + 0.06, TABLE_Y + 0.026 + pLift * 0.022, hp.z + 0.04);
    out.targetR.set(hp.x - 0.06, TABLE_Y + 0.026 + pLift * 0.022, hp.z + 0.04);
    out.handFwdL.set(hp.x, TABLE_Y, hp.z - 0.05);
    out.handFwdR.set(hp.x, TABLE_Y, hp.z - 0.05);
  } else if ((activeEvent.type === 'action' || activeEvent.type === 'blind') && activeEvent.seat === s) {
    if (activeEvent.action === 'fold') {
      leanForward = 0.14;
      headPitch = 0.14;
      headYaw = Math.sin(progress * Math.PI * 2) * 0.22;
      gestureR = 'fold';
      out.targetR.copy(seat.holePos).setY(TABLE_Y + 0.028);
      out.handFwdR.set(0, TABLE_Y, 0);
    } else if (activeEvent.action === 'check') {
      leanForward = 0.16;
      headPitch = 0.10;
      gestureR = 'check';
      const tap = Math.abs(Math.sin(progress * Math.PI * 2));
      out.targetR.set(seat.holePos.x * 0.92, TABLE_Y + 0.022 + tap * 0.028, seat.holePos.z * 0.92);
    } else {
      leanForward = 0.20;
      headPitch = 0.15;
      gestureR = 'bet';
      const sp = seat.stackPos;
      const bp = seat.betPos;
      const tMove = Math.min(1, progress * 1.4);
      out.targetR.set(
        sp.x + (bp.x - sp.x) * tMove,
        TABLE_Y + 0.032 + Math.sin(tMove * Math.PI) * 0.035,
        sp.z + (bp.z - sp.z) * tMove
      );
      out.handFwdR.set(0, TABLE_Y, 0);
    }
  } else if ((activeEvent.type === 'action' || activeEvent.type === 'blind') && activeEvent.seat !== s) {
    const actor = SEAT_LAYOUT[activeEvent.seat];
    const worldAng = Math.atan2(actor.pos.x - seat.pos.x, actor.pos.z - seat.pos.z);
    let rel = worldAng - baseYaw;
    while (rel > Math.PI) rel -= Math.PI * 2;
    while (rel < -Math.PI) rel += Math.PI * 2;
    headYaw = Math.max(-0.65, Math.min(0.65, rel * 0.62));
    headPitch = 0.06;
  } else if (activeEvent.type === 'awardPot') {
    const isWinner = activeEvent.winners.includes(s);
    if (isWinner) {
      const bounce = Math.abs(Math.sin(progress * Math.PI * 3));
      leanForward = -0.05;
      headPitch = -0.14;
      headRoll = Math.sin(progress * Math.PI * 4) * 0.12;
      gestureL = 'celebrate';
      gestureR = 'celebrate';
      toWorldSeat(_tmpVec.set(0.24, 1.06 + bounce * 0.09, 0.10), baseYaw, rootPos, out.targetL);
      toWorldSeat(_tmpVec.set(-0.24, 1.06 + bounce * 0.09, 0.10), baseYaw, rootPos, out.targetR);
      toWorldSeat(_tmpVec.set(0.24, 1.15, 0.25), baseYaw, rootPos, out.handFwdL);
      toWorldSeat(_tmpVec.set(-0.24, 1.15, 0.25), baseYaw, rootPos, out.handFwdR);
    } else {
      headYaw = Math.sin(progress * Math.PI * 3) * 0.20;
      headPitch = 0.12;
    }
  } else if (isFolded) {
    leanForward = -0.05;
    headPitch = 0.08;
  }

  toWorldSeat(_tmpVec.set(0.24, 0.87, 0.16), baseYaw, rootPos, out.poleL);
  toWorldSeat(_tmpVec.set(-0.24, 0.87, 0.16), baseYaw, rootPos, out.poleR);

  out.breath = breath;
  out.blink = blink;
  out.leanForward = leanForward;
  out.headPitch = headPitch;
  out.headYaw = headYaw;
  out.headRoll = headRoll;
  out.isFolded = isFolded;
  out.gestureL = gestureL;
  out.gestureR = gestureR;
  out.heroPeekSlide = heroPeekSlide;
  out.heroPeekBend = heroPeekBend;
  return out;
}
