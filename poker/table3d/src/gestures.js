import * as THREE from 'three';
import { tween, wait, ease } from './tween.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const FIST = { curl: [70, 74, 77, 78], spread: 0 };
const OPEN = { curl: [8, 9, 11, 14], thumb: 4, spread: 0.7 };
const SOFT = { curl: [14, 17, 21, 26], thumb: 6, spread: 0.35 };

/** a small tumbler, made once for everybody who raises one */
let tumbler = null;
function glass() {
  if (!tumbler) {
    const turned = (points, m) => new THREE.Mesh(new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), 32), new THREE.MeshStandardMaterial(m));
    tumbler = new THREE.Group();
    tumbler.add(
      turned([[0, 0.002], [0.029, 0.002], [0.031, 0.008], [0.0325, 0.033], [0, 0.033]], { color: new THREE.Color().setRGB(0.55, 0.2, 0.03), roughness: 0.1, transparent: true, opacity: 0.86 }),
      turned([[0, 0], [0.031, 0], [0.033, 0.004], [0.0365, 0.08], [0.0345, 0.08], [0.0325, 0.01]], { color: 0xffffff, roughness: 0.04, metalness: 0.1, envMapIntensity: 2.2, transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false })
    );
  }
  return tumbler.clone();
}

/**
 * One movement of a person, kept apart from the game: as soon as the game needs a hand, that hand leaves the gesture.
 * All places are measured from the shoulder and the head, so they fit everybody.
 */
export class Move {
  constructor(p, sides) { this.p = p; this.sides = sides; this.tokens = {}; for (const s of sides) this.tokens[s] = p.hands[s].token; }

  mine(s) { return this.p.hands[s].token === this.tokens[s]; }
  get on() { return this.sides.every((s) => this.mine(s)); }

  /** poses for one or two hands at the same time; false when the game took one of them */
  async to(poses, seconds, lift = 0, curve = ease.io) {
    if (!this.on) return false;
    // out of the lap a hand goes over the padded edge, never through it
    const low = Object.keys(poses).filter((s) => this.p.resting(s) && poses[s].at.z > -0.75);
    if (low.length && !await this.to(Object.fromEntries(low.map((s) => [s, { ...this.p.edge(s), pace: 24 }])), 0.3, 0, ease.in)) return false;
    const all = Object.entries(poses).map(([s, pose]) => { const done = this.p.hand(s, pose, seconds, lift, curve); this.tokens[s] = this.p.hands[s].token; return done; });
    return (await Promise.all(all)).every(Boolean);
  }

  async hold(seconds) { await wait(seconds); return this.on; }

  home(seconds = 0.6) { for (const s of this.sides) if (this.mine(s)) this.p.goHome(s, seconds); }
}

const sign = (s) => (s === 'L' ? 1 : -1);
const from = (p, s) => p.rootPos(p.bones['upper' + s], V(0, 0, 0));
/** a pose at a distance from the shoulder: `out` to the side of that hand, `up`, `on` towards the table; fingers point along `way` */
export const pose = (p, s, [out, up, on], way, extra) => {
  const at = from(p, s).add(V(out * sign(s), up, on));
  return { at, aim: at.clone().add(V(way[0] * sign(s), way[1], way[2]).normalize().multiplyScalar(0.14)), tip: 0, pace: 17, ...extra, roll: (extra.roll || 0) * sign(s) };
};

