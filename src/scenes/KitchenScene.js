import { BaseScene } from './BaseScene.js';
import { PALETTE, lerpColorHex, rgba } from '../art/palette.js';
import {
  drawInkLine,
  drawRoundedBox,
  drawSketchMoon,
  drawSketchStar,
  fillWatercolor,
} from '../art/watercolor.js';
import { createCanvasPlane, updateCanvasPlane } from '../art/textureFactory.js';

const RECIPES = [
  { id: 'cocoa', label: 'Cioccolata calda', emoji: '☕' },
  { id: 'fruit-pie', label: 'Torta alla frutta del frutteto', emoji: '🥧' },
  { id: 'xmas-cookies', label: 'Biscotti di Natale', emoji: '🍪' },
];

/**
 * Cozy Long Green Cottage Kitchen ("Lunga cucina verde").
 * Hand-drawn watercolor & ink aesthetic featuring:
 *  - Full-width sage-green lower cabinets with brass knobs & honey-oak countertop
 *  - Cream tiled backsplash & warm cream walls
 *  - Open shelves with jam jars, teapot, stacked plates & trailing potted herb
 *  - Hanging copper pots & wooden spoons on a brass rail
 *  - Integrated vintage green stove/oven (clickable to bake!)
 *  - Window above sink with live sky, rain streaks & tiny windowsill herb
 *  - Steaming cocoa / fruit pie / Christmas cookies resting cleanly on the counter
 */
export class KitchenScene extends BaseScene {
  constructor(ctx) {
    super('kitchen', ctx);
    this.recipeIndex = 0;
    this._bakeFlash = 0;

    this.anchors = {
      left: { x: -1.45, y: -1.85 },
      right: { x: 1.25, y: -1.85 },
      centerLeft: { x: -0.95, y: -1.85 },
      centerRight: { x: 0.95, y: -1.85 },
      snackSpot: { x: 0.0, y: -1.95 },
      napSpot: { x: -0.1, y: -1.95 },
    };
    this.bounds = { minX: -4.2, maxX: 4.0, minY: -2.4, maxY: -1.45 };

    this._buildRoom();
  }

  _buildRoom() {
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

    // 1. Live kitchen window sky (behind cutout)
    this._windowSky = createCanvasPlane(460, 460, 3.2, 3.0, () => {}, { z: -5.5 });
    this._windowSky.position.set(0.05, 1.48, -5.5);
    this.group.add(this._windowSky);

    // 2. Long green cottage kitchen walls, cabinets, shelves, copper pots, rug
    const roomMesh = createCanvasPlane(
      1440,
      810,
      14.8,
      8.3,
      (ctx, w, h) => this._paintStaticRoom(ctx, w, h),
      { z: -3 }
    );
    roomMesh.position.y = -0.05;
    this.group.add(roomMesh);

    // 3. Integrated clickable vintage oven & steaming cocoa pot
    this._stoveMesh = createCanvasPlane(320, 300, 2.6, 2.45, () => {}, { z: -1.4 });
    this._stoveMesh.position.set(-3.45, -0.35, -1.4);
    this._stoveMesh.userData.interactableType = 'oven';
    this.group.add(this._stoveMesh);
    this.interactables.push(this._stoveMesh);

    // 4. Steaming treat resting cleanly ON TOP of the right green counter oak surface
    this._treatMesh = createCanvasPlane(300, 200, 2.3, 1.5, () => {}, { z: -0.6 });
    this._treatMesh.position.set(3.55, 0.56, -0.6);
    this._treatMesh.userData.interactableType = 'treat';
    this.group.add(this._treatMesh);
    this.interactables.push(this._treatMesh);
  }

