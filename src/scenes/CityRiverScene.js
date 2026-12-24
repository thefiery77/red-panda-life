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
 * Romantic evening riverside promenade in the City ("Città").
 * Hand-drawn watercolor & ink view featuring:
 *  - Twin medieval towers & 5-arched stone bridge over the shimmering river
 *  - Warm glowing riverside lamp posts (clickable!) reflecting on the water
 *  - Spontaneous watercolor fireworks! When fireworks burst, Stella & Luna
 *    turn around (`sitBack`) to admire them together!
 */
export class CityRiverScene extends BaseScene {
  constructor(ctx) {
    super('city', ctx);
    this.lampsOn = true;
    this.fireworks = [];
    this._showTimer = 0; // Remaining seconds of the current fireworks show
    this._spawnCooldown = 0;
    this._nextShowTimer = 2.0; // First lovely show starts quickly!

    this.anchors = {
      left: { x: -1.85, y: -1.85 },
      right: { x: 1.55, y: -1.85 },
      centerLeft: { x: -0.95, y: -1.85 },
      centerRight: { x: 0.95, y: -1.85 },
      snackSpot: { x: -0.1, y: -1.9 },
      napSpot: { x: -0.1, y: -1.85 },
      stargazeLeft: { x: -0.9, y: -1.7 },
      stargazeRight: { x: 0.8, y: -1.7 },
    };
    this.bounds = { minX: -4.6, maxX: 4.6, minY: -2.35, maxY: -1.45 };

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

    // 1. Live dusk/night sky wash with crescent moon & stars
    this._skyMesh = createCanvasPlane(1024, 512, 14.8, 7.6, () => {}, { z: -5 });
    this._skyMesh.position.y = 0.85;
    this.group.add(this._skyMesh);

    // 2. Iconic silhouette of the City's Twin Towers, stone arched bridge & distant hills (IN FRONT of river surface!)
    const towersMesh = createCanvasPlane(
      1440,
      540,
      14.8,
      5.5,
      (ctx, w, h) => this._paintCitySkyline(ctx, w, h),
      { z: -1.6 }
    );
    towersMesh.position.y = 1.25;
    this.group.add(towersMesh);

    // 3. Shimmering river with warm lamp reflections
    this._riverMesh = createCanvasPlane(1440, 260, 14.8, 2.7, () => {}, { z: -2.4 });
    this._riverMesh.position.y = -0.68;
    this.group.add(this._riverMesh);

    // 4. Cobblestone riverside promenade, stone parapet & picnic blanket
    const walkMesh = createCanvasPlane(
      1440,
      360,
      14.8,
      3.7,
      (ctx, w, h) => this._paintPromenade(ctx, w, h),
      { z: -1.0 }
    );
    walkMesh.position.y = -2.25;
    this.group.add(walkMesh);

    // 5. Clickable warm wrought-iron riverside lamp posts
    this._lampsMesh = createCanvasPlane(1280, 420, 13.4, 4.4, () => {}, { z: -0.4 });
    this._lampsMesh.position.set(0.0, -0.35, -0.4);
    this._lampsMesh.userData.interactableType = 'city-lamps';
    this.group.add(this._lampsMesh);
    this.interactables.push(this._lampsMesh);
  }

