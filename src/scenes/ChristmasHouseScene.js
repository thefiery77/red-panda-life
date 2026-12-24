import * as THREE from 'three';
import { BaseScene } from './BaseScene.js';
import { PALETTE, lerpColorHex, rgba } from '../art/palette.js';
import {
  drawInkLine,
  drawRoundedBox,
  drawSketchMoon,
  drawSketchStar,
  fillWatercolor,
  seededRandom,
} from '../art/watercolor.js';
import { createCanvasPlane, updateCanvasPlane } from '../art/textureFactory.js';

const TV_CHANNELS = [
  { id: 'snow-night', label: 'Notte nevosa' },
  { id: 'hearts', label: 'Film romantico' },
  { id: 'stars', label: 'Sotto le stelle' },
  { id: 'hearth', label: 'Camino calmo' },
];

/**
 * Cozy December Christmas-decorated living room scene in hand-drawn watercolor & ink!
 * Features:
 *  - Large arched window showing live day/night sky, falling snow, crescent moon & star
 *  - Warm stone fireplace with animated crackling flames & glowing embers
 *  - Hanging red & cream stockings + pine garland + fairy lights
 *  - Decorated Christmas tree with twinkling bulbs & hand-drawn star topper
 *  - Cozy sage-green loveseat sofa with blanket where the pandas cuddle & kiss
 *  - Retro wooden TV playing cute animated mini-movies (click to change channel!)
 *  - Coffee table with steaming mugs of hot cocoa
 */
export class ChristmasHouseScene extends BaseScene {
  constructor(ctx) {
    super('christmas-house', ctx);
    this.lightsOn = true;
    this.channelIndex = 0;
    this.fireBoost = 0;
    this._treeShake = 0;
    this._snowFlakes = Array.from({ length: 18 }, () => ({
      x: Math.random(),
      y: Math.random(),
      speed: 0.14 + Math.random() * 0.18,
      size: 2.5 + Math.random() * 3.5,
      phase: Math.random() * Math.PI * 2,
    }));

    this.anchors = {
      sofaLeft: { x: -0.78, y: -0.72 },
      sofaRight: { x: 0.42, y: -0.72 },
      rugLeft: { x: -1.35, y: -2.35 },
      rugRight: { x: 0.95, y: -2.35 },
      fireLeft: { x: -2.65, y: -1.9 },
      fireRight: { x: -1.45, y: -1.9 },
      tvLeft: { x: 1.55, y: -1.85 },
      tvRight: { x: 2.55, y: -1.85 },
      snackSpot: { x: -0.15, y: -2.1 },
      napSpot: { x: -0.18, y: -0.68 },
      centerLeft: { x: -0.65, y: -1.9 },
      centerRight: { x: 0.65, y: -1.9 },
    };
    this.bounds = { minX: -4.2, maxX: 4.0, minY: -2.35, maxY: -1.1 };

    this._buildRoom();
  }

