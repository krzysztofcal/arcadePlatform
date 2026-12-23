import * as THREE from 'three';

const _dir = new THREE.Vector3();
const _pole = new THREE.Vector3();
const _perp = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);
const _lookMat = new THREE.Matrix4();

/**
 * Analytical 2-bone IK solver.
 * Computes exact world-space elbow position given shoulder, target, pole hint, and bone lengths.
 */
export function solveTwoBoneIK(shoulderWorld, targetWorld, poleHintWorld, lenUpper, lenLower, outElbow, outWrist) {
  _dir.subVectors(targetWorld, shoulderWorld);
  let dist = _dir.length();
  const minDist = Math.abs(lenUpper - lenLower) + 0.015;
  const maxDist = (lenUpper + lenLower) - 0.008;

  if (dist < 1e-5) {
    _dir.set(0, -1, 0);
    dist = minDist;
  } else {
    _dir.divideScalar(dist);
  }

  const clampedDist = Math.max(minDist, Math.min(maxDist, dist));
  outWrist.copy(shoulderWorld).addScaledVector(_dir, clampedDist);

  // Law of cosines for angle at shoulder
  const cosAngle = Math.max(
    -1,
    Math.min(1, (lenUpper * lenUpper + clampedDist * clampedDist - lenLower * lenLower) / (2 * lenUpper * clampedDist))
  );
  const sinAngle = Math.sqrt(Math.max(0, 1 - cosAngle * cosAngle));

  // Orthonormalize pole direction perpendicular to _dir
  _pole.subVectors(poleHintWorld, shoulderWorld);
  _pole.addScaledVector(_dir, -_pole.dot(_dir));
  if (_pole.lengthSq() < 1e-6) {
    _pole.set(0, 1, 0).addScaledVector(_dir, -_dir.y);
    if (_pole.lengthSq() < 1e-6) _pole.set(1, 0, 0);
  }
  _pole.normalize();

  outElbow.copy(shoulderWorld)
    .addScaledVector(_dir, lenUpper * cosAngle)
    .addScaledVector(_pole, lenUpper * sinAngle);
}

/**
 * Orients a bone mesh whose local +Y axis points from startWorld to endWorld.
 */
export function aimBoneY(object3D, startWorld, endWorld, poleDirWorld) {
  _dir.subVectors(endWorld, startWorld);
  const len = _dir.length();
  if (len < 1e-5) return;
  _dir.divideScalar(len);

  // Build orthonormal basis where Y = _dir
  _perp.crossVectors(poleDirWorld || _up, _dir);
  if (_perp.lengthSq() < 1e-6) {
    _perp.set(1, 0, 0).cross(_dir);
  }
  _perp.normalize();
  const zAxis = new THREE.Vector3().crossVectors(_perp, _dir).normalize();

  _lookMat.makeBasis(_perp, _dir, zAxis);
  object3D.quaternion.setFromRotationMatrix(_lookMat);
}
