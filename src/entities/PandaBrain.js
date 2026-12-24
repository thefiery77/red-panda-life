import { computeMood } from './personalities.js';

/**
 * Lightweight Utility AI & independent life controller for Stella (♀) & Luna (♂).
 * - Decays & restores each panda's needs (energy, hunger, affection, fun, comfort)
 * - Chooses activities via personality-weighted utility scores
 * - Supports both shared couple moments (cuddle, kiss, watchMovie, snack) AND
 *   independent hobbies (Luna gaming/drawing/reading, Stella reading/fireplace/napping)
 * - Runs contextual macro-reactions (bedtime yawns, fireplace warmth seeking, fruit rush)
 * - Persists state into MemoryStore every few seconds
 */
export class PandaBrain {
  constructor({ pandas, registry, bus, effects, audio, timeSystem, memory, episodic }) {
    this.pandas = pandas;
    this.registry = registry;
    this.bus = bus;
    this.effects = effects;
    this.audio = audio;
    this.timeSystem = timeSystem;
    this.memory = memory;
    this.episodic = episodic;

    this.scene = null;
    this.season = null;
    this.currentActivity = null;
    this.activitySpec = null;
    this.timer = 0;
    this.emoteTimer = 0;
    this.arrived = false;
    this.yawnTimer = 14;
    this.initiativeTimer = 42;
    this.thoughtTimer = 14;
    this.glanceTimer = 10;
    this.danceTimer = 0;
    this.danceBeat = 0;
    this.cursorWorld = null;
    this.relationshipState = 'cozy'; // 'cozy' (Sintonizzati) | 'playful' (Dispettosi) | 'calm' (Calmi)
    this.relationshipTimer = 68;
    this.goalChain = null; // Multi-step wish: { id, title, steps: [{ room, activity, bubble, duration }], index, timer }
    this.goalCooldown = 125;
    this.chaseState = null; // { remaining, dodgeTimer, roomTimer, bitten }
    this.subState = null;   // Hierarchical sequence: { kind: 'makeup', phase: 'pout'|'apologize'|'kiss', timer }
    this.saveTimer = 0;
    this.uiEmitTimer = 0;

    // Independent hobby state per panda
    this.soloStates = new Map();
    this._syncMoods();
  }

  attachScene(scene, season) {
    this.scene = scene;
    this.season = season;
    this.soloStates.clear();

    // Record room visits & evening dinners in episodic memory
    if (this.episodic) {
      this.episodic.remember('visitRoom', `In ${scene.id}`, { room: scene.id });
      if (['pizzeria', 'burgeria', 'sushi'].includes(scene.id)) {
        const label = scene.id === 'pizzeria' ? 'Cena in Pizzeria 🍕' : scene.id === 'burgeria' ? 'Cena in Hamburgeria 🍔' : 'Cena al Sushi 🍣';
        this.episodic.remember('dinner', label, { venue: scene.id });
      }
    }

    // If it is currently 11:11, immediately enter the special kiss (never overwrite it on room attach!)
    const totalMins = Math.round((((this.timeSystem.hour % 24) + 24) % 24) * 60) % (24 * 60);
    if (Math.floor(totalMins / 60) === 11 && totalMins % 60 === 11) {
      this.startSpecial1111Kiss(true);
      this._emitStatus();
      return;
    }

    if (this.chaseState) {
      // Keep the playful chase going right into the new room!
      this.currentActivity = { id: 'chase-bite', label: 'Stella vuole mordere Luna! 🦷' };
      this.bus.emit('activity:changed', { id: 'chase-bite', label: this.currentActivity.label });
      this.pandas[0].speed = 3.1;
      this.pandas[1].speed = 2.65;
      this._emitStatus();
      return;
    }

    if (scene.id === 'bedroom') {
      this.startActivity('nap', true);
    } else if (scene.id === 'anniversary') {
      this.startActivity('kiss', true);
    } else if (scene.id === 'city') {
      this.startActivity(scene._showTimer > 0 ? 'watchFireworks' : 'cityWalk', true);
    } else if (scene.id === 'pizzeria') {
      this.startActivity('dinnerPizza', true);
    } else if (scene.id === 'burgeria') {
      this.startActivity('dinnerBurger', true);
    } else if (scene.id === 'sushi') {
      this.startActivity('dinnerSushi', true);
    } else if (scene.id === 'kitchen') {
      this.startActivity('cookTogether', true);
    } else if (scene.id === 'onsen' || scene.id === 'veranda') {
      this.startActivity('cuddle', true);
    } else if (season.id === 'december-christmas' && scene.id === 'christmas-house') {
      // Show their distinct cozy personalities right away on Christmas Eve!
      this.startSoloSplit(true);
    } else if (this.timeSystem.getDaylight() < 0.3) {
      this.startActivity('stargaze', true);
    } else {
      this.startActivity('playStretchWave', true);
    }
    this._emitStatus();
  }

  startSoloSplit(instantPlace = false) {
    if (!this.scene) return;
    const stella = this.pandas[0];
    const luna = this.pandas[1];

    // Pick best solo hobby for Stella & Luna based on their current needs & personalities
    const stellaChoice = this._pickSoloActivity(stella);
    const lunaChoice = this._pickSoloActivity(luna);

    this._assignSolo(stella, stellaChoice, instantPlace);
    this._assignSolo(luna, lunaChoice, instantPlace);

    this.currentActivity = { id: 'solo', label: `${stella.name}: ${stellaChoice.label} · ${luna.name}: ${lunaChoice.label}` };
    this.activitySpec = null;
    this.timer = 22 + Math.random() * 14;
    this.bus.emit('activity:changed', { id: 'solo', label: this.currentActivity.label });
  }

