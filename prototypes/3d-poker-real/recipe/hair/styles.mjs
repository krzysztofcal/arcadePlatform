// Who has which hair. All lengths in metres, in the space of the head bone: x to their left, y up, z forward.
const lum = (c) => (c[0] + c[1] + c[2]) / 3, sat = (c) => Math.max(...c) - Math.min(...c);
const away = (x) => (x < 0 ? -1 : 1);
const mixed = (a, b, k) => a.map((v, i) => v * (1 - k) + b[i] * k);
const step = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };

/**
 * hair(p, c): is this point of the head covered with hair (p place, c colour of the picture)
 * ear: box around the ear, never hair [x from, y from, y to, z from, z to]; tip: no hair further out than this at the height of the ear; left: only the left ear is free, up to this x
 * calm: how wide the lumps of the scan are smoothed (0.009 when missing)
 * flow(p): which way hair lies here; long(p, random): length; lift: how far a strand stands off in its middle
 */
export const STYLES = {
  grandma: {
    cards: 3625, wide: 0.0061, lift: 0.0025, wave: 0.16, over: 0.003, bun: { at: [0, 0.118, -0.108], size: [0.037, 0.034, 0.03] },
    ear: [0.072, 0.02, 0.095, -0.02, 0.035],
    hair: (p, c) => (p[2] < -0.02 && p[1] > 0.004) || (p[2] < 0.012 && p[1] > 0.105) || p[1] > 0.163 || (sat(c) < 0.13 && p[1] > 0.07 && lum(c) < 0.85 && p[2] < (p[1] > 0.13 ? 0.09 : 0.06)),
    flow: (p) => [-p[0], 0.118 - p[1], -0.112 - p[2]], long: (p, r) => 0.085 + 0.055 * r
  },
  student: {
    cards: 4600, wide: 0.0060, lift: 0.0, wave: 0, over: 0.002, coil: true,
    ear: [0.074, 0.055, 0.115, -0.017, 0.018], tip: 0.084,
    hair: (p, c) => (p[2] < -0.02 && p[1] > 0.045) || p[1] > 0.168 || (lum(c) < 0.21 && p[1] > 0.06 && (p[2] < 0.05 || p[1] > 0.15)),
    flow: (p) => [p[0], -0.3, p[2]], long: (p, r) => 0.007 + 0.006 * r + 0.004 * step(0.12, 0.2, p[1])
  },
  marek: {
    cards: 3375, wide: 0.0050, lift: 0.005, wave: 0.28, over: 0.005,
    ear: [0.07, 0.035, 0.1, 0.012, 0.05],
    hair: (p, c) => (p[2] < 0.012 && p[1] > 0.012) || p[1] > 0.178 || (lum(c) < 0.42 && p[1] > 0.083 && (p[2] < 0.09 || p[1] > 0.143)),
    flow: (p) => { const top = step(0.13, 0.185, p[1]); return mixed([0.1 * away(p[0]), -0.9, -0.75], [-0.55, 0.05, -1], top); },
    long: (p, r) => (0.022 + 0.05 * step(0.11, 0.19, p[1])) * (0.7 + 0.6 * r)
  },
  red: {
    cards: 4125, wide: 0.0061, lift: 0.0025, wave: 0.07, over: 0.012, calm: 0.016,
    ear: [0.068, 0.045, 0.118, 0.03, 0.085],
    hair: (p, c) => (p[2] < 0.028 && p[1] > -0.025) || p[1] > 0.186 || (c[0] - c[2] > 0.13 && lum(c) < 0.46 && (p[2] < 0.06 ? p[1] > 0.1 || p[2] < 0.045 && p[1] > -0.025 : p[1] > 0.115)),
    flow: (p) => { const low = step(0.06, 0.0, p[1]), top = step(0.17, 0.205, p[1]); return mixed(mixed([-p[0] * 6 * step(0.1, -0.02, p[2]) + 0.1 * away(p[0]), -0.62, -0.8], [0.95 * away(p[0]), -0.2, -0.75], top), [0.12 * away(p[0]), -1, -0.12], low); },
    long: (p, r) => 0.095 + 0.05 * r
  },
  young: {
    cards: 3375, wide: 0.0061, lift: 0.009, wave: 0.55, over: 0.012,
    ear: [0.072, 0.03, 0.09, -0.022, 0.024],
    hair: (p, c) => (p[2] < -0.024 && p[1] > 0.018) || p[1] > 0.165 || (lum(c) < 0.25 && p[1] > 0.035 && (p[2] < 0.055 || p[1] > 0.118)),
    flow: (p) => { const low = step(0.11, 0.04, p[1]); return mixed([p[0] * 9 - 0.12, -0.45, (p[2] + 0.055) * 9], [0, -1, -0.15], low); },
    long: (p, r) => (0.03 + 0.032 * step(0.07, 0.15, p[1])) * (0.75 + 0.5 * r)
  },
  vegas: {
    cards: 4000, wide: 0.0068, lift: 0.005, wave: 0.1, over: 0.007,
    ear: [0.066, 0.045, 0.095, 0.045, 0.08], left: 0.098,
    hair: (p, c) => (p[2] < 0.038 && p[1] > -0.035) || p[1] > 0.192 || (lum(c) < 0.27 && p[1] > -0.035 && !(Math.abs(p[0]) < 0.062 && p[1] < 0.128 && p[2] > 0.09)),
    flow: (p) => { const top = step(0.15, 0.215, p[1]), low = step(0.03, -0.03, p[1]), s = away(p[0] - 0.028); return mixed(mixed([0.12 * s, -1, p[2] > 0.09 ? -0.35 : -0.06], [0.9 * s, -0.25, -0.2], top), [-0.5 * away(p[0]), -1, p[2] < 0 ? 0.35 : -0.1], low); },
    long: (p, r) => 0.10 + 0.06 * r
  }
};
