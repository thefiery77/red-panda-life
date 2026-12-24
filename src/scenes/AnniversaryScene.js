import { BaseScene } from './BaseScene.js';
import { PALETTE, lerpColorHex, rgba } from '../art/palette.js';
import {
  drawInkLine,
  drawRoundedBox,
  drawSketchFlower,
  drawSketchMoon,
  drawSketchStar,
  fillWatercolor,
  getMoonArcPos,
} from '../art/watercolor.js';
import { createCanvasPlane, updateCanvasPlane } from '../art/textureFactory.js';

/**
 * Dedicated romantic watercolor Anniversary scene ("25 Aprile · Anniversario di Stella & Luna").
 * Features:
 *  - Soft spring rose-and-periwinkle watercolor sky with luminous crescent moon & crooked star
 *  - Wooden garden arch draped with pink/cream roses, vines & warm twinkling fairy lights
 *  - Cozy cream picnic blanket with heart-shaped cake & sparkling glasses (clickable!)
 *  - Slowly rising warm glowing paper lanterns & floating cherry blossom petals
 */
export class AnniversaryScene extends BaseScene {
  constructor(ctx) {
    super('anniversary', ctx);
    this._lanterns = Array.from({ length: 5 }, (_, i) => ({
      x: 0.14 + i * 0.18,
      y: (i * 0.23) % 1,
      speed: 0.045 + (i % 3) * 0.015,
      phase: i * 1.4,
    }));

    this.anchors = {
      left: { x: -0.62, y: -1.35 },
      right: { x: 0.62, y: -1.35 },
      centerLeft: { x: -0.62, y: -1.35 },
      centerRight: { x: 0.62, y: -1.35 },
      napSpot: { x: 0.0, y: -1.35 },
      snackSpot: { x: 0.0, y: -1.35 },
      stargazeLeft: { x: -0.7, y: -1.35 },
      stargazeRight: { x: 0.7, y: -1.35 },
    };
    this.bounds = { minX: -4.0, maxX: 4.0, minY: -2.2, maxY: -1.1 };

    this._buildLayers();
  }

  _buildLayers() {
    // 0. Cream sketchbook paper backdrop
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

    // 1. Live spring romantic sky wash with luminous moon, crooked star & rising lanterns
    this._skyMesh = createCanvasPlane(1024, 512, 14.8, 7.6, () => {}, { z: -5 });
    this._skyMesh.position.y = 0.75;
    this.group.add(this._skyMesh);

    // 2. Blooming spring meadow, wildflowers, picnic blanket & floral arch
    const gardenMesh = createCanvasPlane(
      1440,
      810,
      14.8,
      8.3,
      (ctx, w, h) => this._paintGardenAndArch(ctx, w, h),
      { z: -2.2 }
    );
    gardenMesh.position.y = -0.05;
    this.group.add(gardenMesh);

    // 3. Twinkling fairy lights draped along the floral arch (clickable!)
    this._archLights = createCanvasPlane(900, 620, 9.2, 6.4, () => {}, { z: -0.8 });
    this._archLights.position.set(0.0, 0.2, -0.8);
    this._archLights.userData.interactableType = 'anniv-arch';
    this.group.add(this._archLights);
    this.interactables.push(this._archLights);

    // 4. Romantic heart cake & two sparkling celebration glasses on the blanket (clickable!)
    this._cakeMesh = createCanvasPlane(320, 200, 2.5, 1.55, () => {}, { z: 3.1 });
    this._cakeMesh.position.set(0.0, -2.25, 3.1);
    this._cakeMesh.userData.interactableType = 'anniv-cake';
    this.group.add(this._cakeMesh);
    this.interactables.push(this._cakeMesh);
  }

