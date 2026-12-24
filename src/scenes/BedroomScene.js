import * as THREE from 'three';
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

/**
 * Cozy nighttime Bedroom scene ("Camera da letto") where Stella & Luna sleep peacefully at night.
 * Features a plump wooden bed with sage/terracotta quilt, clickable warm bedside lamp,
 * arched window showing live moon & stars, round woven rug, and framed sketchbook art.
 */
export class BedroomScene extends BaseScene {
  constructor(ctx) {
    super('bedroom', ctx);
    this.lampOn = true;

    this.anchors = {
      bedLeft: { x: -0.82, y: -0.16 },
      bedRight: { x: 0.72, y: -0.16 },
      napSpot: { x: -0.05, y: -0.16 },
      centerLeft: { x: -0.82, y: -0.16 },
      centerRight: { x: 0.72, y: -0.16 },
      rugLeft: { x: -1.1, y: -2.05 },
      rugRight: { x: 1.0, y: -2.05 },
      snackSpot: { x: 0.0, y: -2.05 },
    };
    this.bounds = { minX: -4.2, maxX: 4.2, minY: -2.35, maxY: -0.65 };

    this._buildRoom();
  }

  _buildRoom() {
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

    // 1. Live window sky behind bedroom cutout
    this._windowSky = createCanvasPlane(512, 512, 3.8, 4.0, () => {}, { z: -5.5 });
    this._windowSky.position.set(3.55, 1.35, -5.5);
    this.group.add(this._windowSky);

    // 2. Bedroom walls, wooden floor, round rug, window frame, slippers, art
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

    // 3. Cozy wide wooden bed with pillows & quilt (behind Stella & Luna)
    const bedMesh = createCanvasPlane(
      680,
      360,
      5.6,
      3.0,
      (ctx, w, h) => this._paintBedBack(ctx, w, h),
      { z: -0.5 }
    );
    bedMesh.position.set(-0.05, -0.95, -0.5);
    this.group.add(bedMesh);

    // 4. Nightstand + clickable warm bedside lamp
    this._lampMesh = createCanvasPlane(280, 380, 2.3, 3.1, () => {}, { z: -0.2 });
    this._lampMesh.position.set(-3.9, -0.65, -0.2);
    this._lampMesh.userData.interactableType = 'lamp';
    this.group.add(this._lampMesh);
    this.interactables.push(this._lampMesh);

    // 5. Soft blanket edge drawn slightly in front of the bed base so pandas look tucked in!
    const blanketMesh = createCanvasPlane(
      620,
      180,
      5.1,
      1.5,
      (ctx, w, h) => this._paintBlanketFront(ctx, w, h),
      { z: 3.2 }
    );
    blanketMesh.position.set(-0.05, -1.68, 3.2);
    this.group.add(blanketMesh);

    // 6. Soft golden bedside lamp glow halo
    const glowCanvas = document.createElement('canvas');
    glowCanvas.width = 512;
    glowCanvas.height = 256;
    const gctx = glowCanvas.getContext('2d');
    const rg = gctx.createRadialGradient(135, 118, 12, 165, 130, 240);
    rg.addColorStop(0, 'rgba(255, 222, 138, 0.44)');
    rg.addColorStop(0.5, 'rgba(255, 198, 108, 0.16)');
    rg.addColorStop(1, 'rgba(255, 198, 108, 0)');
    gctx.fillStyle = rg;
    gctx.fillRect(0, 0, 512, 256);
    this._lampGlow = createCanvasPlane(512, 256, 15.0, 8.5, () => {}, { z: 14 });
    this._lampGlow.material.map = new THREE.CanvasTexture(glowCanvas);
    this._lampGlow.material.map.colorSpace = THREE.SRGBColorSpace;
    this._lampGlow.material.needsUpdate = true;
    this.group.add(this._lampGlow);
  }