  _assignSolo(panda, act, instantPlace = false) {
    const spot = this._getSoloSpotFor(panda, act.id);
    panda.moveTo(spot.x, spot.y);
    panda.currentActivityLabel = act.label;
    this.soloStates.set(panda.id, {
      activity: act,
      arrived: instantPlace,
      emoteTimer: 1.8 + Math.random() * 1.5,
      facing: spot.facing ?? true,
    });
    if (instantPlace) {
      panda.setPosition(spot.x, spot.y, panda.z);
      panda.setPose(act.pose || 'cuddle');
      panda.setFacing(spot.facing ?? true);
    }
    if (act.statKey) {
      this.memory.incrementStat(act.statKey, 1);
    }
    if (this.episodic && act.id === 'listenMusic') {
      this.episodic.remember('music', `${panda.name} ascolta la musica 🎧`);
    } else if (this.episodic && act.id === 'reading') {
      this.episodic.remember('reading', `${panda.name} legge un libro 📖`);
    } else if (this.episodic && act.id === 'gaming') {
      this.episodic.remember('gaming', `${panda.name} gioca ai videogiochi 🎮`);
    }
  }

  _getSoloSpotFor(panda, actId) {
    const s = this.scene;
    if (s.id === 'christmas-house') {
      if (panda.id === 'stella') {
        if (actId === 'reading') return { x: -0.78, y: -0.72, facing: true };
        if (actId === 'fireplaceWarm' || actId === 'nap') return { x: -2.0, y: -1.92, facing: false };
        return { x: -0.72, y: -0.72, facing: true };
      } else {
        if (actId === 'gaming') return { x: 0.42, y: -0.72, facing: true };
        if (actId === 'drawing') return { x: 0.55, y: -2.18, facing: false };
        return { x: 0.45, y: -0.72, facing: false };
      }
    }
    if (s.id === 'bedroom') {
      return panda.id === 'stella'
        ? { ...s.getAnchor('bedLeft'), facing: true }
        : { ...s.getAnchor('bedRight'), facing: false };
    }
    if (panda.id === 'stella') return { ...s.getAnchor('centerLeft'), facing: true };
    return { ...s.getAnchor('centerRight'), facing: false };
  }

  _pickSoloActivity(panda) {
    const p = panda.personality;
    const needs = panda.needs;
    const pool = this.registry
      .listActivities()
      .filter((a) => a.solo && a.sceneTypes.includes(this.scene.id));

    if (pool.length === 0) {
      return { id: 'reading', label: 'Legge un libro', pose: 'reading', emote: 'book', emoteEvery: 4.5, effectDelta: { fun: 10, comfort: 12 } };
    }

    let best = pool[0];
    let bestScore = -Infinity;
    for (const act of pool) {
      const fav = p?.favorites?.[act.id] ?? 1.0;
      let score = fav * 22 + Math.random() * 14;
      if (act.id === 'gaming' && needs.fun < 70) score += (100 - needs.fun) * 0.55;
      if (act.id === 'drawing' && needs.fun < 80) score += (100 - needs.fun) * 0.42;
      if (act.id === 'reading' && needs.comfort < 85) score += (100 - needs.comfort) * 0.35;
      // Stella strongly prefers cozy fireplace warmth & staying near Luna!
      if (panda.id === 'stella' && act.id === 'gaming') score -= 35;
      if (panda.id === 'stella' && needs.energy < 40 && act.id === 'reading') score += 10;
      if (score > bestScore) {
        bestScore = score;
        best = act;
      }
    }
    return best;
  }

  startSpecial1111Kiss(instantPlace = false) {
    if (!this.scene) return;
    this.soloStates.clear();
    this.chaseState = null;
    this.subState = null;
    const a = this.scene.id === 'christmas-house'
      ? this.scene.getAnchor('sofaLeft')
      : this.scene.id === 'bedroom'
        ? this.scene.getAnchor('bedLeft')
        : this.scene.getAnchor('centerLeft');
    const b = this.scene.id === 'christmas-house'
      ? this.scene.getAnchor('sofaRight')
      : this.scene.id === 'bedroom'
        ? this.scene.getAnchor('bedRight')
        : this.scene.getAnchor('centerRight');
    const mid = (a.x + b.x) / 2;
    this.pandas[0].moveTo(mid - 0.5, a.y);
    this.pandas[1].moveTo(mid + 0.5, b.y);
    if (instantPlace) {
      this.pandas[0].setPosition(mid - 0.5, a.y, this.pandas[0].z);
      this.pandas[1].setPosition(mid + 0.5, b.y, this.pandas[1].z);
      this.pandas[0].setPose('kiss');
      this.pandas[1].setPose('kiss');
      this.pandas[0].setFacing(true);
      this.pandas[1].setFacing(false);
    }
    this.pandas.forEach((p) => {
      p.triggerBounce(0.6);
      p.currentActivityLabel = 'Si danno un bacino speciale';
    });

    this.currentActivity = { id: 'special1111', label: 'Si danno un bacino speciale ✨' };
    this.activitySpec = {
      poses: ['kiss', 'kiss'],
      facing: [true, false],
      emote: ['heart', 'star', 'moon'],
      emoteEvery: 1.5,
    };
    this.timer = 65; // Stays active through the whole 11:11 minute until 11:12 ends it!
    this.emoteTimer = 0.2;
    this.arrived = instantPlace;

    this.memory.incrementStat('kisses', 1);
    this.memory.addBond(3);
    this._boostNeeds({ affection: 25, comfort: 16 });
    this.bus.emit('activity:changed', { id: 'special1111', label: this.currentActivity.label });
    this._emitStatus();
  }

  endSpecial1111AndPickNext() {
    if (this.currentActivity?.id !== 'special1111') return;
    const next = this._pickNextBehavior();
    if (next.type === 'solo') this.startSoloSplit(false);
    else this.startActivity(next.id, false);
  }

