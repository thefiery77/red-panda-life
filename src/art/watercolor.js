import { PALETTE, rgba } from './palette.js';

/**
 * Deterministic pseudo-random helper so wobbly ink strokes never strobe frame-to-frame.
 */
export function seededRandom(seed = 1) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Draws a slightly wobbly hand-drawn ink line between two points.
 */
export function drawInkLine(ctx, x1, y1, x2, y2, opts = {}) {
  const {
    color = PALETTE.ink,
    width = 2.4,
    wobble = 1.6,
    segments = 6,
    seed = 42,
    cap = 'round',
  } = opts;
  const rand = seededRandom(seed);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = cap;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;

  for (let i = 1; i <= segments; i++) {
    const t = i / segments;
    const jitter = i === segments ? 0 : (rand() - 0.5) * 2 * wobble;
    const px = x1 + dx * t + nx * jitter;
    const py = y1 + dy * t + ny * jitter;
    ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.restore();
}

/**
 * Traces a smooth closed organic polygon with optional wobble (for fur blobs, cushions, clouds, washes).
 */
export function traceOrganicBlob(ctx, cx, cy, rx, ry, opts = {}) {
  const { points = 16, wobble = 0.08, seed = 11, rot = 0 } = opts;
  const rand = seededRandom(seed);
  const pts = [];
  for (let i = 0; i < points; i++) {
    const a = (i / points) * Math.PI * 2 + rot;
    const j = 1 + (rand() - 0.5) * 2 * wobble;
    pts.push({
      x: cx + Math.cos(a) * rx * j,
      y: cy + Math.sin(a) * ry * j,
    });
  }
  ctx.beginPath();
  const last = pts[pts.length - 1];
  const first = pts[0];
  ctx.moveTo((last.x + first.x) / 2, (last.y + first.y) / 2);
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    const next = pts[(i + 1) % pts.length];
    ctx.quadraticCurveTo(p.x, p.y, (p.x + next.x) / 2, (p.y + next.y) / 2);
  }
  ctx.closePath();
}

/**
 * Fills a path with layered soft watercolor wash blooms and subtle paper-bleed variation.
 */
