import { BaseScene } from './BaseScene.js';
import { PALETTE, lerpColorHex, rgba } from '../art/palette.js';
import {
  drawRoundedBox,
  drawSketchMoon,
  drawSketchStar,
  fillWatercolor,
  getMoonArcPos,
  traceOrganicBlob,
} from '../art/watercolor.js';
import { createCanvasPlane, updateCanvasPlane } from '../art/textureFactory.js';

/**
 * Winter Hot Spring Onsen scene ("Onsen / Bagnetto caldo invernale").
 * Steaming watercolor turquoise-blue bath, mossy rocks, warm glowing paper lanterns,
 * floating golden yuzu citrus fruits, rising watercolor steam, and serene moonlit sky.
 */
export class OnsenScene extends BaseScene {
  constructor(ctx) {
    super('onsen', ctx);
    this.lanternGlow = true;
    this.anchors = {
      left: { x: -1.1, y: -1.45 },
      right: { x: 1.1, y: -1.45 },
      centerLeft: { x: -0.95, y: -1.45 },
      centerRight: { x: 0.95, y: -1.45 },
      napSpot: { x: 0.0, y: -1.45 },
      snackSpot: { x: 0.0, y: -1.45 },
    };
    this.bounds = { minX: -2.6, maxX: 2.6, minY: -1.75, maxY: -1.2 };

    this._buildLayers();
  }

  _buildLayers() {
    // 0. Cream sketchbook backdrop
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

    // 1. Live sky wash with stars & crescent moon
    this._skyMesh = createCanvasPlane(1024, 512, 14.8, 7.6, () => {}, { z: -5 });
    this._skyMesh.position.y = 0.7;
    this.group.add(this._skyMesh);

    // 2. Snowy rock rim, bamboo fence & glowing lanterns
    this._rockMesh = createCanvasPlane(
      1280,
      540,
      14.8,
      6.2,
      (ctx, w, h) => this._paintRocksAndBamboo(ctx, w, h),
      { z: -2 }
    );
    this._rockMesh.position.y = -1.65;
    this.group.add(this._rockMesh);

    // 3. Clickable glowing paper lanterns
    this._lanternMesh = createCanvasPlane(640, 260, 8.2, 3.2, () => {}, { z: -0.8 });
    this._lanternMesh.position.set(0.0, 0.35, -0.8);
    this._lanternMesh.userData.interactableType = 'lantern';
    this.group.add(this._lanternMesh);
    this.interactables.push(this._lanternMesh);

    // 4. Steaming foreground water ripple + floating golden yuzu citrus (drawn cleanly over pandas' lower belly!)
    this._waterFront = createCanvasPlane(1100, 320, 12.2, 3.5, () => {}, { z: 3.1 });
    this._waterFront.position.set(0.0, -2.05, 3.1);
    this.group.add(this._waterFront);
  }

  _paintRocksAndBamboo(ctx, w, h) {
    // Low bamboo privacy screen in back
    ctx.save();
    for (let x = 140; x < w - 140; x += 26) {
      drawRoundedBox(ctx, x, 68, 22, 195, 6, {
        fill: '#b99c62',
        stroke: PALETTE.inkSoft,
        lineWidth: 1.6,
        watercolorSeed: x,
        variationHex: '#9d834e',
      });
    }
    ctx.restore();

    // Snowy ground rim
    ctx.beginPath();
    ctx.ellipse(w / 2, h * 0.72, 600, 210, 0, 0, Math.PI * 2);
    fillWatercolor(ctx, 40, 180, w - 80, 340, '#e5e9ea', {
      alpha: 0.94,
      blooms: 8,
      seed: 311,
      variationHex: '#f6f8f7',
      edgeBleed: false,
    });

    // Cozy mossy stone rocks ringing the hot spring pool
    const rocks = [
      { x: 210, y: 270, rx: 86, ry: 52 },
      { x: 340, y: 238, rx: 74, ry: 44 },
      { x: 520, y: 222, rx: 92, ry: 42 },
      { x: 760, y: 225, rx: 88, ry: 42 },
      { x: 960, y: 245, rx: 80, ry: 46 },
      { x: 1090, y: 280, rx: 84, ry: 52 },
    ];
    rocks.forEach((r, i) => {
      traceOrganicBlob(ctx, r.x, r.y, r.rx, r.ry, { points: 14, wobble: 0.08, seed: 320 + i });
      fillWatercolor(ctx, r.x - r.rx, r.y - r.ry, r.rx * 2, r.ry * 2, '#918e89', {
        alpha: 0.96,
        blooms: 4,
        seed: 330 + i,
        variationHex: '#73706a',
      });
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2.6;
      ctx.stroke();
    });

    // Warm turquoise pool base behind Stella & Luna
    ctx.beginPath();
    ctx.ellipse(w / 2, 345, 445, 118, 0, 0, Math.PI * 2);
    fillWatercolor(ctx, w / 2 - 445, 225, 890, 240, '#8cc0c4', {
      alpha: 0.92,
      blooms: 10,
      seed: 340,
      variationHex: '#badde0',
    });
    ctx.strokeStyle = PALETTE.inkSoft;
    ctx.lineWidth = 2.4;
    ctx.stroke();
  }

