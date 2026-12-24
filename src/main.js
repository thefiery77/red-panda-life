import './styles/main.css';
import { EventBus } from './core/EventBus.js';
import { ModuleRegistry } from './core/ModuleRegistry.js';
import { TimeSystem } from './core/TimeSystem.js';
import { SeasonSystem } from './core/SeasonSystem.js';
import { CozyAudio } from './core/CozyAudio.js';
import { MemoryStore } from './core/MemoryStore.js';
import { EpisodicMemory } from './core/EpisodicMemory.js';
import { WeatherSystem } from './core/WeatherSystem.js';
import { CalendarEvents } from './core/CalendarEvents.js';
import { GameEngine } from './core/GameEngine.js';
import { PALETTE } from './art/palette.js';
import { createCanvasPlane, updateCanvasPlane } from './art/textureFactory.js';
import { RedPanda } from './entities/RedPanda.js';
import { PERSONALITIES } from './entities/personalities.js';
import { EffectPool } from './entities/EffectPool.js';
import { PandaBrain } from './entities/PandaBrain.js';
import { InteractionManager } from './interactions/InteractionManager.js';
import { registerDefaultSeasons } from './seasons/index.js';
import { registerDefaultActivities } from './activities/index.js';
import { OutdoorScene } from './scenes/OutdoorScene.js';
import { ChristmasHouseScene } from './scenes/ChristmasHouseScene.js';
import { OrchardGardenScene } from './scenes/OrchardGardenScene.js';
import { BedroomScene } from './scenes/BedroomScene.js';
import { KitchenScene } from './scenes/KitchenScene.js';
import { OnsenScene } from './scenes/OnsenScene.js';
import { VerandaScene } from './scenes/VerandaScene.js';
import { CityRiverScene } from './scenes/CityRiverScene.js';
import { RestaurantScene } from './scenes/RestaurantScene.js';
import { CarRideScene } from './scenes/CarRideScene.js';
import { AnniversaryScene } from './scenes/AnniversaryScene.js';
import { Hud } from './ui/Hud.js';

const HOME_SCENES = new Set(['christmas-house', 'kitchen', 'orchard-garden', 'onsen', 'veranda', 'bedroom', 'outdoor', 'anniversary']);
const TOWN_SCENES = new Set(['city', 'pizzeria', 'burgeria', 'sushi']);
const SCENE_LABELS = {
  'christmas-house': 'Casa di Natale',
  kitchen: 'Cucina',
  'orchard-garden': 'Frutteto',
  onsen: 'Onsen',
  veranda: 'Veranda',
  bedroom: 'Camera da letto',
  outdoor: 'Prato',
  city: 'Città',
  pizzeria: 'Pizzeria',
  burgeria: 'Hamburgeria',
  sushi: 'Sushi',
  anniversary: 'Anniversario 💕',
};

function needsCarTrip(fromId, toId) {
  if (!fromId || !toId || fromId === toId || fromId === 'car-ride') return false;
  // Home ↔ Town OR Town ↔ Town always takes a cozy car ride with Luna driving!
  if (TOWN_SCENES.has(fromId) || TOWN_SCENES.has(toId)) return true;
  return !(HOME_SCENES.has(fromId) && HOME_SCENES.has(toId));
}

/**
 * Bootstrapper wiring all modular systems together.
 */
