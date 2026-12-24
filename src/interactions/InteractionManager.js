/**
 * Gentle pointer interaction manager.
 * Supports petting pandas directly, clicking cozy props (TV, tree, lights, fireplace),
 * or using the simple bottom sketchbook tool buttons (bacino, bocconcino, gioca).
 */
export class InteractionManager {
  constructor({ engine, pandas, brain, effects, audio, bus }) {
    this.engine = engine;
    this.pandas = pandas;
    this.brain = brain;
    this.effects = effects;
    this.audio = audio;
    this.bus = bus;
    this.activeScene = null;
    this.activeTool = 'pet'; // 'pet' | 'snack'

    this._onPointerDown = this.handlePointerDown.bind(this);
    this._onPointerMove = this.handlePointerMove.bind(this);
    this.engine.canvas.addEventListener('pointerdown', this._onPointerDown);
    this.engine.canvas.addEventListener('pointermove', this._onPointerMove);
  }

  setScene(scene) {
    this.activeScene = scene;
  }

  setTool(toolId) {
    this.activeTool = toolId;
    this.bus.emit('tool:changed', toolId);
  }

  _collectTargets() {
    const targets = this.pandas.map((p) => p.getHitTarget());
    if (this.activeScene) {
      targets.push(...this.activeScene.getInteractables());
    }
    return targets;
  }

  handlePointerMove(e) {
    const world = this.engine.screenToWorld(e.clientX, e.clientY);
    if (this.brain?.setCursorWorld) {
      this.brain.setCursorWorld(world.x, world.y);
    }
    const hit = this.engine.pick(e.clientX, e.clientY, this._collectTargets());
    this.engine.canvas.style.cursor = hit ? 'pointer' : this.activeTool === 'snack' ? 'crosshair' : 'default';
  }

  handlePointerDown(e) {
    if (this.activeTool === 'snack') {
      const world = this.engine.screenToWorld(e.clientX, e.clientY);
      this.brain.triggerSnackAt(world.x, world.y);
      this.bus.emit('toast', 'Spuntino offerto!');
      return;
    }

    const hit = this.engine.pick(e.clientX, e.clientY, this._collectTargets());
    if (!hit) return;

    const obj = hit.object;
    if (obj.userData.interactableType === 'panda') {
      const panda = this.pandas.find((p) => p.id === obj.userData.pandaId);
      if (panda) {
        const msg = this.brain.reactToPet(panda);
        this.bus.emit('toast', msg);
      }
      return;
    }

    if (this.activeScene) {
      const msg = this.activeScene.handleInteractableClick(obj);
      if (msg) this.bus.emit('toast', msg);
    }
  }

  triggerKiss() {
    this.brain.startActivity('kiss', false);
    this.pandas.forEach((p) => p.triggerBounce(0.75));
    this.audio.playKiss();
    const midX = (this.pandas[0].x + this.pandas[1].x) / 2;
    this.effects.spawnEmote('heart', midX, this.pandas[0].y + 1.1, { count: 4, scale: 0.48 });
    this.bus.emit('toast', 'Un dolce bacino!');
  }

  triggerPlay() {
    this.brain.startActivity('playStretchWave', false);
    this.pandas.forEach((p) => p.triggerBounce(1.0));
    this.audio.playBell();
    const midX = (this.pandas[0].x + this.pandas[1].x) / 2;
    this.effects.spawnEmote('sparkle', midX, this.pandas[0].y + 1.2, { count: 3, scale: 0.48 });
    this.bus.emit('toast', 'Tempo di gioco!');
  }

  triggerCuddle() {
    this.brain.startActivity('cuddle', false);
    this.audio.playPet();
    this.bus.emit('toast', 'Momento coccole');
  }

  dispose() {
    this.engine.canvas.removeEventListener('pointerdown', this._onPointerDown);
    this.engine.canvas.removeEventListener('pointermove', this._onPointerMove);
  }
}
