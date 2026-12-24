import { BaseScene } from './BaseScene.js';
import { PALETTE, rgba } from '../art/palette.js';
import {
  drawInkLine,
  drawRoundedBox,
  fillWatercolor,
} from '../art/watercolor.js';
import { createCanvasPlane, updateCanvasPlane } from '../art/textureFactory.js';

const VARIANTS = {
  pizzeria: {
    id: 'pizzeria',
    title: 'Pizzeria',
    wall: '#f2e1cb',
    wallShade: '#e3ccb0',
    floor: '#b88562',
    tablecloth: '#d45a4a',
    accent: '#6e8c68',
    toast: 'Una deliziosa pizza calda! 🍕',
  },
  burgeria: {
    id: 'burgeria',
    title: 'Hamburgeria',
    wall: '#e9e4d5',
    wallShade: '#d9d0bd',
    floor: '#9e7a5a',
    tablecloth: '#e0a958',
    accent: '#5d7b8c',
    toast: 'Un hamburger super gustoso! 🍔',
  },
  sushi: {
    id: 'sushi',
    title: 'Sushi',
    wall: '#eee7da',
    wallShade: '#ddd4c4',
    floor: '#c7a47c',
    tablecloth: '#6c8b87',
    accent: '#b85c4a',
    toast: 'Un vassoio di sushi fresco! 🍣',
  },
};

/**
 * Ultra-modular watercolor restaurant scene supporting:
 *  - Pizzeria ('pizzeria')
 *  - Hamburgeria ('burgeria')
 *  - Sushi ('sushi')
 */
export class RestaurantScene extends BaseScene {
  constructor(ctx, variantKey = 'pizzeria') {
    super(variantKey, ctx);
    this.variant = VARIANTS[variantKey] || VARIANTS.pizzeria;
    this.lightsOn = true;

    this.anchors = {
      left: { x: -1.15, y: -1.55 },
      right: { x: 1.15, y: -1.55 },
      centerLeft: { x: -1.0, y: -1.55 },
      centerRight: { x: 1.0, y: -1.55 },
      snackSpot: { x: 0.0, y: -1.55 },
      napSpot: { x: 0.0, y: -1.55 },
    };
    this.bounds = { minX: -4.2, maxX: 4.2, minY: -2.25, maxY: -1.35 };

    this._buildRoom();
  }

  _buildRoom() {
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

    // Static cozy restaurant interior
    const roomMesh = createCanvasPlane(
      1440,
      810,
      14.8,
      8.3,
      (ctx, w, h) => this._paintInterior(ctx, w, h),
      { z: -3 }
    );
    roomMesh.position.y = -0.05;
    this.group.add(roomMesh);

    // Warm clickable pendant lamps / paper lanterns
    this._lampsMesh = createCanvasPlane(1080, 260, 11.2, 2.7, () => {}, { z: -0.6 });
    this._lampsMesh.position.set(0.0, 2.55, -0.6);
    this._lampsMesh.userData.interactableType = 'rest-lamps';
    this.group.add(this._lampsMesh);
    this.interactables.push(this._lampsMesh);

    // Table with themed dish (drawn cleanly in front of seated pandas!)
    this._tableMesh = createCanvasPlane(
      560,
      240,
      4.4,
      1.9,
      (ctx, w, h) => this._paintTableAndDish(ctx, w, h),
      { z: 3.1 }
    );
    this._tableMesh.position.set(0.0, -2.05, 3.1);
    this._tableMesh.userData.interactableType = 'rest-dish';
    this.group.add(this._tableMesh);
    this.interactables.push(this._tableMesh);
  }

