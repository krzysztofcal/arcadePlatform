import * as THREE from 'three';
import { RANKS, RANK_LABELS } from './poker-sim.js';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawSuitPath(ctx, suitIdx, cx, cy, size) {
  const s = size;
  ctx.beginPath();
  if (suitIdx === 0) {
    ctx.moveTo(cx, cy - s * 0.95);
    ctx.bezierCurveTo(cx + s * 0.95, cy - s * 0.25, cx + s * 0.95, cy + s * 0.55, cx, cy + s * 0.32);
    ctx.bezierCurveTo(cx - s * 0.95, cy + s * 0.55, cx - s * 0.95, cy - s * 0.25, cx, cy - s * 0.95);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx, cy + s * 0.15);
    ctx.lineTo(cx + s * 0.28, cy + s * 0.85);
    ctx.lineTo(cx - s * 0.28, cy + s * 0.85);
    ctx.closePath();
    ctx.fill();
  } else if (suitIdx === 1) {
    ctx.moveTo(cx, cy + s * 0.85);
    ctx.bezierCurveTo(cx - s * 1.05, cy + s * 0.22, cx - s * 0.92, cy - s * 0.82, cx, cy - s * 0.28);
    ctx.bezierCurveTo(cx + s * 0.92, cy - s * 0.82, cx + s * 1.05, cy + s * 0.22, cx, cy + s * 0.85);
    ctx.closePath();
    ctx.fill();
  } else if (suitIdx === 2) {
    ctx.moveTo(cx, cy - s * 0.92);
    ctx.lineTo(cx + s * 0.72, cy);
    ctx.lineTo(cx, cy + s * 0.92);
    ctx.lineTo(cx - s * 0.72, cy);
    ctx.closePath();
    ctx.fill();
  } else {
    const r = s * 0.37;
    ctx.beginPath();
    ctx.arc(cx, cy - s * 0.38, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx - s * 0.38, cy + s * 0.14, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + s * 0.38, cy + s * 0.14, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx, cy + s * 0.05);
    ctx.lineTo(cx + s * 0.26, cy + s * 0.85);
    ctx.lineTo(cx - s * 0.26, cy + s * 0.85);
    ctx.closePath();
    ctx.fill();
  }
}

/**
 * Generates deep casino green felt (#094225 -> #052816 base so ACES tone mapping lands near #0f5a35)
 * with exact world-aligned community card frame boxes matching BOARD_POSITIONS.
 */