  startPlayfulChase() {
    if (!this.scene || this.scene.id === 'onsen' || this.scene.id === 'city') return;
    if (this.currentActivity?.id === 'special1111') return;

    const stella = this.pandas[0];
    const luna = this.pandas[1];
    this.soloStates.clear();

    this.chaseState = {
      remaining: 16 + Math.random() * 6,
      dodgeTimer: 0.4,
      roomTimer: 5.5,
      bitten: false,
    };
    stella.speed = 3.1;
    luna.speed = 2.65;
    stella.currentActivityLabel = 'Insegue Luna per morderlo! 🦷';
    luna.currentActivityLabel = 'Scappa da Stella! 💨';

    this.currentActivity = { id: 'chase-bite', label: 'Stella vuole mordere Luna! 🦷' };
    this.effects.spawnThoughtBubble('🦷', stella.x, stella.y + 1.25, 2.8, 0.85);
    this.effects.spawnThoughtBubble('😱', luna.x, luna.y + 1.25, 2.6, 0.85);
    this.audio.playBell();
    this.bus.emit('activity:changed', { id: 'chase-bite', label: this.currentActivity.label });
    this.bus.emit('toast', 'Stella vuole mordere Luna! 🦷');
    this._emitStatus();
  }

  _endPlayfulChase(bitten = false) {
    this.chaseState = null;
    this.pandas[0].speed = 1.6;
    this.pandas[1].speed = 1.6;
    if (bitten) {
      // Record bite in episodic memory & start hierarchical sub-state: pout -> apologize -> make up!
      if (this.episodic) {
        this.episodic.remember('bite', 'Stella ha morso Luna! 🦷');
      }
      this._startMakeUpSequence();
    } else {
      const next = this._pickNextBehavior();
      if (next.type === 'solo') this.startSoloSplit(false);
      else this.startActivity(next.id, false);
    }
  }

  _startMakeUpSequence() {
    const stella = this.pandas[0];
    const luna = this.pandas[1];
    this.soloStates.clear();
    this.subState = { kind: 'makeup', phase: 'pout', timer: 5.5 };
    // Luna turns playfully away sulking!
    luna.setFacing(true);
    luna.moveTo(Math.min(this.scene.bounds.maxX - 0.5, stella.x + 1.45), luna.y);
    luna.setPose('stand');
    luna.currentActivityLabel = 'Fa un po’ il broncio… 😤';
    stella.currentActivityLabel = 'Guarda Luna dispiaciuta…';
    this.currentActivity = { id: 'makeup-pout', label: 'Luna fa un po’ il broncio… 😤' };
    this.effects.spawnThoughtBubble('😤', luna.x, luna.y + 1.25, 3.0, 0.85);
    this.bus.emit('activity:changed', { id: 'makeup-pout', label: this.currentActivity.label });
    this._emitStatus();
  }

  triggerInitiative() {
    if (!this.scene || this.scene.id === 'bedroom' || this.currentActivity?.id === 'special1111') return;
    const stella = this.pandas[0];
    const luna = this.pandas[1];

    // Playful chance Stella suddenly decides to chase and bite Luna! (Higher when Dispettosi!)
    const canChaseHere = ['christmas-house', 'kitchen', 'orchard-garden', 'outdoor'].includes(this.scene.id);
    const chaseChance = this.relationshipState === 'playful' ? 0.55 : this.relationshipState === 'cozy' ? 0.16 : 0.22;
    if (canChaseHere && Math.random() < chaseChance) {
      this.startPlayfulChase();
      return;
    }

    // Only show a drawing in places where drawing actually makes sense!
    const canDrawHere = this.scene.id === 'christmas-house' || this.scene.id === 'outdoor' || this.scene.id === 'orchard-garden';

    if (canDrawHere && Math.random() < 0.5) {
      // Luna proudly shows a drawing to Stella!
      this.soloStates.clear();
      this.currentActivity = { id: 'initiative-draw', label: 'Luna mostra un disegno a Stella ✏️' };
      this.activitySpec = {
        poses: ['cuddle', 'drawing'],
        facing: [true, false],
        emote: 'heart',
        emoteEvery: 2.6,
      };
      const midX = (stella.x + luna.x) / 2;
      const midY = (stella.y + luna.y) / 2;
      luna.moveTo(midX + 0.58, midY);
      stella.moveTo(midX - 0.58, midY);
      this.effects.spawnThoughtBubble('✏️', luna.x, luna.y + 1.25, 3.0);
      setTimeout(() => {
        this.effects.spawnThoughtBubble('❤️', stella.x, stella.y + 1.25, 2.8);
        stella.triggerBounce(0.6);
        this.audio.playPet();
      }, 1300);
      this.timer = 7.5;
      this.arrived = false;
      this._boostNeeds({ fun: 10, affection: 12 });
      this.memory.addBond(1);
      if (this.episodic) this.episodic.remember('showedDrawing', 'Luna ha mostrato un disegno ✏️');
    } else {
      // Stella goes to lean sweetly on Luna!
      this.soloStates.clear();

      this.currentActivity = { id: 'initiative-cuddle', label: 'Stella si appoggia dolce a Luna 🧡' };
      this.activitySpec = {
        poses: ['cuddle', 'cuddle'],
        facing: [true, false],
        emote: 'heart',
        emoteEvery: 2.4,
      };
      luna.moveTo(luna.x, luna.y);
      stella.moveTo(luna.x - 0.54, luna.y);
      this.effects.spawnThoughtBubble('🧡', stella.x, stella.y + 1.25, 3.0);
      setTimeout(() => {
        this.effects.spawnThoughtBubble('💕', luna.x, luna.y + 1.25, 2.8);
        this.audio.playPet();
      }, 1200);
      this.timer = 8.0;
      this.arrived = false;
      this._boostNeeds({ affection: 16, comfort: 12 });
      this.memory.addBond(1);
    }
    this.bus.emit('activity:changed', { id: this.currentActivity.id, label: this.currentActivity.label });
    this._emitStatus();
  }