  _buildRoom() {
    // 0. Cream sketchbook frame backdrop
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

    // 1. Live arched window sky (behind the room cutout)
    this._windowSky = createCanvasPlane(512, 512, 3.6, 3.8, () => {}, { z: -5.5 });
    this._windowSky.position.set(0.0, 1.35, -5.5);
    this.group.add(this._windowSky);

    // 2. Main watercolor living room walls, floor, rug, window frame, wainscoting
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

    // 3. Fireplace animated flames & warm glow (clickable!)
    this._fireMesh = createCanvasPlane(320, 320, 2.7, 2.7, () => {}, { z: -1.6 });
    this._fireMesh.position.set(-4.22, -0.52, -1.6);
    this._fireMesh.userData.interactableType = 'fireplace';
    this.group.add(this._fireMesh);
    this.interactables.push(this._fireMesh);

    // 4. Decorated Christmas Tree with twinkling lights (clickable!)
    this._treeMesh = createCanvasPlane(460, 620, 3.7, 5.0, () => {}, { z: -1.2 });
    this._treeMesh.position.set(4.55, 0.05, -1.2);
    this._treeMesh.userData.interactableType = 'tree';
    this.group.add(this._treeMesh);
    this.interactables.push(this._treeMesh);

    // 5. Overhead fairy light garland (clickable to toggle warm twinkle!)
    this._garlandMesh = createCanvasPlane(1200, 180, 12.6, 1.9, () => {}, { z: -0.6 });
    this._garlandMesh.position.set(0.0, 3.15, -0.6);
    this._garlandMesh.userData.interactableType = 'lights';
    this.group.add(this._garlandMesh);
    this.interactables.push(this._garlandMesh);

    // 6. Cozy sage sofa with blanket & red cushion
    const sofaMesh = createCanvasPlane(
      540,
      280,
      4.4,
      2.3,
      (ctx, w, h) => this._paintSofa(ctx, w, h),
      { z: 0.4 }
    );
    sofaMesh.position.set(-0.18, -1.25, 0.4);
    this.group.add(sofaMesh);

    // 7. Retro wooden TV with animated movie screen (clickable to switch channel!)
    this._tvMesh = createCanvasPlane(380, 320, 2.5, 2.1, () => {}, { z: 0.5 });
    this._tvMesh.position.set(2.85, -1.35, 0.5);
    this._tvMesh.userData.interactableType = 'tv';
    this.group.add(this._tvMesh);
    this.interactables.push(this._tvMesh);

    // 8. Soft golden night glow overlay inside the house when lights/fire are on
    const glowCanvas = document.createElement('canvas');
    glowCanvas.width = 512;
    glowCanvas.height = 256;
    const gctx = glowCanvas.getContext('2d');
    const rg = gctx.createRadialGradient(120, 170, 20, 160, 160, 220);
    rg.addColorStop(0, 'rgba(255, 194, 96, 0.28)');
    rg.addColorStop(1, 'rgba(255, 194, 96, 0)');
    gctx.fillStyle = rg;
    gctx.fillRect(0, 0, 512, 256);
    const rg2 = gctx.createRadialGradient(410, 120, 10, 410, 120, 160);
    rg2.addColorStop(0, 'rgba(255, 222, 130, 0.22)');
    rg2.addColorStop(1, 'rgba(255, 222, 130, 0)');
    gctx.fillStyle = rg2;
    gctx.fillRect(0, 0, 512, 256);
    this._warmGlow = createCanvasPlane(512, 256, 15.0, 8.5, () => {}, { z: 14 });
    this._warmGlow.material.map = new THREE.CanvasTexture(glowCanvas);
    this._warmGlow.material.map.colorSpace = THREE.SRGBColorSpace;
    this._warmGlow.material.opacity = 0.7;
    this._warmGlow.material.needsUpdate = true;
    this.group.add(this._warmGlow);
  }

