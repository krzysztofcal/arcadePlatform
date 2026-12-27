import * as THREE from 'three';

const DEG = Math.PI / 180;
export const EYES = [-0.01, 1.34, 0.96];             // of the player on the chair
const SIDE = 74 * DEG, UP = 7 * DEG, DOWN = -50 * DEG, FLOOR = -76 * DEG; // how far the head turns; nothing below FLOOR may be in the picture: there is only the lap
const NEAR = 2.2;
const clamp = THREE.MathUtils.clamp, smooth = (x) => { const k = clamp(x, 0, 1); return k * k * (3 - 2 * k); };

/**
 * The picture as the player on the chair sees it. A finger turns the head within the limits of a neck, two fingers or the wheel look closer.
 * The eyes never leave the chair, so nobody sees their own body from outside or the space under the table.
 * `place` and `target` are set by the shots of the game; `begin` tells the game that the player looks around by themselves.
 */
export class Look {
  constructor(camera, canvas, begin) {
    this.camera = camera; this.canvas = canvas; this.begin = begin;
    this.place = new THREE.Vector3(); this.target = new THREE.Vector3(0, 0.8, 0);
    this.lean = new THREE.Vector3();                 // how far the own body has moved from its rest
    this.shut = false;                               // after the game there is nothing to look around for
    this.free = false; this.yaw = this.pitch = 0; this.goal = { yaw: 0, pitch: 0, zoom: 1 };
    this.fingers = new Map(); this.touched = 0;
    canvas.addEventListener('pointerdown', (e) => {
      this.fingers.set(e.pointerId, [e.clientX, e.clientY]);
      canvas.setPointerCapture?.(e.pointerId);
    });
    canvas.addEventListener('pointermove', (e) => {
      const old = this.fingers.get(e.pointerId);
      if (!old || this.shut) return;
      const before = this.apart(), n = this.fingers.size;
      this.fingers.set(e.pointerId, [e.clientX, e.clientY]);
      if (n > 1) { if (before > 0) this.closer(this.apart() / before); }
      const angle = camera.fov * DEG / camera.zoom / Math.max(1, canvas.clientHeight) / n; // the picture stays under the finger
      this.turn((e.clientX - old[0]) * angle, (e.clientY - old[1]) * angle);
    });
    for (const k of ['pointerup', 'pointercancel']) canvas.addEventListener(k, (e) => { this.fingers.delete(e.pointerId); });
    canvas.addEventListener('wheel', (e) => { e.preventDefault(); this.closer(Math.exp(-clamp(e.deltaY, -120, 120) * 0.0016)); }, { passive: false });
  }

  apart() { const [a, b] = [...this.fingers.values()]; return b ? Math.hypot(a[0] - b[0], a[1] - b[1]) : 0; }
  get active() { return this.fingers.size > 0 || performance.now() - this.touched < 700; }

  take() {
    this.touched = performance.now();
    if (this.free) return;
    const d = this.camera.getWorldDirection(new THREE.Vector3());
    this.yaw = this.goal.yaw = Math.atan2(-d.x, -d.z); this.pitch = this.goal.pitch = Math.asin(clamp(d.y, -1, 1));
    this.free = true;
    this.begin();
  }
  turn(x, y) {
    this.take();
    const low = Math.max(DOWN, FLOOR + (this.camera.fov / 2) * DEG);
    this.goal.yaw = clamp(this.goal.yaw + x, -SIDE, SIDE);
    this.goal.pitch = clamp(this.goal.pitch + y, low, UP);
  }
  closer(times) { if (this.shut) return; this.take(); this.goal.zoom = clamp(this.goal.zoom * times, 1, NEAR); }
  /** back to the shots of the game */
  release() { this.free = false; this.goal.zoom = 1; }

  /** `lean` moves the eyes together with the own body: whoever bends over the table does not look into their own collar */
  update(dt) {
    const c = this.camera, k = 1 - Math.exp(-dt * 16);
    if (Math.abs(c.zoom - this.goal.zoom) > 1e-4) { c.zoom += (this.goal.zoom - c.zoom) * k; c.updateProjectionMatrix(); }
    c.position.copy(this.place).add(this.lean);
    if (!this.free) { c.lookAt(this.target); return; }
    this.yaw += (this.goal.yaw - this.yaw) * k; this.pitch += (this.goal.pitch - this.pitch) * k;
    c.position.z -= 0.18 * smooth((-this.pitch / DEG - 17) / 20); // the head comes forward to look down
    const flat = Math.cos(this.pitch);
    this.target.set(-Math.sin(this.yaw) * flat, Math.sin(this.pitch), -Math.cos(this.yaw) * flat).add(c.position);
    c.lookAt(this.target);
  }
}
