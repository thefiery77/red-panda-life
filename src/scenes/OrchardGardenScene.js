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
  seededRandom,
  traceOrganicBlob,
} from '../art/watercolor.js';
import { createCanvasPlane, updateCanvasPlane } from '../art/textureFactory.js';

/**
 * Hand-drawn watercolor Orchard Garden scene ("Giardino con frutteto").
 * Features apple, pear & peach/persimmon trees with clickable ripe fruit,
 * a wooden garden bench, wicker fruit basket, watering can, winding path,
 * wildflowers, and live day/night watercolor sky.
 */
export class OrchardGardenScene extends BaseScene {
  constructor(ctx) {
    super('orchard-garden', ctx);
    this.anchors = {
      left: { x: -2.25, y: -2.05 },
      right: { x: 2.35, y: -2.05 },
      centerLeft: { x: -0.9, y: -1.8 },
      centerRight: { x: 0.9, y: -1.8 },
      benchLeft: { x: -0.55, y: -1.55 },
      benchRight: { x: 0.55, y: -1.55 },
      treeApple: { x: -4.15, y: -1.9 },
      treePear: { x: 3.9, y: -1.9 },
      snackSpot: { x: -0.2, y: -2.05 },
      napSpot: { x: 0.0, y: -1.55 },
      stargazeLeft: { x: -0.8, y: -1.6 },
      stargazeRight: { x: 0.8, y: -1.6 },
    };
    this.bounds = { minX: -5.0, maxX: 5.0, minY: -2.4, maxY: -1.2 };

    this._lastSkyKey = '';
    this._treeShake = { apple: 0, pear: 0, peach: 0 };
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
      { z: -7, transparent: false }
    );
    this.group.add(bgPaper);

    // 1. Painterly rectangular watercolor sky wash
    this._skyMesh = createCanvasPlane(1024, 512, 14.0, 7.2, () => {}, { z: -4.8 });
    this._skyMesh.position.y = 0.7;
    this.group.add(this._skyMesh);

    // 2. Live sun / crescent moon / stars / clouds
    this._celestialMesh = createCanvasPlane(1024, 512, 13.4, 6.8, () => {}, { z: -3.2 });
    this._celestialMesh.position.y = 0.85;
    this.group.add(this._celestialMesh);

    // 3. Soft meadow hill, winding sandstone path, wooden fence, wildflowers
    this._groundMesh = createCanvasPlane(1280, 520, 15.2, 5.4, () => {}, { z: -2.0 });
    this._groundMesh.position.y = -2.0;
    this.group.add(this._groundMesh);

    // 4. Three clickable orchard fruit trees
    this._appleTree = createCanvasPlane(380, 440, 3.8, 4.4, () => {}, { z: -1.2 });
    this._appleTree.position.set(-4.35, -0.05, -1.2);
    this._appleTree.userData.interactableType = 'tree-apple';
    this.group.add(this._appleTree);
    this.interactables.push(this._appleTree);

    this._peachTree = createCanvasPlane(340, 400, 3.4, 4.0, () => {}, { z: -1.5 });
    this._peachTree.position.set(-1.75, 0.25, -1.5);
    this._peachTree.userData.interactableType = 'tree-peach';
    this.group.add(this._peachTree);
    this.interactables.push(this._peachTree);

    this._pearTree = createCanvasPlane(380, 440, 3.8, 4.4, () => {}, { z: -1.2 });
    this._pearTree.position.set(4.15, -0.02, -1.2);
    this._pearTree.userData.interactableType = 'tree-pear';
    this.group.add(this._pearTree);
    this.interactables.push(this._pearTree);