  _drawFramedArt(ctx, x, y, w, h, frameColor, drawContent) {
    drawRoundedBox(ctx, x, y, w, h, 6, {
      fill: PALETTE.paperLight,
      stroke: frameColor,
      lineWidth: 5,
    });
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x + 4, y + 4, w - 8, h - 8, 3);
    ctx.clip();
    drawContent(ctx, x, y, w, h);
    ctx.restore();
  }

  _drawPottedPlant(ctx, px, py, potColor = '#c87250', leafColor = PALETTE.grassGreen) {
    drawRoundedBox(ctx, px - 26, py, 52, 54, 10, { fill: potColor, stroke: PALETTE.ink, lineWidth: 2.4 });
    ctx.fillStyle = leafColor;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.0;
    [-0.55, -0.2, 0.18, 0.52].forEach((ang) => {
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.ellipse(0, -34, 11, 34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });
  }

  _paintInterior(ctx, w, h) {
    const v = this.variant;
    const wallX = 48;
    const wallY = 30;
    const wallW = w - 96;
    const floorY = 530;

    drawRoundedBox(ctx, wallX, wallY, wallW, floorY - wallY, 20, {
      fill: v.wall,
      stroke: PALETTE.ink,
      lineWidth: 3.0,
      watercolorSeed: 700 + v.id.length,
      variationHex: v.wallShade,
    });

    // Subtle striped wallpaper hint
    ctx.save();
    ctx.strokeStyle = rgba(v.accent, 0.12);
    ctx.lineWidth = 10;
    for (let x = wallX + 48; x < wallX + wallW - 20; x += 72) {
      ctx.beginPath();
      ctx.moveTo(x, wallY + 12);
      ctx.lineTo(x, 395);
      ctx.stroke();
    }
    ctx.restore();

    // Wainscoting band
    drawRoundedBox(ctx, wallX, 395, wallW, 138, 4, {
      fill: v.accent,
      stroke: PALETTE.ink,
      lineWidth: 2.4,
      watercolorSeed: 710,
      variationHex: v.wallShade,
      alpha: 0.42,
    });

    // Wooden floor
    drawRoundedBox(ctx, wallX, floorY, wallW, h - floorY - 34, 16, {
      fill: v.floor,
      stroke: PALETTE.ink,
      lineWidth: 2.8,
      watercolorSeed: 715,
      variationHex: PALETTE.woodDark,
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

    // Subtle woven floor rug under the table
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(w / 2, 650, 360, 74, 0, 0, Math.PI * 2);
    fillWatercolor(
      ctx,
      w / 2 - 365,
      572,
      730,
      156,
      v.id === 'sushi' ? '#c8b88a' : v.id === 'burgeria' ? '#6d838e' : '#c9785e',
      { alpha: 0.72, blooms: 6, seed: 718, variationHex: PALETTE.paperLight }
    );
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.restore();

    // Delicate overhead string lights garland across wall
    ctx.save();
    ctx.strokeStyle = rgba(PALETTE.ink, 0.65);
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(86, 56);
    ctx.quadraticCurveTo(w * 0.25, 118, w * 0.5, 68);
    ctx.quadraticCurveTo(w * 0.75, 118, w - 86, 56);
    ctx.stroke();
    for (let i = 1; i < 14; i++) {
      const t = i / 14;
      const seg = t < 0.5 ? t * 2 : (t - 0.5) * 2;
      const x = 86 + (w - 172) * t;
      const y = (1 - seg) * (1 - seg) * 58 + 2 * (1 - seg) * seg * 116 + seg * seg * 66;
      ctx.fillStyle = i % 2 === 0 ? PALETTE.starYellow : PALETTE.paperLight;
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(x, y + 8, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    if (v.id === 'pizzeria') {
      // Cozy brick pizza oven arch in center back
      drawRoundedBox(ctx, 560, 210, 320, 320, [140, 140, 10, 10], {
        fill: '#be6a50',
        stroke: PALETTE.ink,
        lineWidth: 3.0,
        watercolorSeed: 720,
        variationHex: '#a15038',
      });
      drawRoundedBox(ctx, 625, 310, 190, 145, [90, 90, 8, 8], {
        fill: '#3c251c',
        stroke: PALETTE.ink,
        lineWidth: 2.8,
      });
      const g = ctx.createRadialGradient(720, 410, 10, 720, 410, 78);
      g.addColorStop(0, 'rgba(255, 190, 85, 0.9)');
      g.addColorStop(1, 'rgba(255, 120, 40, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(720, 410, 78, 0, Math.PI * 2);
      ctx.fill();

      // Leaning wooden pizza peel beside oven
      drawInkLine(ctx, 906, 520, 932, 315, { width: 8, color: PALETTE.woodWarm });
      ctx.fillStyle = PALETTE.woodLight;
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(890, 265, 62, 68, 22);
      ctx.fill();
      ctx.stroke();

      // Stacked firewood beside oven
      [0, 1, 2].forEach((i) => {
        drawRoundedBox(ctx, 472, 492 - i * 20, 74, 22, 10, {
          fill: i % 2 === 0 ? PALETTE.woodWarm : PALETTE.woodDark,
          stroke: PALETTE.ink,
          lineWidth: 2.0,
        });
      });

      // LOTS OF COZY WALL ART (Italian trattoria paintings!)
      this._drawFramedArt(ctx, 130, 155, 118, 140, PALETTE.woodDark, (c, x, y, fw, fh) => {
        c.fillStyle = '#c8dde6'; c.fillRect(x, y, fw, fh);
        c.fillStyle = '#92b073'; c.beginPath(); c.ellipse(x + 59, y + 115, 76, 36, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#d95742'; c.beginPath(); c.arc(x + 59, y + 58, 24, 0, Math.PI * 2); c.fill();
      });
      this._drawFramedArt(ctx, 276, 178, 106, 112, '#6e8c68', (c, x, y, fw, fh) => {
        c.fillStyle = '#f8f0df'; c.fillRect(x, y, fw, fh);
        c.fillStyle = '#e5a95e'; c.beginPath(); c.arc(x + 53, y + 56, 30, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#d95742'; c.beginPath(); c.arc(x + 53, y + 56, 22, 0, Math.PI * 2); c.fill();
      });
      this._drawFramedArt(ctx, 1045, 160, 128, 118, PALETTE.woodDark, (c, x, y, fw, fh) => {
        c.fillStyle = '#d9e3d5'; c.fillRect(x, y, fw, fh);
        c.fillStyle = PALETTE.grassGreen;
        c.beginPath(); c.ellipse(x + 64, y + 60, 16, 32, -0.35, 0, Math.PI * 2);
        c.ellipse(x + 76, y + 64, 14, 28, 0.4, 0, Math.PI * 2); c.fill();
      });
      this._drawFramedArt(ctx, 1198, 175, 102, 126, '#c85a48', (c, x, y, fw, fh) => {
        c.fillStyle = '#fdf4e3'; c.fillRect(x, y, fw, fh);
        c.fillStyle = '#c85a48'; c.font = 'bold 28px "Caveat", cursive'; c.textAlign = 'center';
        c.fillText('Pizza!', x + 51, y + 72);
      });

      // Potted basil / olive plants framing the room
      this._drawPottedPlant(ctx, 128, 495, '#c87250', PALETTE.grassGreen);
      this._drawPottedPlant(ctx, w - 128, 495, '#c87250', PALETTE.treeGreen);
    } else if (v.id === 'burgeria') {
      // Cozy retro diner chalkboard menu sign
      drawRoundedBox(ctx, 480, 145, 480, 204, 16, {
        fill: '#344144',
        stroke: PALETTE.woodDark,
        lineWidth: 7,
      });
      ctx.fillStyle = '#f8f0dc';
      ctx.font = 'bold 46px "Caveat", cursive';
      ctx.textAlign = 'center';
      ctx.fillText('Burger & Patatine', 720, 220);
      ctx.font = '26px "Patrick Hand", sans-serif';
      ctx.fillStyle = '#f5d963';
      ctx.fillText('★ Classic   ★ Cheese   ★ Veggie', 720, 274);
      ctx.font = '22px "Patrick Hand", sans-serif';
      ctx.fillStyle = '#d9e3e0';
      ctx.fillText('Milkshake · Patatine croccanti', 720, 314);

      // Cute wooden condiment shelf on left with ketchup & mustard bottles!
      drawRoundedBox(ctx, 130, 365, 220, 20, 6, { fill: PALETTE.woodWarm, stroke: PALETTE.ink, lineWidth: 2.4 });
      drawRoundedBox(ctx, 168, 304, 34, 62, 8, { fill: '#d64b3b', stroke: PALETTE.ink, lineWidth: 2.2 }); // ketchup
      drawRoundedBox(ctx, 222, 308, 34, 58, 8, { fill: '#ebbf49', stroke: PALETTE.ink, lineWidth: 2.2 }); // mustard
      drawRoundedBox(ctx, 278, 318, 34, 48, 8, { fill: '#f2e8d4', stroke: PALETTE.ink, lineWidth: 2.0 }); // napkins

      // Retro wooden sideboard on right with milkshake glass & soda cans
      drawRoundedBox(ctx, 1085, 365, 220, 20, 6, { fill: PALETTE.woodWarm, stroke: PALETTE.ink, lineWidth: 2.4 });
      drawRoundedBox(ctx, 1126, 298, 42, 68, 10, { fill: '#f2a8b8', stroke: PALETTE.ink, lineWidth: 2.2 }); // strawberry shake
      drawRoundedBox(ctx, 1192, 314, 36, 52, 8, { fill: '#6ca4cc', stroke: PALETTE.ink, lineWidth: 2.2 }); // soda
      drawRoundedBox(ctx, 1244, 318, 32, 48, 8, { fill: '#88b473', stroke: PALETTE.ink, lineWidth: 2.0 });

      // LOTS OF RETRO WALL ART & FRAMED PICTURES!
      this._drawFramedArt(ctx, 128, 152, 124, 136, '#c94a3d', (c, x, y, fw, fh) => {
        c.fillStyle = '#faeccc'; c.fillRect(x, y, fw, fh);
        c.fillStyle = '#e0a958'; c.beginPath(); c.arc(x + 62, y + 66, 30, Math.PI, 0); c.fill();
        c.fillStyle = '#6b3e28'; c.fillRect(x + 32, y + 66, 60, 12);
        c.fillStyle = '#89ad65'; c.fillRect(x + 30, y + 78, 64, 8);
        c.fillStyle = '#e0a958'; c.fillRect(x + 32, y + 86, 60, 12);
      });
      this._drawFramedArt(ctx, 276, 174, 112, 118, '#364142', (c, x, y, fw, fh) => {
        c.fillStyle = '#f2e8dc'; c.fillRect(x, y, fw, fh);
        c.fillStyle = '#364142'; c.beginPath(); c.arc(x + 56, y + 59, 34, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#d95742'; c.beginPath(); c.arc(x + 56, y + 59, 12, 0, Math.PI * 2); c.fill();
      });
      this._drawFramedArt(ctx, 1035, 148, 120, 142, '#5d7b8c', (c, x, y, fw, fh) => {
        c.fillStyle = '#fff5e0'; c.fillRect(x, y, fw, fh);
        c.fillStyle = '#f2a8b8'; c.beginPath(); c.roundRect(x + 36, y + 48, 48, 64, 12); c.fill();
        c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x + 60, y + 48, 22, Math.PI, 0); c.fill();
        c.fillStyle = '#d64b3b'; c.beginPath(); c.arc(x + 60, y + 26, 7, 0, Math.PI * 2); c.fill();
      });
      this._drawFramedArt(ctx, 1182, 172, 118, 114, '#e0a958', (c, x, y, fw, fh) => {
        c.fillStyle = '#364142'; c.fillRect(x, y, fw, fh);
        c.fillStyle = '#f5d963'; c.font = 'bold 34px "Caveat", cursive'; c.textAlign = 'center';
        c.fillText('YUM! ★', x + 59, y + 66);
      });

      // Cozy diner plants framing the booths
      this._drawPottedPlant(ctx, 128, 495, '#5d7b8c', PALETTE.grassGreen);
      this._drawPottedPlant(ctx, w - 128, 495, '#e0a958', PALETTE.treeGreenLight);
    } else {
      // Minimalist serene Japanese shoji screen window
      drawRoundedBox(ctx, 495, 128, 450, 260, 10, {
        fill: '#fbf6ec',
        stroke: PALETTE.woodDark,
        lineWidth: 6,
      });
      for (let x = 585; x < 945; x += 90) {
        drawInkLine(ctx, x, 130, x, 386, { width: 3, color: PALETTE.woodWarm, wobble: 0.4 });
      }
      for (let y = 214; y < 386; y += 86) {
        drawInkLine(ctx, 498, y, 942, y, { width: 3, color: PALETTE.woodWarm, wobble: 0.4 });
      }

      // LOTS OF DELICATE JAPANESE WALL ART & SCROLLS!
      this._drawFramedArt(ctx, 128, 146, 118, 185, PALETTE.woodDark, (c, x, y, fw, fh) => {
        c.fillStyle = '#f8f2e4'; c.fillRect(x, y, fw, fh);
        c.fillStyle = '#d15043'; c.beginPath(); c.arc(x + 59, y + 64, 28, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#738596';
        c.beginPath(); c.moveTo(x + 10, y + 175); c.lineTo(x + 59, y + 105); c.lineTo(x + 108, y + 175); c.closePath(); c.fill();
      });
      this._drawFramedArt(ctx, 278, 168, 126, 134, '#6c8b87', (c, x, y, fw, fh) => {
        c.fillStyle = '#ebf0ec'; c.fillRect(x, y, fw, fh);
        c.strokeStyle = PALETTE.woodDark; c.lineWidth = 4;
        c.beginPath(); c.moveTo(x + 10, y + 96); c.quadraticCurveTo(x + 65, y + 52, x + 114, y + 32); c.stroke();
        c.fillStyle = '#f2a8b8';
        [[46, 68], [72, 48], [94, 38], [58, 86]].forEach(([bx, by]) => {
          c.beginPath(); c.arc(x + bx, y + by, 9, 0, Math.PI * 2); c.fill();
        });
      });
      this._drawFramedArt(ctx, 1020, 152, 114, 178, PALETTE.woodDark, (c, x, y, fw, fh) => {
        c.fillStyle = '#dce6ee'; c.fillRect(x, y, fw, fh);
        c.fillStyle = '#5d84a6';
        c.beginPath(); c.arc(x + 57, y + 165, 68, Math.PI, 0); c.fill();
        c.fillStyle = '#f4f8fb';
        c.beginPath(); c.arc(x + 57, y + 132, 32, Math.PI, 0); c.fill();
      });
      this._drawFramedArt(ctx, 1164, 168, 116, 136, '#b85c4a', (c, x, y, fw, fh) => {
        c.fillStyle = '#fbf4e6'; c.fillRect(x, y, fw, fh);
        c.fillStyle = '#eb7a54'; c.beginPath(); c.ellipse(x + 58, y + 68, 28, 14, -0.35, 0, Math.PI * 2); c.fill();
        c.fillStyle = PALETTE.paperLight; c.beginPath(); c.arc(x + 76, y + 62, 3, 0, Math.PI * 2); c.fill();
      });

      // Bamboo pots & sake shelf props
      this._drawPottedPlant(ctx, 128, 495, '#6c8b87', PALETTE.treeGreenLight);
      this._drawPottedPlant(ctx, w - 128, 495, '#b85c4a', PALETTE.treeGreen);
    }
  }

  _paintLamps(ctx, w, h, elapsed) {
    const positions = [210, w / 2, w - 210];
    positions.forEach((lx, i) => {
      drawInkLine(ctx, lx, 0, lx, 112, { width: 3, color: PALETTE.inkSoft, wobble: 0.3 });
      const pulse = this.lightsOn ? 0.72 + 0.22 * Math.sin(elapsed * 2.2 + i) : 0.15;
      if (this.lightsOn) {
        const g = ctx.createRadialGradient(lx, 136, 8, lx, 136, 104);
        g.addColorStop(0, rgba('#ffe28f', 0.7 * pulse));
        g.addColorStop(1, rgba('#ffbe52', 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(lx, 136, 104, 0, Math.PI * 2);
        ctx.fill();
      }
      const shadeColor = this.variant.id === 'sushi' ? '#f5cf86' : this.variant.accent;
      ctx.fillStyle = this.lightsOn ? shadeColor : '#b8b0a4';
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2.6;
      if (this.variant.id === 'sushi') {
        ctx.beginPath();
        ctx.ellipse(lx, 140, 32, 42, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(lx - 26, 108);
        ctx.lineTo(lx + 26, 108);
        ctx.lineTo(lx + 48, 154);
        ctx.lineTo(lx - 48, 154);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    });
  }

  _paintTableAndDish(ctx, w, h) {
    const cx = w / 2;
    // Wooden table legs
    ctx.fillStyle = PALETTE.woodDark;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3;
    ctx.fillRect(108, 128, 24, 96);
    ctx.fillRect(w - 132, 128, 24, 96);

    // Tablecloth / tabletop
    drawRoundedBox(ctx, 52, 82, w - 104, 62, 20, {
      fill: this.variant.tablecloth,
      stroke: PALETTE.ink,
      lineWidth: 3.0,
      watercolorSeed: 750,
      variationHex: PALETTE.paperLight,
    });

    if (this.variant.id === 'pizzeria') {
      // Big hot Margherita pizza on wooden peel!
      ctx.fillStyle = PALETTE.paperLight;
      ctx.beginPath();
      ctx.ellipse(cx, 84, 96, 28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#e5a95e';
      ctx.beginPath();
      ctx.ellipse(cx, 80, 78, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#d95742';
      ctx.beginPath();
      ctx.ellipse(cx, 79, 62, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f8efd6';
      [[-28, 0], [0, -4], [26, 2], [-10, 6], [14, -6]].forEach(([ox, oy]) => {
        ctx.beginPath();
        ctx.arc(cx + ox, 79 + oy, 7, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (this.variant.id === 'burgeria') {
      // Two cozy burgers + basket of fries!
      [-86, 86].forEach((ox) => {
        const bx = cx + ox;
        ctx.fillStyle = '#dfaa68';
        ctx.beginPath();
        ctx.roundRect(bx - 30, 76, 60, 14, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#6b3e28';
        ctx.fillRect(bx - 30, 66, 60, 10);
        ctx.strokeRect(bx - 30, 66, 60, 10);
        ctx.fillStyle = '#89ad65';
        ctx.fillRect(bx - 32, 60, 64, 6);
        ctx.fillStyle = '#e5b16c';
        ctx.beginPath();
        ctx.arc(bx, 61, 30, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });
      // Golden fries cup in middle
      drawRoundedBox(ctx, cx - 22, 62, 44, 28, 6, { fill: PALETTE.xmasRed, stroke: PALETTE.ink, lineWidth: 2.2 });
      [-10, -2, 6, 12].forEach((fx) => {
        ctx.fillStyle = PALETTE.starYellow;
        ctx.fillRect(cx + fx - 3, 44, 6, 22);
        ctx.strokeRect(cx + fx - 3, 44, 6, 22);
      });
    } else {
      // Wooden sushi geta board with salmon nigiri & maki!
      drawRoundedBox(ctx, cx - 118, 68, 236, 30, 8, {
        fill: PALETTE.woodLight,
        stroke: PALETTE.ink,
        lineWidth: 2.6,
      });
      // Salmon nigiri
      [-76, -24].forEach((ox) => {
        ctx.fillStyle = PALETTE.paperLight;
        ctx.beginPath();
        ctx.roundRect(cx + ox - 20, 62, 40, 16, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#eb7a54';
        ctx.beginPath();
        ctx.roundRect(cx + ox - 22, 54, 44, 12, 6);
        ctx.fill();
        ctx.stroke();
      });
      // Cute maki rolls
      [34, 72].forEach((ox) => {
        ctx.fillStyle = '#33312e';
        ctx.beginPath();
        ctx.arc(cx + ox, 66, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = PALETTE.paperLight;
        ctx.beginPath();
        ctx.arc(cx + ox, 66, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#eb7a54';
        ctx.beginPath();
        ctx.arc(cx + ox, 66, 4.5, 0, Math.PI * 2);
        ctx.fill();
      });
    }
  }

  handleInteractableClick(obj) {
    if (obj.userData.interactableType === 'rest-lamps') {
      this.lightsOn = !this.lightsOn;
      this.ctx.audio.playClickSoft();
      return this.lightsOn ? 'Luci accese' : 'Luci soffuse';
    }
    if (obj.userData.interactableType === 'rest-dish') {
      this.ctx.audio.playSnack();
      this.ctx.effects.spawnEmote('heart', 0, -1.25, { count: 3, scale: 0.44 });
      return this.variant.toast;
    }
    return null;
  }

  mount(season) {
    super.mount(season);
    this.ctx.effects.configureAmbient(null, 0);
  }

  update(_dt, elapsed, timeSnap) {
    updateCanvasPlane(this._lampsMesh, (ctx, w, h) => this._paintLamps(ctx, w, h, elapsed));
    this.ctx.engine.setAmbientWash('#241d20', (1 - timeSnap.daylight) * 0.16);
  }
}