const MOVES = {
  async wave(p, me) {
    const m = new Move(p, ['R']), at = me ? [-0.07, -0.01, 0.42] : [0.09, 0.03, 0.27], side = (k) => ({ R: pose(p, 'R', [at[0] + k * 0.035, at[1], at[2]], [k * 0.42, 1, 0.16], { ...OPEN, tip: 82 }) });
    if (await m.to(side(0), 0.5, 0.02)) for (const k of [0.9, -0.7, 0.9, -0.7, 0]) if (!await m.to(side(k), 0.19)) break;
    m.home();
  },
  async thumb(p, me) {
    const m = new Move(p, ['R']), at = me ? [-0.05, -0.13, 0.44] : [0.0, -0.08, 0.33], up = (y) => ({ R: pose(p, 'R', [at[0], at[1] + y, at[2]], [-0.3, 0.5, 1], { ...FIST, spread: 2.3, thumb: -34, roll: 84 }) });
    if (await m.to(up(0), 0.5, 0.02) && await m.to(up(0.025), 0.14) && await m.to(up(0), 0.18)) await m.hold(0.9);
    m.home();
  },
  async clap(p, me, { clap }) {
    const m = new Move(p, ['L', 'R']), c = from(p, 'L').x + from(p, 'R').x, y = me ? -0.16 : -0.11, z = me ? 0.4 : 0.29;
    const both = (gap) => Object.fromEntries(['L', 'R'].map((s) => {
      const q = pose(p, s, [0, y + (s === 'L' ? -0.012 : 0.012), z], [-0.1, 0.62, 0.8], { curl: [4, 5, 6, 8], thumb: 4, spread: 0.1, roll: 90, pace: 60 }), x = c / 2 + sign(s) * gap - q.at.x;
      q.at.x += x; q.aim.x += x;
      return [s, q];
    }));
    if (await m.to(both(0.085), 0.5, 0.02)) for (let i = 0; i < 6; i += 1) { if (!await m.to(both(0.019), 0.11, 0, ease.in)) break; clap(); if (!await m.to(both(0.07), 0.15, 0, ease.out)) break; }
    m.home();
  },
  async chin(p, me, sounds) {
    if (me) return MOVES.drum(p, me, sounds);
    const m = new Move(p, ['R']), h = p.rootPos(p.bones.head, V(0, 0, 0)), at = V(h.x - 0.035, h.y + p.chin, h.z + 0.135);
    if (await m.to({ R: { at, aim: at.clone().add(V(0.05, 0.13, -0.02)), tip: -78, roll: -14, curl: [44, 62, 68, 72], thumb: 14, spread: 0, pace: 13 } }, 0.65, 0.01)) await m.hold(1.8);
    m.home(0.7);
  },
  async point(p, me) {
    const m = new Move(p, ['R']), at = me ? [-0.05, -0.12, 0.44] : [0.0, -0.06, 0.32], to = (k) => ({ R: pose(p, 'R', [at[0], at[1] + k * 0.02, at[2] + k * 0.03], [-0.12, 0.16 + k * 0.1, 1], { curl: [5, 70, 75, 78], thumb: 20, spread: 0, roll: 40 }) });
    if (await m.to(to(0), 0.5, 0.02)) for (const k of [1, 0, 1, 0]) if (!await m.to(to(k), 0.17)) break;
    if (m.on) await m.hold(0.4);
    m.home();
  },
  async shrug(p, me) {
    const m = new Move(p, ['L', 'R']), at = me ? [-0.03, -0.15, 0.4] : [0.1, -0.13, 0.26], both = (k) => Object.fromEntries(['L', 'R'].map((s) => [s, pose(p, s, [at[0], at[1] + k * 0.03, at[2]], [0.45, 0.3, 1], { ...SOFT, spread: 0.6, roll: 150 })]));
    if (await m.to(both(0), 0.5, 0.01)) { tween(0.25, (k) => { p.shoulders = k; }); if (await m.to(both(1), 0.25)) await m.hold(0.7); tween(0.35, (k) => { p.shoulders = 1 - k; }); }
    m.home();
  },
  async heart(p, me) {
    if (me) return MOVES.thumb(p, me);
    const m = new Move(p, ['R']), at = from(p, 'R');
    at.set((at.x + from(p, 'L').x) / 2 - 0.035, at.y - 0.14, at.z + 0.2);
    if (await m.to({ R: { at, aim: at.clone().add(V(0.13, 0.05, -0.015)), tip: -88, roll: 0, ...SOFT, spread: 0.15, pace: 14 } }, 0.55, 0)) await m.hold(1.1);
    m.home();
  },
  async offer(p, me) {
    const m = new Move(p, ['R']), at = me ? [-0.06, -0.15, 0.43] : [0.03, -0.12, 0.31];
    if (await m.to({ R: pose(p, 'R', at, [-0.05, 0.14, 1], { ...SOFT, roll: 150 }) }, 0.55, 0.02)) await m.hold(0.9);
    m.home();
  },
  async toast(p, me) {
    const m = new Move(p, ['R']), hand = p.palms.R, cup = glass(), low = me ? [-0.05, -0.15, 0.42] : [0.02, -0.12, 0.28];
    // the glass stands upright whatever the hand does
    const world = new THREE.Quaternion();
    cup.userData.gone = false;
    p.root.add(cup);
    p.keep = () => {
      if (!m.on) { drop(); return; }
      cup.position.copy(V(0.004, 0.088, -0.043)).applyQuaternion(hand.group.quaternion).add(hand.group.position);
      cup.quaternion.copy(world); cup.position.y -= 0.022;
    };
    const drop = () => { cup.removeFromParent(); p.keep = null; };
    const at = (k) => ({ R: pose(p, 'R', [low[0], low[1] + k * 0.13, low[2] + k * 0.03], [-0.42, 0.12, 1], { curl: [44, 46, 48, 52], thumb: 30, spread: 0.1, roll: 84 }) });
    if (await m.to(at(0), 0.55, 0.02) && await m.to(at(1), 0.4)) await m.hold(0.9);
    if (m.on) await m.to(at(0), 0.35);
    if (m.on) { p.goHome('R', 0.6); m.tokens.R = p.hands.R.token; await wait(0.55); }
    drop();
  },
  async drum(p, me, { tap }) {
    const m = new Move(p, ['R']), d = p.desk.R, fingers = (k) => ({ R: { ...p.copy(d), tip: 0, curl: d.curl.map((c, i) => c - (i === k ? 26 : 0)), pace: 34 } });
    if (await m.to(fingers(-1), 0.4, 0.02)) outer: for (let n = 0; n < 3; n += 1) { for (const k of [3, 2, 1, 0]) { if (!await m.to(fingers(k), 0.055)) break outer; tap(); } if (!await m.to(fingers(-1), 0.2)) break; }
    m.home();
  }
};