  _paintStaticRoom(ctx, w, h) {
    // Cozy painted cream/warm wall with gentle watercolor margin
    const wallX = 48;
    const wallY = 30;
    const wallW = w - 96;
    const floorY = 530;

    drawRoundedBox(ctx, wallX, wallY, wallW, floorY - wallY, 20, {
      fill: PALETTE.wallWarm,
      stroke: PALETTE.ink,
      lineWidth: 3.0,
      watercolorSeed: 40,
      variationHex: PALETTE.wallShade,
    });

    // Subtle striped wallpaper hint
    ctx.save();
    ctx.strokeStyle = rgba(PALETTE.woodLight, 0.14);
    ctx.lineWidth = 10;
    for (let x = wallX + 48; x < wallX + wallW - 20; x += 68) {
      ctx.beginPath();
      ctx.moveTo(x, wallY + 12);
      ctx.lineTo(x, floorY - 12);
      ctx.stroke();
    }
    ctx.restore();

    // Wainscoting wood rail
    drawRoundedBox(ctx, wallX, 412, wallW, 120, 4, {
      fill: '#d8be98',
      stroke: PALETTE.ink,
      lineWidth: 2.2,
      watercolorSeed: 41,
      variationHex: PALETTE.woodLight,
    });

    // Wooden floor
    drawRoundedBox(ctx, wallX, floorY, wallW, h - floorY - 34, 16, {
      fill: '#be8e66',
      stroke: PALETTE.ink,
      lineWidth: 2.8,
      watercolorSeed: 50,
      variationHex: PALETTE.woodWarm,
    });
    for (let y = floorY + 42; y < h - 42; y += 44) {
      drawInkLine(ctx, wallX + 8, y, wallX + wallW - 8, y, {
        color: rgba(PALETTE.woodDark, 0.45),
        width: 1.6,
        wobble: 1.4,
        segments: 18,
        seed: y,
      });
    }

    // Cut out the arched window so the live day/night sky shows behind!
    const winX = w / 2;
    const winY = 235;
    const winW = 240;
    const winH = 260;
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(winX, winY - 20, winW / 2, Math.PI, 0);
    ctx.lineTo(winX + winW / 2, winY + winH / 2 - 20);
    ctx.lineTo(winX - winW / 2, winY + winH / 2 - 20);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Hand-drawn wooden window frame & mullions
    ctx.save();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(winX, winY - 20, winW / 2, Math.PI, 0);
    ctx.lineTo(winX + winW / 2, winY + winH / 2 - 20);
    ctx.lineTo(winX - winW / 2, winY + winH / 2 - 20);
    ctx.closePath();
    ctx.stroke();

    ctx.strokeStyle = PALETTE.woodLight;
    ctx.lineWidth = 4;
    ctx.stroke();

    // Cross bars
    drawInkLine(ctx, winX, winY - winW / 2 - 20, winX, winY + winH / 2 - 20, { width: 5, wobble: 0.8, seed: 3 });
    drawInkLine(ctx, winX - winW / 2, winY + 10, winX + winW / 2, winY + 10, { width: 5, wobble: 0.8, seed: 4 });
    // Sill
    drawRoundedBox(ctx, winX - winW / 2 - 18, winY + winH / 2 - 24, winW + 36, 22, 6, {
      fill: PALETTE.woodLight,
      stroke: PALETTE.ink,
      lineWidth: 2.5,
    });
    // Wreath hanging gently beside window
    const wreathX = 520;
    const wreathY = 235;
    ctx.save();
    ctx.strokeStyle = PALETTE.treeGreen;
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.arc(wreathX, wreathY, 34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(wreathX, wreathY, 43, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(wreathX, wreathY, 25, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = PALETTE.xmasRed;
    ctx.beginPath();
    ctx.arc(wreathX, wreathY - 34, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    ctx.restore();

    // Cozy oval woven rug in center
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(w * 0.48, 655, 410, 92, 0, 0, Math.PI * 2);
    fillWatercolor(ctx, w * 0.48 - 420, 555, 840, 200, PALETTE.rugRed, {
      alpha: 0.88,
      blooms: 9,
      seed: 61,
      variationHex: '#cf6452',
    });
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.8;
    ctx.stroke();

    ctx.strokeStyle = PALETTE.rugCream;
    ctx.lineWidth = 6;
    ctx.setLineDash([16, 10]);
    ctx.beginPath();
    ctx.ellipse(w * 0.48, 655, 360, 68, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Stone Fireplace on left
    const fx = 175;
    const fy = 265;
    drawRoundedBox(ctx, fx, fy, 265, 295, 14, {
      fill: PALETTE.hearthStone,
      stroke: PALETTE.ink,
      lineWidth: 2.8,
      watercolorSeed: 70,
      variationHex: PALETTE.hearthStoneDark,
    });
    // Chimney flue
    drawRoundedBox(ctx, fx + 45, 32, 175, 240, 6, {
      fill: PALETTE.hearthStone,
      stroke: PALETTE.ink,
      lineWidth: 2.6,
      watercolorSeed: 71,
      variationHex: PALETTE.hearthStoneDark,
    });
    // Wooden mantle
    drawRoundedBox(ctx, fx - 24, fy - 18, 313, 30, 8, {
      fill: PALETTE.woodWarm,
      stroke: PALETTE.ink,
      lineWidth: 2.8,
    });
    // Dark firebox interior
    drawRoundedBox(ctx, fx + 52, fy + 85, 160, 200, 74, {
      fill: '#33221a',
      stroke: PALETTE.ink,
      lineWidth: 3.0,
    });

    // Hanging Christmas stockings!
    const stockings = [
      { x: fx + 42, col: PALETTE.xmasRed },
      { x: fx + 128, col: PALETTE.treeGreen },
      { x: fx + 206, col: PALETTE.xmasRed },
    ];
    stockings.forEach((st, idx) => {
      ctx.save();
      ctx.translate(st.x, fy + 24 + (idx === 1 ? 6 : 0));
      ctx.rotate((idx - 1) * 0.08);
      ctx.fillStyle = st.col;
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(-14, 0, 28, 52, 8);
      ctx.roundRect(-14, 38, 42, 22, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = PALETTE.xmasCream;
      ctx.beginPath();
      ctx.roundRect(-17, -4, 34, 15, 6);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });

    // Cozy stacked wrapped gifts under tree area (right side)
    const drawGift = (gx, gy, gw, gh, col, rib) => {
      drawRoundedBox(ctx, gx, gy, gw, gh, 6, { fill: col, stroke: PALETTE.ink, lineWidth: 2.2 });
      ctx.fillStyle = rib;
      ctx.fillRect(gx + gw * 0.42, gy, gw * 0.16, gh);
      ctx.fillRect(gx, gy + gh * 0.4, gw, gh * 0.18);
    };
    drawGift(1040, 522, 68, 58, PALETTE.xmasRed, PALETTE.xmasGold);
    drawGift(1235, 530, 58, 50, PALETTE.flowerBlue, PALETTE.xmasCream);
    drawGift(1095, 542, 52, 42, PALETTE.xmasGold, PALETTE.xmasRed);

    // Tiny framed red panda sketch on right wall (meta Easter egg!)
    drawRoundedBox(ctx, 880, 155, 110, 128, 6, {
      fill: PALETTE.paperLight,
      stroke: PALETTE.woodDark,
      lineWidth: 5,
    });
    drawSketchMoon(ctx, 945, 200, 16, { lineWidth: 1.5 });
    drawSketchStar(ctx, 912, 208, 9, { lineWidth: 1.4, seed: 88 });
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.6;
    drawInkLine(ctx, 895, 250, 975, 248, { width: 1.6, wobble: 1.5, seed: 99 });
  }

  _paintSofa(ctx, w, h) {
    // Cozy wooden feet
    ctx.fillStyle = PALETTE.woodDark;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3;
    ctx.fillRect(58, 224, 24, 34);
    ctx.fillRect(w - 82, 224, 24, 34);

    // Sofa backrest
    drawRoundedBox(ctx, 42, 34, w - 84, 138, 34, {
      fill: PALETTE.sofaSage,
      stroke: PALETTE.ink,
      lineWidth: 3.4,
      watercolorSeed: 81,
      variationHex: PALETTE.sofaShade,
    });

    // Cushions
    drawRoundedBox(ctx, 56, 134, (w - 118) / 2, 74, 18, {
      fill: '#8da185',
      stroke: PALETTE.ink,
      lineWidth: 3.0,
      watercolorSeed: 82,
    });
    drawRoundedBox(ctx, 62 + (w - 118) / 2, 134, (w - 118) / 2, 74, 18, {
      fill: '#8da185',
      stroke: PALETTE.ink,
      lineWidth: 3.0,
      watercolorSeed: 83,
    });

    // Cozy red knitted blanket draped over backrest
    ctx.save();
    ctx.fillStyle = PALETTE.xmasRed;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(310, 34);
    ctx.quadraticCurveTo(360, 26, 405, 42);
    ctx.quadraticCurveTo(418, 96, 396, 146);
    ctx.quadraticCurveTo(352, 138, 314, 148);
    ctx.quadraticCurveTo(302, 92, 310, 34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Cute cream throw pillow
    ctx.save();
    ctx.translate(105, 118);
    ctx.rotate(-0.18);
    drawRoundedBox(ctx, -32, -28, 64, 56, 14, {
      fill: PALETTE.xmasCream,
      stroke: PALETTE.ink,
      lineWidth: 2.6,
    });
    ctx.restore();

    // Armrests
    drawRoundedBox(ctx, 18, 108, 48, 120, 20, { fill: PALETTE.sofaShade, stroke: PALETTE.ink, lineWidth: 3.2 });
    drawRoundedBox(ctx, w - 66, 108, 48, 120, 20, { fill: PALETTE.sofaShade, stroke: PALETTE.ink, lineWidth: 3.2 });
  }

  _paintWindow(ctx, w, h, elapsed, timeSnap) {
    const skyHex = lerpColorHex(this.season.skyNight, this.season.skyDay, timeSnap.daylight);
    ctx.fillStyle = skyHex;
    ctx.fillRect(0, 0, w, h);

    // Moon & stars at dusk/night (echoing Drawing 23!)
    const nightAlpha = Math.max(0, 1 - timeSnap.daylight * 1.15);
    if (nightAlpha > 0.05) {
      ctx.save();
      ctx.globalAlpha = nightAlpha;
      drawSketchMoon(ctx, w * 0.65, h * 0.28, 30, { angle: -0.45 });
      drawSketchStar(ctx, w * 0.34, h * 0.32, 14, { seed: 23, lineWidth: 1.8 });
      drawSketchStar(ctx, w * 0.5, h * 0.18, 8, { seed: 7, lineWidth: 1.4 });
      ctx.restore();
    }

    // Distant snowy pine hills
    ctx.fillStyle = '#e7edf2';
    ctx.strokeStyle = PALETTE.inkSoft;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.72);
    ctx.quadraticCurveTo(w * 0.3, h * 0.6, w * 0.62, h * 0.72);
    ctx.quadraticCurveTo(w * 0.85, h * 0.64, w, h * 0.74);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Gentle falling snow outside window
    ctx.fillStyle = '#ffffff';
    for (const f of this._snowFlakes) {
      const fx = ((f.x + Math.sin(elapsed * 0.9 + f.phase) * 0.03) % 1) * w;
      const fy = ((f.y + elapsed * f.speed) % 1) * h;
      ctx.beginPath();
      ctx.arc(fx, fy, f.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _paintFireplace(ctx, w, h, elapsed) {
    const boost = 1 + this.fireBoost * 0.55;
    const flick = Math.sin(elapsed * 9.5) * 6;
    const flick2 = Math.cos(elapsed * 13.1) * 5;
    const cx = w / 2;
    const baseY = h * 0.72;

    // Warm halo
    const rg = ctx.createRadialGradient(cx, baseY - 26, 8, cx, baseY - 26, 125 * boost);
    rg.addColorStop(0, 'rgba(247, 180, 74, 0.52)');
    rg.addColorStop(1, 'rgba(247, 140, 54, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(cx, baseY - 26, 125 * boost, 0, Math.PI * 2);
    ctx.fill();

    // Logs
    ctx.fillStyle = PALETTE.woodDark;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(cx - 56, baseY - 12, 112, 22, 8);
    ctx.fill();
    ctx.stroke();

    // Outer red/orange flame
    ctx.fillStyle = PALETTE.fireOrange;
    ctx.beginPath();
    ctx.moveTo(cx - 38, baseY - 6);
    ctx.quadraticCurveTo(cx - 30, baseY - 72 * boost + flick, cx + flick2, baseY - 94 * boost);
    ctx.quadraticCurveTo(cx + 34, baseY - 68 * boost - flick, cx + 38, baseY - 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner bright yellow flame
    ctx.fillStyle = PALETTE.fireYellow;
    ctx.beginPath();
    ctx.moveTo(cx - 19, baseY - 6);
    ctx.quadraticCurveTo(cx - 10, baseY - 46 * boost - flick, cx + flick * 0.5, baseY - 62 * boost);
    ctx.quadraticCurveTo(cx + 16, baseY - 44 * boost + flick2, cx + 20, baseY - 6);
    ctx.closePath();
    ctx.fill();
  }

  _paintTree(ctx, w, h, elapsed) {
    const cx = w / 2;
    const shake = this._treeShake > 0 ? Math.sin(elapsed * 32) * 8 * this._treeShake : 0;
    ctx.save();
    ctx.translate(cx + shake, 0);

    // Trunk
    drawRoundedBox(ctx, -28, h - 105, 56, 70, 6, { fill: PALETTE.woodWarm, stroke: PALETTE.ink, lineWidth: 3 });

    // Layered pine tiers
    const tiers = [
      { y: h - 100, width: 175, height: 155 },
      { y: h - 195, width: 145, height: 145 },
      { y: h - 290, width: 112, height: 135 },
      { y: h - 380, width: 78, height: 120 },
    ];
    tiers.forEach((t, idx) => {
      ctx.beginPath();
      ctx.moveTo(0, t.y - t.height);
      ctx.quadraticCurveTo(t.width * 0.65, t.y - t.height * 0.35, t.width, t.y);
      ctx.quadraticCurveTo(0, t.y + 22, -t.width, t.y);
      ctx.quadraticCurveTo(-t.width * 0.65, t.y - t.height * 0.35, 0, t.y - t.height);
      ctx.closePath();
      fillWatercolor(ctx, -t.width, t.y - t.height, t.width * 2, t.height + 24, PALETTE.treeGreen, {
        alpha: 0.96,
        blooms: 4,
        seed: 200 + idx,
        variationHex: PALETTE.treeGreenLight,
      });
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 3.2;
      ctx.stroke();
    });

    // Golden garland arcs
    ctx.strokeStyle = PALETTE.xmasGold;
    ctx.lineWidth = 4;
    ctx.setLineDash([8, 6]);
    [h - 145, h - 245, h - 335].forEach((gy, i) => {
      const span = 128 - i * 32;
      ctx.beginPath();
      ctx.moveTo(-span, gy - 12);
      ctx.quadraticCurveTo(0, gy + 24, span, gy - 12);
      ctx.stroke();
    });
    ctx.setLineDash([]);

    // Twinkling ornaments & fairy bulbs
    const bulbs = [
      { x: -75, y: h - 135, c: PALETTE.xmasRed },
      { x: 45, y: h - 120, c: PALETTE.xmasGold },
      { x: -18, y: h - 165, c: PALETTE.xmasCream },
      { x: 82, y: h - 155, c: PALETTE.xmasRed },
      { x: -62, y: h - 225, c: PALETTE.xmasGold },
      { x: 35, y: h - 215, c: PALETTE.flowerBlue },
      { x: -15, y: h - 265, c: PALETTE.xmasRed },
      { x: 52, y: h - 295, c: PALETTE.xmasGold },
      { x: -34, y: h - 335, c: PALETTE.xmasCream },
      { x: 16, y: h - 365, c: PALETTE.xmasRed },
      { x: -8, y: h - 412, c: PALETTE.xmasGold },
    ];
    bulbs.forEach((b, i) => {
      const glow = this.lightsOn ? 0.55 + 0.45 * Math.sin(elapsed * 3.2 + i * 1.1) : 0.25;
      if (this.lightsOn) {
        ctx.fillStyle = rgba(b.c, glow * 0.42);
        ctx.beginPath();
        ctx.arc(b.x, b.y, 18, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = b.c;
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(b.x, b.y, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // Hand-drawn star on top (Drawing 23 style!)
    drawSketchStar(ctx, 0, h - 505, 34, { seed: 25, lineWidth: 2.8 });
    ctx.restore();
  }

  _paintGarland(ctx, w, h, elapsed) {
    ctx.save();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(40, 26);
    ctx.quadraticCurveTo(w * 0.25, 118, w * 0.5, 42);
    ctx.quadraticCurveTo(w * 0.75, 118, w - 40, 26);
    ctx.stroke();

    const bulbs = 16;
    for (let i = 1; i < bulbs; i++) {
      const t = i / bulbs;
      const seg = t < 0.5 ? t * 2 : (t - 0.5) * 2;
      const x = 40 + (w - 80) * t;
      const y = (1 - seg) * (1 - seg) * 28 + 2 * (1 - seg) * seg * 118 + seg * seg * 38;
      const colors = [PALETTE.starYellow, PALETTE.xmasRed, PALETTE.xmasCream];
      const col = colors[i % colors.length];
      const pulse = this.lightsOn ? 0.55 + 0.45 * Math.sin(elapsed * 2.8 + i) : 0.2;
      if (this.lightsOn) {
        const g = ctx.createRadialGradient(x, y + 10, 2, x, y + 10, 26);
        g.addColorStop(0, rgba(col, 0.75 * pulse));
        g.addColorStop(1, rgba(col, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y + 10, 26, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = this.lightsOn ? col : '#b7afa1';
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y + 10, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  _paintTV(ctx, w, h, elapsed) {
    // TV stand legs
    ctx.fillStyle = PALETTE.woodDark;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3;
    drawInkLine(ctx, 88, h - 58, 66, h - 14, { width: 9, color: PALETTE.woodDark, wobble: 0.5 });
    drawInkLine(ctx, w - 88, h - 58, w - 66, h - 14, { width: 9, color: PALETTE.woodDark, wobble: 0.5 });

    // Wooden retro body
    drawRoundedBox(ctx, 36, 48, w - 72, h - 102, 22, {
      fill: PALETTE.woodWarm,
      stroke: PALETTE.ink,
      lineWidth: 3.4,
      watercolorSeed: 95,
      variationHex: PALETTE.woodLight,
    });

    // Cute rabbit-ear antennas
    drawInkLine(ctx, w * 0.5, 48, w * 0.36, 12, { width: 3.2, wobble: 0.8 });
    drawInkLine(ctx, w * 0.5, 48, w * 0.64, 14, { width: 3.2, wobble: 0.8 });

    // Animated movie screen!
    const sx = 58;
    const sy = 70;
    const sw = w - 160;
    const sh = h - 146;
    const channel = TV_CHANNELS[this.channelIndex];
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(sx, sy, sw, sh, 16);
    ctx.clip();

    if (channel.id === 'snow-night') {
      ctx.fillStyle = '#53688a';
      ctx.fillRect(sx, sy, sw, sh);
      drawSketchMoon(ctx, sx + sw * 0.72, sy + 42, 16, { lineWidth: 1.5 });
      drawSketchStar(ctx, sx + 48, sy + 36, 10, { lineWidth: 1.2, seed: 5 });
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 12; i++) {
        const fx = sx + ((i * 29 + elapsed * 18) % sw);
        const fy = sy + ((i * 37 + elapsed * 24) % sh);
        ctx.beginPath();
        ctx.arc(fx, fy, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      // Tiny pine silhouette
      ctx.fillStyle = '#2d4039';
      ctx.beginPath();
      ctx.moveTo(sx + sw * 0.32, sy + sh);
      ctx.lineTo(sx + sw * 0.44, sy + sh - 56);
      ctx.lineTo(sx + sw * 0.56, sy + sh);
      ctx.fill();
    } else if (channel.id === 'hearts') {
      ctx.fillStyle = '#e7b5a8';
      ctx.fillRect(sx, sy, sw, sh);
      const bob = Math.sin(elapsed * 2.5) * 10;
      ctx.fillStyle = '#cf524a';
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(sx + sw * 0.42, sy + sh * 0.5 + bob, 16, 0, Math.PI * 2);
      ctx.arc(sx + sw * 0.56, sy + sh * 0.5 + bob, 16, 0, Math.PI * 2);
      ctx.fill();
    } else if (channel.id === 'stars') {
      ctx.fillStyle = '#394664';
      ctx.fillRect(sx, sy, sw, sh);
      for (let i = 0; i < 4; i++) {
        const px = sx + 42 + i * 44;
        const py = sy + 52 + Math.sin(elapsed * 2 + i) * 14;
        drawSketchStar(ctx, px, py, 10 + (i % 2) * 5, { seed: i + 10, lineWidth: 1.4 });
      }
    } else {
      ctx.fillStyle = '#5c3322';
      ctx.fillRect(sx, sy, sw, sh);
      const fl = Math.sin(elapsed * 10) * 6;
      ctx.fillStyle = PALETTE.fireOrange;
      ctx.beginPath();
      ctx.ellipse(sx + sw / 2, sy + sh - 22, 34, 48 + fl, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.fireYellow;
      ctx.beginPath();
      ctx.ellipse(sx + sw / 2, sy + sh - 16, 18, 28 - fl * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Screen ink border
    drawRoundedBox(ctx, sx, sy, sw, sh, 16, { stroke: PALETTE.ink, lineWidth: 3.0 });

    // Little vintage dials on right panel
    ctx.fillStyle = PALETTE.xmasCream;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(w - 68, 108, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(w - 68, 154, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  handleInteractableClick(obj) {
    const type = obj.userData.interactableType;
    if (type === 'tv') {
      this.channelIndex = (this.channelIndex + 1) % TV_CHANNELS.length;
      this.ctx.audio.playClickSoft();
      this.ctx.effects.spawnEmote('note', 2.85, -0.35, { count: 2, scale: 0.45 });
      return `TV: ${TV_CHANNELS[this.channelIndex].label}`;
    }
    if (type === 'tree') {
      this._treeShake = 1.0;
      this.ctx.audio.playBell();
      this.ctx.effects.spawnEmote('sparkle', 4.55, 0.8, { count: 5, scale: 0.48 });
      return 'Albero scintillante!';
    }
    if (type === 'lights') {
      this.lightsOn = !this.lightsOn;
      this.ctx.audio.playClickSoft();
      return this.lightsOn ? 'Lucine accese' : 'Lucine spente';
    }
    if (type === 'fireplace') {
      this.fireBoost = 1.0;
      this.ctx.audio.playSparkle();
      this.ctx.effects.spawnEmote('sparkle', -4.15, -0.6, { count: 3, scale: 0.4 });
      return 'Fuoco ravvivato!';
    }
    return null;
  }

  mount(season) {
    super.mount(season);
    this.ctx.effects.configureAmbient(null, 0);
  }

  update(dt, elapsed, timeSnap) {
    if (this.fireBoost > 0) this.fireBoost = Math.max(0, this.fireBoost - dt * 0.45);
    if (this._treeShake > 0) this._treeShake = Math.max(0, this._treeShake - dt * 1.4);

    updateCanvasPlane(this._windowSky, (ctx, w, h) => this._paintWindow(ctx, w, h, elapsed, timeSnap));
    updateCanvasPlane(this._fireMesh, (ctx, w, h) => this._paintFireplace(ctx, w, h, elapsed));
    updateCanvasPlane(this._treeMesh, (ctx, w, h) => this._paintTree(ctx, w, h, elapsed));
    updateCanvasPlane(this._garlandMesh, (ctx, w, h) => this._paintGarland(ctx, w, h, elapsed));
    updateCanvasPlane(this._tvMesh, (ctx, w, h) => this._paintTV(ctx, w, h, elapsed));

    // Cozy warm night ambiance indoors
    const night = 1 - timeSnap.daylight;
    this._warmGlow.material.opacity = this.lightsOn ? 0.35 + night * 0.55 + this.fireBoost * 0.2 : 0.15 + night * 0.15;
    this.ctx.engine.setAmbientWash('#241c28', night * 0.16);
  }
}