export function createFeltTextures(boardXs, boardZ, cardW, cardH, feltRx, feltRz) {
  const w = 2048;
  const h = 1024;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  // Deep casino green gradient (renders ~#0f5a35 under spotlight + ACES)
  const grad = ctx.createRadialGradient(w * 0.5, h * 0.48, 70, w * 0.5, h * 0.5, w * 0.52);
  grad.addColorStop(0, '#0a4828');
  grad.addColorStop(0.58, '#07351d');
  grad.addColorStop(1, '#042112');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle wool felt weave micro-noise
  ctx.fillStyle = 'rgba(255,255,255,0.018)';
  let s = 1337;
  for (let i = 0; i < 9000; i += 1) {
    s = (s * 16807) % 2147483647;
    const x = s % w;
    s = (s * 16807) % 2147483647;
    const y = s % h;
    ctx.fillRect(x, y, 2, 1);
  }

  function worldToPxX(wx) {
    return ((wx + feltRx) / (feltRx * 2)) * w;
  }
  function worldToPxY(wz) {
    return ((wz + feltRz) / (feltRz * 2)) * h;
  }

  function drawStadium(insetX, insetY, stroke, lw) {
    const cx = w * 0.5;
    const cy = h * 0.5;
    const rx = w * 0.5 - insetX;
    const ry = h * 0.5 - insetY;
    const straight = Math.max(0, rx - ry);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx - straight, cy - ry);
    ctx.lineTo(cx + straight, cy - ry);
    ctx.arc(cx + straight, cy, ry, -Math.PI / 2, Math.PI / 2, false);
    ctx.lineTo(cx - straight, cy + ry);
    ctx.arc(cx - straight, cy, ry, Math.PI / 2, -Math.PI / 2, false);
    ctx.closePath();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
    ctx.restore();
  }

  drawStadium(105, 92, 'rgba(224, 194, 120, 0.22)', 4);
  drawStadium(250, 210, 'rgba(230, 200, 124, 0.65)', 6);
  drawStadium(264, 224, 'rgba(230, 200, 124, 0.24)', 2);

  // Exact world-aligned 5 board card slot frames
  const slotW = (cardW + 0.010) / (feltRx * 2) * w;
  const slotH = (cardH + 0.010) / (feltRz * 2) * h;
  const slotCy = worldToPxY(boardZ);
  ctx.strokeStyle = 'rgba(232, 204, 132, 0.36)';
  ctx.lineWidth = 3;
  for (let i = 0; i < boardXs.length; i += 1) {
    const cx = worldToPxX(boardXs[i]);
    drawRoundedRect(ctx, cx - slotW * 0.5, slotCy - slotH * 0.5, slotW, slotH, 10);
    ctx.stroke();
  }

  // "ARCADE POKER" mark centered directly above the 5 board card slots
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 46px Georgia, "Times New Roman", serif';
  ctx.fillStyle = 'rgba(238, 212, 140, 0.72)';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.52)';
  ctx.shadowBlur = 8;
  ctx.fillText('ARCADE POKER', w * 0.5, worldToPxY(boardZ - 0.112));

  ctx.font = '600 18px Arial, sans-serif';
  ctx.fillStyle = 'rgba(238, 212, 140, 0.48)';
  ctx.fillText('TEXAS HOLD\'EM  •  NO LIMIT', w * 0.5, worldToPxY(boardZ + 0.105));
  ctx.restore();

  const colorMap = new THREE.CanvasTexture(c);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.anisotropy = 4;

  // Fibre bump map
  const bc = makeCanvas(128, 128);
  const bctx = bc.getContext('2d');
  const img = bctx.createImageData(128, 128);
  let bs = 4242;
  for (let i = 0; i < img.data.length; i += 4) {
    bs = (bs * 16807) % 2147483647;
    const v = 112 + (bs % 34);
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  bctx.putImageData(img, 0, 0);
  const bumpMap = new THREE.CanvasTexture(bc);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(16, 10);

  return { colorMap, bumpMap };
}

export function createLeatherTextures() {
  const c = makeCanvas(512, 256);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#120d0c';
  ctx.fillRect(0, 0, 512, 256);

  let s = 9182;
  for (let i = 0; i < 2400; i += 1) {
    s = (s * 16807) % 2147483647;
    const x = s % 512;
    s = (s * 16807) % 2147483647;
    const y = s % 256;
    ctx.fillStyle = (i % 2 === 0) ? 'rgba(255,235,220,0.03)' : 'rgba(0,0,0,0.18)';
    ctx.fillRect(x, y, 3, 2);
  }

  ctx.strokeStyle = 'rgba(186, 144, 84, 0.36)';
  ctx.lineWidth = 2;
  ctx.setLineDash([7, 6]);
  ctx.beginPath();
  ctx.moveTo(0, 122);
  ctx.lineTo(512, 122);
  ctx.moveTo(0, 134);
  ctx.lineTo(512, 134);
  ctx.stroke();

  const colorMap = new THREE.CanvasTexture(c);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.wrapS = THREE.RepeatWrapping;
  colorMap.wrapT = THREE.RepeatWrapping;
  colorMap.repeat.set(12, 1);

  const bc = makeCanvas(128, 128);
  const bctx = bc.getContext('2d');
  const bimg = bctx.createImageData(128, 128);
  for (let i = 0; i < bimg.data.length; i += 4) {
    s = (s * 16807) % 2147483647;
    const v = 114 + (s % 30);
    bimg.data[i] = v;
    bimg.data[i + 1] = v;
    bimg.data[i + 2] = v;
    bimg.data[i + 3] = 255;
  }
  bctx.putImageData(bimg, 0, 0);
  const bumpMap = new THREE.CanvasTexture(bc);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(14, 2);

  return { colorMap, bumpMap };
}