  _emitThoughtBubbleForNeed() {
    if (!this.scene || this.scene.id === 'bedroom') return;
    const sid = this.scene.id;
    const p = this.pandas[Math.random() < 0.5 ? 0 : 1];
    let icon = null;
    if (sid === 'onsen') icon = Math.random() < 0.5 ? '♨️' : '🧡';
    else if (sid === 'city') icon = Math.random() < 0.5 ? '🎆' : '🌙';
    else if (sid === 'pizzeria') icon = '🍕';
    else if (sid === 'burgeria') icon = '🍔';
    else if (sid === 'sushi') icon = '🍣';
    else if (sid === 'kitchen') icon = Math.random() < 0.5 ? '☕' : '🥧';
    else if (p.needs.hunger < 45) icon = '🍎';
    else if (p.needs.energy < 40) icon = '😴';
    else if (p.needs.affection < 50) icon = '🧡';
    else if (p.id === 'luna' && p.needs.fun < 60 && (sid === 'christmas-house' || sid === 'outdoor' || sid === 'orchard-garden')) {
      icon = Math.random() < 0.5 ? '🎮' : '✏️';
    } else if (p.id === 'stella' && sid === 'christmas-house') {
      icon = Math.random() < 0.5 ? '📖' : '🔥';
    } else {
      icon = '✨';
    }
    if (icon) {
      this.effects.spawnThoughtBubble(icon, p.x, p.y + 1.28, 3.0, 0.8);
    }
  }

  startActivity(id, instantPlace = false) {
    if (!this.scene) return;
    const act = this.registry.getActivity(id);
    if (!act || act.solo) return;

    this.soloStates.clear();
    this.currentActivity = act;
    this.activitySpec = act.setup({ pandas: this.pandas, scene: this.scene, season: this.season });
    const [minD, maxD] = act.duration || [16, 26];
    this.timer = Math.max(16, minD) + Math.random() * Math.max(6, maxD - minD);
    this.emoteTimer = 1.2;
    this.arrived = false;

    this.pandas.forEach((p) => {
      p.currentActivityLabel = act.label;
    });

    if (instantPlace) {
      this.pandas.forEach((p, idx) => {
        p.setPosition(p.targetX, p.targetY, p.z);
        if (this.activitySpec.poses?.[idx]) p.setPose(this.activitySpec.poses[idx]);
        if (this.activitySpec.facing?.[idx] !== undefined) p.setFacing(this.activitySpec.facing[idx]);
      });
      this.arrived = true;
    }

    if (id === 'kiss') {
      this.memory.incrementStat('kisses', 1);
      this.memory.addBond(2);
      this._boostNeeds({ affection: 18, comfort: 10 });
      if (this.episodic) this.episodic.remember('kiss', 'Un dolce bacino 💋');
    } else if (id === 'cuddle' || id === 'groomEachOther') {
      this.memory.addBond(1);
      this._boostNeeds({ affection: 14, comfort: 14 });
    } else if (id === 'danceTogether') {
      this.danceTimer = 0.2;
      this.danceBeat = 0;
      this.memory.addBond(2);
      this._boostNeeds({ fun: 26, affection: 14, energy: -8 });
      if (this.episodic) this.episodic.remember('dance', 'Hanno ballato insieme 💃🕺');
      this.audio.playSparkle();
    } else if (id === 'teaTime') {
      this._boostNeeds({ comfort: 22, affection: 10, hunger: 8 });
      if (this.episodic) this.episodic.remember('tea', 'Tisana calda insieme ☕');
    } else if (id === 'cookTogether') {
      this._boostNeeds({ hunger: 18, fun: 16, affection: 10 });
      if (this.episodic) this.episodic.remember('cook', 'Hanno cucinato insieme 👩‍🍳');
    } else if (id === 'snack') {
      this._boostNeeds({ hunger: 26, comfort: 6 });
      if (this.episodic) this.episodic.remember('snack', 'Spuntino insieme 🍎');
    } else if (id === 'dinnerPizza' || id === 'dinnerBurger' || id === 'dinnerSushi') {
      this._boostNeeds({ hunger: 42, comfort: 12, affection: 8 });
      this.memory.addBond(1);
      if (this.episodic) {
        const venue = id === 'dinnerPizza' ? 'pizzeria' : id === 'dinnerBurger' ? 'burgeria' : 'sushi';
        this.episodic.remember('dinner', act.label, { venue });
      }
    } else if (id === 'nap') {
      this._boostNeeds({ energy: 12, comfort: 10 });
    } else if (id === 'playStretchWave') {
      this._boostNeeds({ fun: 20, affection: 8, energy: -6 });
      if (this.episodic) this.episodic.remember('play', 'Hanno giocato felici ✨');
    }

    this.bus.emit('activity:changed', { id: act.id, label: act.label });
    this._emitStatus();
  }

  _boostNeeds(deltas, targetPanda = null) {
    const list = targetPanda ? [targetPanda] : this.pandas;
    for (const p of list) {
      for (const [k, v] of Object.entries(deltas)) {
        if (p.needs[k] !== undefined) {
          p.needs[k] = Math.max(5, Math.min(100, p.needs[k] + v));
        }
      }
    }
  }

  _pickNextBehavior() {
    if (!this.scene || !this.season) return { type: 'duo', id: 'cuddle' };
    if (this.scene.id === 'bedroom') return { type: 'duo', id: 'nap' };

    const stella = this.pandas[0];
    const luna = this.pandas[1];
    const avgHunger = (stella.needs.hunger + luna.needs.hunger) / 2;
    const avgAffection = (stella.needs.affection + luna.needs.affection) / 2;
    const avgEnergy = (stella.needs.energy + luna.needs.energy) / 2;
    const phase = this.timeSystem.getPhase();

    // Strong Utility triggers — strictly filtered to activities allowed in the current scene!
    const available = this.registry
      .listActivities()
      .filter((a) => !a.solo && a.sceneTypes.includes(this.scene.id));
    const canDo = (id) => available.some((a) => a.id === id);

    if (avgHunger < 34 && canDo('snack')) return { type: 'duo', id: 'snack' };
    if ((avgEnergy < 26 || (phase === 'night' && Math.random() < 0.45)) && canDo('nap')) return { type: 'duo', id: 'nap' };
    if (avgAffection < 38 && (canDo('kiss') || canDo('cuddle'))) {
      return { type: 'duo', id: Math.random() < 0.45 && canDo('kiss') ? 'kiss' : 'cuddle' };
    }

    // Mix independent hobbies (reading, gaming, drawing) only in rooms that support them!
    if (this.scene.id === 'christmas-house' && Math.random() < 0.48 && this.currentActivity?.id !== 'solo') {
      return { type: 'solo' };
    }

    if (available.length === 0) return { type: 'duo', id: 'cuddle' };

    const weights = this.season.activityWeights || {};
    let total = 0;
    const pool = available.map((a) => {
      let w = weights[a.id] ?? 1.0;
      // Blend in both pandas' personality favorites
      w *= ((stella.personality?.favorites?.[a.id] ?? 1) + (luna.personality?.favorites?.[a.id] ?? 1)) / 2;
      if (a.id === this.currentActivity?.id) w *= 0.25;
      if (phase === 'night' && (a.id === 'stargaze' || a.id === 'cuddle' || a.id === 'watchMovie')) w *= 1.5;
      total += w;
      return { id: a.id, weight: w };
    });

    let r = Math.random() * total;
    for (const item of pool) {
      r -= item.weight;
      if (r <= 0) return { type: 'duo', id: item.id };
    }
    return { type: 'duo', id: pool[0].id };
  }

