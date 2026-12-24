import { BaseScene } from './BaseScene.js';
import { PALETTE, lerpColorHex, rgba } from '../art/palette.js';
import {
  drawInkLine,
  drawRoundedBox,
  drawSketchMoon,
  drawSketchStar,
  fillWatercolor,
  getMoonArcPos,
} from '../art/watercolor.js';
import { createCanvasPlane, updateCanvasPlane } from '../art/textureFactory.js';

/**
 * Summer Veranda Scene ("Veranda estiva").
 * Cozy wooden porch deck, swaying striped double hammock for two, warm fairy lights,
 * potted plants, iced tea table, and shooting stars across the watercolor night sky!
 */
export class VerandaScene extends BaseScene {
  constructor(ctx) {
    super('veranda', ctx);
    this.lightsOn = true;
    this._shootingStar = { active: false, progress: 0, startX: 0.2, startY: 0.18, timer: 4.5 };

    this.anchors = {
      left: { x: -0.78, y: -0.44 },
      right: { x: 0.72, y: -0.44 },
      centerLeft: { x: -0.68, y: -0.44 },
      centerRight: { x: 0.68, y: -0.44 },
      napSpot: { x: 0.0, y: -0.44 },
      snackSpot: { x: 0.0, y: -1.95 },
    };
    this.bounds = { minX: -4.2, maxX: 4.2, minY: -2.25, maxY: -1.1 };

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

    // 1. Live sky wash with crescent moon, stars & shooting stars!
    this._skyMesh = createCanvasPlane(1024, 512, 14.8, 7.6, () => {}, { z: -5 });
    this._skyMesh.position.y = 0.75;
    this.group.add(this._skyMesh);

    // 2. Wooden veranda deck, railing, potted plants
    const deckMesh = createCanvasPlane(
      1280,
      460,
      14.8,
      5.2,
      (ctx, w, h) => this._paintDeck(ctx, w, h),
      { z: -2 }
    );
    deckMesh.position.y = -1.75;
    this.group.add(deckMesh);

    // 3. Swaying striped double hammock reaching cleanly to both porch posts (drawn cleanly in front of lower paws!)
    this._hammockMesh = createCanvasPlane(960, 260, 11.4, 2.2, () => {}, { z: 3.1 });
    this._hammockMesh.position.set(0.0, -0.95, 3.1);
    this.group.add(this._hammockMesh);

    // 4. Warm overhead fairy lights (clickable!)
    this._lightsMesh = createCanvasPlane(1200, 180, 13.0, 1.9, () => {}, { z: 0.4 });
    this._lightsMesh.position.set(0.0, 3.05, 0.4);
    this._lightsMesh.userData.interactableType = 'veranda-lights';
    this.group.add(this._lightsMesh);
    this.interactables.push(this._lightsMesh);
  }