function bootstrap() {
  const canvas = document.getElementById('scene-canvas');
  const hudRoot = document.getElementById('hud-root');

  const bus = new EventBus();
  const registry = new ModuleRegistry();
  const audio = new CozyAudio();
  const memory = new MemoryStore();
  const timeSystem = new TimeSystem(bus);
  const episodic = new EpisodicMemory(memory, timeSystem);
  const engine = new GameEngine(canvas, bus);
  const effects = new EffectPool(engine.scene);

  const minsAway = memory.getElapsedMinutesSinceLastVisit();
  // Gently decay needs if returning after a while (never below cozy floor!)
  if (minsAway > 2) {
    const gentleDrop = Math.min(28, minsAway * 0.25);
    ['stella', 'luna'].forEach((id) => {
      const n = memory.data.pandas[id].needs;
      n.hunger = Math.max(32, n.hunger - gentleDrop * 0.8);
      n.affection = Math.max(38, n.affection - gentleDrop * 0.7);
      n.fun = Math.max(35, n.fun - gentleDrop * 0.6);
    });
  }

  // Register extensible content modules
  registerDefaultSeasons(registry);
  registerDefaultActivities(registry);
  registry.registerScene('outdoor', (ctx) => new OutdoorScene(ctx));
  registry.registerScene('christmas-house', (ctx) => new ChristmasHouseScene(ctx));
  registry.registerScene('orchard-garden', (ctx) => new OrchardGardenScene(ctx));
  registry.registerScene('bedroom', (ctx) => new BedroomScene(ctx));
  registry.registerScene('kitchen', (ctx) => new KitchenScene(ctx));
  registry.registerScene('onsen', (ctx) => new OnsenScene(ctx));
  registry.registerScene('veranda', (ctx) => new VerandaScene(ctx));
  registry.registerScene('city', (ctx) => new CityRiverScene(ctx));
  registry.registerScene('pizzeria', (ctx) => new RestaurantScene(ctx, 'pizzeria'));
  registry.registerScene('burgeria', (ctx) => new RestaurantScene(ctx, 'burgeria'));
  registry.registerScene('sushi', (ctx) => new RestaurantScene(ctx, 'sushi'));
  registry.registerScene('car-ride', (ctx) => new CarRideScene(ctx));
  registry.registerScene('anniversary', (ctx) => new AnniversaryScene(ctx));

  const seasonSystem = new SeasonSystem(bus, registry, timeSystem);
  const weatherSystem = new WeatherSystem(bus, timeSystem, seasonSystem);
  const calendarEvents = new CalendarEvents(bus, timeSystem);

  // Dynamic Weather & Calendar Overlay Layer (rain streaks, morning fog, New Year fireworks)
  const weatherOverlay = createCanvasPlane(1024, 512, 18.0, 10.2, () => {}, { z: 16 });
  engine.scene.add(weatherOverlay);

  // Festive all-day watercolor Birthday Cake shown on Stella's (15 Sep) & Luna's (24 Oct) birthdays!
  const birthdayCakeMesh = createCanvasPlane(280, 260, 2.0, 1.85, () => {}, { z: 4.5 });
  birthdayCakeMesh.position.set(0.0, -2.55, 4.5);
  birthdayCakeMesh.visible = false;
  engine.scene.add(birthdayCakeMesh);

  // Festive all-day Halloween glowing pumpkins shown on Oct 31 across ALL scenes!
  const halloweenPumpkinsMesh = createCanvasPlane(1280, 240, 14.0, 2.6, () => {}, { z: 4.4 });
  halloweenPumpkinsMesh.position.set(0.0, -2.45, 4.4);
  halloweenPumpkinsMesh.visible = false;
  engine.scene.add(halloweenPumpkinsMesh);

  function paintHalloweenPumpkins(ctx, w, h, elapsed) {
    const drawPumpkin = (cx, cy, s, idx) => {
      const flick = 0.72 + Math.sin(elapsed * 8.5 + idx * 2.1) * 0.22;
      // Soft warm candlelight halo
      const g = ctx.createRadialGradient(cx, cy, 8, cx, cy, 82 * s);
      g.addColorStop(0, `rgba(255, 198, 92, ${0.42 * flick})`);
      g.addColorStop(1, 'rgba(255, 152, 52, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, 82 * s, 0, Math.PI * 2);
      ctx.fill();

      // Stem
      ctx.fillStyle = PALETTE.grassDark;
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(cx - 7 * s, cy - 52 * s, 14 * s, 18 * s, 4);
      ctx.fill();
      ctx.stroke();

      // Ribbed watercolor pumpkin body
      ctx.fillStyle = '#e27428';
      ctx.beginPath();
      ctx.ellipse(cx - 18 * s, cy, 24 * s, 34 * s, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 18 * s, cy, 24 * s, 34 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ec8838';
      ctx.beginPath();
      ctx.ellipse(cx, cy, 24 * s, 36 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Cute glowing carved eyes & happy smile
      ctx.fillStyle = `rgba(255, 232, 130, ${0.85 + flick * 0.15})`;
      ctx.beginPath();
      ctx.moveTo(cx - 18 * s, cy - 8 * s);
      ctx.lineTo(cx - 10 * s, cy - 20 * s);
      ctx.lineTo(cx - 2 * s, cy - 8 * s);
      ctx.closePath();
      ctx.moveTo(cx + 2 * s, cy - 8 * s);
      ctx.lineTo(cx + 10 * s, cy - 20 * s);
      ctx.lineTo(cx + 18 * s, cy - 8 * s);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy + 4 * s, 14 * s, 0.15, Math.PI - 0.15);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    };

    drawPumpkin(185, h * 0.62, 1.0, 0);
    drawPumpkin(255, h * 0.69, 0.72, 1);
    drawPumpkin(w - 185, h * 0.62, 1.0, 2);
    drawPumpkin(w - 255, h * 0.69, 0.72, 3);
  }

  function paintBirthdayCake(ctx, w, h, elapsed) {
    const cx = w / 2;
    const baseY = h * 0.78;
    // Cream ceramic cake stand
    ctx.fillStyle = PALETTE.paperLight;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(cx, baseY + 12, 82, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Soft pink-and-cream two-tier birthday cake
    ctx.fillStyle = '#f5d2c8';
    ctx.beginPath();
    ctx.roundRect(cx - 58, baseY - 52, 116, 62, 14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f9efe0';
    ctx.beginPath();
    ctx.roundRect(cx - 60, baseY - 56, 120, 22, 10);
    ctx.fill();
    ctx.stroke();

    // Top smaller tier
    ctx.fillStyle = '#fbe3a4';
    ctx.beginPath();
    ctx.roundRect(cx - 38, baseY - 94, 76, 42, 10);
    ctx.fill();
    ctx.stroke();

    // Cute strawberries
    [-26, 0, 26].forEach((ox) => {
      ctx.fillStyle = '#d95742';
      ctx.beginPath();
      ctx.arc(cx + ox, baseY - 96, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // Three lit flickering birthday candles!
    [-20, 0, 20].forEach((ox, idx) => {
      ctx.fillStyle = idx === 1 ? '#8ab4d1' : '#e69ea4';
      ctx.fillRect(cx + ox - 4, baseY - 134, 8, 36);
      ctx.strokeRect(cx + ox - 4, baseY - 134, 8, 36);
      const flick = Math.sin(elapsed * 10 + idx * 1.7) * 3;
      ctx.fillStyle = '#ffe278';
      ctx.beginPath();
      ctx.ellipse(cx + ox + flick * 0.4, baseY - 146, 6, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = PALETTE.fireOrange;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2.6;
    });
  }

  // Our two adorable red pandas: Stella (♀) & Luna (♂)!
  const stella = new RedPanda({
    id: 'stella',
    name: 'Stella',
    gender: '♀',
    personality: PERSONALITIES.stella,
    needs: { ...memory.data.pandas.stella.needs },
    colors: {
      orange: PALETTE.pandaOrange,
      orangeLight: PALETTE.pandaOrangeLight,
      brown: PALETTE.pandaBrown,
    },
    scarfColor: PALETTE.xmasRed,
    holly: false,
    showScarf: true,
    scale: 1.0,
    x: -0.65,
    y: -1.18,
    z: 2,
  });

  const luna = new RedPanda({
    id: 'luna',
    name: 'Luna',
    gender: '♂',
    personality: PERSONALITIES.luna,
    needs: { ...memory.data.pandas.luna.needs },
    colors: {
      orange: PALETTE.panda2Orange,
      orangeLight: PALETTE.panda2OrangeLight,
      brown: PALETTE.panda2Brown,
    },
    scarfColor: PALETTE.flowerBlue,
    holly: true,
    showScarf: true,
    scale: 0.96,
    x: 0.52,
    y: -1.18,
    z: 2,
  });

  const pandas = [stella, luna];
  pandas.forEach((p) => engine.scene.add(p.group));

  const brain = new PandaBrain({ pandas, registry, bus, effects, audio, timeSystem, memory, episodic });
  const interactions = new InteractionManager({ engine, pandas, brain, effects, audio, bus });

  // Active scene lifecycle with automatic Bedroom at bedtime!
  let roomOverride = 'auto'; // 'auto' | 'christmas-house' | 'orchard-garden' | 'bedroom' | 'outdoor'
  const sceneCtx = {
    engine,
    bus,
    effects,
    audio,
    timeSystem,
    weatherSystem,
    calendarEvents,
    memory,
    episodic,
    onOrchardFruitDrop: (x, y) => brain.triggerSnackAt(x, y),
  };
  const sceneInstances = new Map();
  let activeScene = null;
  let activeSceneId = null;
  let carTrip = null; // { targetId, season, remaining }

  function resolveDesiredSceneId(season) {
    if (roomOverride !== 'auto') return roomOverride;
    const h = timeSystem.hour;
    // Special all-day romantic garden arch scene on April 25 — Anniversary of Stella & Luna!
    if (timeSystem.month === 4 && timeSystem.day === 25 && !timeSystem.isBedtime()) {
      return 'anniversary';
    }
    // Night: sleep peacefully together in the Bedroom
    if (timeSystem.isBedtime()) return 'bedroom';
    // When it rains, Stella & Luna automatically stay indoors warm & cozy!
    if (weatherSystem.isRaining()) {
      return season.id === 'december-christmas' ? 'christmas-house' : 'kitchen';
    }
    // Morning breakfast & Lunch in the long sage-green Kitchen!
    if ((h >= 6.5 && h < 9.5) || (h >= 12.5 && h < 14.5)) {
      return 'kitchen';
    }
    // Late morning / Afternoon: seasonal cozy living room, orchard, or veranda
    if (h >= 9.5 && h < 12.5) {
      return season.id === 'december-christmas' ? 'christmas-house' : 'orchard-garden';
    }
    if (h >= 14.5 && h < 17.5) {
      return season.id === 'summer' ? 'veranda' : season.sceneId;
    }
    // Pre-dinner relaxation: rare steaming Onsen treat (~once a week) in cooler months, Veranda in warmer months
    if (h >= 17.75 && h < 19.0) {
      if (season.id === 'winter' || season.id === 'december-christmas' || season.id === 'autumn') {
        return timeSystem.day % 7 === 0 ? 'onsen' : season.sceneId;
      }
      return 'veranda';
    }
    // Evening dinner & stroll rotation (uses episodic memory so they NEVER repeat last restaurant!)
    if (h >= 19.5 && h < 21.5) {
      const dinnerRotation = ['pizzeria', 'city', 'burgeria', 'sushi', 'kitchen'];
      const filtered = dinnerRotation.filter((v) => !episodic.wasLastDinner(v));
      const pool = filtered.length > 0 ? filtered : dinnerRotation;
      const slot = Math.floor(timeSystem.day % pool.length);
      return pool[slot];
    }
    return season.sceneId;
  }

  function mountSceneDirect(sceneId, season) {
    if (activeScene) activeScene.unmount();

    if (!sceneInstances.has(sceneId)) {
      sceneInstances.set(sceneId, registry.createScene(sceneId, sceneCtx));
    }
    activeScene = sceneInstances.get(sceneId);
    activeSceneId = sceneId;
    activeScene.mount(season);

    if (sceneId === 'car-ride') {
      // Clear any previous activity/sleep/chase while driving!
      brain.soloStates.clear();
      brain.chaseState = null;
      brain.subState = null;
      brain.currentActivity = { id: 'car-ride', label: 'In viaggio in macchina 🚗' };
      brain.activitySpec = null;

      // Keep the REAL Stella & Luna sprites seated awake & smiling inside the front-facing windshield!
      pandas.forEach((p, idx) => {
        p.group.visible = true;
        const pos = idx === 0 ? activeScene.getAnchor('left') : activeScene.getAnchor('right');
        p.setPosition(pos.x, pos.y, 1.5);
        p.setPose('cuddle');
        p.setFacing(idx === 0 ? true : false);
        p.currentActivityLabel = idx === 0 ? 'In viaggio con Luna 🚗' : 'Guida verso la destinazione 🚗';
      });
      bus.emit('activity:changed', { id: 'car-ride', label: `In macchina verso ${SCENE_LABELS[carTrip?.targetId] || 'destinazione'}…` });
      return;
    }

    pandas.forEach((p) => { p.group.visible = true; });
    const inBed = sceneId === 'bedroom';
    const isBday = calendarEvents.isBirthday();
    stella.setAccessory({ showScarf: inBed ? false : season.showScarf, holly: false, partyHat: isBday });
    luna.setAccessory({ showScarf: inBed ? false : season.showScarf, holly: inBed ? false : season.holly, partyHat: isBday });

    interactions.setScene(activeScene);
    brain.attachScene(activeScene, season);
    bus.emit('room:changed', { id: sceneId, override: roomOverride });
  }

  let fadeSwapTimer = null;
  let fadeTargetId = null;
  function transitionToScene(sceneId, season) {
    const fadeEl = document.getElementById('page-fade');
    if (!fadeEl || !activeScene) {
      fadeTargetId = null;
      mountSceneDirect(sceneId, season);
      return;
    }
    // Avoid restarting the timer every frame if we're already fading to this exact scene!
    if (fadeSwapTimer && fadeTargetId === sceneId) return;
    if (fadeSwapTimer) clearTimeout(fadeSwapTimer);
    fadeTargetId = sceneId;
    fadeEl.classList.remove('active', 'playing');
    // Force reflow so the self-completing cream fade animation always restarts & always ends at opacity 0
    void fadeEl.offsetWidth;
    fadeEl.classList.add('playing');
    fadeSwapTimer = setTimeout(() => {
      fadeSwapTimer = null;
      fadeTargetId = null;
      try {
        mountSceneDirect(sceneId, season);
      } catch (err) {
        console.error('Scene mount error:', err);
      }
    }, 260);
  }

  function applySceneForSeason(season, force = false) {
    const desiredId = resolveDesiredSceneId(season);
    if (!force && (activeSceneId === desiredId || carTrip?.targetId === desiredId)) {
      if (activeSceneId !== 'car-ride') {
        const isBday = calendarEvents.isBirthday();
        stella.setAccessory({ showScarf: desiredId === 'bedroom' ? false : season.showScarf, holly: false, partyHat: isBday });
        luna.setAccessory({ showScarf: desiredId === 'bedroom' ? false : season.showScarf, holly: desiredId === 'bedroom' ? false : season.holly, partyHat: isBday });
      }
      return;
    }

    // Play cozy Car Ride transition with Luna driving whenever traveling to/from Town!
    if (needsCarTrip(activeSceneId, desiredId)) {
      carTrip = { targetId: desiredId, season, remaining: 4.0 };
      if (!sceneInstances.has('car-ride')) {
        sceneInstances.set('car-ride', registry.createScene('car-ride', sceneCtx));
      }
      sceneInstances.get('car-ride').setDestinationLabel(SCENE_LABELS[desiredId] || desiredId);
      episodic.remember('carRide', `In macchina verso ${SCENE_LABELS[desiredId] || desiredId} 🚗`);
      audio.playClickSoft();
      transitionToScene('car-ride', season);
      return;
    }

    carTrip = null;
    transitionToScene(desiredId, season);
  }

  function setRoomOverride(nextRoom) {
    roomOverride = nextRoom;
    // If user switches to Auto (or another room) while mid-car-ride, cancel the old trip cleanly!
    const desiredId = resolveDesiredSceneId(seasonSystem.getCurrent());
    if (carTrip && carTrip.targetId !== desiredId) {
      carTrip = null;
    }
    applySceneForSeason(seasonSystem.getCurrent(), true);
  }

  const hud = new Hud(hudRoot, {
    bus,
    seasonSystem,
    timeSystem,
    weatherSystem,
    calendarEvents,
    interactions,
    audio,
    setRoomOverride,
  });

  // React to dynamic weather (soft rain sound + auto-shelter!)
  bus.on('weather:changed', ({ current }) => {
    if (current === 'rain') {
      audio.startRain();
      episodic.remember('weather', 'Pioggia leggera: al caldo in casa 🌧️');
    } else {
      audio.stopRain();
    }
    if (roomOverride === 'auto') applySceneForSeason(seasonSystem.getCurrent(), false);
  });

  // React to special daily/monthly/calendar events!
  bus.on('event:1111:start', ({ label }) => {
    brain.startSpecial1111Kiss();
    episodic.remember('special1111', 'Bacino speciale delle 11:11 ✨');
    audio.playKiss();
    audio.playSparkle();
    bus.emit('toast', label);
  });

  bus.on('event:1111:end', () => {
    brain.endSpecial1111AndPickNext();
  });

  // When fireworks burst over the river in the City, Stella & Luna turn around to watch!
  bus.on('city:fireworks', ({ label }) => {
    brain.startActivity('watchFireworks', false);
    episodic.remember('watchFireworks', 'Fuochi d’artificio in città 🎆');
    audio.playSparkle();
    bus.emit('toast', label);
  });

  // Cross-room chase when Stella tries to bite Luna!
  bus.on('chase:roomSwitch', ({ roomId }) => {
    transitionToScene(roomId, seasonSystem.getCurrent());
  });

  // Multi-step chained personal wish room transitions!
  bus.on('goal:roomSwitch', ({ roomId }) => {
    if (roomOverride === 'auto') {
      transitionToScene(roomId, seasonSystem.getCurrent());
    }
  });

  // When energy hits minimum, automatically go sleep in the Bedroom!
  bus.on('energy:goToBed', () => {
    if (activeSceneId !== 'bedroom' && activeSceneId !== 'car-ride') {
      if (needsCarTrip(activeSceneId, 'bedroom')) {
        carTrip = { targetId: 'bedroom', season: seasonSystem.getCurrent(), remaining: 4.0 };
        if (!sceneInstances.has('car-ride')) {
          sceneInstances.set('car-ride', registry.createScene('car-ride', sceneCtx));
        }
        sceneInstances.get('car-ride').setDestinationLabel('Camera da letto');
        transitionToScene('car-ride', seasonSystem.getCurrent());
      } else {
        transitionToScene('bedroom', seasonSystem.getCurrent());
      }
    }
  });

  bus.on('event:monthlyGift', ({ label }) => {
    memory.addBond(5);
    episodic.remember('mesiversario', 'Buon mesiversario del 25 🎁💕');
    brain.startActivity('kiss', false);
    audio.playKiss();
    audio.playSparkle();
    effects.spawnEmote('heart', (stella.x + luna.x) / 2, stella.y + 1.05, { count: 6, scale: 0.46 });
    effects.spawnEmote('sparkle', (stella.x + luna.x) / 2, stella.y + 1.25, { count: 6, scale: 0.46 });
    bus.emit('toast', label);
  });

  bus.on('event:specialDay', (ev) => {
    setTimeout(() => {
      bus.emit('toast', `Oggi: ${ev.label}`);
      episodic.remember('specialDay', ev.label);
      const mx = (stella.x + luna.x) / 2;
      const my = Math.max(stella.y, luna.y) + 1.1;
      if (ev.id === 'anniversary' || ev.id === 'christmas') {
        brain.startActivity('kiss', false);
        memory.addBond(10);
        audio.playKiss();
        audio.playBell();
        effects.spawnEmote('heart', mx, my, { count: 8, scale: 0.5, vy: 1.0, life: 2.4 });
        effects.spawnEmote('star', mx, my + 0.2, { count: 7, scale: 0.48, vy: 1.1, life: 2.4 });
        effects.spawnEmote(ev.id === 'christmas' ? 'sparkle' : 'moon', mx, my + 0.25, { count: 6, scale: 0.48, vy: 0.9, life: 2.5 });
      } else if (ev.id === 'stella-birthday' || ev.id === 'luna-birthday') {
        brain.startActivity('playStretchWave', false);
        memory.addBond(6);
        audio.playBell();
        effects.spawnEmote('star', mx, my, { count: 7, scale: 0.48, vy: 1.0, life: 2.4 });
        effects.spawnEmote('heart', mx, my + 0.15, { count: 6, scale: 0.46, vy: 0.9, life: 2.3 });
      } else if (ev.id === 'halloween') {
        brain.startActivity('danceTogether', false);
        memory.addBond(8);
        audio.playBell();
        effects.spawnEmote('sparkle', mx, my, { count: 7, scale: 0.48, vy: 1.0, life: 2.4 });
        effects.spawnEmote('star', mx, my + 0.18, { count: 6, scale: 0.46, vy: 1.1, life: 2.4 });
        effects.spawnEmote('moon', mx, my + 0.24, { count: 5, scale: 0.48, vy: 0.9, life: 2.5 });
        bus.emit('toast', 'Dolcetto o scherzetto! Buon Halloween 🎃✨');
      } else {
        audio.playSparkle();
        effects.spawnEmote('sparkle', mx, my, { count: 6, scale: 0.48 });
      }
    }, 600);
  });

  bus.on('season:changed', (s) => applySceneForSeason(s, true));
  applySceneForSeason(seasonSystem.getCurrent(), true);

  // Save memory gracefully when leaving the page
  window.addEventListener('beforeunload', () => memory.save());

  // Cozy welcome-back greeting if returning
  if (minsAway >= 1 && memory.data.stats.pets + memory.data.stats.kisses > 0) {
    setTimeout(() => {
      bus.emit('toast', 'Bentornato! Stella & Luna ti aspettavano 🧡');
    }, 800);
  }

  // Main simulation loop
  engine.addUpdatable((dt, elapsed) => {
    timeSystem.update(dt);
    weatherSystem.update(dt);
    calendarEvents.update();
    const snap = timeSystem.getSnapshot();

    // Keep birthday party hats & cake visible ALL DAY LONG on Stella's (15 Sep) & Luna's (24 Oct) birthdays!
    const isBdayToday = calendarEvents.isBirthday();
    if (stella.partyHat !== isBdayToday) stella.setAccessory({ partyHat: isBdayToday });
    if (luna.partyHat !== isBdayToday) luna.setAccessory({ partyHat: isBdayToday });
    const showCake = isBdayToday && activeSceneId !== 'car-ride' && activeSceneId !== 'bedroom';
    birthdayCakeMesh.visible = showCake;
    if (showCake) {
      updateCanvasPlane(birthdayCakeMesh, (ctx, w, h) => paintBirthdayCake(ctx, w, h, elapsed));
    }

    // Show glowing hand-drawn Halloween pumpkins across ALL scenes on Oct 31!
    const showPumpkins = calendarEvents.hasPumpkins() && activeSceneId !== 'car-ride';
    halloweenPumpkinsMesh.visible = showPumpkins;
    if (showPumpkins) {
      updateCanvasPlane(halloweenPumpkinsMesh, (ctx, w, h) => paintHalloweenPumpkins(ctx, w, h, elapsed));
    }

    // Advance active car ride transition and arrive at destination!
    if (carTrip) {
      carTrip.remaining -= dt;
      if (carTrip.remaining <= 0) {
        const { targetId, season } = carTrip;
        carTrip = null;
        transitionToScene(targetId, season);
      }
    } else if (activeSceneId === 'car-ride' && !fadeSwapTimer) {
      // Failsafe: never stay stuck in the car if carTrip was cancelled!
      transitionToScene(resolveDesiredSceneId(seasonSystem.getCurrent()), seasonSystem.getCurrent());
    } else if (roomOverride === 'auto' && !fadeSwapTimer) {
      // Do NOT pull Stella & Luna out of a chase, chained goal, or low-energy nap in bed!
      const isRestingExhausted = activeSceneId === 'bedroom' && pandas.some((p) => p.needs.energy < 80);
      if (!brain.chaseState && !brain.goalChain && !isRestingExhausted) {
        applySceneForSeason(seasonSystem.getCurrent(), false);
      }
    }

    // Paint dynamic rain streaks / morning fog / New Year watercolor fireworks
    updateCanvasPlane(weatherOverlay, (ctx, w, h) => {
      const weather = weatherSystem.current;
      if (weather === 'rain') {
        ctx.strokeStyle = 'rgba(205, 220, 235, 0.45)';
        ctx.lineWidth = 2.0;
        for (let i = 0; i < 42; i++) {
          const rx = ((i * 83 + elapsed * 75) % w);
          const ry = ((i * 97 + elapsed * 360) % h);
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - 10, ry + 26);
          ctx.stroke();
        }
      } else if (weather === 'fog') {
        const alpha = 0.14 + Math.sin(elapsed * 0.4) * 0.04;
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, `rgba(245, 239, 228, ${alpha * 0.4})`);
        g.addColorStop(0.55, `rgba(245, 239, 228, ${alpha})`);
        g.addColorStop(1, `rgba(245, 239, 228, ${alpha * 1.25})`);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }

      if (calendarEvents.hasFireworks()) {
        const cycle = (elapsed * 0.55) % 1;
        const fx = w * (0.28 + (Math.floor(elapsed * 0.55) % 3) * 0.22);
        const fy = h * 0.24;
        const colors = ['#f5d963', '#e88b82', '#9ac4df'];
        ctx.strokeStyle = colors[Math.floor(elapsed * 0.55) % colors.length];
        ctx.lineWidth = 3.0;
        ctx.globalAlpha = Math.max(0, 1 - cycle);
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(fx + Math.cos(a) * cycle * 18, fy + Math.sin(a) * cycle * 18);
          ctx.lineTo(fx + Math.cos(a) * cycle * 64, fy + Math.sin(a) * cycle * 64);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
    });

    if (activeScene) activeScene.update(dt, elapsed, snap);
    if (!carTrip) {
      brain.update(dt);
      pandas.forEach((p) => p.update(dt, elapsed));

      // Hard non-overlap guarantee: Stella & Luna can NEVER merge or get stuck inside each other!
      if (activeSceneId !== 'car-ride' && activeScene) {
        const minSep = 0.96;
        const dy = Math.abs(luna.y - stella.y);
        if (dy < 0.72) {
          const dx = luna.x - stella.x;
          const absDx = Math.abs(dx);
          if (absDx < minSep) {
            const dir = dx >= 0 ? 1 : -1;
            const overlap = (minSep - absDx) * 0.5;
            const b = activeScene.bounds || { minX: -4.6, maxX: 4.6 };
            stella.x = Math.max(b.minX, Math.min(b.maxX, stella.x - dir * overlap));
            luna.x = Math.max(b.minX, Math.min(b.maxX, luna.x + dir * overlap));
            stella.group.position.x = stella.x;
            luna.group.position.x = luna.x;
          }
        }
      }
    }
    effects.update(dt, elapsed);
    hud.update(snap);
  });

  engine.start();

  // Expose tidy debug handle for extending/inspecting in DevTools
  window.__redPandaLife = { bus, registry, seasonSystem, timeSystem, weatherSystem, calendarEvents, pandas, brain, memory, setRoomOverride };
}

bootstrap();