  triggerSnackAt(x, y) {
    if (!this.scene) return;
    const b = this.scene.bounds;
    const tx = Math.max(b.minX, Math.min(b.maxX, x));
    const ty = Math.max(b.minY, Math.min(b.maxY, y));
    this.effects.spawnEmote('apple', tx, ty + 0.25, { count: 1, scale: 0.55, vy: -0.25, life: 1.8 });
    this.audio.playSnack();

    this.soloStates.clear();

    this.currentActivity = { id: 'snack', label: 'Corrono verso lo spuntino!' };
    this.activitySpec = {
      poses: ['eat', 'eat'],
      facing: [true, false],
      emote: 'heart',
      emoteEvery: 2.2,
    };
    this.pandas[0].moveTo(tx - 0.72, ty);
    this.pandas[1].moveTo(tx + 0.72, ty);
    this.pandas.forEach((p) => {
      p.triggerBounce(0.5);
      p.currentActivityLabel = 'Corre verso lo spuntino';
    });
    this._boostNeeds({ hunger: 28, comfort: 8, affection: 4 });
    this.memory.incrementStat('snacks', 1);
    this.memory.addBond(1);

    this.timer = 7.5;
    this.emoteTimer = 1.4;
    this.arrived = false;
    this.bus.emit('activity:changed', { id: 'snack', label: this.currentActivity.label });
    this._emitStatus();
  }

  reactToPet(panda) {
    const isSleeping = panda.currentPose === 'sleep';
    const isCreative = panda.currentPose === 'gaming' || panda.currentPose === 'drawing' || panda.currentPose === 'reading';

    this.memory.incrementStat('pets', 1);
    this.memory.addBond(0.6);

    if (isSleeping) {
      // Soft sleepy purr without startling them awake
      this.audio.playPet();
      this.effects.spawnEmote('heart', panda.x, panda.y + 0.85, { count: 1, scale: 0.36 });
      this.effects.spawnEmote('zzz', panda.x + 0.25, panda.y + 0.95, { count: 1, scale: 0.38 });
      this._boostNeeds({ affection: 8, comfort: 10 }, panda);
      return `${panda.name} fa le fusa nel sonno…`;
    }

    panda.triggerBounce(1.05);
    this.audio.playPet();

    if (isCreative) {
      this.effects.spawnEmote('sparkle', panda.x, panda.y + 1.05, { count: 2, scale: 0.42 });
      this._boostNeeds({ affection: 10, fun: 8 }, panda);
      return `${panda.name} sorride felice!`;
    }

    this.effects.spawnEmote('heart', panda.x, panda.y + 1.05, { count: 2, scale: 0.46 });
    this._boostNeeds({ affection: 14, comfort: 6 }, panda);
    return `${panda.name} è felice!`;
  }

  setCursorWorld(x, y) {
    this.cursorWorld = { x, y };
  }

  getRelationshipLabel() {
    const map = {
      cozy: { icon: '💕', label: 'Sintonizzati' },
      playful: { icon: '🦷', label: 'Dispettosi' },
      calm: { icon: '☕', label: 'Calmi' },
    };
    return map[this.relationshipState] || map.cozy;
  }

  _shiftRelationshipState(next = null) {
    if (next) {
      this.relationshipState = next;
    } else {
      const states = ['cozy', 'playful', 'calm'];
      const pool = states.filter((s) => s !== this.relationshipState);
      this.relationshipState = pool[Math.floor(Math.random() * pool.length)];
    }
    this.relationshipTimer = 36 + Math.random() * 24;
    this._emitStatus();
  }

  startMultiStepGoal() {
    if (this.chaseState || this.subState || this.currentActivity?.id === 'special1111') return;
    if (this.scene?.id === 'bedroom') return;

    const goals = [
      {
        id: 'apple-pie',
        title: 'Voglia di torta di mele 🥧',
        steps: [
          { room: 'orchard-garden', activity: 'snack', bubble: '🍎', duration: 9 },
          { room: 'kitchen', activity: 'cookTogether', bubble: '🥧', duration: 11 },
        ],
      },
      {
        id: 'draw-stars',
        title: 'Disegnare sotto le stelle ⭐',
        steps: [
          { room: 'veranda', activity: 'stargaze', bubble: '⭐', duration: 10 },
          { room: 'outdoor', activity: 'drawing', bubble: '✏️', duration: 10 },
        ],
      },
    ];
    const chosen = goals[Math.floor(Math.random() * goals.length)];
    this.goalChain = { ...chosen, index: 0, timer: chosen.steps[0].duration };
    this._runCurrentGoalStep();
  }

