import { BaseScene } from './BaseScene.js';
import { PALETTE, lerpColorHex, rgba } from '../art/palette.js';
import {
  drawInkLine,
  drawSketchFlower,
  drawSketchMoon,
  drawSketchStar,
  fillWatercolor,
  getMoonArcPos,
  seededRandom,
  traceOrganicBlob,
} from '../art/watercolor.js';
import { createCanvasPlane, updateCanvasPlane } from '../art/textureFactory.js';

/**
 * Hand-drawn watercolor outdoor sketchbook scene.
 * Directly inspired by Drawing 23 (soft painted rectangular night wash, crooked crescent moon & star,
 * delicate ink horizon with tiny pastel wildflowers) and Drawing 24 (soft green watercolor meadow).
 */
export class OutdoorScene extends BaseScene {
  constructor(ctx) {
    super('outdoor', ctx);
    this.anchors = {
      left: { x: -2.0, y: -1.75 },
      right: { x: 2.0, y: -1.75 },
      centerLeft: { x: -1.05, y: -1.68 },
      centerRight: { x: 1.05, y: -1.68 },
      stargazeLeft: { x: -0.95, y: -1.35 },
      stargazeRight: { x: 0.75, y: -1.35 },
      napSpot: { x: -2.5, y: -1.85 },
      snackSpot: { x: 0, y: -1.9 },
    };
    this.bounds = { minX: -4.8, maxX: 4.8, minY: -2.35, maxY: -1.15 };

    this._lastSkyKey = '';
    this._skyMesh = null;
    this._groundMesh = null;
    this._celestialMesh = null;
    this._buildLayers();
  }

  _buildLayers() {
    // 1. Cream sketchbook paper backdrop
    const bgPaper = createCanvasPlane(
      512,
      256,
      28,
      14,
      (ctx, w, h) => {
        ctx.fillStyle = PALETTE.paper;
        ctx.fillRect(0, 0, w, h);
      },
      { z: -6, transparent: false }
    );
    this.group.add(bgPaper);

    // 2. Rectangular watercolor sky wash with painterly irregular edges (Drawing 23!)
    this._skyMesh = createCanvasPlane(
      1024,
      512,
      13.6,
      7.2,
      (ctx, w, h) => this._paintSkyWash(ctx, w, h, '#aab6ca', 0),
      { z: -4 }
    );
    this._skyMesh.position.y = 0.7;
    this.group.add(this._skyMesh);

    // 3. Hand-drawn sun / crescent moon & crooked stars
    this._celestialMesh = createCanvasPlane(
      1024,
      512,
      13.2,
      6.8,
      () => {},
      { z: -2.5 }
    );
    this._celestialMesh.position.y = 0.85;
    this.group.add(this._celestialMesh);

    // 4. Meadow watercolor ground + ink horizon + delicate wildflowers
    this._groundMesh = createCanvasPlane(
      1024,
      512,
      14.8,
      5.2,
      () => {},
      { z: -1 }
    );
    this._groundMesh.position.y = -2.1;
    this.group.add(this._groundMesh);
  }

  mount(season) {
    super.mount(season);
    this._lastSkyKey = '';
    this._paintGround();
    this.ctx.effects.configureAmbient(season.ambientParticle, season.ambientCount, {
      width: 14,
      height: 9,
    });
  }

  _paintSkyWash(ctx, w, h, skyHex, duskWarmth) {
    const rand = seededRandom(2324);
    ctx.save();
    // Irregular brush-edge sky rectangle just like Drawing 23
    ctx.beginPath();
    const padX = 56;
    const padY = 34;
    ctx.moveTo(padX, padY);
    for (let x = padX; x <= w - padX; x += 64) {
      ctx.lineTo(x, padY + (rand() - 0.5) * 18);
    }
    for (let y = padY; y <= h - padY; y += 48) {
      ctx.lineTo(w - padX + (rand() - 0.5) * 28, y);
    }
    for (let x = w - padX; x >= padX; x -= 64) {
      ctx.lineTo(x, h - padY + (rand() - 0.5) * 14);
    }
    for (let y = h - padY; y >= padY; y -= 48) {
      ctx.lineTo(padX + (rand() - 0.5) * 24, y);
    }
    ctx.closePath();
    fillWatercolor(ctx, padX, padY, w - padX * 2, h - padY * 2, skyHex, {
      alpha: 0.78,
      blooms: 12,
      seed: 23,
      variationHex: duskWarmth > 0.2 ? '#f0c29e' : PALETTE.paperLight,
      edgeBleed: false,
    });
    ctx.restore();
  }