  _paintStaticRoom(ctx, w, h) {
    const wallX = 48;
    const wallY = 30;
    const wallW = w - 96;
    const floorY = 530;

    // Soft dusty-lavender/cream cozy bedroom wall
    drawRoundedBox(ctx, wallX, wallY, wallW, floorY - wallY, 20, {
      fill: '#eae1d7',
      stroke: PALETTE.ink,
      lineWidth: 3.0,
      watercolorSeed: 88,
      variationHex: '#d5cdc4',
    });

    // Subtle botanical wallpaper dots
    ctx.fillStyle = rgba(PALETTE.woodLight, 0.14);
    for (let y = 78; y < floorY - 30; y += 54) {
      for (let x = 96; x < w - 96; x += 72) {
        ctx.beginPath();
        ctx.arc(x + ((y / 54) % 2) * 32, y, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Wooden floor
    drawRoundedBox(ctx, wallX, floorY, wallW, h - floorY - 34, 16, {
      fill: '#b78d6a',
      stroke: PALETTE.ink,
      lineWidth: 2.8,
      watercolorSeed: 90,
      variationHex: PALETTE.woodWarm,
    });
    for (let y = floorY + 42; y < h - 42; y += 44) {
      drawInkLine(ctx, wallX + 8, y, wallX + wallW - 8, y, {
        color: rgba(PALETTE.woodDark, 0.4),
        width: 1.5,
        wobble: 1.2,
        segments: 16,
        seed: y,
      });
    }

    // Cut out right arched bedroom window for live sky/moon/stars
    const winX = 1066;
    const winY = 235;
    const winW = 240;
    const winH = 265;
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(winX, winY - 22, winW / 2, Math.PI, 0);
    ctx.lineTo(winX + winW / 2, winY + winH / 2 - 22);
    ctx.lineTo(winX - winW / 2, winY + winH / 2 - 22);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Window frame & mullions
    ctx.save();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(winX, winY - 22, winW / 2, Math.PI, 0);
    ctx.lineTo(winX + winW / 2, winY + winH / 2 - 22);
    ctx.lineTo(winX - winW / 2, winY + winH / 2 - 22);
    ctx.closePath();
    ctx.stroke();
    ctx.strokeStyle = PALETTE.woodLight;
    ctx.lineWidth = 4;
    ctx.stroke();
    drawInkLine(ctx, winX, winY - winW / 2 - 22, winX, winY + winH / 2 - 22, { width: 4.5, wobble: 0.7 });
    drawInkLine(ctx, winX - winW / 2, winY + 12, winX + winW / 2, winY + 12, { width: 4.5, wobble: 0.7 });
    drawRoundedBox(ctx, winX - winW / 2 - 18, winY + winH / 2 - 24, winW + 36, 22, 6, {
      fill: PALETTE.woodLight,
      stroke: PALETTE.ink,
      lineWidth: 2.5,
    });
    ctx.restore();

    // Framed moon & star painting above bed (Drawing 23 tribute!)
    drawRoundedBox(ctx, 645, 108, 140, 128, 8, {
      fill: '#9aa8be',
      stroke: PALETTE.woodDark,
      lineWidth: 6,
      watercolorSeed: 23,
      variationHex: '#7d8fa8',
    });
    drawSketchMoon(ctx, 738, 152, 20, { lineWidth: 1.8 });
    drawSketchStar(ctx, 682, 162, 12, { lineWidth: 1.5, seed: 23 });

    // Soft round cream-sage woven rug in front of bed
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(w * 0.49, 655, 360, 74, 0, 0, Math.PI * 2);
    fillWatercolor(ctx, w * 0.49 - 370, 575, 740, 160, '#d7cbb5', {
      alpha: 0.9,
      blooms: 7,
      seed: 91,
      variationHex: '#efe5d2',
    });
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.restore();
  }

  _paintBedBack(ctx, w, h) {
    // Cozy arched wooden headboard
    drawRoundedBox(ctx, 64, 30, w - 128, 168, 42, {
      fill: PALETTE.woodWarm,
      stroke: PALETTE.ink,
      lineWidth: 3.6,
      watercolorSeed: 120,
      variationHex: PALETTE.woodLight,
    });

    // Plump cream mattress base
    drawRoundedBox(ctx, 48, 162, w - 96, 156, 28, {
      fill: PALETTE.paperLight,
      stroke: PALETTE.ink,
      lineWidth: 3.2,
    });

    // Two soft cream pillows for Stella & Luna
    drawRoundedBox(ctx, 112, 118, 198, 86, 30, {
      fill: '#fcf6ea',
      stroke: PALETTE.ink,
      lineWidth: 2.8,
      watercolorSeed: 122,
      variationHex: '#eadec9',
    });
    drawRoundedBox(ctx, 368, 118, 198, 86, 30, {
      fill: '#fcf6ea',
      stroke: PALETTE.ink,
      lineWidth: 2.8,
      watercolorSeed: 123,
      variationHex: '#eadec9',
    });

    // Wooden footboard legs
    ctx.fillStyle = PALETTE.woodDark;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3;
    ctx.fillRect(68, 302, 28, 38);
    ctx.strokeRect(68, 302, 28, 38);
    ctx.fillRect(w - 96, 302, 28, 38);
    ctx.strokeRect(w - 96, 302, 28, 38);
  }

  _paintBlanketFront(ctx, w, h) {
    // Soft sage-and-cream quilted blanket covering lower half of sleeping pandas
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(28, 44);
    ctx.quadraticCurveTo(w * 0.25, 18, w * 0.5, 36);
    ctx.quadraticCurveTo(w * 0.75, 16, w - 28, 44);
    ctx.lineTo(w - 18, h - 18);
    ctx.quadraticCurveTo(w * 0.5, h - 4, 18, h - 18);
    ctx.closePath();
    fillWatercolor(ctx, 16, 14, w - 32, h - 16, PALETTE.sofaSage, {
      alpha: 0.96,
      blooms: 7,
      seed: 130,
      variationHex: PALETTE.sofaShade,
    });
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3.2;
    ctx.stroke();

    // Soft cream folded cuff
    ctx.fillStyle = '#f5ead6';
    ctx.beginPath();
    ctx.roundRect(24, 24, w - 48, 30, 14);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  _paintLamp(ctx, w, h) {
    const cx = w / 2;
    // Wooden nightstand
    drawRoundedBox(ctx, cx - 72, 210, 144, 128, 12, {
      fill: PALETTE.woodWarm,
      stroke: PALETTE.ink,
      lineWidth: 3.0,
      watercolorSeed: 140,
      variationHex: PALETTE.woodLight,
    });
    // Drawer line & tiny brass knob
    drawInkLine(ctx, cx - 58, 258, cx + 58, 258, { width: 2.2, wobble: 0.6 });
    ctx.fillStyle = PALETTE.xmasGold;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, 234, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Lamp base
    ctx.fillStyle = PALETTE.woodLight;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(cx, 206, 26, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawInkLine(ctx, cx, 198, cx, 146, { width: 6, color: PALETTE.woodDark, wobble: 0.4 });

    // Glowing lampshade
    if (this.lampOn) {
      const g = ctx.createRadialGradient(cx, 122, 8, cx, 122, 92);
      g.addColorStop(0, 'rgba(255, 224, 130, 0.72)');
      g.addColorStop(1, 'rgba(255, 210, 110, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, 122, 92, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = this.lampOn ? '#f9e3a1' : '#cfc5b4';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(cx - 34, 88);
    ctx.lineTo(cx + 34, 88);
    ctx.lineTo(cx + 54, 148);
    ctx.lineTo(cx - 54, 148);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  _paintWindow(ctx, w, h, elapsed, timeSnap) {
    const skyHex = lerpColorHex('#5d6f91', '#c9dce8', timeSnap.daylight);
    ctx.fillStyle = skyHex;
    ctx.fillRect(0, 0, w, h);

    const nightAlpha = Math.max(0, 1 - timeSnap.daylight * 1.15);
    if (nightAlpha > 0.05) {
      ctx.save();
      ctx.globalAlpha = nightAlpha;
      drawSketchMoon(ctx, w * 0.64, h * 0.28, 32, { angle: -0.45 });
      const tw = 0.88 + Math.sin(elapsed * 2.2) * 0.12;
      drawSketchStar(ctx, w * 0.34, h * 0.34, 16 * tw, { seed: 23, lineWidth: 1.8 });
      drawSketchStar(ctx, w * 0.5, h * 0.18, 8, { seed: 9, lineWidth: 1.4 });
      ctx.restore();
    }
  }

  handleInteractableClick(obj) {
    if (obj.userData.interactableType === 'lamp') {
      this.lampOn = !this.lampOn;
      this.ctx.audio.playClickSoft();
      return this.lampOn ? 'Abat-jour accesa' : 'Buonanotte, luce spenta';
    }
    return null;
  }

  mount(season) {
    super.mount(season);
    this.ctx.effects.configureAmbient(null, 0);
  }

  update(_dt, elapsed, timeSnap) {
    updateCanvasPlane(this._windowSky, (ctx, w, h) => this._paintWindow(ctx, w, h, elapsed, timeSnap));
    updateCanvasPlane(this._lampMesh, (ctx, w, h) => this._paintLamp(ctx, w, h));
    const night = 1 - timeSnap.daylight;
    this._lampGlow.material.opacity = this.lampOn ? 0.5 + night * 0.45 : 0.0;
    this.ctx.engine.setAmbientWash('#1e2236', this.lampOn ? night * 0.22 : night * 0.42);
  }
}
