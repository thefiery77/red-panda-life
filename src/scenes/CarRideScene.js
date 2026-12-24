import { BaseScene } from './BaseScene.js';
import { PALETTE, lerpColorHex, rgba } from '../art/palette.js';
import {
  drawInkLine,
  drawRoundedBox,
  drawSketchMoon,
  drawSketchStar,
  traceOrganicBlob,
} from '../art/watercolor.js';
import { createCanvasPlane, updateCanvasPlane } from '../art/textureFactory.js';

/**
 * Hand-drawn watercolor FRONT-FACING Car Ride scene ("In macchina di faccia con Luna che guida!").
 * Uses the REAL Stella & Luna RedPanda sprites seated behind the dashboard inside the windshield,
 * so their faces, markings, scarves, and expressions match every single other scene 100%!
 */
export class CarRideScene extends BaseScene {
  constructor(ctx) {
    super('car-ride', ctx);
    this.destinationLabel = 'destinazione';
    this.anchors = {
      // Stella (passenger, left) & Luna (driver, right) seated right inside the windshield!
      left: { x: -0.92, y: -0.32 },
      right: { x: 0.92, y: -0.32 },
      centerLeft: { x: -0.92, y: -0.32 },
      centerRight: { x: 0.92, y: -0.32 },
      napSpot: { x: 0, y: -0.32 },
      snackSpot: { x: 0, y: -0.32 },
    };
    this.bounds = { minX: -2, maxX: 2, minY: -1.5, maxY: -0.5 };
    this._buildLayers();
  }

  _buildLayers() {
    const bgPaper = createCanvasPlane(
      512,
      256,
      28,
      14,
      (ctx, w, h) => {
        ctx.fillStyle = PALETTE.paper;
        ctx.fillRect(0, 0, w, h);
      },
      { z: -8, transparent: false }
    );
    this.group.add(bgPaper);

    // 1. Live sky, receding perspective road, hills, passing trees & rear car seatback (BEHIND pandas)
    this._backMesh = createCanvasPlane(1440, 810, 14.8, 8.3, () => {}, { z: -1.2 });
    this._backMesh.position.y = -0.05;
    this.group.add(this._backMesh);

    // 2. Front-facing retro red car hood, headlights, bumper, tires & steering wheel (IN FRONT of pandas' lower torso!)
    this._carFrontMesh = createCanvasPlane(1440, 810, 14.8, 8.3, () => {}, { z: 3.3 });
    this._carFrontMesh.position.y = -0.05;
    this.group.add(this._carFrontMesh);
  }

  setDestinationLabel(label) {
    this.destinationLabel = label;
  }