  _paintCelestial(ctx, w, h, timeSnap, elapsed) {
    const daylight = timeSnap.daylight;
    const hour = timeSnap.hour;

    // Day sun arc (only during daytime — never overlaps the crescent moon!)
    if (daylight > 0.45) {
      const sunAlpha = Math.min(1, (daylight - 0.45) / 0.35);
      const sunT = Math.max(0, Math.min(1, (hour - 6) / 13));
      const sx = w * (0.2 + sunT * 0.6);
      const sy = h * (0.52 - Math.sin(sunT * Math.PI) * 0.34);
      ctx.save();
      ctx.globalAlpha = sunAlpha * 0.92;
      const g = ctx.createRadialGradient(sx, sy, 10, sx, sy, 86);
      g.addColorStop(0, 'rgba(248, 224, 130, 0.9)');
      g.addColorStop(0.55, 'rgba(248, 214, 128, 0.32)');
      g.addColorStop(1, 'rgba(248, 214, 128, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(sx, sy, 86, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f6d872';
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2.4;
      traceOrganicBlob(ctx, sx, sy, 34, 34, { points: 14, wobble: 0.04, seed: 5 });
      ctx.fill();
      ctx.stroke();

      // Soft hand-drawn clouds
      ctx.fillStyle = rgba(PALETTE.paperLight, 0.72);
      ctx.strokeStyle = rgba(PALETTE.inkSoft, 0.45);
      ctx.lineWidth = 1.8;
      const drift = (elapsed * 4) % (w + 200);
      const drawCloud = (cx, cy, s) => {
        ctx.beginPath();
        ctx.ellipse(cx, cy, 52 * s, 20 * s, 0, 0, Math.PI * 2);
        ctx.ellipse(cx - 26 * s, cy + 4 * s, 32 * s, 16 * s, 0, 0, Math.PI * 2);
        ctx.ellipse(cx + 28 * s, cy + 4 * s, 34 * s, 15 * s, 0, 0, Math.PI * 2);
        ctx.fill();
      };
      drawCloud(((180 + drift) % (w + 180)) - 90, 122, 1.0);
      drawCloud(((620 + drift * 0.7) % (w + 180)) - 90, 165, 0.85);
      ctx.restore();
    }

    // Night luminous crescent moon & larger glowing crooked star (directly inspired by Drawing 23!)
    const nightAlpha = Math.max(0, Math.min(1, (0.55 - daylight) / 0.35));
    if (nightAlpha > 0.05) {
      ctx.save();
      ctx.globalAlpha = nightAlpha;
      const { x: mx, y: my } = getMoonArcPos(hour, w, h);
      // Soft luminous watercolor halo behind the moon
      const mg = ctx.createRadialGradient(mx, my, 12, mx, my, 98);
      mg.addColorStop(0, 'rgba(255, 244, 178, 0.78)');
      mg.addColorStop(0.5, 'rgba(248, 228, 130, 0.28)');
      mg.addColorStop(1, 'rgba(248, 228, 130, 0)');
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(mx, my, 98, 0, Math.PI * 2);
      ctx.fill();
      drawSketchMoon(ctx, mx, my, 42, { fill: '#ffea80', angle: -0.45 });

      const twinkle = 0.92 + Math.sin(elapsed * 2.4) * 0.08;
      const stx = w * 0.34;
      const sty = h * 0.34;
      const sg = ctx.createRadialGradient(stx, sty, 6, stx, sty, 56);
      sg.addColorStop(0, 'rgba(255, 242, 165, 0.62)');
      sg.addColorStop(1, 'rgba(255, 242, 165, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(stx, sty, 56, 0, Math.PI * 2);
      ctx.fill();
      drawSketchStar(ctx, stx, sty, 34 * twinkle, { fill: '#ffeb82', seed: 23, lineWidth: 2.6 });

      drawSketchStar(ctx, w * 0.53, h * 0.2, 12, { fill: '#ffea80', seed: 11, lineWidth: 1.7 });
      drawSketchStar(ctx, w * 0.79, h * 0.42, 11, { fill: '#ffea80', seed: 19, lineWidth: 1.6 });
      drawSketchStar(ctx, w * 0.23, h * 0.24, 10, { fill: '#ffea80', seed: 29, lineWidth: 1.6 });
      ctx.restore();
    }
  }

  _paintGround() {
    const s = this.season;
    updateCanvasPlane(this._groundMesh, (ctx, w, h) => {
      const rand = seededRandom(s.months[0] * 100 + 24);
      // Soft watercolor grass wash (Drawing 24!)
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(40, 215);
      ctx.quadraticCurveTo(w * 0.32, 178, w * 0.54, 188);
      ctx.quadraticCurveTo(w * 0.78, 174, w - 40, 218);
      ctx.quadraticCurveTo(w * 0.86, 360, w * 0.52, 345);
      ctx.quadraticCurveTo(w * 0.18, 370, 40, 215);
      ctx.closePath();
      fillWatercolor(ctx, 30, 160, w - 60, 210, s.groundColor, {
        alpha: 0.72,
        blooms: 10,
        seed: 24,
        variationHex: s.groundLight,
        edgeBleed: false,
      });
      ctx.restore();

      // Thin charming hand-drawn ink horizon line & grass tufts
      drawInkLine(ctx, 56, 206, w - 56, 202, { width: 2.3, wobble: 3.2, segments: 24, seed: 23 });
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2.0;
      for (let i = 0; i < 16; i++) {
        const gx = 90 + rand() * (w - 180);
        const gy = 200 + (rand() - 0.5) * 14;
        ctx.beginPath();
        ctx.moveTo(gx - 8, gy + 4);
        ctx.lineTo(gx - 3, gy - 10);
        ctx.lineTo(gx + 2, gy + 3);
        ctx.lineTo(gx + 8, gy - 9);
        ctx.lineTo(gx + 12, gy + 4);
        ctx.stroke();
      }

      // Delicate wildflowers (Drawing 23!)
      const flowerPositions = [
        { x: 165, y: 224, sz: 12 },
        { x: 235, y: 258, sz: 11 },
        { x: 290, y: 220, sz: 9 },
        { x: 740, y: 222, sz: 10 },
        { x: 805, y: 256, sz: 13 },
        { x: 860, y: 224, sz: 10 },
        { x: 520, y: 266, sz: 10 },
      ];
      flowerPositions.forEach((fp, idx) => {
        const col = s.flowerColors[idx % s.flowerColors.length];
        drawSketchFlower(ctx, fp.x, fp.y, fp.sz, col, {
          stemHeight: idx % 2 === 0 ? 22 : 0,
          seed: idx * 17 + 9,
        });
      });
    });
  }

  update(_dt, elapsed, timeSnap) {
    const s = this.season;
    const baseSky = lerpColorHex(s.skyNight, s.skyDay, timeSnap.daylight);
    const skyKey = `${s.id}_${Math.round(timeSnap.daylight * 20)}_${Math.round(timeSnap.warmth * 10)}`;
    if (skyKey !== this._lastSkyKey) {
      this._lastSkyKey = skyKey;
      updateCanvasPlane(this._skyMesh, (ctx, w, h) => {
        this._paintSkyWash(ctx, w, h, baseSky, timeSnap.warmth);
      });
    }

    updateCanvasPlane(this._celestialMesh, (ctx, w, h) => {
      this._paintCelestial(ctx, w, h, timeSnap, elapsed);
    });

    // Gentle night atmospheric wash so pandas still glow warm and readable
    const nightWashOpacity = (1 - timeSnap.daylight) * 0.16;
    this.ctx.engine.setAmbientWash('#2a3552', nightWashOpacity);
  }
}
