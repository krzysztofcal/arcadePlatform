import * as THREE from 'three';
import { TOP } from './props.js';

const spot = (stops) => {
  const c = document.createElement('canvas'), x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  c.width = c.height = 128;
  for (const [at, a] of stops) g.addColorStop(at, `rgba(255,255,255,${a})`);
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
};

/** a soft halo around every lamp shade; costs one small picture per lamp instead of a pass over the whole screen */
export function halos(scene, room) {
  const places = [], all = [], v = new THREE.Vector3();
  room.updateMatrixWorld(true);
  room.traverse((o) => {
    if (!o.isMesh || !o.userData.shade) return;
    const p = o.geometry.attributes.position;
    for (let i = 0; i < p.count; i += 1) {
      v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld);
      const near = places.find((q) => q.sum.clone().divideScalar(q.n).distanceTo(v) < 0.4);
      if (near) { near.sum.add(v); near.n += 1; } else places.push({ sum: v.clone(), n: 1 });
    }
  });
  const map = spot([[0, 0.5], [0.18, 0.26], [0.45, 0.07], [1, 0]]);
  for (const q of places) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color: new THREE.Color().setRGB(1, 0.62, 0.32), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    s.position.copy(q.sum.divideScalar(q.n)); s.position.multiplyScalar(0.9).setY(q.sum.y);
    s.scale.setScalar(1.15);
    scene.add(s);
    all.push(s);
  }
  return all;
}

const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), A = new THREE.Vector3(), B = new THREE.Vector3(), F = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
/** the soft dark place where a hand or a pile of chips touches the table */
export class Contact {
  constructor(scene, crowd, chips, gifts) {
    this.gifts = gifts;
    this.crowd = crowd; // people come and go
    this.chips = chips;
    const g = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    this.mesh = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ map: spot([[0, 0.85], [0.35, 0.62], [0.7, 0.18], [1, 0]]), color: 0x000000, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2 }), 72);
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 1;
    scene.add(this.mesh);
  }

  put(x, z, w, l, turn) { if (this.n < 72) this.mesh.setMatrixAt(this.n++, M.compose(A.set(x, TOP + 0.0004, z), Q.setFromAxisAngle(UP, turn), B.set(w, 1, l))); }

  update() {
    this.n = 0;
    for (const h of this.crowd.flatMap((p) => [p.palms.L, p.palms.R])) {
      const g = h.digits[2].pts[2]; // from the wrist to the tip of the middle finger
      F.copy(g).applyMatrix4(h.root.matrixWorld);
      if (F.y < TOP - 0.03) continue; // in the lap, or somebody on their feet
      const w = h.group.getWorldPosition(new THREE.Vector3()), high = Math.max(0, (w.y + F.y) / 2 - TOP - 0.02), k = Math.max(0, 1 - high / 0.11), dx = F.x - w.x, dz = F.z - w.z;
      if (k > 0.05) this.put(w.x + dx * 0.6, w.z + dz * 0.6, 0.15 * (0.5 + 0.5 * k), (Math.hypot(dx, dz) + 0.08) * (0.5 + 0.5 * k), Math.atan2(dx, dz));
    }
    for (const p of this.chips.piles.values()) if (p.amount > 0) this.put(p.at.x, p.at.z, 0.17, 0.17, 0);
    for (const g of this.gifts ? this.gifts.all : []) { const high = g.position.y - TOP, k = 1 - high / 0.08, w = g.userData.round * 2.7; if (k > 0.05) this.put(g.position.x, g.position.z, w * k, w * k, 0); }
    this.mesh.count = this.n;
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}