  _runCurrentGoalStep() {
    if (!this.goalChain) return;
    const step = this.goalChain.steps[this.goalChain.index];
    if (!step) {
      this.goalChain = null;
      return;
    }
    this.goalChain.timer = step.duration;
    this.bus.emit('toast', `${this.goalChain.title}`);
    this.effects.spawnThoughtBubble(step.bubble, this.pandas[0].x, this.pandas[0].y + 1.3, 3.0, 0.85);
    if (this.scene?.id !== step.room) {
      this.bus.emit('goal:roomSwitch', { roomId: step.room, activity: step.activity });
    } else if (step.activity === 'drawing') {
      this.startSoloSplit(false);
    } else {
      this.startActivity(step.activity, false);
    }
  }

  _syncMoods() {
    for (const p of this.pandas) {
      p.mood = computeMood(p.needs, p.currentPose === 'sleep', p.gender);
    }
  }

  _emitStatus() {
    this._syncMoods();
    this.bus.emit('memory:updated', {
      bond: Math.round(this.memory.data.bond),
      relationship: this.getRelationshipLabel(),
      stats: { ...this.memory.data.stats },
      episodes: this.episodic ? this.episodic.getRecentList(8) : [],
      pandas: this.pandas.map((p) => ({
        id: p.id,
        name: p.name,
        gender: p.gender,
        needs: { ...p.needs },
        mood: p.mood,
        activity: p.currentActivityLabel,
        traits: p.personality?.traitsLabel || '',
      })),
    });
  }

  update(dt) {
    if (!this.scene || !this.currentActivity) return;
    if (this.scene.id === 'car-ride' || this.currentActivity.id === 'car-ride') return;

    // Gentle real-time need decay + active restoration
    for (const p of this.pandas) {
      const decay = p.personality?.decay || { energy: 0.8, hunger: 0.7, affection: 0.8, fun: 0.8, comfort: 0.8 };
      const sleeping = p.currentPose === 'sleep';
      const byFire = this.scene.id === 'christmas-house' && Math.abs(p.x + 2.0) < 1.5;

      p.needs.hunger = Math.max(5, p.needs.hunger - dt * 0.22 * decay.hunger);
      if (p.currentPose === 'eatPizza' || p.currentPose === 'eatBurger' || p.currentPose === 'eatSushi' || p.currentPose === 'eat') {
        p.needs.hunger = Math.min(100, p.needs.hunger + dt * 3.8);
        p.needs.comfort = Math.min(100, p.needs.comfort + dt * 0.6);
      }
      p.needs.affection = Math.max(5, p.needs.affection - dt * 0.2 * decay.affection);
      p.needs.fun = Math.max(5, p.needs.fun - dt * 0.24 * decay.fun);
      if (sleeping) {
        p.needs.energy = Math.min(100, p.needs.energy + dt * 2.1);
        p.needs.comfort = Math.min(100, p.needs.comfort + dt * 0.9);
      } else {
        p.needs.energy = Math.max(5, p.needs.energy - dt * 0.18 * decay.energy);
      }
      if (byFire) {
        p.needs.comfort = Math.min(100, p.needs.comfort + dt * 0.8);
      }
      if (p.currentPose === 'gaming' || p.currentPose === 'drawing') {
        p.needs.fun = Math.min(100, p.needs.fun + dt * 1.1);
      } else if (p.currentPose === 'reading') {
        p.needs.comfort = Math.min(100, p.needs.comfort + dt * 0.7);
        p.needs.fun = Math.min(100, p.needs.fun + dt * 0.5);
      }

      // Sync to memory object
      this.memory.data.pandas[p.id].needs = { ...p.needs };
    }

    // Contagious mood: when one panda is thriving, a gentle spark of happiness spreads to the other!
    const [stellaP, lunaP] = this.pandas;
    if (stellaP && lunaP) {
      if (stellaP.needs.affection > 80) lunaP.needs.affection = Math.min(100, lunaP.needs.affection + dt * 0.22);
      if (lunaP.needs.affection > 80) stellaP.needs.affection = Math.min(100, stellaP.needs.affection + dt * 0.22);
      if (lunaP.needs.fun > 82) stellaP.needs.fun = Math.min(100, stellaP.needs.fun + dt * 0.18);
      if (stellaP.needs.comfort > 82) lunaP.needs.comfort = Math.min(100, lunaP.needs.comfort + dt * 0.18);
    }

    // Subtle soft body spacing so Stella & Luna never awkwardly overlap on the exact same pixel
    if (stellaP && lunaP && !this.chaseState && this.scene.id !== 'car-ride') {
      const dx = lunaP.x - stellaP.x;
      const dy = lunaP.y - stellaP.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 0.01 && dist < 0.56) {
        const push = (0.56 - dist) * 0.55 * dt;
        const nx = dx / dist;
        stellaP.x -= nx * push;
        lunaP.x += nx * push;
      }
    }

    // Multi-step chained personal wishes (e.g., orchard apples -> kitchen pie!)
    if (this.goalChain) {
      this.goalChain.timer -= dt;
      if (this.goalChain.timer <= 0) {
        this.goalChain.index += 1;
        if (this.goalChain.index >= this.goalChain.steps.length) {
          if (this.episodic) this.episodic.remember('goalDone', this.goalChain.title);
          this.memory.addBond(2);
          this.goalChain = null;
          this.goalCooldown = 68;
        } else {
          this._runCurrentGoalStep();
          return;
        }
      }
    } else if (!this.chaseState && !this.subState && this.scene.id !== 'bedroom') {
      this.goalCooldown -= dt;
      if (this.goalCooldown <= 0) {
        this.goalCooldown = 65 + Math.random() * 25;
        this.startMultiStepGoal();
        return;
      }
    }

    // Slowly cycle couple dynamic (Sintonizzati / Dispettosi / Calmi)
    this.relationshipTimer -= dt;
    if (this.relationshipTimer <= 0) {
      this._shiftRelationshipState();
    }