  _paintDeck(ctx, w, h) {
    // Wooden railing across the back edge
    drawInkLine(ctx, 80, 152, w - 80, 152, { width: 14, color: PALETTE.woodWarm, wobble: 0.8 });
    drawInkLine(ctx, 80, 152, w - 80, 152, { width: 2.8, color: PALETTE.ink, wobble: 0.8 });
    for (let x = 110; x < w - 90; x += 68) {
      drawRoundedBox(ctx, x, 158, 12, 118, 3, { fill: PALETTE.woodLight, stroke: PALETTE.ink, lineWidth: 1.8 });
    }

    // Wooden porch floor planks
    drawRoundedBox(ctx, 46, 268, w - 92, 168, 16, {
      fill: '#b98d62',
      stroke: PALETTE.ink,
      lineWidth: 2.8,
      watercolorSeed: 511,
      variationHex: PALETTE.woodWarm,
    });
    for (let y = 310; y < 425; y += 36) {
      drawInkLine(ctx, 56, y, w - 56, y, { color: rgba(PALETTE.woodDark, 0.4), width: 1.5, wobble: 0.8, seed: y });
    }

    // Side wooden posts holding hammock ropes
    drawRoundedBox(ctx, 136, 40, 34, 248, 8, { fill: PALETTE.woodWarm, stroke: PALETTE.ink, lineWidth: 2.8 });
    drawRoundedBox(ctx, w - 170, 40, 34, 248, 8, { fill: PALETTE.woodWarm, stroke: PALETTE.ink, lineWidth: 2.8 });

    // Potted fern plants on left & right
    const plant = (px, py) => {
      drawRoundedBox(ctx, px - 26, py, 52, 54, 10, { fill: '#c87250', stroke: PALETTE.ink, lineWidth: 2.4 });
      ctx.fillStyle = PALETTE.grassGreen;
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2.0;
      [-0.5, -0.15, 0.25, 0.55].forEach((ang) => {
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(ang);
        ctx.beginPath();
        ctx.ellipse(0, -34, 10, 32, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });
    };
    plant(225, 290);
    plant(w - 225, 290);
  }

  _paintHammock(ctx, w, h, elapsed) {
    const sway = Math.sin(elapsed * 1.1) * 10;
    ctx.save();
    // Suspension ropes
    drawInkLine(ctx, 14, 42, 268, 128 + sway * 0.4, { width: 4, color: PALETTE.woodDark, wobble: 0.6 });
    drawInkLine(ctx, w - 14, 42, w - 268, 128 + sway * 0.4, { width: 4, color: PALETTE.woodDark, wobble: 0.6 });

    // Cozy cream-and-coral striped hammock sling
    ctx.beginPath();
    ctx.moveTo(260, 118 + sway * 0.4);
    ctx.quadraticCurveTo(w / 2, 225 + sway, w - 260, 118 + sway * 0.4);
    ctx.quadraticCurveTo(w / 2, 178 + sway * 0.6, 260, 118 + sway * 0.4);
    ctx.closePath();
    fillWatercolor(ctx, 110, 110, w - 220, 130, '#e89d80', {
      alpha: 0.94,
      blooms: 6,
      seed: 525,
      variationHex: '#f6d6c3',
    });
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3.0;
    ctx.stroke();
    ctx.restore();
  }

  _paintLights(ctx, w, h, elapsed) {
    ctx.save();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(40, 26);
    ctx.quadraticCurveTo(w * 0.25, 112, w * 0.5, 42);
    ctx.quadraticCurveTo(w * 0.75, 112, w - 40, 26);
    ctx.stroke();

    for (let i = 1; i < 14; i++) {
      const t = i / 14;
      const seg = t < 0.5 ? t * 2 : (t - 0.5) * 2;
      const x = 40 + (w - 80) * t;
      const y = (1 - seg) * (1 - seg) * 28 + 2 * (1 - seg) * seg * 112 + seg * seg * 38;
      const pulse = this.lightsOn ? 0.55 + 0.45 * Math.sin(elapsed * 2.5 + i) : 0.2;
      if (this.lightsOn) {
        const g = ctx.createRadialGradient(x, y + 10, 2, x, y + 10, 26);
        g.addColorStop(0, rgba(PALETTE.starYellow, 0.78 * pulse));
        g.addColorStop(1, rgba(PALETTE.starYellow, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y + 10, 26, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = this.lightsOn ? PALETTE.starYellow : '#b7afa1';
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y + 10, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  _paintSky(ctx, w, h, elapsed, timeSnap) {
    const skyHex = lerpColorHex('#4f6286', '#b8d7e8', timeSnap.daylight);
    ctx.fillStyle = skyHex;
    ctx.fillRect(0, 0, w, h);

    const nightAlpha = Math.max(0, 1 - timeSnap.daylight * 1.15);
    if (nightAlpha > 0.05) {
      ctx.save();
      ctx.globalAlpha = nightAlpha;
      const { x: mx, y: my } = getMoonArcPos(timeSnap.hour, w, h, 0.48, 0.26);
      drawSketchMoon(ctx, mx, my, 36, { angle: -0.45 });
      const tw = 0.88 + Math.sin(elapsed * 2.2) * 0.12;
      drawSketchStar(ctx, w * 0.3, h * 0.28, 20 * tw, { seed: 23 });
      drawSketchStar(ctx, w * 0.52, h * 0.18, 9, { seed: 11, lineWidth: 1.5 });
      drawSketchStar(ctx, w * 0.18, h * 0.4, 8, { seed: 17, lineWidth: 1.4 });

      // Animated shooting star!
      const st = this._shootingStar;
      if (st.active) {
        const sx = (st.startX + st.progress * 0.45) * w;
        const sy = (st.startY + st.progress * 0.2) * h;
        const grad = ctx.createLinearGradient(sx - 95, sy - 42, sx, sy);
        grad.addColorStop(0, 'rgba(255, 240, 165, 0)');
        grad.addColorStop(1, 'rgba(255, 248, 205, 0.95)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(sx - 95, sy - 42);
        ctx.lineTo(sx, sy);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  handleInteractableClick(obj) {
    if (obj.userData.interactableType === 'veranda-lights') {
      this.lightsOn = !this.lightsOn;
      this.ctx.audio.playClickSoft();
      return this.lightsOn ? 'Lucine veranda accese' : 'Lucine veranda spente';
    }
    return null;
  }

  mount(season) {
    super.mount(season);
    this.ctx.effects.configureAmbient('firefly', 18, { width: 14, height: 8 });
  }

  update(dt, elapsed, timeSnap) {
    const st = this._shootingStar;
    if (st.active) {
      st.progress += dt * 1.1;
      if (st.progress >= 1) {
        st.active = false;
        st.timer = 5 + Math.random() * 6;
      }
    } else {
      st.timer -= dt;
      if (st.timer <= 0) {
        st.active = true;
        st.progress = 0;
        st.startX = 0.1 + Math.random() * 0.35;
        st.startY = 0.12 + Math.random() * 0.18;
      }
    }

    updateCanvasPlane(this._skyMesh, (ctx, w, h) => this._paintSky(ctx, w, h, elapsed, timeSnap));
    updateCanvasPlane(this._hammockMesh, (ctx, w, h) => this._paintHammock(ctx, w, h, elapsed));
    updateCanvasPlane(this._lightsMesh, (ctx, w, h) => this._paintLights(ctx, w, h, elapsed));
    this.ctx.engine.setAmbientWash('#1e2b45', (1 - timeSnap.daylight) * 0.16);
  }
}
