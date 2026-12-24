import * as THREE from 'three';

/**
 * Helper to turn 2D HTML canvases into crisp Three.js plane meshes for our 2D world.
 */
export function makeCanvasTexture(canvas, opts = {}) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;
  if (opts.wrap) {
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
  }
  texture.needsUpdate = true;
  return texture;
}

export function createSketchPlane(canvas, worldWidth, worldHeight, opts = {}) {
  const { z = 0, opacity = 1, transparent = true } = opts;
  const texture = makeCanvasTexture(canvas, opts);
  const geometry = new THREE.PlaneGeometry(worldWidth, worldHeight);
  const material = new THREE.MeshBasicMaterial({
    map: texture,
    transparent,
    opacity,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.z = z;
  return mesh;
}

export function createCanvasPlane(widthPx, heightPx, worldWidth, worldHeight, drawFn, opts = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = widthPx;
  canvas.height = heightPx;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, widthPx, heightPx);
  const mesh = createSketchPlane(canvas, worldWidth, worldHeight, opts);
  mesh.userData.canvas = canvas;
  mesh.userData.ctx = ctx;
  return mesh;
}

export function updateCanvasPlane(mesh, drawFn) {
  const canvas = mesh.userData.canvas;
  const ctx = mesh.userData.ctx;
  if (!canvas || !ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawFn(ctx, canvas.width, canvas.height);
  mesh.material.map.needsUpdate = true;
}
