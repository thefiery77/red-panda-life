import * as THREE from 'three';

/**
 * Base extensible scene interface.
 * Any new room, garden, or seasonal setting simply extends BaseScene
 * and registers itself in ModuleRegistry.
 */
export class BaseScene {
  constructor(id, ctx) {
    this.id = id;
    this.ctx = ctx; // { engine, bus, effects, audio, timeSystem }
    this.group = new THREE.Group();
    this.interactables = [];
    this.anchors = {};
    this.bounds = { minX: -5.2, maxX: 5.2, minY: -2.6, maxY: -0.7 };
  }

  mount(season) {
    this.season = season;
    this.ctx.engine.scene.add(this.group);
  }

  unmount() {
    this.ctx.engine.scene.remove(this.group);
  }

  getAnchor(name) {
    return this.anchors[name] || { x: 0, y: -1.6 };
  }

  getInteractables() {
    return this.interactables;
  }

  handleInteractableClick(_obj) {
    return null;
  }

  update(_dt, _elapsed, _timeSnap) {}

  dispose() {
    this.unmount();
  }
}