  _paintStaticRoom(ctx, w, h) {
    const wallX = 48;
    const wallY = 30;
    const wallW = w - 96;
    const floorY = 530;
    const counterY = 382;

    // Warm cream-butter walls
    drawRoundedBox(ctx, wallX, wallY, wallW, floorY - wallY, 20, {
      fill: '#f4e9d6',
      stroke: PALETTE.ink,
      lineWidth: 3.0,
      watercolorSeed: 201,
      variationHex: '#e7d7bc',
    });

    // Subtle soft tile backsplash band spanning the whole long kitchen
    drawRoundedBox(ctx, wallX + 12, 272, wallW - 24, 114, 4, {
      fill: '#f9f4ea',
      stroke: PALETTE.inkSoft,
      lineWidth: 1.6,
    });
    ctx.strokeStyle = rgba(PALETTE.sofaShade, 0.22);
    ctx.lineWidth = 1.4;
    for (let x = wallX + 48; x < wallX + wallW - 18; x += 44) {
      ctx.beginPath();
      ctx.moveTo(x, 274);
      ctx.lineTo(x, 384);
      ctx.stroke();
    }
    for (let y = 310; y < 384; y += 36) {
      ctx.beginPath();
      ctx.moveTo(wallX + 14, y);
      ctx.lineTo(wallX + wallW - 14, y);
      ctx.stroke();
    }

    // Wooden floorboards
    drawRoundedBox(ctx, wallX, floorY, wallW, h - floorY - 34, 16, {
      fill: '#c4976d',
      stroke: PALETTE.ink,
      lineWidth: 2.8,
      watercolorSeed: 205,
      variationHex: PALETTE.woodWarm,
    });
    for (let y = floorY + 42; y < h - 42; y += 44) {
      drawInkLine(ctx, wallX + 8, y, wallX + wallW - 8, y, {
        color: rgba(PALETTE.woodDark, 0.42),
        width: 1.5,
        wobble: 1.2,
        segments: 18,
        seed: y,
      });
    }

    // LONG SAGE-GREEN LOWER CABINETS spanning full wall width!
    const cabX = wallX + 18;
    const cabW = wallW - 36;
    const cabH = floorY - counterY;
    drawRoundedBox(ctx, cabX, counterY, cabW, cabH, 10, {
      fill: '#6e8c68',
      stroke: PALETTE.ink,
      lineWidth: 3.0,
      watercolorSeed: 210,
      variationHex: '#557250',
    });

    // Cabinet doors, shaker frames & brass knobs (skip stove slot around x=275..500)
    const doorStarts = [82, 178, 520, 622, 724, 826, 928, 1030, 1132, 1234];
    doorStarts.forEach((dx, idx) => {
      const dw = idx === 1 ? 82 : 90;
      // Top drawer
      drawRoundedBox(ctx, dx, counterY + 26, dw, 32, 4, {
        fill: '#7d9b77',
        stroke: PALETTE.ink,
        lineWidth: 2.0,
      });
      // Door panel below
      drawRoundedBox(ctx, dx, counterY + 66, dw, 70, 5, {
        fill: '#7d9b77',
        stroke: PALETTE.ink,
        lineWidth: 2.0,
      });
      // Tiny brass knobs
      ctx.fillStyle = PALETTE.xmasGold;
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(dx + dw / 2, counterY + 42, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(dx + (idx % 2 === 0 ? dw - 14 : 14), counterY + 86, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // Warm honey-oak countertop spanning full kitchen width!
    drawRoundedBox(ctx, cabX - 6, counterY - 12, cabW + 12, 24, 7, {
      fill: '#c89b6e',
      stroke: PALETTE.ink,
      lineWidth: 2.8,
      watercolorSeed: 212,
      variationHex: PALETTE.woodLight,
    });

    // Window cutout centered above sink
    const winX = 725;
    const winY = 225;
    const winW = 246;
    const winH = 215;
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.roundRect(winX - winW / 2, winY - winH / 2, winW, winH, 28);
    ctx.fill();
    ctx.restore();

    drawRoundedBox(ctx, winX - winW / 2, winY - winH / 2, winW, winH, 28, {
      stroke: PALETTE.ink,
      lineWidth: 5.5,
    });
    drawInkLine(ctx, winX, winY - winH / 2, winX, winY + winH / 2, { width: 4, wobble: 0.6 });
    drawInkLine(ctx, winX - winW / 2, winY, winX + winW / 2, winY, { width: 4, wobble: 0.6 });
    // Sill + tiny potted basil plant
    drawRoundedBox(ctx, winX - winW / 2 - 14, winY + winH / 2 - 10, winW + 28, 16, 5, {
      fill: PALETTE.woodLight,
      stroke: PALETTE.ink,
      lineWidth: 2.4,
    });
    drawRoundedBox(ctx, winX + 64, winY + winH / 2 - 42, 34, 32, 6, {
      fill: '#c87250',
      stroke: PALETTE.ink,
      lineWidth: 2.0,
    });
    ctx.fillStyle = PALETTE.grassGreen;
    ctx.beginPath();
    ctx.ellipse(winX + 74, winY + winH / 2 - 50, 10, 14, -0.4, 0, Math.PI * 2);
    ctx.ellipse(winX + 88, winY + winH / 2 - 52, 10, 14, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cute brass sink faucet below window
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(winX - 4, counterY - 12);
    ctx.lineTo(winX - 4, counterY - 46);
    ctx.arc(winX + 12, counterY - 46, 16, Math.PI, 0);
    ctx.stroke();
    ctx.strokeStyle = PALETTE.xmasGold;
    ctx.lineWidth = 3;
    ctx.stroke();

    // Left sage wall shelf + jam jars + hanging copper pots!
    drawRoundedBox(ctx, 118, 152, 340, 20, 6, { fill: '#6e8c68', stroke: PALETTE.ink, lineWidth: 2.5 });
    [152, 204, 260, 320, 382].forEach((jx, idx) => {
      const col = ['#d66552', '#e8b95c', '#98b473', '#b894c8', '#f5ecda'][idx];
      drawRoundedBox(ctx, jx, 108, 34, 44, 8, { fill: col, stroke: PALETTE.ink, lineWidth: 2.0 });
      ctx.fillStyle = PALETTE.paperLight;
      ctx.fillRect(jx - 2, 102, 38, 10);
      ctx.strokeRect(jx - 2, 102, 38, 10);
    });
    // Brass rail with hanging copper pots & ladle
    drawInkLine(ctx, 138, 224, 438, 224, { width: 4, color: PALETTE.xmasGold, wobble: 0.4 });
    [186, 256, 336].forEach((px, idx) => {
      drawInkLine(ctx, px, 224, px, 248, { width: 2.2, color: PALETTE.ink });
      ctx.fillStyle = idx === 2 ? PALETTE.woodLight : '#cc7e54';
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(px, 268, idx === 2 ? 14 : 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // Right sage wall shelf + ceramic plates, teapot & trailing pothos plant!
    drawRoundedBox(ctx, 945, 152, 365, 20, 6, { fill: '#6e8c68', stroke: PALETTE.ink, lineWidth: 2.5 });
    // Cute stack of cream plates
    [0, 1, 2].forEach((i) => {
      drawRoundedBox(ctx, 982, 136 - i * 10, 66, 12, 6, { fill: PALETTE.paperLight, stroke: PALETTE.ink, lineWidth: 1.8 });
    });
    // Cozy teapot
    drawRoundedBox(ctx, 1096, 106, 52, 46, 18, { fill: PALETTE.flowerBlue, stroke: PALETTE.ink, lineWidth: 2.2 });
    // Trailing green plant
    drawRoundedBox(ctx, 1212, 106, 46, 46, 8, { fill: '#c87250', stroke: PALETTE.ink, lineWidth: 2.2 });
    ctx.fillStyle = PALETTE.grassGreen;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.ellipse(1218 + i * 12, 100, 10, 16, (i - 1.5) * 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.ellipse(1258, 138, 8, 14, 0.3, 0, Math.PI * 2);
    ctx.ellipse(1264, 166, 7, 13, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Long cozy woven runner rug spanning the kitchen floor
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(185, 616, 1070, 96, 38);
    fillWatercolor(ctx, 185, 616, 1070, 96, '#d98f6d', {
      alpha: 0.88,
      blooms: 10,
      seed: 215,
      variationHex: '#efc7ab',
    });
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.8;
    ctx.stroke();
    ctx.strokeStyle = PALETTE.paperLight;
    ctx.lineWidth = 4.5;
    ctx.setLineDash([14, 10]);
    ctx.beginPath();
    ctx.roundRect(212, 634, 1016, 60, 26);
    ctx.stroke();
    ctx.restore();
  }

  _paintWindow(ctx, w, h, elapsed, timeSnap) {
    const isRain = this.ctx.weatherSystem?.isRaining();
    const baseNight = isRain ? '#5b6c84' : '#6c7fa0';
    const baseDay = isRain ? '#b7c6d2' : '#d2e2ee';
    const skyHex = lerpColorHex(baseNight, baseDay, timeSnap.daylight);
    ctx.fillStyle = skyHex;
    ctx.fillRect(0, 0, w, h);

    if (timeSnap.daylight < 0.3) {
      drawSketchMoon(ctx, w * 0.68, h * 0.3, 28, { angle: -0.45 });
      drawSketchStar(ctx, w * 0.3, h * 0.32, 13, { seed: 23 });
    }

    if (isRain) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.lineWidth = 2.0;
      for (let i = 0; i < 18; i++) {
        const rx = ((i * 53 + elapsed * 38) % w);
        const ry = ((i * 71 + elapsed * 210) % h);
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 6, ry + 22);
        ctx.stroke();
      }
    }
  }

  _paintStove(ctx, w, h, elapsed) {
    // Integrated vintage sage-green stove/oven matching the long green kitchen!
    drawRoundedBox(ctx, 36, 98, w - 72, 174, 14, {
      fill: '#5c7c57',
      stroke: PALETTE.ink,
      lineWidth: 3.2,
      watercolorSeed: 220,
      variationHex: '#4b6847',
    });
    // Glowing warm oven window
    const glow = 0.76 + Math.sin(elapsed * 5.2) * 0.14 + this._bakeFlash * 0.2;
    drawRoundedBox(ctx, 68, 150, w - 136, 90, 12, {
      fill: rgba(PALETTE.fireOrange, glow),
      stroke: PALETTE.ink,
      lineWidth: 2.8,
    });
    // Brass oven handle
    drawInkLine(ctx, 82, 138, w - 82, 138, { width: 5, color: PALETTE.xmasGold, wobble: 0.3 });

    // Little brass knobs
    [82, 128, 174, 220].forEach((dx) => {
      ctx.fillStyle = PALETTE.xmasGold;
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.arc(dx, 118, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // Steaming red cocoa pot on stovetop
    drawRoundedBox(ctx, 94, 48, 108, 52, 12, { fill: '#c45b43', stroke: PALETTE.ink, lineWidth: 2.8 });
    // Rising soft steam curls
    ctx.strokeStyle = rgba(PALETTE.paperLight, 0.8);
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const sx = 122 + i * 26;
      const sy = 40 - ((elapsed * 22 + i * 14) % 36);
      ctx.beginPath();
      ctx.arc(sx + Math.sin(elapsed * 2.5 + i) * 5, sy, 7, 0, Math.PI * 1.4);
      ctx.stroke();
    }
  }

  _paintTreat(ctx, w, h, elapsed) {
    const rec = RECIPES[this.recipeIndex];
    const cx = w / 2;
    const baseY = h * 0.72;

    // Cream ceramic plate resting cleanly on the oak countertop
    ctx.fillStyle = PALETTE.paperLight;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(cx, baseY + 10, 78, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (rec.id === 'cocoa') {
      [-32, 32].forEach((ox, i) => {
        drawRoundedBox(ctx, cx + ox - 21, baseY - 34, 42, 42, 9, {
          fill: i === 0 ? PALETTE.xmasRed : PALETTE.flowerBlue,
          stroke: PALETTE.ink,
          lineWidth: 2.4,
        });
        ctx.fillStyle = '#5c3624';
        ctx.beginPath();
        ctx.ellipse(cx + ox, baseY - 32, 18, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(cx + ox - 4, baseY - 34, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
    } else if (rec.id === 'fruit-pie') {
      ctx.fillStyle = '#d99e57';
      ctx.beginPath();
      ctx.ellipse(cx, baseY - 6, 56, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#9f652d';
      ctx.lineWidth = 3.5;
      for (let i = -28; i <= 28; i += 18) {
        ctx.beginPath();
        ctx.moveTo(cx + i, baseY - 26);
        ctx.lineTo(cx + i, baseY + 12);
        ctx.stroke();
      }
    } else {
      drawSketchStar(ctx, cx - 24, baseY - 6, 20, { fill: '#d6a468', lineWidth: 2.0 });
      drawSketchStar(ctx, cx + 22, baseY - 8, 18, { fill: '#c87058', lineWidth: 2.0, seed: 8 });
    }

    ctx.strokeStyle = rgba(PALETTE.paperLight, 0.72);
    ctx.lineWidth = 3.0;
    const sy = baseY - 50 - ((elapsed * 18) % 24);
    ctx.beginPath();
    ctx.arc(cx, sy, 7, 0, Math.PI * 1.2);
    ctx.stroke();
  }

  handleInteractableClick(obj) {
    const type = obj.userData.interactableType;
    if (type === 'oven' || type === 'treat') {
      this.recipeIndex = (this.recipeIndex + 1) % RECIPES.length;
      this._bakeFlash = 1.0;
      const rec = RECIPES[this.recipeIndex];
      this.ctx.audio.playSparkle();
      this.ctx.effects.spawnEmote('sparkle', 3.55, 0.55, { count: 4, scale: 0.42 });
      if (this.ctx.memory) {
        this.ctx.memory.incrementStat('bakedTreats', 1);
        this.ctx.memory.addBond(1);
      }
      if (this.ctx.episodic) {
        this.ctx.episodic.remember('baked', `Preparato: ${rec.label} ${rec.emoji}`);
      }
      if (rec.id === 'fruit-pie' && this.ctx.memory?.data?.stats?.fruitHarvested > 0) {
        return `Preparato: ${rec.label} ${rec.emoji} (con la frutta del frutteto!)`;
      }
      return `Preparato: ${rec.label} ${rec.emoji}`;
    }
    return null;
  }

  mount(season) {
    super.mount(season);
    this.ctx.effects.configureAmbient(null, 0);
  }

  update(dt, elapsed, timeSnap) {
    if (this._bakeFlash > 0) this._bakeFlash = Math.max(0, this._bakeFlash - dt * 1.5);
    updateCanvasPlane(this._windowSky, (ctx, w, h) => this._paintWindow(ctx, w, h, elapsed, timeSnap));
    updateCanvasPlane(this._stoveMesh, (ctx, w, h) => this._paintStove(ctx, w, h, elapsed));
    updateCanvasPlane(this._treatMesh, (ctx, w, h) => this._paintTreat(ctx, w, h, elapsed));
    this.ctx.engine.setAmbientWash('#2a201d', (1 - timeSnap.daylight) * 0.16);
  }
}
