import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * Merges static child Mesh geometries inside `rootGroup` grouped by material,
 * preserving world/local transforms relative to `rootGroup` while leaving any
 * objects in `excludeSet` (e.g. animated eyelids) untouched.
 */
export function mergeGroupByMaterial(rootGroup, excludeSet = null) {
  rootGroup.updateMatrixWorld(true);
  const invRoot = new THREE.Matrix4().copy(rootGroup.matrixWorld).invert();
  const buckets = new Map();
  const toRemove = [];

  rootGroup.traverse((obj) => {
    if (!obj.isMesh || obj === rootGroup) return;
    if (excludeSet && excludeSet.has(obj)) return;
    // Do not touch meshes inside an excluded parent
    let p = obj.parent;
    while (p && p !== rootGroup) {
      if (excludeSet && excludeSet.has(p)) return;
      p = p.parent;
    }

    const mat = Array.isArray(obj.material) ? null : obj.material;
    if (!mat) return;

    const relMatrix = new THREE.Matrix4().multiplyMatrices(invRoot, obj.matrixWorld);
    let g = obj.geometry.index ? obj.geometry.toNonIndexed() : obj.geometry.clone();
    g.applyMatrix4(relMatrix);

    // Normalize attributes so mergeGeometries never fails on mismatched uv/tangent attrs
    const needsUv = Boolean(mat.map || mat.bumpMap || mat.roughnessMap);
    for (const key of Object.keys(g.attributes)) {
      if (key !== 'position' && key !== 'normal' && !(needsUv && key === 'uv')) {
        g.deleteAttribute(key);
      }
    }
    if (needsUv && !g.attributes.uv) {
      const count = g.attributes.position.count;
      g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * 2), 2));
    }
    if (!g.attributes.normal) {
      g.computeVertexNormals();
    }

    const key = `${mat.uuid}|${obj.castShadow ? 1 : 0}|${obj.receiveShadow ? 1 : 0}`;
    if (!buckets.has(key)) {
      buckets.set(key, { mat, castShadow: obj.castShadow, receiveShadow: obj.receiveShadow, geoms: [] });
    }
    buckets.get(key).geoms.push(g);
    toRemove.push(obj);
  });

  for (let i = 0; i < toRemove.length; i += 1) {
    const m = toRemove[i];
    if (m.parent) m.parent.remove(m);
    m.geometry.dispose();
  }

  for (const bucket of buckets.values()) {
    const merged = mergeGeometries(bucket.geoms, false);
    for (let i = 0; i < bucket.geoms.length; i += 1) bucket.geoms[i].dispose();
    if (!merged) continue;
    const mesh = new THREE.Mesh(merged, bucket.mat);
    mesh.castShadow = bucket.castShadow;
    mesh.receiveShadow = bucket.receiveShadow;
    rootGroup.add(mesh);
  }
}