  _paintBack(ctx, w, h, elapsed, timeSnap) {
    const skyHex = lerpColorHex('#5d6f91', '#cfe1ee', timeSnap.daylight);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(48, 30, w - 96, h - 64, 20);
    ctx.clip();

    // Sky
    ctx.fillStyle = skyHex;
    ctx.fillRect(48, 30, w - 96, h - 64);

    if (timeSnap.daylight < 0.45) {
      drawSketchMoon(ctx, w * 0.76, 165, 36, { angle: -0.45 });
      drawSketchStar(ctx, w * 0.24, 175, 18, { seed: 23 });
      drawSketchStar(ctx, w * 0.5, 130, 9, { seed: 11, lineWidth: 1.5 });
    } else {
      ctx.fillStyle = '#f6d872';
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2.4;
      traceOrganicBlob(ctx, w * 0.76, 165, 34, 34, { points: 14, wobble: 0.04, seed: 5 });
      ctx.fill();
      ctx.stroke();
    }

    // Soft rolling countryside hills
    ctx.fillStyle = lerpColorHex('#5f7868', '#9eb885', timeSnap.daylight);
    ctx.beginPath();
    ctx.moveTo(48, 430);
    ctx.quadraticCurveTo(w * 0.26, 330, w * 0.5, 390);
    ctx.quadraticCurveTo(w * 0.78, 325, w - 48, 425);
    ctx.lineTo(w - 48, h - 34);
    ctx.lineTo(48, h - 34);
    ctx.closePath();
    ctx.fill();

    // Receding meadow flanking the road
    ctx.fillStyle = lerpColorHex('#4f6a56', '#88a66c', timeSnap.daylight);
    ctx.fillRect(48, 415, w - 96, h - 445);

    // Perspective road coming straight toward the viewer!
    ctx.fillStyle = '#6c6864';
    ctx.beginPath();
    ctx.moveTo(w / 2 - 48, 415);
    ctx.lineTo(w / 2 + 48, 415);
    ctx.lineTo(w - 48, h - 34);
    ctx.lineTo(48, h - 34);
    ctx.closePath();
    ctx.fill();

    // Animated receding center dashed lines
    const dashLoop = (elapsed * 1.9) % 1;
    ctx.strokeStyle = '#efe5cf';
    for (let i = 0; i < 4; i++) {
      const t = (i / 4 + dashLoop * 0.25) % 1;
      const y1 = 418 + Math.pow(t, 2.0) * 330;
      const y2 = y1 + 14 + t * 28;
      ctx.lineWidth = 2 + t * 8;
      ctx.beginPath();
      ctx.moveTo(w / 2, y1);
      ctx.lineTo(w / 2, y2);
      ctx.stroke();
    }

    // Passing trees rushing past on left & right sides of the road
    for (let i = 0; i < 3; i++) {
      const t = (elapsed * 0.55 + i * 0.33) % 1;
      const s = 0.3 + t * 1.35;
      const y = 412 + Math.pow(t, 1.8) * 165;
      const spread = 135 + t * 440;
      [w / 2 - spread, w / 2 + spread].forEach((tx) => {
        ctx.fillStyle = PALETTE.woodWarm;
        ctx.fillRect(tx - 6 * s, y - 10 * s, 12 * s, 44 * s);
        ctx.fillStyle = lerpColorHex('#45624a', '#6d945f', timeSnap.daylight);
        ctx.strokeStyle = PALETTE.ink;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.arc(tx, y - 28 * s, 30 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
    }

    // Front-facing car roof & windshield frame (BEHIND real Stella & Luna sprites!)
    const bounce = Math.sin(elapsed * 11) * 3;
    const cx = w / 2;
    const cy = 485 + bounce;

    // Ground shadow
    ctx.fillStyle = 'rgba(38, 27, 21, 0.28)';
    ctx.beginPath();
    ctx.ellipse(cx, 668, 285, 32, 0, 0, Math.PI * 2);
    ctx.fill();

    // Black two-tone side mirrors (real Captur signature!)
    drawRoundedBox(ctx, cx - 270, cy - 62, 46, 28, 12, { fill: '#1e2126', stroke: PALETTE.ink, lineWidth: 3.0 });
    drawRoundedBox(ctx, cx + 224, cy - 62, 46, 28, 12, { fill: '#1e2126', stroke: PALETTE.ink, lineWidth: 3.0 });

    // Real Renault Captur glossy BLACK roof + A-pillars (two-tone blue/black!)
    drawRoundedBox(ctx, cx - 224, cy - 200, 448, 192, [58, 58, 12, 12], {
      fill: '#1e2126',
      stroke: PALETTE.ink,
      lineWidth: 3.6,
      watercolorSeed: 880,
      variationHex: '#2f343c',
    });
    // Subtle roof rail glossy highlight
    drawInkLine(ctx, cx - 150, cy - 188, cx + 150, cy - 188, { color: 'rgba(255,255,255,0.22)', width: 4, wobble: 0.3 });

    // Clear soft-tinted windshield glass opening so Stella & Luna sit inside!
    drawRoundedBox(ctx, cx - 196, cy - 166, 392, 148, [34, 34, 8, 8], {
      fill: '#d9e6ee',
      stroke: PALETTE.ink,
      lineWidth: 3.0,
    });

    // Rear seat headrests
    drawRoundedBox(ctx, cx - 146, cy - 104, 108, 72, 22, { fill: '#7a685b', stroke: PALETTE.ink, lineWidth: 2.4 });
    drawRoundedBox(ctx, cx + 38, cy - 104, 108, 72, 22, { fill: '#7a685b', stroke: PALETTE.ink, lineWidth: 2.4 });

    ctx.restore();
    drawRoundedBox(ctx, 48, 30, w - 96, h - 64, 20, { stroke: PALETTE.ink, lineWidth: 3.0 });
  }

  _paintCarFront(ctx, w, h, elapsed, timeSnap) {
    const bounce = Math.sin(elapsed * 11) * 3;
    const cx = w / 2;
    const cy = 485 + bounce;

    // Slight steering wheel arc peeking in front of Luna (right seat!)
    ctx.save();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(cx + 88, cy - 18, 44, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
    ctx.restore();

    // Front tires slightly wider with dark crossover arches
    drawRoundedBox(ctx, cx - 238, cy + 92, 74, 86, 18, { fill: '#232629', stroke: PALETTE.ink, lineWidth: 3.2 });
    drawRoundedBox(ctx, cx + 164, cy + 92, 74, 86, 18, { fill: '#232629', stroke: PALETTE.ink, lineWidth: 3.2 });

    // Iron Blue Renault Captur sculpted front crossover hood & fenders
    drawRoundedBox(ctx, cx - 254, cy - 22, 508, 166, [44, 44, 24, 24], {
      fill: '#1e5a96',
      stroke: PALETTE.ink,
      lineWidth: 3.6,
      watercolorSeed: 888,
      variationHex: '#3574b2',
    });

    // Sculpted hood crease lines converging toward the central diamond logo
    drawInkLine(ctx, cx - 158, cy - 14, cx - 88, cy + 20, { color: rgba('#103152', 0.48), width: 2.6, wobble: 0.3 });
    drawInkLine(ctx, cx + 158, cy - 14, cx + 88, cy + 20, { color: rgba('#103152', 0.48), width: 2.6, wobble: 0.3 });

    // Subtle windshield glass reflection diagonal sheen
    drawInkLine(ctx, cx - 150, cy - 140, cx - 108, cy - 42, { color: 'rgba(255,255,255,0.32)', width: 10, wobble: 0.4 });
    drawInkLine(ctx, cx - 118, cy - 144, cx - 90, cy - 78, { color: 'rgba(255,255,255,0.25)', width: 6, wobble: 0.4 });

    // Wide glossy black upper grille with double chrome trim blades
    drawRoundedBox(ctx, cx - 152, cy + 22, 304, 34, 16, {
      fill: '#1e2126',
      stroke: PALETTE.ink,
      lineWidth: 2.4,
    });
    drawInkLine(ctx, cx - 134, cy + 33, cx - 26, cy + 33, { color: '#dcd9d2', width: 2.8, wobble: 0.2 });
    drawInkLine(ctx, cx + 26, cy + 33, cx + 134, cy + 33, { color: '#dcd9d2', width: 2.8, wobble: 0.2 });
    drawInkLine(ctx, cx - 122, cy + 45, cx - 22, cy + 45, { color: '#b9b5ae', width: 2.0, wobble: 0.2 });
    drawInkLine(ctx, cx + 22, cy + 45, cx + 122, cy + 45, { color: '#b9b5ae', width: 2.0, wobble: 0.2 });

    // Bold central diamond emblem seated in a glossy black cradle
    ctx.save();
    ctx.translate(cx, cy + 39);
    ctx.fillStyle = '#1e2126';
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2f0eb';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, -23);
    ctx.lineTo(18, 0);
    ctx.lineTo(0, 23);
    ctx.lineTo(-18, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Slim sculpted headlights + unmistakable Renault C-shaped LED DRLs!
    [-1, 1].forEach((side) => {
      const hx = cx + side * 184;
      const hy = cy + 34;
      if (timeSnap.daylight < 0.7) {
        const g = ctx.createRadialGradient(hx, hy, 8, hx, hy, 82);
        g.addColorStop(0, 'rgba(245, 250, 255, 0.78)');
        g.addColorStop(1, 'rgba(230, 242, 255, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(hx, hy, 82, 0, Math.PI * 2);
        ctx.fill();
      }
      // Sleek tapered dark headlight cluster
      ctx.save();
      ctx.fillStyle = '#252930';
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(hx - 42, hy - 14, 84, 28, 12);
      ctx.fill();
      ctx.stroke();
      // Crisp LED projector eyes inside
      ctx.fillStyle = '#f4f9ff';
      ctx.beginPath();
      ctx.arc(hx - side * 12, hy, 7.5, 0, Math.PI * 2);
      ctx.arc(hx + side * 12, hy, 6.5, 0, Math.PI * 2);
      ctx.fill();

      // Iconic crisp white-gold C-shaped LED DRL sweeping down the bumper corner!
      ctx.strokeStyle = '#fff5cf';
      ctx.lineWidth = 5.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(hx - side * 26, hy + 10);
      ctx.lineTo(hx + side * 34, hy + 10);
      ctx.quadraticCurveTo(hx + side * 42, hy + 16, hx + side * 34, hy + 42);
      ctx.lineTo(hx + side * 18, hy + 52);
      ctx.stroke();
      ctx.restore();
    });

    // Dark lower crossover bumper cladding + trapezoidal air intake + small fog lights
    drawRoundedBox(ctx, cx - 254, cy + 94, 508, 52, [10, 10, 22, 22], {
      fill: '#23262b',
      stroke: PALETTE.ink,
      lineWidth: 3.0,
    });
    // Trapezoidal center intake
    ctx.fillStyle = '#141619';
    ctx.beginPath();
    ctx.moveTo(cx - 118, cy + 72);
    ctx.lineTo(cx + 118, cy + 72);
    ctx.lineTo(cx + 140, cy + 118);
    ctx.lineTo(cx - 140, cy + 118);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Small fog lights
    [cx - 196, cx + 196].forEach((fx) => {
      ctx.fillStyle = '#e8f0f6';
      ctx.beginPath();
      ctx.arc(fx, cy + 114, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // Silver brushed lower skid plate lip
    drawRoundedBox(ctx, cx - 128, cy + 128, 256, 15, 7, {
      fill: '#d6d2c9',
      stroke: PALETTE.ink,
      lineWidth: 2.0,
    });

    // Centered license plate: "S ♥ L"
    drawRoundedBox(ctx, cx - 56, cy + 96, 112, 32, 5, {
      fill: PALETTE.paperLight,
      stroke: PALETTE.ink,
      lineWidth: 2.4,
    });
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 20px "Patrick Hand", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('S ♥ L', cx, cy + 112);
  }

  mount(season) {
    super.mount(season);
    this.ctx.effects.configureAmbient(null, 0);
  }

  update(_dt, elapsed, timeSnap) {
    updateCanvasPlane(this._backMesh, (ctx, w, h) => this._paintBack(ctx, w, h, elapsed, timeSnap));
    updateCanvasPlane(this._carFrontMesh, (ctx, w, h) => this._paintCarFront(ctx, w, h, elapsed, timeSnap));
    this.ctx.engine.setAmbientWash('#1e2438', (1 - timeSnap.daylight) * 0.12);
  }
}