  _paintSky(ctx, w, h, elapsed, timeSnap) {
    // Dreamy rose-peach to periwinkle spring anniversary wash
    const baseDay = '#e9d3d9';
    const baseNight = '#637196';
    const skyHex = lerpColorHex(baseNight, baseDay, timeSnap.daylight);
    ctx.fillStyle = skyHex;
    ctx.fillRect(0, 0, w, h);

    // Soft warm golden glow centered behind the floral arch
    const halo = ctx.createRadialGradient(w / 2, h * 0.65, 24, w / 2, h * 0.65, 360);
    halo.addColorStop(0, 'rgba(255, 236, 195, 0.42)');
    halo.addColorStop(1, 'rgba(255, 224, 180, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, w, h);

    // Luminous crescent moon & crooked golden star (Drawing 23 tribute!)
    const { x: mx, y: my } = getMoonArcPos(timeSnap.hour, w, h, 0.46, 0.24);
    const mg = ctx.createRadialGradient(mx, my, 10, mx, my, 82);
    mg.addColorStop(0, 'rgba(255, 244, 180, 0.72)');
    mg.addColorStop(1, 'rgba(255, 234, 140, 0)');
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.arc(mx, my, 82, 0, Math.PI * 2);
    ctx.fill();
    drawSketchMoon(ctx, mx, my, 36, { fill: '#ffea82', angle: -0.45 });

    const tw = 0.9 + Math.sin(elapsed * 2.2) * 0.1;
    drawSketchStar(ctx, w * 0.23, h * 0.26, 28 * tw, { fill: '#ffeb82', seed: 23, lineWidth: 2.4 });
    drawSketchStar(ctx, w * 0.42, h * 0.16, 10, { fill: '#ffea80', seed: 11, lineWidth: 1.5 });
    drawSketchStar(ctx, w * 0.62, h * 0.18, 9, { fill: '#ffea80', seed: 19, lineWidth: 1.4 });

    // Gently rising glowing paper lanterns
    for (const ln of this._lanterns) {
      const lx = (ln.x + Math.sin(elapsed * 0.6 + ln.phase) * 0.025) * w;
      const ly = (1 - ((ln.y + elapsed * ln.speed) % 1)) * h * 0.85;
      const lg = ctx.createRadialGradient(lx, ly, 4, lx, ly, 36);
      lg.addColorStop(0, 'rgba(255, 224, 140, 0.75)');
      lg.addColorStop(1, 'rgba(255, 194, 96, 0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(lx, ly, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fce094';
      ctx.strokeStyle = PALETTE.inkSoft;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(lx - 10, ly - 13, 20, 26, 6);
      ctx.fill();
      ctx.stroke();
    }
  }

  _paintGardenAndArch(ctx, w, h) {
    // Lush spring watercolor meadow
    ctx.beginPath();
    ctx.moveTo(42, 470);
    ctx.quadraticCurveTo(w * 0.3, 420, w * 0.5, 435);
    ctx.quadraticCurveTo(w * 0.72, 418, w - 42, 475);
    ctx.lineTo(w - 42, h - 34);
    ctx.lineTo(42, h - 34);
    ctx.closePath();
    fillWatercolor(ctx, 40, 410, w - 80, h - 420, '#8fb170', {
      alpha: 0.9,
      blooms: 10,
      seed: 2504,
      variationHex: '#bdd29c',
    });
    drawInkLine(ctx, 56, 466, w - 56, 464, { width: 2.2, wobble: 2.2, segments: 24, seed: 25 });

    // Romantic wooden garden arch framing Stella & Luna!
    const ax = w / 2;
    const baseY = 536;
    const archR = 235;
    ctx.save();
    ctx.strokeStyle = PALETTE.woodDark;
    ctx.lineWidth = 24;
    ctx.beginPath();
    ctx.moveTo(ax - archR, baseY);
    ctx.lineTo(ax - archR, 330);
    ctx.arc(ax, 330, archR, Math.PI, 0, false);
    ctx.lineTo(ax + archR, baseY);
    ctx.stroke();

    ctx.strokeStyle = PALETTE.woodLight;
    ctx.lineWidth = 14;
    ctx.stroke();
    ctx.restore();

    // Lush floral garland of pastel pink & cream roses across the arch!
    const colors = ['#f2a2ae', '#fce8e4', '#e87d8f', '#f6e1a8'];
    for (let i = 0; i <= 14; i++) {
      const a = Math.PI + (i / 14) * Math.PI;
      const fx = ax + Math.cos(a) * archR;
      const fy = 330 + Math.sin(a) * archR;
      ctx.fillStyle = PALETTE.grassGreen;
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(fx, fy, 28, 18, a, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = colors[i % colors.length];
      ctx.beginPath();
      ctx.arc(fx, fy, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Cozy cream-and-rose anniversary picnic blanket
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(ax, 595, 290, 74, 0, 0, Math.PI * 2);
    fillWatercolor(ctx, ax - 295, 515, 590, 160, '#f5e8dc', {
      alpha: 0.94,
      blooms: 6,
      seed: 2505,
      variationHex: '#f4c8cd',
    });
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.8;
    ctx.stroke();
    ctx.strokeStyle = '#e48d9a';
    ctx.lineWidth = 4;
    ctx.setLineDash([14, 10]);
    ctx.beginPath();
    ctx.ellipse(ax, 595, 255, 54, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Scattered delicate spring wildflowers around the arch
    const flowers = [
      { x: 185, y: 545, sz: 13 },
      { x: 285, y: 615, sz: 11 },
      { x: 355, y: 525, sz: 10 },
      { x: 1080, y: 525, sz: 11 },
      { x: 1160, y: 615, sz: 13 },
      { x: 1260, y: 545, sz: 11 },
    ];
    flowers.forEach((fp, i) => {
      drawSketchFlower(ctx, fp.x, fp.y, fp.sz, i % 2 === 0 ? PALETTE.flowerPink : PALETTE.flowerBlue, {
        stemHeight: 22,
        seed: 250 + i * 11,
      });
    });

    // Romantic hand-lettered banner above the arch
    drawRoundedBox(ctx, ax - 205, 44, 410, 56, 24, {
      fill: 'rgba(250, 243, 228, 0.92)',
      stroke: PALETTE.ink,
      lineWidth: 2.6,
    });
    ctx.fillStyle = '#c44d5c';
    ctx.font = 'bold 34px "Caveat", cursive';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('25 Aprile · Buon Anniversario 💕', ax, 72);
  }

  _paintArchLights(ctx, w, h, elapsed) {
    const cx = w / 2;
    const cy = 305;
    const r = 232;
    for (let i = 1; i < 11; i++) {
      const a = Math.PI + (i / 11) * Math.PI;
      const lx = cx + Math.cos(a) * r;
      const ly = cy + Math.sin(a) * r + 14;
      const pulse = 0.6 + 0.4 * Math.sin(elapsed * 2.8 + i);
      const g = ctx.createRadialGradient(lx, ly, 2, lx, ly, 26);
      g.addColorStop(0, rgba('#ffe89a', 0.85 * pulse));
      g.addColorStop(1, rgba('#ffe89a', 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(lx, ly, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff3b8';
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(lx, ly, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  _paintCake(ctx, w, h, elapsed) {
    const cx = w / 2;
    const by = h * 0.72;
    // White ceramic plate
    ctx.fillStyle = PALETTE.paperLight;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(cx, by + 10, 74, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Romantic strawberry heart cake!
    ctx.fillStyle = '#f2a2ae';
    ctx.beginPath();
    ctx.roundRect(cx - 42, by - 36, 84, 44, 14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fdf2ea';
    ctx.beginPath();
    ctx.roundRect(cx - 44, by - 40, 88, 18, 10);
    ctx.fill();
    ctx.stroke();
    // Little heart topper
    ctx.fillStyle = '#d9525e';
    ctx.beginPath();
    ctx.arc(cx - 6, by - 48, 8, 0, Math.PI * 2);
    ctx.arc(cx + 6, by - 48, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Two sparkling glasses flanking the cake
    [-82, 82].forEach((ox) => {
      ctx.fillStyle = 'rgba(255, 240, 195, 0.85)';
      ctx.beginPath();
      ctx.roundRect(cx + ox - 10, by - 26, 20, 26, 6);
      ctx.fill();
      ctx.stroke();
      drawInkLine(ctx, cx + ox, by, cx + ox, by + 14, { width: 3, color: PALETTE.inkSoft });
    });

    // Subtle rising heart sparkle above cake
    const sy = by - 66 - ((elapsed * 16) % 24);
    ctx.fillStyle = rgba('#e46a64', 0.65);
    ctx.beginPath();
    ctx.arc(cx, sy, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  handleInteractableClick(obj) {
    const t = obj.userData.interactableType;
    if (t === 'anniv-cake' || t === 'anniv-arch') {
      this.ctx.audio.playKiss();
      this.ctx.audio.playSparkle();
      this.ctx.effects.spawnEmote('heart', 0, -0.6, { count: 7, scale: 0.48, vy: 1.0, life: 2.3 });
      this.ctx.effects.spawnEmote('star', 0, -0.35, { count: 5, scale: 0.46, vy: 1.1, life: 2.4 });
      this.ctx.effects.spawnEmote('moon', 0, -0.3, { count: 4, scale: 0.48, vy: 0.9, life: 2.5 });
      if (this.ctx.memory) this.ctx.memory.addBond(2);
      return 'Buon Anniversario, Stella & Luna! 💕';
    }
    return null;
  }

  mount(season) {
    super.mount(season);
    this.ctx.effects.configureAmbient('petal', 22, { width: 14, height: 9 });
  }

  update(_dt, elapsed, timeSnap) {
    updateCanvasPlane(this._skyMesh, (ctx, w, h) => this._paintSky(ctx, w, h, elapsed, timeSnap));
    updateCanvasPlane(this._archLights, (ctx, w, h) => this._paintArchLights(ctx, w, h, elapsed));
    updateCanvasPlane(this._cakeMesh, (ctx, w, h) => this._paintCake(ctx, w, h, elapsed));
    this.ctx.engine.setAmbientWash('#2a2236', (1 - timeSnap.daylight) * 0.14);
  }
}
