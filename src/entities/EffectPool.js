import * as THREE from 'three';
import { PALETTE } from '../art/palette.js';
import { drawSketchMoon, drawSketchStar } from '../art/watercolor.js';
import { makeCanvasTexture } from '../art/textureFactory.js';

/**
 * Lightweight watercolor particle/effect pool for:
 *  - ambient weather (snow, sakura petals, autumn leaves, fireflies)
 *  - interactive emotes (hearts, Zzz, sparkles, music notes, snacks)
 */
function makeEmojiSpriteCanvas(type) {
  const c = document.createElement('canvas');
  c.width = 96;
  c.height = 96;
  const ctx = c.getContext('2d');
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (type === 'heart') {
    ctx.fillStyle = '#e46a64';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(48, 76);
    ctx.bezierCurveTo(16, 52, 12, 22, 34, 20);
    ctx.bezierCurveTo(44, 19, 48, 30, 48, 30);
    ctx.bezierCurveTo(48, 30, 52, 19, 62, 20);
    ctx.bezierCurveTo(84, 22, 80, 52, 48, 76);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (type === 'sparkle') {
    ctx.fillStyle = PALETTE.starYellow;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(48, 14);
    ctx.quadraticCurveTo(52, 44, 82, 48);
    ctx.quadraticCurveTo(52, 52, 48, 82);
    ctx.quadraticCurveTo(44, 52, 14, 48);
    ctx.quadraticCurveTo(44, 44, 48, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (type === 'zzz') {
    ctx.font = 'bold 54px "Caveat", cursive';
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('z', 48, 52);
  } else if (type === 'snow') {
    ctx.fillStyle = '#fffcf5';
    ctx.strokeStyle = 'rgba(130, 145, 165, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(48, 48, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (type === 'petal') {
    ctx.fillStyle = '#f2a9b4';
    ctx.strokeStyle = 'rgba(92, 52, 56, 0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(48, 48, 22, 12, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (type === 'leaf') {
    ctx.fillStyle = '#d46b2f';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(48, 48, 22, 13, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (type === 'firefly') {
    const g = ctx.createRadialGradient(48, 48, 4, 48, 48, 40);
    g.addColorStop(0, 'rgba(255, 236, 130, 0.95)');
    g.addColorStop(0.45, 'rgba(245, 210, 90, 0.45)');
    g.addColorStop(1, 'rgba(245, 210, 90, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 96, 96);
  } else if (type === 'apple') {
    ctx.fillStyle = '#d95747';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(48, 54, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PALETTE.grassGreen;
    ctx.beginPath();
    ctx.ellipse(58, 26, 13, 7, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (type === 'note') {
    ctx.font = 'bold 58px sans-serif';
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('♪', 48, 50);
  } else if (type === 'book') {
    ctx.font = '48px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('📖', 48, 50);
  } else if (type === 'gamepad') {
    ctx.font = '48px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🎮', 48, 50);
  } else if (type === 'pencil') {
    ctx.font = '48px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('✏️', 48, 50);
  } else if (type === 'star') {
    drawSketchStar(ctx, 48, 48, 30, { fill: PALETTE.starYellow, stroke: PALETTE.ink, lineWidth: 3.4, seed: 23 });
  } else if (type === 'moon') {
    drawSketchMoon(ctx, 48, 48, 28, { fill: PALETTE.moonYellow, stroke: PALETTE.ink, lineWidth: 3.4, angle: -0.45 });
  }
  return c;
}

export class EffectPool {
  constructor(parentScene) {
    this.parent = parentScene;
    this.group = new THREE.Group();
    this.group.position.z = 12;
    this.parent.add(this.group);

    this._textures = new Map();
    this._active = [];
    this._ambient = [];
  }

  _getTex(type) {
    if (!this._textures.has(type)) {
      this._textures.set(type, makeCanvasTexture(makeEmojiSpriteCanvas(type)));
    }
    return this._textures.get(type);
  }

  _getBubbleTex(icon) {
    const key = `bubble_${icon}`;
    if (!this._textures.has(key)) {
      const c = document.createElement('canvas');
      c.width = 128;
      c.height = 128;
      const ctx = c.getContext('2d');
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      // Two tiny trailing thought dots
      ctx.fillStyle = PALETTE.paperLight;
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(46, 108, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(56, 94, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Main fluffy hand-drawn cream thought bubble
      ctx.beginPath();
      ctx.roundRect(22, 18, 84, 66, 30);
      ctx.fill();
      ctx.stroke();

      // Inner emoji icon
      ctx.font = '40px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(icon, 64, 52);

      this._textures.set(key, makeCanvasTexture(c));
    }
    return this._textures.get(key);
  }

  spawnThoughtBubble(icon, x, y, life = 3.0, scale = 0.85) {
    const mat = new THREE.MeshBasicMaterial({
      map: this._getBubbleTex(icon),
      transparent: true,
      opacity: 1,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(scale, scale), mat);
    mesh.position.set(x, y, 0.3);
    this.group.add(mesh);
    this._active.push({
      mesh,
      vx: 0,
      vy: 0.14,
      age: 0,
      life,
      wobble: Math.random() * Math.PI * 2,
    });
  }

  spawnEmote(type, x, y, opts = {}) {
    const { count = 1, scale = 0.55, vx = 0, vy = 0.9, life = 1.6 } = opts;
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({
        map: this._getTex(type),
        transparent: true,
        opacity: 1,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(scale, scale), mat);
      const spreadX = count > 1 ? (Math.random() - 0.5) * 1.1 : 0;
      const spreadY = count > 1 ? Math.random() * 0.45 : 0;
      mesh.position.set(x + spreadX, y + spreadY, Math.random() * 0.2);
      this.group.add(mesh);
      this._active.push({
        mesh,
        vx: vx + (Math.random() - 0.5) * 0.45,
        vy: vy + Math.random() * 0.35,
        age: 0,
        life: life * (0.85 + Math.random() * 0.3),
        wobble: Math.random() * Math.PI * 2,
      });
    }
  }

  configureAmbient(type, count, bounds = { width: 18, height: 10 }) {
    for (const p of this._ambient) {
      this.group.remove(p.mesh);
      p.mesh.geometry.dispose();
      p.mesh.material.dispose();
    }
    this._ambient = [];
    if (!type || count <= 0) return;

    const tex = this._getTex(type);
    for (let i = 0; i < count; i++) {
      const s = type === 'snow' ? 0.16 + Math.random() * 0.16 : 0.26 + Math.random() * 0.18;
      const mat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity: type === 'firefly' ? 0.75 : 0.85,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(s, s), mat);
      mesh.position.set(
        (Math.random() - 0.5) * bounds.width,
        (Math.random() - 0.5) * bounds.height,
        -1
      );
      this.group.add(mesh);
      this._ambient.push({
        mesh,
        type,
        speedY: type === 'firefly' ? 0 : -(0.55 + Math.random() * 0.65),
        speedX: type === 'firefly' ? (Math.random() - 0.5) * 0.35 : (Math.random() - 0.5) * 0.45,
        phase: Math.random() * Math.PI * 2,
        bounds,
      });
    }
  }

  update(dt, elapsed) {
    // Update burst emotes
    for (let i = this._active.length - 1; i >= 0; i--) {
      const p = this._active[i];
      p.age += dt;
      if (p.age >= p.life) {
        this.group.remove(p.mesh);
        p.mesh.geometry.dispose();
        p.mesh.material.dispose();
        this._active.splice(i, 1);
        continue;
      }
      const k = p.age / p.life;
      p.mesh.position.x += (p.vx + Math.sin(elapsed * 3.5 + p.wobble) * 0.25) * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.material.opacity = k < 0.7 ? 1 : (1 - k) / 0.3;
      const pop = k < 0.18 ? 0.5 + (k / 0.18) * 0.6 : 1.05;
      p.mesh.scale.setScalar(pop);
    }

    // Update ambient seasonal particles
    for (const p of this._ambient) {
      if (p.type === 'firefly') {
        p.mesh.position.x += Math.sin(elapsed * 0.9 + p.phase) * 0.22 * dt;
        p.mesh.position.y += Math.cos(elapsed * 0.75 + p.phase) * 0.16 * dt;
        p.mesh.material.opacity = 0.25 + 0.65 * Math.abs(Math.sin(elapsed * 1.8 + p.phase));
      } else {
        p.mesh.position.x += (p.speedX + Math.sin(elapsed * 1.4 + p.phase) * 0.35) * dt;
        p.mesh.position.y += p.speedY * dt;
        p.mesh.rotation.z += Math.sin(elapsed + p.phase) * dt * 0.6;
        if (p.mesh.position.y < -p.bounds.height * 0.55) {
          p.mesh.position.y = p.bounds.height * 0.55;
          p.mesh.position.x = (Math.random() - 0.5) * p.bounds.width;
        }
      }
    }
  }
}