    // Attention & Gaze System: softly orient idle/seated pandas toward user's cursor when nearby!
    if (this.cursorWorld && !this.chaseState && !this.subState && this.currentActivity?.id !== 'special1111') {
      for (const p of this.pandas) {
        if (p.currentPose === 'sleep' || p.currentPose === 'sitBack' || p.currentPose === 'kiss') continue;
        const moving = Math.hypot(p.targetX - p.x, p.targetY - p.y) > 0.18;
        if (moving) continue;
        const dx = this.cursorWorld.x - p.x;
        const dy = this.cursorWorld.y - p.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 2.2 && Math.abs(dx) > 0.25) {
          p.setFacing(dx > 0);
        }
      }
    }

    // Hierarchical sub-state sequence (e.g. post-bite: pout -> apologize -> makeUp kiss!)
    if (this.subState?.kind === 'makeup') {
      const stella = this.pandas[0];
      const luna = this.pandas[1];
      this.subState.timer -= dt;

      if (this.subState.phase === 'pout' && this.subState.timer <= 0) {
        this.subState.phase = 'apologize';
        this.subState.timer = 4.2;
        stella.moveTo(luna.x - 0.56, luna.y);
        stella.currentActivityLabel = 'Si avvicina per chiedere scusa 🥺';
        this.currentActivity = { id: 'makeup-apologize', label: 'Stella va a fare pace con Luna 🥺' };
        this.effects.spawnThoughtBubble('🥺', stella.x, stella.y + 1.25, 2.8, 0.85);
        this.bus.emit('activity:changed', { id: 'makeup-apologize', label: this.currentActivity.label });
        this._emitStatus();
      } else if (this.subState.phase === 'apologize' && (this.subState.timer <= 0 || Math.hypot(stella.x - luna.x, stella.y - luna.y) < 0.72)) {
        this.subState.phase = 'kiss';
        this.subState.timer = 4.5;
        stella.setFacing(true);
        luna.setFacing(false);
        stella.setPose('kiss');
        luna.setPose('kiss');
        this.audio.playKiss();
        this.effects.spawnThoughtBubble('❤️', (stella.x + luna.x) / 2, stella.y + 1.3, 2.8, 0.85);
        this.effects.spawnEmote('heart', (stella.x + luna.x) / 2, stella.y + 1.0, { count: 4, scale: 0.45 });
        this.memory.incrementStat('kisses', 1);
        this.memory.addBond(2);
        if (this.episodic) this.episodic.remember('makeUp', 'Hanno fatto pace con un bacino 💕');
        this.currentActivity = { id: 'makeup-kiss', label: 'Hanno fatto pace con un bacino! 💕' };
        this.bus.emit('activity:changed', { id: 'makeup-kiss', label: this.currentActivity.label });
        this.bus.emit('toast', 'Hanno fatto pace con un dolce bacino! 💕');
        this._emitStatus();
      } else if (this.subState.phase === 'kiss' && this.subState.timer <= 0) {
        this.subState = null;
        this.startActivity('cuddle', false);
      }
      return;
    }

    // Subtle sub-action glance: occasionally look over at partner during hobbies/meals
    this.glanceTimer -= dt;
    if (this.glanceTimer <= 0 && !this.chaseState && this.scene.id !== 'bedroom') {
      this.glanceTimer = 7.5 + Math.random() * 6;
      if (this.arrived || this.soloStates.size > 0) {
        const p = this.pandas[Math.random() < 0.5 ? 0 : 1];
        const other = p === this.pandas[0] ? this.pandas[1] : this.pandas[0];
        p.setFacing(other.x >= p.x);
      }
    }

    // Active playful chase: Stella tries to bite Luna across the room (and even across rooms of the house!)
    if (this.chaseState) {
      const stella = this.pandas[0];
      const luna = this.pandas[1];
      const b = this.scene.bounds;
      this.chaseState.remaining -= dt;
      this.chaseState.dodgeTimer -= dt;
      this.chaseState.roomTimer -= dt;

      // Luna darts playfully around the room
      if (this.chaseState.dodgeTimer <= 0 || Math.hypot(luna.targetX - luna.x, luna.targetY - luna.y) < 0.35) {
        this.chaseState.dodgeTimer = 1.35 + Math.random() * 0.7;
        const rx = b.minX + 0.5 + Math.random() * Math.max(1, b.maxX - b.minX - 1.0);
        const ry = b.minY + 0.15 + Math.random() * Math.max(0.5, b.maxY - b.minY - 0.3);
        luna.moveTo(rx, ry);
      }

      // Stella chases straight after Luna!
      stella.moveTo(luna.x, luna.y);

      const dist = Math.hypot(stella.x - luna.x, stella.y - luna.y);
      if (dist < 0.72 && !this.chaseState.bitten) {
        if (Math.random() < 0.65 || this.chaseState.remaining < 4) {
          this.chaseState.bitten = true;
          stella.triggerBounce(1.1);
          luna.triggerBounce(1.3);
          this.audio.playSnack();
          this.effects.spawnThoughtBubble('😋', stella.x, stella.y + 1.25, 2.8, 0.85);
          this.effects.spawnThoughtBubble('😆', luna.x, luna.y + 1.25, 2.8, 0.85);
          this.effects.spawnEmote('heart', (stella.x + luna.x) / 2, stella.y + 1.0, { count: 3, scale: 0.45 });
          this.memory.addBond(1);
          this._boostNeeds({ fun: 16, affection: 10 });
          this.bus.emit('toast', 'Gnam! Stella è riuscita a mordere Luna! 🦷🧡');
          this._endPlayfulChase(true);
          return;
        }
      }

      // Cross-room chase between rooms of the house!
      const houseRooms = ['christmas-house', 'kitchen', 'orchard-garden', 'bedroom', 'veranda'];
      if (this.chaseState.roomTimer <= 0 && houseRooms.includes(this.scene.id)) {
        this.chaseState.roomTimer = 6.5;
        const nextOptions = houseRooms.filter((r) => r !== this.scene.id);
        const nextRoom = nextOptions[Math.floor(Math.random() * nextOptions.length)];
        this.bus.emit('chase:roomSwitch', { roomId: nextRoom });
      }

      if (this.chaseState.remaining <= 0) {
        this.bus.emit('toast', 'Luna è riuscito a scappare stavolta! 💨');
        this._endPlayfulChase(false);
      }
      return;
    }

    // If energy drops to minimum, automatically head to the Bedroom to sleep!
    const exhausted = this.pandas.some((p) => p.needs.energy <= 15);
    if (exhausted && this.scene.id !== 'bedroom' && !this.chaseState && this.currentActivity?.id !== 'special1111') {
      const tiredOne = this.pandas.find((p) => p.needs.energy <= 15) || this.pandas[0];
      this.effects.spawnThoughtBubble('😴', tiredOne.x, tiredOne.y + 1.25, 3.0, 0.85);
      this.bus.emit('toast', 'Sono stanchissimi… vanno a dormire nel letto! 🛏️');
      this.bus.emit('energy:goToBed');
      return;
    }

    // Wind-down yawn macro-reaction shortly before bedtime (20:45 - 21:30)
    const h = this.timeSystem.hour;
    if (h >= 20.75 && h < 21.5) {
      this.yawnTimer -= dt;
      if (this.yawnTimer <= 0) {
        this.yawnTimer = 7 + Math.random() * 5;
        const p = this.pandas[0]; // Stella yawns first!
        this.effects.spawnEmote('zzz', p.x + 0.1, p.y + 1.0, { count: 1, scale: 0.4 });
      }
    }

    // Solo independent hobbies update
    if (this.soloStates.size > 0) {
      for (const p of this.pandas) {
        const st = this.soloStates.get(p.id);
        if (!st) continue;
        const near = Math.hypot(p.targetX - p.x, p.targetY - p.y) < 0.12;
        if (near && !st.arrived) {
          st.arrived = true;
          p.setPose(st.activity.pose || 'cuddle');
          p.setFacing(st.facing);
        }
        if (st.arrived && st.activity.emote) {
          st.emoteTimer -= dt;
          if (st.emoteTimer <= 0) {
            st.emoteTimer = st.activity.emoteEvery || 4.2;
            this.effects.spawnEmote(st.activity.emote, p.x, p.y + 1.0, { count: 1, scale: 0.4 });
          }
        }
      }
    } else if (this.activitySpec) {
      // Shared duo activity update
      const allNear = this.pandas.every((p) => Math.hypot(p.targetX - p.x, p.targetY - p.y) < 0.24);
      if (allNear && !this.arrived) {
        this.arrived = true;
        this.pandas.forEach((p, idx) => {
          if (this.activitySpec.poses?.[idx]) p.setPose(this.activitySpec.poses[idx]);
          if (this.activitySpec.facing?.[idx] !== undefined) p.setFacing(this.activitySpec.facing[idx]);
        });
      }
    if (this.arrived && this.currentActivity?.id === 'danceTogether') {
        // Real lively synchronized dance choreography!
        this.danceTimer -= dt;
        if (this.danceTimer <= 0) {
          this.danceTimer = 0.72;
          this.danceBeat += 1;
          const poses = ['armsUp', 'stretch', 'armsUp', 'stand'];
          const p0Pose = poses[this.danceBeat % poses.length];
          const p1Pose = poses[(this.danceBeat + 2) % poses.length];
          this.pandas[0].setPose(p0Pose);
          this.pandas[1].setPose(p1Pose);
          this.pandas[0].setFacing(this.danceBeat % 2 === 0);
          this.pandas[1].setFacing(this.danceBeat % 2 === 1);
          this.pandas[0].triggerBounce(0.75);
          this.pandas[1].triggerBounce(0.75);
          if (this.danceBeat % 2 === 0) {
            const mx = (this.pandas[0].x + this.pandas[1].x) / 2;
            const my = Math.max(this.pandas[0].y, this.pandas[1].y) + 1.05;
            this.effects.spawnEmote(this.danceBeat % 4 === 0 ? 'heart' : 'note', mx, my, { count: 2, scale: 0.44 });
            this.audio.playPet();
          }
        }
      }
    if (this.arrived && this.activitySpec.emote && this.activitySpec.emoteEvery > 0) {
        this.emoteTimer -= dt;
        if (this.emoteTimer <= 0) {
          this.emoteTimer = this.activitySpec.emoteEvery;
          const midX = (this.pandas[0].x + this.pandas[1].x) / 2;
          const midY = Math.max(this.pandas[0].y, this.pandas[1].y) + 0.95;
          if (Array.isArray(this.activitySpec.emote)) {
            this.activitySpec.emote.forEach((em, idx) => {
              const px = idx % 2 === 0 ? this.pandas[0].x : this.pandas[1].x;
              const py = Math.max(this.pandas[0].y, this.pandas[1].y) + 1.0 + (idx * 0.12);
              this.effects.spawnEmote(em, px, py, { count: 2, scale: 0.46, vy: 0.95, life: 2.2 });
            });
          } else {
            this.effects.spawnEmote(this.activitySpec.emote, midX, midY, { count: 1, scale: 0.44 });
          }
        }
      }
    }

    // Mini-dialogue thought bubbles expressing desires
    this.thoughtTimer -= dt;
    if (this.thoughtTimer <= 0) {
      this.thoughtTimer = 9 + Math.random() * 6;
      this._emitThoughtBubbleForNeed();
    }

    // Spontaneous couple initiatives! (Un-hurried cozy pacing)
    this.initiativeTimer -= dt;
    if (this.initiativeTimer <= 0) {
      this.initiativeTimer = 48 + Math.random() * 28;
      if (this.currentActivity?.id !== 'special1111' && this.scene.id !== 'bedroom') {
        this.triggerInitiative();
        return;
      }
    }

    // Periodically persist state & refresh HUD mood bars
    this.uiEmitTimer += dt;
    if (this.uiEmitTimer >= 2.0) {
      this.uiEmitTimer = 0;
      this._emitStatus();
    }
    this.saveTimer += dt;
    if (this.saveTimer >= 6.0) {
      this.saveTimer = 0;
      this.memory.save();
    }

    // Choose next behavior when timer expires
    this.timer -= dt;
    if (this.timer <= 0) {
      const next = this._pickNextBehavior();
      if (next.type === 'solo') this.startSoloSplit(false);
      else this.startActivity(next.id, false);
    }
  }
}