  _paintCitySkyline(ctx, w, h) {
    // Distant soft rolling hills
    ctx.beginPath();
    ctx.moveTo(0, h - 120);
    ctx.quadraticCurveTo(w * 0.25, h - 185, w * 0.5, h - 145);
    ctx.quadraticCurveTo(w * 0.78, h - 195, w, h - 135);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    fillWatercolor(ctx, 0, h - 200, w, 200, '#8ea09c', {
      alpha: 0.55,
      blooms: 6,
      seed: 601,
      variationHex: '#a7b7b2',
      edgeBleed: false,
    });

    // Multi-arched Stone Bridge spanning the river!
    const bridgeY = h - 146;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(60, bridgeY);
    ctx.lineTo(w - 60, bridgeY);
    ctx.lineTo(w - 60, h - 38);
    // 5 charming stone arches
    const arches = 5;
    const span = (w - 180) / arches;
    for (let i = arches - 1; i >= 0; i--) {
      const ax = 90 + i * span + span / 2;
      ctx.lineTo(ax + span * 0.42, h - 38);
      ctx.arc(ax, h - 38, span * 0.34, 0, Math.PI, true);
      ctx.lineTo(ax - span * 0.42, h - 38);
    }
    ctx.lineTo(60, h - 38);
    ctx.closePath();
    fillWatercolor(ctx, 60, bridgeY, w - 120, 120, '#d2c2aa', {
      alpha: 0.94,
      blooms: 8,
      seed: 605,
      variationHex: '#b8a68d',
    });
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.restore();

    // Twin medieval stone towers with central arch!
    const drawTower = (tx, baseW, height, seed) => {
      const topY = bridgeY - height + 12;
      // Main polygonal limestone tower body
      ctx.beginPath();
      ctx.moveTo(tx - baseW / 2, bridgeY + 4);
      ctx.lineTo(tx - baseW * 0.44, topY);
      ctx.lineTo(tx + baseW * 0.44, topY);
      ctx.lineTo(tx + baseW / 2, bridgeY + 4);
      ctx.closePath();
      fillWatercolor(ctx, tx - baseW / 2, topY, baseW, height, '#d8cab2', {
        alpha: 0.96,
        blooms: 5,
        seed,
        variationHex: '#b8a78c',
      });
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2.8;
      ctx.stroke();

      // Subtle vertical stone shading rib
      drawInkLine(ctx, tx - baseW * 0.14, topY + 6, tx - baseW * 0.14, bridgeY, {
        width: 1.6,
        color: rgba(PALETTE.inkSoft, 0.45),
        wobble: 0.6,
      });

      // Tiny arched medieval windows
      [0.35, 0.62].forEach((frac) => {
        ctx.fillStyle = PALETTE.inkSoft;
        ctx.beginPath();
        ctx.roundRect(tx - 6, topY + height * frac, 12, 20, [6, 6, 1, 1]);
        ctx.fill();
      });

      // Crenellations / merlons at top
      for (let m = -2; m <= 2; m++) {
        if (m % 2 !== 0) continue;
        drawRoundedBox(ctx, tx + m * (baseW * 0.18) - 8, topY - 12, 16, 14, 2, {
          fill: '#d8cab2',
          stroke: PALETTE.ink,
          lineWidth: 2.0,
        });
      }
    };

    const centerX = w * 0.5;
    // Lower stone gatehouse arch connecting the Two Towers
    drawRoundedBox(ctx, centerX - 66, bridgeY - 94, 132, 98, 6, {
      fill: '#ccbea5',
      stroke: PALETTE.ink,
      lineWidth: 2.6,
    });
    ctx.fillStyle = '#4a433d';
    ctx.beginPath();
    ctx.arc(centerX, bridgeY - 22, 28, Math.PI, 0);
    ctx.lineTo(centerX + 28, bridgeY + 4);
    ctx.lineTo(centerX - 28, bridgeY + 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Twin towers flanking the arched gate!
    drawTower(centerX - 102, 88, 198, 610);
    drawTower(centerX + 102, 88, 198, 611);
  }

  _paintRiver(ctx, w, h, elapsed, timeSnap) {
    const waterTop = lerpColorHex('#4b6285', '#87adc4', timeSnap.daylight);
    const waterBot = lerpColorHex('#354866', '#6d94ad', timeSnap.daylight);
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, waterTop);
    g.addColorStop(1, waterBot);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Gentle shimmering watercolor ripples
    ctx.strokeStyle = 'rgba(255, 248, 224, 0.34)';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    for (let i = 0; i < 16; i++) {
      const rx = ((i * 98 + Math.sin(elapsed * 0.9 + i) * 20) % w);
      const ry = 28 + (i % 5) * 38;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx + 46 + Math.sin(elapsed * 1.4 + i) * 14, ry);
      ctx.stroke();
    }