export function createFurStrandBumpMap() {
  const w = 512;
  const h = 512;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, w, h);

  let s = 7711;
  ctx.globalAlpha = 0.35;
  for (let i = 0; i < 4200; i += 1) {
    s = (s * 16807) % 2147483647;
    const x = s % w;
    s = (s * 16807) % 2147483647;
    const y = s % h;
    s = (s * 16807) % 2147483647;
    const v = 90 + (s % 100);
    ctx.strokeStyle = `rgb(${v},${v},${v})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + ((i % 3) - 1) * 1.5, y + 14);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

export function createFurGradientTexture(baseHex, midHex, strandHex) {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, baseHex);
  g.addColorStop(1, midHex);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = strandHex;
  ctx.globalAlpha = 0.16;
  ctx.lineWidth = 1.4;
  let s = 5151;
  for (let i = 0; i < 2400; i += 1) {
    s = (s * 16807) % 2147483647;
    const x = s % 512;
    s = (s * 16807) % 2147483647;
    const y = s % 512;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + ((i % 3) - 1) * 1.2, y + 22);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function createWoodTexture(baseHex = '#462112', darkHex = '#230e06', planks = false) {
  const w = planks ? 1024 : 512;
  const h = planks ? 1024 : 512;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, w, h);

  if (planks) {
    const rows = 8;
    const rowH = h / rows;
    for (let r = 0; r < rows; r += 1) {
      const y = r * rowH;
      ctx.fillStyle = r % 2 === 0 ? 'rgba(0,0,0,0.10)' : 'rgba(255,205,160,0.035)';
      ctx.fillRect(0, y, w, rowH);
      ctx.fillStyle = darkHex;
      ctx.fillRect(0, y, w, 3);
      const offset = (r % 2) * (w * 0.35);
      for (let k = 0; k < 3; k += 1) {
        const px = (k * (w / 2) + offset) % w;
        ctx.fillRect(px, y, 3, rowH);
      }
    }
  }

  ctx.strokeStyle = darkHex;
  ctx.globalAlpha = 0.28;
  for (let i = 0; i < 140; i += 1) {
    const y = (i / 140) * h;
    ctx.lineWidth = 1 + (i % 3);
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= w; x += 64) {
      ctx.lineTo(x, y + Math.sin(x * 0.015 + i * 0.7) * 5);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  if (planks) tex.repeat.set(4, 4);
  return tex;
}

export function createWallPanelTexture() {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  // Rich warm dark walnut wainscot on lower third, deep espresso upholstered panels above
  ctx.fillStyle = '#18131a';
  ctx.fillRect(0, 0, 512, 512);

  // Upper wall panels
  const pad = 22;
  const pw = 256 - pad * 2;
  const ph = 310;
  for (let col = 0; col < 2; col += 1) {
    const x = col * 256 + pad;
    const g = ctx.createLinearGradient(x, 22, x + pw, 22 + ph);
    g.addColorStop(0, '#271e26');
    g.addColorStop(1, '#1a141b');
    ctx.fillStyle = g;
    drawRoundedRect(ctx, x, 22, pw, ph, 12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(205, 165, 95, 0.28)';
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  // Wood wainscot lower section (y = 352..512)
  const wg = ctx.createLinearGradient(0, 352, 0, 512);
  wg.addColorStop(0, '#442316');
  wg.addColorStop(1, '#2a130b');
  ctx.fillStyle = wg;
  ctx.fillRect(0, 352, 512, 160);
  // Chair rail molding
  ctx.fillStyle = '#633622';
  ctx.fillRect(0, 346, 512, 10);
  ctx.fillStyle = 'rgba(218, 178, 102, 0.35)';
  ctx.fillRect(0, 346, 512, 2);

  for (let col = 0; col < 4; col += 1) {
    const wx = col * 128 + 14;
    ctx.strokeStyle = 'rgba(20, 8, 4, 0.55)';
    ctx.lineWidth = 4;
    drawRoundedRect(ctx, wx, 372, 100, 118, 6);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(8, 1);
  return tex;
}

export function createAbstractArtTexture(variant = 0) {
  const w = 320;
  const h = 240;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  if (variant === 0) {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#17233a');
    g.addColorStop(1, '#29192c');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = 'rgba(214, 162, 68, 0.85)';
    ctx.beginPath();
    ctx.arc(105, 118, 56, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(28, 112, 74, 0.82)';
    ctx.beginPath();
    ctx.moveTo(155, 195);
    ctx.lineTo(245, 52);
    ctx.lineTo(285, 195);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(244, 218, 152, 0.72)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(35, 185);
    ctx.lineTo(285, 55);
    ctx.stroke();
  } else {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#2a161b');
    g.addColorStop(1, '#142428');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = 'rgba(222, 174, 82, 0.78)';
    ctx.fillRect(54, 48, 84, 144);
    ctx.fillStyle = 'rgba(182, 54, 62, 0.78)';
    ctx.beginPath();
    ctx.arc(208, 122, 62, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(245, 224, 166, 0.75)';
    ctx.lineWidth = 4;
    ctx.strokeRect(112, 74, 134, 96);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const CARD_ATLAS_COLS = 8;
export const CARD_ATLAS_ROWS = 7;

export function getCardAtlasRect(cardId) {
  const col = cardId % CARD_ATLAS_COLS;
  const row = Math.floor(cardId / CARD_ATLAS_COLS);
  const u0 = col / CARD_ATLAS_COLS;
  const u1 = (col + 1) / CARD_ATLAS_COLS;
  const v1 = 1 - row / CARD_ATLAS_ROWS;
  const v0 = 1 - (row + 1) / CARD_ATLAS_ROWS;
  return { u0, v0, u1, v1 };
}

function drawCardFace(ctx, x, y, w, h, suitIdx, rank) {
  const isRed = suitIdx === 1 || suitIdx === 2;
  const ink = isRed ? '#b01222' : '#0f131b';
  const label = RANK_LABELS[rank];

  ctx.save();
  drawRoundedRect(ctx, x + 4, y + 4, w - 8, h - 8, 16);
  ctx.fillStyle = '#e8e1d0';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#b4aa94';
  ctx.stroke();

  drawRoundedRect(ctx, x + 13, y + 13, w - 26, h - 26, 10);
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = 'rgba(155, 140, 108, 0.38)';
  ctx.stroke();

  // Extra-large corner indices (>= 25% of card width) for close-up peek readability
  ctx.fillStyle = ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.save();
  ctx.translate(x + 44, y + 12);
  if (rank === 10) ctx.scale(0.80, 1.0);
  ctx.font = `900 ${rank === 10 ? 64 : 68}px Georgia, "Times New Roman", serif`;
  ctx.fillText(label, 0, 0);
  ctx.restore();
  drawSuitPath(ctx, suitIdx, x + 44, y + 92, 22);

  ctx.save();
  ctx.translate(x + w - 44, y + h - 12);
  ctx.rotate(Math.PI);
  ctx.save();
  if (rank === 10) ctx.scale(0.80, 1.0);
  ctx.font = `900 ${rank === 10 ? 64 : 68}px Georgia, "Times New Roman", serif`;
  ctx.fillText(label, 0, 0);
  ctx.restore();
  drawSuitPath(ctx, suitIdx, 0, 80, 22);
  ctx.restore();

  const cx = x + w * 0.5;
  const cy = y + h * 0.5;
  if (rank >= 11 && rank <= 13) {
    drawRoundedRect(ctx, x + 68, y + 66, w - 136, h - 132, 12);
    ctx.fillStyle = isRed ? 'rgba(176, 18, 34, 0.08)' : 'rgba(15, 19, 27, 0.07)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(182, 140, 62, 0.65)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = '#bd8e32';
    ctx.beginPath();
    ctx.moveTo(cx - 26, cy - 30);
    ctx.lineTo(cx - 16, cy - 50);
    ctx.lineTo(cx, cy - 36);
    ctx.lineTo(cx + 16, cy - 50);
    ctx.lineTo(cx + 26, cy - 30);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = ink;
    ctx.textBaseline = 'middle';
    ctx.font = '900 54px Georgia, serif';
    ctx.fillText(label, cx, cy + 8);
    drawSuitPath(ctx, suitIdx, cx, cy + 56, 19);
  } else if (rank === 14) {
    if (suitIdx === 0) {
      ctx.strokeStyle = 'rgba(186, 142, 52, 0.72)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, 46, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = ink;
    drawSuitPath(ctx, suitIdx, cx, cy, 42);
  } else {
    ctx.fillStyle = ink;
    const pipLayouts = {
      2: [[0, -0.52], [0, 0.52]],
      3: [[0, -0.56], [0, 0], [0, 0.56]],
      4: [[-0.36, -0.52], [0.36, -0.52], [-0.36, 0.52], [0.36, 0.52]],
      5: [[-0.36, -0.52], [0.36, -0.52], [0, 0], [-0.36, 0.52], [0.36, 0.52]],
      6: [[-0.36, -0.55], [0.36, -0.55], [-0.36, 0], [0.36, 0], [-0.36, 0.55], [0.36, 0.55]],
      7: [[-0.36, -0.55], [0.36, -0.55], [0, -0.26], [-0.36, 0], [0.36, 0], [-0.36, 0.55], [0.36, 0.55]],
      8: [[-0.36, -0.58], [0.36, -0.58], [0, -0.28], [-0.36, 0.04], [0.36, 0.04], [0, 0.32], [-0.36, 0.58], [0.36, 0.58]],
      9: [[-0.36, -0.60], [0.36, -0.60], [-0.36, -0.2], [0.36, -0.2], [0, 0], [-0.36, 0.2], [0.36, 0.2], [-0.36, 0.60], [0.36, 0.60]],
      10: [[-0.36, -0.60], [0.36, -0.60], [0, -0.38], [-0.36, -0.18], [0.36, -0.18], [-0.36, 0.18], [0.36, 0.18], [0, 0.38], [-0.36, 0.60], [0.36, 0.60]]
    };
    const pts = pipLayouts[rank] || [[0, 0]];
    const pipScale = rank >= 7 ? 12 : 15;
    for (let i = 0; i < pts.length; i += 1) {
      drawSuitPath(ctx, suitIdx, cx + pts[i][0] * (w * 0.25), cy + pts[i][1] * (h * 0.34), pipScale);
    }
  }
  ctx.restore();
}

export function createCardTextures() {
  const cellW = 256;
  const cellH = 292;
  const atlasW = CARD_ATLAS_COLS * cellW;
  const atlasH = CARD_ATLAS_ROWS * cellH;
  const ac = makeCanvas(atlasW, atlasH);
  const actx = ac.getContext('2d');
  actx.clearRect(0, 0, atlasW, atlasH);

  for (let suitIdx = 0; suitIdx < 4; suitIdx += 1) {
    for (let rIdx = 0; rIdx < 13; rIdx += 1) {
      const id = suitIdx * 13 + rIdx;
      const col = id % CARD_ATLAS_COLS;
      const row = Math.floor(id / CARD_ATLAS_COLS);
      drawCardFace(actx, col * cellW, row * cellH, cellW, cellH, suitIdx, RANKS[rIdx]);
    }
  }

  const atlasMap = new THREE.CanvasTexture(ac);
  atlasMap.colorSpace = THREE.SRGBColorSpace;
  atlasMap.anisotropy = 4;

  const bw = 384;
  const bh = 536;
  const bc = makeCanvas(bw, bh);
  const bctx = bc.getContext('2d');

  drawRoundedRect(bctx, 4, 4, bw - 8, bh - 8, 24);
  bctx.fillStyle = '#ede7d8';
  bctx.fill();

  drawRoundedRect(bctx, 20, 20, bw - 40, bh - 40, 16);
  const bg = bctx.createLinearGradient(0, 20, bw, bh - 20);
  bg.addColorStop(0, '#122042');
  bg.addColorStop(0.5, '#1b3060');
  bg.addColorStop(1, '#0e1934');
  bctx.fillStyle = bg;
  bctx.fill();

  bctx.save();
  bctx.clip();
  bctx.strokeStyle = 'rgba(232, 194, 110, 0.28)';
  bctx.lineWidth = 2;
  for (let d = -bh; d < bw + bh; d += 26) {
    bctx.beginPath();
    bctx.moveTo(d, 0);
    bctx.lineTo(d + bh, bh);
    bctx.moveTo(d + bh, 0);
    bctx.lineTo(d, bh);
    bctx.stroke();
  }
  bctx.restore();

  drawRoundedRect(bctx, 32, 32, bw - 64, bh - 64, 10);
  bctx.strokeStyle = '#e5be6b';
  bctx.lineWidth = 3.5;
  bctx.stroke();

  bctx.fillStyle = '#122042';
  bctx.beginPath();
  bctx.arc(bw * 0.5, bh * 0.5, 58, 0, Math.PI * 2);
  bctx.fill();
  bctx.strokeStyle = '#e5be6b';
  bctx.lineWidth = 3.5;
  bctx.stroke();

  bctx.fillStyle = '#f2d388';
  bctx.textAlign = 'center';
  bctx.textBaseline = 'middle';
  bctx.font = '700 32px Georgia, serif';
  bctx.fillText('AP', bw * 0.5, bh * 0.5);

  const backMap = new THREE.CanvasTexture(bc);
  backMap.colorSpace = THREE.SRGBColorSpace;
  backMap.anisotropy = 4;

  return { atlasMap, backMap };
}

export function createChipTextureSet(primaryHex, accentHex, denomLabel) {
  const sc = makeCanvas(512, 64);
  const sctx = sc.getContext('2d');
  sctx.fillStyle = primaryHex;
  sctx.fillRect(0, 0, 512, 64);
  const spots = 8;
  const step = 512 / spots;
  for (let i = 0; i < spots; i += 1) {
    const x = i * step;
    sctx.fillStyle = accentHex;
    sctx.fillRect(x + 8, 0, 20, 64);
    sctx.fillStyle = '#151518';
    sctx.fillRect(x + 14, 18, 8, 28);
  }
  const sideMap = new THREE.CanvasTexture(sc);
  sideMap.colorSpace = THREE.SRGBColorSpace;
  sideMap.wrapS = THREE.RepeatWrapping;

  const tc = makeCanvas(256, 256);
  const tctx = tc.getContext('2d');
  tctx.fillStyle = primaryHex;
  tctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 8; i += 1) {
    const ang = (i / 8) * Math.PI * 2;
    tctx.save();
    tctx.translate(128, 128);
    tctx.rotate(ang);
    tctx.fillStyle = accentHex;
    tctx.fillRect(-14, -128, 28, 32);
    tctx.restore();
  }

  tctx.strokeStyle = 'rgba(255,255,255,0.48)';
  tctx.lineWidth = 4;
  tctx.setLineDash([10, 8]);
  tctx.beginPath();
  tctx.arc(128, 128, 84, 0, Math.PI * 2);
  tctx.stroke();
  tctx.setLineDash([]);

  tctx.fillStyle = '#efe9d8';
  tctx.beginPath();
  tctx.arc(128, 128, 62, 0, Math.PI * 2);
  tctx.fill();
  tctx.strokeStyle = primaryHex;
  tctx.lineWidth = 4;
  tctx.stroke();

  tctx.fillStyle = '#161820';
  tctx.textAlign = 'center';
  tctx.textBaseline = 'middle';
  tctx.font = '800 42px Arial, sans-serif';
  tctx.fillText(String(denomLabel), 128, 128);

  const topMap = new THREE.CanvasTexture(tc);
  topMap.colorSpace = THREE.SRGBColorSpace;
  return { sideMap, topMap };
}

export function createDealerButtonTexture() {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f2ead4';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#c49638';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(128, 128, 110, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#181a22';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 58px Georgia, serif';
  ctx.fillText('D', 128, 114);
  ctx.font = '700 20px Arial, sans-serif';
  ctx.fillText('DEALER', 128, 168);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createContactShadowTexture() {
  const c = makeCanvas(128, 128);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
  g.addColorStop(0, 'rgba(0, 0, 0, 0.62)');
  g.addColorStop(0.55, 'rgba(0, 0, 0, 0.28)');
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

export function createGlowTexture(innerRgba = 'rgba(255, 196, 110, 0.65)') {
  const c = makeCanvas(128, 128);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  g.addColorStop(0, innerRgba);
  g.addColorStop(0.45, 'rgba(255, 170, 80, 0.22)');
  g.addColorStop(1, 'rgba(255, 150, 60, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createStarryRobeTexture() {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#2d1c72';
  ctx.fillRect(0, 0, 256, 256);
  const pts = [
    [32, 40, 10], [118, 28, 7], [198, 66, 11], [72, 134, 8],
    [164, 148, 10], [224, 196, 7], [44, 212, 11], [136, 224, 8]
  ];
  ctx.fillStyle = '#f5cf64';
  for (let i = 0; i < pts.length; i += 1) {
    const [sx, sy, r] = pts[i];
    ctx.beginPath();
    ctx.moveTo(sx, sy - r);
    ctx.lineTo(sx + r * 0.34, sy - r * 0.34);
    ctx.lineTo(sx + r, sy);
    ctx.lineTo(sx + r * 0.34, sy + r * 0.34);
    ctx.lineTo(sx, sy + r);
    ctx.lineTo(sx - r * 0.34, sy + r * 0.34);
    ctx.lineTo(sx - r, sy);
    ctx.lineTo(sx - r * 0.34, sy - r * 0.34);
    ctx.closePath();
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}
