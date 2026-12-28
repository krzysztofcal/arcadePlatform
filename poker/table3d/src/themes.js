import * as THREE from 'three';

/**
 * Colours of the table, taken from the themes of the live table. The pictures of cloth, leather and wood stay the same (nothing to download):
 * only their brightness is used and dyed. `light` is the brightness of the dyed material, about the same for all, so that the baked light fits.
 */
export const THEMES = [
  { id: 'classic', pl: 'Klasyczna zieleń', en: 'Classic green', dot: '#1f6b45' },
  { id: 'royal-gold', pl: 'Królewskie złoto', en: 'Royal Gold', dot: '#c8ad71', felt: ['#2f2d2a', 0.0085], leather: ['#8a6326', 0.022], wood: ['#9b7434', 0.14], line: '#c8ad71', ink: '#e6cf98' },
  { id: 'neon-vegas', pl: 'Neonowe Vegas', en: 'Neon Vegas', dot: '#8f4fe0', felt: ['#35195a', 0.017], leather: ['#4a2f66', 0.013], wood: ['#514061', 0.1], line: '#42dbe9', ink: '#9feaf2' },
  { id: 'midnight-sapphire', pl: 'Nocny szafir', en: 'Midnight Sapphire', dot: '#2b62ab', felt: ['#143a68', 0.02], leather: ['#273a58', 0.013], wood: ['#394d68', 0.1], line: '#83aed9', ink: '#c4dcf5' },
  { id: 'crimson-velvet', pl: 'Karmazynowy aksamit', en: 'Crimson Velvet', dot: '#a32a41', felt: ['#641a2b', 0.019], leather: ['#4d2018', 0.012], wood: ['#693524', 0.1], line: '#c19b55', ink: '#ecd3a0' },
  { id: 'emerald-palace', pl: 'Szmaragdowy pałac', en: 'Emerald Palace', dot: '#1d8a68', felt: ['#0a4f50', 0.016], leather: ['#6b4f22', 0.013], wood: ['#34684b', 0.1], line: '#c6b06b', ink: '#e8dca8' }
];

const LUMA = [0.3, 0.6, 0.1];
// mean brightness of the pictures as they are used in the classic room
const MEAN = { felt: 0.0191, leather: 0.0129, wood: 0.1133 };
const NONE = [1, 1, 1, 0];

/** colour with the given brightness; divided by the mean of the picture, so that the pattern stays */
export function dyeOf(theme, part) {
  if (!theme[part]) return NONE;
  const [hex, light] = theme[part], c = new THREE.Color(hex), k = light / (c.r * LUMA[0] + c.g * LUMA[1] + c.b * LUMA[2]) / MEAN[part];
  return [c.r * k, c.g * k, c.b * k, 1];
}

/** shared by the shaders of the table; changing them needs no new shader */
export const dyes = { felt: { value: new THREE.Vector4(...NONE) }, leather: { value: new THREE.Vector4(...NONE) }, wood: { value: new THREE.Vector4(...NONE) }, ink: { value: new THREE.Color(0.86, 0.9, 0.78) } };
export const DYE = `\n{ float bright = dot( diffuseColor.rgb, vec3( ${LUMA.join(', ')} ) ); diffuseColor.rgb = mix( diffuseColor.rgb, dye.rgb * bright, dye.a ); }`;

/** parts: the meshes of the table */
export class Themes {
  constructor(parts) { this.lines = parts.filter((o) => o.userData.kind === 'line').map((o) => ({ material: o.material, own: o.material.color.clone() })); this.id = 'classic'; }

  use(id) {
    const t = THEMES.find((q) => q.id === id) || THEMES[0];
    this.id = t.id;
    for (const part of ['felt', 'leather', 'wood']) dyes[part].value.set(...dyeOf(t, part));
    if (t.ink) dyes.ink.value.set(t.ink); else dyes.ink.value.setRGB(0.86, 0.9, 0.78);
    for (const l of this.lines) if (t.line) l.material.color.set(t.line); else l.material.color.copy(l.own);
  }
}
