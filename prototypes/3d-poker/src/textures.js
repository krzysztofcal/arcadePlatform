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
    // Spade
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
    // Heart
    ctx.moveTo(cx, cy + s * 0.85);
    ctx.bezierCurveTo(cx - s * 1.05, cy + s * 0.22, cx - s * 0.92, cy - s * 0.82, cx, cy - s * 0.28);
    ctx.bezierCurveTo(cx + s * 0.92, cy - s * 0.82, cx + s * 1.05, cy + s * 0.22, cx, cy + s * 0.85);
    ctx.closePath();
    ctx.fill();
  } else if (suitIdx === 2) {
    // Diamond
    ctx.moveTo(cx, cy - s * 0.92);
    ctx.lineTo(cx + s * 0.72, cy);
    ctx.lineTo(cx, cy + s * 0.92);
    ctx.lineTo(cx - s * 0.72, cy);
    ctx.closePath();
    ctx.fill();
  } else {
    // Club
    const r = s * 0.37;
    ctx.arc(cx, cy - s * 0.38, r, 0, Math.PI * 2);
    ctx.arc(cx - s * 0.38, cy + s * 0.14, r, 0, Math.PI * 2);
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

export function createFeltTextures() {
  const w = 2048;
  const h = 1024;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  // Rich radial casino green felt
  const grad = ctx.createRadialGradient(w * 0.5, h * 0.48, 80, w * 0.5, h * 0.5, w * 0.52);
  grad.addColorStop(0, '#146b44');
  grad.addColorStop(0.55, '#0e5736');
  grad.addColorStop(1, '#083a23');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle woven noise
  ctx.fillStyle = 'rgba(255,255,255,0.025)';
  let s = 1337;
  for (let i = 0; i < 16000; i += 1) {
    s = (s * 16807) % 2147483647;
    const x = (s % w);
    s = (s * 16807) % 2147483647;
    const y = (s % h);
    ctx.fillRect(x, y, 2, 1);
  }

  // Stadium / oval betting line mapped directly to table UV (u in [0..1], v in [0..1])
  function drawStadium(insetX, insetY, stroke, lw, dash) {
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
    if (dash) ctx.setLineDash(dash);
    ctx.stroke();
    ctx.restore();
  }

  // Outer subtle trim & inner betting line
  drawStadium(118, 108, 'rgba(232, 206, 140, 0.22)', 4);
  drawStadium(265, 225, 'rgba(236, 209, 138, 0.62)', 6);
  drawStadium(280, 240, 'rgba(236, 209, 138, 0.25)', 2);

  // Board card frame slots (5 subtle outlines in center)
  const slotW = 76;
  const slotH = 106;
  const slotGap = 18;
  const totalBoardW = 5 * slotW + 4 * slotGap;
  const startX = w * 0.5 - totalBoardW * 0.5;
  const slotY = h * 0.5 - slotH * 0.5 + 22;
  ctx.strokeStyle = 'rgba(236, 209, 138, 0.22)';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 5; i += 1) {
    drawRoundedRect(ctx, startX + i * (slotW + slotGap), slotY, slotW, slotH, 8);
    ctx.stroke();
  }

  // "ARCADE POKER" mark centered clearly above the community cards
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 48px Georgia, "Times New Roman", serif';
  ctx.fillStyle = 'rgba(240, 214, 145, 0.68)';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.42)';
  ctx.shadowBlur = 8;
  ctx.fillText('ARCADE POKER', w * 0.5, h * 0.5 - 82);

  ctx.font = '600 18px "Trebuchet MS", sans-serif';
  ctx.fillStyle = 'rgba(240, 214, 145, 0.42)';
  ctx.fillText('TEXAS HOLD\'EM  •  NO LIMIT', w * 0.5, h * 0.5 + 114);
  ctx.restore();

  const colorMap = new THREE.CanvasTexture(c);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.anisotropy = 4;

  // Fibre bump map (fast ImageData pixel fill)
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
  bumpMap.repeat.set(14, 9);

  return { colorMap, bumpMap };
}