  _paintLanterns(ctx, w, h, elapsed) {
    const drawLantern = (cx, cy, idx) => {
      const pulse = this.lanternGlow ? 0.65 + 0.3 * Math.sin(elapsed * 2.2 + idx) : 0.15;
      if (this.lanternGlow) {
        const g = ctx.createRadialGradient(cx, cy, 8, cx, cy, 96);
        g.addColorStop(0, rgba('#ffdc85', 0.68 * pulse));
        g.addColorStop(1, rgba('#ffba52', 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy, 96, 0, Math.PI * 2);
        ctx.fill();
      }
      drawRoundedBox(ctx, cx - 28, cy - 38, 56, 76, 20, {
        fill: this.lanternGlow ? '#f5cf7f' : '#c9beab',
        stroke: PALETTE.ink,
        lineWidth: 2.6,
      });
      ctx.fillStyle = PALETTE.woodDark;
      ctx.fillRect(cx - 20, cy - 42, 40, 8);
      ctx.fillRect(cx - 20, cy + 34, 40, 8);
    };
    drawLantern(120, 128, 0);
    drawLantern(w - 120, 128, 1);
  }

  _paintWaterFront(ctx, w, h, elapsed) {
    // Semi-transparent warm foreground water surface
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(w / 2, h * 0.65, 510, 108, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(138, 196, 200, 0.52)';
    ctx.fill();

    // Gentle concentric water ripples
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 2.6;
    const rPulse = 1 + Math.sin(elapsed * 1.4) * 0.08;
    ctx.beginPath();
    ctx.ellipse(w * 0.42, h * 0.55, 76 * rPulse, 16 * rPulse, 0, 0, Math.PI * 2);
    ctx.ellipse(w * 0.58, h * 0.55, 74 * rPulse, 16 * rPulse, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Floating golden yuzu citrus fruits!
    const yuzus = [
      { x: 250, y: 175, phase: 0 },
      { x: 325, y: 205, phase: 1.5 },
      { x: 760, y: 185, phase: 2.8 },
      { x: 845, y: 210, phase: 4.1 },
    ];
    yuzus.forEach((yz) => {
      const bob = Math.sin(elapsed * 2.0 + yz.phase) * 5;
      ctx.fillStyle = '#f2c34f';
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(yz.x, yz.y + bob, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = PALETTE.grassGreen;
      ctx.beginPath();
      ctx.ellipse(yz.x + 8, yz.y + bob - 14, 7, 4, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // Soft rising watercolor steam puffs
    for (let i = 0; i < 6; i++) {
      const sx = 240 + i * 125 + Math.sin(elapsed * 0.9 + i) * 24;
      const sy = 150 - ((elapsed * 26 + i * 28) % 120);
      const alpha = Math.max(0, 0.34 * (1 - (150 - sy) / 120));
      const g = ctx.createRadialGradient(sx, sy, 8, sx, sy, 54);
      g.addColorStop(0, `rgba(255, 252, 244, ${alpha})`);
      g.addColorStop(1, 'rgba(255, 252, 244, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(sx, sy, 54, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _paintSky(ctx, w, h, elapsed, timeSnap) {
    const skyHex = lerpColorHex('#5d6f91', '#c7d8e8', timeSnap.daylight);
    ctx.fillStyle = skyHex;
    ctx.fillRect(0, 0, w, h);

    const nightAlpha = Math.max(0, 1 - timeSnap.daylight * 1.15);
    if (nightAlpha > 0.05) {
      ctx.save();
      ctx.globalAlpha = nightAlpha;
      const { x: mx, y: my } = getMoonArcPos(timeSnap.hour, w, h, 0.48, 0.26);
      drawSketchMoon(ctx, mx, my, 36, { angle: -0.45 });
      const tw = 0.88 + Math.sin(elapsed * 2.2) * 0.12;
      drawSketchStar(ctx, w * 0.32, h * 0.3, 20 * tw, { seed: 23 });
      drawSketchStar(ctx, w * 0.52, h * 0.18, 9, { seed: 11, lineWidth: 1.5 });
      ctx.restore();
    }
  }

  handleInteractableClick(obj) {
    if (obj.userData.interactableType === 'lantern') {
      this.lanternGlow = !this.lanternGlow;
      this.ctx.audio.playClickSoft();
      return this.lanternGlow ? 'Lanterne accese' : 'Lanterne spente';
    }
    return null;
  }

  mount(season) {
    super.mount(season);
    this.ctx.effects.configureAmbient('snow', 22, { width: 14, height: 9 });
  }

  update(_dt, elapsed, timeSnap) {
    updateCanvasPlane(this._skyMesh, (ctx, w, h) => this._paintSky(ctx, w, h, elapsed, timeSnap));
    updateCanvasPlane(this._lanternMesh, (ctx, w, h) => this._paintLanterns(ctx, w, h, elapsed));
    updateCanvasPlane(this._waterFront, (ctx, w, h) => this._paintWaterFront(ctx, w, h, elapsed));
    this.ctx.engine.setAmbientWash('#24304a', (1 - timeSnap.daylight) * 0.16);
  }
}
