import * as THREE from 'three';
import { createPaperGrainCanvas } from '../art/watercolor.js';
import { makeCanvasTexture } from '../art/textureFactory.js';

/**
 * Core Three.js 2D Orthographic Engine.
 * Logical world height is fixed at 10 units; width adapts cleanly to viewport aspect ratio.
 */
export class GameEngine {
  constructor(canvas, bus) {
    this.canvas = canvas;
    this.bus = bus;
    this.worldHeightBase = 10;
    this.minWorldWidth = 15.8;
    this.worldHeight = 10;
    this.worldWidth = 17.77;

    this.scene = new THREE.Scene();
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.setClearColor('#f5ebd8', 1);

    const aspect = window.innerWidth / Math.max(1, window.innerHeight);
    this.worldWidth = this.worldHeight * aspect;
    this.camera = new THREE.OrthographicCamera(
      -this.worldWidth / 2,
      this.worldWidth / 2,
      this.worldHeight / 2,
      -this.worldHeight / 2,
      -50,
      50
    );
    this.camera.position.set(0, 0, 10);

    // Subtle full-screen cream watercolor paper texture overlay (multiply-like softness)
    this._paperOverlay = this._createPaperOverlay();
    this.scene.add(this._paperOverlay);

    // Full-screen day/night color wash tint (gentle so watercolor always reads beautifully)
    this._ambientWash = this._createAmbientWash();
    this.scene.add(this._ambientWash);

    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this._updatables = new Set();
    this._raf = null;
    this._lastTime = 0;
    this._elapsed = 0;

    this._onResize = this.handleResize.bind(this);
    window.addEventListener('resize', this._onResize);
    this.handleResize();
  }

  _createPaperOverlay() {
    const paperCanvas = createPaperGrainCanvas(512);
    const tex = makeCanvasTexture(paperCanvas, { wrap: true });
    tex.repeat.set(3, 2);
    const geo = new THREE.PlaneGeometry(40, 22);
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: 0.08,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.z = 25;
    return mesh;
  }

  _createAmbientWash() {
    const geo = new THREE.PlaneGeometry(40, 22);
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#1d2740'),
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.z = 20;
    return mesh;
  }

  setAmbientWash(hex, opacity) {
    this._ambientWash.material.color.set(hex);
    this._ambientWash.material.opacity = opacity;
  }

  addUpdatable(fn) {
    this._updatables.add(fn);
    return () => this._updatables.delete(fn);
  }

  handleResize() {
    const w = window.innerWidth;
    const h = Math.max(1, window.innerHeight);
    this.renderer.setSize(w, h, false);
    const aspect = w / h;
    // Zoom in cleanly on mobile so the room fills edge-to-edge with minimal wasted cream margin!
    const isShortLandscape = h <= 520 && aspect > 1.3;
    const isPortrait = aspect < 1.0;
    const baseH = isShortLandscape ? 8.85 : this.worldHeightBase;
    const minW = isPortrait ? 14.35 : isShortLandscape ? 14.6 : this.minWorldWidth;
    this.worldHeight = Math.max(baseH, minW / aspect);
    this.worldWidth = this.worldHeight * aspect;
    this.camera.left = -this.worldWidth / 2;
    this.camera.right = this.worldWidth / 2;
    this.camera.top = this.worldHeight / 2;
    this.camera.bottom = -this.worldHeight / 2;
    this.camera.updateProjectionMatrix();

    // Update paper texture tiling
    const tex = this._paperOverlay.material.map;
    if (tex) tex.repeat.set(Math.max(2, this.worldWidth / 6), 2);

    this.bus.emit('engine:resize', { width: this.worldWidth, height: this.worldHeight, pxW: w, pxH: h });
  }

  screenToWorld(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const nx = ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    const ny = -((clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
    return new THREE.Vector2(
      nx * (this.worldWidth / 2),
      ny * (this.worldHeight / 2)
    );
  }

  pick(clientX, clientY, targets) {
    const rect = this.canvas.getBoundingClientRect();
    this.pointer.x = ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    this.pointer.y = -((clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(targets, true);
    return hits.length > 0 ? hits[0] : null;
  }

  start() {
    if (this._raf) return;
    this._lastTime = performance.now();
    const tick = (now) => {
      this._raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, Math.max(0.001, (now - this._lastTime) / 1000));
      this._lastTime = now;
      this._elapsed += dt;

      for (const fn of this._updatables) {
        fn(dt, this._elapsed);
      }
      this.renderer.render(this.scene, this.camera);
    };
    this._raf = requestAnimationFrame(tick);
  }

  dispose() {
    if (this._raf) cancelAnimationFrame(this._raf);
    window.removeEventListener('resize', this._onResize);
    this.renderer.dispose();
  }
}