    // 5. Wooden garden bench & wicker fruit basket
    const benchMesh = createCanvasPlane(
      420,
      200,
      3.5,
      1.7,
      (ctx, w, h) => this._paintBenchAndBasket(ctx, w, h),
      { z: -0.6 }
    );
    benchMesh.position.set(0.35, -1.35, -0.6);
    this.group.add(benchMesh);
  }

  _paintSkyWash(ctx, w, h, skyHex, duskWarmth) {
    const rand = seededRandom(409);
    ctx.save();
    ctx.beginPath();
    const padX = 52;
    const padY = 30;
    ctx.moveTo(padX, padY);
    for (let x = padX; x <= w - padX; x += 64) {
      ctx.lineTo(x, padY + (rand() - 0.5) * 16);
    }
    for (let y = padY; y <= h - padY; y += 48) {
      ctx.lineTo(w - padX + (rand() - 0.5) * 24, y);
    }
    for (let x = w - padX; x >= padX; x -= 64) {
      ctx.lineTo(x, h - padY + (rand() - 0.5) * 14);
    }
    for (let y = h - padY; y >= padY; y -= 48) {
      ctx.lineTo(padX + (rand() - 0.5) * 22, y);
    }
    ctx.closePath();
    fillWatercolor(ctx, padX, padY, w - padX * 2, h - padY * 2, skyHex, {
      alpha: 0.8,
      blooms: 12,
      seed: 409,
      variationHex: duskWarmth > 0.2 ? '#f0c29e' : PALETTE.paperLight,
      edgeBleed: false,
    });
    ctx.restore();
  }

  _paintCelestial(ctx, w, h, timeSnap, elapsed) {
    const daylight = timeSnap.daylight;
    const hour = timeSnap.hour;

    if (daylight > 0.45) {
      const sunAlpha = Math.min(1, (daylight - 0.45) / 0.35);
      const sunT = Math.max(0, Math.min(1, (hour - 6) / 13));
      const sx = w * (0.22 + sunT * 0.56);
      const sy = h * (0.5 - Math.sin(sunT * Math.PI) * 0.32);
      ctx.save();
      ctx.globalAlpha = sunAlpha * 0.92;
      const g = ctx.createRadialGradient(sx, sy, 10, sx, sy, 84);
      g.addColorStop(0, 'rgba(248, 224, 130, 0.9)');
      g.addColorStop(0.55, 'rgba(248, 214, 128, 0.32)');
      g.addColorStop(1, 'rgba(248, 214, 128, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(sx, sy, 84, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f6d872';
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2.4;
      traceOrganicBlob(ctx, sx, sy, 32, 32, { points: 14, wobble: 0.04, seed: 15 });
      ctx.fill();
      ctx.stroke();

      // Gentle drifting clouds
      ctx.fillStyle = rgba(PALETTE.paperLight, 0.72);
      const drift = (elapsed * 3.5) % (w + 200);
      const cloud = (cx, cy, s) => {
        ctx.beginPath();
        ctx.ellipse(cx, cy, 48 * s, 18 * s, 0, 0, Math.PI * 2);
        ctx.ellipse(cx - 24 * s, cy + 4 * s, 28 * s, 14 * s, 0, 0, Math.PI * 2);
        ctx.ellipse(cx + 24 * s, cy + 4 * s, 30 * s, 14 * s, 0, 0, Math.PI * 2);
        ctx.fill();
      };
      cloud(((160 + drift) % (w + 180)) - 90, 118, 1.0);
      cloud(((680 + drift * 0.65) % (w + 180)) - 90, 152, 0.85);
      ctx.restore();
    }

    const nightAlpha = Math.max(0, Math.min(1, (0.55 - daylight) / 0.35));
    if (nightAlpha > 0.05) {
      ctx.save();
      ctx.globalAlpha = nightAlpha;
      const { x: mx, y: my } = getMoonArcPos(hour, w, h);
      const mg = ctx.createRadialGradient(mx, my, 12, mx, my, 92);
      mg.addColorStop(0, 'rgba(255, 244, 178, 0.78)');
      mg.addColorStop(0.5, 'rgba(248, 228, 130, 0.28)');
      mg.addColorStop(1, 'rgba(248, 228, 130, 0)');
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(mx, my, 92, 0, Math.PI * 2);
      ctx.fill();
      drawSketchMoon(ctx, mx, my, 40, { fill: '#ffea80', angle: -0.45 });

      const stx = w * 0.38;
      const sty = h * 0.3;
      const sg = ctx.createRadialGradient(stx, sty, 6, stx, sty, 52);
      sg.addColorStop(0, 'rgba(255, 242, 165, 0.6)');
      sg.addColorStop(1, 'rgba(255, 242, 165, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(stx, sty, 52, 0, Math.PI * 2);
      ctx.fill();
      drawSketchStar(ctx, stx, sty, 32, { fill: '#ffeb82', seed: 23, lineWidth: 2.5 });
      drawSketchStar(ctx, w * 0.52, h * 0.18, 11, { fill: '#ffea80', seed: 11, lineWidth: 1.6 });
      drawSketchStar(ctx, w * 0.78, h * 0.38, 10, { fill: '#ffea80', seed: 19, lineWidth: 1.6 });
      ctx.restore();
    }
  }

  _paintGround() {
    const s = this.season;
    const isWinter = s.id === 'winter' || s.id === 'december-christmas';
    const grassMain = isWinter ? '#dfe4e2' : s.id === 'autumn' ? '#c59d5e' : '#8fb169';
    const grassLight = isWinter ? '#f5f6f4' : s.id === 'autumn' ? '#dfc185' : '#b7ce94';

    updateCanvasPlane(this._groundMesh, (ctx, w, h) => {
      // Soft meadow hill wash
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(40, 210);
      ctx.quadraticCurveTo(w * 0.28, 155, w * 0.55, 178);
      ctx.quadraticCurveTo(w * 0.82, 158, w - 40, 212);
      ctx.quadraticCurveTo(w * 0.86, 400, w * 0.5, 392);
      ctx.quadraticCurveTo(w * 0.14, 405, 40, 210);
      ctx.closePath();
      fillWatercolor(ctx, 30, 140, w - 60, 270, grassMain, {
        alpha: 0.84,
        blooms: 12,
        seed: 707,
        variationHex: grassLight,
        edgeBleed: false,
      });
      ctx.restore();

      // Cute low wooden garden fence across the back ridge
      ctx.save();
      ctx.strokeStyle = PALETTE.woodDark;
      ctx.fillStyle = PALETTE.woodLight;
      ctx.lineWidth = 2.0;
      for (let x = 130; x < w - 130; x += 58) {
        drawRoundedBox(ctx, x, 148, 12, 46, 3, { fill: PALETTE.woodLight, stroke: PALETTE.ink, lineWidth: 1.8 });
      }
      drawInkLine(ctx, 118, 160, w - 118, 158, { width: 5, color: PALETTE.woodLight, wobble: 1.4, seed: 3 });
      drawInkLine(ctx, 118, 178, w - 118, 176, { width: 5, color: PALETTE.woodLight, wobble: 1.4, seed: 4 });
      drawInkLine(ctx, 118, 160, w - 118, 158, { width: 1.8, color: PALETTE.ink, wobble: 1.4, seed: 3 });
      ctx.restore();

      // Winding cream-sandstone garden path
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(w * 0.42, 186);
      ctx.quadraticCurveTo(w * 0.56, 250, w * 0.45, 330);
      ctx.quadraticCurveTo(w * 0.36, 370, w * 0.38, 395);
      ctx.lineTo(w * 0.58, 395);
      ctx.quadraticCurveTo(w * 0.56, 355, w * 0.61, 315);
      ctx.quadraticCurveTo(w * 0.66, 250, w * 0.52, 186);
      ctx.closePath();
      fillWatercolor(ctx, w * 0.35, 180, 360, 220, '#e8d7ba', {
        alpha: 0.78,
        blooms: 6,
        seed: 712,
        variationHex: '#f5ecda',
        edgeBleed: false,
      });
      ctx.restore();

      // Thin ink horizon line
      drawInkLine(ctx, 64, 196, w - 64, 194, { width: 2.2, wobble: 2.6, segments: 24, seed: 70 });

      // Wildflowers & tufts
      const colors = s.flowerColors?.length ? s.flowerColors : [PALETTE.flowerPink, PALETTE.flowerBlue];
      const spots = [
        { x: 180, y: 270, sz: 12 },
        { x: 265, y: 318, sz: 10 },
        { x: 370, y: 256, sz: 11 },
        { x: 870, y: 260, sz: 11 },
        { x: 960, y: 314, sz: 13 },
        { x: 1090, y: 278, sz: 10 },
      ];
      spots.forEach((fp, i) => {
        drawSketchFlower(ctx, fp.x, fp.y, fp.sz, colors[i % colors.length], { stemHeight: 20, seed: i * 19 + 5 });
      });
    });
  }

  _paintTree(ctx, w, h, kind, elapsed) {
    const s = this.season;
    const isAutumn = s.id === 'autumn';
    const isSpring = s.id === 'spring';
    const isWinter = s.id === 'winter' || s.id === 'december-christmas';

    const foliageMain = isWinter
      ? '#c8d6cf'
      : isAutumn
        ? kind === 'peach' ? '#d98a4a' : '#c97938'
        : isSpring && kind === 'peach'
          ? '#ebb3bc'
          : '#6a965a';
    const foliageLight = isWinter
      ? '#eef3f0'
      : isAutumn
        ? '#ebc06e'
        : isSpring && kind === 'peach'
          ? '#f8d7dc'
          : '#98ba78';

    const fruitColor = kind === 'apple' ? '#d65242' : kind === 'pear' ? '#c8cf62' : '#ed9356';
    const shake = this._treeShake[kind] > 0 ? Math.sin(elapsed * 28) * 7 * this._treeShake[kind] : 0;

    ctx.save();
    ctx.translate(w / 2 + shake, 0);

    // Trunk & gentle branches
    ctx.fillStyle = PALETTE.woodWarm;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.moveTo(-24, h - 24);
    ctx.quadraticCurveTo(-18, h - 130, -14, h - 210);
    ctx.lineTo(16, h - 210);
    ctx.quadraticCurveTo(18, h - 130, 28, h - 24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Soft overlapping watercolor canopy puffs
    const puffs = [
      { x: 0, y: 150, rx: 112, ry: 88, seed: 11 },
      { x: -64, y: 185, rx: 72, ry: 60, seed: 12 },
      { x: 66, y: 182, rx: 74, ry: 62, seed: 13 },
      { x: 0, y: 108, rx: 76, ry: 58, seed: 14 },
    ];
    puffs.forEach((p) => {
      traceOrganicBlob(ctx, p.x, p.y, p.rx, p.ry, { points: 16, wobble: 0.08, seed: p.seed });
      fillWatercolor(ctx, p.x - p.rx, p.y - p.ry, p.rx * 2, p.ry * 2, foliageMain, {
        alpha: 0.94,
        blooms: 4,
        seed: p.seed + kind.length * 7,
        variationHex: foliageLight,
        edgeBleed: false,
      });
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2.5;
      ctx.stroke();
    });

    // Ripe hanging fruits (click tree to shake one down!)
    const fruits = [
      { x: -58, y: 168 },
      { x: -16, y: 122 },
      { x: 42, y: 148 },
      { x: 68, y: 196 },
      { x: -24, y: 204 },
      { x: 18, y: 190 },
    ];
    if (!isWinter) {
      fruits.forEach((f, idx) => {
        const sway = Math.sin(elapsed * 1.8 + idx) * 2;
        ctx.save();
        ctx.translate(f.x + sway, f.y);
        ctx.fillStyle = fruitColor;
        ctx.strokeStyle = PALETTE.ink;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        if (kind === 'pear') {
          ctx.ellipse(0, 4, 11, 13, 0, 0, Math.PI * 2);
          ctx.ellipse(0, -5, 7, 8, 0, 0, Math.PI * 2);
        } else {
          ctx.arc(0, 0, 12, 0, Math.PI * 2);
        }
        ctx.fill();
        ctx.stroke();
        // Tiny leaf
        ctx.fillStyle = PALETTE.grassGreen;
        ctx.beginPath();
        ctx.ellipse(6, -12, 6, 3.5, -0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });
    }

    ctx.restore();
  }

  _paintBenchAndBasket(ctx, w, h) {
    // Cozy wooden garden bench
    drawRoundedBox(ctx, 42, 48, 224, 34, 8, { fill: PALETTE.woodLight, stroke: PALETTE.ink, lineWidth: 2.6 });
    drawRoundedBox(ctx, 32, 92, 244, 24, 7, { fill: PALETTE.woodWarm, stroke: PALETTE.ink, lineWidth: 2.6 });
    drawInkLine(ctx, 64, 48, 64, 152, { width: 8, color: PALETTE.woodDark, wobble: 0.4 });
    drawInkLine(ctx, 244, 48, 244, 152, { width: 8, color: PALETTE.woodDark, wobble: 0.4 });

    // Wicker fruit basket beside the bench
    ctx.save();
    ctx.translate(332, 126);
    ctx.fillStyle = '#c99b63';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-38, -14, 76, 46, 12);
    ctx.fill();
    ctx.stroke();
    // Handle
    ctx.beginPath();
    ctx.arc(0, -14, 28, Math.PI, 0);
    ctx.stroke();
    // Little fruits peeking out
    const basketFruits = [
      { x: -16, y: -14, c: '#d65242' },
      { x: 4, y: -18, c: '#ed9356' },
      { x: 18, y: -12, c: '#c8cf62' },
    ];
    basketFruits.forEach((bf) => {
      ctx.fillStyle = bf.c;
      ctx.beginPath();
      ctx.arc(bf.x, bf.y, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
    ctx.restore();
  }

  handleInteractableClick(obj) {
    const type = obj.userData.interactableType;
    if (type === 'tree-apple' || type === 'tree-pear' || type === 'tree-peach') {
      const kind = type.replace('tree-', '');
      this._treeShake[kind] = 1.0;
      const dropX = obj.position.x + (Math.random() - 0.5) * 1.1;
      const dropY = -1.95;
      if (this.ctx.memory) {
        this.ctx.memory.incrementStat('fruitHarvested', 1);
      }
      if (this.ctx.episodic) {
        const fruitIt = kind === 'apple' ? 'mela' : kind === 'pear' ? 'pera' : 'pesca';
        this.ctx.episodic.remember('harvest', `Raccolto una ${fruitIt} nel frutteto 🍎`);
      }
      if (this.ctx.onOrchardFruitDrop) {
        this.ctx.onOrchardFruitDrop(dropX, dropY, kind);
      } else {
        this.ctx.effects.spawnEmote('apple', dropX, dropY + 0.6, { count: 1, scale: 0.5 });
      }
      const label = kind === 'apple' ? 'Una mela fresca!' : kind === 'pear' ? 'Una pera dolce!' : 'Una pesca matura!';
      return label;
    }
    return null;
  }

  mount(season) {
    super.mount(season);
    this._lastSkyKey = '';
    this._paintGround();
    this.ctx.effects.configureAmbient(season.ambientParticle, season.ambientCount || 12, {
      width: 14,
      height: 9,
    });
  }

  update(dt, elapsed, timeSnap) {
    ['apple', 'pear', 'peach'].forEach((k) => {
      if (this._treeShake[k] > 0) this._treeShake[k] = Math.max(0, this._treeShake[k] - dt * 1.6);
    });

    const s = this.season;
    const baseSky = lerpColorHex(s.skyNight, s.skyDay, timeSnap.daylight);
    const skyKey = `${s.id}_${Math.round(timeSnap.daylight * 20)}`;
    if (skyKey !== this._lastSkyKey) {
      this._lastSkyKey = skyKey;
      updateCanvasPlane(this._skyMesh, (ctx, w, h) => this._paintSkyWash(ctx, w, h, baseSky, timeSnap.warmth));
    }

    updateCanvasPlane(this._celestialMesh, (ctx, w, h) => this._paintCelestial(ctx, w, h, timeSnap, elapsed));
    updateCanvasPlane(this._appleTree, (ctx, w, h) => this._paintTree(ctx, w, h, 'apple', elapsed));
    updateCanvasPlane(this._peachTree, (ctx, w, h) => this._paintTree(ctx, w, h, 'peach', elapsed));
    updateCanvasPlane(this._pearTree, (ctx, w, h) => this._paintTree(ctx, w, h, 'pear', elapsed));

    this.ctx.engine.setAmbientWash('#24304a', (1 - timeSnap.daylight) * 0.16);
  }
}