export function fillWatercolor(ctx, x, y, w, h, baseHex, opts = {}) {
  const {
    alpha = 0.9,
    blooms = 6,
    seed = 7,
    variationHex = null,
    edgeBleed = true,
  } = opts;
  const rand = seededRandom(seed);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = baseHex;
  ctx.fill();

  ctx.clip();
  for (let i = 0; i < blooms; i++) {
    const bx = x + rand() * w;
    const by = y + rand() * h;
    const br = Math.max(w, h) * (0.22 + rand() * 0.35);
    const grad = ctx.createRadialGradient(bx, by, br * 0.08, bx, by, br);
    const col = variationHex || baseHex;
    grad.addColorStop(0, rgba(col, 0.14 + rand() * 0.12));
    grad.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle cream paper granulation speckles
  ctx.globalAlpha = 0.08;
  ctx.fillStyle = PALETTE.paperLight;
  const dots = Math.min(80, Math.floor((w * h) / 900));
  for (let i = 0; i < dots; i++) {
    const dx = x + rand() * w;
    const dy = y + rand() * h;
    const dr = 0.8 + rand() * 2.2;
    ctx.beginPath();
    ctx.arc(dx, dy, dr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  if (edgeBleed) {
    ctx.save();
    ctx.strokeStyle = rgba(baseHex, 0.35);
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();
  }
}

/**
 * Generates a tileable warm cream watercolor sketchbook paper texture.
 */
export function createPaperGrainCanvas(size = 512) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const rand = seededRandom(1337);

  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(0, 0, size, size);

  // Soft cloudy cotton washes
  for (let i = 0; i < 24; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 60 + rand() * 140;
    const grad = ctx.createRadialGradient(x, y, 4, x, y, r);
    const tone = rand() > 0.5 ? '#ede0c8' : '#fbf6ea';
    grad.addColorStop(0, rgba(tone, 0.22));
    grad.addColorStop(1, rgba(tone, 0));
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fine cold-pressed paper tooth
  for (let i = 0; i < 4200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const w = 1 + rand() * 2;
    const h = 1 + rand() * 1.5;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(92, 68, 48, 0.035)' : 'rgba(255, 250, 238, 0.07)';
    ctx.fillRect(x, y, w, h);
  }

  // Subtle horizontal fibers
  ctx.strokeStyle = 'rgba(110, 82, 58, 0.025)';
  ctx.lineWidth = 0.8;
  for (let i = 0; i < 120; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const len = 8 + rand() * 24;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len, y + (rand() - 0.5) * 4);
    ctx.stroke();
  }

  return canvas;
}

/**
 * Draws a charming hand-drawn crooked 5-point star like Drawing 23.
 */
export function drawSketchStar(ctx, cx, cy, outerR, opts = {}) {
  const {
    fill = PALETTE.starYellow,
    stroke = PALETTE.ink,
    lineWidth = 2.1,
    rot = -0.18,
    seed = 23,
  } = opts;
  const rand = seededRandom(seed);
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const angle = (i * Math.PI) / 5 - Math.PI / 2 + rot;
    const baseR = i % 2 === 0 ? outerR : outerR * 0.44;
    const r = baseR * (0.88 + rand() * 0.24);
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Computes a smooth night-sky arc position for the crescent moon between 18:00 and 06:00.
 */
export function getMoonArcPos(hour, w, h, yBase = 0.5, arcHeight = 0.3) {
  const nightHour = hour >= 18 ? hour - 18 : hour + 6;
  const t = Math.max(0, Math.min(1, nightHour / 12));
  return {
    x: w * (0.18 + t * 0.64),
    y: h * (yBase - Math.sin(t * Math.PI) * arcHeight),
  };
}

/**
 * Draws a charming hand-drawn crescent moon like Drawing 23.
 */
export function drawSketchMoon(ctx, cx, cy, r, opts = {}) {
  const {
    fill = PALETTE.moonYellow,
    stroke = PALETTE.ink,
    lineWidth = 2.2,
    angle = -0.45,
  } = opts;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.arc(0, 0, r, -Math.PI * 0.62, Math.PI * 0.68, false);
  ctx.quadraticCurveTo(r * 0.28, r * 0.05, Math.cos(-Math.PI * 0.62) * r, Math.sin(-Math.PI * 0.62) * r);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lineWidth;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();
}

/**
 * Draws a tiny ink-and-watercolor wildflower like Drawing 23.
 */
export function drawSketchFlower(ctx, x, y, size, petalHex, opts = {}) {
  const { stemHeight = size * 2.2, seed = 9 } = opts;
  const rand = seededRandom(seed);
  ctx.save();
  if (stemHeight > 0) {
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + (rand() - 0.5) * 6, y - stemHeight * 0.5, x, y - stemHeight);
    ctx.stroke();
  }
  const fy = y - stemHeight;
  // Watercolor bloom
  const grad = ctx.createRadialGradient(x, fy, 1, x, fy, size * 1.15);
  grad.addColorStop(0, rgba(petalHex, 0.85));
  grad.addColorStop(1, rgba(petalHex, 0.05));
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, fy, size * 1.15, 0, Math.PI * 2);
  ctx.fill();

  // Hand-drawn radiating petals
  const petals = 6 + Math.floor(rand() * 3);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.2;
  for (let i = 0; i < petals; i++) {
    const a = (i / petals) * Math.PI * 2 + rand() * 0.3;
    const len = size * (0.75 + rand() * 0.4);
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * size * 0.25, fy + Math.sin(a) * size * 0.25);
    ctx.lineTo(x + Math.cos(a) * len, fy + Math.sin(a) * len);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.paperLight;
  ctx.beginPath();
  ctx.arc(x, fy, size * 0.26, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/**
 * Draws a charming wobbly rounded rectangle (for cozy furniture, frames, TV, fireplace).
 */
export function drawRoundedBox(ctx, x, y, w, h, r, opts = {}) {
  const {
    fill = null,
    stroke = PALETTE.ink,
    lineWidth = 2.4,
    watercolorSeed = 0,
    variationHex = null,
    alpha = 0.96,
  } = opts;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) {
    if (watercolorSeed) {
      fillWatercolor(ctx, x, y, w, h, fill, {
        alpha,
        seed: watercolorSeed,
        variationHex,
        edgeBleed: false,
      });
    } else {
      ctx.globalAlpha = alpha;
      ctx.fillStyle = fill;
      ctx.fill();
    }
  }
  if (stroke) {
    ctx.globalAlpha = 1;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
  ctx.restore();
}