export function createLeatherTextures() {
  const c = makeCanvas(512, 256);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#1d1413';
  ctx.fillRect(0, 0, 512, 256);

  let s = 9182;
  for (let i = 0; i < 2200; i += 1) {
    s = (s * 16807) % 2147483647;
    const x = s % 512;
    s = (s * 16807) % 2147483647;
    const y = s % 256;
    ctx.fillStyle = (i % 2 === 0) ? 'rgba(255,235,220,0.035)' : 'rgba(0,0,0,0.12)';
    ctx.fillRect(x, y, 3, 2);
  }

  // Subtle double-row stitching along rail crest
  ctx.strokeStyle = 'rgba(195, 152, 96, 0.34)';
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

export function createWoodTexture(baseHex = '#4a2617', darkHex = '#2a130b', planks = false) {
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
      ctx.fillStyle = r % 2 === 0 ? 'rgba(0,0,0,0.08)' : 'rgba(255,210,170,0.03)';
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
  ctx.globalAlpha = 0.24;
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
  ctx.fillStyle = '#141016';
  ctx.fillRect(0, 0, 512, 512);

  // Soft padded rectangular wall panels with warm brass inset
  const pad = 22;
  const pw = 256 - pad * 2;
  const ph = 512 - pad * 2;
  for (let col = 0; col < 2; col += 1) {
    const x = col * 256 + pad;
    const g = ctx.createLinearGradient(x, pad, x + pw, pad + ph);
    g.addColorStop(0, '#221a22');
    g.addColorStop(1, '#161118');
    ctx.fillStyle = g;
    drawRoundedRect(ctx, x, pad, pw, ph, 14);
    ctx.fill();
    ctx.strokeStyle = 'rgba(205, 165, 95, 0.25)';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 2);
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
  const ink = isRed ? '#a81020' : '#0f131b';
  const label = RANK_LABELS[rank];

  // Matte warm linen card stock with crisp border so overhead spotlight never washes out pips
  ctx.save();
  drawRoundedRect(ctx, x + 4, y + 4, w - 8, h - 8, 16);
  ctx.fillStyle = '#ddd6c5';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#b4aa94';
  ctx.stroke();

  // Inner subtle frame
  drawRoundedRect(ctx, x + 14, y + 14, w - 28, h - 28, 10);
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = 'rgba(180, 165, 130, 0.35)';
  ctx.stroke();

  // Top-left large index
  ctx.fillStyle = ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.font = `800 ${rank === 10 ? 36 : 42}px Georgia, "Times New Roman", serif`;
  ctx.fillText(label, x + 36, y + 20);
  drawSuitPath(ctx, suitIdx, x + 36, y + 74, 15);

  // Bottom-right inverted large index
  ctx.save();
  ctx.translate(x + w - 36, y + h - 20);
  ctx.rotate(Math.PI);
  ctx.fillText(label, 0, 0);
  drawSuitPath(ctx, suitIdx, 0, 54, 15);
  ctx.restore();

  // Center artwork
  const cx = x + w * 0.5;
  const cy = y + h * 0.5;
  if (rank >= 11 && rank <= 13) {
    // Court card stylized royal badge
    drawRoundedRect(ctx, x + 54, y + 56, w - 108, h - 112, 12);
    ctx.fillStyle = isRed ? 'rgba(200, 32, 50, 0.08)' : 'rgba(24, 28, 36, 0.07)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(188, 148, 70, 0.65)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = '#c4963a';
    ctx.beginPath();
    ctx.moveTo(cx - 28, cy - 32);
    ctx.lineTo(cx - 18, cy - 54);
    ctx.lineTo(cx, cy - 40);
    ctx.lineTo(cx + 18, cy - 54);
    ctx.lineTo(cx + 28, cy - 32);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = ink;
    ctx.textBaseline = 'middle';
    ctx.font = '800 54px Georgia, serif';
    ctx.fillText(label, cx, cy + 6);
    drawSuitPath(ctx, suitIdx, cx, cy + 54, 18);
  } else if (rank === 14) {
    // Ace center pip
    if (suitIdx === 0) {
      ctx.strokeStyle = 'rgba(196, 150, 58, 0.7)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, 48, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = ink;
    drawSuitPath(ctx, suitIdx, cx, cy, 42);
  } else {
    // Clean high-readability number card pips
    ctx.fillStyle = ink;
    const pipLayouts = {
      2: [[0, -0.55], [0, 0.55]],
      3: [[0, -0.6], [0, 0], [0, 0.6]],
      4: [[-0.38, -0.55], [0.38, -0.55], [-0.38, 0.55], [0.38, 0.55]],
      5: [[-0.38, -0.55], [0.38, -0.55], [0, 0], [-0.38, 0.55], [0.38, 0.55]],
      6: [[-0.38, -0.58], [0.38, -0.58], [-0.38, 0], [0.38, 0], [-0.38, 0.58], [0.38, 0.58]],
      7: [[-0.38, -0.58], [0.38, -0.58], [0, -0.28], [-0.38, 0], [0.38, 0], [-0.38, 0.58], [0.38, 0.58]],
      8: [[-0.38, -0.6], [0.38, -0.6], [0, -0.3], [-0.38, 0.05], [0.38, 0.05], [0, 0.34], [-0.38, 0.62], [0.38, 0.62]],
      9: [[-0.38, -0.62], [0.38, -0.62], [-0.38, -0.2], [0.38, -0.2], [0, 0], [-0.38, 0.22], [0.38, 0.22], [-0.38, 0.62], [0.38, 0.62]],
      10: [[-0.38, -0.62], [0.38, -0.62], [0, -0.4], [-0.38, -0.2], [0.38, -0.2], [-0.38, 0.2], [0.38, 0.2], [0, 0.4], [-0.38, 0.62], [0.38, 0.62]]
    };
    const pts = pipLayouts[rank] || [[0, 0]];
    const pipScale = rank >= 7 ? 14 : 17;
    for (let i = 0; i < pts.length; i += 1) {
      drawSuitPath(ctx, suitIdx, cx + pts[i][0] * (w * 0.38), cy + pts[i][1] * (h * 0.42), pipScale);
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

  // Decorative Card Back
  const bw = 384;
  const bh = 536;
  const bc = makeCanvas(bw, bh);
  const bctx = bc.getContext('2d');

  drawRoundedRect(bctx, 4, 4, bw - 8, bh - 8, 24);
  bctx.fillStyle = '#f8f4ea';
  bctx.fill();

  drawRoundedRect(bctx, 20, 20, bw - 40, bh - 40, 16);
  const bg = bctx.createLinearGradient(0, 20, bw, bh - 20);
  bg.addColorStop(0, '#142347');
  bg.addColorStop(0.5, '#1d3263');
  bg.addColorStop(1, '#101c3a');
  bctx.fillStyle = bg;
  bctx.fill();

  bctx.save();
  bctx.clip();
  bctx.strokeStyle = 'rgba(232, 194, 110, 0.25)';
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
  bctx.lineWidth = 3;
  bctx.stroke();

  // Center medallion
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
  // Side band with crisp edge spots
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

  // Top face
  const tc = makeCanvas(256, 256);
  const tctx = tc.getContext('2d');
  tctx.fillStyle = primaryHex;
  tctx.fillRect(0, 0, 256, 256);

  // Edge spot ticks around rim
  for (let i = 0; i < 8; i += 1) {
    const ang = (i / 8) * Math.PI * 2;
    tctx.save();
    tctx.translate(128, 128);
    tctx.rotate(ang);
    tctx.fillStyle = accentHex;
    tctx.fillRect(-14, -128, 28, 32);
    tctx.restore();
  }

  // Dashed inner ring
  tctx.strokeStyle = 'rgba(255,255,255,0.45)';
  tctx.lineWidth = 4;
  tctx.setLineDash([10, 8]);
  tctx.beginPath();
  tctx.arc(128, 128, 84, 0, Math.PI * 2);
  tctx.stroke();
  tctx.setLineDash([]);

  // Center inlay
  tctx.fillStyle = '#f4efe2';
  tctx.beginPath();
  tctx.arc(128, 128, 62, 0, Math.PI * 2);
  tctx.fill();
  tctx.strokeStyle = primaryHex;
  tctx.lineWidth = 4;
  tctx.stroke();

  tctx.fillStyle = '#1b1d24';
  tctx.textAlign = 'center';
  tctx.textBaseline = 'middle';
  tctx.font = '800 40px "Trebuchet MS", sans-serif';
  tctx.fillText(String(denomLabel), 128, 128);

  const topMap = new THREE.CanvasTexture(tc);
  topMap.colorSpace = THREE.SRGBColorSpace;
  return { sideMap, topMap };
}

export function createDealerButtonTexture() {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f5eedb';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#c89b3c';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(128, 128, 110, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#1b1d26';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 54px Georgia, serif';
  ctx.fillText('D', 128, 116);
  ctx.font = '700 20px "Trebuchet MS", sans-serif';
  ctx.fillText('DEALER', 128, 168);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createContactShadowTexture() {
  const c = makeCanvas(128, 128);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
  g.addColorStop(0, 'rgba(0, 0, 0, 0.58)');
  g.addColorStop(0.55, 'rgba(0, 0, 0, 0.25)');
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  return tex;
}

export function createGlowTexture(innerRgba = 'rgba(255, 196, 110, 0.65)') {
  const c = makeCanvas(128, 128);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  g.addColorStop(0, innerRgba);
  g.addColorStop(0.45, 'rgba(255, 170, 80, 0.20)');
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
  ctx.fillStyle = '#33227d';
  ctx.fillRect(0, 0, 256, 256);
  const pts = [
    [36, 44, 7], [118, 28, 5], [198, 66, 8], [72, 134, 6],
    [164, 148, 7], [224, 196, 5], [44, 212, 8], [136, 224, 6]
  ];
  ctx.fillStyle = '#f2cc6b';
  for (let i = 0; i < pts.length; i += 1) {
    const [sx, sy, r] = pts[i];
    ctx.beginPath();
    ctx.moveTo(sx, sy - r);
    ctx.lineTo(sx + r * 0.35, sy - r * 0.35);
    ctx.lineTo(sx + r, sy);
    ctx.lineTo(sx + r * 0.35, sy + r * 0.35);
    ctx.lineTo(sx, sy + r);
    ctx.lineTo(sx - r * 0.35, sy + r * 0.35);
    ctx.lineTo(sx - r, sy);
    ctx.lineTo(sx - r * 0.35, sy - r * 0.35);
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
