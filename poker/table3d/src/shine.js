import * as THREE from 'three';
import { TOP } from './props.js';
import { tween, ease } from './tween.js';

const W = 0.0635, H = 0.0889, WIDE = 1.6, TALL = 1.43, GOLD = new THREE.Color(1.7, 0.6, 0.05), SPARK = new THREE.Color(2.6, 0.95, 0.08);
/** golden edge with a soft light around it, the middle stays free so that the card is readable */
function edge() {
  const c = document.createElement('canvas'), x = c.getContext('2d'), w = 192, h = 256;
  c.width = w; c.height = h;
  const cw = w / WIDE, ch = h / TALL, l = (w - cw) / 2, t = (h - ch) / 2, r = cw * 0.07;
  x.strokeStyle = '#fff';
  for (const [wide, a] of [[40, 0.08], [30, 0.1], [21, 0.16]]) { x.globalAlpha = a; x.lineWidth = wide; x.beginPath(); x.roundRect(l, t, cw, ch, r); x.stroke(); }
  // nothing of the light may lie on the picture of the card
  x.globalAlpha = 1; x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.roundRect(l + 2, t + 2, cw - 4, ch - 4, r); x.fill();
  x.globalCompositeOperation = 'source-over'; x.lineWidth = 9; x.beginPath(); x.roundRect(l, t, cw, ch, r); x.stroke();
  const map = new THREE.CanvasTexture(c);
  map.anisotropy = 8; // seen from far and flat the light must not run over the card
  return map;
}

const MANY = 84;
/** marks the cards that make a hand and lets a few golden sparks fly after a big win */
export class Shine {
  constructor(scene) {
    const g = new THREE.PlaneGeometry(W * WIDE, H * TALL).rotateX(-Math.PI / 2), map = edge();
    this.marks = Array.from({ length: 7 }, () => {
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map, color: GOLD, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
      m.renderOrder = 2; m.visible = false; scene.add(m);
      return m;
    });
    this.own = [];
    this.won = null;
    this.level = new Map(); // card -> how much its edge shines
    const p = new THREE.BufferGeometry();
    p.setAttribute('position', new THREE.BufferAttribute(new Float32Array(MANY * 3), 3));
    p.setAttribute('color', new THREE.BufferAttribute(new Float32Array(MANY * 4), 4));
    const dot = document.createElement('canvas'), x = dot.getContext('2d'); dot.width = dot.height = 32;
    const s = x.createRadialGradient(16, 16, 0, 16, 16, 16); s.addColorStop(0, '#fff'); s.addColorStop(0.35, 'rgba(255,255,255,.7)'); s.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = s; x.fillRect(0, 0, 32, 32);
    this.sparks = new THREE.Points(p, new THREE.PointsMaterial({ map: new THREE.CanvasTexture(dot), size: 0.02, vertexColors: true, transparent: true, depthWrite: false }));
    this.sparks.frustumCulled = false; this.sparks.visible = false; this.sparks.renderOrder = 3;
    scene.add(this.sparks);
    this.flight = 0;
  }

  /** best hand of the player at the bottom while the game goes on */
  best(codes) { this.own = codes || []; }
  /** cards that won at the reveal; null when the next hand begins */
  winning(codes) { this.won = codes; }

  /** open: the cards whose faces everybody can see */
  tick(dt, open) {
    const want = new Set(this.won || this.own), cards = open.filter((c) => want.has(c.code));
    for (const c of cards) if (!this.level.has(c)) this.level.set(c, 0);
    let i = 0;
    for (const [c, l] of this.level) {
      const to = cards.includes(c) ? 1 : 0, now = l + Math.sign(to - l) * Math.min(Math.abs(to - l), dt / 0.3), m = this.marks[i];
      if ((!to && now <= 0) || !open.includes(c) || !m) { this.level.delete(c); continue; }
      this.level.set(c, now);
      m.visible = true; m.material.opacity = now;
      m.position.copy(c.position).y += 0.0008;
      m.rotation.y = c.rotation.y;
      i += 1;
    }
    for (; i < this.marks.length; i += 1) this.marks[i].visible = false;
  }

  /** at: place on the table; much: 0..1 */
  burst(at, much = 1) {
    const flight = this.flight += 1, n = Math.round(MANY * (0.45 + 0.55 * much)), pos = this.sparks.geometry.attributes.position, col = this.sparks.geometry.attributes.color;
    const all = Array.from({ length: n }, () => { const a = Math.random() * Math.PI * 2, v = 0.12 + Math.random() * 0.34; return { x: Math.cos(a) * v, z: Math.sin(a) * v, y: 0.55 + Math.random() * 0.75, late: Math.random() * 0.35, glow: 0.5 + Math.random() * 1.6, beat: 9 + Math.random() * 14 }; });
    this.sparks.geometry.setDrawRange(0, n);
    this.sparks.visible = true;
    return tween(1.9, (k) => {
      if (flight !== this.flight) return;
      all.forEach((s, i) => {
        const t = Math.max(0, k * 1.9 - s.late), y = Math.max(0.004, s.y * t - 1.05 * t * t), l = t > 0 ? s.glow * Math.max(0, 1 - k) * (0.65 + 0.35 * Math.sin(t * s.beat)) : 0;
        pos.setXYZ(i, at.x + s.x * t, TOP + y, at.z + s.z * t);
        col.setXYZW(i, SPARK.r, SPARK.g, SPARK.b, Math.min(1, l));
      });
      pos.needsUpdate = true; col.needsUpdate = true;
      if (k >= 1) this.sparks.visible = false;
    }, ease.line);
  }
}