    // Warm golden lamp reflections dancing on the water
    if (this.lampsOn) {
      [w * 0.18, w * 0.82].forEach((lx, i) => {
        for (let r = 0; r < 5; r++) {
          const rw = 26 + r * 12 + Math.sin(elapsed * 2.5 + r + i) * 8;
          ctx.fillStyle = `rgba(255, 220, 125, ${0.28 - r * 0.04})`;
          ctx.beginPath();
          ctx.ellipse(lx, 26 + r * 30, rw, 5, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      });
    }
  }

  _paintPromenade(ctx, w, h) {
    // Low stone river parapet wall
    drawRoundedBox(ctx, 38, 12, w - 76, 42, 8, {
      fill: '#cfc3b0',
      stroke: PALETTE.ink,
      lineWidth: 2.6,
      watercolorSeed: 630,
      variationHex: '#b8aa96',
    });

    // Cobblestone riverside walkway
    drawRoundedBox(ctx, 38, 52, w - 76, h - 66, 14, {
      fill: '#c8b498',
      stroke: PALETTE.ink,
      lineWidth: 2.8,
      watercolorSeed: 632,
      variationHex: '#b59f82',
    });

    // Soft dashed cobblestone hints
    ctx.strokeStyle = rgba(PALETTE.inkSoft, 0.22);
    ctx.lineWidth = 1.6;
    for (let y = 96; y < h - 42; y += 38) {
      drawInkLine(ctx, 64, y, w - 64, y, { width: 1.4, wobble: 1.5, segments: 20, seed: y });
    }
  }

  _paintLamps(ctx, w, h, elapsed) {
    const drawLampPost = (lx, idx) => {
      // Wrought-iron post
      drawInkLine(ctx, lx, h - 38, lx, 86, { width: 9, color: PALETTE.inkSoft, wobble: 0.3 });
      drawInkLine(ctx, lx - 14, h - 38, lx + 14, h - 38, { width: 10, color: PALETTE.inkSoft, wobble: 0.2 });

      const pulse = this.lampsOn ? 0.72 + 0.24 * Math.sin(elapsed * 2.1 + idx) : 0.15;
      if (this.lampsOn) {
        const g = ctx.createRadialGradient(lx, 76, 8, lx, 76, 110);
        g.addColorStop(0, rgba('#ffe28a', 0.75 * pulse));
        g.addColorStop(1, rgba('#ffbe58', 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(lx, 76, 110, 0, Math.PI * 2);
        ctx.fill();
      }

      drawRoundedBox(ctx, lx - 18, 52, 36, 42, 10, {
        fill: this.lampsOn ? '#fae298' : '#b7b0a2',
        stroke: PALETTE.ink,
        lineWidth: 2.5,
      });
    };

    drawLampPost(136, 0);
    drawLampPost(w - 136, 1);
  }

  _paintDish(ctx, w, h) {
    const cx = w / 2;
    const cy = h / 2 + 8;
    // Cream ceramic plate
    ctx.fillStyle = PALETTE.paperLight;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 12, 68, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const dish = DINNER_DISHES[this.dishIndex];
    if (dish.id === 'pizza') {
      // Cute hand-drawn Margherita pizza!
      ctx.fillStyle = '#e5a95e';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 2, 46, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#d95742';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 1, 36, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f8efd6';
      [[-14, 0], [10, -4], [4, 6], [-2, -2]].forEach(([ox, oy]) => {
        ctx.beginPath();
        ctx.arc(cx + ox, cy + oy, 6, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.fillStyle = PALETTE.grassGreen;
      ctx.beginPath();
      ctx.ellipse(cx + 18, cy + 4, 6, 3.5, 0.4, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Cute hand-drawn cozy burger!
      ctx.fillStyle = '#dfaa68';
      ctx.beginPath();
      ctx.roundRect(cx - 28, cy + 2, 56, 14, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#6b3e28';
      ctx.fillRect(cx - 28, cy - 6, 56, 10);
      ctx.strokeRect(cx - 28, cy - 6, 56, 10);
      ctx.fillStyle = '#89ad65';
      ctx.fillRect(cx - 30, cy - 11, 60, 6);
      ctx.fillStyle = '#e5b16c';
      ctx.beginPath();
      ctx.arc(cx, cy - 10, 28, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  _paintSky(ctx, w, h, elapsed, timeSnap) {
    const dusk = timeSnap.warmth;
    let skyHex = lerpColorHex('#4f6286', '#c5d8e8', timeSnap.daylight);
    if (dusk > 0.25) skyHex = lerpColorHex(skyHex, '#e8a888', dusk * 0.65);
    ctx.fillStyle = skyHex;
    ctx.fillRect(0, 0, w, h);

    const nightAlpha = Math.max(0, 1 - timeSnap.daylight * 1.15);
    if (nightAlpha > 0.05) {
      ctx.save();
      ctx.globalAlpha = nightAlpha;
      const { x: mx, y: my } = getMoonArcPos(timeSnap.hour, w, h, 0.44, 0.24);
      drawSketchMoon(ctx, mx, my, 34, { angle: -0.45 });
      const tw = 0.88 + Math.sin(elapsed * 2.2) * 0.12;
      drawSketchStar(ctx, w * 0.72, h * 0.24, 18 * tw, { seed: 23 });
      drawSketchStar(ctx, w * 0.52, h * 0.16, 9, { seed: 11, lineWidth: 1.5 });
      drawSketchStar(ctx, w * 0.84, h * 0.36, 8, { seed: 19, lineWidth: 1.4 });
      ctx.restore();
    }

    // Multi-burst watercolor fireworks show!
    for (const fw of this.fireworks) {
      const fx = fw.x * w;
      const fy = fw.y * h;
      const p = fw.progress;
      const alpha = Math.max(0, 1 - Math.pow(p, 1.35));
      ctx.save();
      ctx.globalAlpha = alpha;

      // Soft warm watercolor halo behind each burst
      const halo = ctx.createRadialGradient(fx, fy, 4, fx, fy, 48 + p * 75);
      halo.addColorStop(0, rgba(fw.color, 0.55));
      halo.addColorStop(1, rgba(fw.color, 0));
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(fx, fy, 48 + p * 75, 0, Math.PI * 2);
      ctx.fill();

      // Radiating hand-drawn streaks + glowing spark dots
      ctx.strokeStyle = fw.color;
      ctx.lineWidth = 4.2;
      ctx.lineCap = 'round';
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2 + fw.rot;
        const r1 = 12 + p * 28;
        const r2 = 28 + p * 92;
        ctx.beginPath();
        ctx.moveTo(fx + Math.cos(a) * r1, fy + Math.sin(a) * r1);
        ctx.lineTo(fx + Math.cos(a) * r2, fy + Math.sin(a) * r2);
        ctx.stroke();

        ctx.fillStyle = '#fff9df';
        ctx.beginPath();
        ctx.arc(fx + Math.cos(a) * (r2 + 6), fy + Math.sin(a) * (r2 + 6), 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  _spawnFireworkBurst() {
    const palette = ['#ffd95e', '#f27970', '#8ac4f0', '#cfa0e8', '#f5a962'];
    this.fireworks.push({
      x: 0.18 + Math.random() * 0.64,
      y: 0.16 + Math.random() * 0.24,
      progress: 0,
      rot: Math.random() * Math.PI,
      color: palette[Math.floor(Math.random() * palette.length)],
    });
  }

  handleInteractableClick(obj) {
    if (obj.userData.interactableType === 'city-lamps') {
      this.lampsOn = !this.lampsOn;
      this.ctx.audio.playClickSoft();
      return this.lampsOn ? 'Lampioni accesi' : 'Lampioni spenti';
    }
    return null;
  }

  mount(season) {
    super.mount(season);
    this.fireworks = [];
    this._showTimer = 11.0; // Start a lovely fireworks welcome show!
    this._spawnCooldown = 0.05;
    this.ctx.effects.configureAmbient('firefly', 10, { width: 14, height: 7 });
    this.ctx.bus.emit('city:fireworks', { label: 'Fuochi d’artificio! 🎆 Stella & Luna li guardano insieme' });
  }

  update(dt, elapsed, timeSnap) {
    // Advance active bursts
    for (let i = this.fireworks.length - 1; i >= 0; i--) {
      this.fireworks[i].progress += dt * 0.58;
      if (this.fireworks[i].progress >= 1) {
        this.fireworks.splice(i, 1);
      }
    }

    // Drive continuous festive shows (both dusk/night & when triggered!)
    if (this._showTimer > 0) {
      this._showTimer -= dt;
      this._spawnCooldown -= dt;
      if (this._spawnCooldown <= 0) {
        this._spawnFireworkBurst();
        this._spawnCooldown = 0.65 + Math.random() * 0.55;
      }
    } else {
      this._nextShowTimer -= dt;
      if (this._nextShowTimer <= 0 && timeSnap.daylight < 0.85) {
        this._showTimer = 10.5;
        this._spawnCooldown = 0;
        this._nextShowTimer = 14 + Math.random() * 10;
        this.ctx.bus.emit('city:fireworks', { label: 'Fuochi d’artificio! 🎆 Stella & Luna li guardano insieme' });
      }
    }

    updateCanvasPlane(this._skyMesh, (ctx, w, h) => this._paintSky(ctx, w, h, elapsed, timeSnap));
    updateCanvasPlane(this._riverMesh, (ctx, w, h) => this._paintRiver(ctx, w, h, elapsed, timeSnap));
    updateCanvasPlane(this._lampsMesh, (ctx, w, h) => this._paintLamps(ctx, w, h, elapsed));
    this.ctx.engine.setAmbientWash('#1e2840', (1 - timeSnap.daylight) * 0.18);
  }
}