// head: how often it shakes (yaw) or nods (pitch)
const FACE = {
  hello: ['wave', { smile: 1, browUp: 0.4 }, 'nod'],
  nice_hand: ['thumb', { smile: 0.9, browUp: 0.3 }, 'nod'],
  well_played: ['clap', { smile: 0.9, browUp: 0.2 }],
  thinking: ['chin', { frown: 0.4, browUp: 0.3 }],
  haha: [null, { smile: 1, browUp: 0.5 }, 'laugh'],
  wow: ['shrug', { smile: 0.3, browUp: 1 }],
  bad_beat: [null, { frown: 0.9 }, 'shake'],
  nice_bluff: ['point', { smile: 0.9, browUp: 0.5 }, 'nod'],
  good_luck: ['offer', { smile: 0.8, browUp: 0.2 }, 'nod'],
  thanks: ['heart', { smile: 1, browUp: 0.2 }, 'nod'],
  cheers: ['toast', { smile: 1, browUp: 0.3 }, 'nod'],
  gg: ['clap', { smile: 1, browUp: 0.3 }, 'nod'],
  hurry_up: ['drum', { frown: 0.6 }],
  you_are_bluffing: ['point', { smile: 0.4, browUp: 0.8 }],
  i_was_bluffing: [null, { smile: 1, browUp: 0.7 }, 'nod'],
  lucky: ['shrug', { smile: 0.5, browUp: 0.8 }],
  congrats: ['clap', { smile: 0.9, browUp: 0.3 }],
  not_this_time: [null, { smile: 0.3, frown: 0.3 }, 'shake'],
  all_in_oh_no: [null, { frown: 1 }, 'shake'],
  all_in_that_hurts: ['heart', { frown: 1 }, 'shake'],
  all_in_no_way: ['shrug', { frown: 0.8, browUp: 0.6 }, 'shake'],
  all_in_come_on: ['shrug', { frown: 1 }],
  all_in_censored: ['point', { frown: 1.2 }, 'shake'],
  ambient_hmm: [null, { frown: 0.3, browUp: 0.3 }],
  ambient_interesting: [null, { smile: 0.2, browUp: 0.8 }, 'nod'],
  ambient_lets_see: ['chin', { frown: 0.2, browUp: 0.4 }],
  ambient_well_see: [null, { smile: 0.3, browUp: 0.3 }, 'nod'],
  ambient_watching: ['point', { smile: 0.2, browUp: 0.6 }],
  ambient_good_move: [null, { smile: 0.7, browUp: 0.2 }, 'nod'],
  ambient_bold: [null, { smile: 0.2, browUp: 0.9 }, 'nod'],
  ambient_nice: ['thumb', { smile: 0.8, browUp: 0.2 }],
  ambient_tough_one: [null, { frown: 0.6 }, 'shake'],
  ambient_here_we_go: [null, { smile: 0.8, browUp: 0.5 }, 'nod'],
  ambient_your_move: ['offer', { smile: 0.3, browUp: 0.4 }],
  ambient_lets_play: [null, { smile: 0.8, browUp: 0.4 }, 'nod'],
  ambient_thinking: ['chin', { frown: 0.4, browUp: 0.3 }]
};
const HEAD = {
  nod: (p) => tween(1.1, (k) => { p.gesture.pitch = Math.sin(k * Math.PI * 4) * 0.075 * Math.sin(k * Math.PI); }, ease.line),
  shake: (p) => tween(1.7, (k) => { p.gesture.yaw = Math.sin(k * Math.PI * 5) * 0.17 * Math.sin(k * Math.PI); p.gesture.pitch = 0.1 * Math.sin(k * Math.PI); }, ease.line),
  laugh: (p) => tween(1.9, (k) => { const a = Math.sin(k * Math.PI); p.gesture.pitch = -0.12 * a; p.gesture.heave = Math.abs(Math.sin(k * Math.PI * 8)) * a; p.shoulders = p.gesture.heave * 0.55; }, ease.line)
};

/** a reaction with the face, the head and, when the hands are free, with the hands */
export async function gesture(p, key, me, sounds) {
  const [name, face, head] = FACE[key] || [];
  if (!face) return;
  const before = p.mood, mood = p.mood = { smile: (face.smile || 0) * 2.4, frown: (face.frown || 0) * 2.4, browUp: (face.browUp || 0) * 1.5 }; // the shapes of the face are small, twice as much still looks natural
  const free = ['L', 'R'].every((s) => !p.films[s] && p.resting(s)) && !p.carrying;
  if (head && !me) HEAD[head](p);
  const move = free && MOVES[name || ''] ? MOVES[name](p, me, sounds) : null;
  if (me && move) { const mine = p.upright = {}; const rise = () => { if (p.upright === mine) p.upright = false; }; move.then(rise, rise); }
  await Promise.all([move, wait(2.2)]);
  if (p.mood === mood) p.mood = before;
}
export const GESTURES = Object.keys(FACE);
